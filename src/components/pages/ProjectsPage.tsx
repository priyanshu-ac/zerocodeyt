import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import type { MotionValue } from 'framer-motion';
import { ArrowUpRight, LayoutGrid, Layers, Search, X } from 'lucide-react';
import { PROJECTS, ProjectCategory, ProjectItem } from '../../config';
import { HighlightWord } from '../HighlightWord';

type FilterOption = 'All' | ProjectCategory;
type ViewMode = 'deck' | 'grid';

const FILTERS: FilterOption[] = ['All', 'Apps', 'Games'];

interface FlipCardProps {
  project: ProjectItem;
  index: number;
  total: number;
  progress: MotionValue<number>;
  reduced: boolean;
}

function FlipDeckCard({ project, index, total, progress, reduced }: FlipCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const delta = useTransform(progress, (p) => index - p * Math.max(1, total - 1));

  // Strictly opaque 3D flip: current card tilts back & slides completely UP & out;
  // cards behind stack strictly below showing ONLY a plain thin raised #eef0f7 edge.
  const y = useTransform(delta, (d) => {
    if (d < 0) return `${d * 135}%`;
    return `${Math.min(d * 10, 20)}px`;
  });

  const scale = useTransform(delta, (d) => {
    if (reduced) return 1;
    if (d < 0) return Math.max(0.88, 1 + d * 0.1);
    return Math.max(0.88, 1 - d * 0.044);
  });

  const rotateX = useTransform(delta, (d) => {
    if (reduced) return 0;
    if (d < 0) return Math.max(-54, d * 54);
    return 0;
  });

  // Never crossfade — cards stay 100% opaque so text/buttons NEVER bleed through
  const visibility = useTransform(delta, (d) => (d <= -0.98 ? 'hidden' : 'visible'));
  const pointerEvents = useTransform(delta, (d) => (d > -0.25 && d < 0.25 ? 'auto' : 'none'));
  // Inner content stays hidden ONLY when deeply tucked behind multiple cards (prevents edge peek)
  const contentVisibility = useTransform(delta, (d) => (d > 1.05 ? 'hidden' : 'visible'));

  return (
    <motion.article
      style={{
        y,
        scale,
        rotateX,
        visibility,
        pointerEvents,
        zIndex: total - index,
        opacity: 1,
        transformPerspective: 1100,
        transformOrigin: '50% 85%',
        willChange: 'transform',
      }}
      className="neu-raised-lg absolute inset-0 flex flex-col overflow-hidden rounded-[26px] border border-white/70 bg-[#eef0f7] p-4 pb-5"
    >
      <motion.div
        style={{ visibility: contentVisibility }}
        className="flex h-full flex-col justify-between gap-3"
      >
        {/* Image with gentle zoom */}
        <div
          className={`relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-[18px] bg-gradient-to-br ${project.fallbackTone}`}
        >
          {!imgFailed ? (
            <img
              src={project.image}
              alt={project.title}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover transition-transform duration-700 ease-out hover:scale-[1.045]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-white/85">
              <Layers className="h-7 w-7" aria-hidden="true" />
            </div>
          )}

          <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#eef0f7] px-2.5 py-1 text-[11px] font-bold text-[#15204b] shadow-sm">
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: project.category === 'Games' ? '#3ecfbf' : '#6c63f5' }}
              aria-hidden="true"
            />
            {project.category}
          </span>
        </div>

        {/* Concise card text (2-line description max) */}
        <div className="flex min-h-0 flex-1 flex-col justify-between gap-2.5">
          <div>
            <h3 className="type-card truncate">{project.title}</h3>
            <p className="type-body mt-1 line-clamp-2 text-[14px] leading-[1.52]">
              {project.summary}
            </p>
          </div>

          <div className="flex items-center justify-between">
            <a
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
              className="neu-btn-accent neu-focus group inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-bold whitespace-nowrap"
            >
              {project.ctaLabel}
              <ArrowUpRight
                className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </a>
          </div>
        </div>
      </motion.div>
    </motion.article>
  );
}

