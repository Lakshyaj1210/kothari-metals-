import { createHash } from 'node:crypto';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { apiSubmissionSchema, type ApiSubmissionPayload } from './_lib/enquirySchema.js';

const MAX_BODY_BYTES = 20 * 1024;
const MIN_SUBMIT_AGE_MS = 2500;
const MAX_SUBMIT_AGE_MS = 24 * 60 * 60 * 1000;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 8;

// Best-effort in-memory rate limit (per-instance on serverless runtimes)
const rateLimitStore = new Map<string, number[]>();

function stripCrlf(value: string | undefined | null): string {
  return (value ?? '').replace(/[\r\n\0]+/g, ' ').trim();
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function firstHeaderIp(value: string | string[] | undefined): string | null {
  const raw = Array.isArray(value) ? value[0] : value;
  if (typeof raw !== 'string') return null;
  const first = raw.split(',')[0]?.trim();
  if (!first || first.toLowerCase() === 'unknown') return null;
  return first.replace(/^::ffff:/i, '');
}

function getRateLimitKey(req: VercelRequest): string | null {
  const forwarded =
    firstHeaderIp(req.headers['x-forwarded-for']) ??
    firstHeaderIp(req.headers['x-real-ip']) ??
    firstHeaderIp(req.headers['x-vercel-forwarded-for']);

  if (forwarded) return forwarded;

  // Never fall back to socket.remoteAddress on Vercel, as it reflects Vercel's internal edge IP.
  const isVercelEdge = Boolean(process.env.VERCEL || req.headers['x-vercel-id']);
  if (isVercelEdge) return null;

  const socketAddr = req.socket?.remoteAddress?.trim().replace(/^::ffff:/i, '');
  if (!socketAddr || socketAddr.toLowerCase() === 'unknown') return null;
  return socketAddr;
}

function getRecentHits(ipKey: string, now: number): number[] {
  const history = rateLimitStore.get(ipKey) ?? [];
  const recent = history.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  if (recent.length > 0) {
    rateLimitStore.set(ipKey, recent);
  } else {
    rateLimitStore.delete(ipKey);
  }
  return recent;
}

function isRateLimited(ipKey: string, now: number): { limited: boolean; count: number } {
  const recent = getRecentHits(ipKey, now);
  return { limited: recent.length >= RATE_LIMIT_MAX_REQUESTS, count: recent.length };
}

function recordRateLimitHit(ipKey: string, now: number): void {
  const recent = getRecentHits(ipKey, now);
  recent.push(now);
  rateLimitStore.set(ipKey, recent);
}

function extractHost(urlOrHost: string | undefined): string | null {
  if (!urlOrHost) return null;
  const trimmed = urlOrHost.trim();
  if (!trimmed) return null;
  try {
    const parsed = trimmed.includes('://') ? new URL(trimmed) : new URL(`https://${trimmed}`);
    return parsed.hostname.toLowerCase();
  } catch {
    return null;
  }
}

function isOriginAllowed(req: VercelRequest): boolean {
  const originHeader = typeof req.headers.origin === 'string' ? req.headers.origin : undefined;
  const refererHeader = typeof req.headers.referer === 'string' ? req.headers.referer : undefined;
  const sourceHost = extractHost(originHeader) ?? extractHost(refererHeader);
  if (!sourceHost) return false;

  const allowedEnv = (process.env.ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((s) => extractHost(s))
    .filter((h): h is string => Boolean(h));

  const siteHost = extractHost(process.env.VITE_SITE_URL || 'https://kotharimetals.vercel.app');
  const vercelHost = extractHost(process.env.VERCEL_URL);

  const explicitHosts = new Set<string>(allowedEnv);
  if (siteHost) explicitHosts.add(siteHost);
  if (vercelHost) explicitHosts.add(vercelHost);

  if (explicitHosts.has(sourceHost)) return true;

  // When ALLOWED_ORIGINS is not explicitly overridden, allow this project's Vercel preview domains
  if (allowedEnv.length === 0 && /^kothari-?metals[a-z0-9-]*\.vercel\.app$/i.test(sourceHost)) {
    return true;
  }

  return false;
}

async function readJsonBody(
  req: VercelRequest,
): Promise<{ ok: true; data: unknown } | { ok: false; status: number; code: string; message: string }> {
  const contentLen = Number(req.headers['content-length'] ?? 0);
  if (Number.isFinite(contentLen) && contentLen > MAX_BODY_BYTES) {
    return {
      ok: false,
      status: 413,
      code: 'payload_too_large',
      message: 'Request body exceeds 20 KB limit.',
    };
  }

  let parsedBody: unknown;
  try {
    parsedBody = req.body;
  } catch {
    return { ok: false, status: 400, code: 'invalid_json', message: 'Invalid JSON payload.' };
  }

  if (parsedBody !== undefined) {
    if (typeof parsedBody === 'string') {
      if (Buffer.byteLength(parsedBody, 'utf8') > MAX_BODY_BYTES) {
        return {
          ok: false,
          status: 413,
          code: 'payload_too_large',
          message: 'Request body exceeds 20 KB limit.',
        };
      }
      try {
        return { ok: true, data: JSON.parse(parsedBody) as unknown };
      } catch {
        return { ok: false, status: 400, code: 'invalid_json', message: 'Invalid JSON payload.' };
      }
    }

    const serialized = JSON.stringify(parsedBody);
    if (Buffer.byteLength(serialized, 'utf8') > MAX_BODY_BYTES) {
      return {
        ok: false,
        status: 413,
        code: 'payload_too_large',
        message: 'Request body exceeds 20 KB limit.',
      };
    }
    return { ok: true, data: parsedBody };
  }

  // Stream fallback if body parser was not run
  if (typeof (req as unknown as AsyncIterable<Buffer | string>)[Symbol.asyncIterator] === 'function') {
    const chunks: Buffer[] = [];
    let total = 0;
    for await (const chunk of req as unknown as AsyncIterable<Buffer | string>) {
      const buf = typeof chunk === 'string' ? Buffer.from(chunk, 'utf8') : chunk;
      total += buf.length;
      if (total > MAX_BODY_BYTES) {
        return {
          ok: false,
          status: 413,
          code: 'payload_too_large',
          message: 'Request body exceeds 20 KB limit.',
        };
      }
      chunks.push(buf);
    }
    const raw = Buffer.concat(chunks).toString('utf8').trim();
    if (!raw) {
      return { ok: false, status: 400, code: 'empty_body', message: 'Request body is required.' };
    }
    try {
      return { ok: true, data: JSON.parse(raw) as unknown };
    } catch {
      return { ok: false, status: 400, code: 'invalid_json', message: 'Invalid JSON payload.' };
    }
  }

  return { ok: false, status: 400, code: 'empty_body', message: 'Request body is required.' };
}

function formatIstTimestamp(date: Date): string {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'medium',
    hour12: true,
  }).format(date);
}

