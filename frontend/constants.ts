import { Worker, Task } from './types';

export const DAYS_OF_WEEK = [
  'Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'
];

export const INITIAL_WORKERS: Worker[] = [
  {
    id: 'W001',
    name: 'Rajesh Kumar',
    primaryCategoryId: '9001NOAQZOF7ZMODZ', // Plumbing & Electrical
    rating: 4.8,
    joinedDate: '2023-01-15',
    phone: '9876543210',
    availableDays: ['Monday','Tuesday','Wednesday','Thursday','Friday'],
    scheduleDates: ['2024-05-20'],
    status: 'Active'
  },
  {
    id: 'W002',
    name: 'Amit Sharma',
    primaryCategoryId: '9001NOAQZOF7ZMODZ',
    rating: 4.5,
    joinedDate: '2023-02-10',
    phone: '9876543211',
    availableDays: ['Monday','Wednesday','Friday'],
    scheduleDates: ['2024-05-22'],
    status: 'Active'
  }
];

export const INITIAL_TASKS: Task[] = [
  {
    id: 'T1001',
    customerName: 'Anjali Gupta',
    customerPhone: '9000000001',
    customerAddress: '123, Green Park, South Delhi',
    categoryId: '9001NOAQZOF7ZMODZ',
    description: 'Leaking pipe in the kitchen sink needs immediate fixing.',
    status: 'Pending',
    requestedDate: '2024-05-20',
    createdAt: new Date().toISOString()
  }
];


export const SERVICES = [
  {
    title: 'Cleaning Services',
    categoryId: 'JQMBILORF892G0GS6LCR',
    desc: 'Professional cleaning services for a spotless and hygienic home environment.',
    img: 'https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?auto=format&fit=crop&q=80&w=800'
  },
  {
    title: 'Plumbing Services',
    categoryId: 'JQMBILORF892G0GS6LCR',
    desc: 'Fix leaks, install fixtures, and handle all your water-related needs with ease.',
    img: 'https://images.unsplash.com/photo-1581244277943-fe4a9c777189?auto=format&fit=crop&q=80&w=800'
  },
  {
    title: 'Electrical Services',
    categoryId: 'JQMBILORF892G0GS6LCR',
    desc: 'Safe and reliable electrical repairs, wiring, and maintenance services.',
    img: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&q=80&w=800'
  },
  {
    title: 'Labour Services',
    categoryId: 'JQMBILORF892G0GS6LCR',
    desc: 'Skilled and manual labour for construction, shifting, or general assistance.',
    img: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&q=80&w=800'
  },
  {
    title: 'Appliance Repair Services',
    categoryId: 'JQMBILORF892G0GS6LCR',
    desc: 'Speedy repair services for refrigerators, washing machines, and other appliances.',
    img: 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&q=80&w=800'
  }
];
