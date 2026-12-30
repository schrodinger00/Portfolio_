import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

const smoothstep = (edge0, edge1, x) => {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

// Responsive lift-off, graceful mid-arc swing, velvet cushion touchdown
const easeBookSwing = (t) =>
  0.5 - 0.5 * Math.cos(Math.PI * Math.pow(clamp01(t), 0.84));

const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

const OPEN_DURATION_MS = 780;
const CLOSE_DURATION_MS = 700;
const TURN_DURATION_MS = 680;

/**
 * Unified 60fps DOM-driven 3D Grimoire controller:
 * - Choreographs a true spine-hinged 3D book opening/closing (0deg <-> -180deg) where
 *   the right half stays cleanly tucked inside the lifting cover and the left half
 *   descends physically on the cover's backface with zero edge overhang or pop.
 * - Drives symmetrical bottom-corner paper-peel page turns (click & live drag)
 *   for both forward ('next', right -> left) and backward ('prev', left -> right).
 */
export function useBookPageTurn({ totalSpreads, isPaused = false }) {
  const bookRef = useRef(null);
  const bookStageRef = useRef(null);
  const openSpreadLayerRef = useRef(null);
  const rightCoverCastRef = useRef(null);
  const coverHingeRef = useRef(null);
  const coverFrontShadeRef = useRef(null);
  const coverBackShadeRef = useRef(null);
  const deskShadowRef = useRef(null);

  const flipSheetRef = useRef(null);
  const shadowRef = useRef(null);
  const backShadowRef = useRef(null);
  const underNextShadowRef = useRef(null);
  const underPrevShadowRef = useRef(null);

  const [coverPhase, setCoverPhase] = useState('closed'); // 'closed' | 'opening' | 'open' | 'closing'
  const [spreadIndex, setSpreadIndex] = useState(0);
  // Active flip state: { direction: 'next' | 'prev', from: number, to: number } | null
  const [flipState, setFlipState] = useState(null);

  const animRef = useRef({
    coverPhase: 'closed',
    coverProgress: 0,
    coverStartProgress: 0,
    coverTarget: 0,
    coverStartTime: 0,
    coverDuration: OPEN_DURATION_MS,
    coverRafId: null,
    resetSpreadOnClose: false,

    flip: null,
    turnMode: 'click', // 'click' | 'drag' | 'release'
    progress: 0,
    releaseStartProgress: 0,
    target: 0,
    turnStartTime: 0,
    turnDuration: TURN_DURATION_MS,
    rafId: null,

    isDragging: false,
    dragDir: null,
    startX: 0,
    dragDistance: 0,
    suppressClickUntil: 0,

    isPaused,
    spreadIndex: 0,
    totalSpreads,
    reducedMotion: false,
  });

  animRef.current.isPaused = isPaused;
  animRef.current.spreadIndex = spreadIndex;
  animRef.current.totalSpreads = totalSpreads;
  animRef.current.coverPhase = coverPhase;

  /**
   * Apply continuous spine-hinged 3D hardcover open/close transforms.
   * - Stage glides -15.24% -> 0% so closed cover and open spread share viewport center.
   * - Base spread keeps left half masked (inset left 50%) until hinge lands at -180deg,
   *   and keeps right half cleanly tucked inside narrower cover contour until cover clears vertical.
   */
  const applyCoverVisuals = useCallback((rawT, phaseOverride) => {
    const t = clamp01(rawT);
    const phase = phaseOverride ?? animRef.current.coverPhase;

    if (bookStageRef.current) {
      const shiftPct = -15.24 * (1 - t);
      const scale = 0.945 + 0.055 * t;
      bookStageRef.current.style.transform = `translate3d(${shiftPct.toFixed(
        3
      )}%, 0, 0) scale(${scale.toFixed(4)})`;
    }

    if (openSpreadLayerRef.current) {
      if (phase === 'open' && t >= 0.999) {
        openSpreadLayerRef.current.style.opacity = '1';
        openSpreadLayerRef.current.style.clipPath = 'none';
        openSpreadLayerRef.current.style.transform = 'none';
        openSpreadLayerRef.current.style.pointerEvents = 'auto';
      } else {
        const rightFade = smoothstep(0.06, 0.28, t);
        const rightWidth = 0.74 + 0.26 * smoothstep(0.06, 0.56, t);
        openSpreadLayerRef.current.style.opacity = rightFade.toFixed(3);
        openSpreadLayerRef.current.style.clipPath = 'inset(0% 0% 0% 50%)';
        openSpreadLayerRef.current.style.transformOrigin = '50% 50%';
        openSpreadLayerRef.current.style.transform = `scaleX(${rightWidth.toFixed(4)})`;
        openSpreadLayerRef.current.style.pointerEvents = 'none';
      }
    }

    if (rightCoverCastRef.current) {
      const cast =
        phase === 'open' ? 0 : Math.sin(clamp01(t * 1.15) * Math.PI) * 0.42;
      rightCoverCastRef.current.style.opacity = cast.toFixed(3);
    }

    if (coverHingeRef.current) {
      const angle = -180 * t;
      const arch = Math.sin(t * Math.PI);
      const liftZ = arch * 18;
      // Compensate perspective enlargement at ~90deg so cover edge never intrudes on bottom controls
      const compensateScale = 1 - arch * 0.085;
      coverHingeRef.current.style.transform = `translate3d(0, 0, ${liftZ.toFixed(
        1
      )}px) scale(${compensateScale.toFixed(4)}) rotateY(${angle.toFixed(2)}deg)`;
    }

    if (coverFrontShadeRef.current) {
      const frontDark = smoothstep(0.06, 0.5, t) * 0.42;
      coverFrontShadeRef.current.style.opacity = frontDark.toFixed(3);
    }

    if (coverBackShadeRef.current) {
      const backDark = (1 - smoothstep(0.5, 0.96, t)) * 0.38;
      coverBackShadeRef.current.style.opacity = backDark.toFixed(3);
    }

    if (deskShadowRef.current) {
      const leftPct = 42.5 * (1 - t);
      const widthPct = 45.5 + 54.5 * t;
      const alpha = 0.22 + 0.08 * t;
      deskShadowRef.current.style.left = `${leftPct.toFixed(2)}%`;
      deskShadowRef.current.style.width = `${widthPct.toFixed(2)}%`;
      deskShadowRef.current.style.opacity = alpha.toFixed(3);
    }
  }, []);

  /**
   * Apply 60fps paper-peel 3D transform + growing/unfurling outer corner curl
   * identically across both Forward ('next') and Backward ('prev') turns.
   */
  const applyFlipVisuals = useCallback((flip, rawT) => {
    const sheet = flipSheetRef.current;
    if (!sheet || !flip) return;

    const clamped = clamp01(rawT);
    const arch = Math.sin(clamped * Math.PI);
    const angle = flip.direction === 'next' ? -clamped * 180 : clamped * 180;
    const liftZ = arch * 22;

    const peelWave = Math.sin(Math.min(1, clamped * 1.45) * Math.PI);
    const tiltZ =
      flip.direction === 'next' ? -peelWave * 2.2 : peelWave * 2.2;
    const tiltX = arch * 3.8;

    sheet.style.transform = `translate3d(0, 0, ${liftZ.toFixed(
      1
    )}px) rotateX(${tiltX.toFixed(2)}deg) rotateZ(${tiltZ.toFixed(
      2
    )}deg) rotateY(${angle.toFixed(2)}deg)`;

    let turnCurlPx = 0;
    if (clamped < 0.62) {
      const bookW = Math.max(460, bookRef.current?.clientWidth || 900);
      const baseCurl = bookW * 0.078;
      const peakCurl = bookW * 0.145;
      if (clamped < 0.22) {
        const up = smoothstep(0, 0.22, clamped);
        turnCurlPx = baseCurl + (peakCurl - baseCurl) * up;
      } else {
        const down = smoothstep(0.22, 0.62, clamped);
        turnCurlPx = peakCurl * (1 - down);
      }
    }
    sheet.style.setProperty('--curl', `${turnCurlPx.toFixed(1)}px`);

    if (shadowRef.current) {
      const frontOpacity = clamped < 0.52 ? arch * 0.42 : 0.42;
      shadowRef.current.style.opacity = frontOpacity.toFixed(3);
    }
    if (backShadowRef.current) {
      const backOpacity =
        clamped >= 0.48
          ? (1 - smoothstep(0.48, 0.98, clamped)) * 0.44 + 0.04
          : 0.44;
      backShadowRef.current.style.opacity = backOpacity.toFixed(3);
    }
    if (underNextShadowRef.current) {
      const underOpacity =
        clamped < 0.55 ? Math.sin(clamp01(clamped / 0.55) * Math.PI) * 0.34 : 0;
      underNextShadowRef.current.style.opacity = underOpacity.toFixed(3);
    }
    if (underPrevShadowRef.current) {
      const landOpacity =
        clamped > 0.45 ? Math.sin(clamp01((clamped - 0.45) / 0.55) * Math.PI) * 0.32 : 0;
      underPrevShadowRef.current.style.opacity = landOpacity.toFixed(3);
    }
  }, []);

  const stopRaf = useCallback(() => {
    const a = animRef.current;
    if (a.rafId !== null) {
      cancelAnimationFrame(a.rafId);
      a.rafId = null;
    }
  }, []);

  const stopCoverRaf = useCallback(() => {
    const a = animRef.current;
    if (a.coverRafId !== null) {
      cancelAnimationFrame(a.coverRafId);
      a.coverRafId = null;
    }
  }, []);

  const finishCoverAnim = useCallback(
    (finalPhase) => {
      const a = animRef.current;
      stopCoverRaf();
      const targetVal = finalPhase === 'open' ? 1 : 0;
      a.coverProgress = targetVal;
      a.coverPhase = finalPhase;
      applyCoverVisuals(targetVal, finalPhase);
      if (finalPhase === 'closed' && a.resetSpreadOnClose) {
        a.resetSpreadOnClose = false;
        setSpreadIndex(0);
      }
      setCoverPhase(finalPhase);
    },
    [applyCoverVisuals, stopCoverRaf]
  );

  const startCoverLoop = useCallback(() => {
    const a = animRef.current;
    if (a.coverRafId !== null || a.isPaused) return;

    const tick = (now) => {
      a.coverRafId = null;
      if (a.isPaused) return;

      if (a.reducedMotion) {
        finishCoverAnim(a.coverTarget >= 0.5 ? 'open' : 'closed');
        return;
      }

      const elapsed = Math.max(0, now - a.coverStartTime);
      const rawFrac = clamp01(elapsed / Math.max(1, a.coverDuration));
      const eased = easeBookSwing(rawFrac);
      const nextP =
        a.coverStartProgress + (a.coverTarget - a.coverStartProgress) * eased;

      a.coverProgress = nextP;
      applyCoverVisuals(nextP);

      if (rawFrac >= 1) {
        finishCoverAnim(a.coverTarget >= 0.5 ? 'open' : 'closed');
        return;
      }

      a.coverRafId = requestAnimationFrame(tick);
    };

    a.coverRafId = requestAnimationFrame(tick);
  }, [applyCoverVisuals, finishCoverAnim]);

  const finishTurn = useCallback(
    (commit) => {
      const a = animRef.current;
      const currentFlip = a.flip;
      stopRaf();
      a.flip = null;
      a.isDragging = false;
      a.dragDir = null;
      a.progress = 0;
      a.target = 0;
      if (commit && currentFlip) {
        setSpreadIndex(currentFlip.to);
      }
      setFlipState(null);
    },
    [stopRaf]
  );

  const startLoop = useCallback(() => {
    const a = animRef.current;
    if (a.rafId !== null || a.isPaused || !a.flip) return;

    const tick = (now) => {
      a.rafId = null;
      if (a.isPaused || !a.flip) return;

      if (a.reducedMotion && !a.isDragging) {
        finishTurn(a.target >= 0.5);
        return;
      }

      if (!a.isDragging) {
        const elapsed = Math.max(0, now - a.turnStartTime);
        const rawFrac = clamp01(elapsed / Math.max(1, a.turnDuration));
        const eased =
          a.turnMode === 'click' ? easeBookSwing(rawFrac) : easeOutCubic(rawFrac);
        const startP = a.turnMode === 'click' ? 0 : a.releaseStartProgress;
        a.progress = startP + (a.target - startP) * eased;
        applyFlipVisuals(a.flip, a.progress);

        if (rawFrac >= 1) {
          finishTurn(a.target >= 0.5);
          return;
        }
      } else {
        applyFlipVisuals(a.flip, a.progress);
      }

      a.rafId = requestAnimationFrame(tick);
    };

    a.rafId = requestAnimationFrame(tick);
  }, [applyFlipVisuals, finishTurn]);

  useLayoutEffect(() => {
    applyCoverVisuals(animRef.current.coverProgress, coverPhase);
    if (coverPhase === 'opening' || coverPhase === 'closing') {
      startCoverLoop();
    }
  }, [coverPhase, applyCoverVisuals, startCoverLoop]);

  useLayoutEffect(() => {
    if (flipState && animRef.current.flip) {
      applyFlipVisuals(animRef.current.flip, animRef.current.progress);
      startLoop();
    }
  }, [flipState, applyFlipVisuals, startLoop]);

  const openBook = useCallback((targetIdx = animRef.current.spreadIndex) => {
    const a = animRef.current;
    if (targetIdx !== a.spreadIndex && targetIdx >= 0 && targetIdx < a.totalSpreads) {
      setSpreadIndex(targetIdx);
    }
    if (a.coverPhase === 'open' || a.coverPhase === 'opening') return;

    a.resetSpreadOnClose = false;
    a.coverStartProgress = a.coverProgress;
    a.coverTarget = 1;
    a.coverDuration = Math.max(220, (1 - a.coverProgress) * OPEN_DURATION_MS);
    a.coverStartTime = performance.now();

    if (a.reducedMotion) {
      a.coverProgress = 1;
      a.coverPhase = 'open';
      setCoverPhase('open');
      return;
    }

    a.coverPhase = 'opening';
    setCoverPhase('opening');
  }, []);

  const closeBook = useCallback(
    ({ resetSpread = false } = {}) => {
      const a = animRef.current;
      if (a.coverPhase === 'closed' || a.coverPhase === 'closing') return;
      if (a.flip) finishTurn(false);

      a.resetSpreadOnClose = resetSpread;
      a.coverStartProgress = a.coverProgress || 1;
      a.coverTarget = 0;
      a.coverDuration = Math.max(200, a.coverStartProgress * CLOSE_DURATION_MS);
      a.coverStartTime = performance.now();

      if (a.reducedMotion) {
        a.coverProgress = 0;
        a.coverPhase = 'closed';
        if (resetSpread) setSpreadIndex(0);
        setCoverPhase('closed');
        return;
      }

      a.coverPhase = 'closing';
      setCoverPhase('closing');
    },
    [finishTurn]
  );

  const triggerTurn = useCallback((direction, customTo) => {
    const a = animRef.current;
    if (a.flip || a.isPaused || a.coverPhase !== 'open') return;
    const to =
      typeof customTo === 'number'
        ? customTo
        : direction === 'next'
          ? a.spreadIndex + 1
          : a.spreadIndex - 1;
    if (to < 0 || to >= a.totalSpreads || to === a.spreadIndex) return;

    const nextFlip = { direction, from: a.spreadIndex, to };
    a.flip = nextFlip;
    a.turnMode = 'click';
    a.progress = 0;
    a.target = 1;
    a.turnStartTime = performance.now();
    a.turnDuration = TURN_DURATION_MS;
    setFlipState(nextFlip);
  }, []);

  const jumpToSpread = useCallback(
    (targetIdx) => {
      const a = animRef.current;
      if (targetIdx < 0 || targetIdx >= a.totalSpreads) return;
      if (a.coverPhase === 'closed' || a.coverPhase === 'closing') {
        openBook(targetIdx);
        return;
      }
      if (targetIdx === a.spreadIndex) return;
      if (a.flip) finishTurn(false);

      if (!a.reducedMotion && a.coverPhase === 'open') {
        triggerTurn(targetIdx > a.spreadIndex ? 'next' : 'prev', targetIdx);
      } else {
        setSpreadIndex(targetIdx);
      }
    },
    [finishTurn, openBook, triggerTurn]
  );

  const handlePagePointerDown = useCallback((direction, e) => {
    const a = animRef.current;
    if (a.isPaused || a.flip || a.coverPhase !== 'open') return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    const targetSpread =
      direction === 'next' ? a.spreadIndex + 1 : a.spreadIndex - 1;
    if (targetSpread < 0 || targetSpread >= a.totalSpreads) return;

    a.isDragging = true;
    a.dragDir = direction;
    a.startX = e.clientX;
    a.dragDistance = 0;
  }, []);

  useEffect(() => {
    const motionMq = window.matchMedia?.('(prefers-reduced-motion: reduce)') || null;
    animRef.current.reducedMotion = Boolean(motionMq?.matches);

    const onMotionChange = (e) => {
      animRef.current.reducedMotion = e.matches;
    };
    motionMq?.addEventListener?.('change', onMotionChange);

    const onPointerMove = (e) => {
      const a = animRef.current;
      if (!a.isDragging || a.isPaused) return;

      const rawDx = e.clientX - a.startX;
      a.dragDistance = Math.max(a.dragDistance, Math.abs(rawDx));

      if (!a.flip && a.dragDistance > 10) {
        const directionalDx = a.dragDir === 'next' ? -rawDx : rawDx;
        if (directionalDx <= 4) return;
        const to =
          a.dragDir === 'next' ? a.spreadIndex + 1 : a.spreadIndex - 1;
        if (to < 0 || to >= a.totalSpreads) return;

        const nextFlip = { direction: a.dragDir, from: a.spreadIndex, to };
        a.flip = nextFlip;
        a.turnMode = 'drag';
        a.progress = 0.03;
        a.target = 0.03;
        setFlipState(nextFlip);
      }

      if (a.flip) {
        const bookW = Math.max(320, bookRef.current?.clientWidth || 760);
        const span = bookW * 0.44;
        const delta =
          a.flip.direction === 'next' ? a.startX - e.clientX : e.clientX - a.startX;
        a.progress = Math.max(0.02, Math.min(0.98, delta / span));
        applyFlipVisuals(a.flip, a.progress);
      }
    };

    const onPointerUp = () => {
      const a = animRef.current;
      if (!a.isDragging) return;
      a.isDragging = false;

      if (a.dragDistance > 10) {
        a.suppressClickUntil = performance.now() + 260;
      }

      if (a.flip) {
        a.turnMode = 'release';
        a.releaseStartProgress = a.progress;
        a.target = a.progress >= 0.24 ? 1 : 0;
        const dist = Math.abs(a.target - a.progress);
        a.turnDuration = Math.max(220, dist * 580);
        a.turnStartTime = performance.now();
        startLoop();
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointercancel', onPointerUp, { passive: true });

    return () => {
      stopRaf();
      stopCoverRaf();
      motionMq?.removeEventListener?.('change', onMotionChange);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, [applyFlipVisuals, startLoop, stopCoverRaf, stopRaf]);

  useEffect(() => {
    if (isPaused) {
      stopRaf();
      stopCoverRaf();
    } else {
      if (animRef.current.flip) startLoop();
      if (
        animRef.current.coverPhase === 'opening' ||
        animRef.current.coverPhase === 'closing'
      ) {
        animRef.current.coverStartTime = performance.now();
        animRef.current.coverStartProgress = animRef.current.coverProgress;
        const remainingFrac = Math.abs(
          animRef.current.coverTarget - animRef.current.coverProgress
        );
        animRef.current.coverDuration = Math.max(180, remainingFrac * OPEN_DURATION_MS);
        startCoverLoop();
      }
    }
  }, [isPaused, startCoverLoop, startLoop, stopCoverRaf, stopRaf]);

  const shouldIgnoreClick = useCallback(
    () => performance.now() < animRef.current.suppressClickUntil,
    []
  );

  return {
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
    isClosed: coverPhase === 'closed',
    isOpen: coverPhase === 'open',
    spreadIndex,
    flipState,
    canGoPrev: spreadIndex > 0,
    canGoNext: spreadIndex < totalSpreads - 1,
    openBook,
    closeBook,
    triggerTurn,
    jumpToSpread,
    handlePagePointerDown,
    shouldIgnoreClick,
  };
}
