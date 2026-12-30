import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const SRC_GLB = path.join(ROOT_DIR, 'public/models/hands-final.glb');
const OUT_GLB = path.join(ROOT_DIR, 'public/models/hands-adam.glb');
const DRACO_WRAPPER = path.join(ROOT_DIR, 'public/draco/draco_wasm_wrapper.js');
const DRACO_WASM = path.join(ROOT_DIR, 'public/draco/draco_decoder.wasm');

async function decodeHandsSourceGlb() {
  const dracoCtx = {
    Math,
    Int8Array,
    Uint8Array,
    Uint16Array,
    Int32Array,
    Uint32Array,
    Float32Array,
    Float64Array,
    ArrayBuffer,
    Promise,
    TextDecoder,
    console,
    process,
    Buffer,
    WebAssembly,
    performance,
    setTimeout,
    clearTimeout,
    require: createRequire(import.meta.url),
    __dirname: path.dirname(DRACO_WRAPPER),
    __filename: DRACO_WRAPPER,
  };
  dracoCtx.self = dracoCtx;
  dracoCtx.globalThis = dracoCtx;
  vm.createContext(dracoCtx);
  vm.runInContext(fs.readFileSync(DRACO_WRAPPER, 'utf8'), dracoCtx);

  const draco = await dracoCtx.DracoDecoderModule({
    wasmBinary: fs.readFileSync(DRACO_WASM),
  });

  const buf = fs.readFileSync(SRC_GLB);
  const jsonLen = buf.readUInt32LE(12);
  const gltf = JSON.parse(buf.slice(20, 20 + jsonLen).toString('utf8'));
  const binStart = 20 + jsonLen + 8;

  // Preserve original WebP image buffers verbatim (bufferViews 0, 1, 2)
  const webpBuffers = (gltf.images || []).map((img) => {
    const bv = gltf.bufferViews[img.bufferView];
    const start = binStart + (bv.byteOffset || 0);
    return {
      name: img.name,
      mimeType: img.mimeType || 'image/webp',
      bytes: Buffer.from(buf.subarray(start, start + bv.byteLength)),
    };
  });

  const dec = new draco.Decoder();
  const rawPts = [];
  const rawUvs = [];
  const rawTris = [];

  for (const prim of gltf.meshes[0].primitives) {
    const ext = prim.extensions.KHR_draco_mesh_compression;
    const bv = gltf.bufferViews[ext.bufferView];
    const slice = new Int8Array(
      buf.buffer,
      buf.byteOffset + binStart + (bv.byteOffset || 0),
      bv.byteLength
    );
    const dbuf = new draco.DecoderBuffer();
    dbuf.Init(slice, slice.length);
    const mesh = new draco.Mesh();
    dec.DecodeBufferToMesh(dbuf, mesh);

    const nP = mesh.num_points();
    const nF = mesh.num_faces();
    const vertOff = rawPts.length / 3;

    const posAttr = dec.GetAttributeByUniqueId(mesh, ext.attributes.POSITION);
    const uvAttr = dec.GetAttributeByUniqueId(mesh, ext.attributes.TEXCOORD_0);
    const posArr = new draco.DracoFloat32Array();
    const uvArr = new draco.DracoFloat32Array();
    dec.GetAttributeFloatForAllPoints(mesh, posAttr, posArr);
    dec.GetAttributeFloatForAllPoints(mesh, uvAttr, uvArr);

    for (let i = 0; i < nP; i++) {
      rawPts.push(posArr.GetValue(i * 3), posArr.GetValue(i * 3 + 1), posArr.GetValue(i * 3 + 2));
      rawUvs.push(uvArr.GetValue(i * 2), uvArr.GetValue(i * 2 + 1));
    }

    const faceArr = new draco.DracoInt32Array();
    for (let f = 0; f < nF; f++) {
      dec.GetFaceFromMesh(mesh, f, faceArr);
      rawTris.push(
        faceArr.GetValue(0) + vertOff,
        faceArr.GetValue(1) + vertOff,
        faceArr.GetValue(2) + vertOff
      );
    }

    draco.destroy(faceArr);
    draco.destroy(uvArr);
    draco.destroy(posArr);
    draco.destroy(mesh);
    draco.destroy(dbuf);
  }
  draco.destroy(dec);

  return {
    gltf,
    webpBuffers,
    positions: new Float32Array(rawPts),
    uvs: new Float32Array(rawUvs),
    tris: new Uint32Array(rawTris),
  };
}

function splitHandShell(src, side) {
  const { positions, uvs, tris } = src;
  const isLeft = side === 'left';
  const totalVerts = positions.length / 3;
  const triIndices = [];

  for (let t = 0; t < tris.length; t += 3) {
    const a = tris[t];
    const x = positions[a * 3];
    if (isLeft ? x < -0.01 : x > 0.01) {
      triIndices.push(a, tris[t + 1], tris[t + 2]);
    }
  }

  const remap = new Int32Array(totalVerts).fill(-1);
  const localTris = new Uint32Array(triIndices.length);
  let uniqueVerts = 0;

  for (let i = 0; i < triIndices.length; i++) {
    const g = triIndices[i];
    if (remap[g] === -1) {
      remap[g] = uniqueVerts++;
    }
    localTris[i] = remap[g];
  }

  const localPos = new Float32Array(uniqueVerts * 3);
  const localUv = new Float32Array(uniqueVerts * 2);
  for (let g = 0; g < totalVerts; g++) {
    const l = remap[g];
    if (l === -1) continue;
    localPos[l * 3] = positions[g * 3];
    localPos[l * 3 + 1] = positions[g * 3 + 1];
    localPos[l * 3 + 2] = positions[g * 3 + 2];
    localUv[l * 2] = uvs[g * 2];
    localUv[l * 2 + 1] = uvs[g * 2 + 1];
  }

  return { positions: localPos, uvs: localUv, indices: localTris, vertCount: uniqueVerts };
}

