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
  socket = undefined,
} = {}) {
  const hdrs = {
    ...(origin ? { origin } : {}),
    'content-type': 'application/json',
    ...headers,
  };
  if (ip) {
    hdrs['x-forwarded-for'] = ip;
  }
  return {
    method,
    headers: hdrs,
    socket: socket !== undefined ? socket : ip ? { remoteAddress: ip } : {},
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

// Multi-request rate limiter checks (with mocked Resend fetch)
const rateResults = [];
const originalFetch = globalThis.fetch;
const savedResendKey = process.env.RESEND_API_KEY;
const savedDryRun = process.env.ENQUIRY_DRY_RUN;
const savedWarn = console.warn;
const warnPayloads = [];

async function runWithEnv(envOverrides, fn) {
  const prev = {};
  for (const [k, v] of Object.entries(envOverrides)) {
    prev[k] = process.env[k];
    if (v === '') delete process.env[k];
    else process.env[k] = v;
  }
  try {
    return await fn();
  } finally {
    for (const [k, v] of Object.entries(prev)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  }
}

try {
  globalThis.fetch = async () =>
    new Response(JSON.stringify({ id: 'mock-email-id' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  process.env.RESEND_API_KEY = 're_test_mock_key';
  delete process.env.ENQUIRY_DRY_RUN;
  console.warn = (...args) => warnPayloads.push(args);

  // 1) Two different IPs do not affect each other; 429 on 9th accepted submission
  const ipA = '203.0.113.51';
  const ipB = '203.0.113.52';
  for (let i = 0; i < 8; i++) {
    const r = createMockRes();
    await handler(makeReq({ ip: ipA, body: validPayload() }), r);
    assert.equal(r.statusCode, 200, `IP A submission #${i + 1} should succeed`);
  }
  const rA9 = createMockRes();
  await handler(makeReq({ ip: ipA, body: validPayload() }), rA9);
  assert.equal(rA9.statusCode, 429);
  assert.equal(rA9.body?.code, 'rate_limited');
  const lastWarn = warnPayloads.at(-1)?.[1];
  assert.equal(typeof lastWarn?.keyHash, 'string');
  assert.equal(lastWarn?.keyHash?.length, 8);
  assert.equal(lastWarn?.count, 8);
  assert.equal(lastWarn?.windowMs, 600_000);

  const rB1 = createMockRes();
  await handler(makeReq({ ip: ipB, body: validPayload() }), rB1);
  assert.equal(rB1.statusCode, 200, 'Different IP B must not be affected by IP A');
  rateResults.push({ Test: 'Rate limit: 8 OK then 429; isolated per IP', HTTP: '200 -> 429', Status: 'PASS' });

  // 2) Missing IP headers (and Vercel edge socket ignored) never create a shared bucket
  for (let i = 0; i < 10; i++) {
    const r = createMockRes();
    await handler(
      makeReq({
        ip: null,
        headers: { 'x-vercel-id': 'bom1::edge-test' },
        socket: { remoteAddress: '10.0.0.1' },
        body: validPayload(),
      }),
      r,
    );
    assert.equal(r.statusCode, 200, `Missing-IP request #${i + 1} should skip limiter`);
  }
  rateResults.push({ Test: 'Missing IP headers never share bucket or hit 429', HTTP: '200 x10', Status: 'PASS' });

  // 3) Invalid requests + dry-run requests are NOT counted toward IP C's quota
  const ipC = '203.0.113.53';
  const rMethod = createMockRes();
  await handler(makeReq({ method: 'GET', ip: ipC }), rMethod);
  assert.equal(rMethod.statusCode, 405);

  const rInvalid = createMockRes();
  await handler(makeReq({ ip: ipC, body: { formType: 'enquiry', ts: Date.now() - 10_000 } }), rInvalid);
  assert.equal(rInvalid.statusCode, 400);

  const rHoneypot = createMockRes();
  await handler(makeReq({ ip: ipC, body: { ...validPayload(), website: 'spam' } }), rHoneypot);
  assert.equal(rHoneypot.statusCode, 400);

  await runWithEnv({ ENQUIRY_DRY_RUN: 'true' }, async () => {
    for (let i = 0; i < 10; i++) {
      const rDry = createMockRes();
      await handler(makeReq({ ip: ipC, body: validPayload() }), rDry);
      assert.equal(rDry.statusCode, 200);
    }
  });

  for (let i = 0; i < 8; i++) {
    const rReal = createMockRes();
    await handler(makeReq({ ip: ipC, body: validPayload() }), rReal);
    assert.equal(rReal.statusCode, 200, `Real request #${i + 1} after dry runs should succeed`);
  }
  const rC9 = createMockRes();
  await handler(makeReq({ ip: ipC, body: validPayload() }), rC9);
  assert.equal(rC9.statusCode, 429);
  rateResults.push({ Test: 'Dry-run & invalid requests not counted toward 8/10min limit', HTTP: '200 x8 -> 429', Status: 'PASS' });
} finally {
  globalThis.fetch = originalFetch;
  console.warn = savedWarn;
  if (savedResendKey === undefined) delete process.env.RESEND_API_KEY;
  else process.env.RESEND_API_KEY = savedResendKey;
  if (savedDryRun === undefined) delete process.env.ENQUIRY_DRY_RUN;
  else process.env.ENQUIRY_DRY_RUN = savedDryRun;
}

console.table(rateResults);
console.log(
  `Enquiry API handler tests PASSED (${tests.length + rateResults.length}/${tests.length + rateResults.length}).`,
);
