# Kothari Metals Limited — Corporate Website

Production-ready corporate website for **Kothari Metals Limited** (founded 1977), a Kolkata-based importer and supplier of non-ferrous metals and ferro alloys.

## Tech Stack

- **Framework**: Vite + React 18 + TypeScript (strict mode)
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite` with `@theme` design tokens in `src/index.css`)
- **Routing**: React Router v6 (lazy-loaded routes)
- **Animations**: Framer Motion (`<MotionConfig reducedMotion="user">`) + Lenis smooth scrolling
- **Forms & Validation**: `react-hook-form` + `zod`
- **SEO**: `react-helmet-async` (per-page titles, meta descriptions, OG/Twitter tags, canonical URLs, JSON-LD `Organization` schema)
- **Icons**: `lucide-react`

---

## Getting Started

### Prerequisites
- Node.js 20+ and npm 10+

### Run Locally
```bash
npm install
npm run dev
```
The development server runs at `http://localhost:5173`.

### Lint & Format
```bash
npm run lint
npm run format
```

### Production Build & Preview
```bash
npm run build
npm run preview
```
The production bundle is output to `dist/`.

### Rebuild India Map SVG Data
The interactive branch map (`src/data/indiaMap.generated.ts`) is pre-generated from the Natural Earth 1:10m India point-of-view country boundary (`ne_10m_admin_0_countries_ind`) using a Lambert Conformal Conic projection (`d3-geo` + `topojson`). If you update branch coordinates (`lat`/`lng`) in `src/data/branches.ts`, regenerate the map data with:
```bash
npm run build:map
```

---

## Form Submission Setup (`/api/enquiry` & `VITE_FORM_ENDPOINT`)

The Enquiry (`/enquiry`) and Contact (`/contact`) forms post to `/api/enquiry` ([api/enquiry.ts](api/enquiry.ts)) by default, supporting Resend (HTTPS API) or SMTP (`nodemailer`) configured solely via Vercel environment variables. See **[docs/ENQUIRY_SETUP.md](docs/ENQUIRY_SETUP.md)** for full IT setup instructions.

- **Local `vite dev`:** Because Vite's dev server does not run Vercel `/api/*` functions, forms gracefully fall back to a pre-filled `mailto:` draft unless you run `vercel dev` or set `VITE_FORM_ENDPOINT`.
- **External override:** Optionally set `VITE_FORM_ENDPOINT` (e.g., Formspree) to bypass `/api/enquiry`.
- **Vercel routing:** `vercel.json` excludes `/api/` from the SPA rewrite (`/((?!api/).*)`).

---

## Deployment

Build the static bundle with `npm run build` and deploy the `dist/` directory to any static host (Netlify, Vercel, Cloudflare Pages, or Nginx/Apache).

**At launch set `VITE_SITE_URL` to the final domain and `VITE_NOINDEX=false` in Vercel, then redeploy.**
Rebuilding regenerates `robots.txt` (`Allow: /` + `Sitemap`), `sitemap.xml`, canonical links, JSON-LD, Open Graph URLs, and per-route prerendered HTML files (`dist/<route>/index.html`).

Ensure your host rewrites all routes to `/index.html` for client-side routing:
- **Netlify**: Add a `public/_redirects` file with `/* /index.html 200`
- **Vercel**: Add a `vercel.json` with `{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }`

---

## How to Edit Content

All business data is separated from UI components under `src/data/`:

- **`src/data/company.ts`**: Tagline, head office address/phones/emails, financial figures, 1977–2026 timeline milestones, leadership profiles (including optional `bio` fields), values, and banking partners.
- **`src/data/products.ts`**: All 20+ products, categories (`Pure Metals`, `Ferro Alloys`), grades/variants, chemical specification tables, applications, and `onRequestProducts`.
- **`src/data/branches.ts`**: Head Office and regional branches, branch contacts, map pin coordinates, and Google Maps query strings.
- **`src/data/industries.ts`**: Industries served and Major Consumers cards.
- **Images & Documents**:
  - Product photos, director portraits, logo, and consumer photos live in `public/images/`.
  - The signed 7-page CSR policy PDF lives at `public/docs/KML-CSR-POLICY.pdf` (size formatted automatically at build time).

---

## Open Items to Confirm (Tracked as `TODO`s in `src/data/`)

1. **Primary Domain**: Configured via `VITE_SITE_URL` (currently defaulting to `https://kotharimetals.vercel.app` pre-launch). Confirm the final launch domain once decided.
2. **Compliance & Socials**: Confirm ISO standard number/certificate, GSTIN, CIN, and official social media URLs in `src/data/company.ts` (ISO badge and social icons stay hidden until populated).
3. **Branch List**: Confirm whether `New Delhi`, `Bhiwadi`, `Haridwar`, `Raigarh`, and `Jamshedpur` from the legacy profile should be added to `src/data/branches.ts`.
4. **Leadership Bios**: Add optional `bio` text for `Sri Ranjit Singh Kothari` and `Sri Vikash Kothari` in `src/data/company.ts` (currently hidden while empty).
5. **Product Specifications**: Confirm detailed specs for `Tin Ingot`, `Copper`, `Bismuth`, `Cobalt`, `Arsenic`, `Misch Metal`, and `Ferro Niobium (FeNb)`, and confirm `%` min/max tolerances for `Antimony Ingot` and `Ferro Silicon`.