function buildEmailContent(payload: ApiSubmissionPayload) {
  const istTime = formatIstTimestamp(new Date());
  const subject =
    payload.formType === 'enquiry'
      ? stripCrlf(
          `[Website Enquiry] ${payload.product} — ${payload.fullName}${
            payload.companyName ? `, ${payload.companyName}` : ''
          }`,
        )
      : stripCrlf(`[Website Contact] ${payload.subject} — ${payload.fullName}`);

  const rows: Array<[string, string]> = [
    ['Submission Type', payload.formType === 'enquiry' ? 'Commercial Enquiry' : 'General Contact'],
    ['Full Name', payload.fullName],
    ['Phone', payload.phone],
    ['Email', payload.email],
  ];

  if (payload.formType === 'enquiry') {
    if (payload.companyName) rows.push(['Company', payload.companyName]);
    rows.push(['Product', payload.product]);
    if (payload.grade) rows.push(['Grade / Specification', payload.grade]);
    if (payload.quantity) rows.push(['Quantity', `${payload.quantity} ${payload.unit}`]);
    if (payload.deliveryLocation) rows.push(['Delivery Location', payload.deliveryLocation]);
    if (payload.requiredBy) rows.push(['Required By', payload.requiredBy]);
    if (payload.comments) rows.push(['Comments / Packaging Notes', payload.comments]);
  } else {
    rows.push(['Subject', payload.subject]);
    rows.push(['Message', payload.comments]);
  }

  rows.push(['Page URL', payload.pageUrl || 'Not provided']);
  rows.push(['Timestamp (IST)', `${istTime} IST`]);

  const text = rows.map(([k, v]) => `${k}: ${v}`).join('\n');

  const htmlRows = rows
    .map(
      ([k, v]) => `
        <tr>
          <td style="padding:8px 12px;border:1px solid #cbd5e1;background:#f8fafc;font-weight:600;color:#0f172a;vertical-align:top;width:190px;">
            ${escapeHtml(k)}
          </td>
          <td style="padding:8px 12px;border:1px solid #cbd5e1;color:#1e293b;white-space:pre-wrap;">
            ${escapeHtml(v)}
          </td>
        </tr>`,
    )
    .join('');

  const html = `
    <div style="font-family:Arial,Helvetica,sans-serif;max-width:680px;margin:0 auto;color:#0f172a;">
      <h2 style="margin:0 0 12px;color:#0a1a33;">Kothari Metals Limited — ${
        payload.formType === 'enquiry' ? 'New Website Enquiry' : 'New Contact Message'
      }</h2>
      <table style="width:100%;border-collapse:collapse;font-size:14px;line-height:1.5;">
        ${htmlRows}
      </table>
    </div>
  `.trim();

  return { subject, text, html };
}

