import * as THREE from 'three';

function quantizeCoordKey(x, y, z) {
  const qx = Math.round(x * 1000) + 65536;
  const qy = Math.round(y * 1000) + 65536;
  const qz = Math.round(z * 1000) + 65536;
  if (qx >= 0 && qx < 131072 && qy >= 0 && qy < 131072 && qz >= 0 && qz < 131072) {
    // 17 bits per axis (51 bits total <= Number.MAX_SAFE_INTEGER) avoids BigInt heap allocations
    return qx * 17179869184 + qy * 131072 + qz;
  }
  const bx = BigInt(Math.round(x * 1000) + 1000000);
  const by = BigInt(Math.round(y * 1000) + 1000000);
  const bz = BigInt(Math.round(z * 1000) + 1000000);
  return `b:${(bx << 42n) | (by << 21n) | bz}`;
}

/**
 * Extracts stitched topological triangle shells from a loaded GLTF scene graph
 * without modifying or simplifying any source geometry until the caller commits.
 */
export function extractConnectedShells(loadedRoot, { minTriangles = 16 } = {}) {
  loadedRoot.updateMatrixWorld(true);
  const rootInvMatrix = new THREE.Matrix4().copy(loadedRoot.matrixWorld).invert();

  const sourceMeshes = [];
  loadedRoot.traverse((child) => {
    if (child.isMesh && child.geometry && child.geometry.attributes.position) {
      sourceMeshes.push(child);
    }
  });

  if (sourceMeshes.length === 0) return null;

  let totalVerts = 0;
  let totalTris = 0;
  let hasAnyUv = false;
  for (let m = 0; m < sourceMeshes.length; m++) {
    const geom = sourceMeshes[m].geometry;
    if (geom.attributes.uv) hasAnyUv = true;
    totalVerts += geom.attributes.position.count;
    totalTris += geom.index
      ? Math.floor(geom.index.count / 3)
      : Math.floor(geom.attributes.position.count / 3);
  }
  if (totalTris === 0) return null;

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const uvs = hasAnyUv ? new Float32Array(totalVerts * 2) : null;
  const triVertices = new Uint32Array(totalTris * 3);
  const triMaterials = new Array(totalTris);

  const tempVec = new THREE.Vector3();
  const tempNorm = new THREE.Vector3();
  const relMatrix = new THREE.Matrix4();
  const normalMatrix = new THREE.Matrix3();

  let vertWrite = 0;
  let triWrite = 0;

  for (let m = 0; m < sourceMeshes.length; m++) {
    const mesh = sourceMeshes[m];
    const geom = mesh.geometry;
    const posAttr = geom.attributes.position;
    const normAttr = geom.attributes.normal;
    const uvAttr = geom.attributes.uv;

    relMatrix.multiplyMatrices(rootInvMatrix, mesh.matrixWorld);
    normalMatrix.getNormalMatrix(relMatrix);

    const vertOffset = vertWrite;
    const count = posAttr.count;

    for (let i = 0; i < count; i++) {
      const vi = vertWrite++;
      const pBase = vi * 3;
      tempVec.fromBufferAttribute(posAttr, i).applyMatrix4(relMatrix);
      positions[pBase] = tempVec.x;
      positions[pBase + 1] = tempVec.y;
      positions[pBase + 2] = tempVec.z;

      if (normAttr) {
        tempNorm.fromBufferAttribute(normAttr, i).applyMatrix3(normalMatrix).normalize();
        normals[pBase] = tempNorm.x;
        normals[pBase + 1] = tempNorm.y;
        normals[pBase + 2] = tempNorm.z;
      } else {
        normals[pBase] = 0;
        normals[pBase + 1] = 1;
        normals[pBase + 2] = 0;
      }

      if (hasAnyUv) {
        const uBase = vi * 2;
        if (uvAttr) {
          uvs[uBase] = uvAttr.getX(i);
          uvs[uBase + 1] = uvAttr.getY(i);
        } else {
          uvs[uBase] = 0;
          uvs[uBase + 1] = 0;
        }
      }
    }

    const mat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
    const indexAttr = geom.index;
    if (indexAttr) {
      for (let i = 0; i + 2 < indexAttr.count; i += 3) {
        const ti = triWrite++;
        const tBase = ti * 3;
        triVertices[tBase] = indexAttr.getX(i) + vertOffset;
        triVertices[tBase + 1] = indexAttr.getX(i + 1) + vertOffset;
        triVertices[tBase + 2] = indexAttr.getX(i + 2) + vertOffset;
        triMaterials[ti] = mat;
      }
    } else {
      for (let i = 0; i + 2 < count; i += 3) {
        const ti = triWrite++;
        const tBase = ti * 3;
        triVertices[tBase] = i + vertOffset;
        triVertices[tBase + 1] = i + 1 + vertOffset;
        triVertices[tBase + 2] = i + 2 + vertOffset;
        triMaterials[ti] = mat;
      }
    }
  }

  // Stitch coincident vertices across GLTF primitive seams
  const spatialToRep = new Map();
  const parent = new Int32Array(totalVerts);
  for (let i = 0; i < totalVerts; i++) {
    const key = quantizeCoordKey(positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]);
    let rep = spatialToRep.get(key);
    if (rep === undefined) {
      spatialToRep.set(key, i);
      rep = i;
    }
    parent[i] = rep;
  }

  function find(x) {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  }

  function unite(a, b) {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent[rb] = ra;
  }

  for (let t = 0; t < totalTris; t++) {
    const a = triVertices[t * 3];
    const b = triVertices[t * 3 + 1];
    const c = triVertices[t * 3 + 2];
    unite(a, b);
    unite(b, c);
  }

  const triRoots = new Int32Array(totalTris);
  const componentMap = new Map();

  for (let t = 0; t < totalTris; t++) {
    const tBase = t * 3;
    const a = triVertices[tBase];
    const b = triVertices[tBase + 1];
    const c = triVertices[tBase + 2];
    const root = find(a);
    triRoots[t] = root;

    let comp = componentMap.get(root);
    if (!comp) {
      comp = {
        triCount: 0,
        writeCursor: 0,
        tris: null,
        material: triMaterials[t],
        min: [Infinity, Infinity, Infinity],
        max: [-Infinity, -Infinity, -Infinity],
      };
      componentMap.set(root, comp);
    }
    comp.triCount += 1;

    const a3 = a * 3;
    const ax = positions[a3], ay = positions[a3 + 1], az = positions[a3 + 2];
    if (ax < comp.min[0]) comp.min[0] = ax;
    if (ay < comp.min[1]) comp.min[1] = ay;
    if (az < comp.min[2]) comp.min[2] = az;
    if (ax > comp.max[0]) comp.max[0] = ax;
    if (ay > comp.max[1]) comp.max[1] = ay;
    if (az > comp.max[2]) comp.max[2] = az;

    const b3 = b * 3;
    const bx = positions[b3], by = positions[b3 + 1], bz = positions[b3 + 2];
    if (bx < comp.min[0]) comp.min[0] = bx;
    if (by < comp.min[1]) comp.min[1] = by;
    if (bz < comp.min[2]) comp.min[2] = bz;
    if (bx > comp.max[0]) comp.max[0] = bx;
    if (by > comp.max[1]) comp.max[1] = by;
    if (bz > comp.max[2]) comp.max[2] = bz;

    const c3 = c * 3;
    const cx = positions[c3], cy = positions[c3 + 1], cz = positions[c3 + 2];
    if (cx < comp.min[0]) comp.min[0] = cx;
    if (cy < comp.min[1]) comp.min[1] = cy;
    if (cz < comp.min[2]) comp.min[2] = cz;
    if (cx > comp.max[0]) comp.max[0] = cx;
    if (cy > comp.max[1]) comp.max[1] = cy;
    if (cz > comp.max[2]) comp.max[2] = cz;
  }

  const components = [];
  const compByRoot = new Map();
  const globalMin = [Infinity, Infinity, Infinity];
  const globalMax = [-Infinity, -Infinity, -Infinity];

  for (const [root, comp] of componentMap) {
    if (comp.triCount < minTriangles) continue;
    comp.tris = new Uint32Array(comp.triCount * 3);
    compByRoot.set(root, comp);

    const sx = comp.max[0] - comp.min[0];
    const sy = comp.max[1] - comp.min[1];
    const sz = comp.max[2] - comp.min[2];
    const maxDim = Math.max(sx, sy, sz, 1e-4);
    const minDim = Math.min(sx, sy, sz);
    comp.maxDim = maxDim;
    comp.minDim = minDim;
    comp.sphericity = minDim / maxDim;
    comp.center = [
      (comp.min[0] + comp.max[0]) * 0.5,
      (comp.min[1] + comp.max[1]) * 0.5,
      (comp.min[2] + comp.max[2]) * 0.5,
    ];
    components.push(comp);

    for (let k = 0; k < 3; k++) {
      globalMin[k] = Math.min(globalMin[k], comp.min[k]);
      globalMax[k] = Math.max(globalMax[k], comp.max[k]);
    }
  }

  if (components.length < 2) {
    return null;
  }

  for (let t = 0; t < totalTris; t++) {
    const comp = compByRoot.get(triRoots[t]);
    if (!comp) continue;
    const dst = comp.writeCursor;
    const src = t * 3;
    comp.tris[dst] = triVertices[src];
    comp.tris[dst + 1] = triVertices[src + 1];
    comp.tris[dst + 2] = triVertices[src + 2];
    comp.writeCursor = dst + 3;
  }

  return {
    components,
    sourceMeshes,
    positions,
    normals,
    uvs,
    hasAnyUv,
    totalVerts,
    globalMin,
    globalMax,
  };
}

