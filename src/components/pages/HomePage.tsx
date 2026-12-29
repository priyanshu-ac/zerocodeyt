import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Play } from 'lucide-react';
import {
  CHANNEL_HANDLE,
  HERO_TAGLINES,
  HOME_PILLARS,
  HOME_SUBTITLE,
  PROJECTS,
  YOUTUBE_LINK,
} from '../../config';
import { TabId } from '../../types';

interface HomePageProps {
  onNavigate: (tab: TabId) => void;
}

const HEADLINE_WORD_1 = 'Zero Code';
const HEADLINE_WORD_2 = 'YT';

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

  const letterVariants = {
    hidden: { opacity: 0, y: prefersReducedMotion ? 0 : 28, rotateX: prefersReducedMotion ? 0 : -40 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      rotateX: 0,
      transition: {
        delay: prefersReducedMotion ? 0 : 0.08 + i * 0.042,
        type: 'spring' as const,
        stiffness: 340,
        damping: 22,
      },
    }),
  };

  return (
    <div className="relative flex flex-col gap-12 sm:gap-16">
      {/* Hero section */}
      <section className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12 pt-4 sm:pt-8 lg:pt-12">
        {/* Subtle floating translucent glass shapes */}
        {!prefersReducedMotion && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-visible -z-10">
            <motion.div
              className="absolute -top-4 right-2 sm:right-12 h-20 w-20 sm:h-28 sm:w-28 rounded-3xl border border-white/12 bg-white/[0.03] backdrop-blur-md"
              animate={{ y: [0, -14, 0], rotate: [12, 18, 12] }}
              transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
            />
            <motion.div
              className="absolute top-36 -left-4 sm:left-2 h-14 w-14 rounded-full border border-[#b49cff]/25 bg-[#7c5cff]/10"
              animate={{ y: [0, 12, 0], x: [0, 6, 0] }}
              transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
            />
            <motion.div
              className="hidden sm:block absolute -bottom-6 right-[42%] h-16 w-16 rounded-2xl border border-teal-300/20 bg-teal-400/[0.04] backdrop-blur-sm"
              animate={{ y: [0, -10, 0], rotate: [-14, -6, -14] }}
              transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
            />
          </div>
        )}

        {/* Left / primary column */}
        <div className="lg:col-span-7 flex flex-col items-start">
          <motion.p
            initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="mb-4 text-xs sm:text-sm font-medium tracking-[0.04em] text-[#b49cff]"
          >
            {CHANNEL_HANDLE}
            <span className="mx-2 text-white/30" aria-hidden="true">·</span>
            <span className="text-white/65">No-code AI studio</span>
          </motion.p>

          {/* Letter-by-letter animated hero headline */}
          <h1
            className="font-display font-bold tracking-[-0.03em] leading-[1.03] text-white"
            style={{
              fontSize: 'clamp(2.85rem, 9.5vw, 5.1rem)',
              textWrap: 'balance',
              perspective: 600,
            }}
            aria-label="Zero Code YT"
          >
            <span className="inline-flex flex-wrap">
              {HEADLINE_WORD_1.split('').map((char, idx) => (
                <motion.span
                  key={`w1-${idx}`}
                  custom={idx}
                  initial="hidden"
                  animate="visible"
                  variants={letterVariants}
                  className="inline-block"
                  style={{ whiteSpace: char === ' ' ? 'pre' : 'normal' }}
                >
                  {char}
                </motion.span>
              ))}
              <span className="inline-block w-3 sm:w-4" aria-hidden="true" />
              <span className="inline-flex">
                {HEADLINE_WORD_2.split('').map((char, idx) => (
                  <motion.span
                    key={`w2-${idx}`}
                    custom={HEADLINE_WORD_1.length + 1 + idx}
                    initial="hidden"
                    animate="visible"
                    variants={letterVariants}
                    className="accent-text-gradient inline-block"
                  >
                    {char}
                  </motion.span>
                ))}
              </span>
            </span>
          </h1>

          {/* Typing effect tagline */}
          <div className="mt-5 min-h-[2.25rem] sm:min-h-[2.5rem] flex items-center">
            <p className="font-display text-lg sm:text-2xl font-medium text-white/90 tracking-[-0.01em]">
              <span>{typedText}</span>
              {!prefersReducedMotion && (
                <motion.span
                  aria-hidden="true"
                  className="ml-0.5 inline-block h-[1.05em] w-[2px] align-middle bg-[#b49cff]"
                  animate={{ opacity: [1, 1, 0, 0] }}
                  transition={{ duration: 0.9, repeat: Infinity, times: [0, 0.5, 0.51, 1] }}
                />
              )}
            </p>
          </div>

          <motion.p
            initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="mt-4 max-w-xl text-[15px] sm:text-base leading-[1.68] text-[#b9b4d4]"
          >
            {HOME_SUBTITLE}
          </motion.p>

          {/* Primary + secondary CTA buttons */}
          <motion.div
            initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.42, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="mt-8 flex flex-wrap items-center gap-3.5 w-full sm:w-auto"
          >
            <motion.a
              href={YOUTUBE_LINK}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={prefersReducedMotion ? undefined : { scale: 1.03, y: -1 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
              className="accent-gradient relative inline-flex items-center justify-center gap-2.5 rounded-2xl px-6 py-3.5 min-h-[48px] w-full sm:w-auto text-[15px] font-semibold text-white whitespace-nowrap shadow-[0_12px_32px_-6px_rgba(124,92,255,0.68),0_0_24px_-4px_rgba(180,156,255,0.45)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b49cff]"
            >
              <Play className="h-4 w-4 fill-white" aria-hidden="true" />
              Watch on YouTube
            </motion.a>

            <motion.button
              type="button"
              onClick={() => onNavigate('projects')}
              whileHover={prefersReducedMotion ? undefined : { scale: 1.02 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
              className="glass-surface inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3.5 min-h-[48px] w-full sm:w-auto text-[15px] font-medium text-white/90 hover:text-white transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b49cff]/70"
            >
              Explore Projects
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </motion.button>
          </motion.div>
        </div>

        {/* Right / visual spotlight column (visible gracefully on both phone & desktop) */}
        <motion.div
          initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 22, scale: prefersReducedMotion ? 1 : 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.36, duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5"
        >
          <motion.button
            type="button"
            onClick={() => onNavigate('projects')}
            whileHover={prefersReducedMotion ? undefined : { y: -4, scale: 1.01 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
            className="glass-surface group block w-full overflow-hidden rounded-[26px] p-3 text-left transition-shadow hover:shadow-[0_24px_48px_-18px_rgba(124,92,255,0.45)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b49cff]/70"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[18px] bg-gradient-to-br from-[#281b56] via-[#131036] to-[#0f2933]">
              <img
                src={featured.image}
                alt={featured.title}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b0820]/80 via-[#0b0820]/20 to-transparent" />
              <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-3">
                <div>
                  <p className="text-[12px] text-[#d7cbff]/85">
                    {featured.category}
                    <span className="mx-1.5 opacity-50" aria-hidden="true">·</span>
                    Featured showcase
                  </p>
                  <p className="font-display text-lg font-semibold text-white">
                    {featured.title}
                  </p>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md transition-transform group-hover:translate-x-0.5">
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
            </div>
          </motion.button>
        </motion.div>
      </section>

      {/* Clean unboxed editorial pillars strip */}
      <section aria-label="What Zero Code YT builds" className="border-t border-white/10 pt-8 sm:pt-10">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3 sm:gap-8">
          {HOME_PILLARS.map((pillar, idx) => (
            <motion.div
              key={pillar.label}
              initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{ delay: idx * 0.08, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col gap-1.5"
            >
              <h2 className="font-display text-base font-semibold text-white">
                {pillar.label}
              </h2>
              <p className="text-sm leading-[1.6] text-[#a9a3c7]">{pillar.detail}</p>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
