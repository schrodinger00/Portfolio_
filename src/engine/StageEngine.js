import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

import { DEFAULT_SHADER_PARAMS } from '../config/shaderDefaults.js';
import {
  createCrosshatchMaterial,
  getAboutLightDirectionFromAngles,
  getLightDirectionFromAngle,
  getRimDirectionFromLight,
} from './shaders/crosshatchShader.js';
import { createInkParticleSystem } from './particles/inkParticles.js';
import { createEyeTexture } from './procedural/eyeTexture.js';
import { createHandTexture } from './procedural/handTexture.js';
import { createRingEngravingTexture } from './procedural/ringTexture.js';
import {
  buildProceduralEyeGroup,
  buildProceduralHandsGroup,
} from './procedural/proceduralSculpture.js';
import { createGlbLoaderManager, normalizeLoadedGltf } from './loaders/glbModelLoader.js';
import { ABOUT_HAND_INTERACTION } from './loaders/handMeshSplitter.js';
import { createDepthBackdrop } from './stage/depthBackdrop.js';
import { disposeMaterialSafely, disposeObject3D } from './disposal.js';

export class StageEngine {
  constructor(
    container,
    {
      initialRenderStyle = 'crosshatch',
      initialAboutRenderStyle = 'crosshatch',
      initialParams = DEFAULT_SHADER_PARAMS,
      initialShaderPalette = {},
      defaultModels = {},
      onStatusChange,
      onAboutInteract,
      onEyeSnapshot,
    } = {}
  ) {
    this.container = container;
    this.renderStyle = initialRenderStyle;
    this.aboutRenderStyle = initialAboutRenderStyle;
    this.params = { ...DEFAULT_SHADER_PARAMS, ...initialParams };
    this.shaderPalette = {
      paperHighlight: initialShaderPalette.paperHighlight || '#ece9d8',
      paperMidtone: initialShaderPalette.paperMidtone || '#cfc9b4',
      shadowSepia: initialShaderPalette.shadowSepia || '#8f8774',
      inkColor: initialShaderPalette.inkColor || '#141311',
      sigilColor: initialShaderPalette.sigilColor || initialShaderPalette.inkColor || '#141311',
    };
    this.defaultModels = {
      handsUrl: defaultModels.handsUrl || null,
      eyeUrl: defaultModels.eyeUrl || null,
      aboutHandsUrl: defaultModels.aboutHandsUrl || null,
    };
    this.onStatusChange = onStatusChange;
    this.onAboutInteract = onAboutInteract;
    this.onEyeSnapshot = onEyeSnapshot;
    this._eyeSnapshotTimer = null;
    this.footerMirrorCanvas = null;
    this._footerMirrorCtx = null;
    this._tempDrawingSize = new THREE.Vector2();

    this.hasCustomHands = false;
    this.hasCustomEye = false;
    this.handsSource = 'procedural'; // 'procedural' | 'default' | 'custom'
    this.eyeSource = 'procedural';
    this.handsFileName = 'Procedural Cradle';
    this.eyeFileName = 'Procedural Astrolabe';
    this.statusBadge = 'PROCEDURAL SCULPT';
    this.isInitialReady = false;
    this.bootProgress = 0;
    this.bootLabel = 'INITIALIZING STUDIO';
    this._bootSlotProgress = { hands: 0, eye: 0 };

    this.isPaused = false;
    this.isDestroyed = false;
    this.rafId = null;
    this.lastFrameTime = performance.now();
    this._lastRenderTime = 0;
    this.elapsedTotal = 0;

    // Independent slot epoch guards allow parallel default/custom loads without race cancellation
    this.loadEpoch = { hands: 0, eye: 0, aboutHands: 0 };

    // Flat caches avoid scene.traverse() on every slider input event
    this.activeShaderMaterials = [];
    this.activeOutlineMaterials = [];
    this.activeOutlineMeshes = [];
    this.leftHandMaterials = [];
    this.rightHandMaterials = [];
    this.aboutLeftHandMaterials = [];
    this.aboutRightHandMaterials = [];
    this.eyeMaterials = [];
    this.eyeCoreGroup = null;
    this.ringEntries = [];
    this.leftHandGroup = null;
    this.rightHandGroup = null;
    this.aboutLeftHandGroup = null;
    this.aboutRightHandGroup = null;
    this.leftHandRestPos = new THREE.Vector3();
    this.rightHandRestPos = new THREE.Vector3();
    this.leftTipSpan = 0.72;
    this.rightTipSpan = 0.72;
    this.aboutLeftTipLocalX = 0.3235;
    this.aboutRightTipLocalX = -0.3454;
    this.aboutLeftWidth = 1.1;
    this.aboutRightWidth = 1.1;
    this.heroProxies = [];
    this.aboutProxies = [];
    this.interactiveProxies = [];
    this.eyeHitProxy = null;
    this.aboutHandsLoaded = false;
    this.aboutHandsLoadingPromise = null;
    this.aboutIdleHandle = null;

    this.stageMode = 'hero';
    this.heroScrollTarget = 0;
    this.heroScrollCurrent = 0;
    this.hoveredPart = null;
    this.wireframeRevealed = false;
    this.convergenceActive = false;
    this.eraBiasIndex = -1;
    this.aboutAnchors = {
      medNormX: 0.5,
      medNormY: 0.3,
      medNormRadiusX: 0.08,
      eyeNormX: 0.5,
      eyeNormY: 0.88,
      valid: false,
    };
    this.aboutWorld = {
      medX: 0,
      medY: 0.42,
      medRadius: 0.54,
      eyeX: 0,
      eyeY: -1.04,
      availSideSpan: 2.2,
      handScale: 0.92,
    };
    this.aboutSpring = {
      modeMix: 0,
      leftHover: 0,
      rightHover: 0,
      eyeHover: 0,
      leftRecoil: 0,
      rightRecoil: 0,
      eyePulse: 0,
      convergence: 0,
      wireMix: 0,
      eraTilt: 0,
      eraSpread: 0,
      lightFill: 0,
    };
    this.aboutOrbit = {
      isDragging: false,
      pointerId: null,
      startX: 0,
      startY: 0,
      lastX: 0,
      lastY: 0,
      moved: false,
      targetYaw: 0,
      targetPitch: 0,
      yaw: 0,
      pitch: 0,
    };

    this.raycaster = new THREE.Raycaster();
    this.raycaster.layers.set(2);
    this._tempLightDir = new THREE.Vector3();
    this._tempAboutLightDir = new THREE.Vector3();
    this._tempRimDir = new THREE.Vector3();
    this._tempEyeWorld = new THREE.Vector3();
    this._tempEyeNdc = new THREE.Vector3();
    this._tempRayOrigin = new THREE.Vector3();
    this._tempRayTarget = new THREE.Vector3();
    this._tempCanvasNdc = new THREE.Vector2();
    this._tempBoundsBox = new THREE.Box3();
    this._tempBoundsSphere = new THREE.Sphere();

    // Normalized cursor state in viewport NDC (-1..+1) for eye gaze & parallax tracking
    this.hasPointer = false;
    this.pointerNdc = new THREE.Vector2(0, 0);
    this.eyeGazeCurrent = { yaw: 0, pitch: 0 };
    this.parallaxCurrent = { yaw: 0, pitch: 0 };

    this.proceduralEyeTex = null;
    this.proceduralHandTex = null;
    this.proceduralRingTex = null;
    this.sharedProceduralTextures = new Set();

    this._initThree();
    this._initInkParticles();
    this._bindPointerTracking();

    this.loaderManager = createGlbLoaderManager(this.renderer);

    this.restoreDefaults({ isInitialBoot: true });
    this._startLoop();
  }

  _getEffectiveDpr() {
    const raw = window.devicePixelRatio || 1;
    if (this.stageMode === 'footer') {
      return Math.min(raw, 2.0);
    }
    // Dense photogrammetry/Tripo GLBs (300k+ tris) run crisply at 1.0 DPR with MSAA, eliminating non-integer resampling and double-allocations
    const expectsGlb = Boolean(this.defaultModels.handsUrl || this.defaultModels.eyeUrl);
    const cap = this.hasCustomHands || this.hasCustomEye || expectsGlb ? 1.0 : 1.5;
    return Math.min(raw, cap);
  }

  _ensurePbrEnvironment() {
    if (this.scene.environment || this.isDestroyed) return;
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.envRenderTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    this.scene.environment = this.envRenderTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();
  }

