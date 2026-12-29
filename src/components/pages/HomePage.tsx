import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Play } from 'lucide-react';
import {
  CHANNEL_HANDLE,
  CONTACT_CHANNELS_COUNT,
  HERO_TAGLINES,
  HOME_PILLARS,
  HOME_SUBTITLE,
  PROJECTS,
  SKILLS,
  TIMELINE,
  YOUTUBE_LINK,
} from '../../config';
import { TabId } from '../../types';
import { HighlightWord } from '../HighlightWord';
import { CountUp } from '../CountUp';

interface HomePageProps {
  onNavigate: (tab: TabId) => void;
}

function useTypingTagline(phrases: string[], reduced: boolean) {
  const [index, setIndex] = useState(0);
  const [subText, setSubText] = useState(reduced ? phrases[0] : '');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (reduced) {
      setSubText(phrases[0]);
      return;
    }

    const current = phrases[index];
    let timeout: number;

    if (!deleting && subText === current) {
      timeout = window.setTimeout(() => setDeleting(true), 2100);
    } else if (deleting && subText === '') {
      setDeleting(false);
      setIndex((prev) => (prev + 1) % phrases.length);
      return;
    } else {
      const speed = deleting ? 26 : 46;
      timeout = window.setTimeout(() => {
        setSubText(
          deleting ? current.slice(0, subText.length - 1) : current.slice(0, subText.length + 1)
        );
      }, speed);
    }

    return () => window.clearTimeout(timeout);
  }, [subText, deleting, index, phrases, reduced]);

  return subText;
}

