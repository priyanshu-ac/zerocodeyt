import { useMemo, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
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
    }, 560);
  };

  return (
    <motion.a
      href={item.href}
      target={item.external ? '_blank' : undefined}
      rel={item.external ? 'noopener noreferrer' : undefined}
      onPointerDown={spawnRipple}
      initial={{
        opacity: 0,
        y: prefersReducedMotion ? 0 : 28,
        scale: prefersReducedMotion ? 1 : 0.9,
      }}
      animate={{
        opacity: 1,
        y: 0,
        scale: 1,
      }}
      transition={{
        opacity: { duration: 0.34, delay: prefersReducedMotion ? 0 : index * 0.06 },
        y: {
          type: 'spring',
          stiffness: 320,
          damping: 20,
          delay: prefersReducedMotion ? 0 : index * 0.06,
        },
        scale: {
          type: 'spring',
          stiffness: 340,
          damping: 19,
          delay: prefersReducedMotion ? 0 : index * 0.06,
        },
      }}
      whileHover={prefersReducedMotion ? undefined : { y: -4, scale: 1.015 }}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.965 }}
      className="neu-btn neu-focus group relative flex min-h-[72px] items-center justify-between gap-3 overflow-hidden rounded-full px-4 py-3 sm:px-6"
    >
      {ripples.map((r) => (
        <motion.span
          key={r.id}
          aria-hidden="true"
          initial={{ scale: 0, opacity: 0.3 }}
          animate={{ scale: 1, opacity: 0 }}
          transition={{ duration: 0.54, ease: [0.16, 1, 0.3, 1] }}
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

      <div className="relative z-10 flex items-center gap-3 min-w-0">
        <motion.span
          whileHover={prefersReducedMotion ? undefined : { rotate: -8, scale: 1.08 }}
          transition={{ type: 'spring', stiffness: 420, damping: 18 }}
          className="neu-inset-sm flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
          style={{ color: item.accent }}
        >
          <Icon className="h-5 w-5" strokeWidth={2.1} aria-hidden="true" />
        </motion.span>
        <div className="min-w-0">
          <h2 className="type-card text-[18px] leading-[1.2]">{item.label}</h2>
          <p className="truncate text-[13px] font-medium text-[#4b5578]">{item.handle}</p>
        </div>
      </div>

      <span className="neu-raised-sm relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#15204b] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
      </span>
    </motion.a>
  );
}

function AnimatedTick() {
  return (
    <svg width="16" height="16" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <motion.path
        d="M3.5 9.5L7.2 13.2L14.5 5.2"
        stroke="#3ecfbf"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
      />
    </svg>
  );
}

export function ContactPage() {
  const [copied, setCopied] = useState(false);

  const links = useMemo(() => {
    const raw: SocialLinkItem[] = [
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
        href: EMAIL ? `mailto:${EMAIL}` : '',
        icon: Mail,
        accent: '#6c63f5',
        external: false,
      },
    ];
    return raw.filter((item) => Boolean(item.href && item.href.trim()));
  }, []);

  const handleCopyEmail = async () => {
    if (!EMAIL) return;
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked silently
    }
  };

  return (
    <div className="flex flex-col gap-7 sm:gap-9 pt-3 sm:pt-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="type-section">
            Say <HighlightWord color="#6ea8fe">hello</HighlightWord>
          </h1>
          <p className="type-body mt-2 max-w-md">
            Follow along or reach out on any channel below.
          </p>
        </div>

        {EMAIL && (
          <motion.button
            type="button"
            onClick={handleCopyEmail}
            whileTap={{ scale: 0.96 }}
            className={`neu-focus inline-flex min-h-[44px] w-fit items-center gap-2 rounded-full px-5 py-2.5 text-[14px] font-bold cursor-pointer ${
              copied ? 'neu-inset-sm text-[#15204b]' : 'neu-btn text-[#15204b]'
            }`}
          >
            {copied ? (
              <>
                <AnimatedTick />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 text-[#6c63f5]" aria-hidden="true" />
                <span>Copy email</span>
              </>
            )}
          </motion.button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4">
        {links.map((item, idx) => (
          <FloatingContactButton key={item.id} item={item} index={idx} />
        ))}
      </div>
    </div>
  );
}
