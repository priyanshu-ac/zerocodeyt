import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ABOUT_FOCUS_AREAS, ABOUT_TEXT, CHANNEL_NAME, SKILLS, TIMELINE } from '../../config';
import FolderFloat from '../FolderFloat';
import { HighlightWord } from '../HighlightWord';

export function AboutPage() {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const [physicsOn, setPhysicsOn] = useState(true);
  const [drift, setDrift] = useState(0.5);
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null);
  const [spread, setSpread] = useState(148);

  // Keep FolderFloat pills cleanly inside the viewport even on 360px phones
  useEffect(() => {
    const computeSpread = () => {
      const vw = window.innerWidth;
      // Leave generous horizontal padding on narrow screens
      const safe = Math.floor((Math.min(vw, 520) - 56) / 2);
      setSpread(Math.max(132, Math.min(185, safe)));
    };
    computeSpread();
    window.addEventListener('resize', computeSpread, { passive: true });
    return () => window.removeEventListener('resize', computeSpread);
  }, []);

  return (
    <div className="flex flex-col gap-10 sm:gap-12 pt-4 sm:pt-6">
      {/* Intro */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-5">
          <p className="text-xs sm:text-sm font-semibold text-[#6c63f5]">Behind the channel</p>
          <h1
            className="mt-1 font-display font-extrabold tracking-[-0.03em] text-[#15204b]"
            style={{ fontSize: 'clamp(2rem, 6vw, 3.2rem)', textWrap: 'balance' }}
          >
            About <HighlightWord>{CHANNEL_NAME}</HighlightWord>
          </h1>
        </div>

        <motion.div
          initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
          className="neu-raised rounded-[28px] p-6 sm:p-7 lg:col-span-7"
        >
          <p className="text-[15px] sm:text-base leading-[1.75] text-[#4b5578]">{ABOUT_TEXT}</p>
        </motion.div>
      </section>

      {/* Interactive "My Skills" FolderFloat section */}
      <section
        aria-label="My Skills interactive folder"
        className="neu-raised overflow-x-clip rounded-[28px] px-4 py-8 sm:px-8 sm:py-10"
      >
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          {/* Controls column */}
          <div className="flex flex-col gap-5 lg:col-span-5">
            <div>
              <p className="text-xs font-semibold text-[#6c63f5]">Interactive toolkit</p>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold tracking-[-0.02em] text-[#15204b]">
                My <HighlightWord color="#3ecfbf">Skills</HighlightWord>
              </h2>
              <p className="mt-2 text-sm leading-[1.65] text-[#4b5578]">
                Tap the purple folder to pop out draggable skill pills. Drag, toss, or pick any pill.
              </p>
            </div>

            {/* Selected skill inset display */}
            <div className="neu-inset-sm rounded-2xl px-4 py-3 text-sm text-[#4b5578]">
              {selectedSkill ? (
                <span>
                  Selected: <strong className="text-[#15204b]">{selectedSkill}</strong>
                </span>
              ) : (
                <span>Tap a skill pill after opening the folder</span>
              )}
            </div>

            {/* Neumorphic Physics Toggle */}
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm font-semibold text-[#15204b]">Floating physics</span>
              <button
                type="button"
                role="switch"
                aria-checked={physicsOn}
                onClick={() => setPhysicsOn((v) => !v)}
                className="neu-inset-sm relative flex h-8 w-14 items-center rounded-full p-1 cursor-pointer neu-focus"
              >
                <motion.span
                  layout
                  transition={{ type: 'spring', stiffness: 460, damping: 28 }}
                  className={`h-6 w-6 rounded-full shadow-md ${
                    physicsOn ? 'accent-gradient ml-auto' : 'bg-[#d5d9e7] mr-auto'
                  }`}
                />
              </button>
            </div>

            {/* Neumorphic Drift Slider */}
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <label htmlFor="drift-slider" className="text-[#15204b]">
                  Float drift
                </label>
                <span className="tabular-nums text-[#6c63f5]">{Math.round(drift * 100)}%</span>
              </div>
              <input
                id="drift-slider"
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={drift}
                onChange={(e) => setDrift(parseFloat(e.target.value))}
                className="neu-slider"
              />
            </div>
          </div>

          {/* FolderFloat Stage — extra top space so pills float cleanly above folder inside 360px screens */}
          <div className="relative flex min-h-[370px] sm:min-h-[390px] items-end justify-center pb-4 pt-[240px] sm:pt-[220px] lg:col-span-7">
            <FolderFloat
              items={SKILLS}
              label="My Skills"
              sublabel={`${SKILLS.length} skills · tap`}
              trigger="click"
              closeOnSelect={false}
              physics={physicsOn}
              drift={drift}
              onSelect={(value) => setSelectedSkill(value)}
              folderColor="#6c63f5"
              frontColor="#8b7cff"
              paperColor="#ffffff"
              itemColor="#eef0f7"
              itemTextColor="#15204b"
              labelColor="#ffffff"
              width={186}
              height={132}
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
        </div>
      </section>

      {/* Focus areas */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {ABOUT_FOCUS_AREAS.map((item, idx) => (
          <motion.div
            key={item.title}
            initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ delay: idx * 0.08, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="neu-raised flex flex-col gap-2 rounded-[24px] p-5 sm:p-6"
          >
            <h2 className="font-display text-lg font-bold text-[#15204b]">{item.title}</h2>
            <p className="text-sm leading-[1.65] text-[#4b5578]">{item.description}</p>
          </motion.div>
        ))}
      </section>

      {/* Animated journey timeline */}
      <section aria-label="Channel timeline" className="flex flex-col gap-6">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-[-0.02em] text-[#15204b]">
          Journey
        </h2>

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
            transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
            className="accent-gradient absolute top-2 bottom-2 left-[11px] sm:left-[13px] w-[6px] origin-top rounded-full"
          />

          <ol className="flex flex-col gap-5 sm:gap-6">
            {TIMELINE.map((entry, idx) => (
              <motion.li
                key={entry.phase}
                initial={{ opacity: 0, x: prefersReducedMotion ? 0 : -14 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.35 }}
                transition={{
                  delay: prefersReducedMotion ? 0 : idx * 0.08,
                  duration: 0.46,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="relative"
              >
                <span
                  aria-hidden="true"
                  className="accent-gradient absolute top-6 -left-[29px] sm:-left-[35px] h-4 w-4 rounded-full ring-4 ring-[#eef0f7] shadow-md"
                />

                <div className="neu-raised rounded-[24px] p-5 sm:p-6">
                  <p className="text-xs font-bold text-[#6c63f5]">{entry.phase}</p>
                  <h3 className="mt-1 font-display text-lg sm:text-xl font-bold text-[#15204b]">
                    {entry.title}
                  </h3>
                  <p className="mt-2 text-sm sm:text-[15px] leading-[1.65] text-[#4b5578]">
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
