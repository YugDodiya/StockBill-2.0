// Starter categories and mobile-shop products created per branch (strictly isolated by branchId).
// Demo admin and demo staff accounts are NOT included — users register and sign in with their own credentials.
// All money values are stored in integer PAISE (rupees * 100).

export const DEFAULT_CATS = [
  'Mobiles',
  'Audio',
  'Chargers',
  'Cables',
  'Computer',
  'Accessories',
];

// [name, sku, catIndex, costRupees, priceRupees, stock, min]
const RAW_STARTER_PRODUCTS = [
  ['Nova 5G 128GB', 'MOB-NV5', 0, 10500, 13999, 8, 3],
  ['Nova Lite 64GB', 'MOB-NVL', 0, 6200, 7999, 12, 4],
  ['Orbit Max 256GB', 'MOB-ORB', 0, 17500, 22999, 4, 2],
  ['Keypad Phone K1', 'MOB-KP1', 0, 900, 1299, 20, 5],
  ['Wired Headphone', 'AUD-WH1', 1, 260, 450, 5, 6],
  ['Bluetooth Neckband', 'AUD-NB2', 1, 620, 1199, 18, 5],
  ['TWS Earbuds', 'AUD-TWS', 1, 900, 1799, 15, 5],
  ['Mini Speaker', 'AUD-SP3', 1, 520, 999, 9, 4],
  ['Charger 20W', 'CHG-20W', 2, 300, 500, 3, 5],
  ['Fast Charger 45W', 'CHG-45W', 2, 650, 1199, 14, 5],
  ['Car Charger', 'CHG-CAR', 2, 180, 399, 22, 6],
  ['Power Bank 10000mAh', 'CHG-PB10', 2, 700, 1299, 11, 4],
  ['USB-C Cable', 'CBL-TC1', 3, 90, 250, 2, 10],
  ['Lightning Cable', 'CBL-LT1', 3, 140, 350, 25, 8],
  ['HDMI Cable 1.5m', 'CBL-HD1', 3, 120, 299, 16, 5],
  ['AUX Cable', 'CBL-AX1', 3, 50, 149, 30, 8],
  ['Keyboard', 'CMP-KB1', 4, 450, 750, 9, 4],
  ['Wireless Mouse', 'CMP-MS2', 4, 280, 549, 4, 6],
  ['Pendrive 64GB', 'CMP-PD64', 4, 300, 499, 26, 8],
  ['Webcam HD', 'CMP-WC1', 4, 800, 1499, 7, 3],
  ['Tempered Glass', 'ACC-TG1', 5, 40, 199, 60, 15],
  ['Back Cover', 'ACC-BC1', 5, 70, 249, 48, 15],
  ['Mobile Stand', 'ACC-ST1', 5, 80, 199, 19, 6],
  ['Memory Card 128GB', 'ACC-SD128', 5, 520, 899, 13, 5],
];

export function createNewBranch(id, shopName, address = '') {
  return {
    id,
    name: shopName.trim(),
    address: address.trim(),
    gstin: '',
    prefix: 'INV/2627/',
    tax: '18',
    cats: [...DEFAULT_CATS],
  };
}

// Creates a fresh branch-isolated copy of the 24 starter products with unique IDs.
export function createStarterProducts(branchId, startId = 1, taxRate = 18) {
  return RAW_STARTER_PRODUCTS.map((r, i) => ({
    id: startId + i,
    branchId,
    name: r[0],
    sku: r[1],
    cat: DEFAULT_CATS[r[2]],
    cost: r[3] * 100,
    price: r[4] * 100,
    stock: r[5],
    min: r[6],
    rate: Number(taxRate) || 18,
    active: true,
  }));
}
