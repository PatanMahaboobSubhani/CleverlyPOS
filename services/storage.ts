import { Product, Sale, Expense, StoreProfile, ParkedOrder, Staff, UserProfile } from '../types';

const KEYS = {
  PRODUCTS: 'omnipos_products',
  SALES: 'omnipos_sales',
  EXPENSES: 'omnipos_expenses',
  PROFILE: 'omnipos_profile',
  PARKED: 'omnipos_parked',
  STAFF: 'omnipos_staff',
  USER: 'omnipos_user', // New key for auth
};

// Mock data initialization
const INITIAL_PRODUCTS: Product[] = [
  { id: '1', name: 'Espresso', price: 3.50, cost: 1.20, sku: 'COF001', barcode: '1001', category: 'Beverage', stock: 150, description: 'Strong black coffee', imageUrl: 'https://picsum.photos/200/200?random=1' },
  { id: '2', name: 'Cappuccino', price: 4.50, cost: 1.50, sku: 'COF002', barcode: '1002', category: 'Beverage', stock: 100, description: 'Espresso with steamed milk foam', imageUrl: 'https://picsum.photos/200/200?random=2' },
  { id: '3', name: 'Croissant', price: 3.00, cost: 0.80, sku: 'BAK001', barcode: '2001', category: 'Bakery', stock: 5, description: 'Buttery flaky pastry', imageUrl: 'https://picsum.photos/200/200?random=3' },
  { id: '4', name: 'Blueberry Muffin', price: 3.25, cost: 1.00, sku: 'BAK002', barcode: '2002', category: 'Bakery', stock: 35, description: 'Freshly baked muffin', imageUrl: 'https://picsum.photos/200/200?random=4' },
  { id: '5', name: 'Fresh Milk', price: 2.50, cost: 1.50, sku: 'DAI001', barcode: '3001', category: 'Dairy', stock: 12, expiryDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0], description: 'Whole milk 1L', imageUrl: 'https://picsum.photos/200/200?random=5' },
];

const INITIAL_STAFF: Staff[] = [
  { id: '1', name: 'John Doe', role: 'admin', phone: '555-0123' },
  { id: '2', name: 'Sarah Smith', role: 'cashier', phone: '555-0124' },
];

export const StorageService = {
  getProducts: (): Product[] => {
    const data = localStorage.getItem(KEYS.PRODUCTS);
    return data ? JSON.parse(data) : INITIAL_PRODUCTS;
  },

  saveProducts: (products: Product[]) => {
    localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(products));
  },

  getSales: (): Sale[] => {
    const data = localStorage.getItem(KEYS.SALES);
    return data ? JSON.parse(data) : [];
  },

  saveSale: (sale: Sale) => {
    const sales = StorageService.getSales();
    sales.push(sale);
    localStorage.setItem(KEYS.SALES, JSON.stringify(sales));
    
    // Update stock
    const products = StorageService.getProducts();
    sale.items.forEach(item => {
      const productIndex = products.findIndex(p => p.id === item.id);
      if (productIndex > -1) {
        products[productIndex].stock -= item.quantity;
      }
    });
    StorageService.saveProducts(products);
  },

  getExpenses: (): Expense[] => {
    const data = localStorage.getItem(KEYS.EXPENSES);
    return data ? JSON.parse(data) : [];
  },

  saveExpense: (expense: Expense) => {
    const expenses = StorageService.getExpenses();
    expenses.push(expense);
    localStorage.setItem(KEYS.EXPENSES, JSON.stringify(expenses));
  },

  getParkedOrders: (): ParkedOrder[] => {
    const data = localStorage.getItem(KEYS.PARKED);
    return data ? JSON.parse(data) : [];
  },

  saveParkedOrder: (order: ParkedOrder) => {
    const orders = StorageService.getParkedOrders();
    orders.push(order);
    localStorage.setItem(KEYS.PARKED, JSON.stringify(orders));
  },

  removeParkedOrder: (id: string) => {
    const orders = StorageService.getParkedOrders();
    const updated = orders.filter(o => o.id !== id);
    localStorage.setItem(KEYS.PARKED, JSON.stringify(updated));
  },

  getStaff: (): Staff[] => {
    const data = localStorage.getItem(KEYS.STAFF);
    return data ? JSON.parse(data) : INITIAL_STAFF;
  },

  saveStaff: (staff: Staff[]) => {
    localStorage.setItem(KEYS.STAFF, JSON.stringify(staff));
  },

  getProfile: (): StoreProfile => {
    const data = localStorage.getItem(KEYS.PROFILE);
    return data ? JSON.parse(data) : { 
      name: 'CleverlyPOS Store', 
      currency: '₹', 
      taxRate: 0.18,
      gstin: '',
      address: 'Market Road, Bangalore',
      phone: '',
      language: 'en'
    };
  },

  saveProfile: (profile: StoreProfile) => {
    localStorage.setItem(KEYS.PROFILE, JSON.stringify(profile));
  },

  // --- Auth Methods ---

  getUser: (): UserProfile | null => {
    const data = localStorage.getItem(KEYS.USER);
    return data ? JSON.parse(data) : null;
  },

  saveUser: (user: UserProfile) => {
    localStorage.setItem(KEYS.USER, JSON.stringify(user));
  },

  incrementFailedAttempts: () => {
    const user = StorageService.getUser();
    if (user) {
      user.failedAttempts += 1;
      if (user.failedAttempts >= 3) {
        user.isLocked = true;
      }
      StorageService.saveUser(user);
      return user;
    }
    return null;
  },

  resetFailedAttempts: () => {
    const user = StorageService.getUser();
    if (user) {
      user.failedAttempts = 0;
      user.isLocked = false;
      StorageService.saveUser(user);
    }
  },

  resetPin: (mobile: string, newPin: string) => {
    const user = StorageService.getUser();
    // In a real app, verify mobile matches. Here we assume flow handled it.
    if (user) {
        user.pin = newPin;
        user.failedAttempts = 0;
        user.isLocked = false;
        StorageService.saveUser(user);
    } else {
        // Create new if somehow missing
        StorageService.saveUser({
            mobile,
            pin: newPin,
            failedAttempts: 0,
            isLocked: false
        });
    }
  }
};