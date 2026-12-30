import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Play } from 'lucide-react';
import type { VideoItem } from '../config';

const GAP = 14;
const AUTO_INTERVAL_MS = 2000;
const RESUME_DELAY_MS = 2000;
const TRANSITION_MS = 420;

export function extractYouTubeId(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();

    if (host === 'youtu.be') {
      const id = parsed.pathname.split('/').filter(Boolean)[0];
      return id && /^[a-zA-Z0-9_-]{6,}$/.test(id) ? id : null;
    }

    if (host === 'youtube.com' || host === 'm.youtube.com') {
      if (parsed.pathname === '/watch') {
        const v = parsed.searchParams.get('v');
        return v && /^[a-zA-Z0-9_-]{6,}$/.test(v) ? v : null;
      }
      const parts = parsed.pathname.split('/').filter(Boolean);
      if ((parts[0] === 'shorts' || parts[0] === 'embed' || parts[0] === 'live') && parts[1]) {
        return /^[a-zA-Z0-9_-]{6,}$/.test(parts[1]) ? parts[1] : null;
      }
    }
  } catch {
    return null;
  }

  return null;
}

interface ParsedVideo {
  id: string;
  url: string;
  configuredTitle: string;
  thumbnail: string;
}

interface VideoCardProps {
  video: ParsedVideo;
  title: string;
  isActive: boolean;
  prefersReducedMotion: boolean;
  didSwipeRef: React.MutableRefObject<boolean>;
}