  _initThree() {
    const initW = Math.max(this.container.clientWidth, 300);
    const initH = Math.max(this.container.clientHeight, 300);
    const dpr = this._getEffectiveDpr();

    this.scene = new THREE.Scene();

    const aspect = initW / initH;
    this.camera = new THREE.PerspectiveCamera(this._getResponsiveFov(aspect), aspect, 0.1, 50);
    this.camera.position.set(0, 0.05, 4.3);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      stencil: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(initW, initH, false);
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.display = 'block';
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.container.appendChild(this.renderer.domElement);

    if (this.renderStyle === 'pbr') {
      this._ensurePbrEnvironment();
    }

    const hemiLight = new THREE.HemisphereLight(0xf6f4ea, 0x5c584f, 0.9);
    this.scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffaf0, 1.8);
    keyLight.position.set(2.4, 3.2, 3.0);
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xeae6d8, 1.1);
    rimLight.position.set(-2.6, 1.8, -2.0);
    this.scene.add(rimLight);

    this._cameraTarget = new THREE.Vector3(0, -0.08, 0);
    this.camera.lookAt(this._cameraTarget);

    this.depthBackdrop = createDepthBackdrop(this.shaderPalette);
    this.scene.add(this.depthBackdrop.group);

    this.sculptureRoot = new THREE.Group();
    this.sculptureRoot.rotation.order = 'YXZ';
    this.scene.add(this.sculptureRoot);

    this.handsAnchor = new THREE.Group();
    this.handsAnchor.position.set(0, this.params.handsY, 0);
    this.handsAnchor.rotation.x = -THREE.MathUtils.degToRad(this.params.handsPitch);
    this.sculptureRoot.add(this.handsAnchor);

    this.aboutHandsAnchor = new THREE.Group();
    this.aboutHandsAnchor.visible = false;
    this.sculptureRoot.add(this.aboutHandsAnchor);

    this.eyeAnchor = new THREE.Group();
    this.eyeAnchor.position.set(0, this.params.eyeY, 0);
    this.sculptureRoot.add(this.eyeAnchor);
  }

  _bindPointerTracking() {
    this._viewportW = window.innerWidth || 1;
    this._viewportH = window.innerHeight || 1;

    this._handleViewportResize = () => {
      this._viewportW = window.innerWidth || 1;
      this._viewportH = window.innerHeight || 1;
    };

    this._handlePointerMove = (e) => {
      if (this.isPaused) return;
      this.pointerNdc.set(
        (e.clientX / this._viewportW) * 2 - 1,
        -(e.clientY / this._viewportH) * 2 + 1
      );
      this.hasPointer = true;

      if (this.stageMode === 'about') {
        if (this.aboutOrbit.isDragging && this.convergenceActive) {
          const dx = e.clientX - this.aboutOrbit.lastX;
          const dy = e.clientY - this.aboutOrbit.lastY;
          this.aboutOrbit.lastX = e.clientX;
          this.aboutOrbit.lastY = e.clientY;
          if (
            Math.abs(e.clientX - this.aboutOrbit.startX) > 6 ||
            Math.abs(e.clientY - this.aboutOrbit.startY) > 6
          ) {
            this.aboutOrbit.moved = true;
          }
          this.aboutOrbit.targetYaw = THREE.MathUtils.clamp(
            this.aboutOrbit.targetYaw + dx * 0.0055,
            -0.95,
            0.95
          );
          this.aboutOrbit.targetPitch = THREE.MathUtils.clamp(
            this.aboutOrbit.targetPitch + dy * 0.0042,
            -0.55,
            0.55
          );
        } else {
          this._updateAboutHoverRaycast(e);
        }
      }
    };

    this._handleCanvasPointerDown = (e) => {
      if (this.isPaused || this.stageMode !== 'about' || e.button !== 0) return;
      if (e.target.closest?.('#StudioDrawer, button, a, input, select, textarea, label, [role="button"], .about-ui-interactive')) {
        return;
      }
      const hitPart = this._raycastAboutClient(e.clientX, e.clientY);
      this.aboutOrbit.pointerId = e.pointerId;
      this.aboutOrbit.startX = e.clientX;
      this.aboutOrbit.startY = e.clientY;
      this.aboutOrbit.lastX = e.clientX;
      this.aboutOrbit.lastY = e.clientY;
      this.aboutOrbit.moved = false;
      this.aboutOrbit.isDragging = this.convergenceActive;
      this.aboutOrbit.pendingPart = hitPart;
    };

    this._handleCanvasPointerUp = (e) => {
      if (this.stageMode !== 'about') return;
      const wasDragging = this.aboutOrbit.isDragging;
      const wasMoved = this.aboutOrbit.moved;
      const candidatePart = this.aboutOrbit.pendingPart;
      this.aboutOrbit.isDragging = false;
      this.aboutOrbit.pendingPart = null;

      if (wasDragging && wasMoved) return;
      if (e.target.closest?.('#StudioDrawer, button, a, input, select, textarea, label, [role="button"], .about-ui-interactive')) {
        return;
      }
      const part = candidatePart || this._raycastAboutClient(e.clientX, e.clientY);
      if (part) {
        this.triggerAboutPartClick(part);
      }
    };

    window.addEventListener('resize', this._handleViewportResize, { passive: true });
    window.addEventListener('pointermove', this._handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', this._handleCanvasPointerDown, { passive: true });
    window.addEventListener('pointerup', this._handleCanvasPointerUp, { passive: true });
  }

  _getResponsiveFov(aspect) {
    // Keep wide cupped hands cleanly unclipped on narrow portrait screens while framing large on desktop
    if (aspect < 0.95) {
      return Math.min(46, 35 + (0.95 - aspect) * 22);
    }
    return 35;
  }

  _ensureProceduralAssets() {
    if (!this.proceduralEyeTex) {
      this.proceduralEyeTex = createEyeTexture();
      this.sharedProceduralTextures.add(this.proceduralEyeTex);
    }
    if (!this.proceduralHandTex) {
      this.proceduralHandTex = createHandTexture();
      this.sharedProceduralTextures.add(this.proceduralHandTex);
    }
    if (!this.proceduralRingTex) {
      this.proceduralRingTex = createRingEngravingTexture();
      this.sharedProceduralTextures.add(this.proceduralRingTex);
    }
  }

  _initInkParticles() {
    const dpr = this._getEffectiveDpr();
    this.inkParticles = createInkParticleSystem(dpr, this.shaderPalette.sigilColor);
    this.scene.add(this.inkParticles.points);
  }

  _emitStatus() {
    if (this.isDestroyed || !this.onStatusChange) return;
    this.onStatusChange({
      statusBadge: this.statusBadge,
      handsLabel: this.handsFileName,
      eyeLabel: this.eyeFileName,
      hasCustomHands: this.hasCustomHands,
      hasCustomEye: this.hasCustomEye,
      hasDefaultsConfigured: Boolean(this.defaultModels.handsUrl || this.defaultModels.eyeUrl),
      bootProgress: this.bootProgress,
      bootLabel: this.bootLabel,
      isInitialReady: this.isInitialReady,
    });
  }

  _computeDefaultBadge() {
    if (this.handsSource === 'custom' && this.eyeSource === 'custom') return 'CUSTOM HANDS + EYE';
    if (this.handsSource === 'custom') return 'CUSTOM HANDS';
    if (this.eyeSource === 'custom') return 'CUSTOM EYE';
    if (this.handsSource === 'default' && this.eyeSource === 'default') return 'DEFAULT HANDS + EYE';
    if (this.handsSource === 'default') return 'DEFAULT HANDS';
    if (this.eyeSource === 'default') return 'DEFAULT EYE';
    return 'PROCEDURAL SCULPT';
  }

  _rebuildShaderCache() {
    this.activeShaderMaterials = [];
    this.activeOutlineMaterials = [];
    this.activeOutlineMeshes = [];
    this.leftHandMaterials = [];
    this.rightHandMaterials = [];
    this.aboutLeftHandMaterials = [];
    this.aboutRightHandMaterials = [];
    this.eyeMaterials = [];

    [this.handsAnchor, this.eyeAnchor, this.aboutHandsAnchor].forEach((group, groupIdx) => {
      group.traverse((child) => {
        if (!child.isMesh || child.userData?.isHitProxy) return;
        const mat = child.material;
        if (child.userData && child.userData.isOutlineClone) {
          this.activeOutlineMeshes.push(child);
          if (mat && mat.isShaderMaterial && mat.uniforms) {
            this.activeOutlineMaterials.push(mat);
          }
          return;
        }
        if (mat && mat.isShaderMaterial && mat.uniforms) {
          this.activeShaderMaterials.push(mat);
          const role = child.userData?.partRole;
          if (groupIdx === 2) {
            if (role === 'hand-left') {
              this.aboutLeftHandMaterials.push(mat);
            } else if (role === 'hand-right') {
              this.aboutRightHandMaterials.push(mat);
            }
          } else if (role === 'hand-left') {
            this.leftHandMaterials.push(mat);
          } else if (role === 'hand-right') {
            this.rightHandMaterials.push(mat);
          } else if (groupIdx === 1 || role === 'eye') {
            this.eyeMaterials.push(mat);
          }
        }
      });
    });
  }

  _rebuildInteractiveProxies() {
    this.heroProxies = [];
    this.aboutProxies = [];
    this.handsAnchor.traverse((child) => {
      if (child.isMesh && child.userData?.isHitProxy) this.heroProxies.push(child);
    });
    this.aboutHandsAnchor.traverse((child) => {
      if (child.isMesh && child.userData?.isHitProxy) this.aboutProxies.push(child);
    });
    const activeHands = this.aboutProxies.length > 0 ? this.aboutProxies : this.heroProxies;
    this.interactiveProxies = [...activeHands, ...(this.eyeHitProxy ? [this.eyeHitProxy] : [])];
  }

  _attachEyeHitProxy() {
    if (this.eyeHitProxy && this.eyeHitProxy.parent === this.eyeAnchor) return;
    const geo = new THREE.SphereGeometry(0.46, 10, 8);
    const mat = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
    const proxy = new THREE.Mesh(geo, mat);
    proxy.layers.set(2);
    proxy.userData.isHitProxy = true;
    proxy.userData.interactivePart = 'eye';
    this.eyeAnchor.add(proxy);
    this.eyeHitProxy = proxy;
  }

  applyRenderStyleToGroup(rootGroup, styleOverride = null) {
    const activeStyle = styleOverride || (rootGroup === this.aboutHandsAnchor ? this.aboutRenderStyle : this.renderStyle);
    this._tempBoundsBox.setFromObject(rootGroup);
    this._tempBoundsBox.getBoundingSphere(this._tempBoundsSphere);
    const modelRadius = Math.max(this._tempBoundsSphere.radius, 0.25);
    const dpr = this._getEffectiveDpr();

    const meshes = [];
    rootGroup.traverse((child) => {
      if (child.isMesh && !child.userData.isOutlineClone && !child.userData.isHitProxy) {
        meshes.push(child);
      }
    });

    meshes.forEach((mesh) => {
      mesh.castShadow = false;
      mesh.receiveShadow = false;

      if (!mesh.userData.originalMaterial) {
        mesh.userData.originalMaterial = mesh.material;
      }

      const prevOutline = mesh.children.find((c) => c.userData && c.userData.isOutlineClone);
      if (prevOutline) {
        mesh.remove(prevOutline);
        if (prevOutline.material) {
          disposeMaterialSafely(prevOutline.material, this.sharedProceduralTextures);
        }
      }

      if (
        mesh.material &&
        mesh.material !== mesh.userData.originalMaterial &&
        mesh.material.isShaderMaterial
      ) {
        mesh.material.dispose();
      }

      if (activeStyle === 'pbr') {
        mesh.material = mesh.userData.originalMaterial;
        if (mesh.material) {
          mesh.material.needsUpdate = true;
        }
      } else {
        const origMat = Array.isArray(mesh.userData.originalMaterial)
          ? mesh.userData.originalMaterial[0]
          : mesh.userData.originalMaterial;

        const triCount = mesh.geometry?.index
          ? mesh.geometry.index.count / 3
          : (mesh.geometry?.attributes?.position?.count || 0) / 3;
        // Reserve BackSide outline clone extrusion for lightweight procedural meshes; dense GLB rings use crisp single-pass contours
        const useRimOutline = triCount > 8000;

        const shaderMat = createCrosshatchMaterial(origMat, modelRadius, {
          isOutline: false,
          useRimOutline,
          renderStyle: activeStyle,
          params: this.params,
          dpr,
          shaderPalette: this.shaderPalette,
        });
        mesh.material = shaderMat;

        if (!useRimOutline) {
          const outlineMat = createCrosshatchMaterial(origMat, modelRadius, {
            isOutline: true,
            renderStyle: activeStyle,
            params: this.params,
            dpr,
            shaderPalette: this.shaderPalette,
          });
          const outlineMesh = new THREE.Mesh(mesh.geometry, outlineMat);
          outlineMesh.userData.isOutlineClone = true;
          outlineMesh.frustumCulled = mesh.frustumCulled;
          outlineMesh.visible = this.params.outlineWidth > 0.001;
          mesh.add(outlineMesh);
        }
      }
    });

    this._rebuildShaderCache();
  }

  setRenderStyle(nextStyle) {
    if (this.renderStyle === nextStyle) return;
    const prevWasPbr = this.renderStyle === 'pbr';
    const nextIsPbr = nextStyle === 'pbr';
    this.renderStyle = nextStyle;

    if (nextIsPbr) {
      this._ensurePbrEnvironment();
    }

    // Switching between crosshatch and charcoal only flips uRenderMode without recreating shaders
    if (!prevWasPbr && !nextIsPbr && this.activeShaderMaterials.length > 0) {
      this.updateShaderUniforms();
      this._scheduleEyeSnapshot(80);
      return;
    }

    this.applyRenderStyleToGroup(this.handsAnchor, nextStyle);
    this.applyRenderStyleToGroup(this.eyeAnchor, nextStyle);
    this.updateShaderUniforms();
    this._scheduleEyeSnapshot(80);
  }

  setAboutRenderStyle(nextStyle) {
    if (this.aboutRenderStyle === nextStyle) return;
    const prevWasPbr = this.aboutRenderStyle === 'pbr';
    const nextIsPbr = nextStyle === 'pbr';
    this.aboutRenderStyle = nextStyle;

    if (nextIsPbr) {
      this._ensurePbrEnvironment();
    }

    if (!prevWasPbr && !nextIsPbr && this.aboutLeftHandMaterials.length + this.aboutRightHandMaterials.length > 0) {
      this.updateShaderUniforms();
      return;
    }

    if (this.aboutHandsAnchor.children.length > 0) {
      this.applyRenderStyleToGroup(this.aboutHandsAnchor, nextStyle);
    }
    this.updateShaderUniforms();
  }

  updateParams(nextParams) {
    if (!nextParams) return;
    let changed = false;
    for (const key in nextParams) {
      if (this.params[key] !== nextParams[key]) {
        this.params[key] = nextParams[key];
        changed = true;
      }
    }
    if (!changed) return;
    this.updateShaderUniforms();
    this._scheduleEyeSnapshot(90);
  }

  setMoodShaderPalette(nextPalette, sigilColor) {
    if (!nextPalette) return;
    Object.assign(this.shaderPalette, nextPalette);
    if (sigilColor) {
      this.shaderPalette.sigilColor = sigilColor;
    }

    for (let i = 0; i < this.activeOutlineMaterials.length; i++) {
      this.activeOutlineMaterials[i].uniforms.uInkColor.value.set(this.shaderPalette.inkColor);
    }

    for (let i = 0; i < this.activeShaderMaterials.length; i++) {
      const u = this.activeShaderMaterials[i].uniforms;
      u.uPaperHighlight.value.set(this.shaderPalette.paperHighlight);
      u.uPaperMidtone.value.set(this.shaderPalette.paperMidtone);
      u.uShadowSepia.value.set(this.shaderPalette.shadowSepia);
      u.uInkColor.value.set(this.shaderPalette.inkColor);
    }

    this.depthBackdrop?.setPalette(this.shaderPalette, sigilColor);
    this.inkParticles?.setColor(this.shaderPalette.sigilColor);
    this._scheduleEyeSnapshot(60);
  }

  updateShaderUniforms() {
    getLightDirectionFromAngle(this.params.lightAngle, this._tempLightDir);
    getRimDirectionFromLight(this._tempLightDir, this._tempRimDir);
    getAboutLightDirectionFromAngles(
      this.params.aboutLightAngle ?? 0,
      this.params.aboutLightElevation ?? 57,
      this._tempAboutLightDir
    );
    const dpr = this._getEffectiveDpr();
    const showOutlines = this.renderStyle !== 'pbr' && this.params.outlineWidth > 0.001;
    const renderMode = this.renderStyle === 'charcoal' ? 1 : 0;

    for (let i = 0; i < this.activeOutlineMeshes.length; i++) {
      this.activeOutlineMeshes[i].visible = showOutlines;
    }

    for (let i = 0; i < this.activeOutlineMaterials.length; i++) {
      this.activeOutlineMaterials[i].uniforms.uOutlineWidth.value = this.params.outlineWidth;
    }

    for (let i = 0; i < this.activeShaderMaterials.length; i++) {
      const u = this.activeShaderMaterials[i].uniforms;
      u.uRenderMode.value = renderMode;
      u.uLightDir.value.copy(this._tempLightDir);
      u.uRimDir.value.copy(this._tempRimDir);
      if (u.uAboutLightDir) u.uAboutLightDir.value.copy(this._tempAboutLightDir);
      if (u.uAboutShadowDepth) u.uAboutShadowDepth.value = this.params.aboutShadowDepth ?? 0.73;
      if (u.uAboutHighlightLift) u.uAboutHighlightLift.value = this.params.aboutHighlightLift ?? 1.17;
      if (u.uAboutDepthAO) u.uAboutDepthAO.value = this.params.aboutDepthAO ?? 0.7;
      u.uTintStrength.value = this.params.tintStrength;
      u.uShadowDepth.value = this.params.shadowDepth;
      u.uHighlightLift.value = this.params.highlightLift;
      u.uContrast.value = this.params.contrast;
      u.uHatchDensity.value = this.params.hatchDensity;
      u.uHatchThickness.value = this.params.hatchThickness;
      u.uEdgeStrength.value = this.params.edgeStrength;
      u.uOutlineWidth.value = this.params.outlineWidth;
      u.uDpr.value = dpr;
    }

    const aboutRenderMode = this.aboutRenderStyle === 'charcoal' ? 1 : 0;
    const applyAboutInkOverrides = (mats) => {
      for (let i = 0; i < mats.length; i++) {
        const u = mats[i].uniforms;
        u.uRenderMode.value = aboutRenderMode;
        u.uTintStrength.value = this.params.aboutTintStrength ?? 0.0;
        u.uEdgeStrength.value = this.params.aboutEdgeStrength ?? 1.01;
        u.uContrast.value = this.params.aboutContrast ?? 4.0;
        u.uHatchDensity.value = this.params.aboutHatchDensity ?? 1.55;
        u.uHatchThickness.value = this.params.aboutHatchThickness ?? 0.67;
        u.uOutlineWidth.value = this.params.aboutOutlineWidth ?? 0.38;
      }
    };
    applyAboutInkOverrides(this.aboutLeftHandMaterials);
    applyAboutInkOverrides(this.aboutRightHandMaterials);

    this.inkParticles?.setDpr(dpr);
    if (this.stageMode === 'hero') {
      this.handsAnchor.scale.setScalar(this.params.handsScale);
      this.handsAnchor.position.y = this.params.handsY;
      this.handsAnchor.rotation.x = -THREE.MathUtils.degToRad(this.params.handsPitch);
      this.eyeAnchor.scale.setScalar(this.params.eyeScale);
      this.eyeAnchor.position.y = this.params.eyeY;
    } else if (this.stageMode === 'footer') {
      this.eyeAnchor.scale.setScalar(this.params.eyeScale * 1.56);
      this.eyeAnchor.position.set(0, 0, 0);
    } else {
      this._updateAboutChoreography(0.016, 0);
    }

    this.eyeAnchor.updateWorldMatrix(true, false);
    this._tempEyeWorld.setFromMatrixPosition(this.eyeAnchor.matrixWorld);
    for (let i = 0; i < this.activeShaderMaterials.length; i++) {
      this.activeShaderMaterials[i].uniforms.uEyeWorldPos.value.copy(this._tempEyeWorld);
    }

    this.depthBackdrop?.update({
      elapsedTime: this.elapsedTotal,
      handsY: this.params.handsY,
      breathOffset: 0,
      handsScale: this.params.handsScale,
      parallaxYaw: this.parallaxCurrent.yaw,
      parallaxPitch: this.parallaxCurrent.pitch,
      cameraDistance: this.camera.position.distanceTo(this._cameraTarget),
    });
  }

  _mountProceduralHands() {
    this._ensureProceduralAssets();
    disposeObject3D(this.handsAnchor, { protectedTextures: this.sharedProceduralTextures });
    const built = buildProceduralHandsGroup(this.proceduralHandTex);
    this.leftHandGroup = built.leftHandGroup;
    this.rightHandGroup = built.rightHandGroup;
    this.leftHandRestPos.copy(built.leftRestPos);
    this.rightHandRestPos.copy(built.rightRestPos);
    this.leftTipSpan = 0.72;
    this.rightTipSpan = 0.72;
    this.leftTipOffsetY = 0;
    this.rightTipOffsetY = 0;
    this.handsAnchor.add(built.wrapper);
    this.hasCustomHands = false;
    this.handsSource = 'procedural';
    this.handsFileName = 'Procedural Cradle';
    this.applyRenderStyleToGroup(this.handsAnchor);
    this._rebuildInteractiveProxies();
  }

  _mountProceduralEye() {
    this._ensureProceduralAssets();
    disposeObject3D(this.eyeAnchor, { protectedTextures: this.sharedProceduralTextures });
    this.eyeHitProxy = null;
    const { eyeAssembly, eyeCoreGroup, ringEntries } = buildProceduralEyeGroup(
      this.proceduralEyeTex,
      this.proceduralRingTex
    );
    this.eyeCoreGroup = eyeCoreGroup;
    this.ringEntries = ringEntries;
    this.eyeAnchor.add(eyeAssembly);
    this._attachEyeHitProxy();
    this.hasCustomEye = false;
    this.eyeSource = 'procedural';
    this.eyeFileName = 'Procedural Astrolabe';
    this.applyRenderStyleToGroup(this.eyeAnchor);
    this._rebuildInteractiveProxies();
  }

  _mountSlotWrapper(slot, normalized, label, sourceKind) {
    if (slot === 'aboutHands') {
      disposeObject3D(this.aboutHandsAnchor, { protectedTextures: this.sharedProceduralTextures });
      this.aboutLeftHandGroup = normalized.leftHandGroup || null;
      this.aboutRightHandGroup = normalized.rightHandGroup || null;
      this.aboutLeftTipLocalX = normalized.leftTipLocalX ?? 0.3235;
      this.aboutRightTipLocalX = normalized.rightTipLocalX ?? -0.3454;
      this.aboutLeftWidth = normalized.leftWidth || 1.1;
      this.aboutRightWidth = normalized.rightWidth || 1.1;
      this.aboutHandsAnchor.add(normalized.wrapper);
      this.aboutHandsLoaded = true;
      this.applyRenderStyleToGroup(this.aboutHandsAnchor);
      this.aboutHandsAnchor.visible = this.stageMode === 'about';
      if (this.stageMode === 'about') {
        this.handsAnchor.visible = false;
        this._updateAboutWorldFromAnchors();
        this._updateAboutChoreography(0.016, 0);
      }
    } else if (slot === 'hands') {
      disposeObject3D(this.handsAnchor, { protectedTextures: this.sharedProceduralTextures });
      this.leftHandGroup = normalized.leftHandGroup || null;
      this.rightHandGroup = normalized.rightHandGroup || null;
      if (normalized.leftRestPos) this.leftHandRestPos.copy(normalized.leftRestPos);
      else this.leftHandRestPos.set(0, 0, 0);
      if (normalized.rightRestPos) this.rightHandRestPos.copy(normalized.rightRestPos);
      else this.rightHandRestPos.set(0, 0, 0);
      this.leftTipSpan = normalized.leftTipSpan || 0.72;
      this.rightTipSpan = normalized.rightTipSpan || 0.72;
      this.handsAnchor.add(normalized.wrapper);
      this.hasCustomHands = true;
      this.handsSource = sourceKind;
      this.handsFileName = label;
      this.applyRenderStyleToGroup(this.handsAnchor);
    } else {
      disposeObject3D(this.eyeAnchor, { protectedTextures: this.sharedProceduralTextures });
      this.eyeHitProxy = null;
      this.eyeCoreGroup = normalized.eyeCoreGroup;
      this.ringEntries = normalized.ringEntries || [];
      this.eyeAnchor.add(normalized.wrapper);
      this._attachEyeHitProxy();
      this.hasCustomEye = true;
      this.eyeSource = sourceKind;
      this.eyeFileName = label;
      this.applyRenderStyleToGroup(this.eyeAnchor);
    }

    this._rebuildInteractiveProxies();
    this._syncRendererDpr();
    this.updateShaderUniforms();
    if (slot === 'eye') {
      this._scheduleEyeSnapshot(0);
    }
    this.statusBadge = this._computeDefaultBadge();
    this._emitStatus();
  }

  _syncRendererDpr() {
    if (!this.renderer || this.isDestroyed) return;
    const dpr = this._getEffectiveDpr();
    if (Math.abs(this.renderer.getPixelRatio() - dpr) > 0.01) {
      const w = Math.max(this.container.clientWidth, 300);
      const h = Math.max(this.container.clientHeight, 300);
      this.renderer.setPixelRatio(dpr);
      this.renderer.setSize(w, h, false);
    }
  }

  _syncBootProgress(label) {
    if (this.isInitialReady || !this._bootSlotProgress) return;
    const avg = (this._bootSlotProgress.hands + this._bootSlotProgress.eye) * 0.5;
    this.bootProgress = Math.max(this.bootProgress, Math.min(94, Math.round(avg * 100)));
    if (label) {
      this.bootLabel = label;
    }
  }

  async _loadGlbInternal(source, displayName, forcedSlot = null, { isDefault = false, silent = false } = {}) {
    const startEpochs = { ...this.loadEpoch };
    const slotEpoch = forcedSlot ? ++this.loadEpoch[forcedSlot] : null;

    if (!silent) {
      this.statusBadge = isDefault ? 'LOADING DEFAULT...' : 'DECODING GLB...';
      this._emitStatus();
    }

    try {
      let lastEmittedPct = -1;
      const onProgress = silent
        ? undefined
        : (pct) => {
            if (this.isDestroyed) return;
            if (lastEmittedPct !== -1 && pct < 100 && Math.abs(pct - lastEmittedPct) < 4) return;
            lastEmittedPct = pct;
            this.statusBadge = `LOADING ${pct}%`;
            if (isDefault && forcedSlot && !this.isInitialReady) {
              this._bootSlotProgress[forcedSlot] = Math.min(0.84, (pct / 100) * 0.84);
              this._syncBootProgress('FETCHING SCULPTURES');
            }
            this._emitStatus();
          };

      const gltf =
        typeof source === 'string'
          ? await this.loaderManager.loadFromUrl(source, onProgress, { useKtx2: !isDefault })
          : await this.loaderManager.loadFromFile(source, onProgress);

      if (this.isDestroyed) {
        disposeObject3D(gltf.scene || gltf.scenes[0]);
        return false;
      }

      if (isDefault && forcedSlot && !this.isInitialReady) {
        this._bootSlotProgress[forcedSlot] = 0.88;
        this._syncBootProgress('DECODING GEOMETRY');
        this._emitStatus();
      }

      const normalized = normalizeLoadedGltf(gltf, displayName, forcedSlot);
      const isStale = forcedSlot
        ? this.loadEpoch[forcedSlot] !== slotEpoch
        : this.loadEpoch[normalized.slot] !== startEpochs[normalized.slot];

      if (isStale) {
        disposeObject3D(normalized.wrapper);
        return false;
      }

      if (!forcedSlot) {
        this.loadEpoch[normalized.slot] += 1;
      }

      this._mountSlotWrapper(normalized.slot, normalized, displayName, isDefault ? 'default' : 'custom');

      if (isDefault && forcedSlot && !this.isInitialReady) {
        this._bootSlotProgress[forcedSlot] = 0.94;
        this._syncBootProgress('PREPARING INK STAGE');
        this._emitStatus();
      }

      return true;
    } catch (err) {
      console.error('GLB Load Error:', err);
      if (isDefault && forcedSlot) {
        if (forcedSlot === 'hands' && this.handsAnchor.children.length === 0) {
          this._mountProceduralHands();
        } else if (forcedSlot === 'eye' && this.eyeAnchor.children.length === 0) {
          this._mountProceduralEye();
        }
        this.updateShaderUniforms();
        if (!this.isInitialReady) {
          this._bootSlotProgress[forcedSlot] = 0.94;
          this._syncBootProgress('PREPARING INK STAGE');
        }
      }
      this.statusBadge = isDefault ? this._computeDefaultBadge() : 'GLB DECODE ERROR';
      this._emitStatus();
      return false;
    }
  }

  loadGlbFile(file, forcedSlot = null) {
    if (!file || this.isDestroyed) return Promise.resolve(false);
    return this._loadGlbInternal(file, file.name, forcedSlot, { isDefault: false });
  }

  loadGlbUrl(url, forcedSlot = null, { isDefault = false, silent = false } = {}) {
    if (!url || this.isDestroyed) return Promise.resolve(false);
    const filename = url.split('/').pop() || url;
    return this._loadGlbInternal(url, filename, forcedSlot, { isDefault, silent });
  }

  _ensureAboutHandsLoaded() {
    if (this.isDestroyed || this.aboutHandsLoaded || !this.defaultModels.aboutHandsUrl) {
      return Promise.resolve(this.aboutHandsLoaded);
    }
    if (this.aboutHandsLoadingPromise) return this.aboutHandsLoadingPromise;
    this.aboutHandsLoadingPromise = this.loadGlbUrl(this.defaultModels.aboutHandsUrl, 'aboutHands', {
      isDefault: true,
      silent: true,
    }).finally(() => {
      this.aboutHandsLoadingPromise = null;
    });
    return this.aboutHandsLoadingPromise;
  }

  _scheduleAboutHandsPrefetch() {
    if (this.isDestroyed || this.aboutHandsLoaded || this.aboutHandsLoadingPromise || !this.defaultModels.aboutHandsUrl) {
      return;
    }
    if (this.aboutIdleHandle !== null) return;
    if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
      this.aboutIdleHandle = window.requestIdleCallback(
        () => {
          this.aboutIdleHandle = null;
          this._ensureAboutHandsLoaded();
        },
        { timeout: 1200 }
      );
    } else {
      this.aboutIdleHandle = window.setTimeout(() => {
        this.aboutIdleHandle = null;
        this._ensureAboutHandsLoaded();
      }, 450);
    }
  }

  async restoreDefaults({ isInitialBoot = false } = {}) {
    const { handsUrl, eyeUrl } = this.defaultModels;
    const needsBootGate = isInitialBoot && !this.isInitialReady && Boolean(handsUrl || eyeUrl);

    if (needsBootGate) {
      this.sculptureRoot.visible = false;
      this._bootSlotProgress = {
        hands: handsUrl ? 0 : 1,
        eye: eyeUrl ? 0 : 1,
      };
      this.bootProgress = handsUrl && eyeUrl ? 2 : 50;
      this.bootLabel = 'FETCHING SCULPTURES';
    }

    const tasks = [];
    if (!handsUrl) {
      this.loadEpoch.hands += 1;
      this._mountProceduralHands();
    } else {
      tasks.push(this.loadGlbUrl(handsUrl, 'hands', { isDefault: true }));
    }

    if (!eyeUrl) {
      this.loadEpoch.eye += 1;
      this._mountProceduralEye();
    } else {
      tasks.push(this.loadGlbUrl(eyeUrl, 'eye', { isDefault: true }));
    }

    this.updateShaderUniforms();
    this.statusBadge = handsUrl || eyeUrl ? 'LOADING DEFAULT...' : 'PROCEDURAL SCULPT';
    if (!needsBootGate) {
      this.isInitialReady = true;
      this.bootProgress = 100;
      this.bootLabel = 'READY';
      this.sculptureRoot.visible = true;
    }
    this._emitStatus();

    if (needsBootGate) {
      await Promise.allSettled(tasks);
      if (this.isDestroyed) return;

      this.bootProgress = 96;
      this.bootLabel = 'COMPILING INK SHADERS';
      this._emitStatus();

      this.sculptureRoot.visible = true;
      try {
        if (typeof this.renderer.compileAsync === 'function') {
          await this.renderer.compileAsync(this.scene, this.camera);
        } else {
          this.renderer.compile(this.scene, this.camera);
        }
      } catch (err) {
        console.warn('Shader precompile fallback:', err);
      }

      if (this.isDestroyed) return;
      this.bootProgress = 100;
      this.bootLabel = 'READY';
      this.isInitialReady = true;
      this._emitStatus();
      this._scheduleEyeSnapshot(0);
    }

    this._scheduleAboutHandsPrefetch();
  }

  resetToProcedural() {
    this.loadEpoch.hands += 1;
    this.loadEpoch.eye += 1;

    this._mountProceduralHands();
    this._mountProceduralEye();

    this.statusBadge = 'PROCEDURAL SCULPT';
    this._syncRendererDpr();
    this.updateShaderUniforms();
    this._emitStatus();
  }

  setFooterMirrorCanvas(canvasEl) {
    if (this.isDestroyed) return;
    this.footerMirrorCanvas = canvasEl || null;
    this._footerMirrorCtx = canvasEl ? canvasEl.getContext('2d') : null;
  }

  attachToContainer(nextContainer, mode = this.stageMode) {
    if (this.isDestroyed || !nextContainer) return;
    if (this.container !== nextContainer) {
      if (this.renderer.domElement.parentNode !== nextContainer) {
        nextContainer.appendChild(this.renderer.domElement);
      }
      this.container = nextContainer;
      this.resize(nextContainer.clientWidth, nextContainer.clientHeight);
    }
    this.setStageMode(mode);
  }

  _scheduleEyeSnapshot(delayMs = 90) {
    if (this.isDestroyed || !this.onEyeSnapshot) return;
    if (this._eyeSnapshotTimer !== null) {
      window.clearTimeout(this._eyeSnapshotTimer);
      this._eyeSnapshotTimer = null;
    }
    if (delayMs <= 0) {
      this._captureFooterEyeSnapshot();
      return;
    }
    this._eyeSnapshotTimer = window.setTimeout(() => {
      this._eyeSnapshotTimer = null;
      this._captureFooterEyeSnapshot();
    }, delayMs);
  }

  _setEyeMaterialsDpr(dprVal) {
    for (let i = 0; i < this.eyeMaterials.length; i++) {
      const u = this.eyeMaterials[i].uniforms;
      if (u.uDpr) u.uDpr.value = dprVal;
    }
  }

  _captureFooterEyeSnapshot() {
    if (this.isDestroyed || !this.renderer || !this.scene || !this.camera || this.eyeAnchor.children.length === 0) {
      return;
    }
    const prevW = Math.max(this.container?.clientWidth || 300, 64);
    const prevH = Math.max(this.container?.clientHeight || 300, 64);
    const prevDpr = this.renderer.getPixelRatio();
    const prevFov = this.camera.fov;
    const prevAspect = this.camera.aspect;
    const prevTarget = this._cameraTarget.clone();
    const prevHandsVis = this.handsAnchor.visible;
    const prevAboutVis = this.aboutHandsAnchor.visible;
    const prevEyeVis = this.eyeAnchor.visible;
    const prevBackdropVis = this.depthBackdrop?.group?.visible ?? true;
    const prevInkVis = this.inkParticles?.points?.visible ?? true;
    const prevEyePos = this.eyeAnchor.position.clone();
    const prevEyeScale = this.eyeAnchor.scale.x;
    const prevRootRot = this.sculptureRoot.rotation.clone();
    const prevCoreRot = this.eyeCoreGroup ? this.eyeCoreGroup.rotation.clone() : null;

    try {
      this.renderer.setPixelRatio(1);
      this.renderer.setSize(192, 192, false);
      this.camera.fov = 35;
      this.camera.aspect = 1;
      this.camera.updateProjectionMatrix();
      this._cameraTarget.set(0, 0, 0);
      this.camera.lookAt(this._cameraTarget);

      this.sculptureRoot.rotation.set(0, 0, 0);
      this.handsAnchor.visible = false;
      this.aboutHandsAnchor.visible = false;
      this.eyeAnchor.visible = true;
      if (this.depthBackdrop?.group) this.depthBackdrop.group.visible = false;
      if (this.inkParticles?.points) this.inkParticles.points.visible = false;

      this.eyeAnchor.position.set(0, 0, 0);
      this.eyeAnchor.scale.setScalar((this.params.eyeScale || 1.17) * 1.56);
      if (this.eyeCoreGroup) this.eyeCoreGroup.rotation.set(0, 0, 0);

      this.eyeAnchor.updateWorldMatrix(true, false);
      this._tempEyeWorld.setFromMatrixPosition(this.eyeAnchor.matrixWorld);
      for (let i = 0; i < this.activeShaderMaterials.length; i++) {
        const u = this.activeShaderMaterials[i].uniforms;
        u.uEyeWorldPos.value.copy(this._tempEyeWorld);
        if (u.uFocusGlow) u.uFocusGlow.value = 0;
        if (u.uAboutLightFill) u.uAboutLightFill.value = 0;
      }
      this._setEyeMaterialsDpr(192 / 94);

      this.renderer.render(this.scene, this.camera);
      const dataUrl = this.renderer.domElement.toDataURL('image/png');
      if (dataUrl && dataUrl.length > 64) {
        this.onEyeSnapshot?.(dataUrl);
      }
    } finally {
      this.renderer.setPixelRatio(prevDpr);
      this.renderer.setSize(prevW, prevH, false);
      this.camera.fov = prevFov;
      this.camera.aspect = prevAspect;
      this.camera.updateProjectionMatrix();
      this._cameraTarget.copy(prevTarget);
      this.camera.lookAt(this._cameraTarget);

      this.sculptureRoot.rotation.copy(prevRootRot);
      this.eyeAnchor.position.copy(prevEyePos);
      this.eyeAnchor.scale.setScalar(prevEyeScale);
      if (this.eyeCoreGroup && prevCoreRot) this.eyeCoreGroup.rotation.copy(prevCoreRot);
      this.handsAnchor.visible = prevHandsVis;
      this.aboutHandsAnchor.visible = prevAboutVis;
      this.eyeAnchor.visible = prevEyeVis;
      if (this.depthBackdrop?.group) this.depthBackdrop.group.visible = prevBackdropVis;
      if (this.inkParticles?.points) this.inkParticles.points.visible = prevInkVis;
      this.updateShaderUniforms();
      this.renderer.render(this.scene, this.camera);
    }
  }

  setStageMode(nextMode) {
    if (this.isDestroyed || (nextMode !== 'hero' && nextMode !== 'about' && nextMode !== 'footer')) return;
    if (this.stageMode === nextMode) return;
    this.stageMode = nextMode;

    if (nextMode === 'hero') {
      this._setHoveredPart(null);
      this.aboutOrbit.isDragging = false;
      this.aboutOrbit.targetYaw = 0;
      this.aboutOrbit.targetPitch = 0;
      this.aboutOrbit.yaw = 0;
      this.aboutOrbit.pitch = 0;
      this.handsAnchor.visible = true;
      this.eyeAnchor.visible = true;
      this.aboutHandsAnchor.visible = false;
      if (this.depthBackdrop?.group) this.depthBackdrop.group.visible = true;
      if (this.inkParticles?.points) this.inkParticles.points.visible = true;
      this._cameraTarget.set(0, -0.08, 0);
      this.camera.lookAt(this._cameraTarget);
      this._resetHandsToHeroRest();
      this.aboutSpring.lightFill = 0;
      this._applyPartUniforms(this.leftHandMaterials, 0, 0, 0);
      this._applyPartUniforms(this.rightHandMaterials, 0, 0, 0);
      this._applyPartUniforms(this.aboutLeftHandMaterials, 0, 0, 0);
      this._applyPartUniforms(this.aboutRightHandMaterials, 0, 0, 0);
      this._applyPartUniforms(this.eyeMaterials, 0, 0, 0);
      this._syncRendererDpr();
      this.updateShaderUniforms();
    } else if (nextMode === 'footer') {
      this._setHoveredPart(null);
      this.aboutOrbit.isDragging = false;
      this.aboutOrbit.targetYaw = 0;
      this.aboutOrbit.targetPitch = 0;
      this.aboutOrbit.yaw = 0;
      this.aboutOrbit.pitch = 0;
      this.handsAnchor.visible = false;
      this.aboutHandsAnchor.visible = false;
      this.eyeAnchor.visible = true;
      if (this.depthBackdrop?.group) this.depthBackdrop.group.visible = false;
      if (this.inkParticles?.points) this.inkParticles.points.visible = false;
      this._cameraTarget.set(0, 0, 0);
      this.camera.lookAt(this._cameraTarget);
      this.eyeAnchor.position.set(0, 0, 0);
      this.eyeAnchor.scale.setScalar((this.params.eyeScale || 1.17) * 1.56);
      this.aboutSpring.lightFill = 0;
      this._applyPartUniforms(this.eyeMaterials, 0, 0, 0);
      this._syncRendererDpr();
      this.updateShaderUniforms();
    } else {
      this._ensureAboutHandsLoaded();
      this.eyeAnchor.visible = false;
      if (this.depthBackdrop?.group) this.depthBackdrop.group.visible = true;
      if (this.inkParticles?.points) this.inkParticles.points.visible = true;
      this._cameraTarget.set(0, -0.08, 0);
      this.camera.lookAt(this._cameraTarget);
      if (this.aboutLeftHandGroup && this.aboutRightHandGroup) {
        this.handsAnchor.visible = false;
        this.aboutHandsAnchor.visible = true;
      } else {
        this.handsAnchor.visible = !this.defaultModels.aboutHandsUrl;
      }
      this._syncRendererDpr();
      this._updateAboutWorldFromAnchors();
      this._updateAboutChoreography(0.016, 0);
    }
  }

  setHeroScrollProgress(progress) {
    const clamped = Math.max(0, Math.min(1, Number(progress) || 0));
    this.heroScrollTarget = clamped;
  }

  setAboutAnchors(anchors) {
    if (!anchors) return;
    this.aboutAnchors = { ...this.aboutAnchors, ...anchors, valid: true };
    this._updateAboutWorldFromAnchors();
  }

  setAboutEraBias(eraIndex) {
    this.eraBiasIndex = typeof eraIndex === 'number' ? eraIndex : -1;
  }

  setWireframeRevealed(revealed) {
    this.wireframeRevealed = Boolean(revealed);
  }

  setConvergenceActive(active) {
    const next = Boolean(active);
    if (this.convergenceActive === next) return;
    this.convergenceActive = next;
    if (next) {
      this.triggerInkBurstAtWorld(this.aboutWorld.medX, this.aboutWorld.medY, 0.2);
    } else {
      this.aboutOrbit.isDragging = false;
      this.aboutOrbit.targetYaw = 0;
      this.aboutOrbit.targetPitch = 0;
    }
  }

  triggerInkBurstAtWorld(x = 0, y = 0, z = 0) {
    this._tempEyeWorld.set(x, y, z);
    this.inkParticles?.emitBurst(this._tempEyeWorld);
  }

  triggerAboutPartClick(part) {
    if (!part) return;
    const activeLeft = this.stageMode === 'about' && this.aboutLeftHandGroup ? this.aboutLeftHandGroup : this.leftHandGroup;
    const activeRight = this.stageMode === 'about' && this.aboutRightHandGroup ? this.aboutRightHandGroup : this.rightHandGroup;
    if (part === 'left') {
      this.aboutSpring.leftRecoil = 1.0;
      if (activeLeft) {
        activeLeft.getWorldPosition(this._tempEyeWorld);
        this.inkParticles?.emitBurst(this._tempEyeWorld);
      }
    } else if (part === 'right') {
      this.aboutSpring.rightRecoil = 1.0;
      this.wireframeRevealed = !this.wireframeRevealed;
      if (activeRight) {
        activeRight.getWorldPosition(this._tempEyeWorld);
        this.inkParticles?.emitBurst(this._tempEyeWorld);
      }
    } else if (part === 'eye') {
      this.aboutSpring.eyePulse = 1.0;
      this.eyeAnchor.getWorldPosition(this._tempEyeWorld);
      this.inkParticles?.emitBurst(this._tempEyeWorld);
    }
    this.onAboutInteract?.({ type: 'click', part, wireframeRevealed: this.wireframeRevealed });
  }

  _resetHandsToHeroRest() {
    if (this.leftHandGroup) {
      this.leftHandGroup.position.copy(this.leftHandRestPos);
      this.leftHandGroup.rotation.set(0, 0, 0);
    }
    if (this.rightHandGroup) {
      this.rightHandGroup.position.copy(this.rightHandRestPos);
      this.rightHandGroup.rotation.set(0, 0, 0);
    }
    this.handsAnchor.position.set(0, this.params.handsY, 0);
    this.handsAnchor.rotation.set(-THREE.MathUtils.degToRad(this.params.handsPitch), 0, 0);
    this.handsAnchor.scale.setScalar(this.params.handsScale);
    this.eyeAnchor.position.set(0, this.params.eyeY, 0);
    this.eyeAnchor.scale.setScalar(this.params.eyeScale);
  }

  _unprojectNormAtZ0(normX, normY, outVec) {
    this._tempCanvasNdc.set(normX * 2 - 1, -(normY * 2 - 1));
    this._tempRayOrigin.set(this._tempCanvasNdc.x, this._tempCanvasNdc.y, 0.5).unproject(this.camera);
    this._tempRayOrigin.sub(this.camera.position).normalize();
    const t =
      Math.abs(this._tempRayOrigin.z) > 1e-4 ? -this.camera.position.z / this._tempRayOrigin.z : 4.3;
    outVec.copy(this.camera.position).addScaledVector(this._tempRayOrigin, t);
    return outVec;
  }

  _updateAboutWorldFromAnchors() {
    if (!this.camera) return;
    this.camera.updateMatrixWorld();
    const medCenter = this._unprojectNormAtZ0(
      this.aboutAnchors.medNormX,
      this.aboutAnchors.medNormY,
      this._tempLightDir
    );
    const medX = medCenter.x;
    const medY = medCenter.y;

    const rimWorld = this._unprojectNormAtZ0(
      this.aboutAnchors.medNormX + this.aboutAnchors.medNormRadiusX,
      this.aboutAnchors.medNormY,
      this._tempRimDir
    );
    const medRadius = Math.max(0.28, Math.abs(rimWorld.x - medX));

    const eyeFoot = this._unprojectNormAtZ0(
      this.aboutAnchors.eyeNormX,
      this.aboutAnchors.eyeNormY,
      this._tempRayTarget
    );
    const eyeX = eyeFoot.x;
    const eyeY = eyeFoot.y;

    const leftEdge = this._unprojectNormAtZ0(0.02, this.aboutAnchors.medNormY, this._tempEyeWorld);
    const availSideSpan = Math.max(0.55, Math.abs(leftEdge.x - medX) - 0.14);
    const handScale = THREE.MathUtils.clamp(availSideSpan * 0.48, 0.46, 1.06);

    this.aboutWorld = { medX, medY, medRadius, eyeX, eyeY, availSideSpan, handScale };
  }

  _setHoveredPart(nextPart) {
    if (this.hoveredPart === nextPart) return;
    this.hoveredPart = nextPart;
    window.dispatchEvent(new CustomEvent('atelier:cursor-lock', { detail: Boolean(nextPart) }));
    this.onAboutInteract?.({ type: 'hover', part: nextPart });
  }

  _raycastAboutClient(clientX, clientY) {
    if (this.interactiveProxies.length === 0 || !this.renderer?.domElement) return null;
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    if (
      clientX < rect.left ||
      clientX > rect.right ||
      clientY < rect.top ||
      clientY > rect.bottom
    ) {
      return null;
    }

    this._tempCanvasNdc.set(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );
    this.raycaster.setFromCamera(this._tempCanvasNdc, this.camera);
    const hits = this.raycaster.intersectObjects(this.interactiveProxies, false);
    for (let i = 0; i < hits.length; i++) {
      const part = hits[i].object.userData.interactivePart;
      if (part === 'eye' && !this.eyeAnchor.visible) continue;
      return part || null;
    }
    return null;
  }

  _updateAboutHoverRaycast(e) {
    if (e.target.closest?.('#StudioDrawer, button, a, input, select, textarea, label, [role="button"], .about-ui-interactive')) {
      this._setHoveredPart(null);
      return;
    }
    const hit = this._raycastAboutClient(e.clientX, e.clientY);
    this._setHoveredPart(hit);
  }

  _applyPartUniforms(materials, glow, wire, lightFill = 0) {
    for (let i = 0; i < materials.length; i++) {
      const u = materials[i].uniforms;
      if (u.uFocusGlow) u.uFocusGlow.value = glow;
      if (u.uWireReveal) u.uWireReveal.value = wire;
      if (u.uAboutLightFill) u.uAboutLightFill.value = lightFill;
    }
  }

  resize(width, height) {
    if (this.isDestroyed || width <= 0 || height <= 0) return;

    const dpr = this._getEffectiveDpr();
    const aspect = width / height;
    this.camera.fov = this._getResponsiveFov(aspect);
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(width, height, false);
    if (this.stageMode === 'about') {
      this._updateAboutWorldFromAnchors();
    }
    this.updateShaderUniforms();
  }

  setPaused(paused) {
    if (this.isDestroyed || this.isPaused === paused) return;
    this.isPaused = paused;

    if (paused) {
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    } else {
      this.lastFrameTime = performance.now();
      this._lastRenderTime = 0;
      this._startLoop();
    }
  }

  _startLoop() {
    if (this.isDestroyed || this.isPaused || this.rafId !== null) return;
    this.rafId = requestAnimationFrame(this._animate);
  }

  _updateEyeCursorTracking(dt) {
    if (!this.eyeCoreGroup) return;

    let targetYaw = 0;
    let targetPitch = 0;

    if (this.stageMode === 'about' && (this.hoveredPart === 'left' || this.hoveredPart === 'right')) {
      const targetGroup =
        this.hoveredPart === 'left'
          ? this.aboutLeftHandGroup || this.leftHandGroup
          : this.aboutRightHandGroup || this.rightHandGroup;
      if (targetGroup) {
        targetGroup.getWorldPosition(this._tempRayTarget).project(this.camera);
        this.eyeCoreGroup.updateWorldMatrix(false, false);
        this._tempEyeNdc.setFromMatrixPosition(this.eyeCoreGroup.matrixWorld).project(this.camera);
        const dx = this._tempRayTarget.x - this._tempEyeNdc.x;
        const dy = this._tempRayTarget.y - this._tempEyeNdc.y;
        targetYaw = THREE.MathUtils.clamp(dx * 0.72, -0.56, 0.56);
        targetPitch = THREE.MathUtils.clamp(-dy * 0.62, -0.42, 0.42);
      }
    } else if (this.hasPointer) {
      this.eyeCoreGroup.updateWorldMatrix(false, false);
      this._tempEyeNdc.setFromMatrixPosition(this.eyeCoreGroup.matrixWorld).project(this.camera);

      const dx = this.pointerNdc.x - this._tempEyeNdc.x;
      const dy = this.pointerNdc.y - this._tempEyeNdc.y;

      targetYaw = THREE.MathUtils.clamp(dx * 0.65, -0.52, 0.52);
      targetPitch = THREE.MathUtils.clamp(-dy * 0.55, -0.38, 0.38);
    }

    const smooth = 1 - Math.exp(-9.0 * dt);
    this.eyeGazeCurrent.yaw += (targetYaw - this.eyeGazeCurrent.yaw) * smooth;
    this.eyeGazeCurrent.pitch += (targetPitch - this.eyeGazeCurrent.pitch) * smooth;

    this.eyeCoreGroup.rotation.y = this.eyeGazeCurrent.yaw;
    this.eyeCoreGroup.rotation.x = this.eyeGazeCurrent.pitch;
  }

  _updateAtomRings(dt) {
    if (this.ringEntries.length === 0) return;
    const pulseBoost = 1 + this.aboutSpring.eyePulse * 2.4 + this.aboutSpring.convergence * 0.65;
    const speed = this.params.ringSpin * pulseBoost;

    for (let i = 0; i < this.ringEntries.length; i++) {
      const entry = this.ringEntries[i];
      entry.orbitPhase += dt * entry.wobbleRate * speed;
      entry.precessAngle += dt * entry.precessYRate * speed;

      entry.orbitGroup.rotation.x =
        entry.baseTiltX + Math.sin(entry.orbitPhase) * entry.wobbleAmp;
      entry.orbitGroup.rotation.y = entry.precessAngle;
      entry.orbitGroup.rotation.z =
        entry.baseTiltZ + Math.cos(entry.orbitPhase * 0.78) * (entry.wobbleAmp * 0.55);

      entry.spinGroup.rotation.z += dt * entry.spinZRate * speed;
    }
  }

  _updateSculptureParallax(dt) {
    const scaleBias = this.stageMode === 'about' ? 0.52 : 1.0;
    const targetYaw = this.hasPointer
      ? THREE.MathUtils.clamp(this.pointerNdc.x * 0.065 * scaleBias, -0.065, 0.065)
      : 0;
    const targetPitch = this.hasPointer
      ? THREE.MathUtils.clamp(-this.pointerNdc.y * 0.035 * scaleBias, -0.035, 0.035)
      : 0;

    const smooth = 1 - Math.exp(-5.5 * dt);
    this.parallaxCurrent.yaw += (targetYaw - this.parallaxCurrent.yaw) * smooth;
    this.parallaxCurrent.pitch += (targetPitch - this.parallaxCurrent.pitch) * smooth;

    const orbitSmooth = 1 - Math.exp(-7.5 * dt);
    this.aboutOrbit.yaw += (this.aboutOrbit.targetYaw - this.aboutOrbit.yaw) * orbitSmooth;
    this.aboutOrbit.pitch += (this.aboutOrbit.targetPitch - this.aboutOrbit.pitch) * orbitSmooth;

    this.sculptureRoot.rotation.y = this.parallaxCurrent.yaw + this.aboutOrbit.yaw;
    this.sculptureRoot.rotation.x = this.parallaxCurrent.pitch + this.aboutOrbit.pitch;
  }

  _updateAboutChoreography(dt, breathOffset) {
    const s = 1 - Math.exp(-9.0 * dt);
    const sConv = 1 - Math.exp(-4.6 * dt);
    const sp = this.aboutSpring;

    sp.leftHover += ((this.hoveredPart === 'left' ? 1 : 0) - sp.leftHover) * s;
    sp.rightHover += ((this.hoveredPart === 'right' ? 1 : 0) - sp.rightHover) * s;
    sp.eyeHover += ((this.hoveredPart === 'eye' ? 1 : 0) - sp.eyeHover) * s;
    sp.leftRecoil *= Math.exp(-6.5 * dt);
    sp.rightRecoil *= Math.exp(-6.5 * dt);
    sp.eyePulse *= Math.exp(-5.2 * dt);
    sp.convergence += ((this.convergenceActive ? 1 : 0) - sp.convergence) * sConv;
    sp.lightFill += ((this.params.aboutLightFill ?? 0.73) - sp.lightFill) * s;

    const targetWire = this.wireframeRevealed || this.convergenceActive ? 1.0 : sp.rightHover * 0.34;
    sp.wireMix += (targetWire - sp.wireMix) * s;

    const targetEraTilt = this.eraBiasIndex === 0 ? 1.0 : this.eraBiasIndex === 2 ? -1.0 : 0.0;
    const targetEraSpread = this.eraBiasIndex === 0 ? 0.05 : this.eraBiasIndex === 2 ? -0.05 : 0.0;
    sp.eraTilt += (targetEraTilt - sp.eraTilt) * s;
    sp.eraSpread += (targetEraSpread - sp.eraSpread) * s;

    const { medX, medY, medRadius, eyeX, eyeY, availSideSpan, handScale } = this.aboutWorld;
    const hasAboutGlb = Boolean(this.aboutLeftHandGroup && this.aboutRightHandGroup);
    const activeLeftGroup = hasAboutGlb ? this.aboutLeftHandGroup : this.leftHandGroup;
    const activeRightGroup = hasAboutGlb ? this.aboutRightHandGroup : this.rightHandGroup;
    const activeAnchor = hasAboutGlb ? this.aboutHandsAnchor : this.handsAnchor;

    if (hasAboutGlb) {
      this.handsAnchor.visible = false;
      this.aboutHandsAnchor.visible = true;
    }

    const fitScale = hasAboutGlb
      ? Math.min(handScale * 1.06, ((availSideSpan || 2.0) * 0.9) / Math.max(0.5, this.aboutLeftWidth, this.aboutRightWidth))
      : handScale;
    const userAboutScale = this.params.aboutHandsScale ?? 1.0;
    const activeScale = THREE.MathUtils.clamp(fitScale * userAboutScale, 0.32, 1.85);

    activeAnchor.position.set(0, 0, 0);
    activeAnchor.rotation.set(0, 0, 0);
    activeAnchor.scale.setScalar(activeScale);

    const wrapperScale = (activeAnchor.children[0]?.scale.x || 1) * activeScale;
    const invScale = wrapperScale > 1e-4 ? 1 / wrapperScale : 1;
    // Tip-to-tip gap directly across the central Spark; opens cleanly on Convergence for the rising Eye
    const sparkHalfGap = 0.095 * activeScale;
    const convergeOpenOffset = Math.max(0.2, medRadius * 0.78) * activeScale;
    const hoverMagY = this.hasPointer ? THREE.MathUtils.clamp(this.pointerNdc.y * 0.04, -0.045, 0.045) : 0;

    if (activeLeftGroup) {
      const cfg = ABOUT_HAND_INTERACTION.leftHand;
      const tipSpanOffset = hasAboutGlb ? this.aboutLeftTipLocalX : this.leftTipSpan * activeScale * invScale;
      const tipWorldX =
        medX -
        sparkHalfGap +
        (this.params.aboutLeftX || 0) * activeScale +
        sp.leftHover * cfg.hoverReach * activeScale +
        sp.leftRecoil * cfg.clickRecoil * activeScale -
        sp.convergence * convergeOpenOffset +
        sp.eraSpread;
      const tipWorldY =
        medY +
        (this.params.aboutLeftY || 0) * activeScale +
        breathOffset * 0.45 +
        sp.leftHover * (0.018 + hoverMagY) -
        sp.leftRecoil * 0.018;
      const wz = sp.leftHover * 0.14 + sp.convergence * 0.12;
      activeLeftGroup.position.set(tipWorldX * invScale - tipSpanOffset, tipWorldY * invScale, wz * invScale);
      activeLeftGroup.rotation.set(
        THREE.MathUtils.degToRad(this.params.aboutLeftRotX || 0) + sp.leftHover * 0.04 + sp.eraTilt * 0.032,
        THREE.MathUtils.degToRad(this.params.aboutLeftRotY || 0) + sp.leftHover * cfg.hoverYawOpen,
        THREE.MathUtils.degToRad(this.params.aboutLeftRotZ || 0) + sp.eraTilt * 0.048 + sp.leftHover * cfg.hoverRollLift + sp.leftRecoil * cfg.clickRecoil + sp.convergence * 0.035
      );
    }

    if (activeRightGroup) {
      const cfg = ABOUT_HAND_INTERACTION.rightHand;
      const tipSpanOffset = hasAboutGlb ? this.aboutRightTipLocalX : -this.rightTipSpan * activeScale * invScale;
      const tipWorldX =
        medX +
        sparkHalfGap +
        (this.params.aboutRightX || 0) * activeScale +
        sp.rightHover * cfg.hoverReach * activeScale +
        sp.rightRecoil * cfg.clickRecoil * activeScale +
        sp.convergence * convergeOpenOffset +
        sp.eraSpread;
      const tipWorldY =
        medY +
        (this.params.aboutRightY || 0) * activeScale -
        breathOffset * 0.45 +
        sp.rightHover * (0.018 + hoverMagY) -
        sp.rightRecoil * 0.018;
      const wz = sp.rightHover * 0.14 + sp.convergence * 0.12;
      activeRightGroup.position.set(tipWorldX * invScale - tipSpanOffset, tipWorldY * invScale, wz * invScale);
      activeRightGroup.rotation.set(
        THREE.MathUtils.degToRad(this.params.aboutRightRotX || 0) + sp.rightHover * 0.04 + sp.eraTilt * 0.032,
        THREE.MathUtils.degToRad(this.params.aboutRightRotY || 0) + sp.rightHover * cfg.hoverYawOpen,
        THREE.MathUtils.degToRad(this.params.aboutRightRotZ || 0) + sp.eraTilt * 0.048 + sp.rightHover * cfg.hoverRollLift + sp.rightRecoil * cfg.clickRecoil - sp.convergence * 0.035
      );
    }

    const baseEyeScale = this.params.eyeScale * 0.34;
    const convEyeScale = this.params.eyeScale * 0.82;
    const eyeScale = THREE.MathUtils.lerp(baseEyeScale, convEyeScale, sp.convergence) * (1 + sp.eyeHover * 0.12 + sp.eyePulse * 0.08);
    this.eyeAnchor.scale.setScalar(eyeScale);
    this.eyeAnchor.position.set(
      THREE.MathUtils.lerp(eyeX, medX, sp.convergence),
      THREE.MathUtils.lerp(eyeY, medY, sp.convergence) + Math.sin(this.elapsedTotal * 1.45) * 0.018,
      sp.convergence * 0.22
    );

    const activeLeftMats = hasAboutGlb ? this.aboutLeftHandMaterials : this.leftHandMaterials;
    const activeRightMats = hasAboutGlb ? this.aboutRightHandMaterials : this.rightHandMaterials;

    this._applyPartUniforms(
      activeLeftMats,
      sp.leftHover * 0.95 + sp.leftRecoil * 0.5,
      sp.convergence * 0.32,
      sp.lightFill
    );
    this._applyPartUniforms(
      activeRightMats,
      sp.rightHover * 0.95 + sp.rightRecoil * 0.5,
      sp.wireMix,
      sp.lightFill
    );
    this._applyPartUniforms(
      this.eyeMaterials,
      sp.eyeHover * 0.9 + sp.eyePulse * 0.8,
      sp.convergence * 0.45,
      sp.lightFill * 0.65
    );
  }

  _renderFooterEyeMirror() {
    const canvasEl = this.footerMirrorCanvas;
    const glCanvas = this.renderer?.domElement;
    if (
      this.isDestroyed ||
      !canvasEl ||
      !glCanvas ||
      !this.eyeAnchor ||
      this.eyeAnchor.children.length === 0
    ) {
      return;
    }

    const ctx = this._footerMirrorCtx || (this._footerMirrorCtx = canvasEl.getContext('2d'));
    if (!ctx) return;

    this.renderer.getDrawingBufferSize(this._tempDrawingSize);
    const bufW = this._tempDrawingSize.x;
    const bufH = this._tempDrawingSize.y;
    if (bufW < 32 || bufH < 32) return;

    const dpr = this.renderer.getPixelRatio();
    const fullCssW = bufW / dpr;
    const fullCssH = bufH / dpr;
    const mirrorDpr = Math.min(window.devicePixelRatio || 1, 2.0);
    const displayCss = Math.max(canvasEl.clientWidth || 94, 48);
    const desiredBuf = Math.round(displayCss * mirrorDpr);
    if (canvasEl.width !== desiredBuf || canvasEl.height !== desiredBuf) {
      canvasEl.width = desiredBuf;
      canvasEl.height = desiredBuf;
    }
    const eyeBufSize = Math.min(desiredBuf, bufW, bufH);
    const eyeCssSize = eyeBufSize / dpr;
    const eyeShaderDpr = eyeBufSize / displayCss;

    const prevFov = this.camera.fov;
    const prevAspect = this.camera.aspect;
    const prevTargetX = this._cameraTarget.x;
    const prevTargetY = this._cameraTarget.y;
    const prevTargetZ = this._cameraTarget.z;
    const prevRootX = this.sculptureRoot.rotation.x;
    const prevRootY = this.sculptureRoot.rotation.y;
    const prevRootZ = this.sculptureRoot.rotation.z;
    const prevHandsVis = this.handsAnchor.visible;
    const prevAboutVis = this.aboutHandsAnchor.visible;
    const prevEyeVis = this.eyeAnchor.visible;
    const prevBackdropVis = this.depthBackdrop?.group?.visible ?? true;
    const prevInkVis = this.inkParticles?.points?.visible ?? true;
    const prevEyeX = this.eyeAnchor.position.x;
    const prevEyeY = this.eyeAnchor.position.y;
    const prevEyeZ = this.eyeAnchor.position.z;
    const prevEyeScale = this.eyeAnchor.scale.x;

    try {
      this.renderer.setScissorTest(true);
      this.renderer.setViewport(0, 0, eyeCssSize, eyeCssSize);
      this.renderer.setScissor(0, 0, eyeCssSize, eyeCssSize);

      this.camera.fov = 35;
      this.camera.aspect = 1;
      this.camera.updateProjectionMatrix();
      this._cameraTarget.set(0, 0, 0);
      this.camera.lookAt(this._cameraTarget);

      this.sculptureRoot.rotation.set(
        this.parallaxCurrent.pitch,
        this.parallaxCurrent.yaw,
        0
      );
      this.handsAnchor.visible = false;
      this.aboutHandsAnchor.visible = false;
      this.eyeAnchor.visible = true;
      if (this.depthBackdrop?.group) this.depthBackdrop.group.visible = false;
      if (this.inkParticles?.points) this.inkParticles.points.visible = false;

      this.eyeAnchor.position.set(0, Math.sin(this.elapsedTotal * 1.55) * 0.022, 0);
      this.eyeAnchor.scale.setScalar((this.params.eyeScale || 1.17) * 1.56);

      this.eyeAnchor.updateWorldMatrix(true, true);
      this._tempEyeWorld.setFromMatrixPosition(this.eyeAnchor.matrixWorld);
      for (let i = 0; i < this.activeShaderMaterials.length; i++) {
        this.activeShaderMaterials[i].uniforms.uEyeWorldPos.value.copy(this._tempEyeWorld);
      }
      this._applyPartUniforms(this.eyeMaterials, 0, 0, 0);
      this._setEyeMaterialsDpr(eyeShaderDpr);

      this.renderer.render(this.scene, this.camera);

      ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
      ctx.drawImage(
        glCanvas,
        0,
        bufH - eyeBufSize,
        eyeBufSize,
        eyeBufSize,
        0,
        0,
        canvasEl.width,
        canvasEl.height
      );
      if (canvasEl.dataset.active !== 'true') {
        canvasEl.dataset.active = 'true';
      }
    } finally {
      this.renderer.setScissorTest(false);
      this.renderer.setViewport(0, 0, fullCssW, fullCssH);
      this.renderer.setScissor(0, 0, fullCssW, fullCssH);

      this.camera.fov = prevFov;
      this.camera.aspect = prevAspect;
      this.camera.updateProjectionMatrix();
      this._cameraTarget.set(prevTargetX, prevTargetY, prevTargetZ);
      this.camera.lookAt(this._cameraTarget);

      this.sculptureRoot.rotation.set(prevRootX, prevRootY, prevRootZ);
      this.handsAnchor.visible = prevHandsVis;
      this.aboutHandsAnchor.visible = prevAboutVis;
      this.eyeAnchor.visible = prevEyeVis;
      if (this.depthBackdrop?.group) this.depthBackdrop.group.visible = prevBackdropVis;
      if (this.inkParticles?.points) this.inkParticles.points.visible = prevInkVis;
      this.eyeAnchor.position.set(prevEyeX, prevEyeY, prevEyeZ);
      this.eyeAnchor.scale.setScalar(prevEyeScale);

      this.eyeAnchor.updateWorldMatrix(true, true);
      this._tempEyeWorld.setFromMatrixPosition(this.eyeAnchor.matrixWorld);
      for (let i = 0; i < this.activeShaderMaterials.length; i++) {
        this.activeShaderMaterials[i].uniforms.uEyeWorldPos.value.copy(this._tempEyeWorld);
      }
      this._setEyeMaterialsDpr(dpr);
    }
  }

  _animate = (now) => {
    this.rafId = null;
    if (this.isDestroyed || this.isPaused) return;

    this.rafId = requestAnimationFrame(this._animate);

    // Steady ~60 FPS pacing ceiling: passes all 60Hz vsyncs with jitter margin while halving GPU work on 120Hz+ screens
    if (this._lastRenderTime !== 0 && now - this._lastRenderTime < 13.5) return;
    this._lastRenderTime = now;

    const dt = Math.min((now - this.lastFrameTime) * 0.001, 0.05);
    this.lastFrameTime = now;
    this.elapsedTotal += dt;

    // Subtle living levitation on the mystical eye & breathing on the hands
    const breathOffset = Math.sin(this.elapsedTotal * 1.45 - 0.6) * 0.015;
    if (this.stageMode === 'about') {
      this._updateAboutChoreography(dt, breathOffset);
    } else if (this.stageMode === 'footer') {
      this.eyeAnchor.position.set(0, Math.sin(this.elapsedTotal * 1.55) * 0.022, 0);
      this.eyeAnchor.scale.setScalar((this.params.eyeScale || 1.17) * 1.56);
    } else {
      const scrollLerp = 1 - Math.exp(-dt * 12);
      this.heroScrollCurrent += (this.heroScrollTarget - this.heroScrollCurrent) * scrollLerp;
      this.eyeAnchor.position.y =
        this.params.eyeY + Math.sin(this.elapsedTotal * 1.45) * 0.032 - this.heroScrollCurrent * 0.85;
      this.handsAnchor.position.y = this.params.handsY + breathOffset;
    }

    // Eye core tracks cursor using current-frame parallax transform in a single matrix pass
    this._updateSculptureParallax(dt);
    this.eyeAnchor.updateWorldMatrix(true, false);
    this._tempEyeWorld.setFromMatrixPosition(this.eyeAnchor.matrixWorld);
    this._updateEyeCursorTracking(dt);
    this._updateAtomRings(dt);

    for (let i = 0; i < this.activeShaderMaterials.length; i++) {
      this.activeShaderMaterials[i].uniforms.uEyeWorldPos.value.copy(this._tempEyeWorld);
    }

    if (this.stageMode === 'about' && this.footerMirrorCanvas) {
      this._renderFooterEyeMirror();
    }

    if (this.stageMode !== 'footer') {
      this.depthBackdrop?.update({
        elapsedTime: this.elapsedTotal,
        handsY: this.stageMode === 'about' ? 0 : this.params.handsY,
        breathOffset,
        handsScale: this.params.handsScale,
        parallaxYaw: this.parallaxCurrent.yaw,
        parallaxPitch: this.parallaxCurrent.pitch,
        cameraDistance: this.camera.position.distanceTo(this._cameraTarget),
        stageMode: this.stageMode,
        medallionX: this.aboutWorld.medX,
        medallionY: this.aboutWorld.medY,
      });

      this.inkParticles?.update(this.elapsedTotal, this.parallaxCurrent.yaw);
    }
    this.renderer.render(this.scene, this.camera);
  };

  destroy() {
    this.isDestroyed = true;
    if (this._eyeSnapshotTimer !== null) {
      window.clearTimeout(this._eyeSnapshotTimer);
      this._eyeSnapshotTimer = null;
    }
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }

    window.dispatchEvent(new CustomEvent('atelier:cursor-lock', { detail: false }));
    window.removeEventListener('resize', this._handleViewportResize);
    window.removeEventListener('pointermove', this._handlePointerMove);
    window.removeEventListener('pointerdown', this._handleCanvasPointerDown);
    window.removeEventListener('pointerup', this._handleCanvasPointerUp);

    if (this.aboutIdleHandle !== null) {
      if (typeof window !== 'undefined' && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(this.aboutIdleHandle);
      } else {
        window.clearTimeout(this.aboutIdleHandle);
      }
      this.aboutIdleHandle = null;
    }

    this.loaderManager.dispose();

    disposeObject3D(this.handsAnchor, { protectedTextures: this.sharedProceduralTextures });
    disposeObject3D(this.aboutHandsAnchor, { protectedTextures: this.sharedProceduralTextures });
    disposeObject3D(this.eyeAnchor, { protectedTextures: this.sharedProceduralTextures });

    this.depthBackdrop?.dispose();
    this.inkParticles?.dispose();

    this.sharedProceduralTextures.forEach((tex) => tex.dispose());
    this.sharedProceduralTextures.clear();

    if (this.envRenderTarget) {
      this.envRenderTarget.dispose();
    }
    this.scene.environment = null;

    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
