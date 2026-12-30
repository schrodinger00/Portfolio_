import { memo, useCallback, useEffect, useRef, useState } from 'react';
import {
  ABOUT_PROFILE,
  ABOUT_TIMELINE,
  EYE_APHORISMS,
} from '../../config/portfolioData.js';
import { AboutMedallion } from './AboutMedallion.jsx';

export const AboutSection = memo(function AboutSection({
  sectionRef,
  aboutSlotRef,
  engineRef,
  aboutInteraction,
  isPaused = false,
  isDrawerOpen = false,
  showHandsStudio = true,
  onToggleDrawer,
  onSelectSection,
  onOpenModal,
  onToggleConvergence,
  onToggleWireframe,
  onResetExploration,
}) {
  const stageBoundsRef = useRef(null);
  const medallionAnchorRef = useRef(null);
  const eyeAnchorRef = useRef(null);
  const [aphorismIndex, setAphorismIndex] = useState(0);

  const {
    hoveredPart = null,
    activeLens = 'default',
    seals = { ink: false, code: false },
    wireframeRevealed = false,
    convergenceActive = false,
    eyeClickTick = 0,
  } = aboutInteraction || {};

  const bothSealsAwakened = Boolean(seals.ink && seals.code);

  useEffect(() => {
    if (eyeClickTick > 0) {
      setAphorismIndex((prev) => (prev + 1) % EYE_APHORISMS.length);
    }
  }, [eyeClickTick]);

  const syncAnchorMetrics = useCallback(() => {
    const stageEl = stageBoundsRef.current;
    const medEl = medallionAnchorRef.current;
    const eyeEl = eyeAnchorRef.current;
    const engine = engineRef.current;
    if (!stageEl || !medEl || !eyeEl || !engine) return;

    const sRect = stageEl.getBoundingClientRect();
    if (sRect.width < 10 || sRect.height < 10) return;

    const mRect = medEl.getBoundingClientRect();
    const eRect = eyeEl.getBoundingClientRect();

    engine.setAboutAnchors({
      medNormX: (mRect.left + mRect.width * 0.5 - sRect.left) / sRect.width,
      medNormY: (mRect.top + mRect.height * 0.5 - sRect.top) / sRect.height,
      medNormRadiusX: (mRect.width * 0.52) / sRect.width,
      eyeNormX: (eRect.left + eRect.width * 0.5 - sRect.left) / sRect.width,
      eyeNormY: (eRect.top + eRect.height * 0.5 - sRect.top) / sRect.height,
    });
  }, [engineRef]);

  useEffect(() => {
    const stageEl = stageBoundsRef.current;
    if (!stageEl) return undefined;

    syncAnchorMetrics();
    const ro = new ResizeObserver(syncAnchorMetrics);
    ro.observe(stageEl);
    return () => ro.disconnect();
  }, [syncAnchorMetrics]);

  const handleResumeClick = () => {
    onOpenModal('resume');
  };

  const lensData =
    activeLens === 'convergence'
      ? ABOUT_PROFILE.convergence
      : activeLens === 'ink'
        ? ABOUT_PROFILE.inkLens
        : activeLens === 'code'
          ? ABOUT_PROFILE.codeLens
          : null;

  const showLeftCallout = hoveredPart === 'left' || activeLens === 'ink';
  const showRightCallout = hoveredPart === 'right' || activeLens === 'code';

  return (
    <section
      id="AboutSection"
      ref={sectionRef}
      aria-label="About & Interactive Practice Archive"
      className="snap-section scroll-mt-[72px] relative z-10 w-full min-h-[calc(100svh-132px)] max-w-[1180px] mx-auto px-4 sm:px-8 pt-1 pb-6 flex flex-col justify-between"
    >
      {/* Unified Stage Bounds hosting WebGL Canvas + Medallion & Celestial Axis */}
      <div
        ref={stageBoundsRef}
        className="relative w-full min-h-[560px] md:min-h-[calc(100svh-140px)] flex flex-col justify-between"
      >
        {/* Re-parented Single WebGL Canvas Host */}
        <div
          ref={aboutSlotRef}
          id="AboutWebGLSlot"
          aria-hidden="true"
          className="absolute inset-0 z-[15] w-full h-full pointer-events-none"
        />

        {/* Halo, Drifting Feathers, Wireframe Graph, Double-Helix Conduit & Filigree */}
        <AboutMedallion
          medallionAnchorRef={medallionAnchorRef}
          eyeAnchorRef={eyeAnchorRef}
          hoveredPart={hoveredPart}
          inkAwakened={seals.ink}
          codeAwakened={seals.code}
          wireframeRevealed={wireframeRevealed}
          convergenceActive={convergenceActive}
          bothSealsAwakened={bothSealsAwakened}
          isPaused={isPaused}
          onTriggerConvergence={onToggleConvergence}
          onTriggerPartClick={(part) => engineRef.current?.triggerAboutPartClick(part)}
        />

        {/* Quiet Hover / Active Exploration Strip (invisible clutter-free margins at rest) */}
        <div className="relative z-20 flex items-center justify-between gap-3 pt-1 min-h-[26px] pointer-events-none">
          <span
            className={`font-mono text-[9.5px] tracking-[0.2em] uppercase text-ink transition-opacity duration-300 ${
              showLeftCallout ? 'opacity-85' : 'opacity-0'
            }`}
          >
            PLATE I • HAND OF INK
          </span>

          {bothSealsAwakened && (
            <button
              type="button"
              onClick={onToggleConvergence}
              className={`about-ui-interactive pointer-events-auto font-mono text-[9.5px] tracking-[0.2em] uppercase px-3 py-1 rounded-full border transition-all cursor-pointer ${
                convergenceActive
                  ? 'border-ink bg-ink text-paper-light'
                  : 'border-ink/45 bg-paper-light/90 text-ink hover:bg-ink hover:text-paper-light'
              }`}
            >
              {convergenceActive ? '✦ FOLD CONVERGENCE' : '✦ IGNITE CONVERGENCE'}
            </button>
          )}

          <span
            className={`font-mono text-[9.5px] tracking-[0.2em] uppercase text-ink transition-opacity duration-300 ${
              showRightCallout ? 'opacity-85' : 'opacity-0'
            }`}
          >
            PLATE II • HAND OF CODE
          </span>
        </div>

        {/* Centered Lower Two-Column Practice Dossier & Chronology */}
        <div className="relative z-20 w-full max-w-[980px] mx-auto mt-[210px] sm:mt-[228px] md:mt-[218px] lg:mt-[235px] pb-8 md:pb-10 grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_120px_minmax(0,1fr)] items-end gap-8 md:gap-4 pointer-events-none">
          {/* Left Column: Core Statement OR Active Hand Exploration Lens */}
          <div className="about-ui-interactive pointer-events-auto max-w-md space-y-3 bg-paper-light/45 md:bg-transparent backdrop-blur-[1px] md:backdrop-blur-none rounded-lg p-2 md:p-0">
            {lensData ? (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 border-b border-ink/55 pb-2">
                  <h2 className="font-serif text-xl sm:text-2xl tracking-[0.04em] text-ink leading-tight">
                    {lensData.title}
                  </h2>
                  <button
                    type="button"
                    onClick={onResetExploration}
                    className="font-mono text-[9.5px] tracking-[0.18em] uppercase text-ink-muted hover:text-ink underline underline-offset-4 cursor-pointer shrink-0"
                  >
                    RESET
                  </button>
                </div>
                <p className="font-serif text-base sm:text-lg text-ink/90 leading-relaxed">
                  {lensData.summary}
                </p>
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  {activeLens === 'ink' && (
                    <button
                      type="button"
                      onClick={() => onSelectSection('artwork')}
                      className="px-4 py-1.5 rounded-full border border-ink/40 text-ink hover:bg-ink hover:text-paper-light font-mono text-[10px] tracking-[0.18em] uppercase transition-colors cursor-pointer"
                    >
                      {ABOUT_PROFILE.inkLens.ctaLabel}
                    </button>
                  )}
                  {(activeLens === 'code' || activeLens === 'convergence') && (
                    <>
                      <button
                        type="button"
                        onClick={onToggleWireframe}
                        className={`px-3.5 py-1.5 rounded-full border font-mono text-[10px] tracking-[0.18em] uppercase transition-colors cursor-pointer ${
                          wireframeRevealed
                            ? 'bg-ink text-paper-light border-ink'
                            : 'border-ink/40 text-ink hover:border-ink'
                        }`}
                      >
                        {wireframeRevealed ? 'WIREFRAME ON' : 'TOGGLE WIREFRAME'}
                      </button>
                      {activeLens === 'code' && (
                        <button
                          type="button"
                          onClick={() => onSelectSection('projects')}
                          className="px-4 py-1.5 rounded-full border border-ink/40 text-ink hover:bg-ink hover:text-paper-light font-mono text-[10px] tracking-[0.18em] uppercase transition-colors cursor-pointer"
                        >
                          {ABOUT_PROFILE.codeLens.ctaLabel}
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            ) : (
              <>
                <div className="border-b border-ink/60 pb-2.5">
                  <div className="flex items-center gap-3.5">
                    {ABOUT_PROFILE.portraitUrl && (
                      <img
                        src={ABOUT_PROFILE.portraitUrl}
                        alt={ABOUT_PROFILE.eyebrow}
                        className="w-11 h-11 rounded-full object-cover grayscale contrast-110 border border-ink/40 shrink-0"
                      />
                    )}
                    <h2 className="font-serif text-2xl sm:text-[30px] tracking-[0.06em] uppercase text-ink leading-tight">
                      {ABOUT_PROFILE.eyebrow}
                    </h2>
                  </div>
                  {ABOUT_PROFILE.roleSubtitle && (
                    <div className="font-mono text-[9.5px] tracking-[0.2em] uppercase text-ink-muted mt-1">
                      {ABOUT_PROFILE.roleSubtitle}
                    </div>
                  )}
                </div>
                <p className="font-serif text-[15.5px] sm:text-[17.5px] text-ink/90 leading-relaxed pt-0.5">
                  {ABOUT_PROFILE.lead}
                </p>
                {ABOUT_PROFILE.educationBadge && (
                  <div className="font-mono text-[9.5px] tracking-[0.16em] uppercase text-ink/75">
                    {ABOUT_PROFILE.educationBadge}
                  </div>
                )}
                <div className="pt-0.5 font-mono text-[10px] tracking-[0.2em] uppercase text-ink-soft">
                  {ABOUT_PROFILE.stack.join('  •  ')}
                </div>
                {eyeClickTick > 0 && (
                  <p className="font-mono text-[9px] tracking-[0.18em] uppercase text-ink-muted pt-0.5">
                    {EYE_APHORISMS[aphorismIndex]}
                  </p>
                )}
              </>
            )}
          </div>

          {/* Center Gap strictly reserved for unobstructed vertical stem & bottom Eye */}
          <div className="hidden md:block" aria-hidden="true" />

          {/* Right Column: Chronology Ledger + Mockup-Aligned Action Pills */}
          <div className="about-ui-interactive pointer-events-auto space-y-5">
            <div className="divide-y divide-ink/15 border-b border-ink/15">
              {ABOUT_TIMELINE.map((item, idx) => (
                <div
                  key={item.id}
                  onMouseEnter={() => engineRef.current?.setAboutEraBias(idx)}
                  onMouseLeave={() => engineRef.current?.setAboutEraBias(-1)}
                  className="py-1.5 flex items-baseline justify-between gap-4 font-mono uppercase text-ink-soft hover:text-ink transition-colors cursor-default"
                >
                  <span className="text-[10px] tracking-[0.16em] text-ink-muted shrink-0">
                    {item.period}
                  </span>
                  <div className="text-right">
                    <div className="text-[10.5px] tracking-[0.16em] text-ink">
                      • {item.role}
                    </div>
                    {item.company && (
                      <div className="text-[8.5px] tracking-[0.14em] text-ink-muted">
                        {item.company}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleResumeClick}
                className="px-5 py-2.5 rounded-full border border-ink/45 bg-paper-light/70 hover:bg-ink hover:text-paper-light text-ink font-mono text-[10.5px] tracking-[0.2em] uppercase transition-colors cursor-pointer whitespace-nowrap"
              >
                RÉSUMÉ PDF ↗
              </button>
              <button
                type="button"
                onClick={() => onSelectSection('contact')}
                className="px-5 py-2.5 rounded-full border border-ink/45 bg-paper-light/70 hover:bg-ink hover:text-paper-light text-ink font-mono text-[10.5px] tracking-[0.2em] uppercase transition-colors cursor-pointer whitespace-nowrap"
              >
                CONTACT →
              </button>
              {showHandsStudio && (
                <button
                  type="button"
                  id="AboutDrawerTriggerBtn"
                  aria-expanded={isDrawerOpen}
                  aria-controls="StudioDrawer"
                  onClick={onToggleDrawer}
                  className="px-5 py-2.5 rounded-full border border-ink/45 bg-paper-light/70 hover:bg-ink hover:text-paper-light text-ink font-mono text-[10.5px] tracking-[0.2em] uppercase transition-colors cursor-pointer whitespace-nowrap"
                >
                  HANDS &amp; SHADER
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});
