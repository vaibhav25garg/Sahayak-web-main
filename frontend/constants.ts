
import { Worker, Task, Category } from './types';

export const CATEGORIES: Category[] = [
  'Cleaning Services',
  'Plumbing Services',
  'Electrical Services',
  'Labour Services',
  'Appliance Repair Services'
];

export const CATEGORY_DESCRIPTIONS: Record<Category, string> = {
  'Cleaning Services': 'Professional deep cleaning solutions for homes, bathrooms, and commercial spaces using certified hygienic materials and modern equipment.',
  'Plumbing Services': 'Expert plumbing support for everything from minor tap leaks to complex water tank installations and drainage system overhauls.',
  'Electrical Services': 'Safe and certified electrical work including house wiring, appliance setup, and emergency repairs by licensed professionals.',
  'Labour Services': 'Reliable manual workforce for loading, unloading, construction help, and warehouse operations at short notice.',
  'Appliance Repair Services': 'High-quality maintenance and repair for essential home appliances like ACs, refrigerators, and washing machines with genuine parts.'
};

export const SUB_CATEGORIES: Record<Category, string[]> = {
  'Cleaning Services': [
    'Home Deep Cleaning',
    'Bathroom & Toilet Cleaning',
    'Kitchen Cleaning',
    'Sofa & Carpet Cleaning',
    'Office / Commercial Cleaning',
    'Move-in / Move-out Cleaning',
    'Water Tank Cleaning'
  ],
  'Plumbing Services': [
    'Tap & Faucet Repair',
    'Pipe Leakage Repair',
    'Bathroom Fitting Installation',
    'Water Tank Installation & Repair',
    'Drain Blockage Cleaning',
    'Geyser Installation & Repair',
    'Toilet Repair / Replacement',
    'Motor & Pump Repair'
  ],
  'Electrical Services': [
    'Fan Installation / Repair',
    'Light & Switch Repair',
    'Wiring & Rewiring',
    'Inverter / UPS Installation',
    'AC Power Point Installation',
    'MCB / Fuse Repair',
    'Home Electrical Inspection'
  ],
  'Labour Services': [
    'Loading & Unloading Labour',
    'Construction Labour',
    'Helper / Mazdoor',
    'Painting Helper',
    'Moving & Shifting Labour',
    'Warehouse Labour',
    'Event Setup Labour'
  ],
  'Appliance Repair Services': [
    'AC Repair & Servicing',
    'Refrigerator Repair',
    'Washing Machine Repair',
    'Microwave Repair',
    'RO / Water Purifier Repair',
    'Geyser Repair',
    'TV Repair'
  ]
};

export const DAYS_OF_WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const INITIAL_WORKERS: Worker[] = [
  {
    id: 'W001',
    name: 'Rajesh Kumar',
    category: 'Plumbing Services',
    rating: 4.8,
    joinedDate: '2023-01-15',
    phone: '9876543210',
    availableDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    scheduleDates: ['2024-05-20'],
    status: 'Active'
  },
  {
    id: 'W002',
    name: 'Amit Sharma',
    category: 'Electrical Services',
    rating: 4.5,
    joinedDate: '2023-02-10',
    phone: '9876543211',
    availableDays: ['Monday', 'Wednesday', 'Friday'],
    scheduleDates: ['2024-05-22'],
    status: 'Active'
  },
  {
    id: 'W016',
    name: 'Ram Singh',
    category: 'Labour Services',
    rating: 4.7,
    joinedDate: '2024-01-10',
    phone: '9876543225',
    availableDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    scheduleDates: [],
    status: 'Active'
  },
  {
    id: 'W003',
    name: 'Priya Singh',
    category: 'Cleaning Services',
    rating: 4.9,
    joinedDate: '2023-03-05',
    phone: '9876543212',
    availableDays: ['Tuesday', 'Thursday', 'Saturday'],
    scheduleDates: [],
    status: 'Active'
  },
  {
    id: 'W004',
    name: 'Vikram Sethi',
    category: 'Appliance Repair Services',
    rating: 4.6,
    joinedDate: '2023-04-12',
    phone: '9876543213',
    availableDays: ['Monday', 'Tuesday', 'Friday'],
    scheduleDates: [],
    status: 'Active'
  },
  {
    id: 'W005',
    name: 'Suresh Raina',
    category: 'Plumbing Services',
    rating: 4.7,
    joinedDate: '2023-05-20',
    phone: '9876543214',
    availableDays: ['Wednesday', 'Thursday', 'Saturday'],
    scheduleDates: [],
    status: 'Active'
  }
];

export const INITIAL_TASKS: Task[] = [
  {
    id: 'T1001',
    customerName: 'Anjali Gupta',
    customerPhone: '9000000001',
    customerAddress: '123, Green Park, South Delhi',
    category: 'Plumbing Services',
    description: 'Leaking pipe in the kitchen sink needs immediate fixing.',
    status: 'Pending',
    requestedDate: '2024-05-20',
    createdAt: new Date().toISOString()
  }
];

export const SERVICES = [
  {
    title: 'Cleaning Services',
    category: 'Cleaning Services' as Category,
    desc: 'Professional cleaning services for a spotless and hygienic home environment.',
    img: 'https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?auto=format&fit=crop&q=80&w=800'
  },
  {
    title: 'Plumbing Services',
    category: 'Plumbing Services' as Category,
    desc: 'Fix leaks, install fixtures, and handle all your water-related needs with ease.',
    img: 'https://images.unsplash.com/photo-1581244277943-fe4a9c777189?auto=format&fit=crop&q=80&w=800'
  },
  {
    title: 'Electrical Services',
    category: 'Electrical Services' as Category,
    desc: 'Safe and reliable electrical repairs, wiring, and maintenance services.',
    img: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&q=80&w=800'
  },
  {
    title: 'Labour Services',
    category: 'Labour Services' as Category,
    desc: 'Skilled and manual labour for construction, shifting, or general assistance.',
    img: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&q=80&w=800'
  },
  {
    title: 'Appliance Repair Services',
    category: 'Appliance Repair Services' as Category,
    desc: 'Speedy repair services for refrigerators, washing machines, and other appliances.',
    img: 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&q=80&w=800'
  }
];
