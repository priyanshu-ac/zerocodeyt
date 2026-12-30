/**
 * ZeroCode YT — Central Site Configuration
 * ----------------------------------------
 * Edit all your channel links, videos, bio text, timeline milestones,
 * skills, and showcased projects here in one place.
 */

import arcadeGameImg from './assets/images/project_arcade_game_1798563819660.jpg';
import habitAppImg from './assets/images/project_habit_app_1798563818983.jpg';
import puzzleWorldImg from './assets/images/project_puzzle_world_1798563819549.jpg';
import voiceStudioImg from './assets/images/project_voice_studio_1798563819031.jpg';

export const CHANNEL_NAME = 'ZeroCode YT';
export const CHANNEL_HANDLE = '@zerocodeyt';

// External profile and channel links
export const YOUTUBE_LINK = 'https://youtube.com/@zerocodeyt?si=lWwFoCHtNMiLelln';
export const TELEGRAM_LINK = 'https://t.me/zerocodeyt/';
export const INSTAGRAM_LINK = 'https://www.instagram.com/zerocode.yt?stkn=NHc4cHc0NWpzcTF2';
export const WHATSAPP_LINK = 'https://whatsapp.com/channel/0029Vb8vfndG8l5FoqMKeW3y';
export const GITHUB_LINK = 'https://github.com/priyanshu-ac';

// Replace with your public contact email address
export const EMAIL = 'hello@zerocodeyt.com';

// Typewriter lines cycled on the Home hero
export const HERO_TAGLINES = [
  'I build with AI and show every step on YouTube.',
  'No coding. Just ideas and prompts.',
  'Watch it. Try it. Build your own.',
];

// YouTube videos carousel on Home (watch, youtu.be, and shorts URLs all work).
// Leave title empty to auto-fetch via YouTube oEmbed (falls back to "Watch video").
// Empty entries are hidden automatically — section stays hidden when no valid links exist.
export interface VideoItem {
  url: string;
  title?: string;
}

export const videos: VideoItem[] = [
  { url: 'https://youtu.be/tM4vr2mtcN0', title: '' },
  { url: 'https://youtu.be/xMCJRQa4vBA', title: '' },
  { url: 'https://youtu.be/f8HOMhOjw8U', title: '' },
];

// Short intro displayed on the Home screen under the headline
export const HOME_SUBTITLE =
  'Building real apps, interactive games, and creative web experiments with AI — step by step, zero traditional coding required.';

// About page content (replace or expand anytime)
export const ABOUT_TEXT =
  'ZeroCode YT is a creator channel exploring how far you can push modern AI tools to design, build, and ship functional apps and games without writing traditional code. Every video breaks down the exact workflow — from shaping the first idea and visual design to debugging, polishing motion, and getting the project live.';

export const ABOUT_FOCUS_AREAS = [
  {
    title: 'AI Apps',
    description: 'Clean web tools, personal utilities, and mobile-first experiences crafted from clear prompts and design direction.',
  },
  {
    title: 'Playable Games',
    description: 'Fast arcade prototypes, tactile puzzle mechanics, and responsive browser games tuned for phones and desktops.',
  },
  {
    title: 'Open Workflows',
    description: 'Transparent video walkthroughs sharing prompts, iteration steps, and fixes so anyone can build alongside.',
  },
];

export interface TimelineEntry {
  phase: string;
  title: string;
  description: string;
}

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
      'Expanded into playable browser games, fluid mobile gestures, glassmorphic UI craft, and physics-driven experiments.',
  },
  {
    phase: 'Chapter 04',
    title: 'Growing the Community',
    description:
      'Sharing updates, templates, and build experiments across YouTube, Telegram, WhatsApp, Instagram, and GitHub.',
  },
];

export type ProjectCategory = 'Apps' | 'Games';

export interface ProjectItem {
  id: string;
  title: string;
  category: ProjectCategory;
  format: string;
  summary: string;
  image: string;
  fallbackTone: string;
  link: string;
  ctaLabel: string;
}

// Placeholder showcase entries — replace titles, descriptions, and links with your latest builds.
export const PROJECTS: ProjectItem[] = [
  {
    id: 'pulse-drift',
    title: 'Orbit Drift Arcade',
    category: 'Games',
    format: 'Browser game',
    summary:
      'A sleek space-runner mini game with glowing light trails, touch steering, and responsive obstacle waves built entirely through iterative prompting.',
    image: arcadeGameImg,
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
      'A calm dark-mode focus and daily routine layout designed with layered glass cards, smooth ring visuals, and effortless thumb navigation.',
    image: habitAppImg,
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
      'An isometric frosted-glass block puzzle where matching luminous crystals triggers chain reactions, gentle motion cues, and escalating boards.',
    image: puzzleWorldImg,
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
    fallbackTone: 'from-[#241b58] via-[#141030] to-[#11313a]',
    link: GITHUB_LINK,
    ctaLabel: 'View GitHub',
  },
];

export const HOME_PILLARS = [
  {
    label: '01. Apps & Tools',
    detail: 'Focused utilities and clean interfaces built for daily use.',
  },
  {
    label: '02. Mini Games',
    detail: 'Fast, tactile browser games tuned for phones and desktops.',
  },
  {
    label: '03. Full Breakdowns',
    detail: 'Every experiment shared transparently on ZeroCode YT.',
  },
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

// Real counts derived directly from config data (no invented stats)
export const CONTACT_CHANNELS_COUNT = 6;

