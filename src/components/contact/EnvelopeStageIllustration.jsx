import { memo } from 'react';

function CelestialSideFlourish() {
  return (
    <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      {/* Astrolabe Orbit Rings & Compass Sightlines */}
      <g className="hidden md:block" strokeOpacity="0.24" strokeWidth="0.9">
        <circle cx="290" cy="410" r="108" strokeDasharray="3 5" />
        <circle cx="290" cy="410" r="72" strokeOpacity="0.2" />
        <circle cx="290" cy="410" r="34" strokeDasharray="2 4" strokeOpacity="0.3" />
        <line x1="158" y1="410" x2="412" y2="410" strokeOpacity="0.16" />
        <line x1="290" y1="278" x2="290" y2="542" strokeOpacity="0.16" />
        <path d="M214 334 L366 486 M214 486 L366 334" strokeOpacity="0.12" strokeDasharray="2 4" />
        {/* Orbital Nodes */}
        <circle cx="290" cy="302" r="3" fill="var(--paper-base)" strokeOpacity="0.55" />
        <circle cx="182" cy="410" r="2.5" fill="currentColor" stroke="none" opacity="0.45" />
        <circle cx="362" cy="410" r="2" fill="currentColor" stroke="none" opacity="0.55" />
      </g>

      {/* Enchanted Flowing Calligraphic Ribbons Unfurling Outward from Envelope Side */}
      <g className="hidden lg:block" fill="none">
        {/* Upper sweeping celestial ribbon curving into delicate spiral flourish */}
        <path
          d="M412 246 C356 226, 310 264, 248 250 C196 238, 168 188, 198 158 C218 138, 250 154, 244 176 C238 194, 214 194, 210 176"
          strokeWidth="1.25"
          strokeOpacity="0.72"
        />
        <path
          d="M418 264 C354 248, 314 294, 244 278 C184 264, 148 214, 168 164"
          strokeWidth="0.75"
          strokeOpacity="0.42"
          strokeDasharray="3 4"
        />

        {/* Mid-height intertwining ink threads */}
        <path
          d="M398 352 C340 330, 304 378, 236 372 C178 366, 134 334, 118 292 C106 258, 126 226, 150 236"
          strokeWidth="1.1"
          strokeOpacity="0.62"
        />
        <path
          d="M392 384 C332 406, 294 348, 224 358 C170 366, 140 408, 162 438 C178 460, 206 446, 196 426"
          strokeWidth="0.9"
          strokeOpacity="0.48"
        />

        {/* Lower curling calligraphic tendril bridging down toward pocket ribbon */}
        <path
          d="M394 452 C328 466, 286 520, 216 508 C164 499, 136 458, 156 424"
          strokeWidth="1.15"
          strokeOpacity="0.65"
        />

        {/* Subtle Inner Constellation Polygon Weaving Beside Envelope Corner */}
        <polygon
          points="324,250 374,296 346,368 276,342"
          strokeWidth="0.7"
          strokeOpacity="0.28"
          strokeDasharray="2.5 3.5"
        />
      </g>

      {/* Crescent Moon Glyph Resting Inside Outer Orbit */}
      <path
        className="hidden lg:block"
        d="M150 356 A 14 14 0 1 0 166 374 A 11 11 0 1 1 150 356 Z"
        fill="var(--paper-base)"
        strokeWidth="1.1"
        strokeOpacity="0.72"
      />

      {/* Multi-Scale Celestial 4-Point Stars & Constellation Diamonds */}
      <g className="hidden md:block" fill="currentColor" stroke="none">
        <path
          className="celestial-star-twinkle"
          style={{ animationDelay: '0s', animationDuration: '3.8s' }}
          d="M276 218 L278.4 226.6 L287 229 L278.4 231.4 L276 240 L273.6 231.4 L265 229 L273.6 226.6 Z"
        />
        <path
          className="celestial-star-twinkle"
          style={{ animationDelay: '-1.4s', animationDuration: '4.4s' }}
          d="M348 268 L349.8 274.2 L356 276 L349.8 277.8 L348 284 L346.2 277.8 L340 276 L346.2 274.2 Z"
        />
        <path
          className="celestial-star-twinkle"
          style={{ animationDelay: '-2.1s', animationDuration: '3.5s' }}
          d="M192 292 L194 298 L200 300 L194 302 L192 308 L190 302 L184 300 L190 298 Z"
        />
        <path
          className="celestial-star-twinkle"
          style={{ animationDelay: '-0.8s', animationDuration: '4.8s' }}
          d="M332 426 L333.6 431.4 L339 433 L333.6 434.6 L332 440 L330.4 434.6 L325 433 L330.4 431.4 Z"
        />
        <path
          className="celestial-star-twinkle"
          style={{ animationDelay: '-2.9s', animationDuration: '4.1s' }}
          d="M224 468 L225.4 472.6 L230 474 L225.4 475.4 L224 480 L222.6 475.4 L218 474 L222.6 472.6 Z"
        />
        <circle cx="316" cy="204" r="1.8" opacity="0.6" />
        <circle cx="142" cy="264" r="2" opacity="0.55" />
        <circle cx="268" cy="492" r="1.6" opacity="0.5" />
        <circle cx="364" cy="340" r="1.6" opacity="0.5" />
      </g>

      {/* Hollow Rotated Diamond Knots Along Ink Lines */}
      <g className="hidden lg:block" fill="var(--paper-base)" strokeWidth="1">
        <rect x="370" y="292" width="7" height="7" transform="rotate(45 373.5 295.5)" />
        <rect x="272" y="338" width="6" height="6" transform="rotate(45 275 341)" />
        <rect x="190" y="502" width="7" height="7" transform="rotate(45 193.5 505.5)" />
      </g>
    </g>
  );
}

