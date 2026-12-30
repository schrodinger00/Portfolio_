import { useCallback, useEffect, useRef, useState } from 'react';

const SETTLE_EPSILON = 0.0008;
const WRAP_TWO_PI = Math.PI * 2;

const wrapAngleSigned = (rad) => {
  let a = (rad + Math.PI) % WRAP_TWO_PI;
  if (a < 0) a += WRAP_TWO_PI;
  return a - Math.PI;
};

/**
 * High-FPS compositor-only 3D cylindrical carousel controller.
 * - Responds to wheel (vertical/horizontal) directly over the stage element.
 * - Supports pointer/touch horizontal swipes with inertia and spring-snapping.
 * - Sleeps at 0% CPU when settled and pauses automatically when offscreen/modal-open.
 */
export function useCircularCarousel({
  itemCount,
  initialIndex = 0,
  resetKey = '',
  isPaused = false,
}) {
  const stageRef = useRef(null);
  const slotRefs = useRef([]);

  const [activeIndex, setActiveIndex] = useState(() =>
    itemCount > 0 ? ((initialIndex % itemCount) + itemCount) % itemCount : 0
  );

  const stateRef = useRef({
    currentStep: initialIndex,
    targetStep: initialIndex,
    velocity: 0,
    lastReportedIndex: initialIndex,
    rafId: null,
    lastTime: 0,
    snapTimer: null,
    stageWidth: 920,
    isDragging: false,
    dragStartX: 0,
    dragStartStep: 0,
    lastDragX: 0,
    lastDragTime: 0,
    dragDistance: 0,
    suppressClickUntil: 0,
    keepWheelCaptureUntil: 0,
    itemCount,
    isPaused,
    reducedMotion: false,
  });

  stateRef.current.itemCount = itemCount;
  stateRef.current.isPaused = isPaused;

  const setSlotRef = useCallback(
    (index) => (el) => {
      slotRefs.current[index] = el || null;
    },
    []
  );

  const applyTransforms = useCallback(() => {
    const s = stateRef.current;
    const count = s.itemCount;
    if (count <= 0) return;

    const compact = s.stageWidth < 720;
    const radiusX = count <= 1 ? 0 : Math.min(s.stageWidth * (compact ? 0.41 : 0.38), compact ? 275 : 490);
    const radiusZ = count <= 1 ? 0 : compact ? 180 : 320;
    const stepRad = count >= 3 ? WRAP_TWO_PI / count : 0.96;

    for (let i = 0; i < count; i++) {
      const slot = slotRefs.current[i];
      if (!slot) continue;

      const rawAngle = (i - s.currentStep) * stepRad;
      const theta = count >= 3 ? wrapAngleSigned(rawAngle) : rawAngle;
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);

      // Map cosine (-1 back .. +1 front) to smooth depth factor
      const depth01 = (cosT + 1) * 0.5;
      const tx = sinT * radiusX;
      const ty = (1 - cosT) * (compact ? 14 : 22);
      const tz = (cosT - 1) * radiusZ;
      const rotY = sinT * (compact ? 26 : 36);
      const rotZ = -sinT * 1.6;
      const scale = count <= 1 ? 1 : 0.66 + 0.34 * depth01;
      const opacity = count <= 1 ? 1 : 0.24 + 0.76 * Math.pow(depth01, 1.15);
      const zIndex = Math.round(depth01 * 100) + (Math.abs(theta) < 0.2 ? 20 : 0);

      slot.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, ${tz.toFixed(1)}px) rotateY(${rotY.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      slot.style.opacity = opacity.toFixed(3);
      slot.style.zIndex = String(zIndex);
      slot.style.pointerEvents = cosT > -0.15 ? 'auto' : 'none';
    }
  }, []);

  const syncActiveIndex = useCallback(() => {
    const s = stateRef.current;
    const count = s.itemCount;
    if (count <= 0) return;
    const rounded = Math.round(s.currentStep);
    const wrapped = count >= 3 ? ((rounded % count) + count) % count : Math.max(0, Math.min(count - 1, rounded));
    if (wrapped !== s.lastReportedIndex) {
      s.lastReportedIndex = wrapped;
      setActiveIndex(wrapped);
    }
  }, []);

  const startLoop = useCallback(() => {
    const s = stateRef.current;
    if (s.rafId !== null || s.isPaused) return;
    s.lastTime = performance.now();

    const stepFrame = (now) => {
      s.rafId = null;
      if (s.isPaused || s.itemCount <= 0) return;

      const dt = Math.min((now - s.lastTime) * 0.001, 0.05);
      s.lastTime = now;

      if (s.reducedMotion) {
        s.currentStep = s.targetStep;
        s.velocity = 0;
        applyTransforms();
        syncActiveIndex();
        return;
      }

      if (!s.isDragging) {
        if (Math.abs(s.velocity) > 0.01) {
          s.targetStep += s.velocity * dt;
          if (s.itemCount < 3) {
            s.targetStep = Math.max(0, Math.min(s.itemCount - 1, s.targetStep));
          }
          s.velocity *= Math.exp(-7.5 * dt);
        } else {
          s.velocity = 0;
        }
      }

      const ease = s.isDragging ? 0.35 : 1 - Math.exp(-11.5 * Math.max(dt, 0.001));
      const diff = s.targetStep - s.currentStep;
      s.currentStep += diff * ease;

      applyTransforms();
      syncActiveIndex();

      if (
        s.isDragging ||
        Math.abs(diff) > SETTLE_EPSILON ||
        Math.abs(s.velocity) > 0.01
      ) {
        s.rafId = requestAnimationFrame(stepFrame);
      } else {
        s.currentStep = s.targetStep;
        applyTransforms();
        syncActiveIndex();
      }
    };

    s.rafId = requestAnimationFrame(stepFrame);
  }, [applyTransforms, syncActiveIndex]);

  const scheduleSnap = useCallback(
    (delayMs = 135) => {
      const s = stateRef.current;
      if (s.snapTimer) window.clearTimeout(s.snapTimer);
      s.snapTimer = window.setTimeout(() => {
        s.snapTimer = null;
        if (s.isDragging || s.itemCount <= 0) return;
        let snapped = Math.round(s.targetStep + s.velocity * 0.08);
        if (s.itemCount < 3) {
          snapped = Math.max(0, Math.min(s.itemCount - 1, snapped));
        }
        s.targetStep = snapped;
        s.velocity = 0;
        startLoop();
      }, delayMs);
    },
    [startLoop]
  );

  const rotateToIndex = useCallback(
    (targetIdx) => {
      const s = stateRef.current;
      const count = s.itemCount;
      if (count <= 0) return;

      if (s.snapTimer) {
        window.clearTimeout(s.snapTimer);
        s.snapTimer = null;
      }
      s.velocity = 0;

      if (count < 3) {
        s.targetStep = Math.max(0, Math.min(count - 1, targetIdx));
        startLoop();
        return;
      }

      // Shortest signed path around the 3D circle
      const base = Math.round(s.currentStep);
      const currentWrapped = ((base % count) + count) % count;
      let delta = targetIdx - currentWrapped;
      if (delta > count / 2) delta -= count;
      if (delta < -count / 2) delta += count;
      s.targetStep = base + delta;
      startLoop();
    },
    [startLoop]
  );

  const stepBy = useCallback(
    (delta) => {
      const s = stateRef.current;
      if (s.itemCount <= 1) return;
      if (s.snapTimer) {
        window.clearTimeout(s.snapTimer);
        s.snapTimer = null;
      }
      s.velocity = 0;
      let next = Math.round(s.targetStep) + delta;
      if (s.itemCount < 3) {
        next = Math.max(0, Math.min(s.itemCount - 1, next));
      }
      s.targetStep = next;
      startLoop();
    },
    [startLoop]
  );

  const shouldIgnoreClick = useCallback(
    () => performance.now() < stateRef.current.suppressClickUntil,
    []
  );

  // Re-layout cleanly when itemCount or filter changes or container resizes
  useEffect(() => {
    const s = stateRef.current;
    slotRefs.current.length = itemCount;
    const clampedInitial =
      s.itemCount > 0 ? ((Math.round(initialIndex) % s.itemCount) + s.itemCount) % s.itemCount : 0;
    s.currentStep = clampedInitial;
    s.targetStep = clampedInitial;
    s.velocity = 0;
    applyTransforms();
    syncActiveIndex();
  }, [itemCount, initialIndex, resetKey, applyTransforms, syncActiveIndex]);

  useEffect(() => {
    if (isPaused) {
      const s = stateRef.current;
      if (s.rafId !== null) {
        cancelAnimationFrame(s.rafId);
        s.rafId = null;
      }
    } else {
      startLoop();
    }
  }, [isPaused, startLoop]);

  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return undefined;

    const s = stateRef.current;
    const motionMq = window.matchMedia?.('(prefers-reduced-motion: reduce)') || null;
    s.reducedMotion = Boolean(motionMq?.matches);

    const handleMotionChange = (e) => {
      s.reducedMotion = e.matches;
    };
    motionMq?.addEventListener?.('change', handleMotionChange);

    const updateWidth = () => {
      s.stageWidth = stageEl.clientWidth || 920;
      applyTransforms();
    };
    updateWidth();

    const resizeObserver = new ResizeObserver(updateWidth);
    resizeObserver.observe(stageEl);

    const handleWheel = (e) => {
      if (s.isPaused || s.itemCount <= 1) return;
      const now = performance.now();
      const isOverCard = Boolean(e.target?.closest?.('.tarot-stage'));
      if (!isOverCard && now > s.keepWheelCaptureUntil) return;

      const dominant = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(dominant) < 0.01) return;

      e.preventDefault();
      e.stopPropagation();
      s.keepWheelCaptureUntil = now + 380;

      const scale = e.deltaMode === 1 ? 28 : e.deltaMode === 2 ? 260 : 1;
      const normalizedPx = Math.max(-220, Math.min(220, dominant * scale));
      const sensitivity = s.stageWidth < 680 ? 185 : 250;

      s.targetStep += normalizedPx / sensitivity;
      if (s.itemCount < 3) {
        s.targetStep = Math.max(0, Math.min(s.itemCount - 1, s.targetStep));
      }
      startLoop();
      scheduleSnap(140);
    };

    const handlePointerDown = (e) => {
      if (s.isPaused || s.itemCount <= 1) return;
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      if (s.snapTimer) {
        window.clearTimeout(s.snapTimer);
        s.snapTimer = null;
      }
      s.isDragging = true;
      s.dragStartX = e.clientX;
      s.lastDragX = e.clientX;
      s.lastDragTime = performance.now();
      s.dragStartStep = s.currentStep;
      s.dragDistance = 0;
      s.velocity = 0;
    };

    const handlePointerMove = (e) => {
      if (!s.isDragging) return;
      const dx = e.clientX - s.dragStartX;
      s.dragDistance = Math.max(s.dragDistance, Math.abs(dx));

      const pxPerCard = Math.max(170, s.stageWidth * 0.28);
      let nextStep = s.dragStartStep - dx / pxPerCard;
      if (s.itemCount < 3) {
        nextStep = Math.max(-0.2, Math.min(s.itemCount - 0.8, nextStep));
      }
      s.targetStep = nextStep;

      const now = performance.now();
      const dtMs = Math.max(8, now - s.lastDragTime);
      const stepDelta = -(e.clientX - s.lastDragX) / pxPerCard;
      s.velocity = (stepDelta / dtMs) * 1000;
      s.lastDragX = e.clientX;
      s.lastDragTime = now;

      startLoop();
    };

    const handlePointerEnd = () => {
      if (!s.isDragging) return;
      s.isDragging = false;
      if (s.dragDistance > 7) {
        s.suppressClickUntil = performance.now() + 260;
      }
      scheduleSnap(35);
    };

    stageEl.addEventListener('wheel', handleWheel, { passive: false });
    stageEl.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerup', handlePointerEnd, { passive: true });
    window.addEventListener('pointercancel', handlePointerEnd, { passive: true });

    return () => {
      if (s.rafId !== null) {
        cancelAnimationFrame(s.rafId);
        s.rafId = null;
      }
      if (s.snapTimer) {
        window.clearTimeout(s.snapTimer);
        s.snapTimer = null;
      }
      motionMq?.removeEventListener?.('change', handleMotionChange);
      resizeObserver.disconnect();
      stageEl.removeEventListener('wheel', handleWheel);
      stageEl.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerEnd);
      window.removeEventListener('pointercancel', handlePointerEnd);
    };
  }, [applyTransforms, scheduleSnap, startLoop]);

  return {
    stageRef,
    setSlotRef,
    activeIndex,
    rotateToIndex,
    stepBy,
    shouldIgnoreClick,
  };
}
