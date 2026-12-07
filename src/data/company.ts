export interface StatItem {
  id: string;
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  detail: string;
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
  // TODO: Confirm primary domain — existing site & PDFs use kotharimetal.com while emails use kotharimetals.in
  primaryDomain: 'https://kotharimetal.com',
  logo: '/images/logo.png',
  heroSubline:
    'Importing and supplying non-ferrous metals and ferro alloys to Indian industry since 1977.',
  valuePropositionTitle: 'Creating value for our customer',
  valuePropositionText:
    'We identify and act on imbalances between supply and demand, moving physical commodities from places where they are plentiful to where they are required.',
  csrPolicyUrl: '/docs/KML-CSR-POLICY.pdf',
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
    phones: ['+91-33-40220700 (30 lines)', '+91-33-24566921/22'],
    salesEmail: 'sales@kotharimetals.in',
    hrEmail: 'hrd@kotharimetals.in',
  },
  financials: {
    // TODO: Confirm whether "paid-up capital and reserves" should read "net worth"
    capitalLabel: 'Paid-up Capital & Reserves',
    capitalValue: '₹456 Cr',
    capitalAsOn: '31.03.2026',
    turnoverLabel: 'Turnover (FY 2025–26)',
    turnoverValue: '₹2,200 Cr',
    turnoverAsOn: '31.03.2026',
    estimatedTurnoverLabel: 'Estimated Turnover (FY 2026–27)',
    estimatedTurnoverValue: '₹2,500 Cr',
  },
  stats: [
    {
      id: 'founded',
      label: 'Established',
      value: 1977,
      detail: 'Nearly five decades of commodity supply',
    },
    {
      id: 'turnover',
      label: 'FY 2025–26 Turnover',
      value: 2200,
      prefix: '₹',
      suffix: ' Cr',
      detail: 'As on 31.03.2026',
    },
    {
      id: 'presence',
      label: 'Pan-India Network',
      value: 6,
      suffix: ' + HQ',
      detail: '6 branches plus Kolkata Head Office',
    },
    {
      id: 'products',
      label: 'Core Portfolio',
      value: 19,
      suffix: '+',
      detail: 'Pure metals, ferro alloys & minerals',
    },
  ] as StatItem[],
  aboutCopy: {
    intro:
      'Founded in 1977, Kothari Metals Limited has steadily grown into a leading importer and supplier of non-ferrous metals, ferro alloys, and industrial minerals across India.',
    portfolio:
      'Our core portfolio spans Silicon Metal, Magnesium Metal, Manganese Metal, Primary Nickel, Ferro Nickel, Tin Ingot, Ferro Boron, Ferro Vanadium, Ferro Silicon, Low-Carbon Ferro Chrome, Antimony Metal, Calcium Silicide, Copper, Bismuth, Ferro Silico Magnesium, Chromium, and Misch Metal.',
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
        'Efficient procurement, port-proximate warehousing, and disciplined logistics that deliver competitive landed pricing.',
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
        'On 12 November 2011, Kothari Metals commissions its ~25,000 sq. ft. office and twin-warehouse facility in Taloja MIDC near Nhava Sheva Port.',
    },
    {
      year: '2026',
      title: '₹2,200 Cr Turnover & ₹456 Cr Capital Base',
      description:
        'Reaches ₹2,200 Cr turnover and ₹456 Cr in paid-up capital and reserves as on 31.03.2026 across 6 regional branches and Kolkata HQ.',
    },
    {
      year: '2026–27',
      title: 'Targeting ₹2,500 Cr Turnover',
      description:
        'Expanding strategic warehousing and supply-chain capacity to achieve an estimated ₹2,500 Cr turnover in FY 2026–27.',
    },
  ] as TimelineMilestone[],
  leadership: {
    ownershipStatement:
      'Kothari Metals is exclusively owned by its management and active employees, aligning leadership directly with the long-term success of the business—promoting management depth, operational stability, and prudent risk management.',
    infrastructureStatement:
      'We invest strategically in warehousing facilities near major ports and industrial hubs to streamline commodity supply chains, reduce turnaround times, and make physical trading more efficient.',
    companyProfile: [
      'Kothari Metals Limited supplies high-grade non-ferrous metals, ferro alloys, and industrial raw materials to domestic and international industrial consumers. Combining grade expertise with hands-on sourcing experience, we help manufacturing clients improve operational reliability and input consistency.',
      'From specification matching and procurement planning to inventory allocation and last-mile dispatch, our teams work closely with foundries, steelmakers, aluminium producers, and automotive manufacturers across India.',
    ],
    directors: [
      {
        id: 'ranjit-singh-kothari',
        name: 'Sri Ranjit Singh Kothari',
        title: 'Managing Director',
        image: '/images/director-ranjit-singh-kothari.jpg',
        // TODO: Add director biography once confirmed
        bio: '',
      },
      {
        id: 'vikash-kothari',
        name: 'Sri Vikash Kothari',
        title: 'Director',
        image: '/images/director-vikash-kothari.jpg',
        // TODO: Add director biography once confirmed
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
