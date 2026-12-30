import { memo, useEffect } from 'react';
import {
  drawCopperplatePlateI,
  drawCopperplatePlateII,
  drawUploadedCardArt,
} from '../../engine/procedural/tarotPlates.js';
import { ArchivalCardFrame } from './ArchivalCardFrame.jsx';

export const TarotCard = memo(function TarotCard({
  meta,
  orderClass,
  canvasRef,
  fileInputRef,
  customImage,
  tarotPalette,
  isPaused = false,
  showSwapButton = true,
  onNavigateSection,
  onUploadFile,
}) {
  const isLeft = meta.side === 'left';
  const canvasId = isLeft ? 'TarotCanvasLeft' : 'TarotCanvasRight';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let lastDrawKey = '';

    const renderCard = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const drawKey = `${Math.round(rect.width)}x${Math.round(rect.height)}@${dpr}`;
      if (drawKey === lastDrawKey) return;
      lastDrawKey = drawKey;

      if (customImage) {
        drawUploadedCardArt(canvas, customImage, tarotPalette);
      } else if (isLeft) {
        drawCopperplatePlateI(canvas, tarotPalette);
      } else {
        drawCopperplatePlateII(canvas, tarotPalette);
      }
    };

    renderCard();

    const resizeObserver = new ResizeObserver(renderCard);
    if (canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }

    return () => {
      resizeObserver.disconnect();
    };
  }, [canvasRef, customImage, isLeft, tarotPalette]);

  const swapOverlay = (
    <>
      {showSwapButton && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            fileInputRef.current?.click();
          }}
          className="swap-btn z-30 absolute bottom-2.5 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-full bg-ink/90 text-paper-light font-mono text-[10px] tracking-[0.18em] uppercase shadow-md hover:bg-ink cursor-pointer whitespace-nowrap"
        >
          SWAP ART
        </button>
      )}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onClick={(e) => e.stopPropagation()}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onUploadFile(file, meta.side);
          e.target.value = '';
        }}
      />
    </>
  );

  const handlePortalClick = onNavigateSection ? () => onNavigateSection(meta.side) : undefined;

  return (
    <ArchivalCardFrame
      className={`${orderClass}${onNavigateSection ? ' cursor-pointer' : ''}`}
      headerLeft={meta.plate}
      headerRight={meta.technique}
      title={meta.title}
      subtitle={meta.subtitle}
      isPaused={isPaused}
      onClick={handlePortalClick}
      ariaLabel={
        onNavigateSection
          ? `${meta.title} — Open ${isLeft ? 'Projects' : 'Artwork'} section`
          : undefined
      }
      overlay={swapOverlay}
    >
      <canvas ref={canvasRef} id={canvasId} className="w-full h-full block" />
    </ArchivalCardFrame>
  );
});
