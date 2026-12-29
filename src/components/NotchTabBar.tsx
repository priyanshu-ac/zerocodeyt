import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
} from 'framer-motion';
import { Home, FolderKanban, User, Mail } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { TabId } from '../types';

interface TabConfig {
  id: TabId;
  label: string;
  icon: LucideIcon;
}

const TABS: TabConfig[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'about', label: 'About', icon: User },
  { id: 'contact', label: 'Contact', icon: Mail },
];

// Geometry constants matching the exact "4 · NOTCH" specification
const BAR_HEIGHT = 76;
const BAR_RADIUS = BAR_HEIGHT / 2; // 38px fully rounded pill ends
const CIRCLE_SIZE = 56;
const CIRCLE_RADIUS = CIRCLE_SIZE / 2; // 28px
const NOTCH_GAP = 6; // Even 6px gap around the lower half of the circle
const CRADLE_RADIUS = CIRCLE_RADIUS + NOTCH_GAP; // 34px
const CIRCLE_REST_Y = 14; // Circle center is 14px below the bar's top edge
const CIRCLE_SUNK_Y = 46; // Sunk inside bar during transition
const SHOULDER_EXTRA = 12; // Horizontal width of smooth curved shoulder lip

/**
 * Returns the vertical Y coordinate on the top-left rounded pill cap
 * for a given horizontal X in [0, BAR_RADIUS].
 */
function topCapY(xFromOuterEdge: number, radius: number): number {
  const clamped = Math.max(0, Math.min(radius, xFromOuterEdge));
  const dx = radius - clamped;
  return radius - Math.sqrt(Math.max(0, radius * radius - dx * dx));
}

/**
 * Generates a single continuous SVG path string for the floating pill bar
 * with a dynamic smooth curved notch centered at `cx` and scaled by `depth` (0..1).
 *
 * At depth = 1:
 *  - Cradle arc is an exact circle centered at (cx, 14) with radius 34
 *  - Matches the 56px active circle (radius 28) with a uniform 6px gap
 *  - Lowest point of the notch is y = 48px (leaving 28px below for the active label)
 */
