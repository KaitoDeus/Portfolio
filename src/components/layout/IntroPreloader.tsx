'use client';

import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

const MIN_DISPLAY_MS = 1650;
const MAX_WAIT_MS = 2700;
const RING_RADIUS = 64;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const emptySubscribe = () => () => {};

interface IntroPreloaderProps {
  onComplete?: () => void;
}

/**
 * Full-screen preloader featuring an animated handwritten "Kaito" SVG signature,
 * central equalizer core with organic ripple waves, outer rotating progress ring,
 * and live percentage status transitioning to "Ready to Hire".
 */
export default function IntroPreloader({ onComplete }: IntroPreloaderProps) {
  const prefersReducedMotion = useReducedMotion();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const reduceMotion = mounted && Boolean(prefersReducedMotion);
  const [isVisible, setIsVisible] = useState(true);
  const [progress, setProgress] = useState(0);
  const [phaseLabel, setPhaseLabel] = useState<'initializing' | 'loading' | 'ready'>('initializing');
  const completedRef = useRef(false);
  const exitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const dismiss = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    setProgress(100);
    setPhaseLabel('ready');
    exitTimerRef.current = setTimeout(() => {
      setIsVisible(false);
      window.dispatchEvent(new Event('kaito:intro-done'));
      onComplete?.();
    }, reduceMotion ? 120 : 280);
  }, [onComplete, reduceMotion]);

  useEffect(() => {
    return () => {
      if (exitTimerRef.current) {
        clearTimeout(exitTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') {
        dismiss();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dismiss]);

  useEffect(() => {
    if (reduceMotion) {
      const quickTimer = setTimeout(dismiss, 320);
      return () => clearTimeout(quickTimer);
    }

    let rafId = 0;
    const startTime = performance.now();
    let assetsReady = document.readyState === 'complete';

    const markAssetsReady = () => {
      assetsReady = true;
    };

    if (!assetsReady) {
      window.addEventListener('load', markAssetsReady, { once: true });
    }
    if (document.fonts?.ready) {
      document.fonts.ready.catch(() => {}).finally(() => {
        if (document.readyState !== 'loading') {
          assetsReady = true;
        }
      });
    }

    const tick = (now: number) => {
      if (completedRef.current) return;

      const elapsed = now - startTime;
      const timeFraction = Math.min(elapsed / MIN_DISPLAY_MS, 1);

      const eased = 1 - Math.pow(1 - timeFraction, 3.0);
      const canFinish = (assetsReady && elapsed >= MIN_DISPLAY_MS) || elapsed >= MAX_WAIT_MS;

      if (canFinish) {
        dismiss();
        return;
      }

      const cap = assetsReady ? 99 : 92;
      const nextValue = Math.min(Math.round(eased * cap), cap);
      setProgress(nextValue);

      if (nextValue >= 78) {
        setPhaseLabel('ready');
      } else if (nextValue >= 28) {
        setPhaseLabel('loading');
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('load', markAssetsReady);
    };
  }, [dismiss, reduceMotion]);

  // Keep a visible sweeping arc even at 0%, growing smoothly up to 100%
  const arcPercent = Math.max(18, progress);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="intro-preloader"
          role="status"
          aria-live="polite"
          aria-label="Loading Kaito portfolio"
          data-cursor-text="Enter"
          onClick={dismiss}
          initial={{ opacity: 1 }}
          exit={
            reduceMotion
              ? { opacity: 0, transition: { duration: 0.22, ease: 'easeOut' } }
              : {
                  y: '-100%',
                  transition: {
                    duration: 0.72,
                    ease: [0.76, 0, 0.24, 1],
                  },
                }
          }
          className="fixed inset-0 z-[99990] flex flex-col items-center justify-center overflow-hidden bg-background text-foreground select-none cursor-pointer px-6"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, y: -16, transition: { duration: 0.3, ease: 'easeIn' } }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex flex-col items-center text-center"
          >
            {/* Animated Handwritten "Kaito" Signature */}
            <svg
              viewBox="0 0 210 72"
              aria-hidden="true"
              className="w-40 sm:w-48 h-auto text-foreground mb-3"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {/* K stem */}
              <motion.path
                d="M 32 14 L 22 54"
                initial={reduceMotion ? false : { pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.28, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
              />
              {/* K arms */}
              <motion.path
                d="M 52 17 C 40 27, 30 33, 25 36 C 34 40, 42 47, 51 54"
                initial={reduceMotion ? false : { pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.36, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
              />
              {/* a -> i -> t stems */}
              <motion.path
                d="M 78 36 C 74 29, 61 32, 59 42 C 57 51, 68 54, 75 47 C 78 44, 79 37, 79 34 L 78 49 C 78 53, 84 52, 91 44 C 95 39, 98 35, 99 33 L 97 49 C 97 53, 103 52, 110 43 C 117 34, 122 22, 124 14 L 120 48 C 120 53, 126 52, 134 43"
                initial={reduceMotion ? false : { pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.62, delay: 0.44, ease: [0.22, 1, 0.36, 1] }}
              />
              {/* o + cursive tail */}
              <motion.path
                d="M 152 36 C 148 29, 136 33, 135 43 C 134 51, 145 54, 152 46 C 156 41, 155 35, 150 34 C 155 41, 169 42, 188 38"
                initial={reduceMotion ? false : { pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.42, delay: 0.88, ease: [0.22, 1, 0.36, 1] }}
              />
              {/* t crossbar */}
              <motion.path
                d="M 112 28 C 121 27, 129 26, 137 26"
                initial={reduceMotion ? false : { pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.22, delay: 1.05, ease: [0.22, 1, 0.36, 1] }}
              />
              {/* i dot */}
              <motion.circle
                cx="101"
                cy="23"
                r="2.2"
                fill="currentColor"
                stroke="none"
                initial={reduceMotion ? false : { scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.18, delay: 1.18, ease: 'easeOut' }}
              />
            </svg>

            {/* Central Ripple + Progress Ring + Equalizer Core */}
            <div className="relative w-40 h-40 sm:w-44 sm:h-44 mb-6 flex items-center justify-center">
              {!reduceMotion && (
                <>
                  <motion.span
                    aria-hidden="true"
                    className="absolute w-24 h-24 sm:w-28 sm:h-28 rounded-[44%_56%_48%_52%/50%_42%_58%_50%] border border-sky-500/35 dark:border-sky-400/30 pointer-events-none"
                    initial={{ scale: 0.78, opacity: 0.7, rotate: 0 }}
                    animate={{ scale: 1.58, opacity: 0, rotate: 45 }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: 'easeOut' }}
                  />
                  <motion.span
                    aria-hidden="true"
                    className="absolute w-24 h-24 sm:w-28 sm:h-28 rounded-[52%_48%_42%_58%/46%_54%_46%_54%] border border-sky-500/25 dark:border-sky-400/20 pointer-events-none"
                    initial={{ scale: 0.78, opacity: 0.65, rotate: 15 }}
                    animate={{ scale: 1.58, opacity: 0, rotate: -30 }}
                    transition={{ duration: 2.2, delay: 1.1, repeat: Infinity, ease: 'easeOut' }}
                  />
                </>
              )}

              {/* Outer Circular Track & Rotating Progress Arc */}
              <motion.svg
                viewBox="0 0 148 148"
                className="absolute inset-0 w-full h-full -rotate-90"
                animate={reduceMotion ? undefined : { rotate: 360 }}
                transition={{ duration: 3.2, repeat: Infinity, ease: 'linear' }}
              >
                <circle
                  cx="74"
                  cy="74"
                  r={RING_RADIUS}
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity="0.12"
                  strokeWidth="4.5"
                />
                <circle
                  cx="74"
                  cy="74"
                  r={RING_RADIUS}
                  fill="none"
                  className="stroke-sky-500 dark:stroke-sky-400 transition-[stroke-dashoffset] duration-100 ease-out"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  strokeDasharray={RING_CIRCUMFERENCE}
                  strokeDashoffset={RING_CIRCUMFERENCE * (1 - arcPercent / 100)}
                />
              </motion.svg>

              {/* Solid Circular Core with Realtime Percentage */}
              <div className="relative z-10 w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-foreground text-background flex items-center justify-center shadow-sm">
                <span className="text-lg sm:text-xl font-bold tracking-tight tabular-nums">
                  {progress}%
                </span>
              </div>
            </div>

            {/* Status Headline */}
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
              {phaseLabel === 'ready' ? 'Ready to Hire' : 'Preparing portfolio'}
            </h1>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