function weldVertices(positions, vertCount) {
  const rep = new Int32Array(vertCount);
  const spatialMap = new Map();
  for (let i = 0; i < vertCount; i++) {
    const k = `${Math.round(positions[i * 3] * 1e5)},${Math.round(positions[i * 3 + 1] * 1e5)},${Math.round(positions[i * 3 + 2] * 1e5)}`;
    if (!spatialMap.has(k)) spatialMap.set(k, i);
    rep[i] = spatialMap.get(k);
  }
  return rep;
}

function buildCreationSculptedHand(shell, side) {
  const isLeft = side === 'left';
  const sx = isLeft ? -1 : 1;
  const { positions, uvs, indices, vertCount } = shell;
  const rep = weldVertices(positions, vertCount);

  // Build vertex adjacency over welded representatives so UV seams deform identically
  const adj = Array.from({ length: vertCount }, () => new Set());
  for (let t = 0; t < indices.length; t += 3) {
    const a = rep[indices[t]];
    const b = rep[indices[t + 1]];
    const c = rep[indices[t + 2]];
    if (a !== b) {
      adj[a].add(b);
      adj[b].add(a);
    }
    if (b !== c) {
      adj[b].add(c);
      adj[c].add(b);
    }
    if (c !== a) {
      adj[c].add(a);
      adj[a].add(c);
    }
  }

  const palmOrigin = new THREE.Vector3(sx * 0.20, 0.20, 0.04);
  const palmDist = (ri) =>
    Math.hypot(
      positions[ri * 3] - palmOrigin.x,
      positions[ri * 3 + 1] - palmOrigin.y,
      positions[ri * 3 + 2] - palmOrigin.z
    );

  // Separate all 5 distal finger tubes outside rCut = 0.265
  const parent = new Int32Array(vertCount);
  for (let i = 0; i < vertCount; i++) parent[i] = i;
  const find = (x) => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  };
  const isDistalSeed = (ri) => palmDist(ri) > 0.265;

  for (let t = 0; t < indices.length; t += 3) {
    const a = rep[indices[t]];
    const b = rep[indices[t + 1]];
    const c = rep[indices[t + 2]];
    if (!isDistalSeed(a) || !isDistalSeed(b) || !isDistalSeed(c)) continue;
    const ra = find(a);
    const rb = find(b);
    const rc = find(c);
    if (ra !== rb) parent[find(rb)] = ra;
    if (ra !== rc) parent[find(rc)] = ra;
  }

  const shellGroups = new Map();
  for (let i = 0; i < vertCount; i++) {
    if (rep[i] !== i || !isDistalSeed(i)) continue;
    const r = find(i);
    if (!shellGroups.has(r)) shellGroups.set(r, []);
    shellGroups.get(r).push(i);
  }

  const digits = [...shellGroups.values()]
    .filter((list) => list.length >= 200)
    .sort((a, b) => {
      const az = a.reduce((s, idx) => s + positions[idx * 3 + 2], 0) / a.length;
      const bz = b.reduce((s, idx) => s + positions[idx * 3 + 2], 0) / b.length;
      return bz - az; // 0: Thumb, 1: Index, 2: Middle, 3: Ring, 4: Pinky
    });

  if (digits.length !== 5) {
    throw new Error(`Expected 5 digits on ${side} hand, found ${digits.length}`);
  }

  // Laplacian weight diffusion across mesh edges (72 steps) using distal pins (r >= 0.295)
  // so inter-finger webs blend smoothly without pinching adjacent digits!
  const weights = Array.from({ length: 5 }, () => new Float32Array(vertCount));
  const seedDigitMap = new Int8Array(vertCount).fill(-1);
  digits.forEach((verts, di) => {
    for (const v of verts) {
      if (palmDist(v) >= 0.295) {
        seedDigitMap[v] = di;
        weights[di][v] = 1.0;
      }
    }
  });

  const isFreeTransition = new Uint8Array(vertCount);
  for (let i = 0; i < vertCount; i++) {
    if (rep[i] !== i) continue;
    if (seedDigitMap[i] === -1 && positions[i * 3 + 1] > 0.16 && palmDist(i) > 0.11) {
      isFreeTransition[i] = 1;
    }
  }

  for (let iter = 0; iter < 72; iter++) {
    for (let di = 0; di < 5; di++) {
      const wArr = weights[di];
      const next = wArr.slice();
      for (let i = 0; i < vertCount; i++) {
        if (!isFreeTransition[i]) continue;
        let sum = 0;
        let cnt = 0;
        for (const nb of adj[i]) {
          sum += wArr[nb];
          cnt++;
        }
        if (cnt > 0) next[i] = sum / cnt;
      }
      weights[di].set(next);
    }
  }

  // Measure each digit's MCP base, PIP middle pivot, tip, and natural anatomical curl axis
  const prelimFrames = digits.map((verts, di) => {
    const sorted = [...verts].sort((a, b) => palmDist(a) - palmDist(b));
    const avgSlice = (slice) => {
      const acc = new THREE.Vector3();
      for (const idx of slice) {
        acc.x += positions[idx * 3];
        acc.y += positions[idx * 3 + 1];
        acc.z += positions[idx * 3 + 2];
      }
      return acc.divideScalar(Math.max(1, slice.length));
    };
    const n = sorted.length;
    const baseSlice = sorted.slice(0, Math.max(12, Math.floor(n * 0.16)));
    const pipSlice = sorted.slice(Math.floor(n * 0.42), Math.floor(n * 0.58));
    const tipSlice = sorted.slice(Math.floor(n * 0.88));
    const base = avgSlice(baseSlice);
    const pip = avgSlice(pipSlice);
    const tip = avgSlice(tipSlice);

    const proxDir = new THREE.Vector3().subVectors(pip, base).normalize();
    const distDir = new THREE.Vector3().subVectors(tip, pip).normalize();
    const naturalFlex = new THREE.Vector3().crossVectors(proxDir, distDir);
    const curlDeg = THREE.MathUtils.radToDeg(proxDir.angleTo(distDir));
    const digitLen = Math.max(0.08, tip.distanceTo(base));

    return { di, verts, baseSlice, pipSlice, tipSlice, base, pip, tip, proxDir, distDir, naturalFlex, curlDeg, digitLen };
  });

  // Compute hand-wide anatomical palmar reference from Index->Pinky knuckle span + Forearm->Knuckle axis.
  // For both left & right hands, Thumb side -> Pinky side defines radial direction, and cross(forward, radial) faces palm vs dorsum!
  const knuckleMid = new THREE.Vector3()
    .add(prelimFrames[1].base)
    .add(prelimFrames[2].base)
    .add(prelimFrames[3].base)
    .divideScalar(3);

  const wristVerts = [];
  for (let i = 0; i < vertCount; i++) {
    if (rep[i] !== i) continue;
    if (positions[i * 3 + 1] < 0.08) wristVerts.push(i);
  }
  const wristCenterRaw = new THREE.Vector3();
  for (const vi of wristVerts) {
    wristCenterRaw.x += positions[vi * 3];
    wristCenterRaw.y += positions[vi * 3 + 1];
    wristCenterRaw.z += positions[vi * 3 + 2];
  }
  wristCenterRaw.divideScalar(Math.max(1, wristVerts.length));

  const handForwardRaw = new THREE.Vector3().subVectors(knuckleMid, wristCenterRaw).normalize();
  const radialRaw = new THREE.Vector3().subVectors(prelimFrames[0].base, prelimFrames[4].base);
  radialRaw.addScaledVector(handForwardRaw, -radialRaw.dot(handForwardRaw)).normalize();

  // Left hand (thumb = radial, forward = wrist->knuckle): cross(radial, forward) vs right hand: cross(forward, radial)
  // Align sign directly with the strongest natural curl observed on Index/Thumb (`proxDir x distDir` always points toward palmar flexion!)
  let palmCrossRef = isLeft
    ? new THREE.Vector3().crossVectors(radialRaw, handForwardRaw).normalize()
    : new THREE.Vector3().crossVectors(handForwardRaw, radialRaw).normalize();

  // Cross-check against Thumb + Index natural curl inward vectors (rotAxis x proxDir = palmar direction)
  const indexPalmarRaw = new THREE.Vector3().crossVectors(prelimFrames[1].naturalFlex, prelimFrames[1].proxDir);
  if (indexPalmarRaw.lengthSq() > 1e-6 && indexPalmarRaw.dot(palmCrossRef) < 0) {
    palmCrossRef.negate();
  }

  const digitFrames = prelimFrames.map((pf) => {
    // Positive angle around flexAxis rotates proxDir INWARD toward palmCrossRef (natural flexion);
    // negative angle opens/straightens the digit straight out along radial dorsum!
    let flexAxis = new THREE.Vector3().crossVectors(pf.proxDir, palmCrossRef);
    if (pf.di === 0 && pf.naturalFlex.lengthSq() > 1e-4) {
      // Thumb has a strong angled CMC/MCP hinge (30 deg curl): use its true natural hinge axis
      flexAxis.copy(pf.naturalFlex).normalize();
    } else if (flexAxis.lengthSq() < 1e-4) {
      flexAxis.copy(radialRaw);
    } else {
      flexAxis.normalize();
    }
    const testPalmar = new THREE.Vector3().crossVectors(flexAxis, pf.proxDir);
    if (testPalmar.dot(palmCrossRef) < 0) flexAxis.negate();

    const splayAxis = new THREE.Vector3().crossVectors(pf.proxDir, flexAxis).normalize();
    return { ...pf, flexAxis, splayAxis };
  });

  // Measure edge stretch before/after for quality verification
  const sampleEdgeIndices = [];
  for (let t = 0; t < indices.length; t += 9) {
    sampleEdgeIndices.push([indices[t], indices[t + 1]]);
  }
  const origEdgeLens = sampleEdgeIndices.map(([a, b]) =>
    Math.hypot(
      positions[a * 3] - positions[b * 3],
      positions[a * 3 + 1] - positions[b * 3 + 1],
      positions[a * 3 + 2] - positions[b * 3 + 2]
    )
  );

  // Per-digit Creation-of-Adam joint sculpting targets (negative flex = extend flat, positive = curl down/palmar)
  // Using larger PIP curl than MCP keeps the interdigital web relaxed and stretch under ~2.5x!
  // [Thumb, Index, Middle, Ring, Pinky]
  const artSpec = isLeft
    ? [
        // ADAM LEFT HAND: poised downward-arching Index from wrist crest, tucked Thumb, graceful cascading Middle/Ring/Pinky
        { mcpFlex: 0.04, pipFlex: 0.14, adduct: 0.28, splay: 0.0, extend: 0.0 },   // Thumb: tucked gently along lower front palm below Index
        { mcpFlex: 0.36, pipFlex: 0.22, adduct: 0.0, splay: -0.02, extend: 0.024 }, // Index: gracefully arches ~12 deg down-right toward Spark!
        { mcpFlex: 0.48, pipFlex: 0.28, adduct: 0.0, splay: 0.02, extend: 0.0 },    // Middle: softly stepped beneath Index
        { mcpFlex: 0.56, pipFlex: 0.34, adduct: 0.0, splay: 0.04, extend: 0.0 },    // Ring: relaxed step below
        { mcpFlex: 0.64, pipFlex: 0.38, adduct: 0.0, splay: 0.06, extend: 0.0 },    // Pinky: lowest soft curl
      ]
    : [
        // GOD RIGHT HAND: flat horizontal forearm-to-knuckles ridge -> straight horizontal Index, nestled Thumb, dropped lower 3 digits
        { mcpFlex: -0.14, pipFlex: 0.14, adduct: 0.32, splay: 0.0, extend: 0.0 },   // Thumb: nestled directly beneath proximal Index!
        { mcpFlex: 0.08, pipFlex: 0.02, adduct: 0.0, splay: -0.02, extend: 0.030 }, // Index: crisp level straight continuation of dorsal line!
        { mcpFlex: 0.36, pipFlex: 0.44, adduct: 0.0, splay: 0.02, extend: 0.0 },    // Middle: hangs cleanly down below Thumb!
        { mcpFlex: 0.44, pipFlex: 0.50, adduct: 0.0, splay: 0.04, extend: 0.0 },    // Ring: stepped beneath
        { mcpFlex: 0.52, pipFlex: 0.54, adduct: 0.0, splay: 0.06, extend: 0.0 },    // Pinky: compact curl below
      ];

  const thumbToIndexVec = new THREE.Vector3().subVectors(digitFrames[1].base, digitFrames[0].base);
  const thumbAdductAxis = new THREE.Vector3().crossVectors(digitFrames[0].proxDir, thumbToIndexVec).normalize();

  const deformedPos = new Float32Array(positions.length);
  const p = new THREE.Vector3();
  const accumOffset = new THREE.Vector3();
  const qMcp = new THREE.Quaternion();
  const qAdduct = new THREE.Quaternion();
  const qPip = new THREE.Quaternion();
  const qSplay = new THREE.Quaternion();
  const tempV = new THREE.Vector3();

  for (let i = 0; i < vertCount; i++) {
    const rIdx = rep[i];
    // Preserve exact non-quantized coordinate to avoid collapsing tiny seam triangles!
    p.set(positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]);
    accumOffset.set(0, 0, 0);

    for (let di = 0; di < 5; di++) {
      const w = weights[di][rIdx];
      if (w < 1e-4) continue;
      const df = digitFrames[di];
      const sp = artSpec[di];

      const along = Math.max(0, tempV.subVectors(p, df.base).dot(df.proxDir) / df.digitLen);
      const pipWeight = THREE.MathUtils.smoothstep(along, 0.26, 0.72);

      qMcp.setFromAxisAngle(df.flexAxis, sp.mcpFlex);
      qSplay.setFromAxisAngle(df.splayAxis, sp.splay * (isLeft ? 1 : -1));
      if (sp.adduct) {
        qAdduct.setFromAxisAngle(thumbAdductAxis, sp.adduct);
        qSplay.premultiply(qAdduct);
      }
      qPip.setFromAxisAngle(df.flexAxis, sp.pipFlex * pipWeight);

      tempV.subVectors(p, df.base).applyQuaternion(qMcp).applyQuaternion(qSplay);
      if (sp.extend !== 0) {
        tempV.addScaledVector(df.proxDir.clone().applyQuaternion(qMcp), sp.extend * along);
      }
      const rotBasePt = tempV.add(df.base);

      const rotPipPivot = new THREE.Vector3()
        .subVectors(df.pip, df.base)
        .applyQuaternion(qMcp)
        .applyQuaternion(qSplay)
        .add(df.base);

      rotBasePt.sub(rotPipPivot).applyQuaternion(qPip).add(rotPipPivot);
      accumOffset.addScaledVector(rotBasePt.sub(p), w);
    }

    p.add(accumOffset);

    // Subtle Creation posture wrist S-curve along forearm->palm direction (dorsum at -palmCrossRef)
    const alongArm = tempV.subVectors(p, wristCenterRaw).dot(handForwardRaw);
    const wristMask = THREE.MathUtils.smoothstep(alongArm, 0.04, 0.36);
    if (isLeft) {
      // Smooth convex dorsal wrist arch crest (`+dorsum`) + soft forward poise across metacarpals
      const wristArch = Math.sin(wristMask * Math.PI) * 0.032;
      const palmDrop = wristMask * 0.022;
      p.addScaledVector(palmCrossRef, -wristArch + palmDrop);
    } else {
      // Clean flat forearm-to-knuckle ridge on God's Right hand
      const smoothLine = Math.sin(wristMask * Math.PI) * 0.010;
      p.addScaledVector(palmCrossRef, -smoothLine);
    }

    deformedPos[i * 3] = p.x;
    deformedPos[i * 3 + 1] = p.y;
    deformedPos[i * 3 + 2] = p.z;
  }

  // Verify edge stretch ratio cleanly
  let maxStretch = 1.0;
  let collapsedEdges = 0;
  for (let s = 0; s < sampleEdgeIndices.length; s++) {
    const [a, b] = sampleEdgeIndices[s];
    const orig = origEdgeLens[s];
    if (orig < 1e-5) continue;
    const nw = Math.hypot(
      deformedPos[a * 3] - deformedPos[b * 3],
      deformedPos[a * 3 + 1] - deformedPos[b * 3 + 1],
      deformedPos[a * 3 + 2] - deformedPos[b * 3 + 2]
    );
    if (nw < 1e-6) {
      collapsedEdges++;
      continue;
    }
    const ratio = Math.max(nw / orig, orig / nw);
    if (ratio > maxStretch) maxStretch = ratio;
  }

  // Measure deformed anatomical basis so BOTH hands lock directly onto the Creation of Adam camera plane!
  const avgDeformedSlice = (slice) => {
    const acc = new THREE.Vector3();
    for (const vi of slice) {
      acc.x += deformedPos[vi * 3];
      acc.y += deformedPos[vi * 3 + 1];
      acc.z += deformedPos[vi * 3 + 2];
    }
    return acc.divideScalar(Math.max(1, slice.length));
  };

  const defBases = digitFrames.map((df) => avgDeformedSlice(df.baseSlice));
  const defTips = digitFrames.map((df) => avgDeformedSlice(df.tipSlice));
  const defWrist = avgDeformedSlice(wristVerts);
  const defKnuckle = new THREE.Vector3().add(defBases[1]).add(defBases[2]).add(defBases[3]).divideScalar(3);

  // Align strictly from Forearm -> Knuckles for BOTH hands so dorsal ridge flows continuously without U-dips!
  const armBackbone = new THREE.Vector3().subVectors(defKnuckle, defWrist);
  const reachDir = armBackbone.clone().normalize();
  const srcRadial = new THREE.Vector3().subVectors(defBases[0], defBases[4]);
  srcRadial.addScaledVector(reachDir, -srcRadial.dot(reachDir)).normalize(); // Pinky -> Thumb (+Z target)

  // Determine exact Dorsal (+Y) unit vector orthogonal to reachDir & srcRadial
  let srcDorsum = new THREE.Vector3().addScaledVector(palmCrossRef, -1);
  srcDorsum.addScaledVector(reachDir, -srcDorsum.dot(reachDir));
  srcDorsum.addScaledVector(srcRadial, -srcDorsum.dot(srcRadial)).normalize();

  // Enforce right-handed determinant (+1) for source orthonormal frame [srcX, srcY, srcZ]
  const srcCrossCheck = new THREE.Vector3().crossVectors(reachDir, srcDorsum);
  const radialFlip = srcCrossCheck.dot(srcRadial) < 0 ? -1 : 1;

  const srcMat = new THREE.Matrix4().makeBasis(
    reachDir,
    srcDorsum,
    srcCrossCheck.clone().normalize()
  );

  // Desired world frame (camera at +Z):
  // Adam Left: gentle +5 deg slope from left wrist to high dorsal knuckle crest, then Index curves gracefully down-right!
  // God Right: virtually level forearm + commanding straight Index reaching left toward Adam!
  const dstReach = isLeft
    ? new THREE.Vector3(0.996, 0.09, 0.0).normalize()
    : new THREE.Vector3(-0.9998, -0.018, 0.0).normalize();

  // Nearly pure radial profile (very gentle +5..8 deg camera roll) so Thumb sits crisp below Index & lower digits cascade cleanly!
  const dstDorsumHint = isLeft
    ? new THREE.Vector3(-0.08, 0.99, 0.10).normalize()
    : new THREE.Vector3(0.03, 0.997, 0.06).normalize();
  dstDorsumHint.addScaledVector(dstReach, -dstDorsumHint.dot(dstReach)).normalize();

  let dstZ = new THREE.Vector3().crossVectors(dstReach, dstDorsumHint).normalize();
  if (dstZ.z * radialFlip < 0) {
    dstDorsumHint.negate();
    dstZ.crossVectors(dstReach, dstDorsumHint).normalize();
  }

  const dstMat = new THREE.Matrix4().makeBasis(dstReach, dstDorsumHint, dstZ);
  const rotMat = new THREE.Matrix4().multiplyMatrices(dstMat, srcMat.clone().transpose());

  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (let i = 0; i < vertCount; i++) {
    tempV.set(deformedPos[i * 3], deformedPos[i * 3 + 1], deformedPos[i * 3 + 2]).applyMatrix4(rotMat);
    deformedPos[i * 3] = tempV.x;
    deformedPos[i * 3 + 1] = tempV.y;
    deformedPos[i * 3 + 2] = tempV.z;
    if (tempV.x < minX) minX = tempV.x;
    if (tempV.x > maxX) maxX = tempV.x;
    if (tempV.y < minY) minY = tempV.y;
    if (tempV.y > maxY) maxY = tempV.y;
    if (tempV.z < minZ) minZ = tempV.z;
    if (tempV.z > maxZ) maxZ = tempV.z;
  }

  // Shift Index Tip to exact horizontal equator Y=0 and local center X so StageEngine aligns tip-to-tip directly!
  let bestTipIdx = digits[1][0];
  let bestTipCoord = -Infinity;
  for (const vi of digits[1]) {
    const reach = isLeft ? deformedPos[vi * 3] : -deformedPos[vi * 3];
    if (reach > bestTipCoord) {
      bestTipCoord = reach;
      bestTipIdx = vi;
    }
  }

  const tipY = deformedPos[bestTipIdx * 3 + 1];
  const centerX = (minX + maxX) * 0.5;
  const centerZ = (minZ + maxZ) * 0.5;

  for (let i = 0; i < vertCount; i++) {
    deformedPos[i * 3] -= centerX;
    deformedPos[i * 3 + 1] -= tipY;
    deformedPos[i * 3 + 2] -= centerZ;
  }

  // Measure per-digit transformed tips for verification
  const digitSummary = digitFrames.map((df, di) => {
    const t = avgDeformedSlice(df.tipSlice);
    const b = avgDeformedSlice(df.baseSlice);
    return {
      digit: ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky'][di],
      base: [+b.x.toFixed(3), +b.y.toFixed(3), +b.z.toFixed(3)],
      tip: [+t.x.toFixed(3), +t.y.toFixed(3), +t.z.toFixed(3)],
    };
  });

  // Compute exact smoothed normals, welded across identical UV seams so finger cylinders shade smoothly
  const tempGeo = new THREE.BufferGeometry();
  tempGeo.setAttribute('position', new THREE.BufferAttribute(deformedPos, 3));
  tempGeo.setIndex(new THREE.BufferAttribute(indices, 1));
  tempGeo.computeVertexNormals();
  const rawNormals = tempGeo.attributes.normal.array;
  const normals = new Float32Array(rawNormals.length);
  const weldSum = new Float32Array(vertCount * 3);
  for (let i = 0; i < vertCount; i++) {
    const r = rep[i] * 3;
    weldSum[r] += rawNormals[i * 3];
    weldSum[r + 1] += rawNormals[i * 3 + 1];
    weldSum[r + 2] += rawNormals[i * 3 + 2];
  }
  for (let i = 0; i < vertCount; i++) {
    const r = rep[i] * 3;
    const nx = weldSum[r];
    const ny = weldSum[r + 1];
    const nz = weldSum[r + 2];
    const len = Math.hypot(nx, ny, nz);
    if (len > 1e-6) {
      normals[i * 3] = nx / len;
      normals[i * 3 + 1] = ny / len;
      normals[i * 3 + 2] = nz / len;
    } else {
      normals[i * 3] = 0;
      normals[i * 3 + 1] = 1;
      normals[i * 3 + 2] = 0;
    }
  }
  tempGeo.dispose();

  return {
    name: isLeft ? 'adam_left_hand' : 'god_right_hand',
    positions: deformedPos,
    normals,
    uvs,
    indices,
    vertCount,
    digits,
    wristVerts,
    digitSummary,
    collapsedEdges,
    maxStretch: +maxStretch.toFixed(2),
    bounds: {
      min: [+(minX - centerX).toFixed(4), +(minY - tipY).toFixed(4), +(minZ - centerZ).toFixed(4)],
      max: [+(maxX - centerX).toFixed(4), +(maxY - tipY).toFixed(4), +(maxZ - centerZ).toFixed(4)],
    },
    tipLocal: [
      +(deformedPos[bestTipIdx * 3]).toFixed(4),
      +(deformedPos[bestTipIdx * 3 + 1]).toFixed(4),
      +(deformedPos[bestTipIdx * 3 + 2]).toFixed(4),
    ],
  };
}

