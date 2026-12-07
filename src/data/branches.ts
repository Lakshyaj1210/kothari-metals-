export interface Branch {
  id: string;
  city: string;
  label: string;
  state: string;
  isHeadOffice?: boolean;
  established?: string;
  address: string;
  warehouseInfo?: string;
  contactPerson?: string;
  phones: string[];
  email: string;
  /** Percentage coordinates on the custom SVG India map (0–100 viewBox) */
  mapCoords: { x: number; y: number };
  mapQuery: string;
}

/**
 * Confirmed active offices & warehouses.
 * TODO: Old site also mentioned New Delhi, Bhiwadi, Haridwar, Raigarh, and Jamshedpur;
 * do NOT display those until confirmed by the client.
 */
export const branches: Branch[] = [
  {
    id: 'kolkata',
    city: 'Kolkata',
    label: 'Head Office — Kolkata',
    state: 'West Bengal',
    isHeadOffice: true,
    address: '"Kothari Mansion", 20/1 Belvedere Road, Kolkata 700027',
    warehouseInfo:
      'Warehouse (~35,000 sq ft, 1,200–1,500 MT capacity) at 9 Transport Road, Kolkata 700088, close to Calcutta Port.',
    phones: ['+91-33-40220700 (30 lines)', '+91-33-24566921/22'],
    email: 'sales@kotharimetals.in',
    mapCoords: { x: 67, y: 49 },
    mapQuery: '20/1 Belvedere Road, Kolkata 700027, India',
  },
  {
    id: 'mumbai',
    city: 'Mumbai (Taloja)',
    label: 'Mumbai — Taloja',
    state: 'Maharashtra',
    established: '12 Nov 2011',
    address: 'L-26 & 27, MIDC Industrial Area, Taloja 410208, Navi Mumbai',
    warehouseInfo:
      '~25,000 sq ft facility with office and two warehouses in Navi Mumbai’s industrial belt near Nhava Sheva Port.',
    contactPerson: 'Mr. Manish Jain',
    phones: ['022-27401452/53/54', '+91-9769928273'],
    email: 'mumbai@kotharimetals.in',
    mapCoords: { x: 24, y: 60 },
    mapQuery: 'L-26 MIDC Industrial Area, Taloja, Navi Mumbai 410208, India',
  },
  {
    id: 'ahmedabad',
    city: 'Ahmedabad',
    label: 'Ahmedabad',
    state: 'Gujarat',
    address:
      'Plot 181, Sub Plot 20 & 21, near Bhamaria Kunwa, Narol Aslali Highway, NIDC Narol, Ahmedabad 382405',
    warehouseInfo:
      'Three-storey building with ~3,000 sq ft godown (22 ft height), modern loading/unloading bay, and ample parking.',
    contactPerson: 'Mr. Gaurav Bothra',
    phones: ['+91-79-32408211', '+91-7818080099'],
    email: 'ahmedabad@kotharimetals.in',
    mapCoords: { x: 21, y: 47 },
    mapQuery: 'Narol Aslali Highway, NIDC Narol, Ahmedabad 382405, India',
  },
  {
    id: 'chennai',
    city: 'Chennai',
    label: 'Chennai',
    state: 'Tamil Nadu',
    address: 'Shed S-8A, Talco Industrial Estate, Madhavaram, Chennai 600060',
    warehouseInfo:
      'Office-cum-warehouse equipped with overhead crane, 200+ MT stock capacity, ~24 km from Chennai airport.',
    contactPerson: 'Mr. Rishav Jain',
    phones: ['+91-44-25590200 / 3153', '+91-9566031130'],
    email: 'chennai@kotharimetals.in',
    mapCoords: { x: 46, y: 78 },
    mapQuery: 'Talco Industrial Estate, Madhavaram, Chennai 600060, India',
  },
  {
    id: 'manesar',
    city: 'Manesar (Gurgaon)',
    label: 'Manesar — Gurgaon',
    state: 'Haryana',
    address: 'Plot 96, Sector 3, IMT Manesar, Gurgaon 122050, Haryana',
    contactPerson: 'Mr. Dinesh Bothra',
    phones: ['+91-124-4010524 / 4222234', '+91-9350557254'],
    email: 'gurgaon@kotharimetals.in',
    mapCoords: { x: 35, y: 29 },
    mapQuery: 'Plot 96, Sector 3, IMT Manesar, Gurugram, Haryana 122050, India',
  },
  {
    id: 'bangalore',
    city: 'Bangalore',
    label: 'Bengaluru',
    state: 'Karnataka',
    address: 'B-315, 9th Cross, 1st Stage, Peenya Industrial Estate, Bengaluru 560058',
    contactPerson: 'Mr. Sree',
    phones: ['080-32503777', '+91-9008877779'],
    email: 'bangalore@kotharimetals.in',
    mapCoords: { x: 37, y: 78 },
    mapQuery: 'B-315, 9th Cross, 1st Stage, Peenya Industrial Estate, Bengaluru 560058, India',
  },
  {
    id: 'ludhiana',
    city: 'Ludhiana',
    label: 'Ludhiana',
    state: 'Punjab',
    address: 'G.T. Road, Focal Point, near Dhandhari Kalan, Ludhiana 141010, Punjab',
    contactPerson: 'Mr. Subhash Jain',
    phones: ['+91-161-2510240 / 3265196', '+91-9915443300'],
    email: 'ludhiana@kotharimetals.in',
    mapCoords: { x: 31, y: 20 },
    mapQuery: 'Focal Point, near Dhandhari Kalan, Ludhiana, Punjab 141010, India',
  },
];
