import { memo, useEffect, useRef } from 'react';
import { DEFAULT_MODEL_URLS } from '../../config/portfolioData.js';
import { StageEngine } from '../../engine/StageEngine.js';

export const WebGLStage = memo(function WebGLStage({
  engineRef,
  aboutSlotRef,
  footerEyeSlotRef,
  footerMirrorCanvasRef,
  desiredMode = 'hero',
  renderStyle,
  aboutRenderStyle = 'crosshatch',
  params,
  shaderPalette,
  backdropInk,
  isPaused,
  onStatusChange,
  onAboutInteract,
  onEyeSnapshot,
  onScrollToProjects,
}) {
  const stageContainerRef = useRef(null);
  const initialStyleRef = useRef(renderStyle);
  const initialAboutStyleRef = useRef(aboutRenderStyle);
  const initialParamsRef = useRef(params);
  const initialPaletteRef = useRef(shaderPalette);
  const initialBackdropInkRef = useRef(backdropInk);
  const desiredModeRef = useRef(desiredMode);
  const statusCallbackRef = useRef(onStatusChange);
  const aboutInteractCallbackRef = useRef(onAboutInteract);
  const eyeSnapshotCallbackRef = useRef(onEyeSnapshot);
  const isPropPausedRef = useRef(isPaused);
  desiredModeRef.current = desiredMode;
  statusCallbackRef.current = onStatusChange;
  aboutInteractCallbackRef.current = onAboutInteract;
  eyeSnapshotCallbackRef.current = onEyeSnapshot;

  useEffect(() => {
    const heroContainer = stageContainerRef.current;
    const aboutContainer = aboutSlotRef?.current || null;
    const footerContainer = footerEyeSlotRef?.current || null;
    if (!heroContainer) return;

    const engine = new StageEngine(heroContainer, {
      initialRenderStyle: initialStyleRef.current,
      initialAboutRenderStyle: initialAboutStyleRef.current,
      initialParams: initialParamsRef.current,
      initialShaderPalette: {
        ...initialPaletteRef.current,
        sigilColor: initialBackdropInkRef.current,
      },
      defaultModels: DEFAULT_MODEL_URLS,
      onStatusChange: (status) => statusCallbackRef.current?.(status),
      onAboutInteract: (evt) => aboutInteractCallbackRef.current?.(evt),
      onEyeSnapshot: (url) => eyeSnapshotCallbackRef.current?.(url),
    });

    engineRef.current = engine;

    const resolveTarget = (mode) => {
      if (mode === 'about' && aboutContainer) return { container: aboutContainer, mode: 'about' };
      if (mode === 'footer' && footerContainer) return { container: footerContainer, mode: 'footer' };
      return { container: heroContainer, mode: 'hero' };
    };

    const initial = resolveTarget(desiredModeRef.current);
    engine.attachToContainer(initial.container, initial.mode);
    engine.setFooterMirrorCanvas(
      desiredModeRef.current === 'about' ? footerMirrorCanvasRef?.current || null : null
    );
    engine.setPaused(isPropPausedRef.current);

    function handleResize(entries) {
      for (let i = 0; i < entries.length; i++) {
        const entry = entries[i];
        if (entry.target === engine.container) {
          engine.resize(entry.target.clientWidth, entry.target.clientHeight);
        }
      }
    }

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(heroContainer);
    if (aboutContainer) resizeObserver.observe(aboutContainer);
    if (footerContainer) resizeObserver.observe(footerContainer);

    return () => {
      resizeObserver.disconnect();
      engine.destroy();
      if (engineRef.current === engine) {
        engineRef.current = null;
      }
    };
  }, [engineRef, aboutSlotRef, footerEyeSlotRef]);

  useEffect(() => {
    const engine = engineRef.current;
    const heroContainer = stageContainerRef.current;
    if (!engine || !heroContainer) return;
    let targetEl = heroContainer;
    let targetMode = 'hero';
    if (desiredMode === 'about' && aboutSlotRef?.current) {
      targetEl = aboutSlotRef.current;
      targetMode = 'about';
    } else if (desiredMode === 'footer' && footerEyeSlotRef?.current) {
      targetEl = footerEyeSlotRef.current;
      targetMode = 'footer';
    }
    engine.attachToContainer(targetEl, targetMode);
    engine.setFooterMirrorCanvas(
      desiredMode === 'about' ? footerMirrorCanvasRef?.current || null : null
    );
    engine.setPaused(isPropPausedRef.current);
  }, [engineRef, aboutSlotRef, footerEyeSlotRef, footerMirrorCanvasRef, desiredMode]);

  useEffect(() => {
    engineRef.current?.setRenderStyle(renderStyle);
  }, [engineRef, renderStyle]);

  useEffect(() => {
    engineRef.current?.setAboutRenderStyle(aboutRenderStyle);
  }, [engineRef, aboutRenderStyle]);

  useEffect(() => {
    engineRef.current?.updateParams(params);
  }, [engineRef, params]);

  useEffect(() => {
    engineRef.current?.setMoodShaderPalette(shaderPalette, backdropInk);
  }, [engineRef, shaderPalette, backdropInk]);

  useEffect(() => {
    isPropPausedRef.current = isPaused;
    engineRef.current?.setPaused(isPaused);
  }, [engineRef, isPaused]);

  return (
    <section
      aria-label="Interactive 3D Crosshatch Sculpture"
      className="order-1 lg:order-2 relative w-full h-[56vh] min-h-[380px] sm:h-[64vh] lg:h-[78vh] xl:h-[80vh] max-h-[860px] flex items-center justify-center"
    >
      <div
        ref={stageContainerRef}
        id="WebGLStage"
        className="w-full h-full relative z-10"
        style={{
          WebkitMaskImage: 'linear-gradient(to bottom, #000 0%, #000 80%, transparent 98%)',
          maskImage: 'linear-gradient(to bottom, #000 0%, #000 80%, transparent 98%)',
        }}
      />

      {/* Subtle Scroll Cue to Projects Section */}
      <button
        type="button"
        onClick={onScrollToProjects}
        className="z-20 absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-2 text-[10px] font-mono tracking-[0.2em] uppercase text-ink/50 hover:text-ink transition-colors whitespace-nowrap cursor-pointer"
      >
        <span>SCROLL TO PROJECTS</span>
        <span aria-hidden="true">↓</span>
      </button>
    </section>
  );
});
