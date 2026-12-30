/**
 * ZeroCode YT — Central Site Configuration
 * ----------------------------------------
 * Edit ALL text, images, links, SEO metadata, videos, projects, skills,
 * journey entries, contact channels, and signature text right here.
 *
 * Tips for editing from GitHub:
 * - Leave any optional field empty ("") to hide that item cleanly.
 * - Add or remove items in arrays (videos, PROJECTS, SKILLS, TIMELINE,
 *   CONTACT.links) without touching any component files.
 * - Commit changes to the main branch and Vercel will auto-deploy.
 */

import type { TabId } from './types';
import arcadeGameImg from './assets/images/project_arcade_game_1798563819660.jpg';
import habitAppImg from './assets/images/project_habit_app_1798563818983.jpg';
import puzzleWorldImg from './assets/images/project_puzzle_world_1798563819549.jpg';
import voiceStudioImg from './assets/images/project_voice_studio_1798563819031.jpg';

// Public site domain (used for canonical URLs, Open Graph, sitemap.xml, robots.txt)
export const SITE_URL = 'https://zerocodeyt.vercel.app';

// Brand lockup shown in header, metadata, and structured data
export const BRAND = {
  name: 'ZeroCode YT',
  wordmarkMain: 'ZeroCode',
  wordmarkBadge: 'YT',
  handle: '@zerocodeyt',
  creatorName: 'Priyanshu',
  logo: '/logo.png',
};

export const CHANNEL_NAME = BRAND.name;
export const CHANNEL_HANDLE = BRAND.handle;

// External profile and channel links
export const YOUTUBE_LINK = 'https://youtube.com/@zerocodeyt?si=lWwFoCHtNMiLelln';
export const TELEGRAM_LINK = 'https://t.me/zerocodeyt/';
export const INSTAGRAM_LINK = 'https://www.instagram.com/zerocode.yt?stkn=NHc4cHc0NWpzcTF2';
export const WHATSAPP_LINK = 'https://whatsapp.com/channel/0029Vb8vfndG8l5FoqMKeW3y';
export const GITHUB_LINK = 'https://github.com/priyanshu-ac';

// Replace with your public contact email address (leave "" to hide email & copy button)
export const EMAIL = 'hello@zerocodeyt.com';

// Unique SEO title, description, path, and social share image per tab
export interface SeoPageConfig {
  title: string;
  description: string;
  path: string;
  ogImage: string;
}

export const SEO_PERSON_NAME = BRAND.creatorName;

export const SEO: Record<TabId, SeoPageConfig> = {
  home: {
    title: 'ZeroCode YT — AI-Made Apps & Games Without Code',
    description:
      'Apps and games, built without code. Watch step-by-step AI builds, explore interactive experiments, and learn how to ship your own ideas on ZeroCode YT.',
    path: '/',
    ogImage: '/og-image.jpg',
  },
  projects: {
    title: 'Projects — ZeroCode YT',
    description:
      'Browse AI-built apps, mobile web tools, and playable browser games featured on ZeroCode YT. Search, filter by category, and watch every build walkthrough.',
    path: '/projects',
    ogImage: '/og-image.jpg',
  },
  about: {
    title: 'About & Journey — ZeroCode YT',
    description:
      'Follow the journey behind ZeroCode YT — how Priyanshu uses AI tools to design, build, and launch functional apps and games without writing traditional code.',
    path: '/about',
    ogImage: '/og-image.jpg',
  },
  contact: {
    title: 'Contact — ZeroCode YT',
    description:
      'Connect with ZeroCode YT on YouTube, Telegram, Instagram, WhatsApp, GitHub, or email for build updates, templates, and collaborations.',
    path: '/contact',
    ogImage: '/og-image.jpg',
  },
};

// Home Hero copy
export const HERO = {
  line1Word1: 'Apps',
  line1Middle: 'and',
  line1Word2: 'games',
  line1End: ',',
  line2: 'built',
  line3Highlight: 'without code',
  line3End: '.',
  primaryCta: 'Watch on YouTube',
  primaryCtaLink: YOUTUBE_LINK,
  secondaryCta: 'See projects',
};

// Typewriter lines cycled on the Home hero (empty lines are skipped)
export const HERO_TAGLINES: string[] = [
  'I build with AI and show every step on YouTube.',
  'No coding. Just ideas and prompts.',
  'Watch it. Try it. Build your own.',
];