/**
 * Background layer (z-0): celestial astrolabe orbit rings, compass sightlines,
 * twinkling star glyphs, and sweeping symmetrical calligraphy flourishes.
 */
export const EnvelopeBackdropIllustration = memo(function EnvelopeBackdropIllustration({
  isPaused = false,
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-visible select-none text-ink ${
        isPaused ? 'is-paused' : ''
      }`}
    >
      <svg
        viewBox="0 0 1440 760"
        fill="none"
        className="w-full h-full overflow-visible"
        preserveAspectRatio="xMidYMid meet"
      >
        {/* Subtle Upper Celestial Halo Behind Envelope Peak */}
        <g stroke="currentColor" strokeOpacity="0.16" strokeWidth="0.9">
          <circle cx="720" cy="300" r="268" strokeDasharray="4 7" />
          <circle cx="720" cy="300" r="236" strokeOpacity="0.11" />
          <line x1="720" y1="16" x2="720" y2="72" strokeOpacity="0.28" strokeDasharray="2 4" />
          <path d="M510 112 L542 138 M930 112 L898 138" strokeOpacity="0.26" />
        </g>

        {/* Subtle Zenith Star Centered Above Envelope Compass Peak */}
        <g fill="currentColor" opacity="0.58" stroke="none">
          <path
            className="celestial-star-twinkle"
            style={{ animationDelay: '-1.1s', animationDuration: '4.2s' }}
            d="M720 12 L722 18 L728 20 L722 22 L720 28 L718 22 L712 20 L718 18 Z"
          />
        </g>

        {/* Symmetrical Celestial Left & Right Ink Line Flourishes */}
        <CelestialSideFlourish />
        <g transform="translate(1440 0) scale(-1 1)">
          <CelestialSideFlourish />
        </g>
      </svg>
    </div>
  );
});

/**
 * Foreground ornament layer (z-[38]): continuous enchanted ink ribbons sweeping under the
 * lower pocket border into a central North-Star diamond knot (without eye or pocket dot-die).
 */
export const EnvelopeForegroundOrnaments = memo(function EnvelopeForegroundOrnaments({
  isSealed = false,
  isPaused = false,
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute -inset-x-[28%] -bottom-[11%] top-[56%] z-[38] overflow-visible select-none text-ink ${
        isPaused ? 'is-paused' : ''
      }`}
    >
      <svg
        viewBox="0 0 1440 310"
        fill="none"
        className="w-full h-full overflow-visible"
        preserveAspectRatio="xMidYMid meet"
      >
        {/* Symmetrical Sweeping Ink Ribbons Weaving Cleanly Along Lower Envelope Margin */}
        <g
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="transition-opacity duration-500"
          style={{ opacity: isSealed ? 0.96 : 0.84 }}
        >
          {/* Left Primary Ribbon sweeping from outer flourish into central star knot */}
          <path
            d="M148 36 C126 144, 218 242, 360 226 C482 212, 578 264, 706 246"
            strokeWidth="1.25"
            strokeOpacity="0.82"
            className="hidden sm:block"
          />
          <path
            d="M196 52 C192 164, 280 218, 418 238 C524 252, 610 224, 708 246"
            strokeWidth="0.85"
            strokeOpacity="0.54"
            className="hidden md:block"
          />
          <path
            d="M276 202 C352 256, 468 206, 566 244 C620 264, 668 258, 706 246"
            strokeWidth="0.7"
            strokeOpacity="0.38"
            strokeDasharray="2.5 4"
            className="hidden lg:block"
          />

          {/* Right Primary Ribbon mirroring seamlessly into central star knot */}
          <path
            d="M1292 36 C1314 144, 1222 242, 1080 226 C958 212, 862 264, 734 246"
            strokeWidth="1.25"
            strokeOpacity="0.82"
            className="hidden sm:block"
          />
          <path
            d="M1244 52 C1248 164, 1160 218, 1022 238 C916 252, 830 224, 732 246"
            strokeWidth="0.85"
            strokeOpacity="0.54"
            className="hidden md:block"
          />
          <path
            d="M1164 202 C1088 256, 972 206, 874 244 C820 264, 772 258, 734 246"
            strokeWidth="0.7"
            strokeOpacity="0.38"
            strokeDasharray="2.5 4"
            className="hidden lg:block"
          />

          {/* Compact Mobile Delicate Filigree Curve */}
          <path
            d="M368 240 C486 226, 594 256, 706 246 M1072 240 C954 226, 846 256, 734 246"
            strokeWidth="1.15"
            strokeOpacity="0.72"
            className="sm:hidden"
          />

          {/* Vine Diamond Nodes & Mini Rings */}
          <g fill="var(--paper-base)" strokeWidth="1.05" className="hidden sm:block">
            <rect x="336" y="216" width="8" height="8" transform="rotate(45 340 220)" />
            <rect x="498" y="226" width="7" height="7" transform="rotate(45 501.5 229.5)" />
            <rect x="935" y="226" width="7" height="7" transform="rotate(45 938.5 229.5)" />
            <rect x="1096" y="216" width="8" height="8" transform="rotate(45 1100 220)" />
          </g>

          {/* Twinkling 4-Point Sparkles Along Lower Sweeps */}
          <g fill="currentColor" stroke="none">
            <path
              className="celestial-star-twinkle hidden sm:block"
              style={{ animationDelay: '-0.5s', animationDuration: '3.6s' }}
              d="M578 238 L580 243 L585 245 L580 247 L578 252 L576 247 L571 245 L576 243 Z"
            />
            <path
              className="celestial-star-twinkle hidden sm:block"
              style={{ animationDelay: '-1.9s', animationDuration: '3.9s' }}
              d="M862 238 L864 243 L869 245 L864 247 L862 252 L860 247 L855 245 L860 243 Z"
            />
            <circle cx="430" cy="222" r="1.6" opacity="0.55" className="hidden sm:block" />
            <circle cx="1010" cy="222" r="1.6" opacity="0.55" className="hidden sm:block" />
          </g>
        </g>

        {/* Central Celestial North-Star Filigree Knot Replacing Bottom Eye Medallion */}
        <g transform="translate(720 246)" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="0" cy="0" r="18" fill="none" strokeWidth="0.8" strokeDasharray="2 3.5" strokeOpacity="0.65" />
          <circle cx="0" cy="0" r="12" fill="var(--paper-light)" strokeWidth="1" strokeOpacity="0.85" />
          <path
            d="M0 -14 L3.2 -3.2 L14 0 L3.2 3.2 L0 14 L-3.2 3.2 L-14 0 L-3.2 -3.2 Z"
            fill="var(--paper-base)"
            strokeWidth="1.25"
          />
          <circle cx="0" cy="0" r="2.6" fill="currentColor" stroke="none" />
          <circle cx="-26" cy="0" r="1.6" fill="currentColor" stroke="none" opacity="0.65" />
          <circle cx="26" cy="0" r="1.6" fill="currentColor" stroke="none" opacity="0.65" />
        </g>
      </svg>
    </div>
  );
});

/**
 * Circular SEND · LETTER engraved typography centered inside envelope_stamp(.webp) rings.
 */
export const WaxSealCurvedLabel = memo(function WaxSealCurvedLabel({
  labelTop = 'SEND',
  labelBottom = 'LETTER',
}) {
  return (
    <svg
      viewBox="0 0 200 200"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full select-none"
    >
      <defs>
        <path id="waxSealTopArc" d="M 44,98 A 56,56 0 1,1 156,98" />
        <path id="waxSealBottomArc" d="M 35,100 A 65,65 0 0,0 165,100" />
      </defs>
      <text
        fill="#f2ede2"
        fillOpacity="0.93"
        fontSize="14"
        fontWeight="600"
        letterSpacing="4.5"
        className="font-serif uppercase"
      >
        <textPath href="#waxSealTopArc" startOffset="50%" textAnchor="middle">
          {labelTop}
        </textPath>
      </text>
      <text
        fill="#f2ede2"
        fillOpacity="0.92"
        fontSize="13"
        fontWeight="600"
        letterSpacing="4"
        className="font-serif uppercase"
      >
        <textPath href="#waxSealBottomArc" startOffset="50%" textAnchor="middle">
          {labelBottom}
        </textPath>
      </text>
    </svg>
  );
});
