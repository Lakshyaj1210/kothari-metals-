export interface Industry {
  id: string;
  name: string;
  shortDesc: string;
  iconName: 'Car' | 'Cog' | 'Shield' | 'Flame' | 'Layers' | 'Factory';
}

export interface MajorConsumer {
  id: string;
  name: string;
  image: string;
  caption: string;
}

export const industries: Industry[] = [
  {
    id: 'auto',
    name: 'Auto & Auto Ancillary',
    shortDesc: 'Die-casting alloys, ductile iron inoculants, and battery-grade metals.',
    iconName: 'Car',
  },
  {
    id: 'capital-goods',
    name: 'Capital Goods',
    shortDesc: 'High-strength alloying elements for heavy machinery and engineering.',
    iconName: 'Cog',
  },
  {
    id: 'defence',
    name: 'Defence',
    shortDesc: 'Consistent, traceable pure metals and specialty ferro alloys.',
    iconName: 'Shield',
  },
  {
    id: 'steel',
    name: 'Steel Manufacturers',
    shortDesc: 'Deoxidizers, ferro alloys, and fluxes for carbon and alloy steelmaking.',
    iconName: 'Flame',
  },
  {
    id: 'aluminium',
    name: 'Aluminium',
    shortDesc: 'Silicon metal, magnesium, and master-alloy inputs for primary & secondary smelters.',
    iconName: 'Layers',
  },
  {
    id: 'foundries',
    name: 'Foundries / Stainless & Alloy Steel',
    shortDesc: 'Primary nickel, low-carbon ferro chrome, and nodularizing alloys.',
    iconName: 'Factory',
  },
];

export const majorConsumers: MajorConsumer[] = [
  {
    id: 'aluminium',
    name: 'Aluminium Industries',
    image: '/images/consumer-aluminium.jpg',
    caption: 'Silicon metal, magnesium ingot, and alloying inputs for rolled and cast aluminium.',
  },
  {
    id: 'foundries',
    name: 'Foundries, Stainless & Alloy Steel',
    image: '/images/consumer-foundries.jpg',
    caption: 'Ferro silicon magnesium, calcium silicide, and primary nickel for precision melts.',
  },
  {
    id: 'auto',
    name: 'Auto Industries',
    image: '/images/consumer-auto.jpg',
    caption: 'Reliable metal supply chains supporting OEMs and Tier-1 component manufacturers.',
  },
  {
    id: 'stainless-steel',
    name: 'Stainless Steel',
    image: '/images/consumer-stainless-steel.jpg',
    caption: 'Low-carbon ferro chrome, manganese metal, and nickel for corrosion-resistant grades.',
  },
];
