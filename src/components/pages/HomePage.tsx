import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Layers, Play } from 'lucide-react';
import { PROJECTS, ProjectItem, YOUTUBE_LINK } from '../../config';
import { TabId } from '../../types';
import { HighlightWord } from '../HighlightWord';

interface HomePageProps {
  onNavigate: (tab: TabId) => void;
}

interface Ripple {
  id: number;
  x: number;
  y: number;
  size: number;
}

const GAP = 14;
const AUTO_INTERVAL_MS = 3400;

function CarouselCard({
  project,
  onOpen,
}: {
  project: ProjectItem;
  onOpen: () => void;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <button
      type="button"
      onClick={onOpen}
      className="neu-raised group flex h-full w-full flex-col overflow-hidden rounded-[22px] p-3 text-left cursor-pointer neu-focus transition-transform duration-200 active:scale-[0.98]"
    >
      <div
        className={`relative aspect-[16/10] w-full overflow-hidden rounded-[15px] bg-gradient-to-br ${project.fallbackTone}`}
      >
        {!imgFailed ? (
          <img
            src={project.image}
            alt={project.title}
            draggable={false}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-white/85">
            <Layers className="h-7 w-7" aria-hidden="true" />
          </div>
        )}
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 px-0.5">
        <div className="min-w-0">
          <p className="text-[11px] font-bold text-[#6c63f5]">{project.category}</p>
          <h3 className="type-card truncate text-[17px] leading-[1.28]">{project.title}</h3>
        </div>
        <span className="neu-inset-sm flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#15204b] transition-transform duration-200 group-hover:translate-x-0.5">
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      </div>
    </button>
  );
}

