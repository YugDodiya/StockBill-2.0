// Demo data copied from the design reference.
// All money values are stored in integer PAISE (rupees * 100).

export const INITIAL_CATS = [
  'Mobiles',
  'Audio',
  'Chargers',
  'Cables',
  'Computer',
  'Accessories',
];

// [name, sku, catIndex, costRupees, priceRupees, stock, min]
const RAW_PRODUCTS = [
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

export const INITIAL_PRODUCTS = RAW_PRODUCTS.map((r, i) => ({
  id: i + 1,
  name: r[0],
  sku: r[1],
  cat: INITIAL_CATS[r[2]],
  cost: r[3] * 100,
  price: r[4] * 100,
  stock: r[5],
  min: r[6],
  rate: 18,
  active: true,
}));

function makeInvoice(date, cust, pairs, disc, method, by, dueRupees = 0) {
  const items = pairs.map(([id, qty]) => {
    const p = INITIAL_PRODUCTS[id - 1];
    return {
      id,
      name: p.name,
      sku: p.sku,
      qty,
      price: p.price,
      cost: p.cost,
      rate: p.rate,
    };
  });
  const sub = items.reduce((sum, l) => sum + l.price * l.qty, 0);
  const total = Math.round(sub - (sub * disc) / 100);
  const due = dueRupees * 100;
  return {
    no: '',
    date,
    cust,
    items,
    disc,
    total,
    paid: total - due,
    method,
    by,
    status: 'ACTIVE',
  };
}

function buildInitialInvoices() {
  const list = [
    makeInvoice('2026-12-23', 'Kiran Patel', [[9, 1], [6, 1]], 0, 'UPI', 'Kiran (Staff)'),
    makeInvoice('2026-12-23', 'Walk-in', [[21, 2], [22, 1]], 0, 'Cash', 'Ramesh'),
    makeInvoice('2026-12-22', 'Meera Shah', [[1, 1]], 5, 'Card', 'Ramesh', 800),
    makeInvoice('2026-12-21', 'Amit Joshi', [[7, 2], [12, 1]], 0, 'UPI', 'Kiran (Staff)', 1000),
    makeInvoice('2026-12-20', 'Walk-in', [[2, 1], [21, 1]], 0, 'Cash', 'Kiran (Staff)'),
    makeInvoice('2026-12-19', 'Priya Desai', [[3, 1]], 2, 'Card', 'Ramesh', 5000),
    makeInvoice('2026-12-18', 'Walk-in', [[17, 1], [18, 1]], 10, 'Cash', 'Ramesh'),
    makeInvoice('2026-12-17', 'Amit Joshi', [[10, 2], [14, 2]], 0, 'UPI', 'Kiran (Staff)'),
    makeInvoice('2026-12-12', 'Meera Shah', [[20, 1], [19, 3]], 0, 'UPI', 'Ramesh'),
    makeInvoice('2026-12-03', 'Walk-in', [[8, 2]], 0, 'Cash', 'Ramesh'),
  ];

  // Sample bills for other December days so the monthly sales chart is full.
  const extraDays = [
    [1, [[2, 1], [9, 1]]],
    [2, [[5, 2]]],
    [4, [[13, 1], [8, 1]]],
    [5, [[3, 1], [6, 2]]],
    [6, [[1, 1]]],
    [7, [[11, 2]]],
    [8, [[15, 1]]],
    [9, [[7, 1], [10, 3]]],
    [10, [[4, 1]]],
    [11, [[16, 2]]],
    [13, [[2, 1], [5, 1]]],
    [14, [[12, 2]]],
    [15, [[18, 1], [9, 2]]],
    [16, [[20, 1], [14, 3]]],
  ];

  const methods = ['UPI', 'Cash', 'Card'];
  extraDays.forEach(([day, pairs], i) => {
    const date = '2026-12-' + String(day).padStart(2, '0');
    const by = i % 2 ? 'Ramesh' : 'Kiran (Staff)';
    list.push(makeInvoice(date, 'Walk-in', pairs, 0, methods[i % 3], by));
  });

  // Sort newest first and assign sequential invoice numbers.
  list.sort((a, b) => b.date.localeCompare(a.date));
  list.forEach((inv, i) => {
    inv.no = 'INV/2627/' + String(list.length - i).padStart(5, '0');
  });

  // Assign sample 15-digit IMEI numbers to every sold mobile handset.
  let serial = 100;
  list
    .slice()
    .reverse()
    .forEach((inv) => {
      inv.items.forEach((line) => {
        if (INITIAL_PRODUCTS[line.id - 1].cat === 'Mobiles') {
          line.imei = Array.from(
            { length: line.qty },
            () => '35000000000' + String(++serial).padStart(4, '0')
          );
        }
      });
    });

  return list;
}

export const INITIAL_INVOICES = buildInitialInvoices();

export const INITIAL_CUSTOMERS = [
  { name: 'Kiran Patel', phone: '98250 00001', city: 'Vadodara' },
  { name: 'Meera Shah', phone: '98250 00002', city: 'Anand' },
  { name: 'Amit Joshi', phone: '98250 00003', city: 'Vadodara' },
  { name: 'Priya Desai', phone: '98250 00004', city: 'Surat' },
];

export const INITIAL_SUPPLIERS = [
  { name: 'Shree Telecom', phone: '98980 00011', city: 'Ahmedabad' },
  { name: 'Gujarat Accessories Hub', phone: '98980 00012', city: 'Vadodara' },
  { name: 'Metro Distributors', phone: '98980 00013', city: 'Surat' },
];

export const INITIAL_PURCHASES = [
  {
    date: '2026-12-20',
    supplier: 'Gujarat Accessories Hub',
    product: 'Tempered Glass',
    qty: 40,
    cost: 4000, // ₹40
  },
];

export const INITIAL_HISTORY = [
  {
    date: '2026-12-20',
    product: 'Tempered Glass',
    type: 'PURCHASE',
    change: 40,
    after: 63,
    by: 'Ramesh',
    note: 'Gujarat Accessories Hub',
  },
  {
    date: '2026-12-19',
    product: 'Charger 20W',
    type: 'ADJUSTMENT',
    change: -1,
    after: 4,
    by: 'Ramesh',
    note: 'Damaged',
  },
];

export const INITIAL_EXPENSES = [
  { date: '2026-12-18', type: 'Other', amount: 45000, note: 'Tea and cleaning' },
  { date: '2026-12-10', type: 'Electricity', amount: 185000, note: 'November bill' },
  { date: '2026-12-05', type: 'Salary', amount: 600000, note: 'Kiran' },
  { date: '2026-12-01', type: 'Rent', amount: 800000, note: 'Shop rent' },
];

export const INITIAL_STAFF = [
  { name: 'Ramesh', email: 'admin@demo.com', role: 'Admin', active: true },
  { name: 'Kiran', email: 'staff@demo.com', role: 'Staff', active: true },
];

export const INITIAL_SHOP = {
  name: 'Ramesh Mobile Shop',
  address: 'Station Road, Vadodara, Gujarat',
  gstin: '[YOUR GSTIN]',
  prefix: 'INV/2627/',
  tax: '18',
};
