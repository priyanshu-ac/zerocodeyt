import { useEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Gamepad2, Play, Smartphone, Sparkles } from 'lucide-react';
import { HERO, HERO_TAGLINES, SKILLS_SECTION, videos } from '../../config';
import { TabId } from '../../types';
import { HighlightWord } from '../HighlightWord';
import { VideoCarousel, extractYouTubeId } from '../VideoCarousel';
import FolderFloat from '../FolderFloat';

interface HomePageProps {
  onNavigate: (tab: TabId) => void;
}

interface Ripple {
  id: number;
  x: number;
  y: number;
  size: number;
}

function useTypewriter(phrases: string[], reduced: boolean) {
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [text, setText] = useState(reduced ? (phrases[0] ?? '') : '');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!phrases.length) return;
    if (reduced) {
      setText(phrases[0]);
      return;
    }

    const current = phrases[phraseIdx % phrases.length] ?? '';
    let delay: number;

    if (!deleting && text === current) {
      delay = 1900;
      const t = window.setTimeout(() => setDeleting(true), delay);
      return () => window.clearTimeout(t);
    }

    if (deleting && text === '') {
      setDeleting(false);
      setPhraseIdx((i) => (i + 1) % phrases.length);
      return;
    }

    delay = deleting ? 26 : 44;
    const t = window.setTimeout(() => {
      setText(deleting ? current.slice(0, text.length - 1) : current.slice(0, text.length + 1));
    }, delay);

    return () => window.clearTimeout(t);
  }, [text, deleting, phraseIdx, phrases, reduced]);

  return text;
}

