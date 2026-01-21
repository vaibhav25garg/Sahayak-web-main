export type Language = 'en' | 'hi';

/* ===== CATEGORY MODELS (FROM DB) ===== */

export interface SubCategory {
  id: string;
  name: string;
}

export interface Category {
  id: string;
  name: string;
  subcategories: SubCategory[];
}

/* ===== DOMAIN MODELS ===== */

export interface Worker {
  id: string;
  name: string;
  photo?: string;
  dob?: string;
  primaryCategoryId: string;
  rating: number;
  joinedDate: string;
  phone: string;
  availableDays: string[];
  scheduleDates: string[];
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
  categoryId: string;
  subCategoryIds?: string[];
  description?: string;
  status: 'Pending' | 'Assigned' | 'In Progress' | 'Completed' | 'Cancelled';
  requestedDate: string;
  assignedWorkerId?: string;
  createdAt: string;
}

/* ===== UI ===== */

export type View =
  | 'Home'
  | 'About'
  | 'Contact'
  | 'AdminLogin'
  | 'AdminDashboard'
  | 'WorkerDashboard';

export type AdminSubView = 'Overview' | 'Workers' | 'Tasks';
export type WorkerSubView = 'Jobs' | 'Schedule' | 'Profile';