function packBinaryGlb(leftMesh, rightMesh, srcData) {
  const { gltf: srcGltf, webpBuffers } = srcData;
  const chunks = [];
  const bufferViews = [];
  const accessors = [];

  let byteCursor = 0;
  const appendBytes = (rawBuf, target) => {
    const pad = (4 - (byteCursor % 4)) % 4;
    if (pad > 0) {
      chunks.push(Buffer.alloc(pad));
      byteCursor += pad;
    }
    const bvIdx = bufferViews.length;
    const bv = { buffer: 0, byteOffset: byteCursor, byteLength: rawBuf.byteLength };
    if (target) bv.target = target;
    bufferViews.push(bv);
    chunks.push(rawBuf);
    byteCursor += rawBuf.byteLength;
    return bvIdx;
  };

  // 1. Copy original WebP image buffers into bufferViews 0..2
  const outImages = webpBuffers.map((img) => ({
    name: img.name,
    mimeType: img.mimeType,
    bufferView: appendBytes(img.bytes),
  }));

  const pushMeshData = (meshData) => {
    const posBuf = Buffer.from(
      meshData.positions.buffer,
      meshData.positions.byteOffset,
      meshData.positions.byteLength
    );
    const normBuf = Buffer.from(
      meshData.normals.buffer,
      meshData.normals.byteOffset,
      meshData.normals.byteLength
    );
    const uvBuf = Buffer.from(
      meshData.uvs.buffer,
      meshData.uvs.byteOffset,
      meshData.uvs.byteLength
    );
    const useU16 = meshData.vertCount <= 65535;
    const typedIdx = useU16 ? new Uint16Array(meshData.indices) : meshData.indices;
    const idxBuf = Buffer.from(typedIdx.buffer, typedIdx.byteOffset, typedIdx.byteLength);

    const posBv = appendBytes(posBuf, 34962);
    const normBv = appendBytes(normBuf, 34962);
    const uvBv = appendBytes(uvBuf, 34962);
    const idxBv = appendBytes(idxBuf, 34963);

    let minP = [Infinity, Infinity, Infinity];
    let maxP = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < meshData.vertCount; i++) {
      for (let k = 0; k < 3; k++) {
        const v = meshData.positions[i * 3 + k];
        if (v < minP[k]) minP[k] = v;
        if (v > maxP[k]) maxP[k] = v;
      }
    }

    const posAcc = accessors.length;
    accessors.push({
      bufferView: posBv,
      componentType: 5126,
      count: meshData.vertCount,
      type: 'VEC3',
      min: minP,
      max: maxP,
    });
    const normAcc = accessors.length;
    accessors.push({
      bufferView: normBv,
      componentType: 5126,
      count: meshData.vertCount,
      type: 'VEC3',
    });
    const uvAcc = accessors.length;
    accessors.push({
      bufferView: uvBv,
      componentType: 5126,
      count: meshData.vertCount,
      type: 'VEC2',
    });
    const idxAcc = accessors.length;
    accessors.push({
      bufferView: idxBv,
      componentType: useU16 ? 5123 : 5125,
      count: meshData.indices.length,
      type: 'SCALAR',
    });

    return {
      name: meshData.name,
      primitives: [
        {
          attributes: { POSITION: posAcc, NORMAL: normAcc, TEXCOORD_0: uvAcc },
          indices: idxAcc,
          material: 0,
          mode: 4,
        },
      ],
    };
  };

  // Position left & right meshes slightly separated horizontally inside GLB root so standalone previews also read Creation of Adam!
  const leftGapOffset = -Math.max(0.06, leftMesh.tipLocal[0]) - 0.045;
  const rightGapOffset = -Math.min(-0.06, rightMesh.tipLocal[0]) + 0.045;

  const outMeshes = [pushMeshData(leftMesh), pushMeshData(rightMesh)];

  const binPad = (4 - (byteCursor % 4)) % 4;
  if (binPad > 0) {
    chunks.push(Buffer.alloc(binPad));
    byteCursor += binPad;
  }
  const binChunk = Buffer.concat(chunks);

  const outGltf = {
    asset: { version: '2.0', generator: 'MR-Atelier-Geodesic-Hand-Sculptor' },
    extensionsUsed: ['EXT_texture_webp'],
    scene: 0,
    scenes: [{ name: 'CreationOfAdamHands', nodes: [0] }],
    nodes: [
      { name: 'creation_hands_root', children: [1, 2] },
      { name: 'adam_left_hand', mesh: 0, translation: [leftGapOffset, 0, 0] },
      { name: 'god_right_hand', mesh: 1, translation: [rightGapOffset, 0, 0] },
    ],
    meshes: outMeshes,
    materials: srcGltf.materials,
    textures: srcGltf.textures,
    samplers: srcGltf.samplers,
    images: outImages,
    accessors,
    bufferViews,
    buffers: [{ byteLength: binChunk.byteLength }],
  };

  const jsonBytes = Buffer.from(JSON.stringify(outGltf), 'utf8');
  const jsonPad = (4 - (jsonBytes.byteLength % 4)) % 4;
  const paddedJson = jsonPad > 0 ? Buffer.concat([jsonBytes, Buffer.alloc(jsonPad, 0x20)]) : jsonBytes;

  const totalLen = 12 + 8 + paddedJson.byteLength + 8 + binChunk.byteLength;
  const header = Buffer.alloc(12);
  header.writeUInt32LE(0x46546c67, 0); // 'glTF'
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(totalLen, 8);

  const jsonHdr = Buffer.alloc(8);
  jsonHdr.writeUInt32LE(paddedJson.byteLength, 0);
  jsonHdr.writeUInt32LE(0x4e4f534a, 4); // 'JSON'

  const binHdr = Buffer.alloc(8);
  binHdr.writeUInt32LE(binChunk.byteLength, 0);
  binHdr.writeUInt32LE(0x004e4942, 4); // 'BIN\0'

  return Buffer.concat([header, jsonHdr, paddedJson, binHdr, binChunk]);
}

