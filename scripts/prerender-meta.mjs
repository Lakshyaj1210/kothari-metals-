/**
 * Postbuild static meta prerenderer for Kothari Metals Limited.
 * Generates dist/<route>/index.html for every entry in src/data/seoMeta.ts so crawlers
 * and link-preview scrapers (WhatsApp, LinkedIn, Slack, Google) receive per-route
 * title, description, canonical, og:*, twitter:*, robots, and JSON-LD without JS execution.
 */

import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { loadEnv } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const esbuild = createRequire(path.join(ROOT_DIR, 'package.json'))('esbuild');

async function loadSeoMeta() {
  const out = path.join(os.tmpdir(), `kml-seo-prerender-${process.pid}.mjs`);
  await esbuild.build({
    entryPoints: [path.join(ROOT_DIR, 'src', 'data', 'seoMeta.ts')],
    bundle: true,
    platform: 'node',
    format: 'esm',
    outfile: out,
    logLevel: 'silent',
  });
  try {
    return await import(pathToFileURL(out).href);
  } finally {
    rmSync(out, { force: true });
  }
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function stripSeoTags(html) {
  return html
    .replace(/<title>[\s\S]*?<\/title>\s*/gi, '')
    .replace(/<meta\s+name="description"[^>]*>\s*/gi, '')
    .replace(/<meta\s+name="robots"[^>]*>\s*/gi, '')
    .replace(/<link\s+rel="canonical"[^>]*>\s*/gi, '')
    .replace(/<meta\s+property="og:[^"]+"[^>]*>\s*/gi, '')
    .replace(/<meta\s+name="twitter:[^"]+"[^>]*>\s*/gi, '')
    .replace(/<script\s+type="application\/ld\+json">[\s\S]*?<\/script>\s*/gi, '');
}

const fileEnv = loadEnv('production', ROOT_DIR, 'VITE_');
const rawSiteUrl = process.env.VITE_SITE_URL ?? fileEnv.VITE_SITE_URL;
const rawNoIndex = process.env.VITE_NOINDEX ?? fileEnv.VITE_NOINDEX;

const {
  SITE_DISPLAY_NAME,
  getSiteUrl,
  isNoIndexEnabled,
  getSeoEntries,
  buildOrganizationJsonLd,
} = await loadSeoMeta();

const siteUrl = getSiteUrl(rawSiteUrl);
const noIndex = isNoIndexEnabled(rawNoIndex);
const entries = getSeoEntries(siteUrl);
const orgSchema = buildOrganizationJsonLd(siteUrl);

const baseHtmlPath = path.join(DIST_DIR, 'index.html');
const baseHtml = stripSeoTags(readFileSync(baseHtmlPath, 'utf8'));

for (const entry of entries) {
  const canonicalUrl = `${siteUrl}${entry.path === '/' ? '/' : entry.path}`;
  const headTags = [
    `<title data-rh="true">${escapeHtml(entry.title)}</title>`,
    `<meta data-rh="true" name="description" content="${escapeHtml(entry.description)}" />`,
    ...(noIndex || entry.noindex
      ? ['<meta data-rh="true" name="robots" content="noindex, nofollow" />']
      : []),
    ...(!entry.noindex
      ? [`<link data-rh="true" rel="canonical" href="${escapeHtml(canonicalUrl)}" />`]
      : []),
    '<meta data-rh="true" property="og:type" content="website" />',
    `<meta data-rh="true" property="og:site_name" content="${escapeHtml(SITE_DISPLAY_NAME)}" />`,
    `<meta data-rh="true" property="og:title" content="${escapeHtml(entry.title)}" />`,
    `<meta data-rh="true" property="og:description" content="${escapeHtml(entry.description)}" />`,
    ...(!entry.noindex
      ? [`<meta data-rh="true" property="og:url" content="${escapeHtml(canonicalUrl)}" />`]
      : []),
    `<meta data-rh="true" property="og:image" content="${escapeHtml(entry.ogImage)}" />`,
    '<meta data-rh="true" name="twitter:card" content="summary_large_image" />',
    `<meta data-rh="true" name="twitter:title" content="${escapeHtml(entry.title)}" />`,
    `<meta data-rh="true" name="twitter:description" content="${escapeHtml(entry.description)}" />`,
    `<meta data-rh="true" name="twitter:image" content="${escapeHtml(entry.ogImage)}" />`,
    ...(entry.path === '/'
      ? [
          '<link data-rh="true" rel="preload" as="image" href="/images/hero-nickel.jpg" />',
          `<script data-rh="true" type="application/ld+json">${JSON.stringify(orgSchema)}</script>`,
        ]
      : []),
  ].join('\n    ');

  const routeHtml = baseHtml.replace('</head>', `    ${headTags}\n  </head>`);

  if (entry.path === '/') {
    writeFileSync(baseHtmlPath, routeHtml, 'utf8');
  } else {
    const routeDir = path.join(DIST_DIR, entry.path.replace(/^\/+/, ''));
    mkdirSync(routeDir, { recursive: true });
    writeFileSync(path.join(routeDir, 'index.html'), routeHtml, 'utf8');
  }
}

rmSync(path.join(ROOT_DIR, 'public', 'robots.txt'), { force: true });
rmSync(path.join(ROOT_DIR, 'public', 'sitemap.xml'), { force: true });

console.log(
  `[prerender-meta] Wrote static meta HTML for ${entries.length} routes (noindex=${noIndex}).`,
);