function buildNotchBarPath(width: number, height: number, cx: number, depth: number): string {
  const w = Math.max(220, width);
  const h = height;
  const r = h / 2;
  const d = Math.max(0, Math.min(1.08, depth));

  const safeCx = Math.max(r + 12, Math.min(w - r - 12, cx));
  const wallLeftX = safeCx - CRADLE_RADIUS;
  const wallRightX = safeCx + CRADLE_RADIUS;

  const sideY = CIRCLE_REST_Y * d;
  const arcRy = CRADLE_RADIUS * d;

  // When notch is essentially flat, return clean pill contour
  if (d < 0.015) {
    return [
      `M ${r} ${h}`,
      `L ${w - r} ${h}`,
      `A ${r} ${r} 0 0 0 ${w} ${r}`,
      `A ${r} ${r} 0 0 0 ${w - r} 0`,
      `L ${r} 0`,
      `A ${r} ${r} 0 0 0 0 ${r}`,
      `A ${r} ${r} 0 0 0 ${r} ${h}`,
      'Z',
    ].join(' ');
  }

  // Outer shoulder join points along the bar top / rounded ends
  const rawJoinLeft = wallLeftX - SHOULDER_EXTRA;
  const rawJoinRight = wallRightX + SHOULDER_EXTRA;

  const joinLeftX = Math.max(15, rawJoinLeft);
  const joinRightX = Math.min(w - 15, rawJoinRight);

  const onLeftCap = joinLeftX < r;
  const onRightCap = joinRightX > w - r;

  const joinLeftY = onLeftCap ? topCapY(joinLeftX, r) : 0;
  const joinRightY = onRightCap ? topCapY(w - joinRightX, r) : 0;

  // Smooth cubic control points joining bar top/cap into vertical cradle walls
  const rightSpan = Math.max(4, joinRightX - wallRightX);
  const rightCp1x = onRightCap
    ? joinRightX - rightSpan * 0.48
    : joinRightX - rightSpan * 0.56;
  const rightCp1y = onRightCap ? Math.max(0, joinRightY - 1.2) : 0;
  const rightCp2x = wallRightX;
  const rightCp2y = joinRightY + (sideY - joinRightY) * 0.46;

  const leftSpan = Math.max(4, wallLeftX - joinLeftX);
  const leftCp1x = wallLeftX;
  const leftCp1y = joinLeftY + (sideY - joinLeftY) * 0.46;
  const leftCp2x = onLeftCap
    ? joinLeftX + leftSpan * 0.48
    : joinLeftX + leftSpan * 0.56;
  const leftCp2y = onLeftCap ? Math.max(0, joinLeftY - 1.2) : 0;

  // Build path counter-clockwise from bottom-left tangent point
  const parts: string[] = [
    `M ${r.toFixed(2)} ${h.toFixed(2)}`,
    `L ${(w - r).toFixed(2)} ${h.toFixed(2)}`,
    `A ${r} ${r} 0 0 0 ${w.toFixed(2)} ${r.toFixed(2)}`,
  ];

  // Right outer cap up to right shoulder join
  if (onRightCap) {
    parts.push(`A ${r} ${r} 0 0 0 ${joinRightX.toFixed(2)} ${joinRightY.toFixed(2)}`);
  } else {
    parts.push(`A ${r} ${r} 0 0 0 ${(w - r).toFixed(2)} 0`);
    parts.push(`L ${joinRightX.toFixed(2)} 0`);
  }

  // Right shoulder down into cradle wall
  parts.push(
    `C ${rightCp1x.toFixed(2)} ${rightCp1y.toFixed(2)} ${rightCp2x.toFixed(2)} ${rightCp2y.toFixed(2)} ${wallRightX.toFixed(2)} ${sideY.toFixed(2)}`
  );

  // Exact circular/elliptical cradle arc clockwise through the bottom of the notch
  parts.push(
    `A ${CRADLE_RADIUS} ${arcRy.toFixed(2)} 0 0 1 ${wallLeftX.toFixed(2)} ${sideY.toFixed(2)}`
  );

  // Left shoulder back up to top/cap
  parts.push(
    `C ${leftCp1x.toFixed(2)} ${leftCp1y.toFixed(2)} ${leftCp2x.toFixed(2)} ${leftCp2y.toFixed(2)} ${joinLeftX.toFixed(2)} ${joinLeftY.toFixed(2)}`
  );

  // Left outer cap down to bottom-left tangent point
  if (onLeftCap) {
    parts.push(`A ${r} ${r} 0 0 0 0 ${r.toFixed(2)}`);
  } else {
    parts.push(`L ${r.toFixed(2)} 0`);
    parts.push(`A ${r} ${r} 0 0 0 0 ${r.toFixed(2)}`);
  }

  parts.push(`A ${r} ${r} 0 0 0 ${r.toFixed(2)} ${h.toFixed(2)}`);
  parts.push('Z');

  return parts.join(' ');
}

function getTabCenters(barWidth: number): { edgePad: number; centers: number[]; tabWidth: number } {
  const edgePad = Math.max(14, Math.min(20, (barWidth - 280) * 0.14 + 14));
  const innerWidth = Math.max(180, barWidth - edgePad * 2);
  const tabWidth = innerWidth / TABS.length;
  const centers = TABS.map((_, i) => edgePad + tabWidth * i + tabWidth / 2);
  return { edgePad, centers, tabWidth };
}

interface NotchTabBarProps {
  activeTab: TabId;
  onSelect: (tab: TabId) => void;
}