function GridProjectCard({ project, index }: { project: ProjectItem; index: number }) {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <motion.article
      initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ delay: index * 0.06, duration: 0.44, ease: [0.16, 1, 0.3, 1] }}
      className="neu-raised group flex h-full flex-col overflow-hidden rounded-[24px] p-4"
    >
      <div
        className={`relative aspect-[16/10] w-full overflow-hidden rounded-[16px] bg-gradient-to-br ${project.fallbackTone}`}
      >
        {!imgFailed ? (
          <img
            src={project.image}
            alt={project.title}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-white/80">
            <Layers className="h-7 w-7" aria-hidden="true" />
          </div>
        )}
        <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#eef0f7] px-2.5 py-1 text-[11px] font-bold text-[#15204b] shadow-sm">
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: project.category === 'Games' ? '#3ecfbf' : '#6c63f5' }}
            aria-hidden="true"
          />
          {project.category}
        </span>
      </div>

      <div className="mt-3.5 flex flex-1 flex-col">
        <h2 className="type-card">{project.title}</h2>
        <p className="type-body mt-1.5 line-clamp-2 flex-1">{project.summary}</p>
        <div className="mt-4">
          <a
            href={project.link}
            target="_blank"
            rel="noopener noreferrer"
            className="neu-btn neu-focus group inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-bold"
          >
            {project.ctaLabel}
            <ArrowUpRight
              className="h-3.5 w-3.5 text-[#6c63f5] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </a>
        </div>
      </div>
    </motion.article>
  );
}

