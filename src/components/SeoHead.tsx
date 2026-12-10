import { Helmet } from 'react-helmet-async';
import { company } from '../data/company';

interface SeoHeadProps {
  title: string;
  description: string;
  path?: string;
  includeOrgSchema?: boolean;
}

export function SeoHead({
  title,
  description,
  path = '/',
  includeOrgSchema = false,
}: SeoHeadProps) {
  const fullTitle = title.includes(company.shortName)
    ? title
    : `${title} | ${company.name}`;
  const canonicalUrl = `${company.primaryDomain}${path === '/' ? '' : path}`;

  const orgSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: company.name,
    url: company.primaryDomain,
    logo: `${company.primaryDomain}${company.logo}`,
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
      telephone: '+91-33-40220700',
      contactType: 'sales',
      email: company.headOffice.salesEmail,
    },
  };

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={canonicalUrl} />

      <meta property="og:type" content="website" />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:image" content={`${company.primaryDomain}/images/hero-nickel.jpg`} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />

      {path === '/' && <link rel="preload" as="image" href="/images/hero-nickel.jpg" />}

      {includeOrgSchema && (
        <script type="application/ld+json">{JSON.stringify(orgSchema)}</script>
      )}
    </Helmet>
  );
}
