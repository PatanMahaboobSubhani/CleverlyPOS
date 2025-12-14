export interface Product {
  id: string;
  name: string;
  price: number;
  cost: number;
  sku: string;
  barcode?: string;
  category: string;
  stock: number;
  description?: string;
  imageUrl?: string;
  expiryDate?: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Sale {
  id: string;
  date: string; // ISO string
  items: CartItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  paymentMethod: 'cash' | 'card' | 'upi' | 'other';
}

export interface Expense {
  id: string;
  date: string; // YYYY-MM-DD
  description: string;
  amount: number;
  category: string;
}

export interface ParkedOrder {
  id: string;
  savedAt: string;
  note: string;
  items: CartItem[];
}

export interface Staff {
  id: string;
  name: string;
  role: 'admin' | 'manager' | 'cashier';
  phone?: string;
}

export interface StoreProfile {
  name: string;
  currency: string;
  taxRate: number;
  gstin?: string;
  address?: string;
  phone?: string;
  language?: 'en' | 'hi' | 'kn' | 'te' | 'ur' | 'ml' | 'ta' | 'mr' | 'ne' | 'bn' | 'gu' | 'pa';
}

export interface UserProfile {
  mobile: string;
  pin: string; // Encrypted or plain for this demo
  failedAttempts: number;
  isLocked: boolean;
}

export type View = 'dashboard' | 'pos' | 'inventory' | 'expenses' | 'staff' | 'reports' | 'settings';
