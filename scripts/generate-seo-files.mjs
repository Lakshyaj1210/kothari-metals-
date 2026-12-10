/**
 * Prebuild SEO file generator for Kothari Metals Limited.
 * Writes robots.txt and sitemap.xml into public/ so Vite copies them to dist/
 * using VITE_SITE_URL and VITE_NOINDEX (defaulting to https://kotharimetals.vercel.app and true).
 */

import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { loadEnv } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const esbuild = createRequire(path.join(ROOT_DIR, 'package.json'))('esbuild');

async function loadSeoMeta() {
  const out = path.join(os.tmpdir(), `kml-seo-meta-${process.pid}.mjs`);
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

const fileEnv = loadEnv('production', ROOT_DIR, 'VITE_');
const rawSiteUrl = process.env.VITE_SITE_URL ?? fileEnv.VITE_SITE_URL;
const rawNoIndex = process.env.VITE_NOINDEX ?? fileEnv.VITE_NOINDEX;

const { getSiteUrl, isNoIndexEnabled, getSeoEntries } = await loadSeoMeta();
const siteUrl = getSiteUrl(rawSiteUrl);
const noIndex = isNoIndexEnabled(rawNoIndex);
const entries = getSeoEntries(siteUrl);
const lastMod = new Date().toISOString().slice(0, 10);

const robotsTxt = noIndex
  ? ['User-agent: *', 'Disallow: /', ''].join('\n')
  : ['User-agent: *', 'Allow: /', '', `Sitemap: ${siteUrl}/sitemap.xml`, ''].join('\n');

const urlNodes = entries
  .map((entry) => {
    const loc = `${siteUrl}${entry.path === '/' ? '/' : entry.path}`;
    const priority = entry.path === '/' ? '1.0' : entry.path.startsWith('/products/') ? '0.7' : '0.8';
    return [
      '  <url>',
      `    <loc>${loc}</loc>`,
      `    <lastmod>${lastMod}</lastmod>`,
      `    <priority>${priority}</priority>`,
      '  </url>',
    ].join('\n');
  })
  .join('\n');

const sitemapXml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  urlNodes,
  '</urlset>',
  '',
].join('\n');

mkdirSync(PUBLIC_DIR, { recursive: true });
writeFileSync(path.join(PUBLIC_DIR, 'robots.txt'), robotsTxt, 'utf8');
writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml, 'utf8');

console.log(
  `[generate-seo-files] siteUrl=${siteUrl} noindex=${noIndex} routes=${entries.length} lastmod=${lastMod}`,
);
