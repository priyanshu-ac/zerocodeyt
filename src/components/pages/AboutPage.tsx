import { motion, useReducedMotion } from 'framer-motion';
import { ABOUT } from '../../config';
import { HighlightWord } from '../HighlightWord';

export function AboutPage() {
  const prefersReducedMotion = useReducedMotion() ?? false;

  const validTimeline = ABOUT.timeline.filter((item) => item && (item.title.trim() || item.description.trim()));
  const validFocus = ABOUT.focusAreas.filter((item) => item && (item.title.trim() || item.description.trim()));
  const hasTimeline = validTimeline.length > 0;

  return (
    <div className="flex flex-col gap-9 sm:gap-11 pt-3 sm:pt-6">
      {/* My Journey at the top with self-drawing gradient line and sliding items */}
      {hasTimeline && (
        <section aria-label="My Journey" className="flex flex-col gap-5">
          <h1 className="type-section">
            {ABOUT.journeyTitle}{' '}
            {ABOUT.journeyHighlight && (
              <HighlightWord color="#8b7cff">{ABOUT.journeyHighlight}</HighlightWord>
            )}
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
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="accent-gradient absolute top-2 bottom-2 left-[11px] sm:left-[13px] w-[6px] origin-top rounded-full"
            />

            <ol className="flex flex-col gap-4 sm:gap-5">
              {validTimeline.map((entry, idx) => (
                <motion.li
                  key={`${entry.phase}-${idx}`}
                  initial={{ opacity: 0, x: prefersReducedMotion ? 0 : -14 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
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
                    {entry.phase && (
                      <p className="text-xs font-bold text-[#6c63f5]">{entry.phase}</p>
                    )}
                    {entry.title && <h2 className="type-card mt-1">{entry.title}</h2>}
                    {entry.description && (
                      <p className="type-body mt-1.5 text-[14px] leading-[1.55]">
                        {entry.description}
                      </p>
                    )}
                  </div>
                </motion.li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* About me intro + focus cards below My Journey */}
      {(ABOUT.introText.trim() || validFocus.length > 0) && (
        <div className="flex flex-col gap-6">
          {ABOUT.introText.trim() && (
            <section className="flex flex-col gap-3 max-w-xl">
              {hasTimeline ? (
                <h2 className="type-section">
                  {ABOUT.introTitle}{' '}
                  {ABOUT.introHighlight && (
                    <HighlightWord color="#3ecfbf">{ABOUT.introHighlight}</HighlightWord>
                  )}
                </h2>
              ) : (
                <h1 className="type-section">
                  {ABOUT.introTitle}{' '}
                  {ABOUT.introHighlight && (
                    <HighlightWord color="#3ecfbf">{ABOUT.introHighlight}</HighlightWord>
                  )}
                </h1>
              )}
              <p className="type-body">{ABOUT.introText}</p>
            </section>
          )}

          {validFocus.length > 0 && (
            <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
              {validFocus.map((item, idx) => (
                <motion.div
                  key={`${item.title}-${idx}`}
                  initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{
                    delay: prefersReducedMotion ? 0 : idx * 0.07,
                    duration: 0.42,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="neu-raised flex flex-col gap-1.5 rounded-[22px] p-5"
                >
                  {item.title && <h3 className="type-card text-[18px]">{item.title}</h3>}
                  {item.description && (
                    <p className="type-body text-[14px] leading-[1.55]">{item.description}</p>
                  )}
                </motion.div>
              ))}
            </section>
          )}
        </div>
      )}
    </div>
  );
}
