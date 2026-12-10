import { company } from './company';
import { products } from './products';
import { parsePhones } from '../lib/phone';

export const DEFAULT_SITE_URL = 'https://kotharimetals.vercel.app';
export const SITE_DISPLAY_NAME = 'Kothari Metals Limited';
export const HOME_TITLE = 'Kothari Metals Limited — Resources you can Trust';
export const DEFAULT_OG_IMAGE_PATH = '/images/og-default.jpg';

export interface SeoRouteEntry {
  path: string;
  title: string;
  description: string;
  ogImage: string;
  noindex?: boolean;
}

export function getSiteUrl(override?: string): string {
  const raw =
    override ??
    (typeof import.meta !== 'undefined' ? import.meta.env?.VITE_SITE_URL : undefined) ??
    (typeof process !== 'undefined' ? process.env.VITE_SITE_URL : undefined) ??
    DEFAULT_SITE_URL;
  return raw.replace(/\/+$/, '') || DEFAULT_SITE_URL;
}

export function isNoIndexEnabled(override?: string): boolean {
  const raw =
    override ??
    (typeof import.meta !== 'undefined' ? import.meta.env?.VITE_NOINDEX : undefined) ??
    (typeof process !== 'undefined' ? process.env.VITE_NOINDEX : undefined);
  if (raw === undefined || raw === '') return true;
  return raw.toLowerCase() !== 'false';
}

export function formatSeoTitle(rawTitle: string): string {
  const lower = rawTitle.toLowerCase();
  if (
    lower.includes(company.shortName.toLowerCase()) ||
    lower.includes(SITE_DISPLAY_NAME.toLowerCase())
  ) {
    if (lower.startsWith('kothari metals limited')) {
      return `Kothari Metals Limited${rawTitle.slice('Kothari Metals Limited'.length)}`;
    }
    return rawTitle;
  }
  return `${rawTitle} | ${SITE_DISPLAY_NAME}`;
}

export function resolveAbsoluteAssetUrl(assetPath: string, siteUrl: string): string {
  if (/^https?:\/\//i.test(assetPath)) return assetPath;
  const normalized = assetPath.startsWith('/') ? assetPath : `/${assetPath}`;
  return `${siteUrl}${normalized}`;
}

export function getSeoEntries(siteUrl = getSiteUrl()): SeoRouteEntry[] {
  const defaultOgImage = `${siteUrl}${DEFAULT_OG_IMAGE_PATH}`;

  const staticEntries: SeoRouteEntry[] = [
    {
      path: '/',
      title: HOME_TITLE,
      description: company.heroSubline,
      ogImage: defaultOgImage,
    },
    {
      path: '/about',
      title: formatSeoTitle('About Us'),
      description:
        'Founded in 1977, Kothari Metals Limited imports and supplies non-ferrous metals and ferro alloys across India with a ₹2,500 Cr turnover.',
      ogImage: defaultOgImage,
    },
    {
      path: '/leadership',
      title: formatSeoTitle('Leadership'),
      description:
        'Meet the leadership of Kothari Metals Limited — owned by management and active employees with a focus on stability and risk management.',
      ogImage: defaultOgImage,
    },
    {
      path: '/products',
      title: formatSeoTitle('Products'),
      description:
        "Explore Kothari Metals Limited's portfolio of Pure Metals and Ferro Alloys including Primary Nickel, Silicon Metal, Tin, Magnesium, Ferro Vanadium, and more.",
      ogImage: defaultOgImage,
    },
    {
      path: '/presence',
      title: formatSeoTitle('Pan-India Presence'),
      description:
        'Kothari Metals Limited operates from its Kolkata Head Office and 6 regional branches in Mumbai (Taloja), Ahmedabad, Chennai, Manesar, Bangalore, and Ludhiana.',
      ogImage: defaultOgImage,
    },
    {
      path: '/career',
      title: formatSeoTitle('Careers'),
      description:
        'Build a growth-oriented career in commodity trading, sales, logistics, finance, and operations at Kothari Metals Limited.',
      ogImage: defaultOgImage,
    },
    {
      path: '/enquiry',
      title: formatSeoTitle('Request a Quote'),
      description:
        'Submit a commercial enquiry for non-ferrous metals or ferro alloys from Kothari Metals Limited.',
      ogImage: defaultOgImage,
    },
    {
      path: '/contact',
      title: formatSeoTitle('Contact Us'),
      description:
        "Reach Kothari Metals Limited's Kolkata Head Office or regional branches in Mumbai, Ahmedabad, Chennai, Manesar, Bangalore, and Ludhiana.",
      ogImage: defaultOgImage,
    },
    {
      path: '/privacy',
      title: formatSeoTitle('Privacy Policy'),
      description: `Privacy Policy for ${SITE_DISPLAY_NAME}.`,
      ogImage: defaultOgImage,
    },
    {
      path: '/terms',
      title: formatSeoTitle('Terms of Use'),
      description: `Terms of Use for ${SITE_DISPLAY_NAME}.`,
      ogImage: defaultOgImage,
    },
  ];

  const productEntries: SeoRouteEntry[] = products.map((product) => ({
    path: `/products/${product.slug}`,
    title: formatSeoTitle(`${product.name} — ${product.category}`),
    description: product.shortDescription,
    ogImage: resolveAbsoluteAssetUrl(product.image, siteUrl),
  }));

  return [...staticEntries, ...productEntries];
}

export function getSeoEntryForPath(path: string, siteUrl = getSiteUrl()): SeoRouteEntry | undefined {
  const normalized = path === '/' ? '/' : path.replace(/\/+$/, '');
  return getSeoEntries(siteUrl).find((entry) => entry.path === normalized);
}

export function getNotFoundSeoMeta(siteUrl = getSiteUrl()): SeoRouteEntry {
  return {
    path: '/404',
    title: formatSeoTitle('Page Not Found'),
    description: 'The requested page could not be found.',
    ogImage: `${siteUrl}${DEFAULT_OG_IMAGE_PATH}`,
    noindex: true,
  };
}

export function buildOrganizationJsonLd(siteUrl = getSiteUrl()) {
  const hqTelephones = company.headOffice.phones
    .flatMap(parsePhones)
    .map((phone) => phone.href.replace(/^tel:/, ''));

  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_DISPLAY_NAME,
    url: siteUrl,
    logo: `${siteUrl}${company.logo}`,
    foundingDate: String(company.foundedYear),
    description: company.heroSubline,
    address: {
      '@type': 'PostalAddress',
      streetAddress: '"Kothari Mansion", 20/1 Belvedere Road',
      addressLocality: 'Kolkata',
      postalCode: '700027',
      addressRegion: 'West Bengal',
      addressCountry: 'IN',
    },
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: hqTelephones.length > 1 ? hqTelephones : (hqTelephones[0] ?? '+913340220700'),
      contactType: 'sales',
      email: company.headOffice.salesEmail,
    },
  };
}