export function NotchTabBar({ activeTab, onSelect }: NotchTabBarProps) {
  const prefersReducedMotion = useReducedMotion();
  const uid = useId().replace(/:/g, '');
  const fillGradId = `notch-fill-${uid}`;
  const borderGradId = `notch-border-${uid}`;
  const shadowId = `notch-shadow-${uid}`;
  const clipId = `notch-clip-${uid}`;

  const containerRef = useRef<HTMLDivElement>(null);
  const blurLayerRef = useRef<HTMLDivElement>(null);
  const svgFillPathRef = useRef<SVGPathElement>(null);
  const svgBorderPathRef = useRef<SVGPathElement>(null);
  const svgClipPathRef = useRef<SVGPathElement>(null);

  const [barWidth, setBarWidth] = useState(340);
  const [displayedTab, setDisplayedTab] = useState<TabId>(activeTab);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const activeIndex = useMemo(
    () => Math.max(0, TABS.findIndex((t) => t.id === activeTab)),
    [activeTab]
  );

  const layout = useMemo(() => getTabCenters(barWidth), [barWidth]);

  // Core motion values driving the 60fps SVG notch & floating circle
  const notchCx = useMotionValue(layout.centers[activeIndex]);
  const notchDepth = useMotionValue(1);
  const circleX = useMotionValue(layout.centers[activeIndex]);
  const circleY = useMotionValue(CIRCLE_REST_Y);
  const circleScale = useMotionValue(1);
  const circleOpacity = useMotionValue(1);
  const iconScale = useMotionValue(1);

  // Interruption-safe animation tracking
  const transitionIdRef = useRef(0);
  const riseTimeoutRef = useRef<number | null>(null);
  const settleTimeoutRef = useRef<number | null>(null);
  const controlsRef = useRef<Array<{ stop: () => void }>>([]);
  const prevTabRef = useRef<TabId>(activeTab);

  // Update SVG paths and backdrop-blur clip-path directly (zero React re-renders!)
  const syncPath = useCallback(
    (widthVal: number, cxVal: number, depthVal: number) => {
      const d = buildNotchBarPath(widthVal, BAR_HEIGHT, cxVal, depthVal);
      if (svgFillPathRef.current) svgFillPathRef.current.setAttribute('d', d);
      if (svgBorderPathRef.current) svgBorderPathRef.current.setAttribute('d', d);
      if (svgClipPathRef.current) svgClipPathRef.current.setAttribute('d', d);
      if (blurLayerRef.current) {
        blurLayerRef.current.style.clipPath = `path("${d}")`;
        blurLayerRef.current.style.setProperty('-webkit-clip-path', `path("${d}")`);
      }
    },
    []
  );

  // Measure bar width accurately across mobile 360-430px and desktop viewports
  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateWidth = () => {
      const w = el.getBoundingClientRect().width;
      if (w > 100) {
        setBarWidth(w);
      }
    };

    updateWidth();

    const ro = new ResizeObserver(updateWidth);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Re-sync SVG coordinates when width changes
  useLayoutEffect(() => {
    const nextLayout = getTabCenters(barWidth);
    const targetCx = nextLayout.centers[activeIndex];
    if (!isTransitioning) {
      notchCx.jump(targetCx);
      circleX.jump(targetCx);
      syncPath(barWidth, targetCx, notchDepth.get());
    } else {
      syncPath(barWidth, notchCx.get(), notchDepth.get());
    }
  }, [barWidth, activeIndex, isTransitioning, notchCx, circleX, notchDepth, syncPath]);

  // Listen to motion value updates for live SVG & blur curve morphing
  useMotionValueEvent(notchCx, 'change', (latestCx) => {
    syncPath(barWidth, latestCx, notchDepth.get());
  });

  useMotionValueEvent(notchDepth, 'change', (latestDepth) => {
    syncPath(barWidth, notchCx.get(), latestDepth);
  });

  // Run the 4-stage liquid tab transition (~600ms), interruption-safe for rapid taps
  useEffect(() => {
    if (prevTabRef.current === activeTab) return;
    prevTabRef.current = activeTab;

    const id = ++transitionIdRef.current;

    // Clean up any in-flight timers & animations
    if (riseTimeoutRef.current !== null) {
      window.clearTimeout(riseTimeoutRef.current);
      riseTimeoutRef.current = null;
    }
    if (settleTimeoutRef.current !== null) {
      window.clearTimeout(settleTimeoutRef.current);
      settleTimeoutRef.current = null;
    }
    controlsRef.current.forEach((c) => c.stop());
    controlsRef.current = [];

    const targetCx = getTabCenters(barWidth).centers[activeIndex];

    if (prefersReducedMotion) {
      notchCx.jump(targetCx);
      notchDepth.jump(1);
      circleX.jump(targetCx);
      circleY.jump(CIRCLE_REST_Y);
      circleScale.jump(1);
      circleOpacity.jump(1);
      iconScale.jump(1);
      setDisplayedTab(activeTab);
      setIsTransitioning(false);
      syncPath(barWidth, targetCx, 1);
      return;
    }

    setIsTransitioning(true);

    // Stage 1 (0–150ms): Sink current circle down into the bar, shrink & fade
    controlsRef.current.push(
      animate(circleY, CIRCLE_SUNK_Y, {
        duration: 0.155,
        ease: [0.4, 0, 1, 1],
      }),
      animate(circleScale, 0.42, {
        duration: 0.15,
        ease: [0.4, 0, 1, 1],
      }),
      animate(circleOpacity, 0, {
        duration: 0.13,
        ease: 'easeOut',
      }),
      // Stage 2a: Notch flattens slightly as it prepares to glide
      animate(notchDepth, 0.36, {
        duration: 0.17,
        ease: [0.22, 1, 0.36, 1],
      })
    );

    // Stage 2b (55ms): Notch glides to tapped tab with spring physics
    const glideControl = animate(notchCx, targetCx, {
      type: 'spring',
      stiffness: 330,
      damping: 27,
      mass: 0.9,
    });
    controlsRef.current.push(glideControl);

    // Stage 3 (~185ms): Once circle has sunk out of view, move to new tab, deepen notch & rise with bounce
    riseTimeoutRef.current = window.setTimeout(() => {
      if (transitionIdRef.current !== id) return;

      setDisplayedTab(activeTab);
      circleX.jump(targetCx);
      circleY.jump(CIRCLE_SUNK_Y);
      circleScale.jump(0.45);
      iconScale.jump(0.55);

      const depthRise = animate(notchDepth, 1, {
        type: 'spring',
        stiffness: 290,
        damping: 19,
        mass: 0.85,
      });
      const yRise = animate(circleY, CIRCLE_REST_Y, {
        type: 'spring',
        stiffness: 410,
        damping: 17,
        mass: 0.78,
      });
      const scaleRise = animate(circleScale, 1, {
        type: 'spring',
        stiffness: 420,
        damping: 18,
        mass: 0.75,
      });
      const opacityRise = animate(circleOpacity, 1, {
        duration: 0.18,
        ease: [0.16, 1, 0.3, 1],
      });
      // Stage 4: Crisp micro-pop on the new icon
      const iconPop = animate(iconScale, [0.55, 1.18, 1], {
        duration: 0.32,
        times: [0, 0.55, 1],
        ease: [0.22, 1, 0.36, 1],
      });

      controlsRef.current.push(depthRise, yRise, scaleRise, opacityRise, iconPop);

      settleTimeoutRef.current = window.setTimeout(() => {
        if (transitionIdRef.current !== id) return;
        setIsTransitioning(false);
      }, 420);
    }, 180);

    return () => {
      if (riseTimeoutRef.current !== null) {
        window.clearTimeout(riseTimeoutRef.current);
      }
      if (settleTimeoutRef.current !== null) {
        window.clearTimeout(settleTimeoutRef.current);
      }
    };
  }, [
    activeTab,
    activeIndex,
    barWidth,
    prefersReducedMotion,
    notchCx,
    notchDepth,
    circleX,
    circleY,
    circleScale,
    circleOpacity,
    iconScale,
    syncPath,
  ]);

  const ActiveIcon = useMemo(() => {
    return TABS.find((t) => t.id === displayedTab)?.icon ?? Home;
  }, [displayedTab]);

  const initialPath = useMemo(
    () => buildNotchBarPath(barWidth, BAR_HEIGHT, layout.centers[activeIndex], 1),
    [barWidth, layout.centers, activeIndex]
  );

  return (
    <div
      className="fixed inset-x-0 z-40 px-4 pointer-events-none"
      style={{
        bottom: 'max(16px, env(safe-area-inset-bottom))',
      }}
    >
      <div
        ref={containerRef}
        className="relative mx-auto w-full max-w-[460px] pointer-events-auto select-none"
        style={{ height: BAR_HEIGHT }}
      >
        {/* Backdrop blur layer clipped dynamically to the exact curved SVG notch path */}
        <div
          ref={blurLayerRef}
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            backdropFilter: 'blur(24px) saturate(165%)',
            WebkitBackdropFilter: 'blur(24px) saturate(165%)',
            clipPath: `path("${initialPath}")`,
          }}
        />

        {/* Single-path SVG glass bar fill + 1px soft white border following the animated notch */}
        <svg
          width={barWidth}
          height={BAR_HEIGHT}
          viewBox={`0 0 ${barWidth} ${BAR_HEIGHT}`}
          className="absolute inset-0 overflow-visible pointer-events-none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={fillGradId} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgba(255, 255, 255, 0.12)" />
              <stop offset="45%" stopColor="rgba(180, 156, 255, 0.06)" />
              <stop offset="100%" stopColor="rgba(11, 8, 32, 0.56)" />
            </linearGradient>
            <linearGradient id={borderGradId} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgba(255, 255, 255, 0.28)" />
              <stop offset="50%" stopColor="rgba(255, 255, 255, 0.14)" />
              <stop offset="100%" stopColor="rgba(255, 255, 255, 0.08)" />
            </linearGradient>
            <filter id={shadowId} x="-12%" y="-35%" width="124%" height="185%">
              <feDropShadow
                dx="0"
                dy="14"
                stdDeviation="16"
                floodColor="#050310"
                floodOpacity="0.62"
              />
            </filter>
            <clipPath id={clipId}>
              <path ref={svgClipPathRef} d={initialPath} />
            </clipPath>
          </defs>

          <path
            ref={svgFillPathRef}
            d={initialPath}
            fill={`url(#${fillGradId})`}
            filter={`url(#${shadowId})`}
          />
          <path
            ref={svgBorderPathRef}
            d={initialPath}
            fill="none"
            stroke={`url(#${borderGradId})`}
            strokeWidth="1"
            strokeLinejoin="round"
          />
        </svg>

        {/* Active 56px gradient circle floating deep inside the notch (cy = 14px) */}
        <motion.div
          aria-hidden="true"
          className="absolute top-0 left-0 flex items-center justify-center rounded-full pointer-events-none"
          style={{
            width: CIRCLE_SIZE,
            height: CIRCLE_SIZE,
            marginLeft: -CIRCLE_RADIUS,
            marginTop: -CIRCLE_RADIUS,
            x: circleX,
            y: circleY,
            scale: circleScale,
            opacity: circleOpacity,
            background: 'linear-gradient(135deg, #b49cff 0%, #7c5cff 100%)',
            boxShadow:
              '0 10px 24px -4px rgba(124, 92, 255, 0.65), 0 0 18px 0 rgba(180, 156, 255, 0.42), inset 0 1px 1px rgba(255, 255, 255, 0.48)',
            willChange: 'transform, opacity',
          }}
        >
          <motion.div
            className="flex items-center justify-center text-white"
            style={{ scale: iconScale, willChange: 'transform' }}
          >
            <ActiveIcon className="h-[23px] w-[23px]" strokeWidth={2.1} />
          </motion.div>
        </motion.div>

        {/* 4 Equal Interactive Tab Targets */}
        <nav
          role="tablist"
          aria-label="Primary navigation"
          className="relative z-10 flex h-full items-stretch"
          style={{
            paddingLeft: layout.edgePad,
            paddingRight: layout.edgePad,
          }}
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                aria-label={tab.label}
                onClick={() => onSelect(tab.id)}
                className="group relative flex flex-1 flex-col items-center justify-end pb-[10px] min-h-[44px] min-w-[44px] rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b49cff]/70 focus-visible:ring-offset-0 cursor-pointer"
              >
                {/* Inactive inline icon sits comfortably above label; active icon lives in the floating circle */}
                <span
                  aria-hidden="true"
                  className={`mb-[6px] flex h-[22px] w-[22px] items-center justify-center transition-all duration-200 ${
                    isActive
                      ? 'opacity-0 scale-75 pointer-events-none'
                      : 'text-[#a39ec2] opacity-85 group-hover:text-white group-hover:opacity-100 group-active:scale-90'
                  }`}
                >
                  <Icon className="h-[20px] w-[20px]" strokeWidth={1.8} />
                </span>

                {/* Label sits cleanly below the notch curve (y ≈ 51..66px), never covered by circle */}
                <span
                  className={`text-[11px] leading-none tracking-[0.01em] whitespace-nowrap transition-all duration-250 ${
                    isActive
                      ? 'font-semibold text-white opacity-100 translate-y-0'
                      : 'font-medium text-[#9f99bf] opacity-78 group-hover:text-white/90 group-hover:opacity-100'
                  }`}
                >
                  {tab.label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