function parseAddressList(value: string | undefined, fallback: string[] = []): string[] {
  const list = (value ?? '')
    .split(',')
    .map((s) => stripCrlf(s))
    .filter(Boolean);
  return list.length > 0 ? list : fallback;
}

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ ok: false, code: 'method_not_allowed', message: 'Method not allowed.' });
    return;
  }

  if (!isOriginAllowed(req)) {
    res.status(403).json({
      ok: false,
      code: 'forbidden_origin',
      message: 'Submissions from this origin are not permitted.',
    });
    return;
  }

  const now = Date.now();
  const bodyResult = await readJsonBody(req);
  if (!bodyResult.ok) {
    res.status(bodyResult.status).json({
      ok: false,
      code: bodyResult.code,
      message: bodyResult.message,
    });
    return;
  }

  const rawBody = bodyResult.data as Record<string, unknown> | null;
  if (rawBody && typeof rawBody.website === 'string' && rawBody.website.length > 0) {
    res.status(400).json({ ok: false, code: 'spam_detected', message: 'Invalid submission.' });
    return;
  }

  const parsed = apiSubmissionSchema.safeParse(rawBody);
  if (!parsed.success) {
    res.status(400).json({
      ok: false,
      code: 'validation_error',
      message: parsed.error.issues[0]?.message || 'Please check the required form fields.',
    });
    return;
  }

  const payload = parsed.data;
  const submitAge = now - payload.ts;
  if (submitAge < MIN_SUBMIT_AGE_MS || submitAge > MAX_SUBMIT_AGE_MS) {
    res.status(400).json({
      ok: false,
      code: 'invalid_timestamp',
      message: 'Form session expired or submitted too quickly. Please review and try again.',
    });
    return;
  }

  const toList = parseAddressList(process.env.ENQUIRY_TO, ['sales@kotharimetals.in']);
  const ccList = parseAddressList(process.env.ENQUIRY_CC);
  const fromAddress = stripCrlf(
    process.env.ENQUIRY_FROM || 'Kothari Metals Website <noreply@kotharimetals.in>',
  );
  const replyTo = stripCrlf(payload.email);
  const { subject, text, html } = buildEmailContent(payload);

  if (process.env.ENQUIRY_DRY_RUN === 'true') {
    console.info('[enquiry]', { formType: payload.formType, ok: true, provider: 'dry-run' });
    res.status(200).json({ ok: true, message: 'Enquiry received (dry run).' });
    return;
  }

  const rateLimitKey = getRateLimitKey(req);
  if (rateLimitKey) {
    const { limited, count } = isRateLimited(rateLimitKey, now);
    if (limited) {
      const keyHash = createHash('sha256').update(rateLimitKey).digest('hex').slice(0, 8);
      console.warn('[enquiry] rate_limited', {
        keyHash,
        count,
        windowMs: RATE_LIMIT_WINDOW_MS,
      });
      res.status(429).json({
        ok: false,
        code: 'rate_limited',
        message: 'Too many requests. Please wait a few minutes before submitting again.',
      });
      return;
    }
  }

  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  if (resendApiKey) {
    try {
      const resendBody: Record<string, unknown> = {
        from: fromAddress,
        to: toList,
        reply_to: replyTo,
        subject,
        html,
        text,
      };
      if (ccList.length > 0) resendBody.cc = ccList;

      const upstream = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(resendBody),
      });

      if (!upstream.ok) {
        console.error('[enquiry]', {
          formType: payload.formType,
          ok: false,
          provider: 'resend',
          status: upstream.status,
        });
        res.status(502).json({
          ok: false,
          code: 'delivery_failed',
          message: 'Unable to deliver email right now.',
        });
        return;
      }

      if (rateLimitKey) recordRateLimitHit(rateLimitKey, now);
      console.info('[enquiry]', { formType: payload.formType, ok: true, provider: 'resend' });
      res.status(200).json({ ok: true, message: 'Enquiry sent successfully.' });
      return;
    } catch {
      console.error('[enquiry]', { formType: payload.formType, ok: false, provider: 'resend' });
      res.status(502).json({
        ok: false,
        code: 'delivery_failed',
        message: 'Unable to deliver email right now.',
      });
      return;
    }
  }

  const smtpHost = process.env.SMTP_HOST?.trim();
  if (smtpHost) {
    try {
      const { default: nodemailer } = await import('nodemailer');
      const port = Number(process.env.SMTP_PORT || 587);
      const secure = process.env.SMTP_SECURE === 'true' || port === 465;
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port,
        secure,
        auth:
          process.env.SMTP_USER && process.env.SMTP_PASS
            ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
            : undefined,
      });

      await transporter.sendMail({
        from: fromAddress,
        to: toList,
        cc: ccList.length > 0 ? ccList : undefined,
        replyTo,
        subject,
        text,
        html,
      });

      if (rateLimitKey) recordRateLimitHit(rateLimitKey, now);
      console.info('[enquiry]', { formType: payload.formType, ok: true, provider: 'smtp' });
      res.status(200).json({ ok: true, message: 'Enquiry sent successfully.' });
      return;
    } catch {
      console.error('[enquiry]', { formType: payload.formType, ok: false, provider: 'smtp' });
      res.status(502).json({
        ok: false,
        code: 'delivery_failed',
        message: 'Unable to deliver email right now.',
      });
      return;
    }
  }

  console.warn('[enquiry]', { formType: payload.formType, ok: false, provider: 'none' });
  res.status(503).json({
    ok: false,
    code: 'not_configured',
    message: 'Email delivery service is not configured yet.',
  });
}
