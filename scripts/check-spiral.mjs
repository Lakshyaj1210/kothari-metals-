/**
 * Automated verification for HelixShowcase across desktop/tablet viewports.
 * Starts a local preview server against dist/ (run `npm run build` first).
 *
 * Usage: node scripts/check-spiral.mjs
 */

import { execSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const SCREENSHOT_DIR = path.join(os.tmpdir(), 'kothari-spiral-shots');

const VIEWPORTS = [
  { name: '1920x1080', width: 1920, height: 1080 },
  { name: '1440x900', width: 1440, height: 900 },
  { name: '1280x720', width: 1280, height: 720 },
  { name: '1024x768', width: 1024, height: 768 },
  { name: '768x1024', width: 768, height: 1024 },
];

function rectsIntersect(a, b, tol = 4) {
  return (
    a.left + tol < b.right - tol &&
    a.right - tol > b.left + tol &&
    a.top + tol < b.bottom - tol &&
    a.bottom - tol > b.top + tol
  );
}

async function startPreviewServer(port = 4174) {
  const proc = spawn('npx.cmd', ['vite', 'preview', '--port', String(port), '--strictPort'], {
    cwd: ROOT_DIR,
    shell: true,
    stdio: 'pipe',
  });

  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Preview server startup timeout')), 15000);
    const onData = (chunk) => {
      if (chunk.toString().includes(String(port))) {
        clearTimeout(timer);
        resolve();
      }
    };
    proc.stdout.on('data', onData);
    proc.stderr.on('data', onData);
  });

  return proc;
}

