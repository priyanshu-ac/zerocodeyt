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
import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  LayoutGrid,
  Layers,
  Search,
  X,
} from 'lucide-react';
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

  // Current card tilts back and lifts away while the next rises forward with crossfade & scale
  const y = useTransform(delta, (d) => {
    if (reduced) return 0;
    if (d < 0) return Math.max(-220, d * 155);
    return Math.min(d * 26, 78);
  });

  const scale = useTransform(delta, (d) => {
    if (reduced) return 1;
    if (d < 0) return Math.max(0.84, 1 + d * 0.14);
    return Math.max(0.82, 1 - d * 0.058);
  });

  const rotateX = useTransform(delta, (d) => {
    if (reduced) return 0;
    if (d < 0) return Math.max(-34, d * 28);
    return Math.min(10, d * 3.8);
  });

  const opacity = useTransform(delta, (d) => {
    if (d < 0) return Math.max(0, 1 + d * 1.18);
    if (d <= 1.2) return 1;
    return Math.max(0, 1 - (d - 1.2) * 0.52);
  });

  const pointerEvents = useTransform(delta, (d) => (d > -0.35 && d < 0.35 ? 'auto' : 'none'));

  return (
    <motion.article
      style={{
        y,
        scale,
        rotateX,
        opacity,
        pointerEvents,
        zIndex: total - index,
        transformPerspective: 1200,
        transformOrigin: '50% 75%',
        willChange: 'transform, opacity',
      }}
      className="neu-raised-lg absolute inset-0 flex flex-col overflow-hidden rounded-[28px] p-4 sm:p-5"
    >
      {/* Image + Small label chip */}
      <div
        className={`relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-[20px] bg-gradient-to-br ${project.fallbackTone}`}
      >
        {!imgFailed ? (
          <img
            src={project.image}
            alt={project.title}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-white/85">
            <Layers className="h-8 w-8" aria-hidden="true" />
            <span className="font-display text-sm font-semibold">{project.title}</span>
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#15204b]/55 via-transparent to-transparent" />

        {/* Small label chip */}
        <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-[#eef0f7]/92 px-3 py-1 text-[11px] font-bold text-[#15204b] shadow-sm backdrop-blur-sm">
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: project.category === 'Games' ? '#3ecfbf' : '#6c63f5' }}
            aria-hidden="true"
          />
          {project.category} · {project.format}
        </span>

        <span className="absolute bottom-3 right-3 rounded-full bg-white/88 px-2.5 py-0.5 text-[11px] font-bold text-[#15204b] tabular-nums shadow-sm">
          0{index + 1} / 0{total}
        </span>
      </div>

      {/* Card body */}
      <div className="mt-4 flex flex-1 flex-col justify-between">
        <div>
          <h3 className="font-display text-xl sm:text-2xl font-extrabold tracking-[-0.02em] text-[#15204b]">
            {project.title}
          </h3>
          <p className="mt-1.5 text-sm leading-[1.62] text-[#4b5578] line-clamp-3">
            {project.summary}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between pt-1">
          <a
            href={project.link}
            target="_blank"
            rel="noopener noreferrer"
            className="neu-btn-accent neu-focus inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-5 py-2 text-xs sm:text-sm font-bold whitespace-nowrap"
          >
            {project.ctaLabel}
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </motion.article>
  );
}

function GridProjectCard({ project, index }: { project: ProjectItem; index: number }) {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <motion.article
      initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ delay: index * 0.06, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="neu-raised flex h-full flex-col overflow-hidden rounded-[26px] p-4"
    >
      <div
        className={`relative aspect-[4/3] w-full overflow-hidden rounded-[18px] bg-gradient-to-br ${project.fallbackTone}`}
      >
        {!imgFailed ? (
          <img
            src={project.image}
            alt={project.title}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-white/80">
            <Layers className="h-8 w-8" aria-hidden="true" />
          </div>
        )}
        <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-[#eef0f7]/92 px-3 py-1 text-[11px] font-bold text-[#15204b] shadow-sm">
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: project.category === 'Games' ? '#3ecfbf' : '#6c63f5' }}
            aria-hidden="true"
          />
          {project.category} · {project.format}
        </span>
      </div>

      <div className="mt-4 flex flex-1 flex-col">
        <h2 className="font-display text-xl font-extrabold text-[#15204b]">{project.title}</h2>
        <p className="mt-2 flex-1 text-sm leading-[1.62] text-[#4b5578]">{project.summary}</p>
        <div className="mt-4">
          <a
            href={project.link}
            target="_blank"
            rel="noopener noreferrer"
            className="neu-btn neu-focus inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-5 py-2 text-xs font-bold"
          >
            {project.ctaLabel}
            <ArrowUpRight className="h-4 w-4 text-[#6c63f5]" aria-hidden="true" />
          </a>
        </div>
      </div>
    </motion.article>
  );
}

interface ScrollFlipDeckProps {
  projects: ProjectItem[];
}

