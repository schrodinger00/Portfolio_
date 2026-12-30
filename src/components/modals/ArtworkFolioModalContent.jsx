import { useState } from 'react';
import { ARTWORK_SPREADS } from '../../config/portfolioData.js';
import { SketchbookPlateArt } from '../artwork/SketchbookPlateArt.jsx';

const ALL_FOLIOS = ARTWORK_SPREADS.flatMap((spread) => [spread.left, spread.right]);

export function ArtworkFolioModalContent({
  folio,
  onStepFolio,
}) {
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });

  if (!folio) return null;

  const currentIdx = ALL_FOLIOS.findIndex((item) => item.roman === folio.roman);
  const displayIndex = currentIdx >= 0 ? currentIdx + 1 : 1;

  const handleMouseMove = (e) => {
    if (!zoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = Math.max(5, Math.min(95, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(5, Math.min(95, ((e.clientY - rect.top) / rect.height) * 100));
    setOrigin({ x, y });
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1.2fr)_minmax(0,0.85fr)] gap-6 items-start">
        {/* Framed Loupe Stage */}
        <div className="space-y-2.5">
          <div
            onClick={() => setZoomed((prev) => !prev)}
            onMouseMove={handleMouseMove}
            role="button"
            tabIndex={0}
            aria-pressed={zoomed}
            aria-label={zoomed ? 'Reset artwork magnification' : 'Magnify artwork 2x'}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setZoomed((prev) => !prev);
              }
            }}
            className={`relative w-full aspect-[4/5] max-h-[54vh] rounded-xl border border-ink/35 bg-paper-card overflow-hidden select-none flex items-center justify-center p-4 ${
              zoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
            }`}
          >
            <div
              className="w-full h-full flex items-center justify-center transition-transform duration-300 ease-out will-change-transform"
              style={{
                transformOrigin: `${origin.x}% ${origin.y}%`,
                transform: zoomed ? 'scale(2)' : 'scale(1)',
              }}
            >
              {folio.imageUrl ? (
                <img
                  src={folio.imageUrl}
                  alt={folio.title}
                  className="w-full h-full object-contain block pointer-events-none"
                />
              ) : (
                <div className="w-full h-full max-w-[300px] flex items-center justify-center">
                  <SketchbookPlateArt variant={folio.variant} />
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setZoomed((prev) => !prev);
              }}
              className="absolute bottom-3 right-3 px-3 py-1 rounded-full border border-ink/40 bg-paper-light/90 hover:bg-ink hover:text-paper-light text-ink font-mono text-[9.5px] tracking-[0.16em] uppercase transition-colors cursor-pointer shadow-xs"
            >
              {zoomed ? 'RESET 1×' : 'LOUPE 2×'}
            </button>
          </div>
          <p className="font-mono text-[9px] tracking-[0.18em] uppercase text-ink-muted text-center">
            CLICK PLATE OR TOGGLE LOUPE TO INSPECT FINE HATCHING DETAIL
          </p>
        </div>

        {/* Curatorial Exhibition Plaque */}
        <div className="space-y-4">
          <div className="p-4 rounded-xl border border-ink/20 bg-paper-card/75 space-y-3">
            <div className="font-mono text-[9.5px] tracking-[0.2em] uppercase text-ink-muted">
              {folio.caption}
            </div>
            <h3 className="font-serif text-2xl tracking-[0.08em] uppercase text-ink">
              FOLIO {folio.roman} — {folio.title}
            </h3>

            <dl className="divide-y divide-ink/15 border-t border-ink/15 font-mono text-[10px] tracking-[0.14em] uppercase">
              {folio.year && (
                <div className="py-2 flex items-center justify-between gap-2">
                  <dt className="text-ink-muted">YEAR</dt>
                  <dd className="text-ink">{folio.year}</dd>
                </div>
              )}
              {folio.medium && (
                <div className="py-2 flex items-start justify-between gap-4">
                  <dt className="text-ink-muted shrink-0">MEDIUM</dt>
                  <dd className="text-ink text-right">{folio.medium}</dd>
                </div>
              )}
              {folio.dimensions && (
                <div className="py-2 flex items-center justify-between gap-2">
                  <dt className="text-ink-muted">SHEET</dt>
                  <dd className="text-ink">{folio.dimensions}</dd>
                </div>
              )}
            </dl>
          </div>

          {folio.notes && (
            <div className="space-y-1.5">
              <div className="font-mono text-[9.5px] tracking-[0.2em] uppercase text-ink-muted">
                ATELIER NOTES
              </div>
              <p className="font-serif text-base sm:text-lg text-ink-soft leading-relaxed">
                {folio.notes}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Folio Stepper */}
      <div className="flex items-center justify-between pt-4 border-t border-ink/15 font-mono text-[10px] tracking-[0.18em] uppercase">
        <button
          type="button"
          onClick={() => {
            setZoomed(false);
            onStepFolio?.(-1);
          }}
          className="px-3 py-1.5 rounded-full border border-ink/25 text-ink hover:bg-ink hover:text-paper-light transition-colors cursor-pointer"
        >
          ← PREV FOLIO
        </button>
        <span className="text-ink-muted">
          FOLIO {displayIndex} OF {ALL_FOLIOS.length}
        </span>
        <button
          type="button"
          onClick={() => {
            setZoomed(false);
            onStepFolio?.(1);
          }}
          className="px-3 py-1.5 rounded-full border border-ink/25 text-ink hover:bg-ink hover:text-paper-light transition-colors cursor-pointer"
        >
          NEXT FOLIO →
        </button>
      </div>
    </div>
  );
}