function renderLabeledHandAscii(mesh, title) {
  const W = 58;
  const H = 18;
  const zbuf = Array.from({ length: H }, () => Array(W).fill(-1e9));
  const chbuf = Array.from({ length: H }, () => Array(W).fill(' '));

  const tagMap = new Int8Array(mesh.vertCount).fill(-1);
  mesh.wristVerts.forEach((vi) => { tagMap[vi] = 5; });
  mesh.digits.forEach((verts, di) => {
    for (const vi of verts) tagMap[vi] = di;
  });
  const tagChars = ['T', 'I', 'M', 'R', 'P', 'w'];

  const pad = 0.03;
  const minX = mesh.bounds.min[0] - pad;
  const maxX = mesh.bounds.max[0] + pad;
  const minY = mesh.bounds.min[1] - pad;
  const maxY = mesh.bounds.max[1] + pad;

  for (let i = 0; i < mesh.vertCount; i++) {
    const x = mesh.positions[i * 3];
    const y = mesh.positions[i * 3 + 1];
    const z = mesh.positions[i * 3 + 2];
    const gx = Math.floor(((x - minX) / Math.max(1e-4, maxX - minX)) * (W - 1));
    const gy = H - 1 - Math.floor(((y - minY) / Math.max(1e-4, maxY - minY)) * (H - 1));
    if (gx >= 0 && gx < W && gy >= 0 && gy < H && z > zbuf[gy][gx]) {
      zbuf[gy][gx] = z;
      const t = tagMap[i];
      chbuf[gy][gx] = t >= 0 ? tagChars[t] : '.';
    }
  }
  console.log(`\n=== ${title} (T=Thumb I=Index M=Middle R=Ring P=Pinky w=Wrist .=Palm)`);
  for (let r = 0; r < H; r++) {
    const row = chbuf[r].join('').replace(/\s+$/, '');
    if (row) console.log(row);
  }
}

