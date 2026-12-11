export type ProductCategory = 'Pure Metals' | 'Ferro Alloys';

export interface ProductSpec {
  element: string;
  value: string;
}

export interface ProductImageCredit {
  author: string;
  source: string;
  url: string;
  license: string;
  licenseUrl: string;
}

export interface Product {
  slug: string;
  name: string;
  symbol?: string;
  category: ProductCategory;
  featured: boolean;
  heroCarousel?: boolean;
  image: string;
  imageIsIllustrative?: boolean;
  imageCredit?: ProductImageCredit;
  shortDescription: string;
  variants?: string[];
  specs: ProductSpec[] | null;
  specsNote?: string;
  applications: string[];
}

export const products: Product[] = [
  // Pure Metals
  {
    slug: 'primary-nickel',
    name: 'Primary Nickel',
    category: 'Pure Metals',
    featured: true,
    heroCarousel: true,
    image: '/images/product-primary-nickel.jpg',
    shortDescription:
      'High-purity primary nickel supplied in multiple cut cathode sizes and pellets for stainless steel, alloy, and plating industries.',
    variants: [
      '4" x 4" Cathodes',
      '2" x 2" Cathodes',
      '1" x 1" Cathodes',
      '1m x 1m Uncut',
      'Other Sizes',
      'Primary Nickel Pellets',
      'Other Nickel Grades',
    ],
    specs: null,
    applications: [
      'Stainless steel & nickel-based superalloys',
      'Electroplating & surface finishing',
      'Specialty castings and foundry alloying',
    ],
  },
  {
    slug: 'tin-ingot',
    name: 'Tin Ingot',
    category: 'Pure Metals',
    featured: true,
    heroCarousel: true,
    image: '/images/product-tin-ingot.jpg',
    shortDescription:
      'Refined tin ingots for soldering, tinplate, bronze alloying, and chemical manufacturing.',
    // TODO: Confirm detailed chemical composition specs for Tin Ingot
    specs: null,
    applications: [
      'Lead-free solders & electronics assembly',
      'Tinplate and protective coatings',
      'Bronze, bearing alloys, and chemical intermediates',
    ],
  },
  {
    slug: 'zinc-ingot',
    name: 'Zinc Ingot',
    category: 'Pure Metals',
    featured: false,
    image: '/images/product-zinc-ingot.jpg',
    shortDescription:
      'Special High Grade (SHG) 99.995% zinc ingots for galvanising, die-casting alloys, and brass production.',
    specs: [
      { element: 'Zn (Zinc)', value: '99.995% min' },
      { element: 'Pb (Lead)', value: '0.003% max' },
      { element: 'Cd (Cadmium)', value: '0.002% max' },
      { element: 'Fe (Iron)', value: '0.001% max' },
      { element: 'Sn (Tin)', value: '0.001% max' },
      { element: 'Cu (Copper)', value: '0.001% max' },
      { element: 'Al (Aluminium)', value: '0.001% max' },
    ],
    applications: [
      'Continuous and general hot-dip galvanising',
      'Zinc die-casting alloys',
      'Brass and copper-zinc alloy manufacturing',
    ],
  },
  {
    slug: 'magnesium-ingot',
    name: 'Magnesium Ingot',
    category: 'Pure Metals',
    featured: true,
    heroCarousel: true,
    image: '/images/product-magnesium-ingot.jpg',
    shortDescription:
      '99.92% pure magnesium ingots used in aluminium alloying, die casting, and steel desulphurisation.',
    specs: [
      { element: 'Mg (Magnesium)', value: '99.92% min' },
      { element: 'Si (Silicon)', value: '0.0070% max' },
      { element: 'Al (Aluminium)', value: '0.0486% max' },
      { element: 'Fe (Iron)', value: '0.021% max' },
      { element: 'Zn (Zinc)', value: '0.0013% max' },
      { element: 'Ni (Nickel)', value: '0.0004% max' },
      { element: 'Mn (Manganese)', value: '0.0014% max' },
      { element: 'Cu (Copper)', value: '0.0003% max' },
    ],
    applications: [
      'Aluminium-magnesium alloy production',
      'Lightweight automotive die-cast components',
      'Nodular iron treatment and steel desulphurisation',
    ],
  },
  {
    slug: 'manganese-metal',
    name: 'Manganese Metal',
    category: 'Pure Metals',
    featured: true,
    heroCarousel: true,
    image: '/images/product-manganese-metal.jpg',
    shortDescription:
      'Electrolytic manganese metal available in flakes, lumps, and briquettes for steel and aluminium alloying.',
    variants: ['Flakes', 'Lumps', 'Briquettes', 'Others'],
    specs: null,
    applications: [
      'Stainless and specialty steelmaking',
      'Aluminium alloy strength enhancement',
      'Welding consumables and non-ferrous alloys',
    ],
  },
  {
    slug: 'silicon-metal',
    name: 'Silicon Metal',
    category: 'Pure Metals',
    featured: true,
    heroCarousel: true,
    image: '/images/product-silicon-metal.jpg',
    shortDescription:
      'Metallurgical-grade silicon metal across grades 553, 441, 2202, 3303, and powder for aluminium and chemical industries.',
    variants: [
      'Grade 553',
      'Grade 441',
      'Grade 2202',
      'Grade 3303',
      'Silicon Metal Powder',
      'Others',
    ],
    specs: null,
    applications: [
      'Primary and secondary aluminium casting alloys',
      'Silicones and chemical synthesis',
      'Specialty metallurgical deoxidation',
    ],
  },
  {
    slug: 'antimony-ingot',
    name: 'Antimony Ingot',
    category: 'Pure Metals',
    featured: false,
    image: '/images/product-antimony-ingot.jpg',
    shortDescription:
      'High-purity antimony ingots (99.90%) for lead-acid battery grids, flame retardants, and bearing alloys.',
    // TODO: Confirm % units for Antimony Ingot impurity limits
    specs: [
      { element: 'Sb (Antimony)', value: '99.90%' },
      { element: 'As (Arsenic)', value: '0.02%' },
      { element: 'Fe (Iron)', value: '0.015%' },
      { element: 'S (Sulphur)', value: '0.008%' },
      { element: 'Cu (Copper)', value: '0.01%' },
      { element: 'Se (Selenium)', value: '0.003%' },
    ],
    specsNote: 'Unit (%) assumed from source sheet; confirm exact min/max tolerances on enquiry.',
    applications: [
      'Lead-antimony alloys for automotive batteries',
      'Flame-retardant trioxide precursors',
      'Babbitt bearings and specialty solders',
    ],
  },
  {
    slug: 'chromium-metal',
    name: 'Chromium Metal',
    category: 'Pure Metals',
    featured: false,
    image: '/images/product-chromium-metal.jpg',
    shortDescription:
      'Aluminothermic chromium metal (98.5% Cr) for superalloys, stainless steel, and high-temperature applications.',
    specs: [
      { element: 'Cr (Chromium)', value: '98.5% min' },
      { element: 'C (Carbon)', value: '0.02% max' },
      { element: 'S (Sulphur)', value: '0.010% max' },
      { element: 'P (Phosphorus)', value: '0.01% max' },
      { element: 'Si (Silicon)', value: '0.1% max' },
      { element: 'Al (Aluminium)', value: '0.15% max' },
      { element: 'Fe (Iron)', value: '0.2% max' },
    ],
    applications: [
      'Nickel- and cobalt-based superalloys',
      'Precision stainless and heat-resistant steels',
      'Aluminium-chromium master alloys',
    ],
  },
  {
    slug: 'copper',
    name: 'Copper',
    category: 'Pure Metals',
    featured: true,
    heroCarousel: true,
    image: '/images/product-copper.jpg',
    shortDescription:
      'Industrial-grade copper cathodes and shapes for electrical conductors, brass, bronze, and engineering components.',
    // TODO: Confirm detailed chemical composition specs for Copper
    specs: null,
    applications: [
      'Electrical conductors, busbars, and windings',
      'Brass, bronze, and copper-nickel alloys',
      'Industrial heat exchangers and capital goods',
    ],
  },
  {
    slug: 'bismuth',
    name: 'Bismuth',
    category: 'Pure Metals',
    featured: false,
    image: '/images/product-bismuth.jpg',
    shortDescription:
      'Refined bismuth ingots for low-melting-point alloys, free-machining steels, and industrial additives.',
    // TODO: Confirm detailed chemical composition specs for Bismuth
    specs: null,
    applications: [
      'Lead-free brass and free-machining steels',
      'Fusible alloys and thermal safety devices',
      'Specialty industrial chemicals and catalysts',
    ],
  },
  {
    slug: 'cobalt',
    name: 'Cobalt',
    symbol: 'Co',
    category: 'Pure Metals',
    featured: false,
    image: '/images/product-cobalt.jpg',
    shortDescription:
      'High-purity cobalt metal for aerospace superalloys, Li-ion battery cathodes, hardfacing alloys, and permanent magnets.',
    // TODO: Confirm specs
    specs: null,
    applications: [
      'Superalloys for aerospace and turbines',
      'Li-ion battery cathode materials',
      'Hardfacing alloys and cutting tools',
      'Permanent magnets',
    ],
  },
  {
    slug: 'arsenic',
    name: 'Arsenic',
    symbol: 'As',
    category: 'Pure Metals',
    featured: false,
    image: '/images/product-arsenic.jpg',
    imageCredit: {
      author: 'Koreller',
      source: 'Wikimedia Commons',
      url: 'https://commons.wikimedia.org/wiki/File:Mus%C3%A9um_de_Nantes_-_491_-_Arsenic_(Allemont,_Is%C3%A8re).jpg',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    },
    shortDescription:
      'Metallurgical-grade arsenic (As) for lead battery-grid hardening, copper-brass alloying, and electronic compounds.',
    // TODO: Confirm specs
    specs: null,
    applications: [
      'Hardening agent in lead and battery-grid alloys',
      'Additive in copper and brass alloys',
      'Semiconductor and electronic compounds',
    ],
  },
  {
    slug: 'misch-metal',
    name: 'Misch Metal',
    symbol: 'Mm',
    category: 'Pure Metals',
    featured: false,
    image: '/images/product-misch-metal.jpg',
    imageCredit: {
      author: 'Spypredator',
      source: 'Wikimedia Commons',
      url: 'https://commons.wikimedia.org/wiki/File:Mischmetal.JPG',
      license: 'CC BY-SA 3.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    },
    shortDescription:
      'Rare-earth misch metal alloy for cast iron nodularisation, magnesium and aluminium alloying, and ignition flints.',
    // TODO: Confirm specs
    specs: null,
    applications: [
      'Nodulariser and modifier in cast iron and steel',
      'Magnesium and aluminium alloys',
      'Hydrogen-storage alloys and ignition flints',
    ],
  },

  // Ferro Alloys
  {
    slug: 'lc-ferro-chrome',
    name: 'L.C. Ferro Chrome',
    category: 'Ferro Alloys',
    featured: false,
    image: '/images/product-lc-ferro-chrome.jpg',
    shortDescription:
      'Low-carbon ferro chrome in 0.1%, 0.05%, and 0.03% carbon grades for stainless and alloy steelmaking.',
    variants: ['0.1% Carbon', '0.05% Carbon', '0.03% Carbon', 'Others'],
    specs: null,
    applications: [
      'Stainless steel and acid-resistant steel production',
      'Precision alloy steel and foundry castings',
      'Low-carbon chrome additions without carbon pickup',
    ],
  },
  {
    slug: 'ferro-silicon',
    name: 'Ferro Silicon (75% Si)',
    category: 'Ferro Alloys',
    featured: false,
    image: '/images/product-ferro-silicon.jpg',
    shortDescription:
      'Ferro Silicon 75% grade (70–75% Si) used as a deoxidiser and alloying agent in steel and cast iron.',
    // TODO: Confirm % units and min/max bounds for Ferro Silicon
    specs: [
      { element: 'Si (Silicon)', value: '70–75%' },
      { element: 'C (Carbon)', value: '0.10%' },
      { element: 'S (Sulphur)', value: '0.05%' },
      { element: 'P (Phosphorus)', value: '0.05%' },
      { element: 'Al (Aluminium)', value: '1.50%' },
    ],
    specsNote: 'Unit (%) assumed from source sheet; confirm exact min/max tolerances on enquiry.',
    applications: [
      'Steel deoxidation and silicon alloying',
      'Cast iron inoculation and foundry melts',
      'Ferro alloy and magnesium reduction processes',
    ],
  },
  {
    slug: 'ferro-silico-calcium',
    name: 'Ferro Silico Calcium / Calcium Silicide',
    category: 'Ferro Alloys',
    featured: false,
    image: '/images/product-ferro-silico-calcium.jpg',
    shortDescription:
      'Calcium Silicide (Ca 30–32%, Si 55–60%) for steel ladle deoxidation, desulphurisation, and inclusion modification.',
    specs: [
      { element: 'Ca (Calcium)', value: '30–32%' },
      { element: 'Si (Silicon)', value: '55–60%' },
      { element: 'C (Carbon)', value: '1% max' },
      { element: 'Al (Aluminium)', value: '2% max' },
      { element: 'Fe (Iron)', value: '5% max' },
      { element: 'S (Sulphur)', value: '0.05% max' },
      { element: 'P (Phosphorus)', value: '0.05% max' },
    ],
    applications: [
      'Ladle metallurgy deoxidation and desulphurisation',
      'Inclusion shape control in high-grade steels',
      'Cored wire and foundry inoculation',
    ],
  },
  {
    slug: 'ferro-niobium',
    name: 'Ferro Niobium (FeNb)',
    symbol: 'FeNb',
    category: 'Ferro Alloys',
    featured: false,
    image: '/images/product-ferro-niobium.jpg',
    imageIsIllustrative: true,
    imageCredit: {
      author: 'Dnn87',
      source: 'Wikimedia Commons',
      url: 'https://commons.wikimedia.org/wiki/File:Nb-Niobium.JPG',
      license: 'CC BY 3.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/3.0/',
    },
    shortDescription:
      'Microalloying ferro niobium alloy supplied for HSLA, pipeline-grade, stainless, and superalloy steelmaking.',
    // TODO: Confirm specs
    specs: null,
    applications: [
      'HSLA and pipeline-grade steels',
      'Stainless steels and superalloys',
      'Microalloying for strength and toughness',
    ],
  },
  {
    slug: 'ferro-vanadium',
    name: 'Ferro Vanadium',
    category: 'Ferro Alloys',
    featured: false,
    image: '/images/product-ferro-vanadium.jpg',
    shortDescription:
      'High-strength Ferro Vanadium (50% V min) for HSLA steels, tool steels, and structural applications.',
    specs: [
      { element: 'V (Vanadium)', value: '50% min' },
      { element: 'C (Carbon)', value: '0.40% max' },
      { element: 'Si (Silicon)', value: '2% max' },
      { element: 'Al (Aluminium)', value: '1.5% max' },
      { element: 'P (Phosphorus)', value: '0.1% max' },
      { element: 'S (Sulphur)', value: '0.04% max' },
      { element: 'Mn (Manganese)', value: '0.50% max' },
    ],
    applications: [
      'High-strength low-alloy (HSLA) structural steels',
      'Tool steels, spring steels, and wear-resistant alloys',
      'Automotive and capital goods forgings',
    ],
  },
  {
    slug: 'ferro-boron',
    name: 'Ferro Boron',
    category: 'Ferro Alloys',
    featured: false,
    image: '/images/product-ferro-boron.jpg',
    shortDescription:
      'Ferro Boron (15% B min) for enhancing steel hardenability, wear resistance, and magnetic alloys.',
    specs: [
      { element: 'B (Boron)', value: '15% min' },
      { element: 'C (Carbon)', value: '1.5% max' },
      { element: 'Si (Silicon)', value: '2% max' },
      { element: 'Al (Aluminium)', value: '1% max' },
      { element: 'P (Phosphorus)', value: '0.1% max' },
      { element: 'S (Sulphur)', value: '0.02% max' },
    ],
    applications: [
      'Hardenability improvement in boron steels',
      'Wear-resistant and high-tensile fasteners',
      'Amorphous metals and specialty alloys',
    ],
  },
  {
    slug: 'ferro-phosphorus',
    name: 'Ferro Phosphorus',
    category: 'Ferro Alloys',
    featured: false,
    image: '/images/product-ferro-phosphorus.jpg',
    shortDescription:
      'Ferro Phosphorus (22.0–28.0% P) used in weathering steels, castings, and specialised metallurgical formulations.',
    specs: [
      { element: 'P (Phosphorus)', value: '22.0–28.0%' },
      { element: 'Mn (Manganese)', value: '3.0% max' },
      { element: 'Si (Silicon)', value: '3.0% max' },
      { element: 'Ti (Titanium)', value: '1.5% max' },
      { element: 'Cr (Chromium)', value: '0.6% max' },
      { element: 'V (Vanadium)', value: '0.6% max' },
    ],
    applications: [
      'Corrosion-resistant and weathering steel grades',
      'Specialty grey and ductile iron castings',
      'Powder metallurgy and friction materials',
    ],
  },

];

export const onRequestProducts = [
  {
    name: 'Ferro Nickel',
    category: 'Ferro Alloys' as ProductCategory,
    note: 'Available on request',
  },
];

export const heroCarouselProducts = products.filter((p) => p.heroCarousel);
export const featuredProducts = products.filter((p) => p.featured);
