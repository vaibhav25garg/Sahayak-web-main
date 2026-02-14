
export type Category = 'Cleaning Services' | 'Plumbing Services' | 'Electrical Services' | 'Labour Services' | 'Appliance Repair Services';
export type Language = 'en' | 'hi';

export interface Worker {
  id: string;
  name: string;
  photo?: string;
  dob?: string;
  category: Category;
  rating: number;
  joinedDate: string;
  phone: string;
  availableDays: string[]; // Recurring days
  scheduleDates: string[]; // Specific available dates (ISO strings)
  status: 'Active' | 'On Leave' | 'Busy';
}

export interface Task {
  id: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  customerCity?: string;
  customerPincode?: string;
  customerLandmark?: string;
  category: Category;
  subCategories?: string[];
  description: string;
  status: 'Pending' | 'Assigned' | 'In Progress' | 'Completed' | 'Cancelled';
  requestedDate: string;
  assignedWorkerId?: string;
  createdAt: string;
}

export type View = 'Home' | 'About' | 'Contact' | 'AdminLogin' | 'AdminDashboard' | 'WorkerDashboard';
export type AdminSubView = 'Overview' | 'Workers' | 'Tasks';
export type WorkerSubView = 'Jobs' | 'Schedule' | 'Profile';
