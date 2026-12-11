import { branches } from './branches';
import { products } from './products';

export const SHOW_LEGAL_TEMPLATE_NOTICE = false;

export interface StatItem {
  id: string;
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  detail: string;
  useGrouping?: boolean;
}

export interface TimelineMilestone {
  year: string;
  title: string;
  description: string;
}

export interface Director {
  id: string;
  name: string;
  title: string;
  image: string;
  imagePosition?: string;
  bio: string;
}

export interface Banker {
  name: string;
  logo?: string;
}

export interface SocialLinks {
  linkedin?: string;
  twitter?: string;
  facebook?: string;
}

export const company = {
  name: 'KOTHARI METALS LIMITED',
  shortName: 'Kothari Metals',
  tagline: 'Resources you can Trust',
  motto: 'The Vision to Believe · The Drive to Achieve',
  foundedYear: 1977,
  primaryDomain: (
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SITE_URL) ||
    'https://kotharimetals.vercel.app'
  ).replace(/\/+$/, ''),
  logo: '/images/logo.png',
  heroSubline:
    'Importing and supplying non-ferrous metals and ferro alloys to Indian industry since 1977.',
  valuePropositionTitle: 'Creating value for our customers',
  valuePropositionText:
    'We identify and act on imbalances between supply and demand, moving physical commodities from places where they are plentiful to where they are required.',
  csrPolicyUrl: '/docs/KML-CSR-POLICY.pdf',
  csrPolicyAvailable: true,
  csrPolicySizeLabel:
    typeof __CSR_POLICY_SIZE_LABEL__ !== 'undefined' ? __CSR_POLICY_SIZE_LABEL__ : '1.0 MB',
  // TODO: Confirm ISO standard number and certificate details before displaying badge
  isoStandard: '',
  // TODO: Confirm GSTIN and CIN numbers
  gstNumber: '',
  cinNumber: '',
  // TODO: Add official social media URLs if available
  socialLinks: {} as SocialLinks,
  headOffice: {
    name: 'Head Office — Kolkata',
    address: '"Kothari Mansion", 20/1 Belvedere Road, Kolkata 700027, West Bengal, India',
    phones: ['+91-33-40220700 (30 lines)', '+91-33-24566921/22', '+91-9007822771'],
    salesEmail: 'sales@kotharimetals.in',
    hrEmail: 'hrd@kotharimetals.in',
  },
  financials: {
    turnoverLabel: 'Turnover (FY 2025–26)',
    turnoverValue: '₹2,500 Cr',
    turnoverAsOn: '31.03.2026',
    estimatedTurnoverLabel: 'Estimated Turnover (FY 2026–27)',
    estimatedTurnoverValue: '₹3,000 Cr',
  },
  stats: [
    {
      id: 'founded',
      label: 'Established',
      value: 1977,
      useGrouping: false,
      detail: 'Nearly five decades of commodity supply',
    },
    {
      id: 'turnover',
      label: 'FY 2025–26 Turnover',
      value: 2500,
      prefix: '₹',
      suffix: ' Cr',
      detail: 'As on 31.03.2026',
    },
    {
      id: 'presence',
      label: 'Offices Across India',
      value: branches.length,
      detail: `Head Office in Kolkata + ${branches.filter((b) => !b.isHeadOffice).length} regional branches`,
    },
    {
      id: 'products',
      label: 'Core Portfolio',
      value: products.length,
      suffix: '+',
      detail: 'Pure metals & ferro alloys',
    },
  ] as StatItem[],
  aboutCopy: {
    intro:
      'Founded in 1977, Kothari Metals Limited has steadily grown into a leading importer and supplier of non-ferrous metals and ferro alloys across India.',
    portfolio:
      'Our core portfolio spans Silicon Metal, Magnesium Metal, Manganese Metal, Primary Nickel, Ferro Nickel, Tin Ingot, Ferro Boron, Ferro Vanadium, Ferro Silicon, Low-Carbon Ferro Chrome, Ferro Niobium, Antimony Metal, Calcium Silicide, Copper, Bismuth, Chromium, Cobalt, Arsenic, and Misch Metal.',
    team:
      'Our operations are led by a self-motivated team of professionals from diverse functional backgrounds, united by a commitment to Quality, Cost, and Customer Satisfaction.',
  },
  values: [
    {
      title: 'Quality',
      description:
        'Consistent material grades sourced from trusted global producers and verified to client specifications.',
    },
    {
      title: 'Cost',
      description:
        'Efficient procurement and disciplined logistics that deliver competitive landed pricing.',
    },
    {
      title: 'Customer Satisfaction',
      description:
        'Responsive branch-level coordination and reliable inventory availability across India’s major industrial corridors.',
    },
  ],
  timeline: [
    {
      year: '1977',
      title: 'Foundation in Kolkata',
      description:
        'Kothari Metals Limited is established in Kolkata, laying the foundation for importing and supplying non-ferrous metals to Indian industry.',
    },
    {
      year: '2011',
      title: 'Mumbai (Taloja) Branch Established',
      description:
        'Kothari Metals opens its Mumbai branch in Taloja MIDC, near Nhava Sheva Port, on 12 November 2011.',
    },
    {
      year: '2026',
      title: '₹2,500 Cr Turnover',
      description:
        'Kothari Metals reaches ₹2,500 Cr turnover as on 31.03.2026 across 6 regional branches and Kolkata HQ.',
    },
    {
      year: '2026–27',
      title: 'Targeting ₹3,000 Cr Turnover',
      description:
        'Expanding supply-chain capacity and regional reach to achieve an estimated ₹3,000 Cr turnover in FY 2026–27.',
    },
  ] as TimelineMilestone[],
  leadership: {
    ownershipStatement:
      'Kothari Metals is exclusively owned by its management and active employees, aligning leadership directly with the long-term success of the business—promoting management depth, operational stability, and prudent risk management.',
    companyProfile: [
      'Kothari Metals Limited supplies high-grade non-ferrous metals, ferro alloys, and industrial raw materials to domestic and international industrial consumers. Combining grade expertise with hands-on sourcing experience, we help manufacturing clients improve operational reliability and input consistency.',
      'From specification matching and procurement planning to inventory allocation and last-mile dispatch, our teams work closely with foundries, steelmakers, aluminium producers, and automotive manufacturers across India.',
    ],
    directors: [
      {
        id: 'ranjit-singh-kothari',
        name: 'Mr. Ranjit Singh Kothari',
        title: 'Managing Director',
        image: '/images/director-ranjit-singh-kothari.jpg',
        imagePosition: '50% 0%',
        // TODO: Add director biography once confirmed
        bio: '',
      },
      {
        id: 'vikash-kothari',
        name: 'Mr. Vikash Kothari',
        title: 'Director',
        image: '/images/director-vikash-kothari.jpg',
        imagePosition: '42% 35%',
        // TODO: Add director biography once confirmed
        bio: '',
      },
      {
        id: 'director-3',
        name: 'Mr. Harsh Kothari',
        title: 'Director',
        image: '/images/director-3.jpg',
        imagePosition: '50% 35%',
        bio: '',
      },
    ] as Director[],
  },
  bankers: [
    { name: 'Axis Bank', logo: '/images/bank-axis.jpg' },
    { name: 'DBS', logo: '/images/bank-dbs.jpg' },
    { name: 'HDFC Bank', logo: '/images/bank-hdfc.jpg' },
    { name: 'ICICI Bank' },
    { name: 'Yes Bank' },
    { name: 'Citibank' },
  ] as Banker[],
};