export function HomePage({ onNavigate }: HomePageProps) {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const heroRef = useRef<HTMLElement>(null);
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null);
  const [spread, setSpread] = useState(140);

  const validTaglines = useMemo(
    () => HERO_TAGLINES.map((line) => line.trim()).filter(Boolean),
    []
  );
  const validSkills = useMemo(
    () => SKILLS_SECTION.items.map((item) => item.trim()).filter(Boolean),
    []
  );
  const typedLine = useTypewriter(validTaglines, prefersReducedMotion);
  const hasVideos = videos.some((v) => Boolean(v?.url && extractYouTubeId(v.url)));
  const hasPrimaryCta = Boolean(HERO.primaryCta.trim() && HERO.primaryCtaLink.trim());
  const hasSecondaryCta = Boolean(HERO.secondaryCta.trim());

  // Keep compact FolderFloat pills strictly within 140px spread and inside 360px/390px cards
  useEffect(() => {
    const computeSpread = () => {
      const vw = window.innerWidth;
      const safe = Math.floor((Math.min(vw, 500) - 84) / 2);
      setSpread(Math.max(118, Math.min(140, safe)));
    };
    computeSpread();
    window.addEventListener('resize', computeSpread, { passive: true });
    return () => window.removeEventListener('resize', computeSpread);
  }, []);

  // Subtle hero scroll parallax
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const iconParallaxA = useTransform(scrollYProgress, [0, 1], prefersReducedMotion ? [0, 0] : [0, -28]);
  const iconParallaxB = useTransform(scrollYProgress, [0, 1], prefersReducedMotion ? [0, 0] : [0, 24]);

  const spawnRipple = (e: ReactPointerEvent<HTMLAnchorElement>) => {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 1.45;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = Date.now() + Math.random();
    setRipples((prev) => [...prev.slice(-2), { id, x, y, size }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 560);
  };

  const wordRise = (delay: number) => ({
    initial: {
      opacity: 0,
      y: prefersReducedMotion ? 0 : 20,
      filter: prefersReducedMotion ? 'none' : 'blur(8px)',
    },
    animate: {
      opacity: 1,
      y: 0,
      filter: 'blur(0px)',
    },
    transition: {
      delay: prefersReducedMotion ? 0 : delay,
      type: 'spring' as const,
      stiffness: 290,
      damping: 24,
    },
  });

  const springChip = (delay: number, tint: string) => ({
    initial: { scale: prefersReducedMotion ? 1 : 0.88, opacity: 0 },
    animate: { scale: 1, opacity: 1 },
    transition: {
      delay: prefersReducedMotion ? 0 : delay,
      type: 'spring' as const,
      stiffness: 420,
      damping: 16,
    },
    className: `inline-block rounded-[12px] px-2 py-0.5 ${tint}`,
  });

  const folderSublabel =
    SKILLS_SECTION.folderSublabel.trim() || `${validSkills.length} skills · tap`;

  return (
    <div className="flex flex-col pt-3 sm:pt-7">
      {/* Redesigned Hero with Bricolage Grotesque 800, 3-line balanced heading, floating neumorphic icons */}
      <section ref={heroRef} className="relative flex flex-col items-start max-w-2xl">
        {/* Floating neumorphic icon badges anchored in open space beside Line 2 — never covering text */}
        {!prefersReducedMotion && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-0">
            <motion.div
              style={{ y: iconParallaxA }}
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.42, type: 'spring', stiffness: 320, damping: 20 }}
              className="absolute top-[50px] right-1 sm:top-0 sm:-right-10"
            >
              <motion.div
                animate={{ y: [0, -6, 0], rotate: [-8, -2, -8] }}
                transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
                className="neu-raised-sm flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-2xl text-[#6c63f5]"
              >
                <Gamepad2 className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={2.1} />
              </motion.div>
            </motion.div>

            <motion.div
              style={{ y: iconParallaxB }}
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.52, type: 'spring', stiffness: 320, damping: 20 }}
              className="absolute top-[54px] right-[58px] sm:top-[64px] sm:-right-24"
            >
              <motion.div
                animate={{ y: [0, 6, 0], rotate: [8, 14, 8] }}
                transition={{ duration: 6.2, repeat: Infinity, ease: 'easeInOut' }}
                className="neu-raised-sm flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-2xl text-[#3ecfbf]"
              >
                <Smartphone className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={2.2} />
              </motion.div>
            </motion.div>

            <motion.div
              style={{ y: iconParallaxA }}
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.62, type: 'spring', stiffness: 320, damping: 20 }}
              className="absolute top-[102px] right-2 sm:top-2 sm:right-[14%]"
            >
              <motion.div
                animate={{ y: [0, -5, 0], rotate: [0, 12, 0] }}
                transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
                className="neu-inset-sm flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full text-[#6ea8fe]"
              >
                <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={2.2} />
              </motion.div>
            </motion.div>

            <motion.div
              style={{ y: iconParallaxB }}
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.7, type: 'spring', stiffness: 320, damping: 20 }}
              className="hidden sm:flex absolute bottom-8 -right-12"
            >
              <motion.div
                animate={{ y: [0, -6, 0], scale: [1, 1.06, 1] }}
                transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
                className="neu-raised-sm flex h-11 w-11 items-center justify-center rounded-full text-[#8b7cff]"
              >
                <Play className="h-4 w-4 translate-x-[1px] fill-[#8b7cff]" />
              </motion.div>
            </motion.div>
          </div>
        )}

        {/* Balanced 3-line Bricolage Grotesque 800 heading */}
        <h1
          className="relative z-10 font-display font-extrabold tracking-[-0.03em] text-[#15204b]"
          style={{ fontSize: 'clamp(31px, 8.7vw, 54px)', lineHeight: 1.1 }}
        >
          {/* Line 1 */}
          <span className="block whitespace-nowrap">
            <motion.span {...wordRise(0.05)} className="inline-block">
              <motion.span {...springChip(0.18, 'bg-[#8b7cff]/14 text-[#15204b] !px-1.5')}>
                {HERO.line1Word1}
              </motion.span>
            </motion.span>{' '}
            <motion.span {...wordRise(0.13)} className="inline-block">
              {HERO.line1Middle}
            </motion.span>{' '}
            <motion.span {...wordRise(0.2)} className="inline-block">
              <motion.span {...springChip(0.3, 'bg-[#3ecfbf]/18 text-[#15204b] !px-1.5')}>
                {HERO.line1Word2}
              </motion.span>
              <span>{HERO.line1End}</span>
            </motion.span>
          </span>

          {/* Line 2 */}
          <span className="block mt-1">
            <motion.span {...wordRise(0.28)} className="inline-block">
              {HERO.line2}
            </motion.span>
          </span>

          {/* Line 3 */}
          <span className="block mt-0.5 whitespace-nowrap">
            <motion.span {...wordRise(0.36)} className="inline-block">
              <HighlightWord color="#8b7cff">{HERO.line3Highlight}</HighlightWord>
              <span className="text-[#15204b]">{HERO.line3End}</span>
            </motion.span>
          </span>
        </h1>

        {/* Typewriter with reserved height so layout never jumps */}
        {validTaglines.length > 0 && (
          <div className="relative z-10 mt-4 flex min-h-[3.2rem] w-full max-w-md items-start">
            <p className="text-[15px] font-medium leading-[1.6] text-[#4b5578]">
              <span>{typedLine}</span>
              {!prefersReducedMotion && (
                <motion.span
                  aria-hidden="true"
                  className="ml-0.5 inline-block h-[1.05em] w-[2px] rounded-full align-middle bg-[#6c63f5]"
                  animate={{ opacity: [1, 1, 0, 0] }}
                  transition={{ duration: 0.85, repeat: Infinity, times: [0, 0.5, 0.51, 1] }}
                />
              )}
            </p>
          </div>
        )}

        {/* Actions: pulse + shine sweep primary CTA & moving-arrow text link */}
        {(hasPrimaryCta || hasSecondaryCta) && (
          <motion.div
            initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.48, type: 'spring', stiffness: 300, damping: 24 }}
            className="relative z-10 mt-4 flex flex-wrap items-center gap-x-5 gap-y-2.5"
          >
            {hasPrimaryCta && (
              <a
                href={HERO.primaryCtaLink}
                target="_blank"
                rel="noopener noreferrer"
                onPointerDown={spawnRipple}
                className="neu-btn-accent cta-pulse neu-focus group relative inline-flex min-h-[48px] items-center justify-center gap-2.5 overflow-hidden rounded-full px-6 py-2.5 text-[15px] font-bold whitespace-nowrap"
              >
                <span aria-hidden="true" className="cta-shine-sweep" />
                {ripples.map((r) => (
                  <motion.span
                    key={r.id}
                    aria-hidden="true"
                    initial={{ scale: 0, opacity: 0.35 }}
                    animate={{ scale: 1, opacity: 0 }}
                    transition={{ duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
                    className="pointer-events-none absolute rounded-full bg-white/45"
                    style={{
                      width: r.size,
                      height: r.size,
                      left: r.x - r.size / 2,
                      top: r.y - r.size / 2,
                    }}
                  />
                ))}
                <Play className="relative z-10 h-4 w-4 fill-white transition-transform duration-200 group-hover:scale-110" aria-hidden="true" />
                <span className="relative z-10">{HERO.primaryCta}</span>
              </a>
            )}

            {hasSecondaryCta && (
              <button
                type="button"
                onClick={() => onNavigate('projects')}
                className="inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-bold text-[#15204b] transition-colors hover:text-[#6c63f5] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b7cff]/60 rounded-lg"
              >
                <span>{HERO.secondaryCta}</span>
                <motion.span
                  className="inline-flex"
                  animate={prefersReducedMotion ? undefined : { x: [0, 4, 0] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <ArrowRight className="h-4 w-4 text-[#6c63f5]" aria-hidden="true" />
                </motion.span>
              </button>
            )}
          </motion.div>
        )}
      </section>

      {/* Videos carousel (gap under hero buttons is tightly ~20px) — hidden if no valid links */}
      {hasVideos && (
        <motion.section
          aria-label="Latest videos"
          initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.56, type: 'spring', stiffness: 280, damping: 24 }}
          className="mt-5"
        >
          <VideoCarousel items={videos} />
        </motion.section>
      )}

      {/* Compact My Skills FolderFloat — 140x100px, spread <= 140px, physics always on, no controls */}
      {validSkills.length > 0 && (
        <motion.section
          aria-label={SKILLS_SECTION.folderLabel || 'My Skills'}
          initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ type: 'spring', stiffness: 280, damping: 24 }}
          className={`${hasVideos ? 'mt-6' : 'mt-5'} neu-raised overflow-x-clip rounded-[24px] px-3 pt-4 pb-5 sm:px-6`}
        >
          <div className="flex flex-col items-center text-center">
            <h2 className="font-display text-[22px] font-extrabold tracking-[-0.02em] text-[#15204b]">
              {SKILLS_SECTION.title}{' '}
              {SKILLS_SECTION.highlight && (
                <HighlightWord color="#3ecfbf">{SKILLS_SECTION.highlight}</HighlightWord>
              )}
            </h2>
            <p className="mt-0.5 text-[12.5px] font-medium text-[#4b5578]">
              {selectedSkill ? (
                <>
                  {SKILLS_SECTION.pickedPrefix}{' '}
                  <strong className="text-[#15204b]">{selectedSkill}</strong>
                </>
              ) : (
                SKILLS_SECTION.helperText
              )}
            </p>
          </div>

          {/* Tight vertical room tuned for 28px pills & 36px rows so pills never touch videos or clip */}
          <div className="relative mt-1 flex min-h-[260px] sm:min-h-[246px] items-end justify-center pb-1 pt-[148px] sm:pt-[134px]">
            <FolderFloat
              items={validSkills}
              label={SKILLS_SECTION.folderLabel}
              sublabel={folderSublabel}
              trigger="click"
              closeOnSelect={false}
              closeOnBlur={false}
              physics={true}
              drift={1}
              onSelect={(value) => setSelectedSkill(value)}
              folderColor="#6c63f5"
              frontColor="#8b7cff"
              paperColor="#ffffff"
              itemColor="#eef0f7"
              itemTextColor="#15204b"
              labelColor="#ffffff"
              width={140}
              height={100}
              radius={16}
              spread={spread}
              lift={16}
              tilt={5}
              flapAngle={34}
              restAngle={16}
              openDuration={500}
              stagger={38}
              bounce={0.3}
            />
          </div>
        </motion.section>
      )}
    </div>
  );
}