function AutoProjectCarousel({
  projects,
  onNavigate,
}: {
  projects: ProjectItem[];
  onNavigate: (tab: TabId) => void;
}) {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const count = projects.length;
  // Triple list enables seamless infinite loop left & right without visible jump
  const slides = count > 1 ? [...projects, ...projects, ...projects] : projects;

  const viewportRef = useRef<HTMLDivElement>(null);
  const [cardWidth, setCardWidth] = useState(248);
  const [trackIndex, setTrackIndex] = useState(count > 1 ? count : 0);
  const [animateSlide, setAnimateSlide] = useState(true);
  const [paused, setPaused] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);

  const pointerStartRef = useRef<{ x: number; y: number; active: boolean; moved: boolean } | null>(
    null
  );
  const resumeTimerRef = useRef<number | null>(null);

  const measure = useCallback(() => {
    const el = viewportRef.current;
    if (!el) return;
    const vw = el.getBoundingClientRect().width;
    // ~70% width on phones so the next card clearly peeks; crisp capped width on desktop
    const nextW = vw < 640 ? Math.round(vw * 0.71) : Math.min(310, Math.round(vw * 0.34));
    setCardWidth(Math.max(210, nextW));
  }, []);

  useLayoutEffect(() => {
    measure();
    const el = viewportRef.current;
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);

  // Pause briefly while interacting, then resume cleanly
  const scheduleResume = useCallback(() => {
    if (resumeTimerRef.current !== null) window.clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = window.setTimeout(() => setPaused(false), 1800);
  }, []);

  useEffect(() => {
    return () => {
      if (resumeTimerRef.current !== null) window.clearTimeout(resumeTimerRef.current);
    };
  }, []);

  // Gentle auto-advance
  useEffect(() => {
    if (prefersReducedMotion || paused || count <= 1) return;
    const id = window.setInterval(() => {
      setAnimateSlide(true);
      setTrackIndex((prev) => prev + 1);
    }, AUTO_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [prefersReducedMotion, paused, count]);

  // Normalize seamlessly back into the middle copy once transition finishes
  useEffect(() => {
    if (count <= 1) return;
    if (trackIndex >= count * 2 || trackIndex < count) {
      const t = window.setTimeout(() => {
        setAnimateSlide(false);
        setTrackIndex((prev) => count + (((prev % count) + count) % count));
      }, 460);
      return () => window.clearTimeout(t);
    }
  }, [trackIndex, count]);

  const activeDot = count > 0 ? ((trackIndex % count) + count) % count : 0;
  const stride = cardWidth + GAP;
  const offsetX = -trackIndex * stride + dragOffset;

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (count <= 1) return;
    if (resumeTimerRef.current !== null) window.clearTimeout(resumeTimerRef.current);
    setPaused(true);
    setAnimateSlide(false);
    pointerStartRef.current = { x: e.clientX, y: e.clientY, active: true, moved: false };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const start = pointerStartRef.current;
    if (!start?.active) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (!start.moved && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) {
      start.moved = true;
    }
    if (start.moved) {
      setDragOffset(dx);
    }
  };

  const finishDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    const start = pointerStartRef.current;
    pointerStartRef.current = null;
    if (!start?.active) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {}
    const dx = dragOffset;
    setDragOffset(0);
    setAnimateSlide(true);
    if (dx < -42) {
      setTrackIndex((prev) => prev + 1);
    } else if (dx > 42) {
      setTrackIndex((prev) => prev - 1);
    }
    scheduleResume();
  };

  const jumpToDot = (idx: number) => {
    setPaused(true);
    setAnimateSlide(true);
    setTrackIndex(count > 1 ? count + idx : idx);
    scheduleResume();
  };

  if (count === 0) return null;

  return (
    <div
      data-carousel="true"
      className="flex flex-col gap-4 select-none"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Negative horizontal margin lets next card peek smoothly to the edge of the screen */}
      <div
        ref={viewportRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        className="-mx-5 px-5 sm:mx-0 sm:px-0 overflow-hidden py-3 touch-pan-y cursor-grab active:cursor-grabbing"
      >
        <div
          className="flex"
          style={{
            gap: `${GAP}px`,
            transform: `translate3d(${offsetX}px, 0, 0)`,
            transition:
              animateSlide && !prefersReducedMotion
                ? 'transform 440ms cubic-bezier(0.22, 1, 0.36, 1)'
                : 'none',
            willChange: 'transform',
          }}
        >
          {slides.map((project, idx) => (
            <div
              key={`${project.id}-${idx}`}
              style={{ width: `${cardWidth}px` }}
              className="shrink-0"
            >
              <CarouselCard
                project={project}
                onOpen={() => {
                  if (Math.abs(dragOffset) < 6) onNavigate('projects');
                }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Carousel dots */}
      {count > 1 && (
        <div className="flex items-center justify-center gap-2" role="tablist" aria-label="Project slides">
          {projects.map((p, idx) => {
            const active = idx === activeDot;
            return (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Slide ${idx + 1}: ${p.title}`}
                onClick={() => jumpToDot(idx)}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  active ? 'accent-gradient w-6' : 'neu-inset-sm w-2'
                }`}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

export function HomePage({ onNavigate }: HomePageProps) {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const heroRef = useRef<HTMLDivElement>(null);
  const [ripples, setRipples] = useState<Ripple[]>([]);

  // Subtle calm parallax on hero
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroY = useTransform(scrollYProgress, [0, 1], prefersReducedMotion ? [0, 0] : [0, 28]);

  const spawnRipple = (e: ReactPointerEvent<HTMLAnchorElement>) => {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 1.45;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = Date.now() + Math.random();
    setRipples((prev) => [...prev.slice(-2), { id, x, y, size }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 560);
  };

  const wordAnim = (delay: number) => ({
    initial: { opacity: 0, y: prefersReducedMotion ? 0 : 18 },
    animate: { opacity: 1, y: 0 },
    transition: {
      delay: prefersReducedMotion ? 0 : delay,
      type: 'spring' as const,
      stiffness: 320,
      damping: 26,
    },
  });

  const leadWords = ['Apps', 'and', 'games,', 'built'];

  return (
    <div className="flex flex-col gap-10 sm:gap-12 pt-5 sm:pt-10">
      {/* Minimal, calm Hero */}
      <motion.section
        ref={heroRef}
        style={{ y: heroY, willChange: 'transform' }}
        className="flex flex-col items-start max-w-2xl"
      >
        <h1 className="type-hero sm:text-[50px] sm:leading-[1.06]" style={{ textWrap: 'balance' }}>
          <span className="inline-flex flex-wrap gap-x-[0.26em] gap-y-0.5">
            {leadWords.map((word, idx) => (
              <motion.span key={word} {...wordAnim(0.06 + idx * 0.07)} className="inline-block">
                {word}
              </motion.span>
            ))}
            <motion.span {...wordAnim(0.36)} className="inline-block">
              <HighlightWord color="#8b7cff">without code</HighlightWord>
              <span className="text-[#15204b]">.</span>
            </motion.span>
          </span>
        </h1>

        <motion.p
          initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.48, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="type-body mt-4 max-w-md"
        >
          I build with AI and show every step on YouTube.
        </motion.p>

        {/* Single primary CTA + small text link */}
        <motion.div
          initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.58, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="mt-7 flex flex-wrap items-center gap-5"
        >
          <a
            href={YOUTUBE_LINK}
            target="_blank"
            rel="noopener noreferrer"
            onPointerDown={spawnRipple}
            className="neu-btn-accent neu-focus group relative inline-flex min-h-[50px] items-center justify-center gap-2.5 overflow-hidden rounded-full px-7 py-3 text-[15px] font-bold whitespace-nowrap"
          >
            {ripples.map((r) => (
              <motion.span
                key={r.id}
                aria-hidden="true"
                initial={{ scale: 0, opacity: 0.35 }}
                animate={{ scale: 1, opacity: 0 }}
                transition={{ duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
                className="pointer-events-none absolute rounded-full bg-white/45"
                style={{
                  width: r.size,
                  height: r.size,
                  left: r.x - r.size / 2,
                  top: r.y - r.size / 2,
                }}
              />
            ))}
            <motion.span
              className="relative z-10 inline-flex"
              whileHover={prefersReducedMotion ? undefined : { scale: 1.18, rotate: -6 }}
              transition={{ type: 'spring', stiffness: 420, damping: 18 }}
            >
              <Play className="h-4 w-4 fill-white" aria-hidden="true" />
            </motion.span>
            <span className="relative z-10">Watch on YouTube</span>
          </a>

          <button
            type="button"
            onClick={() => onNavigate('projects')}
            className="group inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-bold text-[#15204b] transition-colors hover:text-[#6c63f5] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b7cff]/60 rounded-lg"
          >
            <span>See projects</span>
            <ArrowRight
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </button>
        </motion.div>
      </motion.section>

      {/* Compact infinite auto-sliding project carousel */}
      {PROJECTS.length > 0 && (
        <motion.section
          aria-label="Recent builds"
          initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.65, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          <AutoProjectCarousel projects={PROJECTS} onNavigate={onNavigate} />
        </motion.section>
      )}
    </div>
  );
}
