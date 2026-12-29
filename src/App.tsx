import { useCallback, useEffect, useRef, useState } from 'react';
import type { TouchEvent as ReactTouchEvent } from 'react';
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'framer-motion';
import { Youtube } from 'lucide-react';
import { CHANNEL_NAME, YOUTUBE_LINK } from './config';
import { TAB_ORDER, TabId } from './types';
import { AmbientBackground } from './components/AmbientBackground';
import { Preloader } from './components/Preloader';
import { NotchTabBar } from './components/NotchTabBar';
import { HomePage } from './components/pages/HomePage';
import { ProjectsPage } from './components/pages/ProjectsPage';
import { AboutPage } from './components/pages/AboutPage';
import { ContactPage } from './components/pages/ContactPage';

const SWIPE_THRESHOLD_PX = 58;
const SWIPE_RATIO = 1.4;

export default function App() {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [direction, setDirection] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);

  const touchStartRef = useRef<{ x: number; y: number; time: number } | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 740);
    return () => window.clearTimeout(timer);
  }, []);

  const navigateTo = useCallback(
    (next: TabId) => {
      if (next === activeTab) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const prevIdx = TAB_ORDER.indexOf(activeTab);
      const nextIdx = TAB_ORDER.indexOf(next);
      setDirection(nextIdx >= prevIdx ? 1 : -1);
      setActiveTab(next);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [activeTab]
  );

  // Horizontal swipe left/right to step between tabs
  const handleTouchStart = (e: ReactTouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) return;
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY, time: Date.now() };
  };

  const handleTouchEnd = (e: ReactTouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || e.changedTouches.length !== 1) return;

    const elapsed = Date.now() - start.time;
    if (elapsed > 650) return;

    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;

    if (Math.abs(dx) < SWIPE_THRESHOLD_PX) return;
    if (Math.abs(dx) < Math.abs(dy) * SWIPE_RATIO) return;

    const currentIdx = TAB_ORDER.indexOf(activeTab);
    if (dx < 0 && currentIdx < TAB_ORDER.length - 1) {
      navigateTo(TAB_ORDER[currentIdx + 1]);
    } else if (dx > 0 && currentIdx > 0) {
      navigateTo(TAB_ORDER[currentIdx - 1]);
    }
  };

  const pageVariants = {
    enter: (dir: number) => ({
      opacity: 0,
      x: prefersReducedMotion ? 0 : dir * 42,
      filter: prefersReducedMotion ? 'none' : 'blur(6px)',
    }),
    center: {
      opacity: 1,
      x: 0,
      filter: 'blur(0px)',
      transition: {
        duration: prefersReducedMotion ? 0.15 : 0.34,
        ease: [0.16, 1, 0.3, 1] as const,
      },
    },
    exit: (dir: number) => ({
      opacity: 0,
      x: prefersReducedMotion ? 0 : dir * -36,
      filter: prefersReducedMotion ? 'none' : 'blur(5px)',
      transition: {
        duration: prefersReducedMotion ? 0.12 : 0.22,
        ease: [0.4, 0, 1, 1] as const,
      },
    }),
  };

  const renderPage = () => {
    switch (activeTab) {
      case 'home':
        return <HomePage onNavigate={navigateTo} />;
      case 'projects':
        return <ProjectsPage />;
      case 'about':
        return <AboutPage />;
      case 'contact':
        return <ContactPage />;
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="relative min-h-[100dvh] overflow-x-hidden text-white"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <Preloader visible={loading} />
        <AmbientBackground />

        {/* Clean minimal top header (non-sticky so mobile sticky height stays strictly within the floating tab bar) */}
        <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 pt-5 pb-2 sm:px-8 sm:pt-7">
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="font-display text-lg font-bold tracking-[-0.02em] text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b49cff]/70 rounded-lg"
          >
            {CHANNEL_NAME}
          </button>

          <a
            href={YOUTUBE_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="glass-surface inline-flex min-h-[40px] items-center gap-2 rounded-full px-3.5 py-2 text-xs sm:text-sm font-medium text-white/90 hover:text-white hover:border-white/25 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b49cff]/70"
          >
            <Youtube className="h-4 w-4 text-[#b49cff]" aria-hidden="true" />
            YouTube
          </a>
        </header>

        {/* Main animated page canvas with bottom clearance for floating notch bar */}
        <main
          className="relative z-10 mx-auto w-full max-w-6xl px-5 sm:px-8 pt-2"
          style={{
            paddingBottom: 'calc(132px + env(safe-area-inset-bottom))',
          }}
        >
          <AnimatePresence mode="wait" custom={direction} initial={false}>
            <motion.div
              key={activeTab}
              custom={direction}
              variants={pageVariants}
              initial="enter"
              animate="center"
              exit="exit"
              style={{ willChange: 'transform, opacity, filter' }}
            >
              {renderPage()}
            </motion.div>
          </AnimatePresence>
        </main>

        <NotchTabBar activeTab={activeTab} onSelect={navigateTo} />
      </div>
    </MotionConfig>
  );
}
