/**
 * Image audit script for Kothari Metals Limited.
 * Verifies every product image and every static /images/ reference in src/.
 *
 * Usage: node scripts/check-images.mjs
 */

import { readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sharp from 'sharp';
import ts from 'typescript';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const SRC_DIR = path.join(ROOT_DIR, 'src');
const esbuild = createRequire(path.join(ROOT_DIR, 'package.json'))('esbuild');

async function loadCompany() {
  const out = path.join(os.tmpdir(), `kml-company-${process.pid}.mjs`);
  await esbuild.build({
    entryPoints: [path.join(SRC_DIR, 'data', 'company.ts')],
    bundle: true,
    platform: 'node',
    format: 'esm',
    outfile: out,
    logLevel: 'silent',
  });
  try {
    return (await import(pathToFileURL(out).href)).company;
  } finally {
    rmSync(out, { force: true });
  }
}

function loadProducts() {
  const productsPath = path.join(SRC_DIR, 'data', 'products.ts');
  const sourceText = readFileSync(productsPath, 'utf8');
  const transpiled = ts.transpileModule(sourceText, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;

  const dataUrl = `data:text/javascript;base64,${Buffer.from(transpiled, 'utf8').toString('base64')}`;
  return import(dataUrl).then((mod) => mod.products);
}

function collectSrcFiles(dir) {
  const results = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectSrcFiles(full));
    } else if (/\.(ts|tsx|css|html)$/i.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

function collectOtherImagePaths(productImageSet) {
  const found = new Set();
  const files = collectSrcFiles(SRC_DIR);
  const indexHtml = path.join(ROOT_DIR, 'index.html');
  files.push(indexHtml);

  const re = /['"`](\/images\/[^'"`\s)]+)['"`]/g;
  for (const file of files) {
    const text = readFileSync(file, 'utf8');
    let m;
    while ((m = re.exec(text)) !== null) {
      const p = m[1];
      if (!productImageSet.has(p)) {
        found.add(p);
      }
    }
  }
  return Array.from(found).sort();
}

/**
 * Resolves a web path under public/ while checking EXACT casing on every segment.
 */
function resolveExactCaseUnderPublic(webPath) {
  const normalized = webPath.replace(/^\/+/, '');
  const parts = normalized.split('/');
  let current = PUBLIC_DIR;
  for (const part of parts) {
    let entries;
    try {
      entries = readdirSync(current);
    } catch {
      return { exists: false, exactCase: false, fullPath: path.join(PUBLIC_DIR, ...parts) };
    }
    if (!entries.includes(part)) {
      const caseInsensitive = entries.find((e) => e.toLowerCase() === part.toLowerCase());
      return {
        exists: Boolean(caseInsensitive),
        exactCase: false,
        actualName: caseInsensitive ?? null,
        fullPath: path.join(PUBLIC_DIR, ...parts),
      };
    }
    current = path.join(current, part);
  }
  return { exists: true, exactCase: true, fullPath: current };
}

async function inspectAsset(webPath, { minBytes, minWidth }) {
  const resolved = resolveExactCaseUnderPublic(webPath);
  if (!resolved.exists || !resolved.exactCase) {
    return {
      path: webPath,
      status: 'FAIL',
      sizeKB: '-',
      width: '-',
      height: '-',
      format: '-',
      reason: resolved.exists
        ? `Casing mismatch (found ${resolved.actualName})`
        : 'File missing on disk',
    };
  }

  let sizeBytes = 0;
  try {
    sizeBytes = statSync(resolved.fullPath).size;
  } catch (err) {
    return {
      path: webPath,
      status: 'FAIL',
      sizeKB: '-',
      width: '-',
      height: '-',
      format: '-',
      reason: `stat error: ${err.message}`,
    };
  }

  const sizeKB = (sizeBytes / 1024).toFixed(1);
  if (sizeBytes <= minBytes) {
    return {
      path: webPath,
      status: 'FAIL',
      sizeKB,
      width: '-',
      height: '-',
      format: '-',
      reason: `File size ${sizeBytes} B <= ${minBytes} B`,
    };
  }

  try {
    const meta = await sharp(resolved.fullPath).metadata();
    const width = meta.width ?? 0;
    const height = meta.height ?? 0;
    if (minWidth > 0 && width < minWidth) {
      return {
        path: webPath,
        status: 'FAIL',
        sizeKB,
        width: String(width),
        height: String(height),
        format: meta.format ?? '?',
        reason: `Width ${width}px < ${minWidth}px`,
      };
    }
    return {
      path: webPath,
      status: 'PASS',
      sizeKB,
      width: String(width),
      height: String(height),
      format: meta.format ?? '?',
      reason: 'OK',
    };
  } catch (err) {
    return {
      path: webPath,
      status: 'FAIL',
      sizeKB,
      width: '-',
      height: '-',
      format: '-',
      reason: `sharp decode error: ${err.message}`,
    };
  }
}

const HIGHRES_NEW_SLUGS = new Set(['cobalt', 'arsenic', 'misch-metal', 'ferro-niobium']);

async function main() {
  const products = await loadProducts();
  const productImageSet = new Set(products.map((p) => p.image));
  const productRows = [];
  let failCount = 0;

  for (const product of products) {
    // Newly sourced photos require >= 1200px; existing 16 company warehouse photos require >= 800px
    const minWidth = HIGHRES_NEW_SLUGS.has(product.slug) ? 1200 : 800;
    const res = await inspectAsset(product.image, { minBytes: 8192, minWidth });
    if (res.status !== 'PASS') failCount++;
    productRows.push({
      Product: product.slug,
      File: product.image,
      MinW: `${minWidth}px`,
      Status: res.status,
      SizeKB: res.sizeKB,
      Dimensions: res.width !== '-' ? `${res.width}x${res.height}` : '-',
      Reason: res.reason,
    });
  }

  console.log('\n=== PRODUCT IMAGES AUDIT ===');
  console.table(productRows);

  const otherPaths = collectOtherImagePaths(productImageSet);
  const otherRows = [];
  for (const p of otherPaths) {
    const res = await inspectAsset(p, { minBytes: 0, minWidth: 0 });
    if (res.status !== 'PASS') failCount++;
    otherRows.push({
      File: p,
      Status: res.status,
      SizeKB: res.sizeKB,
      Dimensions: res.width !== '-' ? `${res.width}x${res.height}` : '-',
      Format: res.format,
      Reason: res.reason,
    });
  }

  console.log('=== OTHER SITE IMAGES AUDIT ===');
  console.table(otherRows);

  const company = await loadCompany();
  if (company.csrPolicyAvailable) {
    const csrResolved = resolveExactCaseUnderPublic(company.csrPolicyUrl);
    if (!csrResolved.exists || !csrResolved.exactCase) {
      console.error(`CSR policy file missing or mis-cased: ${company.csrPolicyUrl}`);
      failCount++;
    } else {
      const pdfBuf = readFileSync(csrResolved.fullPath);
      const pdfBytes = pdfBuf.length;
      if (pdfBytes < 20 * 1024) {
        console.error(
          `CSR policy PDF is ${pdfBytes} B (< 20 KB), but company.csrPolicyAvailable is true.`,
        );
        failCount++;
      } else if (!pdfBuf.subarray(0, 5).equals(Buffer.from('%PDF-'))) {
        console.error(`CSR policy file does not have a valid %PDF- header: ${company.csrPolicyUrl}`);
        failCount++;
      } else if (pdfBytes > 3 * 1024 * 1024) {
        console.warn(
          `[warn] CSR policy PDF is ${(pdfBytes / (1024 * 1024)).toFixed(2)} MB (> 3 MB); consider compressing.`,
        );
      }
    }
  }

  if (failCount > 0) {
    console.error(`\nImage audit FAILED (${failCount} failing asset(s)).`);
    process.exit(1);
  }
  console.log(`\nImage audit PASSED (${products.length} products + ${otherPaths.length} site assets).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