function renderCompositeAscii(leftMesh, rightMesh) {
  renderLabeledHandAscii(leftMesh, 'ADAM LEFT HAND (front +Z)');
  renderLabeledHandAscii(rightMesh, 'GOD RIGHT HAND (front +Z)');

  const W = 80;
  const H = 22;
  const zbuf = Array.from({ length: H }, () => Array(W).fill(-1e9));
  const leftOff = -leftMesh.tipLocal[0] - 0.05;
  const rightOff = -rightMesh.tipLocal[0] + 0.05;

  const stamp = (mesh, ox) => {
    for (let i = 0; i < mesh.vertCount; i++) {
      const x = mesh.positions[i * 3] + ox;
      const y = mesh.positions[i * 3 + 1];
      const z = mesh.positions[i * 3 + 2];
      const gx = Math.floor(((x + 0.72) / 1.44) * (W - 1));
      const gy = H - 1 - Math.floor(((y + 0.28) / 0.56) * (H - 1));
      if (gx >= 0 && gx < W && gy >= 0 && gy < H && z > zbuf[gy][gx]) {
        zbuf[gy][gx] = z;
      }
    }
  };
  stamp(leftMesh, leftOff);
  stamp(rightMesh, rightOff);

  const chars = ' .:-=+*#%@';
  console.log('\n=== COMBINED CREATION-OF-ADAM FRONT SILHOUETTE (+Z view, Spark at center X=0, Y=0)');
  for (let r = 0; r < H; r++) {
    let row = '';
    for (let c = 0; c < W; c++) {
      const z = zbuf[r][c];
      if (z < -1e8) row += ' ';
      else {
        const t = Math.max(0, Math.min(1, (z + 0.24) / 0.48));
        row += chars[Math.min(9, Math.floor(t * 9))];
      }
    }
    if (row.trim()) console.log(row);
  }
}