// YouTube videos carousel on Home (watch, youtu.be, shorts, embed, live URLs all work).
// Leave title empty to auto-fetch via YouTube oEmbed (falls back to "Watch video").
// Empty/invalid entries are hidden automatically; section hides when none are valid.
export interface VideoItem {
  url: string;
  title?: string;
}

export const videos: VideoItem[] = [
  { url: 'https://youtu.be/tM4vr2mtcN0', title: '' },
  { url: 'https://youtu.be/xMCJRQa4vBA', title: '' },
  { url: 'https://youtu.be/f8HOMhOjw8U', title: '' },
];

// Skills shown inside the interactive "My Skills" FolderFloat on the Home tab
export const SKILLS: string[] = [
  'Prompt Design',
  'AI App Building',
  'No-Code Games',
  'UI Direction',
  'Motion Polish',
  'Rapid Prototyping',
  'Mobile Layouts',
  'Web Publishing',
];

export const SKILLS_SECTION = {
  title: 'My',
  highlight: 'skills',
  helperText: 'Tap the folder to explore.',
  pickedPrefix: 'Picked:',
  folderLabel: 'My Skills',
  folderSublabel: '',
  items: SKILLS,
};

// Projects page copy and items (leave image empty to use fallback gradient tone)
export type ProjectCategory = 'Apps' | 'Games';

export interface ProjectItem {
  id: string;
  title: string;
  category: ProjectCategory;
  format: string;
  summary: string;
  image: string;
  imageAlt?: string;
  fallbackTone: string;
  link: string;
  ctaLabel: string;
}

export const PROJECTS_SECTION = {
  title: 'Projects',
  highlight: 'showcase',
  subtitle: 'Apps, experiments, and playable games built step by step with AI.',
  searchPlaceholder: 'Search projects...',
  emptyTitle: 'No matching projects',
  resetLabel: 'Reset',
  filters: ['All', 'Apps', 'Games'] as Array<'All' | ProjectCategory>,
};

export const PROJECTS: ProjectItem[] = [
  {
    id: 'pulse-drift',
    title: 'Orbit Drift Arcade',
    category: 'Games',
    format: 'Browser game',
    summary:
      'A sleek space-runner mini game with glowing light trails, touch steering, and responsive obstacle waves built entirely through iterative prompting.',
    image: arcadeGameImg,
    imageAlt: 'Orbit Drift Arcade game preview',
    fallbackTone: 'from-[#281b56] via-[#131036] to-[#0f2933]',
    link: YOUTUBE_LINK,
    ctaLabel: 'Watch build',
  },
  {
    id: 'glass-routine',
    title: 'ClearDay Companion',
    category: 'Apps',
    format: 'Mobile web app',
    summary:
      'A calm focus and daily routine layout designed with layered soft cards, smooth ring visuals, and effortless thumb navigation.',
    image: habitAppImg,
    imageAlt: 'ClearDay Companion mobile web app preview',
    fallbackTone: 'from-[#35173d] via-[#1a1038] to-[#0e1430]',
    link: YOUTUBE_LINK,
    ctaLabel: 'Watch build',
  },
  {
    id: 'prism-grid',
    title: 'Prism Tile Puzzle',
    category: 'Games',
    format: 'Logic puzzle',
    summary:
      'An isometric frosted block puzzle where matching luminous crystals triggers chain reactions, gentle motion cues, and escalating boards.',
    image: puzzleWorldImg,
    imageAlt: 'Prism Tile Puzzle logic game preview',
    fallbackTone: 'from-[#112e3a] via-[#141136] to-[#27184e]',
    link: YOUTUBE_LINK,
    ctaLabel: 'Watch build',
  },
  {
    id: 'wave-canvas',
    title: 'WaveForm Visualizer',
    category: 'Apps',
    format: 'Creative tool',
    summary:
      'An ambient audio ribbon visualizer built for clean creator intros, combining silky layered gradients with live responsive wave motion.',
    image: voiceStudioImg,
    imageAlt: 'WaveForm Visualizer creative audio app preview',
    fallbackTone: 'from-[#241b58] via-[#141030] to-[#11313a]',
    link: GITHUB_LINK,
    ctaLabel: 'View GitHub',
  },
];