async function main() {
  if (!existsSync(path.join(ROOT_DIR, 'dist', 'index.html'))) {
    throw new Error('dist/ not found. Run `npm run build` before `node scripts/check-spiral.mjs`.');
  }

  mkdirSync(SCREENSHOT_DIR, { recursive: true });
  const port = 4174;
  const server = await startPreviewServer(port);

  const launchOpts = { headless: true };
  if (
    process.platform === 'win32' &&
    existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
  ) {
    // Prefer Playwright chromium when installed; fallback cleanly if executablePath needed
  }

  let browser;
  const results = [];

  try {
    browser = await chromium.launch(launchOpts);

    for (const vp of VIEWPORTS) {
      const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
      const page = await context.newPage();
      const errors = [];
      page.on('console', (m) => {
        if (m.type() === 'error') errors.push(m.text());
      });
      page.on('pageerror', (e) => errors.push(String(e)));

      await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(500);

      // Locate section top & ScrollTrigger range via DOM geometry
      const stageLocator = page.locator('[data-helix-stage="true"]');
      await stageLocator.scrollIntoViewIfNeeded();
      await page.waitForTimeout(450);

      // Determine scroll span covering the pinned helix section
      const span = await page.evaluate(() => {
        const sec = document.querySelector('section[aria-label="Interactive product portfolio showcase"]');
        const pinSpacer = sec?.closest('.pin-spacer');
        if (pinSpacer) {
          const r = pinSpacer.getBoundingClientRect();
          const top = window.scrollY + r.top;
          return { start: top, end: top + Math.max(r.height - window.innerHeight, 600) };
        }
        const r = sec.getBoundingClientRect();
        const top = window.scrollY + r.top;
        return { start: top, end: top + 1200 };
      });

      let cardOverlapFails = 0;
      let chromeOverlapFails = 0;
      let verticalLeaveFails = 0;
      let imageFailCount = 0;
      let minObservedGap = Infinity;
      let maxVisibleCards = 0;

      const STEPS = 20;
      for (let step = 0; step <= STEPS; step++) {
        const y = span.start + (step / STEPS) * (span.end - span.start);
        await page.evaluate((scrollY) => window.scrollTo(0, scrollY), y);
        await page.waitForTimeout(60);

        const sample = await page.evaluate(() => {
          const header = document.querySelector('[data-helix-header="true"]')?.getBoundingClientRect();
          const stage = document.querySelector('[data-helix-stage="true"]')?.getBoundingClientRect();
          const readout = document.querySelector('[data-helix-readout="true"]')?.getBoundingClientRect();
          const cardEls = Array.from(document.querySelectorAll('[data-helix-card]'));

          const visibleCards = [];
          let brokenImgs = 0;
          for (const el of cardEls) {
            const cs = getComputedStyle(el);
            if (cs.visibility !== 'visible' || parseFloat(cs.opacity) <= 0.15) continue;
            const r = el.getBoundingClientRect();
            const img = el.querySelector('img');
            const fallback = el.querySelector('[data-fallback="true"]');
            if (fallback || !img || !img.complete || img.naturalWidth <= 0) {
              brokenImgs++;
            }
            visibleCards.push({
              slug: el.getAttribute('data-helix-card'),
              rect: { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height },
            });
          }

          return {
            header: header ? { left: header.left, right: header.right, top: header.top, bottom: header.bottom } : null,
            stage: stage ? { left: stage.left, right: stage.right, top: stage.top, bottom: stage.bottom } : null,
            readout: readout ? { left: readout.left, right: readout.right, top: readout.top, bottom: readout.bottom } : null,
            visibleCards,
            brokenImgs,
          };
        });

        imageFailCount += sample.brokenImgs;
        maxVisibleCards = Math.max(maxVisibleCards, sample.visibleCards.length);

        // Sort left-to-right to check pairwise card gaps cleanly
        const sorted = [...sample.visibleCards].sort((a, b) => a.rect.left - b.rect.left);
        for (let i = 0; i < sorted.length; i++) {
          const c = sorted[i].rect;
          if (i < sorted.length - 1) {
            const next = sorted[i + 1].rect;
            const gap = next.left - c.right;
            if (gap < minObservedGap) minObservedGap = gap;
            if (rectsIntersect(c, next, 4)) cardOverlapFails++;
          }
          if (sample.header && rectsIntersect(c, sample.header, 4)) chromeOverlapFails++;
          if (sample.readout && rectsIntersect(c, sample.readout, 4)) chromeOverlapFails++;
          if (sample.stage && (c.top < sample.stage.top - 1 || c.bottom > sample.stage.bottom + 1)) {
            verticalLeaveFails++;
          }
        }

        if (step === 6) {
          await page.screenshot({ path: path.join(SCREENSHOT_DIR, `spiral-${vp.name}.png`) });
        }
      }

      // Snap cleanly to card #6 (progress 5/19) so saved viewport shot shows the active card centered
      const centerScrollY = span.start + (5 / 19) * (span.end - span.start);
      await page.evaluate((scrollY) => window.scrollTo(0, scrollY), centerScrollY);
      await page.waitForTimeout(150);
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, `spiral-${vp.name}.png`) });

      const passed =
        cardOverlapFails === 0 &&
        chromeOverlapFails === 0 &&
        verticalLeaveFails === 0 &&
        imageFailCount === 0 &&
        errors.length === 0;

      results.push({
        Viewport: vp.name,
        MaxCards: maxVisibleCards,
        MinGapPx: Number.isFinite(minObservedGap) ? Math.round(minObservedGap * 10) / 10 : 'n/a',
        CardOverlaps: cardOverlapFails,
        HeaderBarOverlaps: chromeOverlapFails,
        VerticalStageExits: verticalLeaveFails,
        BrokenImages: imageFailCount,
        ConsoleErrors: errors.length,
        Status: passed ? 'PASS' : 'FAIL',
      });

      await context.close();
    }
  } finally {
    if (browser) await browser.close();
    try {
      execSync(`taskkill /pid ${server.pid} /T /F`, { stdio: 'ignore' });
    } catch {
      // ignore
    }
  }

  console.log('\n=== SPIRAL SHOWCASE VERIFICATION ===');
  console.table(results);

  const anyFail = results.some((r) => r.Status !== 'PASS');
  if (anyFail) {
    console.error('\nSpiral verification FAILED on one or more viewports.');
    process.exit(1);
  }
  console.log('\nSpiral verification PASSED on all 5 viewports.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