function ScrollFlipDeck({ projects }: { projects: ProjectItem[] }) {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  const count = projects.length;
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    if (count <= 1) {
      setActiveIdx(0);
      return;
    }
    const idx = Math.min(count - 1, Math.max(0, Math.round(latest * (count - 1))));
    setActiveIdx(idx);
  });

  useEffect(() => {
    setActiveIdx(0);
  }, [count]);

  const scrollToCard = (targetIdx: number) => {
    const el = trackRef.current;
    if (!el || count <= 1) return;
    const clamped = Math.max(0, Math.min(count - 1, targetIdx));
    const rect = el.getBoundingClientRect();
    const trackTop = window.scrollY + rect.top;
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    const dest = trackTop + (clamped / (count - 1)) * scrollable;
    window.scrollTo({
      top: dest,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  const current = projects[activeIdx] ?? projects[0];
  const trackHeightVh = count > 1 ? 100 + (count - 1) * 74 : 100;

  return (
    <div ref={trackRef} style={{ height: `${trackHeightVh}vh` }} className="relative w-full">
      {/* Fits heading + active label + <=60vh opaque 3D card + dots + bottom notch bar cleanly inside ONE phone screen */}
      <div className="sticky top-0 flex min-h-[100dvh] flex-col items-center justify-center pt-3 pb-[118px]">
        <div className="flex w-full max-w-[400px] flex-col items-center gap-3.5">
          {/* Sticky heading + fading active project name */}
          <div className="text-center">
            <h2 className="type-section">
              Built with <HighlightWord color="#8b7cff">AI</HighlightWord>
            </h2>
            <div className="mt-1.5 min-h-[24px] flex items-center justify-center">
              <AnimatePresence mode="wait">
                <motion.p
                  key={current.id}
                  initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: prefersReducedMotion ? 0 : -4 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="truncate text-[14px] font-bold text-[#6c63f5]"
                >
                  {current.title}
                </motion.p>
              </AnimatePresence>
            </div>
          </div>

          {/* 100% opaque 3D flip card stage — max height strictly <= 60vh */}
          <div
            className="relative w-full h-[min(54vh,396px)] max-h-[60vh] mt-1 mb-4"
            style={{ perspective: 1100 }}
          >
            {projects.map((project, index) => (
              <FlipDeckCard
                key={project.id}
                project={project}
                index={index}
                total={count}
                progress={scrollYProgress}
                reduced={prefersReducedMotion}
              />
            ))}
          </div>

          {/* Dots only (centered well away from bottom-right scroll-to-top button) */}
          {count > 1 && (
            <div
              className="mx-auto mt-1 flex w-fit items-center justify-center gap-2 px-12"
              role="tablist"
              aria-label="Project cards"
            >
              {projects.map((p, idx) => {
                const active = idx === activeIdx;
                return (
                  <button
                    key={p.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`Show ${p.title}`}
                    onClick={() => scrollToCard(idx)}
                    className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                      active ? 'accent-gradient w-7' : 'neu-inset-sm w-2.5'
                    }`}
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function ProjectsPage() {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const [filter, setFilter] = useState<FilterOption>('All');
  const [query, setQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('deck');

  const visibleProjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PROJECTS.filter((item) => {
      const matchesCat = filter === 'All' || item.category === filter;
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.format.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [filter, query]);

  if (PROJECTS.length === 0) return null;

  return (
    <div className="flex flex-col gap-5 pt-3 sm:pt-6">
      {/* Compact top toolbar */}
      <div className="flex flex-col gap-3.5">
        <div className="flex items-center justify-between gap-3">
          <h1 className="type-section">Projects</h1>

          <div
            role="group"
            aria-label="View mode"
            className="neu-inset-sm inline-flex items-center gap-1 rounded-full p-1"
          >
            <button
              type="button"
              onClick={() => setViewMode('deck')}
              className={`relative inline-flex min-h-[34px] items-center gap-1.5 rounded-full px-3 text-xs font-bold cursor-pointer transition-colors ${
                viewMode === 'deck' ? 'text-white' : 'text-[#4b5578]'
              }`}
            >
              {viewMode === 'deck' && (
                <motion.span
                  layoutId="proj-view-pill"
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : { type: 'spring', stiffness: 420, damping: 30 }
                  }
                  className="accent-gradient absolute inset-0 rounded-full"
                />
              )}
              <Layers className="relative z-10 h-3.5 w-3.5" aria-hidden="true" />
              <span className="relative z-10">Deck</span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`relative inline-flex min-h-[34px] items-center gap-1.5 rounded-full px-3 text-xs font-bold cursor-pointer transition-colors ${
                viewMode === 'grid' ? 'text-white' : 'text-[#4b5578]'
              }`}
            >
              {viewMode === 'grid' && (
                <motion.span
                  layoutId="proj-view-pill"
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : { type: 'spring', stiffness: 420, damping: 30 }
                  }
                  className="accent-gradient absolute inset-0 rounded-full"
                />
              )}
              <LayoutGrid className="relative z-10 h-3.5 w-3.5" aria-hidden="true" />
              <span className="relative z-10">Grid</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="neu-inset-sm flex min-h-[44px] w-full sm:max-w-xs items-center gap-2 rounded-full px-4">
            <Search className="h-4 w-4 shrink-0 text-[#6c63f5]" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search projects..."
              aria-label="Search projects"
              className="w-full bg-transparent text-[14px] font-medium text-[#15204b] placeholder:text-[#7a83a4] outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[#4b5578] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div
            role="group"
            aria-label="Filter by category"
            className="neu-inset-sm inline-flex w-fit items-center gap-1 rounded-full p-1"
          >
            {FILTERS.map((option) => {
              const active = filter === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => setFilter(option)}
                  className={`relative min-h-[34px] rounded-full px-3.5 text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                    active ? 'text-white' : 'text-[#4b5578]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="proj-cat-pill"
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 420, damping: 30 }
                      }
                      className="accent-gradient absolute inset-0 rounded-full"
                    />
                  )}
                  <span className="relative z-10">{option}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Results */}
      {visibleProjects.length === 0 ? (
        <div className="neu-raised flex flex-col items-center justify-center gap-3 rounded-[24px] py-14 px-6 text-center">
          <p className="type-card">No matching projects</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setFilter('All');
            }}
            className="neu-btn rounded-full px-5 py-2.5 text-sm font-bold cursor-pointer"
          >
            Reset
          </button>
        </div>
      ) : viewMode === 'deck' ? (
        <ScrollFlipDeck projects={visibleProjects} />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:gap-6">
          {visibleProjects.map((project, index) => (
            <GridProjectCard key={project.id} project={project} index={index} />
          ))}
        </div>
      )}
    </div>
  );
}
