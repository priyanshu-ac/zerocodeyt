import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { CHANNEL_NAME } from '../config';

interface PreloaderProps {
  visible: boolean;
}

export function Preloader({ visible }: PreloaderProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, filter: 'blur(8px)' }}
          transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#eef0f7]"
          aria-live="polite"
          aria-label={`Loading ${CHANNEL_NAME}`}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="neu-raised flex flex-col items-center gap-3 rounded-[28px] px-8 py-6"
          >
            <svg width="48" height="48" viewBox="0 0 52 52" fill="none" aria-hidden="true">
              <defs>
                <linearGradient id="zc-draw-grad" x1="8" y1="8" x2="44" y2="44" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#8b7cff" />
                  <stop offset="100%" stopColor="#6c63f5" />
                </linearGradient>
              </defs>
              <motion.circle
                cx="26"
                cy="26"
                r="20"
                stroke="url(#zc-draw-grad)"
                strokeWidth="3.5"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
              />
              <motion.path
                d="M21 17.5L35 26L21 34.5V17.5Z"
                stroke="url(#zc-draw-grad)"
                strokeWidth="3.2"
                strokeLinejoin="round"
                strokeLinecap="round"
                initial={{ pathLength: 0, fill: 'rgba(108, 99, 245, 0)' }}
                animate={{ pathLength: 1, fill: 'rgba(108, 99, 245, 0.16)' }}
                transition={{
                  pathLength: { duration: 0.5, delay: 0.18, ease: [0.22, 1, 0.36, 1] },
                  fill: { duration: 0.3, delay: 0.5 },
                }}
              />
            </svg>
            <motion.span
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.32 }}
              className="font-display text-base font-extrabold tracking-[-0.02em] text-[#15204b]"
            >
              {CHANNEL_NAME}
            </motion.span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
