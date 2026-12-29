import { motion, useReducedMotion } from 'framer-motion';
import { ABOUT_FOCUS_AREAS, ABOUT_TEXT, CHANNEL_NAME, TIMELINE } from '../../config';

export function AboutPage() {
  const prefersReducedMotion = useReducedMotion() ?? false;

  return (
    <div className="flex flex-col gap-10 sm:gap-12 pt-3 sm:pt-6">
      {/* Header + intro card */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-5">
          <p className="text-xs sm:text-sm font-medium text-[#b49cff]">Behind the channel</p>
          <h1
            className="mt-1 font-display font-bold tracking-[-0.025em] text-white"
            style={{ fontSize: 'clamp(2rem, 6vw, 3.2rem)', textWrap: 'balance' }}
          >
            About {CHANNEL_NAME}
          </h1>
        </div>

        <motion.div
          initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="glass-surface rounded-[26px] p-6 sm:p-7 lg:col-span-7"
        >
          <p className="text-[15px] sm:text-base leading-[1.75] text-[#d5d0eb]">
            {ABOUT_TEXT}
          </p>
        </motion.div>
      </section>

      {/* Focus areas */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-3 border-y border-white/10 py-8">
        {ABOUT_FOCUS_AREAS.map((item, idx) => (
          <motion.div
            key={item.title}
            initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ delay: idx * 0.08, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col gap-2"
          >
            <h2 className="font-display text-lg font-semibold text-white">{item.title}</h2>
            <p className="text-sm leading-[1.65] text-[#b4afd1]">{item.description}</p>
          </motion.div>
        ))}
      </section>

      {/* Animated journey timeline */}
      <section aria-label="Channel timeline" className="flex flex-col gap-6">
        <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-white">
          Journey
        </h2>

        <div className="relative pl-8 sm:pl-10">
          {/* Background thin rail */}
          <div
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-[11px] sm:left-[13px] w-px bg-white/12"
          />

          {/* Animated glowing gradient progress rail */}
          <motion.div
            aria-hidden="true"
            initial={{ scaleY: prefersReducedMotion ? 1 : 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
            className="accent-gradient absolute top-2 bottom-2 left-[11px] sm:left-[13px] w-[2px] -translate-x-[0.5px] origin-top rounded-full shadow-[0_0_12px_rgba(124,92,255,0.65)]"
          />

          <ol className="flex flex-col gap-5 sm:gap-6">
            {TIMELINE.map((entry, idx) => (
              <motion.li
                key={entry.phase}
                initial={{ opacity: 0, x: prefersReducedMotion ? 0 : -14, y: prefersReducedMotion ? 0 : 12 }}
                whileInView={{ opacity: 1, x: 0, y: 0 }}
                viewport={{ once: true, amount: 0.35 }}
                transition={{
                  delay: prefersReducedMotion ? 0 : idx * 0.1,
                  duration: 0.48,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="relative"
              >
                {/* Node dot centered directly on timeline rail */}
                <span
                  aria-hidden="true"
                  className="accent-gradient absolute top-6 -left-[25px] sm:-left-[31px] h-2.5 w-2.5 rounded-full ring-4 ring-[#0b0820] shadow-[0_0_12px_rgba(180,156,255,0.8)]"
                />

                <div className="glass-surface rounded-[22px] p-5 sm:p-6 transition-colors hover:border-white/22">
                  <p className="text-xs font-medium text-[#b49cff]">{entry.phase}</p>
                  <h3 className="mt-1 font-display text-lg sm:text-xl font-semibold text-white">
                    {entry.title}
                  </h3>
                  <p className="mt-2 text-sm sm:text-[15px] leading-[1.65] text-[#b4afd1]">
                    {entry.description}
                  </p>
                </div>
              </motion.li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}
