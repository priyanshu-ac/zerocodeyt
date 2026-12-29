import { motion, useReducedMotion } from 'framer-motion';

interface HighlightWordProps {
  children: string;
  color?: string;
}

export function HighlightWord({ children, color = '#8b7cff' }: HighlightWordProps) {
  const prefersReducedMotion = useReducedMotion() ?? false;

  return (
    <span className="font-serif-italic relative inline-block pr-[0.06em] font-semibold text-[#6c63f5]">
      <span className="relative z-10">{children}</span>
      <svg
        aria-hidden="true"
        viewBox="0 0 180 18"
        preserveAspectRatio="none"
        className="pointer-events-none absolute -bottom-[0.04em] left-[-0.04em] right-[-0.04em] h-[0.28em] w-[108%] overflow-visible"
      >
        <motion.path
          d="M 3 12 C 42 5, 118 4, 177 10"
          fill="none"
          stroke={color}
          strokeWidth="6"
          strokeLinecap="round"
          strokeOpacity="0.42"
          initial={{ pathLength: prefersReducedMotion ? 1 : 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.72, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
        />
        <motion.path
          d="M 6 14 C 54 9, 128 8, 174 12"
          fill="none"
          stroke="#3ecfbf"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeOpacity="0.7"
          initial={{ pathLength: prefersReducedMotion ? 1 : 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.62, delay: 0.42, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
    </span>
  );
}
