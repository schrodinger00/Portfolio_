import { memo } from 'react';
import { useCardGyroscope } from '../../hooks/useCardGyroscope.js';

/**
 * Shared double-border archival Tarot card container with GPU gyroscope tilt,
 * specular vellum sheen, and subtle inner plate parallax.
 */
export const ArchivalCardFrame = memo(function ArchivalCardFrame({
  headerLeft,
  headerRight,
  title,
  titleAs = 'h2',
  subtitle,
  isPaused = false,
  className = '',
  maxWidthClass = 'max-w-[270px]',
  onClick,
  ariaLabel,
  overlay,
  children,
}) {
  const { stageRef, frameRef, glareRef, artRef, gyroHandlers } = useCardGyroscope({
    isPaused,
  });
  const TitleTag = titleAs === 'h3' ? 'h3' : 'h2';

  return (
    <article
      ref={stageRef}
      {...gyroHandlers}
      onClick={onClick}
      className={`tarot-stage cursor-target-card w-full ${maxWidthClass} mx-auto flex flex-col items-center ${className}`}
    >
      <div
        ref={frameRef}
        className="tarot-frame w-full rounded-xl p-3 sm:p-3.5 flex flex-col items-center"
      >
        {/* GPU-composited Gyroscope Specular Vellum Sheen */}
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl z-20"
          aria-hidden="true"
        >
          <div ref={glareRef} className="tarot-glare-sheen" />
        </div>

        {/* Top Plate Header */}
        <div className="w-full flex items-center justify-between px-1.5 pt-0.5 pb-2 border-b border-ink/15 text-[10px] font-mono tracking-[0.2em] uppercase text-ink/70">
          <span>{headerLeft}</span>
          <span>{headerRight}</span>
        </div>

        {/* Framed Inner Artwork Container with Parallax Slot */}
        <div className="relative w-full aspect-[3/4.15] my-2.5 overflow-hidden rounded-md border border-ink/25 bg-paper-card">
          <div
            ref={artRef}
            className="w-full h-full will-change-transform"
            style={{ transform: 'translate3d(0, 0, 0) scale(1.025)' }}
          >
            {children}
          </div>
          {overlay}
        </div>

        {/* Caption & Subtitle */}
        <div className="w-full text-center pt-1 pb-0.5 border-t border-ink/15">
          <TitleTag
            className={`font-serif font-medium uppercase text-ink mt-1 ${
              titleAs === 'h3'
                ? 'text-[14px] sm:text-[15px] tracking-[0.13em] truncate'
                : 'text-base sm:text-[17px] tracking-[0.16em]'
            }`}
          >
            {onClick ? (
              <button
                type="button"
                aria-label={ariaLabel || title}
                onClick={(e) => {
                  e.stopPropagation();
                  onClick(e);
                }}
                className="uppercase tracking-[inherit] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink rounded-xs max-w-full truncate"
              >
                {title}
              </button>
            ) : (
              title
            )}
          </TitleTag>
          <p className="font-mono text-[9.5px] tracking-[0.18em] uppercase text-ink-muted mt-0.5">
            {subtitle}
          </p>
        </div>
      </div>
    </article>
  );
});
