import { motion, useReducedMotion } from 'framer-motion';
import { BRAND } from '../config';

/**
 * Animated brand lockup for ZeroCode YT:
 * - Compact SVG emblem: play triangle framed inside < > brackets with intro draw animation
 * - Wordmark: "ZeroCode" in bold navy-to-purple gradient + "YT" in glowing purple pill
 * - Subtle periodic shine sweep across the lockup (disabled under prefers-reduced-motion)
 */
export function BrandLogo() {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const wordmark = BRAND.wordmarkMain.trim() || BRAND.name;
  const badge = BRAND.wordmarkBadge.trim();

  return (
    <span className="relative inline-flex items-center gap-2 overflow-hidden rounded-full py-0.5 pr-1">
      {/* Animated < play > logo mark */}
      <span
        aria-hidden="true"
        className="neu-raised-sm relative flex h-8 w-8 shrink-0 items-center justify-center rounded-[11px] bg-[#eef0f7]"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <defs>
            <linearGradient id="zc-mark-grad" x1="2" y1="3" x2="22" y2="21" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#15204b" />
              <stop offset="52%" stopColor="#6c63f5" />
              <stop offset="100%" stopColor="#3ecfbf" />
            </linearGradient>
          </defs>

          {/* Left angle bracket < */}
          <motion.path
            d="M7.2 7.5L3 12L7.2 16.5"
            stroke="url(#zc-mark-grad)"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: prefersReducedMotion ? 1 : 0, opacity: prefersReducedMotion ? 1 : 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          />

          {/* Right angle bracket > */}
          <motion.path
            d="M16.8 7.5L21 12L16.8 16.5"
            stroke="url(#zc-mark-grad)"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: prefersReducedMotion ? 1 : 0, opacity: prefersReducedMotion ? 1 : 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.55, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
          />

          {/* Center play triangle */}
          <motion.path
            d="M10.4 8.9L15.1 12L10.4 15.1Z"
            fill="#6c63f5"
            stroke="#6c63f5"
            strokeWidth="1.2"
            strokeLinejoin="round"
            initial={{ scale: prefersReducedMotion ? 1 : 0.4, opacity: prefersReducedMotion ? 1 : 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{
              delay: prefersReducedMotion ? 0 : 0.32,
              type: 'spring',
              stiffness: 420,
              damping: 20,
            }}
            style={{ transformOrigin: '12px 12px' }}
          />
        </svg>
      </span>

      {/* Wordmark + glowing YT pill */}
      <motion.span
        initial={{ opacity: prefersReducedMotion ? 1 : 0, x: prefersReducedMotion ? 0 : -6 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.42, delay: prefersReducedMotion ? 0 : 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="relative inline-flex items-center gap-1.5"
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
