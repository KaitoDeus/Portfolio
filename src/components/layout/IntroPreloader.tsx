'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

const MIN_DISPLAY_MS = 1550;
const MAX_WAIT_MS = 2800;

interface IntroPreloaderProps {
  onComplete?: () => void;
}

/**
 * Full-screen editorial & orbital bokeh preloader shown on initial site entry.
 * Synchronizes smooth eased progress with document/font readiness and exits with
 * a crisp vertical curtain reveal into the 3D portfolio stage.
 */
export default function IntroPreloader({ onComplete }: IntroPreloaderProps) {
  const prefersReducedMotion = useReducedMotion();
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
    }, prefersReducedMotion ? 120 : 260);
  }, [onComplete, prefersReducedMotion]);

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
    if (prefersReducedMotion) {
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

      // Ease-out curve up to 92% while waiting, then complete cleanly once ready
      const eased = 1 - Math.pow(1 - timeFraction, 3.2);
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
  }, [dismiss, prefersReducedMotion]);

  const statusText =
    phaseLabel === 'initializing'
      ? 'INITIALIZING 3D SPACE'
      : phaseLabel === 'loading'
        ? 'CALIBRATING STAGE'
        : 'READY';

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
          initial={{ y: '0%', opacity: 1 }}
          exit={
            prefersReducedMotion
              ? { opacity: 0, transition: { duration: 0.25, ease: 'easeOut' } }
              : {
                  y: '-100%',
                  transition: {
                    duration: 0.78,
                    ease: [0.76, 0, 0.24, 1],
                  },
                }
          }
          className="fixed inset-0 z-[99990] flex flex-col items-center justify-center overflow-hidden bg-background text-foreground select-none cursor-pointer"
        >
          {/* Ambient Soft Bokeh Glows matching 3D stage palette */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: [0.95, 1.08, 0.98], opacity: [0.28, 0.45, 0.32] }}
              transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[30rem] h-[30rem] sm:w-[42rem] sm:h-[42rem] rounded-full bg-sky-400/15 dark:bg-sky-400/12 blur-[90px]"
            />
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ x: [-20, 24, -20], y: [18, -18, 18], opacity: [0.16, 0.3, 0.16] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute left-1/3 top-1/3 w-64 h-64 rounded-full bg-indigo-500/15 dark:bg-indigo-400/15 blur-[80px]"
            />
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ x: [20, -24, 20], y: [-14, 16, -14], opacity: [0.14, 0.26, 0.14] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute right-1/3 bottom-1/3 w-56 h-56 rounded-full bg-amber-400/12 dark:bg-sky-300/10 blur-[72px]"
            />
          </div>

          {/* Centerpiece: Orbital Emblem + Editorial Wordmark */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, y: -24, scale: 0.96, transition: { duration: 0.35, ease: 'easeIn' } }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex flex-col items-center px-6"
          >
            {/* Orbital SVG Monogram */}
            <div className="relative w-24 h-24 sm:w-28 sm:h-28 mb-7 flex items-center justify-center">
              {/* Outer slow-rotating dashed orbit */}
              <motion.svg
                viewBox="0 0 120 120"
                className="absolute inset-0 w-full h-full text-foreground/20"
                animate={prefersReducedMotion ? undefined : { rotate: 360 }}
                transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
              >
                <circle
                  cx="60"
                  cy="60"
                  r="54"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="0.9"
                  strokeDasharray="3 6"
                />
              </motion.svg>

              {/* Progress Arc Ring */}
              <svg viewBox="0 0 120 120" className="absolute inset-0 w-full h-full -rotate-90">
                <circle
                  cx="60"
                  cy="60"
                  r="44"
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity="0.12"
                  strokeWidth="1.5"
                />
                <motion.circle
                  cx="60"
                  cy="60"
                  r="44"
                  fill="none"
                  stroke="url(#preloader-ring-grad)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 44}
                  strokeDashoffset={2 * Math.PI * 44 * (1 - progress / 100)}
                  transition={{ ease: 'linear', duration: 0.08 }}
                />
                <defs>
                  <linearGradient id="preloader-ring-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#38bdf8" />
                    <stop offset="55%" stopColor="#818cf8" />
                    <stop offset="100%" stopColor="hsl(var(--foreground))" />
                  </linearGradient>
                </defs>
              </svg>

              {/* Orbiting Luminous Dot */}
              <motion.div
                className="absolute inset-0 motion-reduce:hidden"
                animate={{ rotate: 360 }}
                transition={{ duration: 2.6, repeat: Infinity, ease: 'linear' }}
              >
                <span className="block w-2 h-2 rounded-full bg-sky-500 dark:bg-sky-300 shadow-[0_0_12px_rgba(56,189,248,0.85)] mx-auto mt-[5px]" />
              </motion.div>

              {/* Center Minimal K Monogram */}
              <motion.svg
                viewBox="0 0 40 40"
                className="w-9 h-9 text-foreground"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <motion.path
                  d="M13 9V31"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                />
                <motion.path
                  d="M27 10L15 20L27 30"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.65, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
                />
              </motion.svg>
            </div>

            {/* Masked Brand Title Reveal */}
            <div className="overflow-hidden mb-1.5">
              <motion.h1
                initial={{ y: '110%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{ duration: 0.65, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="text-2xl sm:text-3xl font-extrabold tracking-[0.32em] pl-[0.32em] text-foreground"
              >
                KAITO
              </motion.h1>
            </div>

            <div className="overflow-hidden mb-8">
              <motion.p
                initial={{ y: '110%', opacity: 0 }}
                animate={{ y: '0%', opacity: 0.68 }}
                transition={{ duration: 0.6, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="text-[11px] sm:text-xs font-medium tracking-[0.26em] pl-[0.26em] text-muted-foreground uppercase"
              >
                Software &amp; Game Developer
              </motion.p>
            </div>

            {/* Hairline Progress Bar + Live Numeric Counter */}
            <div className="w-56 sm:w-64 flex flex-col gap-2.5">
              <div className="relative h-[2px] w-full rounded-full bg-foreground/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-400 via-indigo-400 to-foreground transition-[width] duration-75 ease-out"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-semibold tracking-[0.18em] text-muted-foreground tabular-nums">
                <span className="transition-opacity duration-200">{statusText}</span>
                <span className="text-foreground font-bold">{String(progress).padStart(2, '0')}%</span>
              </div>
            </div>
          </motion.div>

          {/* Subtle bottom skip cue */}
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.45 }}
            transition={{ delay: 0.75, duration: 0.4 }}
            className="absolute bottom-7 text-[10px] tracking-[0.2em] uppercase text-muted-foreground"
          >
            Click anywhere to enter
          </motion.span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
