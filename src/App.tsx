import { useCallback, useEffect, useRef, useState } from 'react';
import type { TouchEvent as ReactTouchEvent } from 'react';
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'framer-motion';
import { BRAND, SEO, SITE_URL } from './config';
import { TAB_ORDER, TabId } from './types';
import { AmbientBackground } from './components/AmbientBackground';
import { BrandLogo } from './components/BrandLogo';
import { Preloader } from './components/Preloader';
import { NotchTabBar } from './components/NotchTabBar';
import { ScrollChrome } from './components/ScrollChrome';
import { Signature } from './components/Signature';
import { HomePage } from './components/pages/HomePage';
import { ProjectsPage } from './components/pages/ProjectsPage';
import { AboutPage } from './components/pages/AboutPage';
import { ContactPage } from './components/pages/ContactPage';

const SWIPE_THRESHOLD_PX = 58;
const SWIPE_RATIO = 1.4;

const TAB_PATHS: Record<TabId, string> = {
  home: SEO.home.path || '/',
  projects: SEO.projects.path || '/projects',
  about: SEO.about.path || '/about',
  contact: SEO.contact.path || '/contact',
};

function pathToTab(pathname: string): TabId {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  if (normalized === TAB_PATHS.projects) return 'projects';
  if (normalized === TAB_PATHS.about) return 'about';
  if (normalized === TAB_PATHS.contact) return 'contact';
  return 'home';
}

function setMetaTag(selector: string, attr: 'content' | 'href', value: string) {
  let el = document.querySelector(selector);
  if (!el) return;
  el.setAttribute(attr, value);
}

function syncDocumentSeo(tab: TabId) {
  const seo = SEO[tab];
  const baseUrl = SITE_URL.replace(/\/+$/, '');
  const cleanPath = seo.path === '/' ? '' : seo.path.replace(/\/+$/, '');
  const canonicalUrl = `${baseUrl}${cleanPath || '/'}`;
  const ogImageUrl = seo.ogImage.startsWith('http')
    ? seo.ogImage
    : `${baseUrl}${seo.ogImage.startsWith('/') ? '' : '/'}${seo.ogImage}`;

  document.title = seo.title;
  setMetaTag('meta[name="description"]', 'content', seo.description);
  setMetaTag('meta[property="og:title"]', 'content', seo.title);
  setMetaTag('meta[property="og:description"]', 'content', seo.description);
  setMetaTag('meta[property="og:url"]', 'content', canonicalUrl);
  setMetaTag('meta[property="og:image"]', 'content', ogImageUrl);
  setMetaTag('meta[name="twitter:title"]', 'content', seo.title);
  setMetaTag('meta[name="twitter:description"]', 'content', seo.description);
  setMetaTag('meta[name="twitter:image"]', 'content', ogImageUrl);
  setMetaTag('link[rel="canonical"]', 'href', canonicalUrl);
}

export default function App() {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const [activeTab, setActiveTab] = useState<TabId>(() =>
    typeof window !== 'undefined' ? pathToTab(window.location.pathname) : 'home'
  );
  const [direction, setDirection] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  const [headerScrolled, setHeaderScrolled] = useState<boolean>(false);

  const touchStartRef = useRef<{ x: number; y: number; time: number } | null>(null);

  // Brief skeleton shimmer on initial load
  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 500);
    return () => window.clearTimeout(timer);
  }, []);

  // Soft frosted header gains subtle shadow only after scrolling
  useEffect(() => {
    const onScroll = () => setHeaderScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Keep SEO tags synced with the active tab
  useEffect(() => {
    syncDocumentSeo(activeTab);
  }, [activeTab]);

  // Listen to browser back/forward navigation
  useEffect(() => {
    const onPopState = () => {
      const next = pathToTab(window.location.pathname);
      setActiveTab((prev) => {
        const prevIdx = TAB_ORDER.indexOf(prev);
        const nextIdx = TAB_ORDER.indexOf(next);
        setDirection(nextIdx >= prevIdx ? 1 : -1);
        return next;
      });
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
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

      const targetPath = TAB_PATHS[next];
      if (typeof window !== 'undefined' && window.location.pathname !== targetPath) {
        window.history.pushState({ tab: next }, '', targetPath);
      }

      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [activeTab]
  );

  // Horizontal swipe between tabs — strictly skipped while interacting with carousel, skills, or inputs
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

        {/* Soft frosted sticky header blending with page; gains gentle shadow on scroll */}
        <header className={`header-frosted sticky top-0 z-30 w-full ${headerScrolled ? 'header-scrolled' : ''}`}>
          <div className="mx-auto flex w-full max-w-5xl items-center justify-start px-5 py-3 sm:px-8 sm:py-3.5">
            <button
              type="button"
              onClick={() => navigateTo('home')}
              aria-label={`${BRAND.name} Home`}
              className="neu-focus whitespace-nowrap shrink-0 cursor-pointer rounded-full px-0.5 py-0.5 transition-transform duration-150 active:scale-[0.97]"
            >
              <BrandLogo />
            </button>
          </div>
        </header>

        <main
          className="relative z-10 mx-auto w-full max-w-5xl px-5 sm:px-8 pt-1"
          style={{
            paddingBottom: 'calc(128px + env(safe-area-inset-bottom))',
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

          {/* One shared looping Signature at the bottom of ALL 4 tabs */}
          <Signature />
        </main>

        <NotchTabBar activeTab={activeTab} onSelect={navigateTo} />
      </div>
    </MotionConfig>
  );
}
