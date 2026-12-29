import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ABOUT_FOCUS_AREAS, SKILLS, TIMELINE } from '../../config';
import FolderFloat from '../FolderFloat';
import { HighlightWord } from '../HighlightWord';

export function AboutPage() {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null);
  const [spread, setSpread] = useState(144);

  // Keep FolderFloat pills cleanly inside the card and viewport on 360px phones
  useEffect(() => {
    const computeSpread = () => {
      const vw = window.innerWidth;
      const safe = Math.floor((Math.min(vw, 500) - 76) / 2);
      setSpread(Math.max(124, Math.min(180, safe)));
    };
    computeSpread();
    window.addEventListener('resize', computeSpread, { passive: true });
    return () => window.removeEventListener('resize', computeSpread);
  }, []);

  return (
    <div className="flex flex-col gap-9 sm:gap-11 pt-3 sm:pt-6">
      {/* Short 2-line intro */}
      <section className="flex flex-col gap-3 max-w-xl">
        <h1 className="type-section">
          About <HighlightWord color="#3ecfbf">me</HighlightWord>
        </h1>
        <p className="type-body line-clamp-2 sm:line-clamp-none">
          Exploring how modern AI tools turn ideas into real apps and games without traditional code.
          Every build is documented step by step so anyone can follow along.
        </p>
      </section>

      {/* 3 small points from config.ts */}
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
              <h2 className="type-card text-[18px]">{item.title}</h2>
              <p className="type-body text-[14px] leading-[1.55] line-clamp-2">{item.description}</p>
            </motion.div>
          ))}
        </section>
      )}

      {/* My Skills — FolderFloat with physics ALWAYS ON and drift={1}, no toggle or slider */}
      {SKILLS.length > 0 && (
        <section
          aria-label="My Skills"
          className="neu-raised overflow-x-clip rounded-[26px] px-4 pt-7 pb-8 sm:px-8"
        >
          <div className="flex flex-col items-center text-center">
            <h2 className="type-section">
              My <HighlightWord color="#8b7cff">skills</HighlightWord>
            </h2>
            <p className="type-body mt-1.5 max-w-sm text-[14px]">
              {selectedSkill ? (
                <>
                  Picked: <strong className="text-[#15204b]">{selectedSkill}</strong>
                </>
              ) : (
                'Tap the folder to float out draggable pills.'
              )}
            </p>
          </div>

          <div className="relative mt-2 flex min-h-[365px] sm:min-h-[385px] items-end justify-center pb-2 pt-[235px] sm:pt-[220px]">
            <FolderFloat
              items={SKILLS}
              label="My Skills"
              sublabel={`${SKILLS.length} skills · tap`}
              trigger="click"
              closeOnSelect={false}
              physics={true}
              drift={1}
              onSelect={(value) => setSelectedSkill(value)}
              folderColor="#6c63f5"
              frontColor="#8b7cff"
              paperColor="#ffffff"
              itemColor="#eef0f7"
              itemTextColor="#15204b"
              labelColor="#ffffff"
              width={184}
              height={130}
              radius={20}
              spread={spread}
              lift={26}
              tilt={6}
              flapAngle={34}
              restAngle={16}
              openDuration={520}
              stagger={45}
              bounce={0.32}
            />
          </div>
        </section>
      )}

      {/* Journey timeline */}
      {TIMELINE.length > 0 && (
        <section aria-label="Journey timeline" className="flex flex-col gap-5">
          <h2 className="type-section">Journey</h2>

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
                    <h3 className="type-card mt-1">{entry.title}</h3>
                    <p className="type-body mt-1.5 text-[14px] leading-[1.55]">{entry.description}</p>
                  </div>
                </motion.li>
              ))}
            </ol>
          </div>
        </section>
      )}
    </div>
  );
}
