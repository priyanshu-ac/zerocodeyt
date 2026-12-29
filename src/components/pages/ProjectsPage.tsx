import { useState, useRef } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { ArrowUpRight, Layers } from 'lucide-react';
import { PROJECTS, ProjectCategory, ProjectItem } from '../../config';

type FilterOption = 'All' | ProjectCategory;
const FILTERS: FilterOption[] = ['All', 'Apps', 'Games'];

interface TiltProjectCardProps {
  project: ProjectItem;
  index: number;
}

function TiltProjectCard({ project, index }: TiltProjectCardProps) {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const cardRef = useRef<HTMLElement>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const px = useMotionValue(0);
  const py = useMotionValue(0);

  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [7, -7]), {
    stiffness: 320,
    damping: 26,
  });
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-7, 7]), {
    stiffness: 320,
    damping: 26,
  });
  const scaleSpring = useSpring(1, { stiffness: 360, damping: 24 });

  const updateTilt = (clientX: number, clientY: number) => {
    if (prefersReducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const nx = (clientX - rect.left) / rect.width - 0.5;
    const ny = (clientY - rect.top) / rect.height - 0.5;
    px.set(Math.max(-0.5, Math.min(0.5, nx)));
    py.set(Math.max(-0.5, Math.min(0.5, ny)));
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLElement>) => {
    if (e.pointerType === 'mouse' || e.buttons > 0) {
      updateTilt(e.clientX, e.clientY);
    }
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLElement>) => {
    updateTilt(e.clientX, e.clientY);
    if (!prefersReducedMotion) scaleSpring.set(0.975);
  };

  const resetTilt = () => {
    px.set(0);
    py.set(0);
    scaleSpring.set(1);
  };

  return (
    <motion.article
      ref={cardRef}
      layout
      initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        delay: prefersReducedMotion ? 0 : index * 0.08,
        duration: 0.5,
        ease: [0.16, 1, 0.3, 1],
      }}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerUp={resetTilt}
      onPointerCancel={resetTilt}
      onPointerLeave={resetTilt}
      style={
        prefersReducedMotion
          ? undefined
          : {
              rotateX,
              rotateY,
              scale: scaleSpring,
              transformPerspective: 900,
              willChange: 'transform',
            }
      }
      className="glass-surface group flex h-full flex-col overflow-hidden rounded-[26px] p-4 transition-colors hover:border-white/25"
    >
      {/* Visual thumbnail */}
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
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-white/70">
            <Layers className="h-8 w-8" aria-hidden="true" />
            <span className="font-display text-sm font-medium">{project.title}</span>
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b0820]/60 via-transparent to-transparent" />
      </div>

      {/* Text content with unboxed metadata */}
      <div className="mt-4 flex flex-1 flex-col">
        <p className="text-xs font-medium text-[#b49cff]">
          {project.category}
          <span className="mx-1.5 text-white/30" aria-hidden="true">·</span>
          <span className="text-white/60">{project.format}</span>
        </p>

        <h2 className="mt-1.5 font-display text-xl font-semibold tracking-[-0.015em] text-white">
          {project.title}
        </h2>

        <p className="mt-2 flex-1 text-sm leading-[1.62] text-[#b4afd1]">
          {project.summary}
        </p>

        <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3.5">
          <a
            href={project.link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-white transition-colors hover:text-[#b49cff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b49cff]/70 rounded-lg"
          >
            {project.ctaLabel}
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </motion.article>
  );
}

export function ProjectsPage() {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const [filter, setFilter] = useState<FilterOption>('All');

  const visibleProjects =
    filter === 'All' ? PROJECTS : PROJECTS.filter((item) => item.category === filter);

  return (
    <div className="flex flex-col gap-8 sm:gap-10 pt-3 sm:pt-6">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs sm:text-sm font-medium text-[#b49cff]">Builds & experiments</p>
          <h1
            className="mt-1 font-display font-bold tracking-[-0.025em] text-white"
            style={{ fontSize: 'clamp(2rem, 6vw, 3.2rem)', textWrap: 'balance' }}
          >
            Projects
          </h1>
          <p className="mt-2 max-w-xl text-sm sm:text-[15px] leading-[1.62] text-[#b4afd1]">
            Sample showcase entries ready to swap in <code className="rounded bg-white/10 px-1.5 py-0.5 text-[12px] text-[#e1d8ff]">config.ts</code>. Tap or tilt any card to inspect.
          </p>
        </div>

        {/* Interactive segmented filter control */}
        <div
          role="group"
          aria-label="Filter projects"
          className="glass-surface inline-flex w-fit items-center gap-1 rounded-2xl p-1"
        >
          {FILTERS.map((option) => {
            const active = filter === option;
            return (
              <button
                key={option}
                type="button"
                onClick={() => setFilter(option)}
                className={`relative min-h-[40px] rounded-xl px-4 py-1.5 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b49cff]/70 ${
                  active ? 'text-white' : 'text-[#aba5c9] hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="projects-filter-pill"
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 420, damping: 32 }
                    }
                    className="accent-gradient absolute inset-0 rounded-xl shadow-[0_6px_18px_-6px_rgba(124,92,255,0.7)]"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{option}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Optional drop-in slot for FolderFloat component when pasted by the user */}
      {/* FolderFloat (trigger="click") can be mounted here once pasted. */}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:gap-6">
        {visibleProjects.map((project, index) => (
          <TiltProjectCard key={project.id} project={project} index={index} />
        ))}
      </div>
    </div>
  );
}