/**
 * Creates a reusable vertex indexer & BufferGeometry builder for one or more
 * connected shells offset around a chosen local pivot point.
 */
export function createShellMeshBuilder(shellData) {
  const { positions, normals, uvs, hasAnyUv, totalVerts } = shellData;
  const vertexStamp = new Int32Array(totalVerts);
  const vertexLocalIdx = new Int32Array(totalVerts);
  let currentStamp = 0;

  return function buildShellMesh(comp, pivotCenter) {
    const stamp = ++currentStamp;
    const triCountLen = comp.tris.length;
    const localIndices = new Uint32Array(triCountLen);
    let uniqueCount = 0;

    for (let i = 0; i < triCountLen; i++) {
      const gIdx = comp.tris[i];
      if (vertexStamp[gIdx] !== stamp) {
        vertexStamp[gIdx] = stamp;
        vertexLocalIdx[gIdx] = uniqueCount++;
      }
      localIndices[i] = vertexLocalIdx[gIdx];
    }

    const localPos = new Float32Array(uniqueCount * 3);
    const localNorm = new Float32Array(uniqueCount * 3);
    const localUv = hasAnyUv ? new Float32Array(uniqueCount * 2) : null;

    const writeStamp = ++currentStamp;
    for (let i = 0; i < triCountLen; i++) {
      const gIdx = comp.tris[i];
      if (vertexStamp[gIdx] === writeStamp) continue;
      vertexStamp[gIdx] = writeStamp;
      const lIdx = vertexLocalIdx[gIdx];
      const dst3 = lIdx * 3;
      const src3 = gIdx * 3;
      localPos[dst3] = positions[src3] - pivotCenter.x;
      localPos[dst3 + 1] = positions[src3 + 1] - pivotCenter.y;
      localPos[dst3 + 2] = positions[src3 + 2] - pivotCenter.z;
      localNorm[dst3] = normals[src3];
      localNorm[dst3 + 1] = normals[src3 + 1];
      localNorm[dst3 + 2] = normals[src3 + 2];
      if (hasAnyUv) {
        const dst2 = lIdx * 2;
        const src2 = gIdx * 2;
        localUv[dst2] = uvs[src2];
        localUv[dst2 + 1] = uvs[src2 + 1];
      }
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(localPos, 3));
    geom.setAttribute('normal', new THREE.BufferAttribute(localNorm, 3));
    if (hasAnyUv) {
      geom.setAttribute('uv', new THREE.BufferAttribute(localUv, 2));
    }

    const indexBuffer = uniqueCount > 65535 ? localIndices : new Uint16Array(localIndices);
    geom.setIndex(new THREE.BufferAttribute(indexBuffer, 1));
    geom.computeBoundingBox();
    geom.computeBoundingSphere();

    return new THREE.Mesh(geom, comp.material);
  };
}

/**
 * Attaches an invisible 12-triangle raycast collider strictly on layer 2 so
 * interactive hit tests complete in <0.02ms without affecting rendered draw calls.
 */
export function attachBoxHitProxy(group, sizeVec, centerOffset, interactivePart) {
  const geo = new THREE.BoxGeometry(sizeVec.x, sizeVec.y, sizeVec.z);
  const mat = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  const proxy = new THREE.Mesh(geo, mat);
  proxy.position.copy(centerOffset);
  proxy.layers.set(2);
  proxy.userData.isHitProxy = true;
  proxy.userData.interactivePart = interactivePart;
  group.add(proxy);
  return proxy;
}
