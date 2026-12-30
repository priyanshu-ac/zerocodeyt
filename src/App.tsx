import { useCallback, useEffect, useRef, useState } from 'react';
import type { TouchEvent as ReactTouchEvent } from 'react';
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'framer-motion';
import { CHANNEL_NAME } from './config';
import { TAB_ORDER, TabId } from './types';
import { AmbientBackground } from './components/AmbientBackground';
import { Preloader } from './components/Preloader';
import { NotchTabBar } from './components/NotchTabBar';
import { ScrollChrome } from './components/ScrollChrome';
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
    const timer = window.setTimeout(() => setLoading(false), 500);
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
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [activeTab]
  );

  // Horizontal swipe between tabs — strictly skipped while interacting with carousel or floating skill pills
  const handleTouchStart = (e: ReactTouchEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (
      target?.closest('[data-carousel="true"]') ||
      target?.closest('.folder-float__item') ||
      target?.closest('input')
    ) {
      touchStartRef.current = null;
      return;
    }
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
      x: prefersReducedMotion ? 0 : dir * 34,
      filter: prefersReducedMotion ? 'none' : 'blur(6px)',
    }),
    center: {
      opacity: 1,
      x: 0,
      filter: 'blur(0px)',
      transitionEnd: { filter: 'none' },
      transition: {
        duration: prefersReducedMotion ? 0.14 : 0.32,
        ease: [0.16, 1, 0.3, 1] as const,
      },
    },
    exit: (dir: number) => ({
      opacity: 0,
      x: prefersReducedMotion ? 0 : dir * -28,
      filter: prefersReducedMotion ? 'none' : 'blur(5px)',
      transition: {
        duration: prefersReducedMotion ? 0.1 : 0.2,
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
        className="relative min-h-[100dvh] overflow-x-clip bg-[#eef0f7] text-[#4b5578]"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <Preloader visible={loading} />
        <AmbientBackground />
        <ScrollChrome />

        {/* Sticky frosted header with subtle lavender-to-mint glow and animated gradient brand */}
        <header className="header-frosted sticky top-0 z-30 w-full">
          <div className="mx-auto flex w-full max-w-5xl items-center justify-start px-5 py-3.5 sm:px-8 sm:py-4">
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className="neu-focus font-display text-[20px] font-extrabold tracking-[-0.025em] whitespace-nowrap shrink-0 cursor-pointer rounded-full px-1"
            >
              <span className="brand-gradient-animated">{CHANNEL_NAME}</span>
            </button>
          </div>
        </header>

        <main
          className="relative z-10 mx-auto w-full max-w-5xl px-5 sm:px-8 pt-1"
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
