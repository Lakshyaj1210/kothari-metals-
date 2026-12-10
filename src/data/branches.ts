export interface Branch {
  id: string;
  city: string;
  label: string;
  state: string;
  isHeadOffice?: boolean;
  established?: string;
  address: string;
  contactPersons?: string[];
  phones: string[];
  email: string;
  /** Geographic coordinates & label placement for the projected SVG India map */
  lat: number;
  lng: number;
  labelSide: 'left' | 'right' | 'top' | 'bottom';
  mapQuery: string;
}

/**
 * Confirmed active offices.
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
    contactPersons: ['Mr. Vikash Kothari', 'Sri Akhilesh Dwivedi', 'Mr. Harsh Kothari'],
    phones: ['+91-33-40220700 (30 lines)', '+91-33-24566921/22', '+91-9007822771'],
    email: 'sales@kotharimetals.in',
    lat: 22.5726,
    lng: 88.3639,
    labelSide: 'right',
    mapQuery: '20/1 Belvedere Road, Kolkata 700027, India',
  },
  {
    id: 'mumbai',
    city: 'Mumbai (Taloja)',
    label: 'Mumbai — Taloja',
    state: 'Maharashtra',
    established: '12 Nov 2011',
    address: 'L-26 & 27, MIDC Industrial Area, Taloja 410208, Navi Mumbai',

    contactPersons: ['Mr. Manish Jain', 'Mr. Ashok Soni'],
    phones: ['022-27401452/53/54', '+91-9769928273'],
    email: 'mumbai@kotharimetals.in',
    lat: 19.0636,
    lng: 73.11,
    labelSide: 'left',
    mapQuery: 'L-26 MIDC Industrial Area, Taloja, Navi Mumbai 410208, India',
  },
  {
    id: 'ahmedabad',
    city: 'Ahmedabad',
    label: 'Ahmedabad',
    state: 'Gujarat',
    address:
      'Plot 181, Sub Plot 20 & 21, near Bhamaria Kunwa, Narol Aslali Highway, NIDC Narol, Ahmedabad 382405',

    contactPersons: ['Mr. Gaurav Bothra'],
    phones: ['+91-79-32408211', '+91-7818080099'],
    email: 'ahmedabad@kotharimetals.in',
    lat: 22.974,
    lng: 72.596,
    labelSide: 'left',
    mapQuery: 'Narol Aslali Highway, NIDC Narol, Ahmedabad 382405, India',
  },
  {
    id: 'chennai',
    city: 'Chennai',
    label: 'Chennai',
    state: 'Tamil Nadu',
    address: 'Shed S-8A, Talco Industrial Estate, Madhavaram, Chennai 600060',

    contactPersons: ['Mr. Rishav Jain'],
    phones: ['+91-44-25590200 / 3153', '+91-9566031130'],
    email: 'chennai@kotharimetals.in',
    lat: 13.149,
    lng: 80.232,
    labelSide: 'right',
    mapQuery: 'Talco Industrial Estate, Madhavaram, Chennai 600060, India',
  },
  {
    id: 'manesar',
    city: 'Manesar (Gurgaon)',
    label: 'Manesar — Gurgaon',
    state: 'Haryana',
    address: 'Plot 96, Sector 3, IMT Manesar, Gurgaon 122050, Haryana',
    contactPersons: ['Mr. Dinesh Bothra'],
    phones: ['+91-124-4010524 / 4222234', '+91-9350557254'],
    email: 'gurgaon@kotharimetals.in',
    lat: 28.354,
    lng: 76.937,
    labelSide: 'right',
    mapQuery: 'Plot 96, Sector 3, IMT Manesar, Gurugram, Haryana 122050, India',
  },
  {
    id: 'bangalore',
    city: 'Bangalore',
    label: 'Bengaluru',
    state: 'Karnataka',
    address: 'B-315, 9th Cross, 1st Stage, Peenya Industrial Estate, Bengaluru 560058',
    contactPersons: ['Mr. Sree'],
    phones: ['080-49542549', '+91-9008877779'],
    email: 'bangalore@kotharimetals.in',
    lat: 13.029,
    lng: 77.519,
    labelSide: 'left',
    mapQuery: 'B-315, 9th Cross, 1st Stage, Peenya Industrial Estate, Bengaluru 560058, India',
  },
  {
    id: 'ludhiana',
    city: 'Ludhiana',
    label: 'Ludhiana',
    state: 'Punjab',
    address: 'G.T. Road, Focal Point, near Dhandhari Kalan, Ludhiana 141010, Punjab',
    contactPersons: ['Mr. Subhash Chandra Jangir'],
    phones: ['+91-9915443300'],
    email: 'ludhiana@kotharimetals.in',
    lat: 30.901,
    lng: 75.8573,
    labelSide: 'left',
    mapQuery: 'Focal Point, near Dhandhari Kalan, Ludhiana, Punjab 141010, India',
  },
];
