import { memo } from 'react';

export const AboutMedallion = memo(function AboutMedallion({
  medallionAnchorRef,
  eyeAnchorRef,
  hoveredPart,
  inkAwakened,
  codeAwakened,
  wireframeRevealed,
  convergenceActive,
  bothSealsAwakened,
  isPaused = false,
  onTriggerConvergence,
  onTriggerPartClick,
}) {
  const leftActive = hoveredPart === 'left' || inkAwakened;
  const rightActive = hoveredPart === 'right' || codeAwakened || wireframeRevealed;

  return (
    <div
      aria-hidden="false"
      className={`pointer-events-none absolute inset-0 select-none ${isPaused ? 'is-paused' : ''}`}
    >
      {/* Left Cuff Drifting Sumi Feathers (Ink Craft) */}
      <svg
        width="165"
        height="130"
        viewBox="0 0 165 130"
        fill="none"
        aria-hidden="true"
        className={`hidden md:block absolute left-[2%] lg:left-[5%] top-[76px] lg:top-[84px] transition-[opacity,transform] duration-500 ${
          leftActive ? 'opacity-85 -translate-x-2 scale-105' : 'opacity-45 translate-x-0 scale-100'
        }`}
      >
        <g stroke="var(--ink)" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M22 42 C42 30, 68 32, 86 44 C68 52, 44 52, 22 42 Z"
            fill="var(--color-paper-card, #f5f3ec)"
            fillOpacity="0.6"
            strokeWidth="1.05"
          />
          <path d="M18 44 L82 43" strokeWidth="0.85" />
          <path d="M38 36 L46 43 M52 34 L60 43 M64 36 L71 43" strokeWidth="0.6" opacity="0.7" />
          <path
            d="M46 78 C62 72, 80 76, 92 87 C76 90, 59 86, 46 78 Z"
            fill="var(--color-paper-card, #f5f3ec)"
            fillOpacity="0.5"
            strokeWidth="0.95"
          />
          <path d="M42 79 L88 86" strokeWidth="0.75" />
          <path
            d="M26 106 C38 98, 52 99, 62 106 C50 112, 36 112, 26 106 Z"
            fill="var(--color-paper-card, #f5f3ec)"
            fillOpacity="0.45"
            strokeWidth="0.85"
          />
          <circle cx="18" cy="18" r="1.5" fill="var(--ink)" opacity="0.5" />
          <circle cx="104" cy="22" r="1.2" fill="var(--ink)" opacity="0.38" />
        </g>
      </svg>

      {/* Right Cuff Geometric Wireframe Constellation (Shader & Code) */}
      <svg
        width="180"
        height="140"
        viewBox="0 0 180 140"
        fill="none"
        aria-hidden="true"
        className={`hidden md:block absolute right-[2%] lg:right-[5%] top-[68px] lg:top-[76px] transition-[opacity,transform] duration-500 ${
          rightActive ? 'opacity-85 translate-x-2 scale-105' : 'opacity-38 translate-x-0 scale-100'
        }`}
      >
        <g stroke="var(--ink)" strokeWidth="0.75">
          <polygon points="88,20 135,38 122,82 70,76" opacity="0.52" />
          <polygon points="135,38 164,66 122,82" opacity="0.44" />
          <polygon points="122,82 150,114 90,112 70,76" opacity="0.48" />
          <line x1="88" y1="20" x2="122" y2="82" strokeDasharray="2 3" opacity="0.45" />
          <line x1="70" y1="76" x2="150" y2="114" strokeDasharray="2 3" opacity="0.4" />
          <circle cx="88" cy="20" r="2" fill="var(--ink)" />
          <circle cx="135" cy="38" r="2" fill="var(--ink)" />
          <circle cx="122" cy="82" r="2.3" fill="var(--paper-light)" strokeWidth="1" />
          <circle cx="164" cy="66" r="1.7" fill="var(--ink)" />
          <circle cx="70" cy="76" r="1.7" fill="var(--ink)" />
          <circle cx="150" cy="114" r="1.8" fill="var(--ink)" />
        </g>
      </svg>

      {/* Hollow Creation Spark Halo centered between the two reaching index fingertips */}
      <div
        ref={medallionAnchorRef}
        className="absolute left-1/2 -translate-x-1/2 top-[60px] sm:top-[68px] lg:top-[76px] flex items-center justify-center w-[108px] h-[108px] sm:w-[132px] sm:h-[132px] lg:w-[144px] lg:h-[144px]"
      >
        {/* Subtle translucent concentric rings framing the finger-to-finger gap */}
        <div
          className={`absolute inset-0 rounded-full border transition-all duration-500 ${
            convergenceActive
              ? 'border-ink/45 scale-125'
              : hoveredPart === 'left' || hoveredPart === 'right'
                ? 'border-ink/30 scale-105'
                : 'border-ink/18 scale-100'
          }`}
        />
        <div
          className={`absolute inset-3 rounded-full border border-dashed transition-all duration-500 ${
            convergenceActive ? 'border-ink/30 scale-125' : 'border-ink/12 scale-100'
          }`}
        />

        {/* Central Creation Spark Button floating cleanly between the reaching fingertips */}
        <button
          type="button"
          onClick={onTriggerConvergence}
          aria-label={
            convergenceActive
              ? 'Fold Convergence back to fingertip spark'
              : 'Spark Convergence between both hands'
          }
          title={
            bothSealsAwakened
              ? 'Click the spark to ignite Convergence'
              : 'Touch both hands or click spark to awaken Convergence'
          }
          className={`about-ui-interactive pointer-events-auto z-20 relative w-9 h-9 rounded-full flex items-center justify-center transition-all duration-500 cursor-pointer ${
            convergenceActive
              ? 'opacity-0 scale-50 pointer-events-none'
              : bothSealsAwakened
                ? 'text-ink scale-125 animate-pulse hover:scale-135'
                : 'text-ink/70 hover:text-ink hover:scale-120'
          }`}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="0.6" strokeOpacity="0.3" />
            <path
              d="M12 2.5L13.7 10.3L21.5 12L13.7 13.7L12 21.5L10.3 13.7L2.5 12L10.3 10.3Z"
              stroke="currentColor"
              strokeWidth="1"
              fill="currentColor"
              fillOpacity={bothSealsAwakened ? '0.9' : '0.45'}
            />
          </svg>
        </button>
      </div>

      {/* Magical Double-Helix Celestial Axis & Enchanted Rune Conduit (no Eye on stem) */}
      <div className="pointer-events-none absolute left-1/2 -translate-x-1/2 top-[154px] sm:top-[184px] lg:top-[206px] md:bottom-6 lg:bottom-8 flex flex-col items-center justify-between w-[180px] sm:w-[210px]">
        <div className="relative w-full h-[96px] sm:h-[118px] md:flex-1 flex flex-col items-center justify-around py-3">
          {/* Flowing Calligraphic Helix, Astrolabe Ring & Star Glyphs along Center Meridian */}
          <svg
            viewBox="0 0 220 360"
            fill="none"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full text-ink overflow-visible"
          >
            {/* Central Straight Meridian Line */}
            <line
              x1="110"
              y1="0"
              x2="110"
              y2="360"
              stroke="currentColor"
              strokeOpacity="0.38"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />

            {/* Twin Intertwining Calligraphic Ink Waves Descending Down the Axis */}
            <path
              d="M110 8 C142 42, 144 82, 110 120 C76 158, 76 202, 110 240 C142 278, 138 320, 110 356"
              stroke="currentColor"
              strokeOpacity="0.65"
              strokeWidth="1.15"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d="M110 8 C78 42, 76 82, 110 120 C144 158, 144 202, 110 240 C78 278, 82 320, 110 356"
              stroke="currentColor"
              strokeOpacity="0.5"
              strokeWidth="0.95"
              strokeDasharray="4 4"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />

            {/* Subtle Secondary Outer Whisper Threads */}
            <path
              d="M110 120 C68 158, 68 202, 110 240"
              stroke="currentColor"
              strokeOpacity="0.22"
              strokeWidth="0.8"
              strokeDasharray="2 5"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d="M110 120 C152 158, 152 202, 110 240"
              stroke="currentColor"
              strokeOpacity="0.22"
              strokeWidth="0.8"
              strokeDasharray="2 5"
              vectorEffect="non-scaling-stroke"
            />

            {/* Orbiting Dots & Twinkling Star Glyphs Along Helix */}
            <circle cx="133" cy="64" r="2.2" fill="currentColor" opacity="0.6" />
            <circle cx="87" cy="180" r="2.2" fill="currentColor" opacity="0.6" />
            <circle cx="132" cy="296" r="2" fill="currentColor" opacity="0.55" />
            <path
              className="celestial-star-twinkle"
              style={{ animationDelay: '-0.4s', animationDuration: '3.6s' }}
              d="M84 68 L85.8 73.2 L91 75 L85.8 76.8 L84 82 L82.2 76.8 L77 75 L82.2 73.2 Z"
              fill="currentColor"
            />
            <path
              className="celestial-star-twinkle"
              style={{ animationDelay: '-2.1s', animationDuration: '4.2s' }}
              d="M138 176 L139.8 181.2 L145 183 L139.8 184.8 L138 190 L136.2 184.8 L131 183 L136.2 181.2 Z"
              fill="currentColor"
            />
            <path
              className="celestial-star-twinkle"
              style={{ animationDelay: '-1.3s', animationDuration: '3.9s' }}
              d="M88 292 L89.5 296.5 L94 298 L89.5 299.5 L88 304 L86.5 299.5 L82 298 L86.5 296.5 Z"
              fill="currentColor"
            />
          </svg>

          {/* Seal I — Hand of Ink Interactive Diamond Knot */}
          <button
            type="button"
            onClick={() => onTriggerPartClick?.('left')}
            title="Seal I — Hand of Ink"
            aria-label="Inspect Hand of Ink"
            className={`about-ui-interactive pointer-events-auto relative z-10 w-3.5 h-3.5 rotate-45 border border-ink/70 transition-all duration-300 cursor-pointer ${
              inkAwakened ? 'bg-ink scale-120' : 'bg-paper-light hover:border-ink hover:scale-110'
            }`}
          />

          {/* Center Engraved Astrolabe Rosette & Dual Crescents */}
          <div className="relative z-10 w-11 h-11 flex items-center justify-center pointer-events-none text-ink/75">
            <svg width="44" height="44" viewBox="0 0 44 44" fill="none" aria-hidden="true">
              <circle cx="22" cy="22" r="18" stroke="currentColor" strokeOpacity="0.28" strokeWidth="0.7" />
              <circle cx="22" cy="22" r="14.5" stroke="currentColor" strokeWidth="0.85" strokeDasharray="2.5 3" />
              <circle cx="22" cy="22" r="9.5" fill="var(--paper-base)" stroke="currentColor" strokeWidth="0.95" />
              <path
                className="celestial-star-twinkle"
                style={{ animationDelay: '-1.2s', animationDuration: '3.9s' }}
                d="M22 14.2 L23.8 20.2 L29.8 22 L23.8 23.8 L22 29.8 L20.2 23.8 L14.2 22 L20.2 20.2 Z"
                fill="currentColor"
              />
            </svg>
            <svg
              width="12"
              height="12"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
              className="hidden sm:block absolute -left-5 text-ink/65"
            >
              <path d="M9.5 2A5.5 5.5 0 1 0 14 10.5A4.2 4.2 0 1 1 9.5 2Z" stroke="currentColor" strokeWidth="1.05" />
            </svg>
            <svg
              width="10"
              height="10"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
              className="hidden sm:block absolute -right-4 text-ink/50 -scale-x-100"
            >
              <path d="M9.5 2A5.5 5.5 0 1 0 14 10.5A4.2 4.2 0 1 1 9.5 2Z" stroke="currentColor" strokeWidth="1.05" />
            </svg>
          </div>

          {/* Seal II — Hand of Code Interactive Diamond Knot */}
          <button
            type="button"
            onClick={() => onTriggerPartClick?.('right')}
            title="Seal II — Hand of Code"
            aria-label="Inspect Hand of Code"
            className={`about-ui-interactive pointer-events-auto relative z-10 w-3.5 h-3.5 rotate-45 border border-ink/70 transition-all duration-300 cursor-pointer ${
              codeAwakened ? 'bg-ink scale-120' : 'bg-paper-light hover:border-ink hover:scale-110'
            }`}
          />
        </div>

        {/* Tapered Vertical Astral Finial Channeling Down Toward the Footer Eye (Stays Strictly Within Center Corridor) */}
        <div
          ref={eyeAnchorRef}
          className="relative w-28 h-12 flex items-center justify-center shrink-0 pointer-events-none"
        >
          <svg
            width="112"
            height="48"
            viewBox="0 0 112 48"
            fill="none"
            aria-hidden="true"
            className="w-full h-full text-ink/70 overflow-visible"
          >
            {/* Central Vertical Conduit Needle */}
            <line x1="56" y1="0" x2="56" y2="44" stroke="currentColor" strokeOpacity="0.48" strokeWidth="1" />
            {/* Symmetrical Converging Crescent Brackets Embracing the Lower Star */}
            <path
              d="M56 2 C41 8, 35 19, 43 27 C49 32, 54 36, 56 42"
              stroke="currentColor"
              strokeWidth="1"
              strokeOpacity="0.65"
              strokeLinecap="round"
            />
            <path
              d="M56 2 C71 8, 77 19, 69 27 C63 32, 58 36, 56 42"
              stroke="currentColor"
              strokeWidth="1"
              strokeOpacity="0.65"
              strokeLinecap="round"
            />
            {/* Engraved Orbital Halo & Twinkling Lower Star */}
            <circle cx="56" cy="18" r="9.5" fill="var(--paper-base)" stroke="currentColor" strokeOpacity="0.45" strokeWidth="0.8" strokeDasharray="2 2.5" />
            <path
              className="celestial-star-twinkle"
              style={{ animationDelay: '-1.6s', animationDuration: '3.7s' }}
              d="M56 10.5 L57.9 16.1 L63.5 18 L57.9 19.9 L56 25.5 L54.1 19.9 L48.5 18 L54.1 16.1 Z"
              fill="currentColor"
            />
            {/* Side Diamond Nodes */}
            <rect x="29" y="15.5" width="4.5" height="4.5" transform="rotate(45 31.25 17.75)" fill="var(--paper-base)" stroke="currentColor" strokeOpacity="0.6" strokeWidth="0.9" />
            <rect x="78.5" y="15.5" width="4.5" height="4.5" transform="rotate(45 80.75 17.75)" fill="var(--paper-base)" stroke="currentColor" strokeOpacity="0.6" strokeWidth="0.9" />
            {/* Downward Pendulum Tip */}
            <path d="M56 46 L53 40.5 L56 42 L59 40.5 Z" fill="currentColor" opacity="0.78" />
          </svg>
        </div>
      </div>
    </div>
  );
});
