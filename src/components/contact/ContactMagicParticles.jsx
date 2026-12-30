import { memo, useMemo } from 'react';
import { createSeededRand } from '../../engine/procedural/prng.js';

const MAGIC_GLYPH_PATHS = [
  // 0: 4-point North Star spark + halo core
  'M12 1.5 L14.2 9.8 L22.5 12 L14.2 14.2 L12 22.5 L9.8 14.2 L1.5 12 L9.8 9.8 Z',
  // 1: Alchemical hollow diamond rune + satellite dust
  'M12 4 L18 12 L12 20 L6 12 Z M12 8.2 L15 12 L12 15.8 L9 12 Z M20.5 4.5 A1.2 1.2 0 1 1 20.49 4.5 Z',
  // 2: Celestial ringed planetoid / astral mote
  'M12 6.5 A5.5 5.5 0 1 1 11.99 6.5 Z M12 9.6 A2.4 2.4 0 1 0 12.01 9.6 Z M3 14.5 Q12 10 21 9.5',
  // 3: Rising triple star-dust cluster
  'M12 4 L13.1 8.4 L17.5 9.5 L13.1 10.6 L12 15 L10.9 10.6 L6.5 9.5 L10.9 8.4 Z M5 17.5 A1.4 1.4 0 1 1 4.99 17.5 Z M18.5 17 A1.1 1.1 0 1 1 18.49 17 Z',
];

// Positioned carefully in the margins & canopy framing the envelope without obscuring form text
const AMBIENT_ZONES = [
  { xMin: 5, xMax: 16, yMin: 14, yMax: 34, hideMobile: false },
  { xMin: 4, xMax: 15, yMin: 38, yMax: 62, hideMobile: false },
  { xMin: 6, xMax: 18, yMin: 66, yMax: 86, hideMobile: true },
  { xMin: 17, xMax: 28, yMin: 16, yMax: 36, hideMobile: true },
  { xMin: 16, xMax: 27, yMin: 42, yMax: 68, hideMobile: true },
  { xMin: 18, xMax: 30, yMin: 72, yMax: 90, hideMobile: false },
  { xMin: 30, xMax: 42, yMin: 4, yMax: 16, hideMobile: false },
  { xMin: 58, xMax: 70, yMin: 4, yMax: 16, hideMobile: false },
  { xMin: 44, xMax: 56, yMin: 2, yMax: 11, hideMobile: true },
  { xMin: 72, xMax: 83, yMin: 16, yMax: 36, hideMobile: true },
  { xMin: 73, xMax: 84, yMin: 42, yMax: 68, hideMobile: true },
  { xMin: 70, xMax: 82, yMin: 72, yMax: 90, hideMobile: false },
  { xMin: 84, xMax: 95, yMin: 14, yMax: 34, hideMobile: false },
  { xMin: 85, xMax: 96, yMin: 38, yMax: 62, hideMobile: false },
  { xMin: 82, xMax: 94, yMin: 66, yMax: 86, hideMobile: true },
  { xMin: 11, xMax: 23, yMin: 24, yMax: 48, hideMobile: true },
  { xMin: 77, xMax: 89, yMin: 24, yMax: 48, hideMobile: true },
  { xMin: 24, xMax: 33, yMin: 28, yMax: 56, hideMobile: true },
  { xMin: 67, xMax: 76, yMin: 28, yMax: 56, hideMobile: true },
  { xMin: 33, xMax: 43, yMin: 83, yMax: 95, hideMobile: false },
  { xMin: 57, xMax: 67, yMin: 83, yMax: 95, hideMobile: false },
];

