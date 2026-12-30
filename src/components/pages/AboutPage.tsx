import { motion, useReducedMotion } from 'framer-motion';
import { ABOUT_FOCUS_AREAS, TIMELINE } from '../../config';
import { HighlightWord } from '../HighlightWord';

export function AboutPage() {
  const prefersReducedMotion = useReducedMotion() ?? false;

  return (
    <div className="flex flex-col gap-9 sm:gap-11 pt-3 sm:pt-6">
      {/* My Journey moved to the top */}
      {TIMELINE.length > 0 && (
        <section aria-label="My Journey" className="flex flex-col gap-5">
          <h1 className="type-section">
            My <HighlightWord color="#8b7cff">Journey</HighlightWord>
          </h1>

          <div className="relative pl-9 sm:pl-11">
            <div
              aria-hidden="true"
              className="neu-inset-sm absolute top-2 bottom-2 left-[10px] sm:left-[12px] w-2 rounded-full"
            />
            <motion.div
              aria-hidden="true"
              initial={{ scaleY: prefersReducedMotion ? 1 : 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="accent-gradient absolute top-2 bottom-2 left-[11px] sm:left-[13px] w-[6px] origin-top rounded-full"
            />

            <ol className="flex flex-col gap-4 sm:gap-5">
              {TIMELINE.map((entry, idx) => (
                <motion.li
                  key={entry.phase}
                  initial={{ opacity: 0, x: prefersReducedMotion ? 0 : -12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.35 }}
                  transition={{
                    delay: prefersReducedMotion ? 0 : idx * 0.08,
                    duration: 0.44,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="relative"
                >
                  <span
                    aria-hidden="true"
                    className="accent-gradient absolute top-6 -left-[29px] sm:-left-[35px] h-4 w-4 rounded-full ring-4 ring-[#eef0f7]"
                  />

                  <div className="neu-raised rounded-[22px] p-5">
                    <p className="text-xs font-bold text-[#6c63f5]">{entry.phase}</p>
                    <h2 className="type-card mt-1">{entry.title}</h2>
                    <p className="type-body mt-1.5 text-[14px] leading-[1.55]">{entry.description}</p>
                  </div>
                </motion.li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* Previous top section moved below My Journey */}
      <div className="flex flex-col gap-6">
        <section className="flex flex-col gap-3 max-w-xl">
          <h2 className="type-section">
            About <HighlightWord color="#3ecfbf">me</HighlightWord>
          </h2>
          <p className="type-body line-clamp-2 sm:line-clamp-none">
            Exploring how modern AI tools turn ideas into real apps and games without traditional code.
            Every build is documented step by step so anyone can follow along.
          </p>
        </section>

        {ABOUT_FOCUS_AREAS.length > 0 && (
          <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            {ABOUT_FOCUS_AREAS.slice(0, 3).map((item, idx) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.35 }}
                transition={{ delay: idx * 0.07, duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                className="neu-raised flex flex-col gap-1.5 rounded-[22px] p-5"
              >
                <h3 className="type-card text-[18px]">{item.title}</h3>
                <p className="type-body text-[14px] leading-[1.55] line-clamp-2">{item.description}</p>
              </motion.div>
            ))}
          </section>
        )}
      </div>
    </div>
  );
}
