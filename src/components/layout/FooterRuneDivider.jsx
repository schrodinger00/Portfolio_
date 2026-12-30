import { memo } from 'react';

/**
 * Full-width engraved calligraphic rune divider along the top of FooterBar.
 * Hosts the centered #FooterEyeWebGLSlot (real 3D eye-final.glb + crosshatch shader)
 * when scrolled past the homepage Hero section.
 */
export const FooterRuneDivider = memo(function FooterRuneDivider({
  showEye = false,
  footerEyeSlotRef,
  footerMirrorCanvasRef,
  showMirrorCanvas = false,
  eyeSnapshotUrl = '',
  onClickEye,
}) {
  return (
    <div className="pointer-events-none relative max-w-[1620px] mx-auto w-full h-0">
      {/* Desktop Wide Calligraphic Rune Divider Seam (matches portfolio ink border) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1620 68"
        fill="none"
        preserveAspectRatio="none"
        className="hidden sm:block pointer-events-none absolute left-0 right-0 -top-[34px] w-full h-[68px] text-ink overflow-visible select-none"
      >
        <line x1="0" y1="34" x2="545" y2="34" stroke="currentColor" strokeOpacity="0.16" strokeWidth="1" />
        <line x1="1075" y1="34" x2="1620" y2="34" stroke="currentColor" strokeOpacity="0.16" strokeWidth="1" />
        {!showEye && (
          <line x1="762" y1="34" x2="858" y2="34" stroke="currentColor" strokeOpacity="0.12" strokeWidth="1" />
        )}

        {/* Left Magical Calligraphic Tendrils & Hollow Diamond Knot */}
        <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M498 34 C548 16, 594 14, 646 31 C688 45, 722 44, 764 31"
            strokeWidth="1.25"
            strokeOpacity="0.72"
          />
          <path
            d="M558 26 C606 44, 650 54, 700 32 C724 22, 746 21, 766 28"
            strokeWidth="0.85"
            strokeOpacity="0.48"
          />
          <path
            d="M618 22 C634 15, 650 18, 662 27"
            strokeWidth="0.75"
            strokeOpacity="0.38"
          />
          <path
            d="M676 47 L681 39 L686 47 L681 52 Z"
            fill="var(--paper-base)"
            strokeWidth="1"
            strokeOpacity="0.78"
          />
          <circle cx="718" cy="39" r="1.4" fill="currentColor" stroke="none" opacity="0.58" />
        </g>

        {/* Right Mirrored Magical Calligraphic Tendrils & Hollow Diamond Knot */}
        <g transform="translate(1620 0) scale(-1 1)" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M498 34 C548 16, 594 14, 646 31 C688 45, 722 44, 764 31"
            strokeWidth="1.25"
            strokeOpacity="0.72"
          />
          <path
            d="M558 26 C606 44, 650 54, 700 32 C724 22, 746 21, 766 28"
            strokeWidth="0.85"
            strokeOpacity="0.48"
          />
          <path
            d="M618 22 C634 15, 650 18, 662 27"
            strokeWidth="0.75"
            strokeOpacity="0.38"
          />
          <path
            d="M676 47 L681 39 L686 47 L681 52 Z"
            fill="var(--paper-base)"
            strokeWidth="1"
            strokeOpacity="0.78"
          />
          <circle cx="718" cy="39" r="1.4" fill="currentColor" stroke="none" opacity="0.58" />
        </g>
      </svg>

      {/* Mobile Compact Magical Rune Seam */}
      <svg
        aria-hidden="true"
        viewBox="0 0 420 56"
        fill="none"
        preserveAspectRatio="none"
        className="sm:hidden pointer-events-none absolute left-0 right-0 -top-[28px] w-full h-[56px] text-ink overflow-visible select-none"
      >
        <line x1="0" y1="28" x2="72" y2="28" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1" />
        <line x1="348" y1="28" x2="420" y2="28" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1" />
        <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          <path d="M44 28 C82 14, 114 14, 146 26 C164 33, 174 33, 184 27" strokeWidth="1.15" strokeOpacity="0.72" />
          <path d="M84 22 C112 36, 138 38, 176 23" strokeWidth="0.8" strokeOpacity="0.45" />
          <path d="M126 35 L129.5 30 L133 35 L129.5 39 Z" fill="var(--paper-base)" strokeWidth="0.9" />
        </g>
        <g transform="translate(420 0) scale(-1 1)" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          <path d="M44 28 C82 14, 114 14, 146 26 C164 33, 174 33, 184 27" strokeWidth="1.15" strokeOpacity="0.72" />
          <path d="M84 22 C112 36, 138 38, 176 23" strokeWidth="0.8" strokeOpacity="0.45" />
          <path d="M126 35 L129.5 30 L133 35 L129.5 39 Z" fill="var(--paper-base)" strokeWidth="0.9" />
        </g>
      </svg>

      {/* Always-mounted Center Eye Portal: hosts live WebGL 3D Eye on Projects/Artwork/Contact
          and displays matching crosshatch-shader snapshot cleanly when About owns the canvas */}
      <button
        type="button"
        onClick={onClickEye}
        aria-label="Return to Homepage Eye"
        aria-hidden={!showEye}
        tabIndex={showEye ? 0 : -1}
        title="Return to Homepage ↑"
        className={`group absolute left-1/2 -top-[36px] sm:-top-[47px] -translate-x-1/2 w-[72px] sm:w-[94px] h-[72px] sm:h-[94px] flex items-center justify-center rounded-full transition-[opacity,transform] duration-300 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
          showEye
            ? 'opacity-100 scale-100 pointer-events-auto cursor-pointer hover:scale-105'
            : 'opacity-0 scale-75 pointer-events-none'
        }`}
      >
        <div
          ref={footerEyeSlotRef}
          id="FooterEyeWebGLSlot"
          aria-hidden="true"
          className="relative z-20 w-full h-full pointer-events-none"
        />
        {showMirrorCanvas && (
          <canvas
            ref={footerMirrorCanvasRef}
            id="FooterEyeMirrorCanvas"
            width={188}
            height={188}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full object-contain z-10 select-none"
          />
        )}
        {eyeSnapshotUrl && (
          <img
            src={eyeSnapshotUrl}
            alt=""
            aria-hidden="true"
            className="footer-eye-fallback pointer-events-none absolute inset-0 w-full h-full object-contain z-0 select-none"
          />
        )}
      </button>
    </div>
  );
});
