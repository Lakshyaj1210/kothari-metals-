# Enquiry & Contact Form Email Setup Guide (IT Team)

This guide explains how the Kothari Metals Limited website sends Enquiry (`/enquiry`) and Contact (`/contact`) form submissions directly to the company sales inbox without touching code.

---

## How It Works

1. A customer fills out **Request a Quote** (`/enquiry`) or **Contact Us** (`/contact`) in the browser.
2. The website validates all inputs and sends a `POST` request to `/api/enquiry` (a Vercel Node.js serverless function in `api/enquiry.ts`), unless `VITE_FORM_ENDPOINT` is explicitly set to an external service.
3. `/api/enquiry` checks origin headers, rate limits, honeypot & timestamp anti-spam guards, and dispatches an email (with `Reply-To` set to the customer's email) using either **Resend** (recommended) or **SMTP**.
4. If email delivery is unconfigured or unreachable (`503` / network issue), the form automatically shows an **Open email draft (`mailto:`)** button alongside the sales phone number and email so no enquiry is lost.

---

## Option A (Recommended): Resend

Resend provides reliable transactional email delivery over HTTPS API with minimal DNS setup.

1. Create a Resend account at https://resend.com.
2. In Resend **Domains**, add the company sending domain (e.g. `kotharimetals.in`) and add the **SPF** (`TXT`) and **DKIM** (`CNAME`/`TXT`) DNS records displayed by Resend in your DNS provider. Wait until Resend shows the domain as **Verified**.
3. Create an API key in Resend (**API Keys → Create API Key** — sending access only).
4. In the **Vercel Dashboard → Project Settings → Environment Variables**, add:
   - `RESEND_API_KEY` = `re_...` *(Secret)*
   - `ENQUIRY_TO` = `sales@kotharimetals.in` *(or comma-separated recipient emails)*
   - `ENQUIRY_FROM` = `Kothari Metals Website <noreply@kotharimetals.in>` *(must use your verified domain)*
   - `ENQUIRY_CC` = *(optional comma-separated CC emails)*
   - `ALLOWED_ORIGINS` = `kotharimetals.vercel.app,kotharimetals.in,www.kotharimetals.in` *(comma-separated allowed hostnames)*
5. Redeploy the site so the environment variables take effect.

---

## Option B: Company SMTP (Microsoft 365 / Google Workspace)

If you prefer sending through an existing dedicated company mailbox (e.g. `website-noreply@kotharimetals.in`):

- **Microsoft 365:** Use `SMTP_HOST=smtp.office365.com`, `SMTP_PORT=587`, `SMTP_SECURE=false`. Ensure **Authenticated SMTP (`SMTP AUTH`)** is enabled for that specific mailbox in Microsoft 365 Admin Center → Users → Active users → Mail → Manage email apps. If MFA is enabled, use an App Password or dedicated SMTP relay mailbox.
- **Google Workspace:** Use `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=465`, `SMTP_SECURE=true`. Enable 2-Step Verification on the dedicated mailbox and generate a 16-character **App Password** for `SMTP_PASS`.

Set these Vercel environment variables:
- `SMTP_HOST`
- `SMTP_PORT` (`587` for STARTTLS, `465` for SSL/TLS)
- `SMTP_SECURE` (`false` for 587, `true` for 465)
- `SMTP_USER` (full mailbox email address)
- `SMTP_PASS` (mailbox password or app password)
- `ENQUIRY_FROM` (`Kothari Metals Website <that-mailbox@kotharimetals.in>`)
- `ENQUIRY_TO` (`sales@kotharimetals.in`)

> Note: If both `RESEND_API_KEY` and `SMTP_HOST` are set, `RESEND_API_KEY` takes priority.

---

## Environment Variables Reference

| Variable | Scope | Required? | Default | Purpose |
| --- | --- | --- | --- | --- |
| `RESEND_API_KEY` | Server (Vercel) | Option A | *(none)* | Resend API key for HTTPS email delivery |
| `SMTP_HOST` | Server (Vercel) | Option B | *(none)* | SMTP server hostname (fallback if Resend key unset) |
| `SMTP_PORT` | Server (Vercel) | With SMTP | `587` | SMTP port (`587` or `465`) |
| `SMTP_SECURE` | Server (Vercel) | With SMTP | `false` (`true` if 465) | Use implicit TLS (`true` on port 465) |
| `SMTP_USER` | Server (Vercel) | With SMTP | *(none)* | SMTP login username |
| `SMTP_PASS` | Server (Vercel) | With SMTP | *(none)* | SMTP password / App Password |
| `ENQUIRY_TO` | Server (Vercel) | Optional | `sales@kotharimetals.in` | Comma-separated recipient addresses |
| `ENQUIRY_CC` | Server (Vercel) | Optional | *(none)* | Comma-separated CC addresses |
| `ENQUIRY_FROM` | Server (Vercel) | Recommended | `Kothari Metals Website <noreply@kotharimetals.in>` | Verified sender address |
| `ENQUIRY_DRY_RUN` | Server (Vercel) | Optional | `false` | Set `true` to validate without sending real email |
| `ALLOWED_ORIGINS` | Server (Vercel) | Optional | `VITE_SITE_URL` host + `*.vercel.app` | Comma-separated allowed request hosts |
| `VITE_FORM_ENDPOINT` | Build/Client | Optional | *(empty → `/api/enquiry`)* | External override URL (e.g., Formspree) |

---

## How to Test Safely

1. First set `ENQUIRY_DRY_RUN=true` in Vercel (Preview or Production) and redeploy.
2. Submit the `/enquiry` or `/contact` form on the deployed URL. Confirm the UI reports success and Vercel Function Logs record `[enquiry] { formType, ok: true, provider: 'dry-run' }`.
3. Remove `ENQUIRY_DRY_RUN` (or set to `false`), redeploy, and send one real test enquiry (or temporarily point `ENQUIRY_TO` to your own IT inbox first, then switch back to `sales@kotharimetals.in`).

---

## Key Rotation

- **Resend:** Generate a new key in Resend, update `RESEND_API_KEY` in Vercel, redeploy, then revoke the old key.
- **SMTP:** Generate a new App Password (or reset mailbox password), update `SMTP_PASS` in Vercel, and redeploy.

---

## Data Processed

- Only the fields submitted by the visitor (`fullName`, `phone`, `email`, optional company/product/grade/quantity/location/date, message, page URL, and IST submission timestamp) are formatted into an internal email sent to `ENQUIRY_TO`/`ENQUIRY_CC`.
- No submission data is stored in a database, and server logs emit only redacted operational status (`formType`, `ok`, `provider`).
