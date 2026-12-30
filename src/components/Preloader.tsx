import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

interface PreloaderProps {
  visible: boolean;
}

/**
 * Layout-matched light neumorphic skeleton loader shown briefly on refresh.
 * Mirrors header, 3-line heading, typewriter, buttons, video carousel,
 * compact skills folder, and bottom notch tab bar with zero layout jump.
 */
export function Preloader({ visible }: PreloaderProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 flex flex-col bg-[#eef0f7] overflow-hidden"
          aria-busy="true"
          aria-label="Loading page"
        >
          {/* Skeleton header matching sticky frosted bar with 40px circle brand icon */}
          <div className="header-frosted px-5 py-3 sm:px-8 sm:py-3.5">
            <div className="mx-auto flex w-full max-w-5xl items-center gap-[10px] py-1 pl-1">
              <div className="neu-skeleton h-[40px] w-[40px] shrink-0 rounded-full" />
              <div className="neu-skeleton h-5 w-28 rounded-full" />
            </div>
          </div>

          {/* Main layout skeleton */}
          <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-5 pt-4 sm:px-8 sm:pt-7">
            {/* 3-line Hero heading skeleton */}
            <div className="flex flex-col gap-2.5 max-w-lg">
              <div className="neu-skeleton h-9 w-[260px] sm:h-12 sm:w-[340px] rounded-2xl" />
              <div className="neu-skeleton h-9 w-[108px] sm:h-12 sm:w-[140px] rounded-2xl" />
              <div className="neu-skeleton h-9 w-[235px] sm:h-12 sm:w-[310px] rounded-2xl" />
            </div>

            {/* Typewriter line skeleton */}
            <div className="mt-5 flex flex-col gap-2 max-w-md">
              <div className="neu-skeleton h-4 w-[82%] rounded-full" />
              <div className="neu-skeleton h-4 w-[52%] rounded-full" />
            </div>

            {/* Button + text link skeletons */}
            <div className="mt-5 flex items-center gap-5">
              <div className="neu-skeleton h-12 w-44 rounded-full" />
              <div className="neu-skeleton h-5 w-24 rounded-full" />
            </div>

            {/* Video carousel peeking cards skeleton */}
            <div className="mt-6 -mx-5 flex gap-3.5 overflow-hidden px-5 sm:mx-0 sm:px-0">
              <div className="neu-raised shrink-0 w-[70vw] max-w-[316px] rounded-[22px] p-2.5">
                <div className="neu-skeleton aspect-[16/9] w-full rounded-[15px]" />
                <div className="mt-2.5 flex flex-col gap-1.5 px-1">
                  <div className="neu-skeleton h-3.5 w-[90%] rounded-full" />
                  <div className="neu-skeleton h-3.5 w-[62%] rounded-full" />
                </div>
              </div>
              <div className="neu-raised shrink-0 w-[70vw] max-w-[316px] rounded-[22px] p-2.5 opacity-85">
                <div className="neu-skeleton aspect-[16/9] w-full rounded-[15px]" />
                <div className="mt-2.5 flex flex-col gap-1.5 px-1">
                  <div className="neu-skeleton h-3.5 w-[85%] rounded-full" />
                  <div className="neu-skeleton h-3.5 w-[55%] rounded-full" />
                </div>
              </div>
            </div>

            {/* Dots skeleton */}
            <div className="mt-4 flex items-center justify-center gap-2">
              <div className="neu-skeleton h-2 w-6 rounded-full" />
              <div className="neu-skeleton h-2 w-2 rounded-full" />
              <div className="neu-skeleton h-2 w-2 rounded-full" />
            </div>

            {/* Compact skills folder card skeleton */}
            <div className="neu-raised mt-6 flex flex-col items-center rounded-[24px] px-4 pt-5 pb-6">
              <div className="neu-skeleton h-6 w-28 rounded-full" />
              <div className="neu-skeleton mt-10 h-[100px] w-[140px] rounded-[16px]" />
            </div>
          </div>

          {/* Floating notch tab bar skeleton */}
          <div
            className="fixed inset-x-0 px-4"
            style={{ bottom: 'max(16px, env(safe-area-inset-bottom))' }}
          >
            <div className="neu-raised mx-auto flex h-[76px] w-full max-w-[460px] items-center justify-around rounded-full px-5">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="flex flex-col items-center gap-1.5">
                  <div
                    className={`neu-skeleton rounded-full ${
                      i === 0 ? 'h-10 w-10 -mt-3' : 'h-5 w-5'
                    }`}
                  />
                  <div className="neu-skeleton h-2.5 w-10 rounded-full" />
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
