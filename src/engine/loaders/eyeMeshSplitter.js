import * as THREE from 'three';
import { createShellMeshBuilder, extractConnectedShells } from './meshShellUtils.js';

const ATOM_RING_PRESETS = [
  { baseTiltX: 0.62, baseTiltY: 0.45, baseTiltZ: 0.15, spinZ: 1.45, precessY: 0.85, wobbleRate: 0.72, wobbleAmp: 0.36 },
  { baseTiltX: -0.58, baseTiltY: -0.52, baseTiltZ: -0.25, spinZ: -1.05, precessY: -0.64, wobbleRate: 0.54, wobbleAmp: 0.42 },
  { baseTiltX: 0.28, baseTiltY: -0.68, baseTiltZ: 0.32, spinZ: 0.72, precessY: 0.48, wobbleRate: 0.38, wobbleAmp: 0.30 },
];

/**
 * Splits a fused eye GLB (e.g. eye sphere + concentric rings exported in one mesh)
 * into separate concentric sub-groups: an eyeball core that can track the cursor,
 * and individual orbital rings that animate like an atom.
 *
 * Returns null if the model only has 1 topological shell so standard loading applies.
 */
export function splitEyeIntoCoreAndRings(loadedRoot, targetExtent = 1.18) {
  const shellData = extractConnectedShells(loadedRoot, { minTriangles: 16 });
  if (!shellData) return null;

  const { components, sourceMeshes, globalMin, globalMax } = shellData;

  const coreComponents = [];
  const ringComponents = [];
  for (const comp of components) {
    if (comp.sphericity >= 0.28) coreComponents.push(comp);
    else ringComponents.push(comp);
  }

  if (coreComponents.length === 0) {
    components.sort((a, b) => b.sphericity - a.sphericity);
    coreComponents.push(components[0]);
    ringComponents.push(...components.slice(1));
  }

  if (ringComponents.length === 0) {
    return null;
  }

  ringComponents.sort((a, b) => a.maxDim - b.maxDim);

  const coreMin = [Infinity, Infinity, Infinity];
  const coreMax = [-Infinity, -Infinity, -Infinity];
  for (const c of coreComponents) {
    for (let k = 0; k < 3; k++) {
      coreMin[k] = Math.min(coreMin[k], c.min[k]);
      coreMax[k] = Math.max(coreMax[k], c.max[k]);
    }
  }
  const pivotCenter = new THREE.Vector3(
    (coreMin[0] + coreMax[0]) * 0.5,
    (coreMin[1] + coreMax[1]) * 0.5,
    (coreMin[2] + coreMax[2]) * 0.5
  );

  const overallMaxDim = Math.max(
    globalMax[0] - globalMin[0],
    globalMax[1] - globalMin[1],
    globalMax[2] - globalMin[2],
    1e-4
  );
  const normScale = targetExtent / overallMaxDim;

  const buildComponentMesh = createShellMeshBuilder(shellData);

  for (const mesh of sourceMeshes) {
    mesh.geometry.dispose();
  }

  const wrapper = new THREE.Group();
  wrapper.scale.setScalar(normScale);

  const eyeCoreGroup = new THREE.Group();
  eyeCoreGroup.rotation.order = 'YXZ';
  for (const comp of coreComponents) {
    eyeCoreGroup.add(buildComponentMesh(comp, pivotCenter));
  }
  wrapper.add(eyeCoreGroup);

  const ringEntries = [];
  ringComponents.forEach((comp, idx) => {
    const preset = ATOM_RING_PRESETS[idx % ATOM_RING_PRESETS.length];
    const sign = idx % 2 === 0 ? 1 : -1;
    const speedFactor = 1.0 - Math.min(idx, 3) * 0.18;

    const orbitGroup = new THREE.Group();
    orbitGroup.rotation.order = 'YXZ';
    orbitGroup.rotation.set(
      preset.baseTiltX,
      preset.baseTiltY,
      preset.baseTiltZ
    );

    const spinGroup = new THREE.Group();
    spinGroup.add(buildComponentMesh(comp, pivotCenter));
    orbitGroup.add(spinGroup);
    wrapper.add(orbitGroup);

    ringEntries.push({
      orbitGroup,
      spinGroup,
      baseTiltX: preset.baseTiltX,
      baseTiltY: preset.baseTiltY,
      baseTiltZ: preset.baseTiltZ,
      spinZRate: preset.spinZ * speedFactor,
      precessYRate: preset.precessY * speedFactor,
      wobbleRate: preset.wobbleRate,
      wobbleAmp: preset.wobbleAmp * sign,
      orbitPhase: idx * 2.1,
      precessAngle: preset.baseTiltY,
    });
  });

  return {
    wrapper,
    eyeCoreGroup,
    ringEntries,
  };
}
