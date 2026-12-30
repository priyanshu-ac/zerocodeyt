import { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';

/**
 * Apple "hello"-style looping handwriting signature for "Priyanshu".
 * Uses Sacramento cursive with smooth left-to-right mask reveal, holds 2s,
 * erases cleanly, and repeats only while visible in the viewport.
 */
export function Signature() {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { amount: 0.35 });

  return (
    <div
      ref={containerRef}
      className="flex flex-wrap items-baseline justify-center gap-x-2.5 gap-y-0 py-3"
      aria-label="Designed by Priyanshu"
    >
      {/* Static label with zero animation */}
      <span className="text-[13px] font-semibold tracking-[0.01em] text-[#7a83a4]">
        Designed by
      </span>

      <span className="relative inline-block leading-none">
        {prefersReducedMotion ? (
          <span className="font-signature brand-gradient-animated inline-block px-1 text-[44px] sm:text-[50px] leading-[1.15]">
            Priyanshu
          </span>
        ) : (
          <motion.span
            className="font-signature brand-gradient-animated inline-block px-1.5 text-[46px] sm:text-[52px] leading-[1.18]"
            style={{ willChange: 'clip-path, opacity' }}
            animate={
              isInView
                ? {
                    clipPath: [
                      'inset(0% 100% 0% 0%)',
                      'inset(0% 0% 0% 0%)',
                      'inset(0% 0% 0% 0%)',
                      'inset(0% 100% 0% 0%)',
                      'inset(0% 100% 0% 0%)',
                    ],
                    opacity: [0.9, 1, 1, 0.85, 0.9],
                  }
                : {
                    clipPath: 'inset(0% 0% 0% 0%)',
                    opacity: 1,
                  }
            }
            transition={
              isInView
                ? {
                    duration: 5.2,
                    // 0 -> 1.7s write | 1.7s -> 3.7s hold (2s) | 3.7s -> 4.7s erase | 4.7s -> 5.2s pause
                    times: [0, 0.33, 0.71, 0.9, 1],
                    ease: ['easeInOut', 'linear', 'easeInOut', 'linear'],
                    repeat: Infinity,
                  }
                : { duration: 0 }
            }
          >
            Priyanshu
          </motion.span>
        )}
      </span>
    </div>
  );
}
