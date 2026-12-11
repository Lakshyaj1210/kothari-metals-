/**
 * Unit test runner for api/enquiry.ts using fake req/res objects.
 * Uses esbuild (bundled with Vite) to compile api/enquiry.ts cleanly just like Vercel.
 *
 * Usage: npm run test:enquiry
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
const require = createRequire(path.join(ROOT_DIR, 'package.json'));
const esbuild = require('esbuild');

const tmpOut = path.join(os.tmpdir(), `kml-api-enquiry-${process.pid}.mjs`);
await esbuild.build({
  entryPoints: [path.join(ROOT_DIR, 'api', 'enquiry.ts')],
  bundle: true,
  platform: 'node',
  format: 'esm',
  packages: 'external',
  outfile: tmpOut,
  logLevel: 'silent',
});

// Resolve external packages (`zod`, `nodemailer`) relative to project root
const apiDir = path.join(ROOT_DIR, 'scripts');
const modUrl = pathToFileURL(tmpOut).href;
// Re-run via Node ESM with root-resolvable wrapper when needed
let handler;
try {
  ({ default: handler } = await import(modUrl));
} catch {
  // Fallback if Node resolves externals relative to tmpdir instead of ROOT_DIR
  const bundledFile = path.join(ROOT_DIR, 'node_modules', `.kml-api-enquiry-${process.pid}.mjs`);
  await esbuild.build({
    entryPoints: [path.join(ROOT_DIR, 'api', 'enquiry.ts')],
    bundle: true,
    platform: 'node',
    format: 'esm',
    packages: 'external',
    outfile: bundledFile,
    logLevel: 'silent',
  });
  ({ default: handler } = await import(pathToFileURL(bundledFile).href));
  rmSync(bundledFile, { force: true });
} finally {
  rmSync(tmpOut, { force: true });
}
void apiDir;

function createMockRes() {
  return {
    statusCode: 200,
    headers: {},
    body: null,
    setHeader(k, v) {
      this.headers[k.toLowerCase()] = v;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      this.body = data;
      return this;
    },
  };
}

function makeReq({
  method = 'POST',
  origin = 'https://kotharimetals.vercel.app',
  ip = '203.0.113.10',
  body = {},
  headers = {},
} = {}) {
  return {
    method,
    headers: {
      ...(origin ? { origin } : {}),
      'x-forwarded-for': ip,
      'content-type': 'application/json',
      ...headers,
    },
    socket: { remoteAddress: ip },
    body,
  };
}

const validPayload = () => ({
  formType: 'enquiry',
  fullName: 'Aarav Mehta',
  phone: '+91 9830011223',
  email: 'aarav@example.com',
  companyName: 'Test Foundry Pvt Ltd',
  product: 'Primary Nickel',
  grade: '4" x 4" Cathodes',
  quantity: '20',
  unit: 'MT',
  deliveryLocation: 'Kolkata',
  comments: 'Please quote CIF Haldia.',
  website: '',
  ts: Date.now() - 10_000,
});

const tests = [
  {
    name: 'GET request -> 405 method_not_allowed (Allow: POST)',
    env: {},
    req: () => makeReq({ method: 'GET', ip: '198.51.100.8' }),
    check: (res) => {
      assert.equal(res.statusCode, 405);
      assert.equal(res.headers.allow, 'POST');
      assert.equal(res.body?.code, 'method_not_allowed');
    },
  },
  {
    name: 'Invalid JSON body -> 400 invalid_json',
    env: {},
    req: () => makeReq({ ip: '198.51.100.9', body: '{not-valid-json' }),
    check: (res) => {
      assert.equal(res.statusCode, 400);
      assert.equal(res.body?.code, 'invalid_json');
    },
  },
  {
    name: 'Valid payload (ENQUIRY_DRY_RUN=true)',
    env: { ENQUIRY_DRY_RUN: 'true', RESEND_API_KEY: '', SMTP_HOST: '' },
    req: () => makeReq({ ip: '198.51.100.1', body: validPayload() }),
    check: (res) => {
      assert.equal(res.statusCode, 200);
      assert.equal(res.body?.ok, true);
    },
  },
  {
    name: 'Missing required fields -> 400 validation_error',
    env: { ENQUIRY_DRY_RUN: 'true' },
    req: () => makeReq({ ip: '198.51.100.2', body: { formType: 'enquiry', ts: Date.now() - 10_000 } }),
    check: (res) => {
      assert.equal(res.statusCode, 400);
      assert.equal(res.body?.ok, false);
      assert.equal(res.body?.code, 'validation_error');
    },
  },
  {
    name: 'Honeypot filled -> 400 spam_detected',
    env: { ENQUIRY_DRY_RUN: 'true' },
    req: () =>
      makeReq({
        ip: '198.51.100.3',
        body: { ...validPayload(), website: 'https://spam.example' },
      }),
    check: (res) => {
      assert.equal(res.statusCode, 400);
      assert.equal(res.body?.code, 'spam_detected');
    },
  },
  {
    name: 'Too-fast submit (< 2.5s) -> 400 invalid_timestamp',
    env: { ENQUIRY_DRY_RUN: 'true' },
    req: () =>
      makeReq({
        ip: '198.51.100.4',
        body: { ...validPayload(), ts: Date.now() - 500 },
      }),
    check: (res) => {
      assert.equal(res.statusCode, 400);
      assert.equal(res.body?.code, 'invalid_timestamp');
    },
  },
  {
    name: 'Bad origin -> 403 forbidden_origin',
    env: { ENQUIRY_DRY_RUN: 'true' },
    req: () =>
      makeReq({
        ip: '198.51.100.5',
        origin: 'https://evil-phishing-site.example',
        body: validPayload(),
      }),
    check: (res) => {
      assert.equal(res.statusCode, 403);
      assert.equal(res.body?.code, 'forbidden_origin');
    },
  },
  {
    name: 'Oversized body (> 20 KB) -> 413 payload_too_large',
    env: { ENQUIRY_DRY_RUN: 'true' },
    req: () =>
      makeReq({
        ip: '198.51.100.6',
        body: { ...validPayload(), comments: 'x'.repeat(25_000) },
      }),
    check: (res) => {
      assert.equal(res.statusCode, 413);
      assert.equal(res.body?.code, 'payload_too_large');
    },
  },
  {
    name: 'Not configured (no Resend/SMTP, dry run off) -> 503 not_configured',
    env: { ENQUIRY_DRY_RUN: 'false', RESEND_API_KEY: '', SMTP_HOST: '' },
    req: () => makeReq({ ip: '198.51.100.7', body: validPayload() }),
    check: (res) => {
      assert.equal(res.statusCode, 503);
      assert.equal(res.body?.ok, false);
      assert.equal(res.body?.code, 'not_configured');
    },
  },
];

const results = [];
let failures = 0;

for (const tc of tests) {
  const prevEnv = {};
  for (const [k, v] of Object.entries(tc.env)) {
    prevEnv[k] = process.env[k];
    if (v === '') delete process.env[k];
    else process.env[k] = v;
  }

  const res = createMockRes();
  try {
    await handler(tc.req(), res);
    tc.check(res);
    results.push({ Test: tc.name, HTTP: res.statusCode, Code: res.body?.code ?? 'ok', Status: 'PASS' });
  } catch (err) {
    failures++;
    results.push({
      Test: tc.name,
      HTTP: res.statusCode,
      Code: res.body?.code ?? String(err),
      Status: 'FAIL',
    });
    console.error(`FAIL [${tc.name}]:`, err);
  } finally {
    for (const [k, v] of Object.entries(prevEnv)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  }
}

console.table(results);
if (failures > 0) {
  process.exit(1);
}
console.log(`Enquiry API handler tests PASSED (${tests.length}/${tests.length}).`);
