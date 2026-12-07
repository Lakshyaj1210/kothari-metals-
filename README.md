# Kothari Metals Limited — Corporate Website

Production-ready corporate website for **Kothari Metals Limited** (founded 1977), a Kolkata-based importer and supplier of non-ferrous metals, ferro alloys, and industrial minerals.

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

---

## Form Submission Setup (`VITE_FORM_ENDPOINT`)

The Enquiry (`/enquiry`) and Contact (`/contact`) forms use `src/services/enquiryService.ts`:
1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Set `VITE_FORM_ENDPOINT` to your form backend URL (e.g., Formspree `https://formspree.io/f/your-id` or an EmailJS/serverless webhook that accepts JSON `POST`).
3. **Fallback**: If `VITE_FORM_ENDPOINT` is empty or unset, submitting a form generates a pre-filled `mailto:sales@kotharimetals.in` draft link so no enquiry is lost.

---

## Deployment

Build the static bundle with `npm run build` and deploy the `dist/` directory to any static host (Netlify, Vercel, Cloudflare Pages, or Nginx/Apache).

Ensure your host rewrites all routes to `/index.html` for client-side routing:
- **Netlify**: Add a `public/_redirects` file with `/* /index.html 200`
- **Vercel**: Add a `vercel.json` with `{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }`

---

## How to Edit Content

All business data is separated from UI components under `src/data/`:

- **`src/data/company.ts`**: Tagline, head office address/phones/emails, financial figures, 1977–2026 timeline milestones, leadership profiles (including optional `bio` fields), values, and banking partners.
- **`src/data/products.ts`**: All 19+ products, categories (`Pure Metals`, `Ferro Alloys`, `Minerals`), grades/variants, chemical specification tables, applications, and `onRequestProducts`.
- **`src/data/branches.ts`**: Head Office and regional branches, warehouse capacities, branch contacts, map pin coordinates, and Google Maps query strings.
- **`src/data/industries.ts`**: Industries served and Major Consumers cards.
- **Images & Documents**:
  - Product photos, director portraits, logo, and consumer photos live in `public/images/`.
  - Replace `public/docs/KML-CSR-POLICY.pdf` with the official signed CSR policy PDF.

---

## Open Items to Confirm (Tracked as `TODO`s in `src/data/`)

1. **Primary Domain**: Existing PDFs reference `kotharimetal.com` while emails use `@kotharimetals.in`. Confirm the canonical domain.
2. **Compliance & Socials**: Confirm ISO standard number/certificate, GSTIN, CIN, and official social media URLs in `src/data/company.ts` (ISO badge and social icons stay hidden until populated).
3. **Financial Wording**: Confirm whether `"Paid-up Capital & Reserves"` (₹456 Cr as on 31.03.2026) should read `"Net Worth"`.
4. **Branch List**: Confirm whether `New Delhi`, `Bhiwadi`, `Haridwar`, `Raigarh`, and `Jamshedpur` from the legacy profile should be added to `src/data/branches.ts`.
5. **Leadership Bios**: Add optional `bio` text for `Sri Ranjit Singh Kothari` and `Sri Vikash Kothari` in `src/data/company.ts` (currently hidden while empty).
6. **Product Specifications**: Confirm detailed specs for `Tin Ingot`, `Copper`, `Bismuth`, and `Lead Ingot`, and confirm `%` min/max tolerances for `Antimony Ingot` and `Ferro Silicon`.
