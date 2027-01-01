/**
 * Build-time SEO prerender script for ZeroCode YT.
 * Reads SITE_URL, BRAND, SEO entries, and social links directly from src/config.ts
 * so src/config.ts remains the single source of truth.
 *
 * Emits:
 * - dist/index.html (home)
 * - dist/projects/index.html
 * - dist/about/index.html
 * - dist/contact/index.html
 * - dist/sitemap.xml
 * - dist/robots.txt
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const configPath = path.join(rootDir, 'src', 'config.ts');

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeXml(value) {
  return escapeHtml(value).replace(/'/g, '&apos;');
}

function extractConstString(source, name) {
  const re = new RegExp(`export\\s+const\\s+${name}\\s*=\\s*['"\`]([^'"\`]+)['"\`]`);
  const match = source.match(re);
  return match ? match[1].trim() : '';
}

function extractSeoBlock(source, key) {
  const re = new RegExp(
    `${key}\\s*:\\s*\\{([\\s\\S]*?)\\}`,
    'm'
  );
  const blockMatch = source.match(re);
  if (!blockMatch) return null;
  const block = blockMatch[1];

  const getField = (field) => {
    const fieldRe = new RegExp(`${field}\\s*:\\s*['"\`]([\\s\\S]*?)['"\`]`);
    const m = block.match(fieldRe);
    return m ? m[1].replace(/\s+/g, ' ').trim() : '';
  };

  return {
    key,
    title: getField('title'),
    description: getField('description'),
    path: getField('path') || '/',
    ogImage: getField('ogImage') || '/og-image.jpg',
  };
}

function replaceTag(html, pattern, replacement) {
  if (pattern.test(html)) {
    return html.replace(pattern, replacement);
  }
  return html.replace('</head>', `    ${replacement}\n  </head>`);
}

function main() {
  if (!fs.existsSync(distDir)) {
    throw new Error('dist/ directory not found. Run vite build first.');
  }

  const configSource = fs.readFileSync(configPath, 'utf8');
  const templatePath = path.join(distDir, 'index.html');
  const baseHtml = fs.readFileSync(templatePath, 'utf8');

  const rawSiteUrl = extractConstString(configSource, 'SITE_URL') || 'https://zerocodeyt.in';
  const siteUrl = rawSiteUrl.replace(/\/+$/, '');

  const brandBlockMatch = configSource.match(/export\s+const\s+BRAND\s*=\s*\{([\s\S]*?)\};/m);
  const brandBlock = brandBlockMatch ? brandBlockMatch[1] : '';
  const brandName = (brandBlock.match(/name\s*:\s*['"`]([^'"`]+)['"`]/)?.[1] || 'ZeroCode YT').trim();
  const creatorName = (brandBlock.match(/creatorName\s*:\s*['"`]([^'"`]+)['"`]/)?.[1] || 'Priyanshu').trim();

  const socialUrls = [
    extractConstString(configSource, 'YOUTUBE_LINK'),
    extractConstString(configSource, 'TELEGRAM_LINK'),
    extractConstString(configSource, 'INSTAGRAM_LINK'),
    extractConstString(configSource, 'WHATSAPP_LINK'),
    extractConstString(configSource, 'GITHUB_LINK'),
  ].filter(Boolean);

  const seoSectionMatch = configSource.match(/export\s+const\s+SEO[\s\S]*?=\s*\{([\s\S]*?)\n\};/m);
  const seoSource = seoSectionMatch ? seoSectionMatch[1] : configSource;

  const pages = ['home', 'projects', 'about', 'contact']
    .map((key) => extractSeoBlock(seoSource, key))
    .filter(Boolean);

  if (pages.length === 0) {
    throw new Error('Could not parse SEO routes from src/config.ts');
  }

  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        name: brandName,
        url: `${siteUrl}/`,
      },
      {
        '@type': 'Person',
        name: creatorName,
        url: `${siteUrl}/`,
        sameAs: socialUrls,
      },
    ],
  });

  const today = new Date().toISOString().slice(0, 10);

  for (const page of pages) {
    const cleanPath = page.path === '/' ? '' : `/${page.path.replace(/^\/+|\/+$/g, '')}`;
    const canonicalUrl = `${siteUrl}${cleanPath || '/'}`;
    const ogImageUrl = page.ogImage.startsWith('http')
      ? page.ogImage
      : `${siteUrl}${page.ogImage.startsWith('/') ? '' : '/'}${page.ogImage}`;

    let html = baseHtml;
    html = replaceTag(html, /<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(page.title)}</title>`);
    html = replaceTag(
      html,
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
      `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`
    );
    html = replaceTag(
      html,
      /<meta\s+name="description"[\s\S]*?content="[^"]*"\s*\/?>/i,
      `<meta name="description" content="${escapeHtml(page.description)}" />`
    );
    html = replaceTag(
      html,
      /<meta\s+property="og:site_name"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:site_name" content="${escapeHtml(brandName)}" />`
    );
    html = replaceTag(
      html,
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:title" content="${escapeHtml(page.title)}" />`
    );
    html = replaceTag(
      html,
      /<meta\s+property="og:description"[\s\S]*?content="[^"]*"\s*\/?>/i,
      `<meta property="og:description" content="${escapeHtml(page.description)}" />`
    );
    html = replaceTag(
      html,
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`
    );
    html = replaceTag(
      html,
      /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:type" content="website" />`
    );
    html = replaceTag(
      html,
      /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:image" content="${escapeHtml(ogImageUrl)}" />`
    );
    html = replaceTag(
      html,
      /<meta\s+property="og:image:width"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:image:width" content="1200" />`
    );
    html = replaceTag(
      html,
      /<meta\s+property="og:image:height"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:image:height" content="630" />`
    );
    html = replaceTag(
      html,
      /<meta\s+name="twitter:card"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:card" content="summary_large_image" />`
    );
    html = replaceTag(
      html,
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:title" content="${escapeHtml(page.title)}" />`
    );
    html = replaceTag(
      html,
      /<meta\s+name="twitter:description"[\s\S]*?content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:description" content="${escapeHtml(page.description)}" />`
    );
    html = replaceTag(
      html,
      /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:image" content="${escapeHtml(ogImageUrl)}" />`
    );
    html = replaceTag(
      html,
      /<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
      `<script type="application/ld+json">${jsonLd}</script>`
    );

    // Lightweight semantic noscript fallback for crawlers without JS
    const noscript = `<noscript><main><h1>${escapeHtml(page.title)}</h1><p>${escapeHtml(page.description)}</p></main></noscript>`;
    if (!html.includes('<noscript>')) {
      html = html.replace('<div id="root"></div>', `<div id="root"></div>\n    ${noscript}`);
    }

    const outDir = cleanPath ? path.join(distDir, cleanPath.slice(1)) : distDir;
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
  }

  // sitemap.xml
  const urlEntries = pages
    .map((page) => {
      const cleanPath = page.path === '/' ? '' : `/${page.path.replace(/^\/+|\/+$/g, '')}`;
      const loc = `${siteUrl}${cleanPath || '/'}`;
      const priority = page.key === 'home' ? '1.0' : '0.8';
      return [
        '  <url>',
        `    <loc>${escapeXml(loc)}</loc>`,
        `    <lastmod>${today}</lastmod>`,
        '    <changefreq>weekly</changefreq>',
        `    <priority>${priority}</priority>`,
        '  </url>',
      ].join('\n');
    })
    .join('\n');

  const sitemap = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    urlEntries,
    '</urlset>',
    '',
  ].join('\n');
  fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemap, 'utf8');

  // robots.txt
  const robots = [
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${siteUrl}/sitemap.xml`,
    '',
  ].join('\n');
  fs.writeFileSync(path.join(distDir, 'robots.txt'), robots, 'utf8');

  console.log(
    `[prerender] Generated ${pages.length} routes, sitemap.xml, and robots.txt for ${siteUrl}`
  );
}

main();