export function HomePage({ onNavigate }: HomePageProps) {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const typedText = useTypingTagline(HERO_TAGLINES, prefersReducedMotion);
  const featured = PROJECTS[0];

  const appCount = PROJECTS.filter((p) => p.category === 'Apps').length;
  const appRatio = PROJECTS.length ? appCount / PROJECTS.length : 0.5;
  const ringR = 26;
  const ringC = 2 * Math.PI * ringR;

  const realSummary = [
    { label: 'Showcase builds', value: PROJECTS.length, accent: '#6c63f5' },
    { label: 'Core skills', value: SKILLS.length, accent: '#3ecfbf' },
    { label: 'Timeline chapters', value: TIMELINE.length, accent: '#6ea8fe' },
    { label: 'Social links', value: CONTACT_CHANNELS_COUNT, accent: '#8b7cff' },
  ];

  return (
    <div className="flex flex-col gap-10 sm:gap-14 pt-4 sm:pt-8 lg:pt-10">
      {/* Hero Split */}
      <section className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7 flex flex-col items-start">
          <motion.div
            initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="neu-raised-sm mb-5 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold text-[#4b5578]"
          >
            <span className="h-2 w-2 rounded-full bg-[#3ecfbf]" aria-hidden="true" />
            <span>{CHANNEL_HANDLE}</span>
            <span className="text-[#9aa3c0]" aria-hidden="true">·</span>
            <span>No-code AI studio</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
            className="font-display font-extrabold tracking-[-0.03em] leading-[1.06] text-[#15204b]"
            style={{
              fontSize: 'clamp(2.45rem, 8.2vw, 4.45rem)',
              textWrap: 'balance',
            }}
          >
            Zero Code{' '}
            <HighlightWord color="#8b7cff">YT</HighlightWord>
          </motion.h1>

          {/* Typing tagline */}
          <div className="mt-4 min-h-[2.25rem] flex items-center">
            <p className="text-lg sm:text-xl font-semibold text-[#4b5578] tracking-[-0.01em]">
              <span>{typedText}</span>
              {!prefersReducedMotion && (
                <motion.span
                  aria-hidden="true"
                  className="ml-0.5 inline-block h-[1.05em] w-[2.5px] rounded-full align-middle bg-[#6c63f5]"
                  animate={{ opacity: [1, 1, 0, 0] }}
                  transition={{ duration: 0.9, repeat: Infinity, times: [0, 0.5, 0.51, 1] }}
                />
              )}
            </p>
          </div>

          <motion.p
            initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="mt-3 max-w-xl text-[15px] sm:text-base leading-[1.7] text-[#4b5578]"
          >
            {HOME_SUBTITLE}
          </motion.p>

          {/* Pill CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.32, duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
            className="mt-7 flex flex-wrap items-center gap-3.5 w-full sm:w-auto"
          >
            <a
              href={YOUTUBE_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="neu-btn-accent neu-focus inline-flex min-h-[50px] w-full sm:w-auto items-center justify-center gap-2.5 rounded-full px-7 py-3 text-[15px] font-bold whitespace-nowrap"
            >
              <Play className="h-4 w-4 fill-white" aria-hidden="true" />
              Watch on YouTube
            </a>

            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="neu-btn neu-focus inline-flex min-h-[50px] w-full sm:w-auto items-center justify-center gap-2 rounded-full px-6 py-3 text-[15px] font-semibold whitespace-nowrap cursor-pointer"
            >
              Explore Projects
              <ArrowRight className="h-4 w-4 text-[#6c63f5]" aria-hidden="true" />
            </button>
          </motion.div>
        </div>

        {/* Right Featured Card + Neumorphic Progress Ring */}
        <motion.div
          initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5 flex flex-col gap-5"
        >
          <button
            type="button"
            onClick={() => onNavigate('projects')}
            className="neu-raised group block w-full overflow-hidden rounded-[28px] p-3.5 text-left transition-transform duration-200 hover:-translate-y-1 active:scale-[0.985] cursor-pointer neu-focus"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[20px]">
              <img
                src={featured.image}
                alt={featured.title}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#15204b]/75 via-[#15204b]/15 to-transparent" />
              <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-3">
                <div>
                  <span className="inline-block rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-bold text-[#6c63f5] shadow-sm">
                    {featured.category} · Featured
                  </span>
                  <p className="mt-1.5 font-display text-lg font-bold text-white">
                    {featured.title}
                  </p>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/92 text-[#15204b] shadow-md transition-transform group-hover:translate-x-0.5">
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
            </div>
          </button>

          {/* Neumorphic Build Mix Progress Ring (real ratio from config.ts PROJECTS) */}
          <div className="neu-raised flex items-center justify-between gap-4 rounded-[24px] p-4 sm:p-5">
            <div>
              <p className="text-xs font-semibold text-[#6c63f5]">Showcase mix</p>
              <h2 className="mt-0.5 font-display text-base font-bold text-[#15204b]">
                {appCount} Apps &amp; {PROJECTS.length - appCount} Games
              </h2>
              <p className="mt-0.5 text-xs text-[#4b5578]">
                Calculated directly from your <code className="font-semibold text-[#15204b]">config.ts</code>
              </p>
            </div>

            <div className="neu-inset-sm relative flex h-[68px] w-[68px] shrink-0 items-center justify-center rounded-full">
              <svg width="64" height="64" viewBox="0 0 64 64" className="-rotate-90" aria-hidden="true">
                <circle cx="32" cy="32" r={ringR} fill="none" stroke="#dce0ee" strokeWidth="6" />
                <motion.circle
                  cx="32"
                  cy="32"
                  r={ringR}
                  fill="none"
                  stroke="url(#home-ring-grad)"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={ringC}
                  initial={{ strokeDashoffset: prefersReducedMotion ? ringC * (1 - appRatio) : ringC }}
                  animate={{ strokeDashoffset: ringC * (1 - appRatio) }}
                  transition={{ duration: 0.9, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
                />
                <defs>
                  <linearGradient id="home-ring-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#8b7cff" />
                    <stop offset="100%" stopColor="#3ecfbf" />
                  </linearGradient>
                </defs>
              </svg>
              <span className="absolute font-display text-xs font-extrabold text-[#15204b] tabular-nums">
                {PROJECTS.length}
              </span>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Real config-derived count-up tiles */}
      <section aria-label="Site overview" className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {realSummary.map((item, idx) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ delay: idx * 0.06, duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
            className="neu-raised flex flex-col gap-1 rounded-[22px] p-4 sm:p-5"
          >
            <div className="flex items-center justify-between">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: item.accent }}
                aria-hidden="true"
              />
            </div>
            <p className="mt-1 font-display text-3xl font-extrabold text-[#15204b]">
              <CountUp value={item.value} />
            </p>
            <p className="text-xs font-medium text-[#4b5578]">{item.label}</p>
          </motion.div>
        ))}
      </section>

      {/* Raised neumorphic pillars */}
      <section aria-label="What Zero Code YT builds" className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5">
        {HOME_PILLARS.map((pillar, idx) => (
          <motion.div
            key={pillar.label}
            initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ delay: idx * 0.08, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="neu-raised flex flex-col gap-2 rounded-[24px] p-5 sm:p-6"
          >
            <h2 className="font-display text-base font-bold text-[#15204b]">{pillar.label}</h2>
            <p className="text-sm leading-[1.65] text-[#4b5578]">{pillar.detail}</p>
          </motion.div>
        ))}
      </section>
    </div>
  );
}
