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
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#eef0f7]"
          aria-live="polite"
          aria-label={`Loading ${CHANNEL_NAME}`}
        >
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
            className="neu-raised flex flex-col items-center gap-4 rounded-[28px] px-9 py-7"
          >
            <div className="font-display text-2xl font-bold tracking-tight text-[#15204b]">
              Zero Code <span className="accent-text-gradient">YT</span>
            </div>
            <div className="neu-inset-sm h-2.5 w-40 overflow-hidden rounded-full p-0.5">
              <motion.div
                className="accent-gradient h-full w-full origin-left rounded-full"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
