import { useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  Copy,
  Github,
  Instagram,
  Mail,
  MessageCircle,
  Send,
  Youtube,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import {
  EMAIL,
  GITHUB_LINK,
  INSTAGRAM_LINK,
  TELEGRAM_LINK,
  WHATSAPP_LINK,
  YOUTUBE_LINK,
} from '../../config';
import { HighlightWord } from '../HighlightWord';

interface Ripple {
  id: number;
  x: number;
  y: number;
  size: number;
}

interface SocialLinkItem {
  id: string;
  label: string;
  handle: string;
  href: string;
  icon: LucideIcon;
  accent: string;
  external: boolean;
}

const SOCIAL_LINKS: SocialLinkItem[] = [
  {
    id: 'youtube',
    label: 'YouTube',
    handle: 'Watch full AI builds',
    href: YOUTUBE_LINK,
    icon: Youtube,
    accent: '#6c63f5',
    external: true,
  },
  {
    id: 'telegram',
    label: 'Telegram',
    handle: 'Community & updates',
    href: TELEGRAM_LINK,
    icon: Send,
    accent: '#6ea8fe',
    external: true,
  },
  {
    id: 'instagram',
    label: 'Instagram',
    handle: 'Short clips & previews',
    href: INSTAGRAM_LINK,
    icon: Instagram,
    accent: '#8b7cff',
    external: true,
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    handle: 'Channel broadcasts',
    href: WHATSAPP_LINK,
    icon: MessageCircle,
    accent: '#3ecfbf',
    external: true,
  },
  {
    id: 'github',
    label: 'GitHub',
    handle: 'Shared builds & repos',
    href: GITHUB_LINK,
    icon: Github,
    accent: '#15204b',
    external: true,
  },
  {
    id: 'email',
    label: 'Email',
    handle: EMAIL,
    href: `mailto:${EMAIL}`,
    icon: Mail,
    accent: '#6c63f5',
    external: false,
  },
];

interface FloatingContactButtonProps {
  item: SocialLinkItem;
  index: number;
}

function FloatingContactButton({ item, index }: FloatingContactButtonProps) {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const Icon = item.icon;

  const spawnRipple = (e: ReactPointerEvent<HTMLAnchorElement>) => {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 1.4;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = Date.now() + Math.random();

    setRipples((prev) => [...prev.slice(-2), { id, x, y, size }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 580);
  };

  return (
    <motion.a
      href={item.href}
      target={item.external ? '_blank' : undefined}
      rel={item.external ? 'noopener noreferrer' : undefined}
      onPointerDown={spawnRipple}
      initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 28, scale: prefersReducedMotion ? 1 : 0.92 }}
      animate={{
        opacity: 1,
        y: prefersReducedMotion ? 0 : [0, -3, 0],
        scale: 1,
      }}
      transition={{
        opacity: { duration: 0.4, delay: prefersReducedMotion ? 0 : index * 0.05 },
        scale: {
          type: 'spring',
          stiffness: 340,
          damping: 18,
          delay: prefersReducedMotion ? 0 : index * 0.05,
        },
        y: prefersReducedMotion
          ? { duration: 0 }
          : {
              duration: 3.4 + (index % 3) * 0.5,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: index * 0.25,
            },
      }}
      whileHover={prefersReducedMotion ? undefined : { y: -5, scale: 1.02 }}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
      className="neu-btn neu-focus group relative flex min-h-[78px] items-center justify-between gap-4 overflow-hidden rounded-full px-5 py-3.5 sm:px-6"
    >
      {/* Soft tinted expanding tap ripple */}
      {ripples.map((r) => (
        <motion.span
          key={r.id}
          aria-hidden="true"
          initial={{ scale: 0, opacity: 0.3 }}
          animate={{ scale: 1, opacity: 0 }}
          transition={{ duration: 0.56, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none absolute rounded-full"
          style={{
            backgroundColor: item.accent,
            width: r.size,
            height: r.size,
            left: r.x - r.size / 2,
            top: r.y - r.size / 2,
          }}
        />
      ))}

      <div className="relative z-10 flex items-center gap-3.5 min-w-0">
        <span
          className="neu-inset-sm flex h-12 w-12 shrink-0 items-center justify-center rounded-full transition-transform duration-200 group-hover:scale-105"
          style={{ color: item.accent }}
        >
          <Icon className="h-5 w-5" strokeWidth={2.1} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="font-display text-base sm:text-lg font-bold text-[#15204b]">
            {item.label}
          </h2>
          <p className="truncate text-xs sm:text-sm text-[#4b5578]">{item.handle}</p>
        </div>
      </div>

      <span className="neu-raised-sm relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#15204b] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
      </span>
    </motion.a>
  );
}

export function ContactPage() {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked silently
    }
  };

  return (
    <div className="flex flex-col gap-8 sm:gap-10 pt-4 sm:pt-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs sm:text-sm font-semibold text-[#6c63f5]">Stay connected</p>
          <h1
            className="mt-1 font-display font-extrabold tracking-[-0.03em] text-[#15204b]"
            style={{ fontSize: 'clamp(2rem, 6vw, 3.2rem)', textWrap: 'balance' }}
          >
            Say <HighlightWord color="#6ea8fe">hello</HighlightWord>
          </h1>
          <p className="mt-2 max-w-xl text-sm sm:text-[15px] leading-[1.65] text-[#4b5578]">
            Reach out for collaborations, build ideas, or follow along across every channel.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopyEmail}
          className={`neu-focus inline-flex min-h-[46px] w-fit items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold cursor-pointer ${
            copied ? 'neu-inset-sm text-[#15204b]' : 'neu-btn text-[#15204b]'
          }`}
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-[#3ecfbf]" aria-hidden="true" />
              Email copied
            </>
          ) : (
            <>
              <Copy className="h-4 w-4 text-[#6c63f5]" aria-hidden="true" />
              Copy email
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
        {SOCIAL_LINKS.map((item, idx) => (
          <FloatingContactButton key={item.id} item={item} index={idx} />
        ))}
      </div>
    </div>
  );
}
