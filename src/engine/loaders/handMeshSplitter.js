import * as THREE from 'three';
import {
  attachBoxHitProxy,
  createShellMeshBuilder,
  extractConnectedShells,
} from './meshShellUtils.js';

export const ABOUT_HAND_INTERACTION = {
  leftHand: {
    hoverReach: 0.085,
    hoverRollLift: 0.055,
    hoverYawOpen: 0.09,
    clickRecoil: -0.09,
  },
  rightHand: {
    hoverReach: -0.085,
    hoverRollLift: -0.055,
    hoverYawOpen: -0.09,
    clickRecoil: 0.09,
  },
};

/**
 * Prepares the pre-sculpted Creation-of-Adam GLB (`adam_left_hand` and `god_right_hand`)
 * for `#AboutSection` without disturbing the Hero model or running heavy vertex morphs.
 */
export function preparePreSculptedAboutHands(loadedRoot, targetExtent = 2.25) {
  loadedRoot.updateMatrixWorld(true);
  const leftNode = loadedRoot.getObjectByName('adam_left_hand');
  const rightNode = loadedRoot.getObjectByName('god_right_hand');
  if (!leftNode || !rightNode) return null;

  const measureAndWrap = (node, side) => {
    const group = new THREE.Group();
    group.name = side === 'left' ? 'aboutLeftHandGroup' : 'aboutRightHandGroup';
    group.rotation.order = 'ZYX';
    group.userData.handSide = side;

    node.position.set(0, 0, 0);
    node.rotation.set(0, 0, 0);
    node.scale.set(1, 1, 1);

    const localBox = new THREE.Box3();
    node.traverse((child) => {
      if (child.isMesh && child.geometry) {
        child.userData.partRole = side === 'left' ? 'hand-left' : 'hand-right';
        if (!child.geometry.boundingBox) child.geometry.computeBoundingBox();
        localBox.union(child.geometry.boundingBox);
      }
    });

    const size = localBox.getSize(new THREE.Vector3());
    const center = localBox.getCenter(new THREE.Vector3());
    const tipLocalX = side === 'left' ? localBox.max.x : localBox.min.x;

    group.add(node);

    const hitProxy = attachBoxHitProxy(
      group,
      new THREE.Vector3(size.x * 1.12, size.y * 1.35, Math.max(0.24, size.z * 1.15)),
      center,
      side
    );

    return {
      group,
      hitProxy,
      tipLocalX,
      width: size.x,
    };
  };

  const left = measureAndWrap(leftNode, 'left');
  const right = measureAndWrap(rightNode, 'right');

  const combinedWidth = Math.max(0.5, left.width + right.width);
  const normScale = targetExtent / combinedWidth;

  const wrapper = new THREE.Group();
  wrapper.scale.setScalar(normScale);
  wrapper.add(left.group);
  wrapper.add(right.group);

  return {
    wrapper,
    leftHandGroup: left.group,
    rightHandGroup: right.group,
    leftTipLocalX: left.tipLocalX,
    rightTipLocalX: right.tipLocalX,
    leftWidth: left.width * normScale,
    rightWidth: right.width * normScale,
    hitProxies: [left.hitProxy, right.hitProxy],
  };
}

/**
 * Splits a dual-hand Hero GLB model into independent left/right anatomical groups
 * centered around each palm pivot so Hero renders cleanly and interactively.
 */
export function splitHandsIntoLeftAndRight(loadedRoot, targetExtent = 2.15) {
  const shellData = extractConnectedShells(loadedRoot, { minTriangles: 64 });
  if (!shellData) return null;

  const { components, sourceMeshes, globalMin, globalMax } = shellData;
  const rawCenter = new THREE.Vector3(
    (globalMin[0] + globalMax[0]) * 0.5,
    (globalMin[1] + globalMax[1]) * 0.5,
    (globalMin[2] + globalMax[2]) * 0.5
  );

  const leftShells = [];
  const rightShells = [];
  for (let i = 0; i < components.length; i++) {
    const comp = components[i];
    if (comp.center[0] < rawCenter.x) leftShells.push(comp);
    else rightShells.push(comp);
  }

  if (leftShells.length === 0 || rightShells.length === 0) {
    return null;
  }

  const computeGroupCenter = (shells) => {
    const min = [Infinity, Infinity, Infinity];
    const max = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < shells.length; i++) {
      for (let k = 0; k < 3; k++) {
        min[k] = Math.min(min[k], shells[i].min[k]);
        max[k] = Math.max(max[k], shells[i].max[k]);
      }
    }
    return {
      center: new THREE.Vector3(
        (min[0] + max[0]) * 0.5,
        (min[1] + max[1]) * 0.5,
        (min[2] + max[2]) * 0.5
      ),
      size: new THREE.Vector3(max[0] - min[0], max[1] - min[1], max[2] - min[2]),
    };
  };

  const leftMetrics = computeGroupCenter(leftShells);
  const rightMetrics = computeGroupCenter(rightShells);

  const overallMaxDim = Math.max(
    globalMax[0] - globalMin[0],
    globalMax[1] - globalMin[1],
    globalMax[2] - globalMin[2],
    1e-4
  );
  const normScale = targetExtent / overallMaxDim;

  const buildShellMesh = createShellMeshBuilder(shellData);

  for (let i = 0; i < sourceMeshes.length; i++) {
    sourceMeshes[i].geometry.dispose();
  }

  const wrapper = new THREE.Group();
  wrapper.scale.setScalar(normScale);

  const assembleHandGroup = (shells, metrics, side) => {
    const group = new THREE.Group();
    group.name = side === 'left' ? 'leftHandGroup' : 'rightHandGroup';
    group.rotation.order = 'ZYX';
    group.userData.handSide = side;

    const restPos = new THREE.Vector3().subVectors(metrics.center, rawCenter);
    group.position.copy(restPos);

    for (let i = 0; i < shells.length; i++) {
      const mesh = buildShellMesh(shells[i], metrics.center);
      mesh.userData.partRole = side === 'left' ? 'hand-left' : 'hand-right';
      group.add(mesh);
    }

    const hitProxy = attachBoxHitProxy(
      group,
      new THREE.Vector3(metrics.size.x * 1.14, metrics.size.y * 1.24, metrics.size.z * 1.14),
      new THREE.Vector3(0, 0.06, 0),
      side
    );

    wrapper.add(group);
    return {
      group,
      restPos,
      hitProxy,
      tipSpan: Math.max(0.28, metrics.size.x * 0.5) * normScale,
    };
  };

  const left = assembleHandGroup(leftShells, leftMetrics, 'left');
  const right = assembleHandGroup(rightShells, rightMetrics, 'right');

  return {
    wrapper,
    leftHandGroup: left.group,
    rightHandGroup: right.group,
    leftRestPos: left.restPos,
    rightRestPos: right.restPos,
    leftTipSpan: left.tipSpan,
    rightTipSpan: right.tipSpan,
    hitProxies: [left.hitProxy, right.hitProxy],
  };
}
