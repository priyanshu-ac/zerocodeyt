import { useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight, Layers, Search, X } from 'lucide-react';
import { PROJECTS, PROJECTS_SECTION, ProjectCategory, ProjectItem } from '../../config';
import { HighlightWord } from '../HighlightWord';

type FilterOption = 'All' | ProjectCategory;

interface ProjectCardProps {
  project: ProjectItem;
  reduced: boolean;
}

/**
 * Natural-scrolling project card with per-card scroll-linked 3D tilt,
 * gentle scale, and smooth opacity. Zero scroll pinning, snapping, or hijacking.
 */
function ProjectCard({ project, reduced }: ProjectCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ['start end', 'end start'],
  });

  // Subtle compositor-only motion strictly driven by this card's viewport position
  const rotateX = useTransform(scrollYProgress, [0, 0.45, 1], reduced ? [0, 0, 0] : [5, 0, -4]);
  const scale = useTransform(scrollYProgress, [0, 0.35, 0.72, 1], reduced ? [1, 1, 1, 1] : [0.95, 1, 1, 0.97]);
  const opacity = useTransform(scrollYProgress, [0, 0.22, 0.85, 1], reduced ? [1, 1, 1, 1] : [0.5, 1, 1, 0.88]);

  const hasLink = Boolean(project.link && project.link.trim());
  const altText = project.imageAlt?.trim() || `${project.title} preview`;

  return (
    <motion.article
      ref={cardRef}
      style={{
        rotateX,
        scale,
        opacity,
        transformPerspective: 1000,
        transformOrigin: 'center center',
        willChange: 'transform, opacity',
      }}
      className="neu-raised group flex h-full flex-col overflow-hidden rounded-[24px] bg-[#eef0f7] p-4"
    >
      {/* Image zooms gently on hover/tap */}
      <div
        className={`relative aspect-[16/10] w-full overflow-hidden rounded-[16px] bg-gradient-to-br ${project.fallbackTone || 'from-[#8b7cff]/40 to-[#3ecfbf]/30'}`}
      >
        {project.image && !imgFailed ? (
          <img
            src={project.image}
            alt={altText}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06] group-active:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-white/85">
            <Layers className="h-7 w-7" aria-hidden="true" />
          </div>
        )}

        {project.category && (
          <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#eef0f7] px-2.5 py-1 text-[11px] font-bold text-[#15204b] shadow-sm">
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: project.category === 'Games' ? '#3ecfbf' : '#6c63f5' }}
              aria-hidden="true"
            />
            {project.category}
          </span>
        )}
      </div>

      {/* Content */}
      <div className="mt-3.5 flex flex-1 flex-col">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="type-card">{project.title}</h2>
          {project.format && (
            <span className="shrink-0 text-[11.5px] font-semibold text-[#7a83a4]">
              {project.format}
            </span>
          )}
        </div>

        {project.summary && (
          <p className="type-body mt-1.5 line-clamp-3 flex-1 text-[14px] leading-[1.55]">
            {project.summary}
          </p>
        )}

        {hasLink && (
          <div className="mt-4">
            <a
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
              className="neu-btn neu-focus group/cta inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-4 py-2 text-[13.5px] font-bold whitespace-nowrap"
            >
              <span>{project.ctaLabel || 'View project'}</span>
              <ArrowUpRight
                className="h-3.5 w-3.5 text-[#6c63f5] transition-transform duration-200 group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5"
                aria-hidden="true"
              />
            </a>
          </div>
        )}
      </div>
    </motion.article>
  );
}

export function ProjectsPage() {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const filters = PROJECTS_SECTION.filters;
  const [filter, setFilter] = useState<FilterOption>(filters[0] ?? 'All');
  const [query, setQuery] = useState('');

  const validProjects = useMemo(
    () => PROJECTS.filter((item) => Boolean(item && item.title && item.title.trim())),
    []
  );

  const visibleProjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    return validProjects.filter((item) => {
      const matchesCat = filter === 'All' || item.category === filter;
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        (item.summary ?? '').toLowerCase().includes(q) ||
        (item.format ?? '').toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [validProjects, filter, query]);

  if (validProjects.length === 0) {
    return (
      <section
        aria-label="Projects coming soon"
        className="flex min-h-[calc(100dvh-280px)] w-full flex-col items-center justify-center px-4 py-16 text-center"
      >
        <motion.h1
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : { type: 'spring', stiffness: 260, damping: 22 }
          }
          className="font-display font-extrabold tracking-[-0.03em] leading-[1.08]"
          style={{ fontSize: 'clamp(40px, 11vw, 68px)' }}
        >
          <span className="accent-text-animated inline-block">Coming soon</span>
        </motion.h1>

        <motion.p
          initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : { delay: 0.14, duration: 0.45, ease: [0.16, 1, 0.3, 1] }
          }
          className="mt-3 max-w-sm text-[15px] font-medium leading-[1.6] text-[#4b5578]"
        >
          New AI-made apps and games are on the way.
        </motion.p>
      </section>
    );
  }

  return (
    <div className="flex flex-col gap-6 pt-3 sm:pt-6">
      {/* Clean heading + natural search & category controls */}
      <div className="flex flex-col gap-3.5">
        <div>
          <h1 className="type-section">
            {PROJECTS_SECTION.title}{' '}
            {PROJECTS_SECTION.highlight && (
              <HighlightWord color="#8b7cff">{PROJECTS_SECTION.highlight}</HighlightWord>
            )}
          </h1>
          {PROJECTS_SECTION.subtitle && (
            <p className="type-body mt-1.5 max-w-lg text-[14.5px]">
              {PROJECTS_SECTION.subtitle}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="neu-inset-sm flex min-h-[44px] w-full sm:max-w-xs items-center gap-2 rounded-full px-4">
            <Search className="h-4 w-4 shrink-0 text-[#6c63f5]" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={PROJECTS_SECTION.searchPlaceholder}
              aria-label={PROJECTS_SECTION.searchPlaceholder}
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

          {filters.length > 1 && (
            <div
              role="group"
              aria-label="Filter by category"
              className="neu-inset-sm inline-flex w-fit items-center gap-1 rounded-full p-1"
            >
              {filters.map((option) => {
                const active = filter === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setFilter(option)}
                    className={`relative min-h-[36px] rounded-full px-4 text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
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
          )}
        </div>
      </div>

      {/* Natural scroll cards — zero pinning, zero snapping, zero overlap */}
      {visibleProjects.length === 0 ? (
        <div className="neu-raised flex flex-col items-center justify-center gap-3 rounded-[24px] py-14 px-6 text-center">
          <p className="type-card">{PROJECTS_SECTION.emptyTitle}</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setFilter(filters[0] ?? 'All');
            }}
            className="neu-btn min-h-[44px] rounded-full px-5 py-2.5 text-sm font-bold cursor-pointer"
          >
            {PROJECTS_SECTION.resetLabel}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:gap-6">
          {visibleProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              reduced={prefersReducedMotion}
            />
          ))}
        </div>
      )}
    </div>
  );
}
