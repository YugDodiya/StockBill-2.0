// Helpers for reading and validating product CSV import files.
export const CSV_HEAD = [
  'name',
  'sku',
  'category',
  'purchase_price',
  'selling_price',
  'stock',
  'min_stock',
  'gst',
  'hsn',
];

export const SAMPLE_CSV_TEXT =
  CSV_HEAD.join(',') +
  '\nNova Max 128GB,MOB-NVX,Mobiles,12800,16999,6,2,18,\n';

export const DEMO_CSV_TEXT = [
  CSV_HEAD.join(','),
  'Nova Max 128GB,MOB-NVX,Mobiles,12800,16999,6,2,18,',
  'Silicone Back Cover,ACC-BC2,Accessories,60,249,40,10,18,',
  'Braided Type-C Cable,CBL-TC2,Cables,110,299,35,10,18,',
  'GaN Charger 33W,CHG-33W,Chargers,480,899,18,5,18,',
  '"Earphone, Type-C",AUD-EP2,Audio,210,499,25,8,18,',
  'Smart Watch S1,WRB-SW1,Wearables,950,1899,10,3,18,',
  'Charger 20W,CHG-20W,Chargers,300,500,10,5,18,',
  'Selfie Stick,ACC-SS1,Accessories,90,,12,4,18,',
].join('\n');

// Parse CSV text into a 2D array of strings, supporting quoted values.
export function parseCsv(text) {
  const out = [];
  let row = [];
  let cur = '';
  let quoted = false;
  const clean = text.replace(/^\uFEFF/, '');

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (quoted) {
      if (ch === '"') {
        if (clean[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          quoted = false;
        }
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      quoted = true;
    } else if (ch === ',') {
      row.push(cur);
      cur = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && clean[i + 1] === '\n') i++;
      row.push(cur);
      out.push(row);
      row = [];
      cur = '';
    } else {
      cur += ch;
    }
  }

  if (cur || row.length) {
    row.push(cur);
    out.push(row);
  }

  return out.filter((r) => r.some((val) => val.trim()));
}

// Validate every row against required columns and existing product SKUs.
export function validateCsv(text, existingProducts, defaultTax) {
  const lines = parseCsv(text);
  const head = (lines[0] || []).map((h) => h.trim().toLowerCase());
  const required = [
    'name',
    'sku',
    'category',
    'purchase_price',
    'selling_price',
    'stock',
  ];
  const missing = required.filter((col) => !head.includes(col));

  if (missing.length) {
    return {
      rows: [],
      error:
        'These columns are missing: ' +
        missing.join(', ') +
        '. Download the sample file and use its first row.',
    };
  }

  if (lines.length < 2) {
    return { rows: [], error: 'The file has no product rows.' };
  }

  const seenSkus = new Set(existingProducts.map((p) => p.sku.toLowerCase()));

  const rows = lines.slice(1).map((cols, i) => {
    const get = (key) => (cols[head.indexOf(key)] || '').trim();
    const isAmount = (key) => get(key) !== '' && Number(get(key)) >= 0;
    const isWhole = (key) => isAmount(key) && Number.isInteger(Number(get(key)));

    const row = {
      line: i + 2,
      name: get('name'),
      sku: get('sku'),
      cat: get('category'),
      cost: get('purchase_price'),
      price: get('selling_price'),
      stock: get('stock'),
      min: get('min_stock') || '5',
      rate: get('gst') || String(defaultTax),
      hsn: get('hsn'),
      error: '',
    };

    if (!row.name) row.error = 'Name is empty';
    else if (!row.sku) row.error = 'SKU is empty';
    else if (seenSkus.has(row.sku.toLowerCase())) row.error = 'SKU already exists';
    else if (!row.cat) row.error = 'Category is empty';
    else if (!isAmount('purchase_price')) row.error = 'Purchase price is wrong';
    else if (!(Number(row.price) > 0)) row.error = 'Selling price is wrong';
    else if (!isWhole('stock')) row.error = 'Stock is wrong';
    else if (!(Number(row.min) >= 0)) row.error = 'Minimum stock is wrong';
    else if (!(Number(row.rate) >= 0)) row.error = 'GST is wrong';

    if (!row.error) seenSkus.add(row.sku.toLowerCase());
    return row;
  });

  return { rows, error: '' };
}
