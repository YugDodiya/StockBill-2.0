import { calcInvoice, getNetItems } from './billing';

// Sum net sales value (in paise) grouped by category, payment method, or product name.
export function tallySales(invoices, products, groupBy) {
  const totals = {};

  invoices.forEach((inv) => {
    const grossSub = inv.items.reduce((sum, l) => sum + l.price * l.qty, 0);
    const factor = grossSub > 0 ? calcInvoice(inv.items, inv.disc).total / grossSub : 0;

    getNetItems(inv)
      .filter((l) => l.qty > 0)
      .forEach((line) => {
        const product = products.find((p) => p.id === line.id);
        const key =
          groupBy === 'cat'
            ? product
              ? product.cat
              : 'Other'
            : groupBy === 'method'
            ? inv.method
            : line.name;
        totals[key] = (totals[key] || 0) + line.qty * line.price * factor;
      });
  });

  return totals;
}

// Sum units sold grouped by product name.
export function tallyUnitsSold(invoices) {
  const totals = {};
  invoices.forEach((inv) => {
    getNetItems(inv)
      .filter((l) => l.qty > 0)
      .forEach((line) => {
        totals[line.name] = (totals[line.name] || 0) + line.qty;
      });
  });
  return totals;
}

// Sum units currently in stock grouped by category.
export function tallyStockByCat(products) {
  const totals = {};
  products
    .filter((p) => p.active)
    .forEach((p) => {
      totals[p.cat] = (totals[p.cat] || 0) + p.stock;
    });
  return totals;
}
