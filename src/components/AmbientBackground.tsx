import { useReducedMotion, motion } from 'framer-motion';

export function AmbientBackground() {
  const prefersReducedMotion = useReducedMotion() ?? false;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 overflow-hidden bg-[#eef0f7] pointer-events-none"
    >
      {/* Extremely subtle cool lavender, blue & teal atmospheric washes on #eef0f7 */}
      <motion.div
        className="absolute -top-[18%] -left-[12%] h-[52vw] w-[52vw] max-h-[540px] max-w-[540px] rounded-full opacity-[0.22] blur-[100px]"
        style={{ background: 'radial-gradient(circle, #8b7cff 0%, transparent 72%)' }}
        animate={prefersReducedMotion ? undefined : { x: [0, 28, 0], y: [0, 20, 0] }}
        transition={{ duration: 24, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute top-[28%] -right-[14%] h-[48vw] w-[48vw] max-h-[500px] max-w-[500px] rounded-full opacity-[0.18] blur-[100px]"
        style={{ background: 'radial-gradient(circle, #6ea8fe 0%, transparent 72%)' }}
        animate={prefersReducedMotion ? undefined : { x: [0, -24, 0], y: [0, -18, 0] }}
        transition={{ duration: 28, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute -bottom-[16%] left-[18%] h-[46vw] w-[46vw] max-h-[460px] max-w-[460px] rounded-full opacity-[0.16] blur-[95px]"
        style={{ background: 'radial-gradient(circle, #3ecfbf 0%, transparent 72%)' }}
        animate={prefersReducedMotion ? undefined : { x: [0, 22, 0], y: [0, -16, 0] }}
        transition={{ duration: 26, repeat: Infinity, ease: 'easeInOut' }}
      />
    </div>
  );
}
