// Single source of truth for sidebar groups, routes, role permissions, and SVG icon paths.
export const ICON_PATHS = {
  hq: 'M3 21h18M5 21V7l7-4 7 4v14M9 21v-4h6v4M9 10h.01M15 10h.01M9 14h.01M15 14h.01',
  'hq-branches': 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  'hq-staff': 'M16 11a4 4 0 10-8 0 4 4 0 008 0zM4 21a8 8 0 0116 0M19 8v6M22 11h-6',
  'hq-customers': 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21a7 7 0 0114 0M17 11a3 3 0 100-6M18 14a6 6 0 014 7',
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
  check: 'M5 13l4 4L19 7',
  sun: 'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41',
  moon: 'M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z',
};

// Category tile icons used on the Billing page.
export const CATEGORY_ICONS = [
  'M8 3h8v18H8zM11 18h2',
  'M4 14v-2a8 8 0 0116 0v2M4 14h3v5H4zM17 14h3v5h-3z',
  'M13 3L5 14h6l-1 7 8-11h-6z',
  'M7 3v5M11 3v5M5 8h8v4a4 4 0 01-8 0zM9 16v2a3 3 0 006 0v-3',
  'M3 5h18v11H3zM8 20h8M12 16v4',
  'M6 4h12v16H6zM9 8h6',
];

export const NAV_ITEMS = [
  { key: 'hq', path: '/hq', label: 'All shops overview', shortLabel: 'HQ' },
  { key: 'hq-branches', path: '/hq/branches', label: 'Branch details', shortLabel: 'Shops' },
  { key: 'hq-staff', path: '/hq/staff-activity', label: 'Staff work report', shortLabel: 'Staff' },
  { key: 'hq-customers', path: '/hq/customers', label: 'All customers & udhar', shortLabel: 'Udhar' },
  { key: 'dashboard', path: '/dashboard', label: 'Dashboard', shortLabel: 'Home' },
  { key: 'reports', path: '/reports', label: 'Reports' },
  { key: 'billing', path: '/billing', label: 'Billing' },
  { key: 'invoices', path: '/invoices', label: 'Invoices' },
  { key: 'returns', path: '/returns', label: 'Sales return' },
  { key: 'imei', path: '/imei', label: 'IMEI & warranty', shortLabel: 'IMEI' },
  { key: 'products', path: '/products', label: 'Products' },
  { key: 'categories', path: '/categories', label: 'Categories' },
  { key: 'inventory', path: '/inventory', label: 'Inventory' },
  { key: 'history', path: '/history', label: 'Stock history' },
  { key: 'purchases', path: '/purchases', label: 'Purchases' },
  { key: 'suppliers', path: '/suppliers', label: 'Suppliers' },
  { key: 'customers', path: '/customers', label: 'Customers' },
  { key: 'ledger', path: '/ledger', label: 'Customer ledger', shortLabel: 'Ledger' },
  { key: 'expenses', path: '/expenses', label: 'Expenses' },
  { key: 'staff', path: '/staff', label: 'Staff' },
  { key: 'settings', path: '/settings', label: 'Settings' },
  { key: 'profile', path: '/profile', label: 'Profile' },
];

export const NAV_GROUPS = [
  { title: 'Main Admin HQ', keys: ['hq', 'hq-branches', 'hq-staff', 'hq-customers'] },
  { title: 'Overview', keys: ['dashboard', 'reports'] },
  { title: 'Sales', keys: ['billing', 'invoices', 'returns', 'imei'] },
  { title: 'Stock', keys: ['products', 'categories', 'inventory', 'history', 'purchases', 'suppliers'] },
  { title: 'People and money', keys: ['customers', 'ledger', 'expenses'] },
  { title: 'Shop', keys: ['staff', 'settings', 'profile'] },
];

export const HQ_KEYS = ['hq', 'hq-branches', 'hq-staff', 'hq-customers'];

export const STAFF_ALLOWED_PAGES = [
  'billing',
  'invoices',
  'products',
  'customers',
  'imei',
  'profile',
];

export const MAIN_ADMIN_TAB_KEYS = ['hq', 'hq-branches', 'hq-staff', 'hq-customers'];
export const ADMIN_TAB_KEYS = ['dashboard', 'billing', 'products', 'ledger'];
export const STAFF_TAB_KEYS = ['billing', 'invoices', 'products', 'imei'];

export function getNavItemByKey(key) {
  return NAV_ITEMS.find((item) => item.key === key);
}

export function canAccessPage(role, key) {
  if (role === 'MainAdmin') return true;
  if (HQ_KEYS.includes(key)) return false;
  if (role === 'Admin') return true;
  return STAFF_ALLOWED_PAGES.includes(key);
}

// Display label for roles (keeps internal 'Admin' key so saved accounts keep working).
export function getRoleLabel(role) {
  if (role === 'MainAdmin') return 'Main Admin';
  if (role === 'Admin') return 'Manager';
  return 'Staff';
}
