import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ARTWORK_SPREADS,
  DEFAULT_MODEL_URLS,
  PROJECT_ARCHIVE,
  STUDIO_FEATURES,
  TAROT_CARDS_META,
} from './config/portfolioData.js';
import { ABOUT_SHADER_PARAM_KEYS, DEFAULT_SHADER_PARAMS } from './config/shaderDefaults.js';
import {
  DEFAULT_MOOD_INDEX,
  MOOD_THEMES,
  applyMoodThemeToDocument,
  getMoodTheme,
} from './config/moodThemes.js';
import { prefetchDefaultGlbs } from './engine/loaders/assetPrefetch.js';
import { useGlobalDragDrop } from './hooks/useGlobalDragDrop.js';
import { CottonGrainCanvas } from './components/background/CottonGrainCanvas.jsx';
import { InkPageSplashes } from './components/background/InkPageSplashes.jsx';
import { RuneCursor } from './components/cursor/RuneCursor.jsx';
import { HeaderNav } from './components/layout/HeaderNav.jsx';
import { FooterBar } from './components/layout/FooterBar.jsx';
import { LoadingScreen } from './components/layout/LoadingScreen.jsx';
import { WebGLStage } from './components/stage/WebGLStage.jsx';
import { TarotCard } from './components/stage/TarotCard.jsx';
import { ProjectsSection } from './components/projects/ProjectsSection.jsx';
import { ArtworkSection } from './components/artwork/ArtworkSection.jsx';
import { AboutSection } from './components/about/AboutSection.jsx';
import { ContactSection } from './components/contact/ContactSection.jsx';
import { DropOverlay } from './components/stage/DropOverlay.jsx';
import { StudioDrawer } from './components/drawer/StudioDrawer.jsx';

const loadEditorialModal = () =>
  import('./components/modals/EditorialModal.jsx').then((m) => ({
    default: m.EditorialModal,
  }));

const EditorialModal = lazy(loadEditorialModal);

const ALL_FOLIOS = ARTWORK_SPREADS.flatMap((spread) => [spread.left, spread.right]);
const VALID_SECTION_HASHES = new Set(['projects', 'artwork', 'about', 'contact']);
const MOOD_STORAGE_KEY = 'mr-atelier-mood';

function getInitialMoodIndex() {
  try {
    const raw = window.localStorage?.getItem(MOOD_STORAGE_KEY);
    if (!raw) return DEFAULT_MOOD_INDEX;
    const byId = MOOD_THEMES.findIndex((m) => m.id === raw);
    if (byId >= 0) return byId;
    const parsed = Number.parseInt(raw, 10);
    if (Number.isInteger(parsed) && parsed >= 0 && parsed < MOOD_THEMES.length) {
      return parsed;
    }
  } catch {
    // Storage unavailable in restricted browser contexts
  }
  return DEFAULT_MOOD_INDEX;
}

