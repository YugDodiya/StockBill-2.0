// Single source of truth for sidebar groups, routes, and SVG icon paths.
export const ICON_PATHS = {
  dashboard: 'M4 4h7v9H4zM13 4h7v5h-7zM13 11h7v9h-7zM4 15h7v5H4z',
  reports: 'M5 20V10M12 20V4M19 20v-7',
  billing: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
  invoices: 'M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6',
  returns: 'M9 8L4 12l5 4M4 12h11a5 5 0 010 10',
  imei: 'M7 2h10v20H7zM11 18h2',
  products: 'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10',
  categories: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  inventory: 'M3 10l9-6 9 6v10H3zM8 20v-6h8v6',
  history: 'M12 7v5l3 2M3 12a9 9 0 109-9 9 9 0 00-7 3.5M5 3v4h4',
  purchases: 'M3 4h2l3 11h10l2-8H7M9 20h.01M18 20h.01',
  suppliers: 'M2 6h11v10H2zM13 10h5l3 3v3h-8M6 19h.01M17 19h.01',
  customers: 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21a7 7 0 0114 0M17 11a3 3 0 100-6M18 14a6 6 0 014 7',
  ledger: 'M4 5h16v14H4zM4 10h16M8 15h3',
  expenses: 'M3 7h16v12H3zM3 7l12-4v4M15 13h.01',
  staff: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0',
  settings: 'M4 7h10M18 7h2M4 17h2M10 17h10M14 5v4M6 15v4',
  profile: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 12a3 3 0 100-6 3 3 0 000 6zM6.5 18a6 6 0 0111 0',
  more: 'M4 6h16M4 12h16M4 18h16',
  empty: 'M3 12h5l2 3h4l2-3h5M5 5h14l2 7v7H3v-7z',
};

export const NAV_ITEMS = [
  { key: 'dashboard', path: '/dashboard', label: 'Dashboard', shortLabel: 'Home', step: 9 },
  { key: 'reports', path: '/reports', label: 'Reports', step: 9 },
  { key: 'billing', path: '/billing', label: 'Billing', step: 4 },
  { key: 'invoices', path: '/invoices', label: 'Invoices', step: 5 },
  { key: 'returns', path: '/returns', label: 'Sales return', step: 8 },
  { key: 'imei', path: '/imei', label: 'IMEI & warranty', shortLabel: 'IMEI', step: 8 },
  { key: 'products', path: '/products', label: 'Products', step: 3 },
  { key: 'categories', path: '/categories', label: 'Categories', step: 3 },
  { key: 'inventory', path: '/inventory', label: 'Inventory', step: 7 },
  { key: 'history', path: '/history', label: 'Stock history', step: 7 },
  { key: 'purchases', path: '/purchases', label: 'Purchases', step: 7 },
  { key: 'suppliers', path: '/suppliers', label: 'Suppliers', step: 7 },
  { key: 'customers', path: '/customers', label: 'Customers', step: 6 },
  { key: 'ledger', path: '/ledger', label: 'Customer ledger', shortLabel: 'Ledger', step: 6 },
  { key: 'expenses', path: '/expenses', label: 'Expenses', step: 8 },
  { key: 'staff', path: '/staff', label: 'Staff', step: 10 },
  { key: 'settings', path: '/settings', label: 'Settings', step: 10 },
  { key: 'profile', path: '/profile', label: 'Profile', step: 10 },
];

export const NAV_GROUPS = [
  { title: 'Overview', keys: ['dashboard', 'reports'] },
  { title: 'Sales', keys: ['billing', 'invoices', 'returns', 'imei'] },
  { title: 'Stock', keys: ['products', 'categories', 'inventory', 'history', 'purchases', 'suppliers'] },
  { title: 'People and money', keys: ['customers', 'ledger', 'expenses'] },
  { title: 'Shop', keys: ['staff', 'settings', 'profile'] },
];

// Bottom bar tab keys shown on mobile (<= 860px)
export const ADMIN_TAB_KEYS = ['dashboard', 'billing', 'products', 'ledger'];

export function getNavItemByKey(key) {
  return NAV_ITEMS.find((item) => item.key === key);
}