const AMBIENT_PARTICLES = (() => {
  const rand = createSeededRand(7331);
  return AMBIENT_ZONES.map((zone, idx) => {
    const variant = idx % MAGIC_GLYPH_PATHS.length;
    const isStar = variant === 0 || variant === 3;
    const size = Math.round(isStar ? 13 + rand() * 11 : 10 + rand() * 8);
    const left = `${(zone.xMin + rand() * (zone.xMax - zone.xMin)).toFixed(1)}%`;
    const top = `${(zone.yMin + rand() * (zone.yMax - zone.yMin)).toFixed(1)}%`;
    const dx = Math.round((rand() - 0.5) * 26);
    const dy = Math.round(-18 - rand() * 28);
    const rotA = Math.round((rand() - 0.5) * 36);
    const rotB = rotA + Math.round((rand() > 0.5 ? 1 : -1) * (18 + rand() * 34));
    const scaleMid = (0.9 + rand() * 0.35).toFixed(2);
    const peakOpacity = (isStar ? 0.55 + rand() * 0.35 : 0.38 + rand() * 0.28).toFixed(2);
    const duration = (6.5 + rand() * 5.5).toFixed(1);
    const delay = (-rand() * 10).toFixed(1);

    return {
      id: idx,
      variant,
      left,
      top,
      size,
      hideMobile: zone.hideMobile,
      isStroke: variant === 1 || variant === 2,
      style: {
        left,
        top,
        width: `${size}px`,
        height: `${size}px`,
        '--dx': `${dx}px`,
        '--dy': `${dy}px`,
        '--rot-a': `${rotA}deg`,
        '--rot-b': `${rotB}deg`,
        '--scale-mid': scaleMid,
        '--peak-opacity': peakOpacity,
        animationDuration: `${duration}s`,
        animationDelay: `${delay}s`,
      },
    };
  });
})();

function createBurstSparks() {
  const rand = createSeededRand(2029);
  return Array.from({ length: 14 }, (_, idx) => {
    const angle = (-160 + (idx / 13) * 140 + (rand() - 0.5) * 12) * (Math.PI / 180);
    const dist = 140 + rand() * 175;
    const bx = Math.round(Math.cos(angle) * dist);
    const by = Math.round(Math.sin(angle) * dist - 30);
    const variant = idx % 2 === 0 ? 0 : idx % 3 === 0 ? 1 : 3;
    const size = Math.round(12 + rand() * 12);
    const rotEnd = Math.round((rand() - 0.5) * 140);
    const delay = `${Math.round(rand() * 90)}ms`;

    return {
      id: idx,
      variant,
      size,
      isStroke: variant === 1,
      style: {
        width: `${size}px`,
        height: `${size}px`,
        '--bx': `${bx}px`,
        '--by': `${by}px`,
        '--rot-end': `${rotEnd}deg`,
        animationDelay: delay,
      },
    };
  });
}

const BURST_SPARKS = createBurstSparks();

/**
 * Enchanted celestial & ink mote particle layer around #ContactSection,
 * plus radial star-burst emitted when sealing the missive wax stamp.
 */
export const ContactMagicParticles = memo(function ContactMagicParticles({
  isPaused = false,
  hasDraftContent = false,
  burstTick = 0,
}) {
  const burstKey = useMemo(() => (burstTick > 0 ? `burst-${burstTick}` : null), [burstTick]);

  return (
    <>
      {/* Continuous ambient floating star sparks, diamonds & astral motes behind the envelope sheet */}
      <div
        aria-hidden="true"
        className={`contact-magic-layer pointer-events-none absolute inset-0 z-[5] overflow-visible select-none text-ink ${
          isPaused ? 'is-paused' : ''
        } ${hasDraftContent ? 'is-awakened' : ''}`}
      >
        {AMBIENT_PARTICLES.map((item) => (
          <svg
            key={item.id}
            viewBox="0 0 24 24"
            fill={item.isStroke ? 'none' : 'currentColor'}
            stroke={item.isStroke ? 'currentColor' : 'none'}
            strokeWidth={item.isStroke ? '1.35' : undefined}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`contact-magic-particle${item.hideMobile ? ' hidden sm:block' : ''}`}
            style={item.style}
          >
            <path d={MAGIC_GLYPH_PATHS[item.variant]} />
          </svg>
        ))}
      </div>

      {/* Radial enchanted fountain erupting in front of the wax seal on Send */}
      {burstKey && (
        <div
          key={burstKey}
          aria-hidden="true"
          className={`contact-magic-layer pointer-events-none absolute left-1/2 bottom-[16%] -translate-x-1/2 z-[45] ${
            isPaused ? 'is-paused' : ''
          }`}
        >
          {BURST_SPARKS.map((spark) => (
            <svg
              key={spark.id}
              viewBox="0 0 24 24"
              fill={spark.isStroke ? 'none' : 'currentColor'}
              stroke={spark.isStroke ? 'currentColor' : 'none'}
              strokeWidth={spark.isStroke ? '1.4' : undefined}
              className="contact-magic-burst-spark"
              style={spark.style}
            >
              <path d={MAGIC_GLYPH_PATHS[spark.variant]} />
            </svg>
          ))}
        </div>
      )}
    </>
  );
});