async function main() {
  console.log('Decoding', SRC_GLB);
  const srcData = await decodeHandsSourceGlb();

  const leftShell = splitHandShell(srcData, 'left');
  const rightShell = splitHandShell(srcData, 'right');

  const adamLeft = buildCreationSculptedHand(leftShell, 'left');
  const godRight = buildCreationSculptedHand(rightShell, 'right');

  console.log('adam_left_hand:', JSON.stringify({
    verts: adamLeft.vertCount,
    maxStretch: adamLeft.maxStretch,
    collapsedEdges: adamLeft.collapsedEdges,
    tipLocal: adamLeft.tipLocal,
    bounds: adamLeft.bounds,
    digits: adamLeft.digitSummary,
  }, null, 2));
  console.log('god_right_hand:', JSON.stringify({
    verts: godRight.vertCount,
    maxStretch: godRight.maxStretch,
    collapsedEdges: godRight.collapsedEdges,
    tipLocal: godRight.tipLocal,
    bounds: godRight.bounds,
    digits: godRight.digitSummary,
  }, null, 2));

  renderCompositeAscii(adamLeft, godRight);

  const glbBuffer = packBinaryGlb(adamLeft, godRight, srcData);
  fs.writeFileSync(OUT_GLB, glbBuffer);
  console.log(`\nWrote ${OUT_GLB} (${(glbBuffer.byteLength / 1024).toFixed(1)} KB)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