function VideoCard({
  video,
  title,
  isActive,
  prefersReducedMotion,
  didSwipeRef,
}: VideoCardProps) {
  const [thumbFailed, setThumbFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const handleClick = (e: ReactMouseEvent<HTMLAnchorElement>) => {
    // Guarantee a horizontal swipe never accidentally opens the video
    if (didSwipeRef.current) {
      e.preventDefault();
    }
  };

  return (
    <a
      href={video.url}
      target="_blank"
      rel="noopener noreferrer"
      draggable={false}
      onClick={handleClick}
      style={{
        transform: prefersReducedMotion
          ? 'none'
          : isActive
            ? 'scale(1.03)'
            : 'scale(0.95)',
        transition: prefersReducedMotion
          ? 'none'
          : 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 380ms ease, opacity 380ms ease',
      }}
      className={`group relative flex h-full w-full flex-col overflow-hidden rounded-[22px] bg-[#eef0f7] p-2.5 text-left neu-focus active:scale-[0.98] ${
        isActive ? 'video-card-active opacity-100' : 'neu-raised opacity-85'
      }`}
    >
      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[15px] bg-[#dfe3f0]">
        {/* Neumorphic skeleton shimmer until thumbnail finishes loading */}
        {!loaded && !thumbFailed && (
          <div aria-hidden="true" className="neu-skeleton absolute inset-0" />
        )}

        {!thumbFailed ? (
          <img
            src={video.thumbnail}
            alt={title}
            draggable={false}
            loading="lazy"
            referrerPolicy="no-referrer"
            onLoad={() => setLoaded(true)}
            onError={() => {
              setThumbFailed(true);
              setLoaded(true);
            }}
            className={`h-full w-full object-cover transition-all duration-700 ease-out group-hover:scale-[1.06] ${
              loaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#8b7cff]/30 to-[#3ecfbf]/25 text-[#15204b]" />
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#15204b]/38 via-transparent to-transparent" />

        {/* Play badge */}
        <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
          <span
            className={`flex h-10 w-10 items-center justify-center rounded-full bg-white/94 text-[#6c63f5] shadow-md transition-transform duration-200 ${
              isActive ? 'scale-105 group-hover:scale-112' : 'scale-95 group-hover:scale-105'
            }`}
          >
            <Play className="h-4 w-4 translate-x-[1px] fill-[#6c63f5]" />
          </span>
        </span>
      </div>

      <h3 className="mt-2.5 line-clamp-2 min-h-[2.6em] px-1 text-[14px] font-bold leading-[1.3] text-[#15204b]">
        {title}
      </h3>

      {/* Light diagonal shine sweep on active card */}
      {isActive && !prefersReducedMotion && (
        <span aria-hidden="true" className="video-shine-sweep" />
      )}
    </a>
  );
}

interface VideoCarouselProps {
  items: VideoItem[];
}

export function VideoCarousel({ items }: VideoCarouselProps) {
  const prefersReducedMotion = useReducedMotion() ?? false;

  const validVideos = useMemo<ParsedVideo[]>(() => {
    const out: ParsedVideo[] = [];
    for (const item of items) {
      if (!item?.url) continue;
      const id = extractYouTubeId(item.url);
      if (!id) continue;
      out.push({
        id,
        url: item.url.trim(),
        configuredTitle: (item.title ?? '').trim(),
        thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
      });
    }
    return out;
  }, [items]);

  const [oEmbedTitles, setOEmbedTitles] = useState<Record<string, string>>({});

  // Fetch missing video titles via YouTube oEmbed; fallback gracefully to "Watch video"
  useEffect(() => {
    const missing = validVideos.filter((v) => !v.configuredTitle && !oEmbedTitles[v.id]);
    if (missing.length === 0) return;

    const controller = new AbortController();

    missing.forEach(async (v) => {
      try {
        const res = await fetch(
          `https://www.youtube.com/oembed?url=${encodeURIComponent(v.url)}&format=json`,
          { signal: controller.signal }
        );
        if (!res.ok) throw new Error('oEmbed unavailable');
        const data = (await res.json()) as { title?: string };
        const fetched = (data?.title ?? '').trim();
        setOEmbedTitles((prev) => ({ ...prev, [v.id]: fetched || 'Watch video' }));
      } catch {
        if (!controller.signal.aborted) {
          setOEmbedTitles((prev) => ({ ...prev, [v.id]: 'Watch video' }));
        }
      }
    });

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [validVideos]);

  const count = validVideos.length;
  // Clone count >= 2 copies on both sides so even with 2 videos the right peek never runs blank
  const copies = count <= 1 ? 1 : count === 2 ? 5 : 3;
  const middleStart = count <= 1 ? 0 : Math.floor(copies / 2) * count;

  const slides = useMemo(() => {
    if (count <= 1) return validVideos;
    const list: ParsedVideo[] = [];
    for (let c = 0; c < copies; c++) {
      list.push(...validVideos);
    }
    return list;
  }, [validVideos, count, copies]);

  const viewportRef = useRef<HTMLDivElement>(null);
  const [cardWidth, setCardWidth] = useState(258);
  const [trackIndex, setTrackIndex] = useState(middleStart);
  const [animateSlide, setAnimateSlide] = useState(true);
  const [paused, setPaused] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);

  const pointerStartRef = useRef<{ x: number; y: number; active: boolean; moved: boolean } | null>(
    null
  );
  const didSwipeRef = useRef(false);
  const resumeTimerRef = useRef<number | null>(null);
  const snapTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setAnimateSlide(false);
    setTrackIndex(middleStart);
  }, [middleStart]);

  const measure = useCallback(() => {
    const el = viewportRef.current;
    if (!el) return;
    const vw = el.getBoundingClientRect().width;
    const nextW = vw < 640 ? Math.round(vw * 0.72) : Math.min(316, Math.round(vw * 0.34));
    setCardWidth(Math.max(216, nextW));
  }, []);

  useLayoutEffect(() => {
    measure();
    const el = viewportRef.current;
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);

  const scheduleResume = useCallback(() => {
    if (resumeTimerRef.current !== null) window.clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = window.setTimeout(() => setPaused(false), RESUME_DELAY_MS);
  }, []);

  useEffect(() => {
    return () => {
      if (resumeTimerRef.current !== null) window.clearTimeout(resumeTimerRef.current);
      if (snapTimerRef.current !== null) window.clearTimeout(snapTimerRef.current);
    };
  }, []);

  // Auto-advance every 2 seconds seamlessly
  useEffect(() => {
    if (prefersReducedMotion || paused || count <= 1) return;
    const id = window.setInterval(() => {
      setAnimateSlide(true);
      setTrackIndex((prev) => prev + 1);
    }, AUTO_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [prefersReducedMotion, paused, count]);

  // Invisible wrap back into the middle copy once transition settles (zero jump)
  const normalizeIndex = useCallback(() => {
    if (count <= 1) return;
    setTrackIndex((prev) => {
      if (prev >= middleStart + count || prev < middleStart) {
        setAnimateSlide(false);
        const mod = ((prev % count) + count) % count;
        return middleStart + mod;
      }
      return prev;
    });
  }, [count, middleStart]);

  useEffect(() => {
    if (count <= 1) return;
    if (trackIndex >= middleStart + count || trackIndex < middleStart) {
      if (snapTimerRef.current !== null) window.clearTimeout(snapTimerRef.current);
      snapTimerRef.current = window.setTimeout(() => {
        normalizeIndex();
      }, prefersReducedMotion ? 20 : TRANSITION_MS + 25);
    }
    return () => {
      if (snapTimerRef.current !== null) window.clearTimeout(snapTimerRef.current);
    };
  }, [trackIndex, count, middleStart, normalizeIndex, prefersReducedMotion]);

  // Re-enable transitions on the frame after an instant snap
  useEffect(() => {
    if (!animateSlide && pointerStartRef.current === null) {
      const raf = window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => setAnimateSlide(true));
      });
      return () => window.cancelAnimationFrame(raf);
    }
  }, [animateSlide]);

  // Hide entire section cleanly when there are no valid links
  if (count === 0) return null;

  const activeDot = ((trackIndex % count) + count) % count;
  const stride = cardWidth + GAP;
  const offsetX = -trackIndex * stride + dragOffset;

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    didSwipeRef.current = false;
    if (count <= 1) return;
    if (resumeTimerRef.current !== null) window.clearTimeout(resumeTimerRef.current);
    if (snapTimerRef.current !== null) window.clearTimeout(snapTimerRef.current);
    setPaused(true);
    setAnimateSlide(false);
    pointerStartRef.current = { x: e.clientX, y: e.clientY, active: true, moved: false };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if capture is unsupported
    }
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const start = pointerStartRef.current;
    if (!start?.active) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (!start.moved && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) {
      start.moved = true;
      didSwipeRef.current = true;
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
    } catch {
      // ignore
    }
    const dx = dragOffset;
    setDragOffset(0);
    setAnimateSlide(true);
    if (dx < -38) {
      setTrackIndex((prev) => prev + 1);
    } else if (dx > 38) {
      setTrackIndex((prev) => prev - 1);
    }
    scheduleResume();
    window.setTimeout(() => {
      didSwipeRef.current = false;
    }, 60);
  };

  const jumpToDot = (idx: number) => {
    if (resumeTimerRef.current !== null) window.clearTimeout(resumeTimerRef.current);
    setPaused(true);
    setAnimateSlide(true);
    setTrackIndex(count > 1 ? middleStart + idx : idx);
    scheduleResume();
  };

  return (
    <div
      data-carousel="true"
      className="flex flex-col gap-3 select-none"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => scheduleResume()}
    >
      <div
        ref={viewportRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        className="-mx-5 px-5 sm:mx-0 sm:px-0 overflow-hidden py-4 touch-pan-y cursor-grab active:cursor-grabbing"
      >
        <div
          className="flex items-stretch"
          onTransitionEnd={normalizeIndex}
          style={{
            gap: `${GAP}px`,
            transform: `translate3d(${offsetX}px, 0, 0)`,
            transition:
              animateSlide && !prefersReducedMotion
                ? `transform ${TRANSITION_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`
                : 'none',
            willChange: 'transform',
          }}
        >
          {slides.map((video, idx) => {
            const title = video.configuredTitle || oEmbedTitles[video.id] || 'Watch video';
            const isActive = idx === trackIndex;
            return (
              <div
                key={`${video.id}-${idx}`}
                style={{ width: `${cardWidth}px` }}
                className="shrink-0"
              >
                <VideoCard
                  video={video}
                  title={title}
                  isActive={isActive}
                  prefersReducedMotion={prefersReducedMotion}
                  didSwipeRef={didSwipeRef}
                />
              </div>
            );
          })}
        </div>
      </div>

      {count > 1 && (
        <div className="flex items-center justify-center gap-2" role="tablist" aria-label="Video slides">
          {validVideos.map((v, idx) => {
            const active = idx === activeDot;
            return (
              <button
                key={v.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Video ${idx + 1}`}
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
