'use client';

import { useEffect, useState } from 'react';
import { MoveRight } from 'lucide-react';
import { portfolioService } from '@/core/services/PortfolioService';
import ViewCounter from '@/components/common/ViewCounter';
import { usePortfolio3D } from '@/shared/context/Portfolio3DContext';

const HERO_ROLES = [
  'Software Developer',
  'Game Developer',
  'Full-Stack Developer',
  'Mobile Developer',
] as const;

interface StatMetric {
  value: number;
  label: string;
  durationMs: number;
}

/**
 * Typewriter role badge cycling smoothly through core engineering disciplines.
 */
function TypingRoleText() {
  const [roleIndex, setRoleIndex] = useState(0);
  const [displayText, setDisplayText] = useState<string>('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const handleIntroDone = () => {
      setRoleIndex(0);
      setIsDeleting(false);
      setDisplayText('');
    };
    window.addEventListener('kaito:intro-done', handleIntroDone);
    return () => window.removeEventListener('kaito:intro-done', handleIntroDone);
  }, []);

  useEffect(() => {
    const currentRole = HERO_ROLES[roleIndex];
    let delayMs = isDeleting ? 34 : 68;

    if (!isDeleting && displayText === currentRole) {
      delayMs = 1500;
    } else if (isDeleting && displayText === '') {
      delayMs = 240;
    }

    const timer = setTimeout(() => {
      if (!isDeleting && displayText === currentRole) {
        setIsDeleting(true);
        return;
      }

      if (isDeleting && displayText === '') {
        setIsDeleting(false);
        setRoleIndex((prev) => (prev + 1) % HERO_ROLES.length);
        return;
      }

      const nextLength = displayText.length + (isDeleting ? -1 : 1);
      setDisplayText(currentRole.slice(0, nextLength));
    }, delayMs);

    return () => clearTimeout(timer);
  }, [displayText, isDeleting, roleIndex]);

  return (
    <span className="inline-flex items-center text-foreground font-bold">
      <span>{displayText}</span>
      <span
        aria-hidden="true"
        className="ml-1 inline-block w-[2.5px] h-[1.05em] rounded-full bg-sky-500 dark:bg-sky-400 animate-pulse"
      />
    </span>
  );
}

/**
 * Animated numeric metric that continuously rolls from 0 up to its target with a "+" suffix.
 */
function RollingStatText({ value, label, durationMs }: StatMetric) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let rafId = 0;
    let pauseTimer: ReturnType<typeof setTimeout> | null = null;
    let isDisposed = false;

    const runRollCycle = () => {
      if (isDisposed || document.hidden) return;
      const startTime = performance.now();

      const step = (now: number) => {
        if (isDisposed) return;
        const progress = Math.min((now - startTime) / durationMs, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setCount(Math.round(eased * value));

        if (progress < 1) {
          rafId = requestAnimationFrame(step);
        } else {
          setCount(value);
          pauseTimer = setTimeout(runRollCycle, 1400);
        }
      };

      rafId = requestAnimationFrame(step);
    };

    const handleIntroDone = () => {
      cancelAnimationFrame(rafId);
      if (pauseTimer) clearTimeout(pauseTimer);
      runRollCycle();
    };

    const handleVisibilityChange = () => {
      if (!document.hidden) {
        handleIntroDone();
      }
    };

    runRollCycle();
    window.addEventListener('kaito:intro-done', handleIntroDone);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      isDisposed = true;
      cancelAnimationFrame(rafId);
      if (pauseTimer) clearTimeout(pauseTimer);
      window.removeEventListener('kaito:intro-done', handleIntroDone);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [durationMs, value]);

  return (
    <div className="flex flex-col items-center px-2 sm:px-5">
      <div className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight tabular-nums leading-none text-foreground flex items-baseline gap-0.5">
        <span>{count}</span>
        <span className="text-sky-500 dark:text-sky-400 font-bold">+</span>
      </div>
      <span className="mt-1.5 text-[10px] sm:text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground whitespace-nowrap">
        {label}
      </span>
    </div>
  );
}

export default function HomePage() {
  const data = portfolioService.getRawData();
  const { name, projects, skills, certificates } = data;
  const { navigateTo } = usePortfolio3D();

  const stats: StatMetric[] = [
    { value: projects.length, label: 'Projects Built', durationMs: 1150 },
    { value: skills.length, label: 'Tech Stack', durationMs: 1350 },
    { value: certificates.length, label: 'Certificates', durationMs: 1000 },
  ];

  return (
    <div className="flex flex-col items-center justify-center w-full h-full min-h-[calc(100vh-12rem)] px-4 sm:px-6 relative text-center">
      {/* Subtle Ambient Radial Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] sm:w-[620px] h-[340px] sm:h-[460px] bg-foreground/[0.03] dark:bg-foreground/[0.04] rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="max-w-4xl mx-auto flex flex-col items-center relative z-10 space-y-6 sm:space-y-8 my-auto">
        {/* Main Typography Headline */}
        <div className="space-y-3 sm:space-y-4">
          <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tight leading-tight sm:leading-none">
            <span className="text-muted-foreground font-light">Hi, I am </span>
            <span className="text-foreground">{name}</span>
          </h1>

          {/* Tagline / Role with Typing Animation */}
          <p className="text-xl sm:text-2xl md:text-3xl text-muted-foreground font-medium tracking-tight min-h-[2rem] sm:min-h-[2.4rem]">
            I&apos;m a <TypingRoleText />
          </p>
        </div>

        {/* 3 Continuously Rolling Metric Texts */}
        <div className="flex items-center justify-center gap-3 sm:gap-6 pt-2 sm:pt-3 divide-x divide-border/50">
          {stats.map((stat) => (
            <RollingStatText
              key={stat.label}
              value={stat.value}
              label={stat.label}
              durationMs={stat.durationMs}
            />
          ))}
        </div>

        {/* Unique Visitor View Counter */}
        <div className="pt-2 sm:pt-3 flex flex-col items-center gap-3">
          <ViewCounter />

          <button
            type="button"
            data-cursor-text="Scroll →"
            onClick={() => navigateTo('/about')}
            className="hidden lg:inline-flex items-center gap-2 text-xs text-muted-foreground/80 hover:text-foreground transition-colors pt-1 cursor-pointer group"
          >
            <span>Scroll to glide across sections</span>
            <MoveRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
}
