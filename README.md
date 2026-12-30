# ZeroCode YT Website

Personal mobile-first website for **ZeroCode YT** — showcasing AI-made apps, playable browser games, videos, and creator journey.

Built with React, TypeScript, Vite, Tailwind CSS, and Framer Motion. Deployed as a static site on Vercel.

---

## How to Edit Your Website (No Coding Needed)

Every piece of text, link, video, project, skill, timeline item, SEO tag, and signature name lives in **one file**:

```
src/config.ts
```

### Editing directly on GitHub

1. Open your repository on GitHub.
2. Click **`src`** → **`config.ts`**.
3. Click the **pencil icon (Edit this file)** at the top right.
4. Make your changes (examples below).
5. Scroll down, click **Commit changes…**, and confirm.
6. Vercel automatically rebuilds and updates your live site within a minute.

---

## Quick Edit Guide (`src/config.ts`)

| What you want to change | Section in `src/config.ts` |
| --- | --- |
| Live site domain (for SEO & sitemap) | `SITE_URL` |
| Header brand name & creator name | `BRAND` |
| Channel & social links | `YOUTUBE_LINK`, `TELEGRAM_LINK`, `INSTAGRAM_LINK`, `WHATSAPP_LINK`, `GITHUB_LINK`, `EMAIL` |
| Google titles & descriptions per tab | `SEO` (`home`, `projects`, `about`, `contact`) |
| Home headline & buttons | `HERO` |
| Typing lines below headline | `HERO_TAGLINES` |
| YouTube videos carousel | `videos` (paste any `youtu.be`, `watch`, `shorts`, `embed`, or `live` link; leave `title: ''` to auto-fetch the video title) |
| Interactive skills folder | `SKILLS` and `SKILLS_SECTION` |
| Projects list & filters | `PROJECTS` and `PROJECTS_SECTION` |
| About intro, focus cards & journey | `ABOUT`, `ABOUT_FOCUS_AREAS`, `TIMELINE` |
| Contact cards & copy email text | `CONTACT` |
| Bottom signature (`Designed by Priyanshu`) | `FOOTER` |

### Adding or hiding items

- **Add an item**: Copy an existing block `{ ... },` inside an array (`videos`, `PROJECTS`, `TIMELINE`, `CONTACT.links`) and update its values.
- **Hide an item**: Leave its `href`/`url` empty (`""`) or remove the block completely. Empty items and empty sections hide automatically.
- **Update social share image**: Replace `public/og-image.jpg` (1200×630 recommended) and commit.

---

## Local Development

```bash
npm install
npm run dev      # Start local dev server
npm run lint     # Type-check with TypeScript
npm run build    # Build static site + prerendered SEO routes into dist/
npm run preview  # Preview the production build locally
```

---

## SEO & Routes

Running `npm run build` automatically prerenders dedicated HTML files for each route using `scripts/prerender.mjs`:

- `/` → `dist/index.html`
- `/projects` → `dist/projects/index.html`
- `/about` → `dist/about/index.html`
- `/contact` → `dist/contact/index.html`
- `dist/sitemap.xml`
- `dist/robots.txt`

`vercel.json` enables `cleanUrls` so every route serves its prerendered page directly for search engines and link previews.
