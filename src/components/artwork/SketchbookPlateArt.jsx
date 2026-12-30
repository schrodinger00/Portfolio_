import { memo, useId } from 'react';

/**
 * Six copperplate & sumi-ink etched illustrations rendered inside the sketchbook pages.
 * Every page contains full artwork styled dynamically via currentColor (--ink) & paper tokens.
 */
export const SketchbookPlateArt = memo(function SketchbookPlateArt({ variant = 0 }) {
  const uid = useId().replace(/:/g, '');
  const hatchDenseId = `sk-hatch-d-${variant}-${uid}`;
  const hatchLightId = `sk-hatch-l-${variant}-${uid}`;
  const stippleId = `sk-cross-${variant}-${uid}`;

  return (
    <svg
      viewBox="0 0 280 340"
      className="w-full h-full block text-ink select-none"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <pattern
          id={hatchDenseId}
          width="4"
          height="4"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(38)"
        >
          <line x1="0" y1="0" x2="0" y2="4" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.58" />
        </pattern>
        <pattern
          id={hatchLightId}
          width="6"
          height="6"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-32)"
        >
          <line x1="0" y1="0" x2="0" y2="6" stroke="currentColor" strokeWidth="0.65" strokeOpacity="0.28" />
        </pattern>
        <pattern
          id={stippleId}
          width="5"
          height="5"
          patternUnits="userSpaceOnUse"
        >
          <line x1="0" y1="0" x2="5" y2="5" stroke="currentColor" strokeWidth="0.55" strokeOpacity="0.25" />
          <line x1="5" y1="0" x2="0" y2="5" stroke="currentColor" strokeWidth="0.5" strokeOpacity="0.22" />
        </pattern>
      </defs>

      {variant === 0 && (
        <g>
          {/* Folio I: Seraph of Ash — enveloping feathered wings + bowed figure + falling plumes */}
          <ellipse cx="142" cy="272" rx="68" ry="18" fill={`url(#${stippleId})`} opacity="0.7" />

          {/* Left Sweeping Wing */}
          <path
            d="M126 172 C98 148 70 98 62 34 C82 52 98 76 112 104 C104 70 96 40 94 18 C116 42 130 78 136 124 Z"
            fill={`url(#${hatchDenseId})`}
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
          <path
            d="M124 186 C86 176 52 142 36 88 C52 94 68 106 84 122 C62 96 48 68 42 46 C66 64 88 94 106 132"
            fill={`url(#${hatchDenseId})`}
            stroke="currentColor"
            strokeWidth="1.15"
            strokeLinejoin="round"
          />
          <path
            d="M72 56 L114 148 M54 78 L108 164 M46 112 L106 174 M70 156 L116 190 M84 42 L120 132"
            stroke="currentColor"
            strokeWidth="0.8"
            strokeOpacity="0.8"
          />

          {/* Right Arching Wing */}
          <path
            d="M148 136 C152 72 174 34 216 20 C214 44 204 68 188 90 C212 72 230 62 246 58 C236 86 218 112 192 132 C216 124 234 122 248 124 C232 152 206 172 172 182 Z"
            fill={`url(#${hatchDenseId})`}
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
          <path
            d="M158 184 C194 190 220 206 238 228 C218 228 198 222 178 210 C206 236 220 264 226 292 C196 276 174 252 158 218 Z"
            fill={`url(#${hatchDenseId})`}
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path
            d="M198 38 L164 138 M224 68 L172 154 M232 104 L174 166 M226 144 L176 176 M214 218 L164 198 M208 266 L160 212"
            stroke="currentColor"
            strokeWidth="0.8"
            strokeOpacity="0.82"
          />

          {/* Lower Coiled Plume Tail */}
          <path
            d="M128 202 C94 206 72 222 76 244 C82 266 126 276 174 260 C190 254 192 238 176 230 C156 222 132 232 128 214 Z"
            fill={`url(#${hatchDenseId})`}
            stroke="currentColor"
            strokeWidth="1.25"
          />

          {/* Bowed Inner Figure */}
          <path
            d="M118 158 C122 138 142 132 150 148 C156 164 148 194 140 216 C126 218 112 208 110 192 Z"
            fill="var(--grimoire-fill, var(--color-paper-card))"
            stroke="currentColor"
            strokeWidth="1.25"
          />
          <path
            d="M124 164 C132 156 142 162 144 176 C140 194 128 202 120 194 Z"
            fill={`url(#${hatchLightId})`}
            stroke="currentColor"
            strokeWidth="0.85"
          />
          <path d="M122 206 Q134 220 148 208" stroke="currentColor" strokeWidth="1" />

          {/* Drifting Ash Feathers */}
          {[
            [62, 188, -28],
            [78, 206, 18],
            [68, 224, -40],
            [86, 276, 24],
            [102, 294, -18],
            [188, 296, 32],
          ].map(([fx, fy, rot], idx) => (
            <path
              key={idx}
              d={`M${fx} ${fy} Q${fx + 6} ${fy - 4} ${fx + 10} ${fy + 3} Q${fx + 4} ${fy + 5} ${fx} ${fy} Z`}
              transform={`rotate(${rot} ${fx} ${fy})`}
              fill="currentColor"
              fillOpacity="0.72"
            />
          ))}
        </g>
      )}

      {variant === 1 && (
        <g>
          {/* Folio II: Breakwater Horizon — sculpted clouds + hatched waves + lone figure on shore */}
          <rect
            x="24"
            y="26"
            width="232"
            height="282"
            fill="var(--grimoire-fill, var(--color-paper-card))"
            stroke="currentColor"
            strokeWidth="1.1"
          />
          {/* Engraved Cumulus Cloud Bank */}
          <path
            d="M24 144 C40 118 68 112 94 126 C108 92 142 74 176 88 C202 60 238 66 256 96 L256 178 L24 178 Z"
            fill={`url(#${hatchLightId})`}
            stroke="currentColor"
            strokeWidth="1.05"
          />
          <path
            d="M52 134 C66 118 90 120 100 134 M118 114 C134 94 166 96 178 116 M188 104 C206 84 234 90 244 110 M66 154 C96 140 136 142 162 158"
            stroke="currentColor"
            strokeWidth="0.85"
            strokeOpacity="0.72"
          />
          <line x1="24" y1="178" x2="256" y2="178" stroke="currentColor" strokeWidth="0.95" />

          {/* Breaking Ocean Swells */}
          {[
            { y: 194, amp: 12, phase: 0.4, dense: false },
            { y: 214, amp: 14, phase: 1.5, dense: true },
            { y: 236, amp: 16, phase: 2.6, dense: false },
            { y: 258, amp: 13, phase: 0.9, dense: true },
          ].map((wave, idx) => {
            const pts = [];
            for (let x = 24; x <= 256; x += 14) {
              const t = (x - 24) / 232;
              const py = wave.y + Math.sin(t * Math.PI * 3.1 + wave.phase) * wave.amp;
              pts.push(`${x},${py.toFixed(1)}`);
            }
            return (
              <g key={idx}>
                <polygon
                  points={`24,308 24,${wave.y} ${pts.join(' ')} 256,308`}
                  fill="var(--grimoire-fill, var(--color-paper-card))"
                />
                <polygon
                  points={`24,308 24,${wave.y} ${pts.join(' ')} 256,308`}
                  fill={`url(#${wave.dense ? hatchDenseId : stippleId})`}
                  opacity="0.72"
                />
                <polyline points={pts.join(' ')} stroke="currentColor" strokeWidth="1.05" fill="none" />
              </g>
            );
          })}

          {/* Foreground Sand Bank */}
          <path
            d="M108 308 C140 278 184 260 256 250 L256 308 Z"
            fill="var(--grimoire-fill, var(--color-paper-card))"
            stroke="currentColor"
            strokeWidth="1.1"
          />
          <path d="M132 308 C164 282 204 268 256 262 L256 308 Z" fill={`url(#${hatchLightId})`} />

          {/* Lone Draped Shoreline Figure holding Ink Orb */}
          <ellipse cx="192" cy="278" rx="18" ry="4" fill="currentColor" fillOpacity="0.24" />
          <circle cx="192" cy="186" r="8.5" fill="var(--grimoire-fill, var(--color-paper-card))" stroke="currentColor" strokeWidth="1.15" />
          <path d="M184 185 C186 177 198 177 200 185 Z" fill="currentColor" fillOpacity="0.86" />
          <path
            d="M180 198 C184 192 200 192 204 198 L208 248 L199 278 L185 278 L178 246 Z"
            fill="var(--grimoire-fill, var(--color-paper-card))"
            stroke="currentColor"
            strokeWidth="1.15"
            strokeLinejoin="round"
          />
          <path d="M186 202 V276 M195 202 V276" stroke="currentColor" strokeWidth="0.75" strokeOpacity="0.65" />
          <circle cx="177" cy="252" r="8.5" fill="currentColor" fillOpacity="0.88" stroke="currentColor" strokeWidth="0.9" />
          <circle cx="174" cy="249" r="2.3" fill="var(--grimoire-fill, var(--color-paper-card))" />
        </g>
      )}

      {variant === 2 && (
        <g>
          {/* Folio III: Solar Astrolabe — Eye Sphere & Three Calibrated Orbital Rings */}
          <circle
            cx="140"
            cy="170"
            r="116"
            stroke="currentColor"
            strokeOpacity="0.18"
            strokeWidth="0.75"
            strokeDasharray="3 4"
          />
          <path
            d="M140 36V58 M140 282V304 M24 170H46 M234 170H256"
            stroke="currentColor"
            strokeOpacity="0.3"
            strokeWidth="0.8"
          />
          <ellipse
            cx="140"
            cy="170"
            rx="102"
            ry="38"
            transform="rotate(-36 140 170)"
            stroke="currentColor"
            strokeWidth="1.3"
          />
          <ellipse
            cx="140"
            cy="170"
            rx="102"
            ry="31"
            transform="rotate(-36 140 170)"
            stroke="currentColor"
            strokeWidth="0.65"
            strokeOpacity="0.55"
          />
          <ellipse
            cx="140"
            cy="170"
            rx="106"
            ry="40"
            transform="rotate(42 140 170)"
            stroke="currentColor"
            strokeWidth="1.3"
          />
          <ellipse
            cx="140"
            cy="170"
            rx="46"
            ry="108"
            transform="rotate(14 140 170)"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <circle cx="140" cy="170" r="56" fill="var(--grimoire-fill, var(--color-paper-card))" stroke="currentColor" strokeWidth="1.4" />
          <path d="M98 206 A56 56 0 0 0 186 132 A62 62 0 0 1 98 206 Z" fill={`url(#${hatchDenseId})`} />
          <circle
            cx="140"
            cy="170"
            r="48"
            stroke="currentColor"
            strokeWidth="0.65"
            strokeOpacity="0.4"
            strokeDasharray="2 3"
          />
          <circle cx="140" cy="170" r="24" fill={`url(#${stippleId})`} stroke="currentColor" strokeWidth="1.15" />
          <circle cx="140" cy="170" r="11.5" fill="currentColor" fillOpacity="0.9" />
          <circle cx="135" cy="165" r="3.5" fill="var(--grimoire-fill, var(--color-paper-card))" />
        </g>
      )}

      {variant === 3 && (
        <g>
          {/* Folio IV: Reliquary Hand — Faceted Octahedron & Anatomical Etched Cradle */}
          <circle
            cx="140"
            cy="154"
            r="96"
            stroke="currentColor"
            strokeOpacity="0.2"
            strokeWidth="0.75"
            strokeDasharray="2.5 3.5"
          />
          <line x1="140" y1="26" x2="140" y2="68" stroke="currentColor" strokeOpacity="0.32" strokeWidth="0.8" />
          <polygon
            points="140,66 184,120 140,174 96,120"
            fill="var(--grimoire-fill, var(--color-paper-card))"
            stroke="currentColor"
            strokeWidth="1.35"
          />
          <polygon points="140,66 184,120 140,174 150,118" fill={`url(#${hatchDenseId})`} />
          <path
            d="M140 66V174 M96 120H184 M140 66L150 118L140 174 M96 120L150 118L184 120"
            stroke="currentColor"
            strokeWidth="0.9"
          />
          <path
            d="M104 312 L110 248 L92 210 L96 184 L106 181 L114 204 L119 162 L130 159 L134 202 L143 158 L155 161 L153 204 L166 174 L177 180 L167 218 L182 196 L191 206 L173 250 L162 312 Z"
            fill="var(--grimoire-fill, var(--color-paper-card))"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path d="M114 252 L124 312 L158 312 L170 250 Q142 238 114 252 Z" fill={`url(#${hatchDenseId})`} />
          <path
            d="M115 224 Q140 218 165 228 M116 246 Q142 240 166 248 M116 272 L162 270"
            stroke="currentColor"
            strokeWidth="0.85"
            strokeOpacity="0.72"
          />
        </g>
      )}

      {variant === 4 && (
        <g>
          {/* Folio V: Basalt Monolith — Faceted Tower Over Contoured Engraved Waves */}
          <path
            d="M28 140H104 M176 140H252 M42 114H104 M176 114H238 M60 88H106 M174 88H220"
            stroke="currentColor"
            strokeOpacity="0.24"
            strokeWidth="0.7"
          />
          <polygon
            points="114,68 146,58 172,70 172,222 114,222"
            fill="var(--grimoire-fill, var(--color-paper-card))"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <polygon points="146,58 172,70 172,222 146,222" fill={`url(#${hatchDenseId})`} />
          <line x1="146" y1="58" x2="146" y2="222" stroke="currentColor" strokeWidth="1.15" />
          <path
            d="M122 92V198 M132 88V198 M146 106H168 M146 140H168 M146 174H168"
            stroke="currentColor"
            strokeOpacity="0.54"
            strokeWidth="0.75"
          />
          {[
            { y: 204, amp: 14, freq: 1.5, phase: 0.2 },
            { y: 226, amp: 16, freq: 1.8, phase: 1.3 },
            { y: 250, amp: 15, freq: 1.6, phase: 2.4 },
            { y: 274, amp: 13, freq: 2.0, phase: 0.8 },
            { y: 298, amp: 10, freq: 1.7, phase: 1.9 },
          ].map((wave, idx) => {
            const pts = [];
            for (let x = 22; x <= 258; x += 14) {
              const t = (x - 22) / 236;
              const py = wave.y + Math.sin(t * Math.PI * 2 * wave.freq + wave.phase) * wave.amp;
              pts.push(`${x},${py.toFixed(1)}`);
            }
            return (
              <g key={idx}>
                <polygon
                  points={`22,316 22,${wave.y} ${pts.join(' ')} 258,316`}
                  fill="var(--grimoire-fill, var(--color-paper-card))"
                />
                <polygon
                  points={`22,316 22,${wave.y} ${pts.join(' ')} 258,316`}
                  fill={`url(#${idx % 2 === 0 ? stippleId : hatchLightId})`}
                  opacity="0.72"
                />
                <polyline points={pts.join(' ')} stroke="currentColor" strokeWidth="1.1" fill="none" />
              </g>
            );
          })}
        </g>
      )}

      {variant === 5 && (
        <g>
          {/* Folio VI: Eclipse Pendulum — Solar Corona Rays, Plumb Weight & Stippled Sea */}
          <circle
            cx="140"
            cy="112"
            r="74"
            stroke="currentColor"
            strokeOpacity="0.22"
            strokeWidth="0.75"
            strokeDasharray="2 3.5"
          />
          <circle
            cx="140"
            cy="112"
            r="56"
            stroke="currentColor"
            strokeOpacity="0.34"
            strokeWidth="0.8"
          />
          {Array.from({ length: 16 }).map((_, idx) => {
            const a = (idx * Math.PI) / 8;
            return (
              <line
                key={idx}
                x1={(140 + Math.cos(a) * 34).toFixed(1)}
                y1={(112 + Math.sin(a) * 34).toFixed(1)}
                x2={(140 + Math.cos(a) * 90).toFixed(1)}
                y2={(112 + Math.sin(a) * 90).toFixed(1)}
                stroke="currentColor"
                strokeWidth="0.65"
                strokeOpacity="0.36"
              />
            );
          })}
          <circle cx="140" cy="112" r="28" fill="currentColor" fillOpacity="0.88" />
          <circle
            cx="149"
            cy="106"
            r="24"
            fill="var(--grimoire-fill, var(--color-paper-card))"
            stroke="currentColor"
            strokeWidth="1.15"
          />

          {/* Suspended Geometric Pendulum Plumb */}
          <line x1="140" y1="140" x2="140" y2="206" stroke="currentColor" strokeWidth="0.95" />
          <polygon
            points="140,196 158,224 140,256 122,224"
            fill="var(--grimoire-fill, var(--color-paper-card))"
            stroke="currentColor"
            strokeWidth="1.25"
          />
          <polygon points="140,196 158,224 140,256 140,224" fill={`url(#${hatchDenseId})`} />
          <line x1="122" y1="224" x2="158" y2="224" stroke="currentColor" strokeWidth="0.8" />

          {/* Rippled Horizon Reflection */}
          <line x1="24" y1="264" x2="256" y2="264" stroke="currentColor" strokeWidth="1.05" />
          {[272, 280, 289, 299, 309].map((ry, idx) => (
            <path
              key={ry}
              d={`M${40 + idx * 14} ${ry} H${240 - idx * 14}`}
              stroke="currentColor"
              strokeWidth="0.85"
              strokeOpacity={0.62 - idx * 0.09}
              strokeDasharray={idx % 2 === 1 ? '10 6' : undefined}
            />
          ))}
        </g>
      )}
    </svg>
  );
});
