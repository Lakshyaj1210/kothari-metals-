/**
 * Unit check asserting exact E.164 hrefs for every phone display string
 * in src/data/branches.ts and src/data/company.ts.
 *
 * Usage: npm run test:phone
 */

import assert from 'node:assert/strict';
import { rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const esbuild = createRequire(path.join(ROOT_DIR, 'package.json'))('esbuild');

async function loadTs(relPath) {
  const out = path.join(os.tmpdir(), `kml-test-${path.basename(relPath)}-${process.pid}.mjs`);
  await esbuild.build({
    entryPoints: [path.join(ROOT_DIR, relPath)],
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

const { parsePhones } = await loadTs('src/lib/phone.ts');
const { branches } = await loadTs('src/data/branches.ts');
const { company } = await loadTs('src/data/company.ts');

const EXPECTED = {
  '+91-33-40220700 (30 lines)': [
    { label: '+91-33-40220700 (30 lines)', href: 'tel:+913340220700' },
  ],
  '+91-33-24566921/22': [
    { label: '+91-33-24566921', href: 'tel:+913324566921' },
    { label: '+91-33-24566922', href: 'tel:+913324566922' },
  ],
  '+91-9007822771': [{ label: '+91-9007822771', href: 'tel:+919007822771' }],
  '022-27401452/53/54': [
    { label: '022-27401452', href: 'tel:+912227401452' },
    { label: '022-27401453', href: 'tel:+912227401453' },
    { label: '022-27401454', href: 'tel:+912227401454' },
  ],
  '+91-9769928273': [{ label: '+91-9769928273', href: 'tel:+919769928273' }],
  '+91-79-32408211': [{ label: '+91-79-32408211', href: 'tel:+917932408211' }],
  '+91-7818080099': [{ label: '+91-7818080099', href: 'tel:+917818080099' }],
  '+91-44-25590200 / 3153': [
    { label: '+91-44-25590200', href: 'tel:+914425590200' },
    { label: '+91-44-25593153', href: 'tel:+914425593153' },
  ],
  '+91-9566031130': [{ label: '+91-9566031130', href: 'tel:+919566031130' }],
  '+91-124-4010524 / 4222234': [
    { label: '+91-124-4010524', href: 'tel:+911244010524' },
    { label: '+91-124-4222234', href: 'tel:+911244222234' },
  ],
  '+91-9350557254': [{ label: '+91-9350557254', href: 'tel:+919350557254' }],
  '080-49542549': [{ label: '080-49542549', href: 'tel:+918049542549' }],
  '+91-9008877779': [{ label: '+91-9008877779', href: 'tel:+919008877779' }],
  '+91-9915443300': [{ label: '+91-9915443300', href: 'tel:+919915443300' }],
};

const allPhones = [
  ...company.headOffice.phones.map((p) => ({ source: 'company.headOffice', raw: p })),
  ...branches.flatMap((b) => b.phones.map((p) => ({ source: `branch:${b.id}`, raw: p }))),
];

const tableRows = [];
for (const entry of allPhones) {
  const actual = parsePhones(entry.raw);
  const expected = EXPECTED[entry.raw];
  assert.ok(expected, `Missing test expectation for "${entry.raw}" from ${entry.source}`);
  assert.deepEqual(actual, expected, `Mismatch for "${entry.raw}"`);
  for (const item of actual) {
    assert.match(item.href, /^tel:\+91\d{10}$/, `Invalid E.164 href "${item.href}"`);
  }
  tableRows.push({
    Source: entry.source,
    Display: entry.raw,
    ParsedHrefs: actual.map((a) => a.href).join(', '),
    Status: 'PASS',
  });
}

console.table(tableRows);
console.log(`Phone parser verification PASSED (${allPhones.length} entries).`);