function ScrollFlipDeck({ projects }: ScrollFlipDeckProps) {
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
  // Scroll track gives ~78vh per card transition
  const trackHeightVh = count > 1 ? 100 + (count - 1) * 78 : 100;

  return (
    <div
      ref={trackRef}
      style={{ height: `${trackHeightVh}vh` }}
      className="relative w-full"
    >
      <div className="sticky top-0 flex min-h-[100dvh] flex-col items-center justify-center pt-6 pb-[118px]">
        <div className="w-full max-w-[460px] flex flex-col items-center gap-4">
          {/* Pinned heading with italic serif + highlighter underline */}
          <div className="text-center">
            <p className="text-xs font-semibold text-[#6c63f5]">Scroll to flip cards</p>
            <h2
              className="mt-0.5 font-display font-extrabold tracking-[-0.03em] text-[#15204b]"
              style={{ fontSize: 'clamp(1.65rem, 5vw, 2.3rem)', textWrap: 'balance' }}
            >
              Featured <HighlightWord color="#8b7cff">builds</HighlightWord>
            </h2>
          </div>

          {/* Fading current project name above the 3D deck */}
          <div className="neu-inset-sm flex min-h-[40px] w-full max-w-[340px] items-center justify-center rounded-full px-4">
            <AnimatePresence mode="wait">
              <motion.p
                key={current.id}
                initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: prefersReducedMotion ? 0 : -6 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="truncate font-display text-sm font-bold text-[#15204b]"
              >
                {current.title}
              </motion.p>
            </AnimatePresence>
          </div>

          {/* 3D Stacked Card Stage */}
          <div
            className="relative w-full h-[430px] sm:h-[470px] mt-1"
            style={{ perspective: 1200 }}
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

          {/* Neumorphic step controls + dots */}
          {count > 1 && (
            <div className="mt-3 flex items-center gap-4">
              <button
                type="button"
                aria-label="Previous project card"
                disabled={activeIdx === 0}
                onClick={() => scrollToCard(activeIdx - 1)}
                className="neu-btn neu-focus flex h-10 w-10 items-center justify-center rounded-full cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronUp className="h-4 w-4 text-[#15204b]" aria-hidden="true" />
              </button>

              <div className="flex items-center gap-2" role="tablist" aria-label="Card indicator">
                {projects.map((p, idx) => {
                  const active = idx === activeIdx;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-label={`Jump to ${p.title}`}
                      onClick={() => scrollToCard(idx)}
                      className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                        active
                          ? 'accent-gradient w-7 shadow-sm'
                          : 'neu-inset-sm w-2.5'
                      }`}
                    />
                  );
                })}
              </div>

              <button
                type="button"
                aria-label="Next project card"
                disabled={activeIdx === count - 1}
                onClick={() => scrollToCard(activeIdx + 1)}
                className="neu-btn neu-focus flex h-10 w-10 items-center justify-center rounded-full cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronDown className="h-4 w-4 text-[#15204b]" aria-hidden="true" />
              </button>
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

  return (
    <div className="flex flex-col gap-6 pt-4 sm:pt-6">
      {/* Header + Controls */}
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs sm:text-sm font-semibold text-[#6c63f5]">Builds &amp; experiments</p>
            <h1
              className="mt-1 font-display font-extrabold tracking-[-0.03em] text-[#15204b]"
              style={{ fontSize: 'clamp(2rem, 6vw, 3.2rem)', textWrap: 'balance' }}
            >
              Projects
            </h1>
          </div>

          {/* Neumorphic Deck / Grid toggle */}
          <div
            role="group"
            aria-label="Project view mode"
            className="neu-inset-sm inline-flex w-fit items-center gap-1 rounded-full p-1"
          >
            <button
              type="button"
              onClick={() => setViewMode('deck')}
              className={`relative inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 text-xs font-bold cursor-pointer transition-colors ${
                viewMode === 'deck' ? 'text-white' : 'text-[#4b5578] hover:text-[#15204b]'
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
              <span className="relative z-10">Flip Deck</span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`relative inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 text-xs font-bold cursor-pointer transition-colors ${
                viewMode === 'grid' ? 'text-white' : 'text-[#4b5578] hover:text-[#15204b]'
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

        {/* Neumorphic Search Bar + Filter Pills */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="neu-inset-sm flex min-h-[48px] w-full sm:max-w-sm items-center gap-2.5 rounded-full px-4">
            <Search className="h-4 w-4 shrink-0 text-[#6c63f5]" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search apps or games..."
              aria-label="Search projects"
              className="w-full bg-transparent text-sm font-medium text-[#15204b] placeholder:text-[#7a83a4] outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#4b5578] hover:text-[#15204b] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div
            role="group"
            aria-label="Filter projects by category"
            className="neu-inset-sm inline-flex w-fit items-center gap-1 rounded-full p-1"
          >
            {FILTERS.map((option) => {
              const active = filter === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => setFilter(option)}
                  className={`relative min-h-[38px] rounded-full px-4 text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer transition-colors ${
                    active ? 'text-white' : 'text-[#4b5578] hover:text-[#15204b]'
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
        <div className="neu-raised flex flex-col items-center justify-center gap-3 rounded-[28px] py-16 px-6 text-center">
          <p className="font-display text-lg font-bold text-[#15204b]">No matching builds</p>
          <p className="text-sm text-[#4b5578]">Try clearing your search or switching back to All.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setFilter('All');
            }}
            className="neu-btn mt-1 rounded-full px-5 py-2.5 text-sm font-semibold cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : viewMode === 'deck' ? (
        <ScrollFlipDeck projects={visibleProjects} />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:gap-6 pt-2">
          {visibleProjects.map((project, index) => (
            <GridProjectCard key={project.id} project={project} index={index} />
          ))}
        </div>
      )}
    </div>
  );
}
