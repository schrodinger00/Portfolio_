import { memo, useId } from 'react';

/**
 * Vector copperplate artwork template plates for project index cards.
 * Uses CSS currentColor (--ink) and --color-paper-card so mood themes switch zero-cost.
 */
export const ProjectTemplatePlate = memo(function ProjectTemplatePlate({
  variant = 0,
  plateLabel = 'PLATE I',
  plateFooter = 'PORTFOLIO ARCHIVE',
}) {
  const uid = useId().replace(/:/g, '');
  const hatchPatternId = `plate-hatch-${variant}-${uid}`;

  return (
    <div className="relative w-full h-full bg-paper-card text-ink select-none flex items-center justify-center">
      {/* Subtle corner registration marks & archival plate tag */}
      <span className="pointer-events-none absolute top-2 left-2.5 font-mono text-[7.5px] tracking-[0.22em] uppercase text-ink/35">
        {plateLabel}
      </span>
      <span className="pointer-events-none absolute bottom-2 right-2.5 font-mono text-[7.5px] tracking-[0.2em] uppercase text-ink/30">
        {plateFooter}
      </span>

      <svg
        viewBox="0 0 240 332"
        className="w-full h-full block"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <pattern
            id={hatchPatternId}
            width="5"
            height="5"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(35)"
          >
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="5"
              stroke="currentColor"
              strokeWidth="0.7"
              strokeOpacity="0.32"
            />
          </pattern>
        </defs>

        {/* Fine Archival Drafting Frame & Center Crosshairs */}
        <rect
          x="10"
          y="10"
          width="220"
          height="312"
          stroke="currentColor"
          strokeOpacity="0.16"
          strokeWidth="0.7"
        />
        <path
          d="M120 18V30 M120 302V314 M18 166H28 M212 166H222"
          stroke="currentColor"
          strokeOpacity="0.22"
          strokeWidth="0.75"
        />

        {variant === 0 && (
          <g>
            {/* Plate I Template: Astrolabe Eye Sphere & Interlocking Orbital Rings */}
            <circle
              cx="120"
              cy="166"
              r="102"
              stroke="currentColor"
              strokeOpacity="0.14"
              strokeWidth="0.7"
              strokeDasharray="2.5 3.5"
            />
            <ellipse
              cx="120"
              cy="166"
              rx="88"
              ry="34"
              transform="rotate(-38 120 166)"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeOpacity="0.82"
            />
            <ellipse
              cx="120"
              cy="166"
              rx="88"
              ry="29"
              transform="rotate(-38 120 166)"
              stroke="currentColor"
              strokeWidth="0.65"
              strokeOpacity="0.5"
            />
            <ellipse
              cx="120"
              cy="166"
              rx="94"
              ry="36"
              transform="rotate(44 120 166)"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeOpacity="0.85"
            />
            <ellipse
              cx="120"
              cy="166"
              rx="42"
              ry="96"
              transform="rotate(14 120 166)"
              stroke="currentColor"
              strokeWidth="1.15"
              strokeOpacity="0.76"
            />

            {/* Sphere body with shaded crescent */}
            <circle
              cx="120"
              cy="166"
              r="50"
              fill="var(--color-paper-card)"
              stroke="currentColor"
              strokeWidth="1.35"
            />
            <path
              d="M84 198 A50 50 0 0 0 164 134 A56 56 0 0 1 84 198 Z"
              fill={`url(#${hatchPatternId})`}
            />
            <circle
              cx="120"
              cy="166"
              r="43"
              stroke="currentColor"
              strokeWidth="0.6"
              strokeOpacity="0.35"
              strokeDasharray="2 2.5"
            />
            {/* Engraved iris & pupil */}
            <circle
              cx="120"
              cy="166"
              r="22"
              stroke="currentColor"
              strokeWidth="1.1"
              fill={`url(#${hatchPatternId})`}
            />
            <circle cx="120" cy="166" r="10.5" fill="currentColor" fillOpacity="0.86" />
            <circle cx="115" cy="161" r="3.2" fill="var(--color-paper-card)" />
          </g>
        )}

        {variant === 1 && (
          <g>
            {/* Plate II Template: Geometric Hand & Floating Octahedron Template */}
            <circle
              cx="120"
              cy="158"
              r="86"
              stroke="currentColor"
              strokeOpacity="0.16"
              strokeWidth="0.7"
              strokeDasharray="2 3"
            />

            {/* Floating Faceted Octahedron */}
            <polygon
              points="120,68 158,118 120,164 82,118"
              fill="var(--color-paper-card)"
              stroke="currentColor"
              strokeWidth="1.3"
            />
            <polygon
              points="120,68 158,118 120,164 128,116"
              fill={`url(#${hatchPatternId})`}
            />
            <path
              d="M120 68V164 M82 118H158 M120 68L128 116L120 164 M82 118L128 116L158 118"
              stroke="currentColor"
              strokeWidth="0.85"
              strokeOpacity="0.82"
            />

            {/* Architectural Hand Silhouette & Joint Framing */}
            <path
              d="M90 308 L95 248 L80 212 L84 188 L93 185 L100 206 L104 166 L114 163 L118 202 L125 162 L135 164 L134 205 L144 176 L154 182 L146 218 L158 198 L166 206 L151 248 L142 308 Z"
              fill="var(--color-paper-card)"
              stroke="currentColor"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            <path
              d="M98 250 L108 308 L138 308 L148 248 Q123 238 98 250 Z"
              fill={`url(#${hatchPatternId})`}
            />
            <path
              d="M100 226 Q122 220 144 228 M102 246 Q123 240 144 248 M100 270 L141 268"
              stroke="currentColor"
              strokeWidth="0.8"
              strokeOpacity="0.7"
            />
          </g>
        )}

        {variant === 2 && (
          <g>
            {/* Plate III Template: Monolith Over Contoured Wave Ridges */}
            {/* Radiating horizon sky ruling */}
            <path
              d="M24 148H86 M154 148H216 M34 124H84 M156 124H206 M48 100H88 M152 100H192"
              stroke="currentColor"
              strokeOpacity="0.22"
              strokeWidth="0.65"
            />

            {/* Monolith Tower */}
            <polygon
              points="100,82 126,74 148,84 148,218 100,218"
              fill="var(--color-paper-card)"
              stroke="currentColor"
              strokeWidth="1.35"
              strokeLinejoin="round"
            />
            <polygon
              points="126,74 148,84 148,218 126,218"
              fill={`url(#${hatchPatternId})`}
            />
            <line
              x1="126"
              y1="74"
              x2="126"
              y2="218"
              stroke="currentColor"
              strokeWidth="1.1"
            />
            <path
              d="M106 102V194 M114 98V194 M126 112H144 M126 144H144 M126 176H144"
              stroke="currentColor"
              strokeOpacity="0.52"
              strokeWidth="0.7"
            />

            {/* Undulating Engraved Terrain Waves */}
            {[
              { y: 204, amp: 14, freq: 1.5, phase: 0.2 },
              { y: 224, amp: 16, freq: 1.8, phase: 1.3 },
              { y: 246, amp: 15, freq: 1.6, phase: 2.4 },
              { y: 270, amp: 13, freq: 2.0, phase: 0.8 },
              { y: 294, amp: 10, freq: 1.7, phase: 1.9 },
            ].map((wave, idx) => {
              const pts = [];
              for (let x = 18; x <= 222; x += 12) {
                const t = (x - 18) / 204;
                const py = wave.y + Math.sin(t * Math.PI * 2 * wave.freq + wave.phase) * wave.amp;
                pts.push(`${x},${py.toFixed(1)}`);
              }
              return (
                <g key={idx}>
                  <polygon
                    points={`18,318 18,${wave.y} ${pts.join(' ')} 222,318`}
                    fill="var(--color-paper-card)"
                  />
                  <polygon
                    points={`18,318 18,${wave.y} ${pts.join(' ')} 222,318`}
                    fill={`url(#${hatchPatternId})`}
                    opacity="0.55"
                  />
                  <polyline
                    points={pts.join(' ')}
                    stroke="currentColor"
                    strokeWidth="1.1"
                    strokeOpacity="0.88"
                    fill="none"
                  />
                </g>
              );
            })}
          </g>
        )}
      </svg>
    </div>
  );
});
