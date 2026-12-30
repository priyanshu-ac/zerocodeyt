import { motion, useReducedMotion } from 'framer-motion';
import { BRAND } from '../config';

/**
 * Highlighted brand lockup for ZeroCode YT:
 * - Clean 40px circular brand image from BRAND.logo (no outer ring/border, small spring-in on load)
 * - Soft tinted pill background behind icon + wordmark so the brand stands out cleanly
 * - Wordmark: "ZeroCode" in bold navy-to-purple gradient + "YT" in glowing purple pill
 * - 10px gap, vertically centered
 */
export function BrandLogo() {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const wordmark = BRAND.wordmarkMain.trim() || BRAND.name;
  const badge = BRAND.wordmarkBadge.trim();
  const logoSrc = (BRAND.logo ?? '').trim();

  return (
    <span className="brand-lockup-pill relative inline-flex items-center gap-[10px] overflow-hidden rounded-full py-1 pl-1.5 pr-3">
      {/* Clean 40px circular brand icon with no border/ring */}
      {logoSrc && (
        <motion.span
          initial={prefersReducedMotion ? false : { scale: 0.55, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : { type: 'spring', stiffness: 420, damping: 20, mass: 0.8 }
          }
          className="brand-logo-wrap relative z-10 h-[40px] w-[40px] shrink-0 overflow-hidden rounded-full"
        >
          <img
            src={logoSrc}
            alt={`${BRAND.name} logo`}
            width={40}
            height={40}
            draggable={false}
            className="h-full w-full rounded-full object-cover object-center"
          />
        </motion.span>
      )}

      {/* Wordmark + glowing YT pill */}
      <motion.span
        initial={{ opacity: prefersReducedMotion ? 1 : 0, x: prefersReducedMotion ? 0 : -6 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.42, delay: prefersReducedMotion ? 0 : 0.16, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 inline-flex items-center gap-1.5"
      >
        <span className="brand-wordmark font-display text-[19px] sm:text-[20px] font-extrabold leading-none tracking-[-0.03em]">
          {wordmark}
        </span>

        {badge && (
          <span className="brand-yt-pill inline-flex items-center justify-center rounded-full px-1.5 py-[3px] text-[10px] font-extrabold leading-none tracking-[0.04em] text-white">
            {badge}
          </span>
        )}
      </motion.span>

      {/* Subtle periodic diagonal shine sweep */}
      {!prefersReducedMotion && (
        <span aria-hidden="true" className="brand-shine-sweep" />
      )}
    </span>
  );
}
