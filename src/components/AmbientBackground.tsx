import { motion, useReducedMotion } from 'framer-motion';

export function AmbientBackground() {
  const prefersReducedMotion = useReducedMotion() ?? false;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 overflow-hidden bg-[#eef0f7] pointer-events-none"
    >
      {/* Calm atmospheric tint washes */}
      <motion.div
        className="absolute -top-[16%] -left-[12%] h-[50vw] w-[50vw] max-h-[520px] max-w-[520px] rounded-full opacity-[0.2] blur-[95px]"
        style={{ background: 'radial-gradient(circle, #8b7cff 0%, transparent 72%)', willChange: 'transform' }}
        animate={prefersReducedMotion ? undefined : { x: [0, 24, 0], y: [0, 18, 0] }}
        transition={{ duration: 24, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute top-[30%] -right-[14%] h-[46vw] w-[46vw] max-h-[480px] max-w-[480px] rounded-full opacity-[0.17] blur-[95px]"
        style={{ background: 'radial-gradient(circle, #6ea8fe 0%, transparent 72%)', willChange: 'transform' }}
        animate={prefersReducedMotion ? undefined : { x: [0, -22, 0], y: [0, -16, 0] }}
        transition={{ duration: 28, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute -bottom-[14%] left-[18%] h-[44vw] w-[44vw] max-h-[440px] max-w-[440px] rounded-full opacity-[0.15] blur-[90px]"
        style={{ background: 'radial-gradient(circle, #3ecfbf 0%, transparent 72%)', willChange: 'transform' }}
        animate={prefersReducedMotion ? undefined : { x: [0, 18, 0], y: [0, -14, 0] }}
        transition={{ duration: 26, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Soft floating neumorphic background shapes */}
      {!prefersReducedMotion && (
        <>
          <motion.div
            className="neu-raised-sm absolute top-[14%] right-[8%] h-14 w-14 rounded-full opacity-55"
            animate={{ y: [0, -14, 0], x: [0, 6, 0] }}
            transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="neu-raised-sm absolute top-[54%] left-[-18px] h-16 w-16 rounded-[20px] rotate-12 opacity-45"
            animate={{ y: [0, 16, 0], rotate: [12, 22, 12] }}
            transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="neu-inset-sm absolute bottom-[22%] right-[12%] h-11 w-11 rounded-full opacity-50"
            animate={{ y: [0, -10, 0], scale: [1, 1.06, 1] }}
            transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          />
        </>
      )}
    </div>
  );
}
