import { motion, useReducedMotion } from 'framer-motion';

interface HighlightWordProps {
  children: string;
  color?: string;
}

export function HighlightWord({ children, color = '#8b7cff' }: HighlightWordProps) {
  const prefersReducedMotion = useReducedMotion() ?? false;

  return (
    <span className="relative inline-block font-extrabold">
      <span className="accent-text-animated relative z-10">{children}</span>
      <svg
        aria-hidden="true"
        viewBox="0 0 180 16"
        preserveAspectRatio="none"
        className="pointer-events-none absolute -bottom-[0.06em] left-0 right-0 h-[0.22em] w-full overflow-visible"
      >
        <motion.path
          d="M 2 10 C 48 4, 126 3, 178 9"
          fill="none"
          stroke={color}
          strokeWidth="5"
          strokeLinecap="round"
          strokeOpacity="0.45"
          initial={{ pathLength: prefersReducedMotion ? 1 : 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.72, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
        />
        <motion.path
          d="M 6 12 C 58 8, 130 7, 174 11"
          fill="none"
          stroke="#3ecfbf"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeOpacity="0.72"
          initial={{ pathLength: prefersReducedMotion ? 1 : 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.62, delay: 0.44, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
    </span>
  );
}