// About page content & timeline
export interface FocusArea {
  title: string;
  description: string;
}

export interface TimelineEntry {
  phase: string;
  title: string;
  description: string;
}

export const ABOUT_FOCUS_AREAS: FocusArea[] = [
  {
    title: 'AI Apps',
    description:
      'Clean web tools, personal utilities, and mobile-first experiences crafted from clear prompts and design direction.',
  },
  {
    title: 'Playable Games',
    description:
      'Fast arcade prototypes, tactile puzzle mechanics, and responsive browser games tuned for phones and desktops.',
  },
  {
    title: 'Open Workflows',
    description:
      'Transparent video walkthroughs sharing prompts, iteration steps, and fixes so anyone can build alongside.',
  },
];

export const TIMELINE: TimelineEntry[] = [
  {
    phase: 'Chapter 01',
    title: 'The First No-Code Build',
    description:
      'Started testing whether plain-language direction could turn a simple sketch into a working web app without opening a manual.',
  },
  {
    phase: 'Chapter 02',
    title: 'Launching ZeroCode YT',
    description:
      'Created the YouTube channel to document full builds, real mistakes, and practical prompt patterns anyone can follow.',
  },
  {
    phase: 'Chapter 03',
    title: 'Games & Tactile Interfaces',
    description:
      'Expanded into playable browser games, fluid mobile gestures, soft UI craft, and physics-driven experiments.',
  },
  {
    phase: 'Chapter 04',
    title: 'Growing the Community',
    description:
      'Sharing updates, templates, and build experiments across YouTube, Telegram, WhatsApp, Instagram, and GitHub.',
  },
];

export const ABOUT = {
  journeyTitle: 'My',
  journeyHighlight: 'Journey',
  introTitle: 'About',
  introHighlight: 'me',
  introText:
    'Exploring how modern AI tools turn ideas into real apps and games without traditional code. Every build is documented step by step so anyone can follow along.',
  focusAreas: ABOUT_FOCUS_AREAS,
  timeline: TIMELINE,
};

// Contact page copy and links (empty hrefs are hidden automatically)
export type ContactIconKey = 'youtube' | 'telegram' | 'instagram' | 'whatsapp' | 'github' | 'mail';

export interface ContactLinkItem {
  id: string;
  label: string;
  handle: string;
  href: string;
  icon: ContactIconKey;
  accent: string;
  external: boolean;
}

export const CONTACT = {
  title: 'Say',
  highlight: 'hello',
  subtitle: 'Follow along or reach out on any channel below.',
  copyEmailLabel: 'Copy email',
  copiedLabel: 'Copied',
  email: EMAIL,
  links: [
    {
      id: 'youtube',
      label: 'YouTube',
      handle: 'Watch full AI builds',
      href: YOUTUBE_LINK,
      icon: 'youtube',
      accent: '#6c63f5',
      external: true,
    },
    {
      id: 'telegram',
      label: 'Telegram',
      handle: 'Community & updates',
      href: TELEGRAM_LINK,
      icon: 'telegram',
      accent: '#6ea8fe',
      external: true,
    },
    {
      id: 'instagram',
      label: 'Instagram',
      handle: 'Short clips & previews',
      href: INSTAGRAM_LINK,
      icon: 'instagram',
      accent: '#8b7cff',
      external: true,
    },
    {
      id: 'whatsapp',
      label: 'WhatsApp',
      handle: 'Channel broadcasts',
      href: WHATSAPP_LINK,
      icon: 'whatsapp',
      accent: '#3ecfbf',
      external: true,
    },
    {
      id: 'github',
      label: 'GitHub',
      handle: 'Shared builds & repos',
      href: GITHUB_LINK,
      icon: 'github',
      accent: '#15204b',
      external: true,
    },
    {
      id: 'email',
      label: 'Email',
      handle: EMAIL,
      href: EMAIL ? `mailto:${EMAIL}` : '',
      icon: 'mail',
      accent: '#6c63f5',
      external: false,
    },
  ] as ContactLinkItem[],
};

// Bottom signature shown on all 4 tabs (leave signatureName empty to hide)
export const FOOTER = {
  designedBy: 'Designed by',
  signatureName: 'Priyanshu',
};
