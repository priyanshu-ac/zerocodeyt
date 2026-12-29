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
  tint: string;
  external: boolean;
}

const SOCIAL_LINKS: SocialLinkItem[] = [
  {
    id: 'youtube',
    label: 'YouTube',
    handle: 'Watch full AI builds',
    href: YOUTUBE_LINK,
    icon: Youtube,
    tint: 'from-[#ff4d6d]/25 to-[#7c5cff]/10',
    external: true,
  },
  {
    id: 'telegram',
    label: 'Telegram',
    handle: 'Community & updates',
    href: TELEGRAM_LINK,
    icon: Send,
    tint: 'from-[#38bdf8]/22 to-[#7c5cff]/10',
    external: true,
  },
  {
    id: 'instagram',
    label: 'Instagram',
    handle: 'Short clips & previews',
    href: INSTAGRAM_LINK,
    icon: Instagram,
    tint: 'from-[#e879f9]/22 to-[#fb7185]/10',
    external: true,
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    handle: 'Channel broadcasts',
    href: WHATSAPP_LINK,
    icon: MessageCircle,
    tint: 'from-[#34d399]/20 to-[#14b8a6]/10',
    external: true,
  },
  {
    id: 'github',
    label: 'GitHub',
    handle: 'Shared builds & repos',
    href: GITHUB_LINK,
    icon: Github,
    tint: 'from-[#b49cff]/22 to-[#7c5cff]/10',
    external: true,
  },
  {
    id: 'email',
    label: 'Email',
    handle: EMAIL,
    href: `mailto:${EMAIL}`,
    icon: Mail,
    tint: 'from-[#b49cff]/24 to-[#2dd4bf]/10',
    external: false,
  },
];

interface RippleLinkButtonProps {
  item: SocialLinkItem;
  index: number;
}

function RippleLinkButton({ item, index }: RippleLinkButtonProps) {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const Icon = item.icon;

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
    }, 620);
  };

  return (
    <motion.a
      href={item.href}
      target={item.external ? '_blank' : undefined}
      rel={item.external ? 'noopener noreferrer' : undefined}
      onPointerDown={spawnRipple}
      initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay: prefersReducedMotion ? 0 : 0.05 + index * 0.055,
        duration: 0.45,
        ease: [0.16, 1, 0.3, 1],
      }}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.975 }}
      className="glass-surface group relative flex min-h-[76px] items-center justify-between gap-4 overflow-hidden rounded-[22px] p-4 sm:p-5 transition-colors hover:border-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b49cff]/70"
    >
      {/* Subtle hover aura */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${item.tint} opacity-0 transition-opacity duration-300 group-hover:opacity-100`}
      />

      {/* Pointer-origin expanding tap ripples */}
      {ripples.map((r) => (
        <motion.span
          key={r.id}
          aria-hidden="true"
          initial={{ scale: 0, opacity: 0.45 }}
          animate={{ scale: 1, opacity: 0 }}
          transition={{ duration: 0.58, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none absolute rounded-full bg-[#b49cff]/45"
          style={{
            width: r.size,
            height: r.size,
            left: r.x - r.size / 2,
            top: r.y - r.size / 2,
          }}
        />
      ))}

      <div className="relative z-10 flex items-center gap-4 min-w-0">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/12 bg-white/[0.06] text-white transition-transform duration-200 group-hover:scale-105">
          <Icon className="h-5 w-5" strokeWidth={1.9} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="font-display text-base sm:text-lg font-semibold text-white">
            {item.label}
          </h2>
          <p className="truncate text-xs sm:text-sm text-[#b4afd1]">{item.handle}</p>
        </div>
      </div>

      <span className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/[0.05] text-white/75 transition-all group-hover:bg-white/12 group-hover:text-white">
        <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
      </span>
    </motion.a>
  );
}

export function ContactPage() {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored silently when clipboard API is blocked
    }
  };

  return (
    <div className="flex flex-col gap-8 sm:gap-10 pt-3 sm:pt-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs sm:text-sm font-medium text-[#b49cff]">Stay connected</p>
          <h1
            className="mt-1 font-display font-bold tracking-[-0.025em] text-white"
            style={{ fontSize: 'clamp(2rem, 6vw, 3.2rem)', textWrap: 'balance' }}
          >
            Contact
          </h1>
          <p className="mt-2 max-w-xl text-sm sm:text-[15px] leading-[1.65] text-[#b4afd1]">
            Reach out for collaborations, project ideas, or follow new builds across every channel.
          </p>
        </div>

        <motion.button
          type="button"
          onClick={handleCopyEmail}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
          className="glass-surface inline-flex min-h-[44px] w-fit items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-medium text-white transition-colors hover:border-white/25 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b49cff]/70"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-teal-300" aria-hidden="true" />
              Email copied
            </>
          ) : (
            <>
              <Copy className="h-4 w-4 text-[#b49cff]" aria-hidden="true" />
              Copy email
            </>
          )}
        </motion.button>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4">
        {SOCIAL_LINKS.map((item, idx) => (
          <RippleLinkButton key={item.id} item={item} index={idx} />
        ))}
      </div>
    </div>
  );
}
