// --- Real local date helpers (always uses the user's current device date) ---
function toIsoDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getToday() {
  return toIsoDate(new Date());
}

export function getDateOffset(daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return toIsoDate(d);
}

export function getMonthStart() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
}

export function getCurrentMonthInfo() {
  const now = new Date();
  const year = now.getFullYear();
  const monthIndex = now.getMonth();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  return {
    year,
    monthIndex,
    monthPrefix: `${year}-${String(monthIndex + 1).padStart(2, '0')}-`,
    monthName: now.toLocaleDateString('en-IN', { month: 'long' }),
    shortMonth: now.toLocaleDateString('en-IN', { month: 'short' }),
    daysInMonth,
    todayDay: now.getDate(),
  };
}

export function formatReadableDate(isoDate) {
  if (!isoDate) return '';
  const parts = String(isoDate).split('-').map(Number);
  if (parts.length !== 3) return isoDate;
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  return d.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

// Calculate GST-inclusive invoice totals in integer paise.
// Every item price already includes GST (MRP).
export function calcInvoice(items, discPercent = 0) {
  const disc = Math.min(100, Math.max(0, Number(discPercent) || 0));
  const sub = items.reduce((sum, line) => sum + line.price * line.qty, 0);
  const total = Math.round(sub - (sub * disc) / 100);
  const factor = sub > 0 ? total / sub : 0;

  // Back-calculate taxable value and GST from GST-inclusive prices.
  const taxable = Math.round(
    items.reduce(
      (sum, line) => sum + (line.price * line.qty * factor * 100) / (100 + line.rate),
      0
    )
  );
  const gst = total - taxable;
  const cgst = Math.round(gst / 2);
  const sgst = gst - cgst;
  const discount = sub - total;

  return { sub, total, taxable, cgst, sgst, discount };
}

// Balance still owed by customer (in paise).
export function getInvoiceDue(inv) {
  const returned = inv.returned || 0;
  return Math.max(0, inv.total - returned - inv.paid);
}

// Line items remaining after any sales returns.
export function getNetItems(inv) {
  return inv.items.map((line) => ({
    ...line,
    qty: line.qty - (line.ret || 0),
  }));
}

// Simple EAN-style barcode derived from product id.
export function getBarcode(id) {
  return '890' + String(id).padStart(10, '0');
}

// Strip non-digits and leading India country code "91" when 12 digits.
export function getDigits(value) {
  const digits = String(value || '').replace(/\D/g, '');
  return digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
}

// Build WhatsApp share link for an invoice when customer has a 10-digit mobile.
export function getShareHref(inv, shop, customers) {
  const cust = customers.find(
    (c) => c.name.toLowerCase() === String(inv.cust || '').trim().toLowerCase()
  );
  const phone = cust ? getDigits(cust.phone) : '';
  if (phone.length !== 10) return '';

  const rs = (paise) =>
    'Rs ' +
    (Number(paise) / 100).toLocaleString('en-IN', {
      maximumFractionDigits: 2,
    });

  const calc = calcInvoice(inv.items, inv.disc);
  const due = getInvoiceDue(inv);

  const lines = [
    shop.name,
    'Bill ' + inv.no + ' dated ' + inv.date,
    'Customer: ' + inv.cust,
    '',
    ...inv.items.map((l) => `${l.name} x ${l.qty} = ${rs(l.price * l.qty)}`),
    '',
    ...(inv.disc ? ['Discount: ' + inv.disc + '%'] : []),
    'Total (incl. GST): ' + rs(calc.total),
    'Paid: ' + rs(inv.paid),
    ...(due > 0 ? ['Balance: ' + rs(due)] : []),
    '',
    'Thank you.',
  ];

  return 'https://wa.me/91' + phone + '?text=' + encodeURIComponent(lines.join('\n'));
}

// Total net sales (in paise) across a list of active invoices.
export function sumSales(invoices) {
  return invoices.reduce((sum, inv) => sum + inv.total - (inv.returned || 0), 0);
}

// Estimated gross profit (in paise), excluding GST.
export function sumProfit(invoices) {
  return invoices.reduce((sum, inv) => {
    const net = getNetItems(inv);
    const taxable = calcInvoice(net, inv.disc).taxable;
    const cost = net.reduce((c, line) => c + line.cost * line.qty, 0);
    return sum + (taxable - cost);
  }, 0);
}