function resolveHashSection() {
  try {
    const raw = window.location.hash.replace(/^#/, '').toLowerCase();
    if (VALID_SECTION_HASHES.has(raw)) return raw;
  } catch {
    // Ignore hash read issues
  }
  return 'hero';
}

function getEffectiveStudioFeatures() {
  try {
    const studioParam = new URLSearchParams(window.location.search).get('studio');
    if (studioParam === '0' || studioParam === 'false') {
      return {
        ...STUDIO_FEATURES,
        showShaderDrawer: false,
        showAboutHandsStudio: false,
        showCardSwapButtons: false,
      };
    }
    if (studioParam === '1' || studioParam === 'true') {
      return {
        ...STUDIO_FEATURES,
        showShaderDrawer: true,
        showAboutHandsStudio: true,
        showCardSwapButtons: true,
      };
    }
  } catch {
    // Ignore URL query issues
  }
  return STUDIO_FEATURES;
}

// Start streaming default .glb models in parallel with React/Three initialization
prefetchDefaultGlbs(DEFAULT_MODEL_URLS);

export default function App() {
  const engineRef = useRef(null);
  const heroSectionRef = useRef(null);
  const projectsSectionRef = useRef(null);
  const artworkSectionRef = useRef(null);
  const aboutSectionRef = useRef(null);
  const contactSectionRef = useRef(null);
  const aboutSlotRef = useRef(null);
  const footerEyeSlotRef = useRef(null);
  const footerMirrorCanvasRef = useRef(null);
  const [footerEyeSnapshot, setFooterEyeSnapshot] = useState('');
  const leftCardCanvasRef = useRef(null);
  const rightCardCanvasRef = useRef(null);
  const leftCardInputRef = useRef(null);
  const rightCardInputRef = useRef(null);

  const [renderStyle, setRenderStyle] = useState('crosshatch');
  const [aboutRenderStyle, setAboutRenderStyle] = useState('crosshatch');
  const [params, setParams] = useState(() => ({ ...DEFAULT_SHADER_PARAMS }));
  const [moodIndex, setMoodIndex] = useState(() => getInitialMoodIndex());
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const studioFeatures = useMemo(() => getEffectiveStudioFeatures(), []);

  const activeMood = getMoodTheme(moodIndex);

  useEffect(() => {
    applyMoodThemeToDocument(activeMood);
    try {
      window.localStorage?.setItem(MOOD_STORAGE_KEY, activeMood.id);
    } catch {
      // Storage unavailable in restricted browser contexts
    }
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta && activeMood.cssVars?.['--paper-base']) {
      themeMeta.setAttribute('content', activeMood.cssVars['--paper-base']);
    }
  }, [activeMood]);

  const [activeModal, setActiveModal] = useState(null);
  const [activeProject, setActiveProject] = useState(null);
  const [activeFolio, setActiveFolio] = useState(null);
  const [activeSection, setActiveSection] = useState(() => resolveHashSection());
  const suppressHashSyncUntilRef = useRef(0);
  const [isTabHidden, setIsTabHidden] = useState(() =>
    typeof document !== 'undefined' ? document.hidden : false
  );

  const [customCards, setCustomCards] = useState({ left: null, right: null });
  const [artworkPreviews, setArtworkPreviews] = useState({ left: '', right: '' });
  const [aboutInteraction, setAboutInteraction] = useState({
    hoveredPart: null,
    activeLens: 'default',
    seals: { ink: false, code: false },
    wireframeRevealed: false,
    convergenceActive: false,
    eyeClickTick: 0,
  });
  const hasDefaultsConfigured = Boolean(
    DEFAULT_MODEL_URLS.handsUrl || DEFAULT_MODEL_URLS.eyeUrl
  );

  const [modelStatus, setModelStatus] = useState({
    statusBadge: hasDefaultsConfigured ? 'LOADING DEFAULT...' : 'PROCEDURAL SCULPT',
    handsLabel: DEFAULT_MODEL_URLS.handsUrl ? 'hands-final.glb' : 'Procedural Cradle',
    eyeLabel: DEFAULT_MODEL_URLS.eyeUrl ? 'eye-final.glb' : 'Procedural Astrolabe',
    hasCustomHands: Boolean(DEFAULT_MODEL_URLS.handsUrl),
    hasCustomEye: Boolean(DEFAULT_MODEL_URLS.eyeUrl),
    hasDefaultsConfigured,
    bootProgress: hasDefaultsConfigured ? 0 : 100,
    bootLabel: hasDefaultsConfigured ? 'INITIALIZING STUDIO' : 'READY',
    isInitialReady: !hasDefaultsConfigured,
  });

  useEffect(() => {
    if (!modelStatus.isInitialReady) return undefined;
    if (typeof window.requestIdleCallback === 'function') {
      const idleId = window.requestIdleCallback(() => {
        loadEditorialModal();
      }, { timeout: 1500 });
      return () => window.cancelIdleCallback(idleId);
    }
    const timer = window.setTimeout(() => {
      loadEditorialModal();
    }, 600);
    return () => window.clearTimeout(timer);
  }, [modelStatus.isInitialReady]);

  const isPaused = Boolean(activeModal || activeProject || activeFolio) || isTabHidden;

  // Support direct hash navigation on load (#projects, #artwork, #about, #contact) & browser history
  useEffect(() => {
    const scrollToTargetSection = (sectionId, behavior = 'auto') => {
      suppressHashSyncUntilRef.current = performance.now() + (behavior === 'smooth' ? 1500 : 500);
      setActiveSection(sectionId);
      if (sectionId === 'hero') {
        window.scrollTo({ top: 0, behavior });
        return;
      }
      const targetRef =
        sectionId === 'contact'
          ? contactSectionRef
          : sectionId === 'about'
            ? aboutSectionRef
            : sectionId === 'artwork'
              ? artworkSectionRef
              : projectsSectionRef;
      targetRef.current?.scrollIntoView({ behavior, block: 'start' });
    };

    const initialSection = resolveHashSection();
    if (initialSection !== 'hero') {
      requestAnimationFrame(() => scrollToTargetSection(initialSection, 'auto'));
    }

    const handleHashChange = () => {
      const target = resolveHashSection();
      scrollToTargetSection(target, 'smooth');
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Keep URL hash cleanly synchronized as reader navigates sections
  useEffect(() => {
    if (performance.now() < suppressHashSyncUntilRef.current) return;
    const nextHash = activeSection === 'hero' ? '' : `#${activeSection}`;
    if (window.location.hash !== nextHash) {
      const nextUrl = `${window.location.pathname}${window.location.search}${nextHash}`;
      window.history.replaceState(null, '', nextUrl);
    }
  }, [activeSection]);

  // Gently glide Hero Eye downward as the homepage scrolls out toward the Footer rune divider
  useEffect(() => {
    function handleHeroScrollProgress() {
      const engine = engineRef.current;
      if (engine) {
        const denom = Math.max((window.innerHeight || 800) * 0.72, 1);
        engine.setHeroScrollProgress(Math.min(1, Math.max(0, window.scrollY / denom)));
      }
      if (window.scrollY <= 24 && performance.now() >= suppressHashSyncUntilRef.current) {
        setActiveSection((prev) => (prev === 'hero' ? prev : 'hero'));
      }
    }
    handleHeroScrollProgress();
    window.addEventListener('scroll', handleHeroScrollProgress, { passive: true });
    return () => window.removeEventListener('scroll', handleHeroScrollProgress);
  }, []);

  useEffect(() => {
    const heroEl = heroSectionRef.current;
    const projectsEl = projectsSectionRef.current;
    const artworkEl = artworkSectionRef.current;
    const aboutEl = aboutSectionRef.current;
    const contactEl = contactSectionRef.current;
    if (
      !heroEl ||
      !projectsEl ||
      !artworkEl ||
      !aboutEl ||
      !contactEl ||
      typeof IntersectionObserver !== 'function'
    ) {
      return undefined;
    }

    const ratios = { hero: 1, projects: 0, artwork: 0, about: 0, contact: 0 };
    const observer = new IntersectionObserver(
      (entries) => {
        for (let i = 0; i < entries.length; i++) {
          const entry = entries[i];
          const val = entry.isIntersecting ? entry.intersectionRatio : 0;
          if (entry.target === heroEl) ratios.hero = val;
          else if (entry.target === projectsEl) ratios.projects = val;
          else if (entry.target === artworkEl) ratios.artwork = val;
          else if (entry.target === aboutEl) ratios.about = val;
          else if (entry.target === contactEl) ratios.contact = val;
        }

        let topSection = 'hero';
        let bestRatio = ratios.hero;
        if (ratios.projects > bestRatio) {
          topSection = 'projects';
          bestRatio = ratios.projects;
        }
        if (ratios.artwork > bestRatio) {
          topSection = 'artwork';
          bestRatio = ratios.artwork;
        }
        if (ratios.about > bestRatio) {
          topSection = 'about';
          bestRatio = ratios.about;
        }
        if (ratios.contact > bestRatio) {
          topSection = 'contact';
          bestRatio = ratios.contact;
        }
        if (bestRatio > 0.2 && performance.now() >= suppressHashSyncUntilRef.current) {
          setActiveSection((prev) => (prev === topSection ? prev : topSection));
        }
      },
      { threshold: [0.15, 0.35, 0.55, 0.75] }
    );

    const clearSuppress = () => {
      suppressHashSyncUntilRef.current = 0;
    };
    window.addEventListener('wheel', clearSuppress, { passive: true });
    window.addEventListener('touchstart', clearSuppress, { passive: true });

    observer.observe(heroEl);
    observer.observe(projectsEl);
    observer.observe(artworkEl);
    observer.observe(aboutEl);
    observer.observe(contactEl);
    return () => {
      window.removeEventListener('wheel', clearSuppress);
      window.removeEventListener('touchstart', clearSuppress);
      observer.disconnect();
    };
  }, []);

  const handleDropGlbFiles = useCallback((files) => {
    files.forEach((file) => {
      engineRef.current?.loadGlbFile(file, null);
    });
  }, []);

  const isDraggingGlb = useGlobalDragDrop(handleDropGlbFiles);

  useEffect(() => {
    function handleVisibilityChange() {
      setIsTabHidden(document.hidden);
    }
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        if (activeModal || activeProject || activeFolio) {
          setActiveModal(null);
          setActiveProject(null);
          setActiveFolio(null);
        } else if (isDrawerOpen) {
          setIsDrawerOpen(false);
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeModal, activeProject, activeFolio, isDrawerOpen]);

  const handleOpenModal = useCallback((modalType) => {
    setActiveProject(null);
    setActiveFolio(null);
    if (modalType === 'artwork') {
      setArtworkPreviews({
        left: leftCardCanvasRef.current?.toDataURL('image/png') || '',
        right: rightCardCanvasRef.current?.toDataURL('image/png') || '',
      });
    }
    setActiveModal(modalType);
  }, []);

  const handleCloseModal = useCallback(() => {
    setActiveModal(null);
    setActiveProject(null);
    setActiveFolio(null);
  }, []);

  const handleSelectSection = useCallback((sectionId) => {
    setIsDrawerOpen(false);
    suppressHashSyncUntilRef.current = performance.now() + 1500;
    setActiveSection(sectionId);
    const nextHash = sectionId === 'hero' ? '' : `#${sectionId}`;
    if (window.location.hash !== nextHash) {
      const nextUrl = `${window.location.pathname}${window.location.search}${nextHash}`;
      window.history.replaceState(null, '', nextUrl);
    }
    if (sectionId === 'hero') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const targetRef =
      sectionId === 'contact'
        ? contactSectionRef
        : sectionId === 'about'
          ? aboutSectionRef
          : sectionId === 'artwork'
            ? artworkSectionRef
            : projectsSectionRef;
    targetRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleScrollToProjects = useCallback(() => {
    handleSelectSection('projects');
  }, [handleSelectSection]);

  const handleSelectProject = useCallback((project) => {
    setActiveModal(null);
    setActiveFolio(null);
    setActiveProject(project);
  }, []);

  const handleStepProject = useCallback((delta) => {
    setActiveProject((prev) => {
      if (!prev || PROJECT_ARCHIVE.length === 0) return prev;
      const idx = PROJECT_ARCHIVE.findIndex((p) => p.id === prev.id);
      const safeIdx = idx >= 0 ? idx : 0;
      const nextIdx = (safeIdx + delta + PROJECT_ARCHIVE.length) % PROJECT_ARCHIVE.length;
      return PROJECT_ARCHIVE[nextIdx];
    });
  }, []);

  const handleInspectFolio = useCallback((folio) => {
    setActiveModal(null);
    setActiveProject(null);
    setActiveFolio(folio);
  }, []);

  const handleStepFolio = useCallback((delta) => {
    setActiveFolio((prev) => {
      if (!prev || ALL_FOLIOS.length === 0) return prev;
      const idx = ALL_FOLIOS.findIndex((f) => f.roman === prev.roman);
      const safeIdx = idx >= 0 ? idx : 0;
      const nextIdx = (safeIdx + delta + ALL_FOLIOS.length) % ALL_FOLIOS.length;
      return ALL_FOLIOS[nextIdx];
    });
  }, []);
  const handleToggleDrawer = useCallback(() => setIsDrawerOpen((prev) => !prev), []);
  const handleCloseDrawer = useCallback(() => setIsDrawerOpen(false), []);
  const handleOpenAbout = useCallback(() => handleSelectSection('about'), [handleSelectSection]);

  const handleAboutInteract = useCallback((evt) => {
    if (!evt) return;
    if (evt.type === 'hover') {
      setAboutInteraction((prev) =>
        prev.hoveredPart === evt.part ? prev : { ...prev, hoveredPart: evt.part }
      );
      return;
    }

    if (evt.type === 'click') {
      setAboutInteraction((prev) => {
        if (evt.part === 'left') {
          const nextLens = prev.convergenceActive
            ? 'convergence'
            : prev.activeLens === 'ink'
              ? 'default'
              : 'ink';
          return {
            ...prev,
            seals: { ...prev.seals, ink: true },
            activeLens: nextLens,
          };
        }
        if (evt.part === 'right') {
          const nextLens = prev.convergenceActive
            ? 'convergence'
            : prev.activeLens === 'code'
              ? 'default'
              : 'code';
          return {
            ...prev,
            seals: { ...prev.seals, code: true },
            wireframeRevealed: Boolean(evt.wireframeRevealed),
            activeLens: nextLens,
          };
        }
        if (evt.part === 'eye') {
          return { ...prev, eyeClickTick: prev.eyeClickTick + 1 };
        }
        return prev;
      });
    }
  }, []);

  const handleToggleConvergence = useCallback(() => {
    setAboutInteraction((prev) => {
      const next = !prev.convergenceActive;
      engineRef.current?.setConvergenceActive(next);
      return {
        ...prev,
        convergenceActive: next,
        activeLens: next ? 'convergence' : 'default',
        seals: next ? { ink: true, code: true } : prev.seals,
      };
    });
  }, []);

  const handleToggleWireframe = useCallback(() => {
    setAboutInteraction((prev) => {
      const next = !prev.wireframeRevealed;
      engineRef.current?.setWireframeRevealed(next);
      return { ...prev, wireframeRevealed: next };
    });
  }, []);

  const handleResetExploration = useCallback(() => {
    engineRef.current?.setConvergenceActive(false);
    engineRef.current?.setWireframeRevealed(false);
    setAboutInteraction((prev) => ({
      ...prev,
      activeLens: 'default',
      wireframeRevealed: false,
      convergenceActive: false,
    }));
  }, []);

  const handleParamChange = useCallback((key, value) => {
    engineRef.current?.updateParams({ [key]: value });
    setParams((prev) => ({ ...prev, [key]: value }));
  }, []);

  const handleResetSliders = useCallback(() => {
    const reset = { ...DEFAULT_SHADER_PARAMS };
    engineRef.current?.updateParams(reset);
    setParams(reset);
  }, []);

  const handleResetAboutSliders = useCallback(() => {
    const resetPatch = {};
    for (let i = 0; i < ABOUT_SHADER_PARAM_KEYS.length; i++) {
      const k = ABOUT_SHADER_PARAM_KEYS[i];
      resetPatch[k] = DEFAULT_SHADER_PARAMS[k];
    }
    engineRef.current?.updateParams(resetPatch);
    setParams((prev) => ({ ...prev, ...resetPatch }));
  }, []);

  const handleUploadGlb = useCallback((file, slot) => {
    engineRef.current?.loadGlbFile(file, slot);
  }, []);

  const handleResetModels = useCallback(() => {
    engineRef.current?.restoreDefaults();
  }, []);

  const handleUseProcedural = useCallback(() => {
    engineRef.current?.resetToProcedural();
  }, []);

  const handleTarotUpload = useCallback((file, side) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        setCustomCards((prev) => ({ ...prev, [side]: img }));
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }, []);

  const triggerCardUpload = useCallback((side) => {
    if (side === 'left') leftCardInputRef.current?.click();
    else rightCardInputRef.current?.click();
  }, []);

  const handleResetCard = useCallback((side) => {
    setCustomCards((prev) => ({ ...prev, [side]: null }));
  }, []);

  const handleSwapCardFromModal = useCallback(
    (side) => {
      setActiveModal(null);
      triggerCardUpload(side);
    },
    [triggerCardUpload]
  );

  const isSceneReady = modelStatus.isInitialReady;

  return (
    <>
      <LoadingScreen
        progress={modelStatus.bootProgress}
        statusLabel={modelStatus.bootLabel}
        isReady={isSceneReady}
      />
      <CottonGrainCanvas />
      <InkPageSplashes
        isPaused={isPaused || !isSceneReady || (activeSection !== 'hero' && activeSection !== 'about')}
      />
      <RuneCursor isPaused={isTabHidden} />
      <DropOverlay visible={isDraggingGlb} />

      <HeaderNav
        activeSection={activeSection}
        onSelectSection={handleSelectSection}
        onOpenModal={handleOpenModal}
      />

      {/* Section 01: Symmetrical 3-Column Hero Stage */}
      <main
        id="HeroSection"
        ref={heroSectionRef}
        className="snap-section relative z-10 w-full min-h-[calc(100svh-124px)] max-w-[1620px] mx-auto px-3 sm:px-6 lg:px-8 py-2 lg:py-0 flex flex-col lg:grid lg:grid-cols-[235px_minmax(0,1fr)_235px] xl:grid-cols-[260px_minmax(0,1fr)_260px] 2xl:grid-cols-[280px_minmax(0,1fr)_280px] items-center justify-center gap-4 lg:gap-6"
      >
        <WebGLStage
          engineRef={engineRef}
          aboutSlotRef={aboutSlotRef}
          footerEyeSlotRef={footerEyeSlotRef}
          footerMirrorCanvasRef={footerMirrorCanvasRef}
          desiredMode={
            activeSection === 'hero' ? 'hero' : activeSection === 'about' ? 'about' : 'footer'
          }
          renderStyle={renderStyle}
          aboutRenderStyle={aboutRenderStyle}
          params={params}
          shaderPalette={activeMood.shader}
          backdropInk={activeMood.cssVars['--ink']}
          isPaused={isPaused}
          onStatusChange={setModelStatus}
          onAboutInteract={handleAboutInteract}
          onEyeSnapshot={setFooterEyeSnapshot}
          onScrollToProjects={handleScrollToProjects}
        />

        <TarotCard
          meta={TAROT_CARDS_META.left}
          orderClass="order-2 lg:order-1"
          canvasRef={leftCardCanvasRef}
          fileInputRef={leftCardInputRef}
          customImage={customCards.left}
          tarotPalette={activeMood.tarot}
          isPaused={isPaused || !isSceneReady}
          showSwapButton={studioFeatures.showCardSwapButtons}
          onNavigateSection={
            studioFeatures.enableHeroCardPortals
              ? () => handleSelectSection('projects')
              : undefined
          }
          onUploadFile={handleTarotUpload}
        />

        <TarotCard
          meta={TAROT_CARDS_META.right}
          orderClass="order-3 lg:order-3"
          canvasRef={rightCardCanvasRef}
          fileInputRef={rightCardInputRef}
          customImage={customCards.right}
          tarotPalette={activeMood.tarot}
          isPaused={isPaused || !isSceneReady}
          showSwapButton={studioFeatures.showCardSwapButtons}
          onNavigateSection={
            studioFeatures.enableHeroCardPortals
              ? () => handleSelectSection('artwork')
              : undefined
          }
          onUploadFile={handleTarotUpload}
        />
      </main>

      {/* Section 02: Projects Archival Index */}
      <ProjectsSection
        sectionRef={projectsSectionRef}
        isPaused={isPaused || !isSceneReady}
        onSelectProject={handleSelectProject}
      />

      {/* Section 03: Hardcover Archival Sketchbook */}
      <ArtworkSection
        sectionRef={artworkSectionRef}
        isPaused={isPaused || !isSceneReady}
        moodId={activeMood.id}
        isDark={activeMood.isDark}
        onInspectFolio={handleInspectFolio}
      />

      {/* Section 04: Interactive Symmetrical Practice & Profile Archive */}
      <AboutSection
        sectionRef={aboutSectionRef}
        aboutSlotRef={aboutSlotRef}
        engineRef={engineRef}
        aboutInteraction={aboutInteraction}
        isPaused={isPaused || activeSection !== 'about'}
        isDrawerOpen={isDrawerOpen}
        showHandsStudio={studioFeatures.showAboutHandsStudio}
        onToggleDrawer={handleToggleDrawer}
        onSelectSection={handleSelectSection}
        onOpenModal={handleOpenModal}
        onToggleConvergence={handleToggleConvergence}
        onToggleWireframe={handleToggleWireframe}
        onResetExploration={handleResetExploration}
      />

      {/* Section 05: Interactive Envelope & Correspondence Desk */}
      <ContactSection
        sectionRef={contactSectionRef}
        moodId={activeMood.id}
        isDark={activeMood.isDark}
        isPaused={isPaused || activeSection !== 'contact'}
      />

      <FooterBar
        moodIndex={moodIndex}
        onChangeMood={setMoodIndex}
        isHero={activeSection === 'hero'}
        footerEyeSlotRef={footerEyeSlotRef}
        footerMirrorCanvasRef={footerMirrorCanvasRef}
        showMirrorCanvas={activeSection === 'about'}
        eyeSnapshotUrl={footerEyeSnapshot}
        isDrawerOpen={isDrawerOpen}
        showDrawerButton={activeSection === 'hero' && studioFeatures.showShaderDrawer}
        drawerButtonLabel="MODELS & SHADER"
        onToggleDrawer={handleToggleDrawer}
        onScrollToHero={() => handleSelectSection('hero')}
        onOpenAbout={handleOpenAbout}
      />

      <StudioDrawer
        isOpen={isDrawerOpen}
        onClose={handleCloseDrawer}
        activeSection={activeSection}
        modelStatus={modelStatus}
        renderStyle={renderStyle}
        onChangeRenderStyle={setRenderStyle}
        aboutRenderStyle={aboutRenderStyle}
        onChangeAboutRenderStyle={setAboutRenderStyle}
        params={params}
        onParamChange={handleParamChange}
        onResetSliders={handleResetSliders}
        onResetAboutSliders={handleResetAboutSliders}
        onUploadGlb={handleUploadGlb}
        onResetModels={handleResetModels}
        onUseProcedural={handleUseProcedural}
        onSwapCard={triggerCardUpload}
        onResetCard={handleResetCard}
      />

      {(activeModal || activeProject || activeFolio) && (
        <Suspense fallback={null}>
          <EditorialModal
            activeModal={activeModal}
            activeProject={activeProject}
            activeFolio={activeFolio}
            onClose={handleCloseModal}
            onStepProject={handleStepProject}
            onStepFolio={handleStepFolio}
            artworkPreviews={artworkPreviews}
            onSwapCardFromModal={handleSwapCardFromModal}
          />
        </Suspense>
      )}
    </>
  );
}
