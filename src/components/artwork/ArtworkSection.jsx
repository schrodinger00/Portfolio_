import { memo, useEffect, useMemo, useState } from 'react';
import { ARTWORK_SPREADS } from '../../config/portfolioData.js';
import { useBookPageTurn } from '../../hooks/useBookPageTurn.js';
import { SketchbookPlateArt } from './SketchbookPlateArt.jsx';

const BASE = import.meta.env.BASE_URL || '/';

const MOOD_FILL = {
  serene: '#f1ead9',
  melancholy: '#dfe6ee',
  passion: '#efded3',
  nocturne: '#171614',
};

const MOOD_IMG_FILTER = {
  serene: undefined,
  melancholy: 'saturate(0.36) hue-rotate(175deg) brightness(0.99)',
  passion: 'sepia(0.22) hue-rotate(-14deg) saturate(1.16) brightness(0.99)',
  nocturne: undefined,
};

/**
 * Single unified grimoire page sheet built exclusively from grimoire-page(.webp).
 * Used identically for left/right spread sheets, underneath peek sheets, turning 3D sheets, and mobile view.
 */
const GrimoireSheet = memo(function GrimoireSheet({
  page,
  side,
  pageSrc,
  imgFilter,
  className = '',
  style,
}) {
  const isLeft = side === 'left';

  return (
    <div
      className={`relative w-full h-full select-none overflow-hidden ${className}`}
      style={style}
    >
      <img
        src={pageSrc}
        alt=""
        aria-hidden="true"
        className={`w-full h-full object-fill block pointer-events-none select-none ${isLeft ? 'scale-x-[-1]' : ''
          }`}
        style={imgFilter ? { filter: imgFilter } : undefined}
      />

      <div className="absolute inset-0 text-ink flex flex-col justify-between px-[10.5%] pt-[7.5%] pb-[7%] pointer-events-none">
        <div className="text-center">
          <span className="font-serif text-xs sm:text-sm tracking-[0.22em] uppercase text-ink/85">
            {page.roman}
          </span>
        </div>

        <div className="flex-1 min-h-0 my-1 flex items-center justify-center">
          <div className="w-full h-full max-w-[260px] max-h-[320px] flex items-center justify-center">
            {page.imageUrl ? (
              <img
                src={page.imageUrl}
                alt={page.title}
                className="w-full h-full object-contain rounded-sm pointer-events-none select-none"
                style={imgFilter ? { filter: imgFilter } : undefined}
              />
            ) : (
              <SketchbookPlateArt variant={page.variant} />
            )}
          </div>
        </div>

        <div className="text-center">
          <h3 className="font-serif text-[11px] sm:text-xs lg:text-sm tracking-[0.16em] uppercase text-ink">
            {page.title}
          </h3>
          <p className="font-mono text-[8px] sm:text-[8.5px] lg:text-[9px] tracking-[0.16em] uppercase text-ink-muted mt-0.5">
            {page.caption}
          </p>
        </div>
      </div>
    </div>
  );
});

/**
 * Symmetrical Left / Right interactive page slot with bottom-corner peel preview,
 * underneath spread peek, crease shadow, backside rolled corner flap, and dynamic turn cast shadow.
 */
