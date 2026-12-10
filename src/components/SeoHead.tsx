import { Helmet } from 'react-helmet-async';
import {
  buildOrganizationJsonLd,
  DEFAULT_OG_IMAGE_PATH,
  formatSeoTitle,
  getNotFoundSeoMeta,
  getSeoEntryForPath,
  getSiteUrl,
  isNoIndexEnabled,
  resolveAbsoluteAssetUrl,
  SITE_DISPLAY_NAME,
} from '../data/seoMeta';

interface SeoHeadProps {
  title?: string;
  description?: string;
  path?: string;
  ogImage?: string;
  includeOrgSchema?: boolean;
  noindex?: boolean;
}

export function SeoHead({
  title,
  description,
  path = '/',
  ogImage,
  includeOrgSchema = false,
  noindex = false,
}: SeoHeadProps) {
  const siteUrl = getSiteUrl();
  const isRouteNoIndex = Boolean(noindex) || path === '/404';
  const entry = isRouteNoIndex ? getNotFoundSeoMeta(siteUrl) : getSeoEntryForPath(path, siteUrl);

  const fullTitle = entry?.title ?? formatSeoTitle(title ?? SITE_DISPLAY_NAME);
  const metaDescription = entry?.description ?? description ?? '';
  const resolvedOgImage = ogImage
    ? resolveAbsoluteAssetUrl(ogImage, siteUrl)
    : entry?.ogImage ?? `${siteUrl}${DEFAULT_OG_IMAGE_PATH}`;
  const canonicalUrl = `${siteUrl}${path === '/' ? '/' : path}`;
  const shouldNoIndex = isRouteNoIndex || isNoIndexEnabled();
  const orgSchema = includeOrgSchema ? buildOrganizationJsonLd(siteUrl) : null;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={metaDescription} />
      {shouldNoIndex && <meta name="robots" content="noindex, nofollow" />}
      {!isRouteNoIndex && <link rel="canonical" href={canonicalUrl} />}

      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={SITE_DISPLAY_NAME} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={metaDescription} />
      {!isRouteNoIndex && <meta property="og:url" content={canonicalUrl} />}
      <meta property="og:image" content={resolvedOgImage} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={metaDescription} />
      <meta name="twitter:image" content={resolvedOgImage} />

      {path === '/' && <link rel="preload" as="image" href="/images/hero-nickel.jpg" />}

      {orgSchema && (
        <script type="application/ld+json">{JSON.stringify(orgSchema)}</script>
      )}
    </Helmet>
  );
}
