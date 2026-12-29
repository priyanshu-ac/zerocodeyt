import { useEffect, useState } from 'react';
import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import { ArrowUp } from 'lucide-react';

const RING_SIZE = 42;
const STROKE_WIDTH = 2.8;
const RADIUS = (RING_SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function ScrollChrome() {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const { scrollYProgress, scrollY } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    return scrollY.on('change', (latest) => {
      setShowTop(latest > 160);
    });
  }, [scrollY]);

  const handleScrollTop = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <>
      {/* Thin top gradient scroll progress line */}
      <div
        aria-hidden="true"
        className="fixed inset-x-0 top-0 z-50 h-[3px] bg-transparent pointer-events-none"
      >
        <motion.div
          className="h-full w-full origin-left"
          style={{
            scaleX: prefersReducedMotion ? scrollYProgress : smoothProgress,
            background: 'linear-gradient(90deg, #8b7cff 0%, #6c63f5 48%, #6ea8fe 78%, #3ecfbf 100%)',
          }}
        />
      </div>

      {/* Compact scroll-to-top circle pinned cleanly in the bottom-right gutter, clear of cards & dots */}
      <motion.button
        type="button"
        onClick={handleScrollTop}
        aria-label="Scroll to top"
        initial={false}
        animate={{
          opacity: showTop ? 1 : 0,
          scale: showTop ? 1 : 0.78,
          pointerEvents: showTop ? 'auto' : 'none',
        }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        style={{ bottom: 'calc(104px + env(safe-area-inset-bottom))' }}
        className="neu-btn neu-focus fixed right-3.5 sm:right-6 z-30 flex h-[42px] w-[42px] items-center justify-center rounded-full cursor-pointer"
      >
        <svg
          width={RING_SIZE}
          height={RING_SIZE}
          viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
          className="absolute inset-0 -rotate-90 pointer-events-none"
          aria-hidden="true"
        >
          <circle
            cx={RING_SIZE / 2}
            cy={RING_SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke="#dce0ee"
            strokeWidth={STROKE_WIDTH}
          />
          <motion.circle
            cx={RING_SIZE / 2}
            cy={RING_SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke="#6c63f5"
            strokeWidth={STROKE_WIDTH}
            strokeLinecap="round"
            style={{
              pathLength: prefersReducedMotion ? scrollYProgress : smoothProgress,
              strokeDasharray: CIRCUMFERENCE,
            }}
          />
        </svg>
        <ArrowUp className="relative z-10 h-3.5 w-3.5 text-[#15204b]" strokeWidth={2.5} aria-hidden="true" />
      </motion.button>
    </>
  );
}