const CurledPageSlot = memo(function CurledPageSlot({
  side,
  page,
  underPage,
  pageSrc,
  imgFilter,
  hasCurl,
  keepClipPolygon,
  canClick,
  onPointerDown,
  onClick,
  castShadowRef,
  castGradient,
}) {
  const isLeft = side === 'left';
  const peelClass = isLeft ? 'grimoire-peel-page-left' : 'grimoire-peel-page';
  const cornerPos = isLeft ? 'bottom-0 left-0' : 'bottom-0 right-0';
  const shadowClass = isLeft ? 'sketchbook-curl-shadow-left' : 'sketchbook-curl-shadow';
  const flapClass = isLeft ? 'sketchbook-curl-flap-left' : 'sketchbook-curl-flap';

  return (
    <div
      onPointerDown={onPointerDown}
      onClick={onClick}
      className={`sketchbook-slot relative w-1/2 h-full ${hasCurl ? 'has-curl' : ''} ${canClick ? 'cursor-pointer' : ''
        }`}
    >
      {/* Underneath Adjacent Spread Sheet Revealed Cleanly Through Corner Peel */}
      {keepClipPolygon && underPage && (
        <div className="pointer-events-none absolute inset-0">
          <GrimoireSheet
            page={underPage}
            side={side}
            pageSrc={pageSrc}
            imgFilter={imgFilter}
          />
          <div
            aria-hidden="true"
            className={`${shadowClass} pointer-events-none absolute ${cornerPos}`}
          />
        </div>
      )}

      {/* Active Top Page Sheet (keeps 5-vertex clip polygon through opening/open so --curl blooms smoothly) */}
      <GrimoireSheet
        page={page}
        side={side}
        pageSrc={pageSrc}
        imgFilter={imgFilter}
        className={keepClipPolygon && underPage ? peelClass : ''}
      />

      {/* Dynamic Turning-Page Cast Shadow Across Exposed Sheet */}
      <div
        ref={castShadowRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0"
        style={{ background: castGradient }}
      />

      {/* Rolled Backside Corner Flap Along Diagonal Fold */}
      {keepClipPolygon && underPage && (
        <div
          aria-hidden="true"
          className={`${flapClass} pointer-events-none absolute ${cornerPos} z-20`}
        />
      )}
    </div>
  );
});

export const ArtworkSection = memo(function ArtworkSection({
  sectionRef,
  isPaused = false,
  moodId = 'serene',
  isDark = false,
  onInspectFolio,
}) {
  const {
    bookRef,
    bookStageRef,
    openSpreadLayerRef,
    rightCoverCastRef,
    coverHingeRef,
    coverFrontShadeRef,
    coverBackShadeRef,
    deskShadowRef,

    flipSheetRef,
    shadowRef,
    backShadowRef,
    underNextShadowRef,
    underPrevShadowRef,

    coverPhase,
    isClosed,
    isOpen,
    spreadIndex,
    flipState,
    canGoPrev,
    canGoNext,
    openBook,
    closeBook,
    triggerTurn,
    jumpToSpread,
    handlePagePointerDown,
    shouldIgnoreClick,
  } = useBookPageTurn({
    totalSpreads: ARTWORK_SPREADS.length,
    isPaused,
  });

  const [mobilePageIdx, setMobilePageIdx] = useState(0);
  const [mobileTurnDir, setMobileTurnDir] = useState('next');

  const allPages = useMemo(
    () => ARTWORK_SPREADS.flatMap((spread) => [spread.left, spread.right]),
    []
  );

  const suffix = isDark ? '-dark' : '';
  const spreadShellSrc = `${BASE}images/grimoire-spread${suffix}.webp`;
  const pageSrc = `${BASE}images/grimoire-page${suffix}.webp`;
  const spineSrc = `${BASE}images/grimoire-spine${suffix}.webp`;
  const coverSrc = `${BASE}images/grimoire-cover${suffix}.webp`;
  const imgFilter = MOOD_IMG_FILTER[moodId];
  const grimoireFill = MOOD_FILL[moodId] || MOOD_FILL.serene;

  // Warm-decode all four WebP textures upfront so opening frame 1 has zero decode stutter
  useEffect(() => {
    const urls = [coverSrc, spreadShellSrc, pageSrc, spineSrc];
    const imgs = urls.map((src) => {
      const img = new Image();
      img.src = src;
      img.decode?.().catch(() => { });
      return img;
    });
    return () => {
      imgs.forEach((img) => {
        img.src = '';
      });
    };
  }, [coverSrc, spreadShellSrc, pageSrc, spineSrc]);

  const currentSpread = ARTWORK_SPREADS[spreadIndex];
  const targetSpread = flipState ? ARTWORK_SPREADS[flipState.to] : null;
  const nextSpread = canGoNext ? ARTWORK_SPREADS[spreadIndex + 1] : null;
  const prevSpread = canGoPrev ? ARTWORK_SPREADS[spreadIndex - 1] : null;

  const baseLeftPage =
    flipState && flipState.direction === 'prev' && targetSpread
      ? targetSpread.left
      : currentSpread.left;

  const baseRightPage =
    flipState && flipState.direction === 'next' && targetSpread
      ? targetSpread.right
      : currentSpread.right;

  const flipFrontPage =
    flipState?.direction === 'next' ? currentSpread.right : currentSpread.left;
  const flipBackPage =
    flipState?.direction === 'next' ? targetSpread?.left : targetSpread?.right;

  const hasRightCurl = isOpen && canGoNext && !flipState && Boolean(nextSpread);
  const hasLeftCurl = isOpen && canGoPrev && !flipState && Boolean(prevSpread);
  const keepRightClip = !flipState && Boolean(nextSpread);
  const keepLeftClip = !flipState && Boolean(prevSpread);

  const activeMobilePage = allPages[mobilePageIdx] || allPages[0];
  const mobileCanPrev = mobilePageIdx > 0;
  const mobileCanNext = mobilePageIdx < allPages.length - 1;
  const mobileOpen = coverPhase === 'open' || coverPhase === 'opening';

  const handleMobilePageClick = (dir) => {
    if (dir === 'prev') {
      if (mobileCanPrev) {
        setMobileTurnDir('prev');
        setMobilePageIdx((i) => Math.max(0, i - 1));
      } else {
        closeBook({ resetSpread: true });
      }
    } else if (mobileCanNext) {
      setMobileTurnDir('next');
      setMobilePageIdx((i) => Math.min(allPages.length - 1, i + 1));
    }
  };

  return (
    <section
      id="ArtworkSection"
      ref={sectionRef}
      aria-label="Artwork Grimoire"
      style={{ '--grimoire-fill': grimoireFill }}
      className="snap-section scroll-mt-[72px] relative z-10 w-full min-h-[calc(100svh-124px)] max-w-[1620px] mx-auto px-4 sm:px-8 lg:px-12 py-6 sm:py-10 flex flex-col items-center justify-center"
    >
      {/* Subtle Hexagonal Watermark Behind Grimoire */}
      <svg
        aria-hidden="true"
        viewBox="0 0 600 600"
        fill="none"
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[420px] sm:w-[640px] lg:w-[760px] h-auto text-ink opacity-[0.06] select-none"
      >
        <polygon
          points="300,52 514.77,176 514.77,424 300,548 85.23,424 85.23,176"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <polygon
          points="300,32 532.09,166 532.09,434 300,568 67.91,434 67.91,166"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeDasharray="4 6"
        />
        <polygon
          points="484,300 392,459.35 208,459.35 116,300 208,140.65 392,140.65"
          stroke="currentColor"
          strokeWidth="1"
          strokeDasharray="3.5 5.5"
        />
      </svg>

      {/* Desktop / Tablet Unified Grimoire Stage */}
      <div className="hidden md:block relative z-10 w-full max-w-[900px] xl:max-w-[980px]">
        <div ref={bookStageRef} className="relative w-full aspect-[873/502] select-none">
          {/* Continuous Ambient Ground Shadow */}
          <div
            ref={deskShadowRef}
            aria-hidden="true"
            className="grimoire-desk-shadow pointer-events-none absolute -bottom-[2.5%] h-[10%] z-0"
          />

          <div ref={bookRef} className="relative w-full h-full">
            {/* Open Double-Spread Layer (During Open/Close, right half tucks inside lifting cover while left half arrives on hinge backface) */}
            <div ref={openSpreadLayerRef} className="relative w-full h-full z-10">
              <img
                src={spreadShellSrc}
                alt="Open Antique Grimoire Binding"
                className={`w-full h-full object-contain block pointer-events-none select-none ${isOpen ? 'grimoire-asset-shadow' : ''
                  }`}
                style={imgFilter ? { filter: imgFilter } : undefined}
              />

              {/* Dual-Page Bed Aligned Precisely Within Binding Rim */}
              <div className="absolute left-[3.1%] right-[3.1%] top-[2.8%] bottom-[5.0%] flex [perspective:2400px]">
                <CurledPageSlot
                  side="left"
                  page={baseLeftPage}
                  underPage={prevSpread?.left}
                  pageSrc={pageSrc}
                  imgFilter={imgFilter}
                  hasCurl={hasLeftCurl}
                  keepClipPolygon={keepLeftClip}
                  canClick={isOpen}
                  onPointerDown={(e) => handlePagePointerDown('prev', e)}
                  onClick={() => {
                    if (shouldIgnoreClick() || !isOpen) return;
                    if (canGoPrev) triggerTurn('prev');
                    else closeBook({ resetSpread: true });
                  }}
                  castShadowRef={
                    flipState?.direction === 'prev'
                      ? underNextShadowRef
                      : flipState?.direction === 'next'
                        ? underPrevShadowRef
                        : undefined
                  }
                  castGradient="linear-gradient(270deg, rgba(16,13,10,0.38) 0%, rgba(16,13,10,0.14) 36%, transparent 74%)"
                />

                <CurledPageSlot
                  side="right"
                  page={baseRightPage}
                  underPage={nextSpread?.right}
                  pageSrc={pageSrc}
                  imgFilter={imgFilter}
                  hasCurl={hasRightCurl}
                  keepClipPolygon={keepRightClip}
                  canClick={isOpen && canGoNext}
                  onPointerDown={(e) => handlePagePointerDown('next', e)}
                  onClick={() => {
                    if (!shouldIgnoreClick() && isOpen && canGoNext) triggerTurn('next');
                  }}
                  castShadowRef={
                    flipState?.direction === 'next'
                      ? underNextShadowRef
                      : flipState?.direction === 'prev'
                        ? underPrevShadowRef
                        : undefined
                  }
                  castGradient="linear-gradient(90deg, rgba(16,13,10,0.38) 0%, rgba(16,13,10,0.14) 36%, transparent 74%)"
                />

                {/* Active 3D Turning Sheet (Symmetrical Left & Right Paper-Peel Curl) */}
                {flipState && flipFrontPage && flipBackPage && (
                  <div
                    ref={flipSheetRef}
                    className={`grimoire-turning-sheet pointer-events-none absolute inset-y-0 w-1/2 z-30 [transform-style:preserve-3d] ${flipState.direction === 'next'
                      ? 'left-1/2 origin-left'
                      : 'left-0 origin-right'
                      }`}
                  >
                    <div
                      className="absolute inset-0"
                      style={{
                        backfaceVisibility: 'hidden',
                        transform: 'rotateY(0deg)',
                      }}
                    >
                      <GrimoireSheet
                        page={flipFrontPage}
                        side={flipState.direction === 'next' ? 'right' : 'left'}
                        pageSrc={pageSrc}
                        imgFilter={imgFilter}
                        className={
                          flipState.direction === 'next'
                            ? 'grimoire-peel-page'
                            : 'grimoire-peel-page-left'
                        }
                      />
                      <div
                        ref={shadowRef}
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 opacity-0"
                        style={{
                          background:
                            flipState.direction === 'next'
                              ? 'linear-gradient(90deg, rgba(16,13,10,0.34) 0%, rgba(255,250,240,0.12) 28%, rgba(16,13,10,0.28) 100%)'
                              : 'linear-gradient(270deg, rgba(16,13,10,0.34) 0%, rgba(255,250,240,0.12) 28%, rgba(16,13,10,0.28) 100%)',
                        }}
                      />
                      <div
                        aria-hidden="true"
                        className={`${flipState.direction === 'next'
                          ? 'sketchbook-curl-flap bottom-0 right-0'
                          : 'sketchbook-curl-flap-left bottom-0 left-0'
                          } pointer-events-none absolute z-20`}
                      />
                    </div>

                    <div
                      className="absolute inset-0"
                      style={{
                        backfaceVisibility: 'hidden',
                        transform: 'rotateY(180deg)',
                      }}
                    >
                      <GrimoireSheet
                        page={flipBackPage}
                        side={flipState.direction === 'next' ? 'left' : 'right'}
                        pageSrc={pageSrc}
                        imgFilter={imgFilter}
                      />
                      <div
                        ref={backShadowRef}
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 opacity-0"
                        style={{
                          background:
                            flipState.direction === 'next'
                              ? 'linear-gradient(270deg, rgba(16,13,10,0.36) 0%, rgba(16,13,10,0.08) 45%, transparent 100%)'
                              : 'linear-gradient(90deg, rgba(16,13,10,0.36) 0%, rgba(16,13,10,0.08) 45%, transparent 100%)',
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Cast shadow across right page as cover lifts */}
              <div
                ref={rightCoverCastRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-1/2 w-1/2 opacity-0 z-20"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(14,12,10,0.46) 0%, rgba(14,12,10,0.18) 44%, transparent 82%)',
                }}
              />

              {/* Real Extracted Center Stitched Spine & Sewn Cord Knots */}
              <img
                src={spineSrc}
                alt=""
                aria-hidden="true"
                className="pointer-events-none select-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-[3.2%] h-full object-fill z-40"
                style={imgFilter ? { filter: imgFilter } : undefined}
              />
            </div>

            {/* 3D Spine-Hinged Hardcover -> Left Spread Leaf (0deg -> -180deg) */}
            {coverPhase !== 'open' && (
              <div
                className="pointer-events-none absolute inset-0 z-30 [perspective:2400px]"
                style={{ pointerEvents: isClosed ? 'auto' : 'none' }}
              >
                <div
                  ref={coverHingeRef}
                  className="absolute inset-y-0 left-1/2 w-1/2 origin-left [transform-style:preserve-3d]"
                >
                  {/* Front Leather Cover (0deg -> -90deg) */}
                  <div
                    className="absolute inset-0"
                    style={{
                      backfaceVisibility: 'hidden',
                      transform: 'rotateY(0deg)',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => openBook(spreadIndex)}
                      aria-label="Open Grimoire to Folio I"
                      disabled={!isClosed}
                      className={`group relative h-full cursor-pointer block text-left transition-transform duration-300 ease-out ${isClosed ? 'hover:-translate-y-1.5' : ''
                        }`}
                      style={{ width: '84.66%', left: '-11.85%' }}
                    >
                      <img
                        src={coverSrc}
                        alt="Antique Crosshatched Grimoire Cover"
                        className="grimoire-asset-shadow w-full h-full object-contain block pointer-events-none select-none"
                      />
                      <div className="pointer-events-none absolute left-[38%] right-[28%] top-[33%] bottom-[32%] flex flex-col items-center justify-center text-center px-3">
                        <span className="font-mono text-[8.5px] sm:text-[9px] tracking-[0.22em] uppercase text-ink-muted">
                          MR ATELIER
                        </span>
                        <h2 className="font-serif text-lg sm:text-xl tracking-[0.2em] uppercase text-ink mt-1.5">
                          GRIMOIRE
                        </h2>
                        <div className="w-10 h-[1px] bg-ink/35 my-2" />
                        <span className="font-mono text-[8.5px] tracking-[0.18em] uppercase text-ink-soft">
                          FOLIOS I – VI
                        </span>
                        <span className="mt-4 font-mono text-[8px] tracking-[0.2em] uppercase text-ink/55 group-hover:text-ink transition-colors">
                          CLICK TO OPEN
                        </span>
                      </div>
                      <div
                        ref={coverFrontShadeRef}
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 opacity-0"
                        style={{
                          background:
                            'linear-gradient(90deg, rgba(12,10,8,0.44) 0%, rgba(12,10,8,0.22) 100%)',
                        }}
                      />
                    </button>
                  </div>

                  {/* Back Face (-90deg -> -180deg, pixel-exact match for Left Half of Open Spread) */}
                  <div
                    className="pointer-events-none absolute inset-0 overflow-hidden"
                    style={{
                      backfaceVisibility: 'hidden',
                      transform: 'rotateY(180deg)',
                    }}
                  >
                    <img
                      src={spreadShellSrc}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none select-none absolute inset-y-0 left-0 w-[200%] max-w-none h-full object-fill"
                      style={imgFilter ? { filter: imgFilter } : undefined}
                    />
                    <div className="absolute left-[6.2%] right-0 top-[2.8%] bottom-[5.0%]">
                      <GrimoireSheet
                        page={currentSpread.left}
                        side="left"
                        pageSrc={pageSrc}
                        imgFilter={imgFilter}
                      />
                    </div>
                    <div
                      ref={coverBackShadeRef}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 opacity-0"
                      style={{
                        background:
                          'linear-gradient(270deg, rgba(14,12,10,0.38) 0%, rgba(14,12,10,0.12) 55%, transparent 100%)',
                      }}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Narrow Mobile Single Deckled Grimoire (Smooth Cover Hinge Open + Left/Right Paper Peels) */}
      <div className="md:hidden relative z-10 w-full max-w-[355px]">
        <div className="relative w-full aspect-[652/854] [perspective:1400px] select-none">
          {/* Open Single Folio Sheet Underneath */}
          <div
            key={`${mobilePageIdx}-${mobileTurnDir}`}
            className={`grimoire-asset-shadow relative w-full h-full transition-opacity duration-500 ${mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
              } ${mobileTurnDir === 'prev' ? 'animate-mobile-peel-prev' : 'animate-mobile-peel-next'}`}
          >
            <div className="relative w-full h-full">
              <div
                onClick={() => handleMobilePageClick('next')}
                className="relative w-full h-full cursor-pointer"
                style={{
                  '--curl-r': mobileCanNext ? '42px' : '0px',
                  '--curl-l': mobileCanPrev ? '40px' : '0px',
                }}
              >
                {mobileCanNext && (
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{ '--curl': '42px' }}
                  >
                    <GrimoireSheet
                      page={allPages[mobilePageIdx + 1]}
                      side="right"
                      pageSrc={pageSrc}
                      imgFilter={imgFilter}
                    />
                    <div
                      aria-hidden="true"
                      className="sketchbook-curl-shadow pointer-events-none absolute bottom-0 right-0"
                    />
                  </div>
                )}

                {mobileCanPrev && (
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                      '--curl': '40px',
                      clipPath: 'polygon(0 calc(100% - 40px), 40px 100%, 0 100%)',
                    }}
                  >
                    <GrimoireSheet
                      page={allPages[mobilePageIdx - 1]}
                      side="left"
                      pageSrc={pageSrc}
                      imgFilter={imgFilter}
                    />
                    <div
                      aria-hidden="true"
                      className="sketchbook-curl-shadow-left pointer-events-none absolute bottom-0 left-0"
                    />
                  </div>
                )}

                <GrimoireSheet
                  page={activeMobilePage}
                  side="right"
                  pageSrc={pageSrc}
                  imgFilter={imgFilter}
                  style={{
                    clipPath:
                      'polygon(0 0, 100% 0, 100% calc(100% - var(--curl-r)), calc(100% - var(--curl-r)) 100%, var(--curl-l) 100%, 0 calc(100% - var(--curl-l)))',
                  }}
                />

                {mobileCanNext && (
                  <div
                    aria-hidden="true"
                    className="sketchbook-curl-flap pointer-events-none absolute bottom-0 right-0 z-20"
                    style={{ '--curl': '42px' }}
                  />
                )}
              </div>

              {/* Left Edge Tap/Curl Zone for Previous Page */}
              <button
                type="button"
                aria-label={mobileCanPrev ? 'Previous folio page' : 'Close grimoire'}
                onClick={(e) => {
                  e.stopPropagation();
                  handleMobilePageClick('prev');
                }}
                className="absolute inset-y-0 left-0 w-[34%] z-30 cursor-pointer bg-transparent"
                style={{ '--curl': mobileCanPrev ? '40px' : '0px' }}
              >
                {mobileCanPrev && (
                  <span
                    aria-hidden="true"
                    className="sketchbook-curl-flap-left pointer-events-none absolute bottom-0 left-0"
                  />
                )}
              </button>
            </div>
          </div>

          {/* Mobile Swinging Cover Leaf */}
          <button
            type="button"
            onClick={() => openBook(spreadIndex)}
            aria-label="Open Grimoire to Folio I (Mobile)"
            disabled={mobileOpen}
            className={`group absolute inset-0 w-full h-full origin-left cursor-pointer transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${mobileOpen
              ? 'pointer-events-none opacity-0 [transform:rotateY(-105deg)]'
              : 'opacity-100 [transform:rotateY(0deg)] hover:-translate-y-1'
              }`}
          >
            <img
              src={coverSrc}
              alt="Antique Crosshatched Grimoire Cover"
              className="grimoire-asset-shadow w-full h-full object-contain block pointer-events-none select-none"
            />
            <div className="pointer-events-none absolute left-[38%] right-[28%] top-[33%] bottom-[32%] flex flex-col items-center justify-center text-center px-3">
              <span className="font-mono text-[8.5px] tracking-[0.22em] uppercase text-ink-muted">
                MR ATELIER
              </span>
              <h2 className="font-serif text-lg tracking-[0.2em] uppercase text-ink mt-1.5">
                GRIMOIRE
              </h2>
              <div className="w-10 h-[1px] bg-ink/35 my-2" />
              <span className="font-mono text-[8.5px] tracking-[0.18em] uppercase text-ink-soft">
                FOLIOS I – VI
              </span>
              <span className="mt-4 font-mono text-[8px] tracking-[0.2em] uppercase text-ink/55 group-hover:text-ink transition-colors">
                TAP TO OPEN
              </span>
            </div>
          </button>
        </div>
      </div>

      {/* Prompt & Grimoire Folio Controls */}
      <div className="relative z-10 mt-4 sm:mt-5 text-center space-y-2">
        <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-ink/60">
          {isClosed
            ? 'CLICK COVER TO OPEN GRIMOIRE'
            : 'DRAG CORNER OR CLICK LEFT / RIGHT TO TURN PAGE'}
        </p>

        {/* Desktop Controls: Cover + Spreads */}
        <div className="hidden md:flex items-center justify-center gap-2 font-mono text-[9.5px] tracking-[0.18em] uppercase">
          <button
            type="button"
            disabled={isClosed}
            onClick={() => {
              if (canGoPrev) triggerTurn('prev');
              else closeBook({ resetSpread: true });
            }}
            aria-label="Previous spread"
            className="px-2 py-0.5 text-ink-muted hover:text-ink disabled:opacity-30 cursor-pointer disabled:cursor-default"
          >
            ←
          </button>

          <button
            type="button"
            onClick={() => closeBook({ resetSpread: true })}
            className={`px-2.5 py-0.5 rounded-full transition-colors cursor-pointer ${isClosed || coverPhase === 'closing'
              ? 'text-ink border border-ink/40 bg-ink/[0.06]'
              : 'text-ink-muted hover:text-ink border border-transparent'
              }`}
          >
            COVER
          </button>

          {ARTWORK_SPREADS.map((spread, idx) => {
            const isCurrent = !isClosed && coverPhase !== 'closing' && idx === spreadIndex;
            return (
              <button
                key={spread.id}
                type="button"
                onClick={() => jumpToSpread(idx)}
                className={`px-2.5 py-0.5 rounded-full transition-colors cursor-pointer ${isCurrent
                  ? 'text-ink border border-ink/40 bg-ink/[0.06]'
                  : 'text-ink-muted hover:text-ink border border-transparent'
                  }`}
              >
                {spread.left.roman}–{spread.right.roman}
              </button>
            );
          })}

          <button
            type="button"
            disabled={!isClosed && !canGoNext}
            onClick={() => {
              if (isClosed || coverPhase === 'closing') openBook(0);
              else triggerTurn('next');
            }}
            aria-label="Next spread"
            className="px-2 py-0.5 text-ink-muted hover:text-ink disabled:opacity-30 cursor-pointer disabled:cursor-default"
          >
            →
          </button>

          {!isClosed && onInspectFolio && (
            <>
              <span aria-hidden="true" className="text-ink/25 mx-1">
                |
              </span>
              <button
                type="button"
                id="InspectLeftFolioBtn"
                onClick={() => onInspectFolio(currentSpread.left)}
                className="px-2.5 py-0.5 rounded-full border border-ink/25 text-ink-soft hover:text-ink hover:border-ink transition-colors cursor-pointer"
              >
                INSPECT [{currentSpread.left.roman}]
              </button>
              <button
                type="button"
                id="InspectRightFolioBtn"
                onClick={() => onInspectFolio(currentSpread.right)}
                className="px-2.5 py-0.5 rounded-full border border-ink/25 text-ink-soft hover:text-ink hover:border-ink transition-colors cursor-pointer"
              >
                INSPECT [{currentSpread.right.roman}]
              </button>
            </>
          )}
        </div>

        {/* Mobile Controls: Cover + Pages + Inspect */}
        <div className="flex flex-col md:hidden items-center gap-2">
          <div className="flex items-center justify-center gap-1.5 font-mono text-[9.5px] tracking-[0.16em] uppercase">
            <button
              type="button"
              onClick={() => closeBook({ resetSpread: true })}
              className={`px-2 py-0.5 rounded-full transition-colors cursor-pointer ${!mobileOpen
                ? 'text-ink border border-ink/40 bg-ink/[0.06]'
                : 'text-ink-muted hover:text-ink'
                }`}
            >
              COVER
            </button>
            {allPages.map((pg, idx) => (
              <button
                key={pg.roman}
                type="button"
                onClick={() => {
                  setMobileTurnDir(idx < mobilePageIdx ? 'prev' : 'next');
                  setMobilePageIdx(idx);
                  if (!mobileOpen) openBook(0);
                }}
                className={`px-2 py-0.5 rounded-full transition-colors cursor-pointer ${mobileOpen && idx === mobilePageIdx
                  ? 'text-ink border border-ink/40 bg-ink/[0.06]'
                  : 'text-ink-muted hover:text-ink'
                  }`}
              >
                {pg.roman}
              </button>
            ))}
          </div>
          {mobileOpen && onInspectFolio && (
            <button
              type="button"
              onClick={() => onInspectFolio(activeMobilePage)}
              className="px-3 py-1 rounded-full border border-ink/30 font-mono text-[9.5px] tracking-[0.16em] uppercase text-ink hover:bg-ink hover:text-paper-light transition-colors cursor-pointer"
            >
              INSPECT FOLIO {activeMobilePage.roman}
            </button>
          )}
        </div>
      </div>
    </section>
  );
});
