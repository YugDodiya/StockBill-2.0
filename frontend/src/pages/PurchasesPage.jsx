import { useState } from 'react';
import DataTable from '../components/DataTable';
import Drawer from '../components/Drawer';
import { formatRupees, rupeesToPaise } from '../utils/money';

// Purchases history and New purchase drawer (adds stock and updates product cost).
function PurchasesPage({ purchases, suppliers, products, shop, onAddPurchase }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [values, setValues] = useState({});
  const [error, setError] = useState('');

  const activeProducts = products.filter((p) => p.active);

  function openAdd() {
    if (suppliers.length === 0 || activeProducts.length === 0) {
      return;
    }
    setValues({
      supplier: suppliers[0].name,
      product: String(activeProducts[0].id),
      qty: '',
      cost: '',
    });
    setError('');
    setDrawerOpen(true);
  }

  function handleSave() {
    const qty = Number(values.qty);
    if (!Number.isInteger(qty) || qty < 1 || values.cost === '' || Number(values.cost) < 0) {
      return setError('Enter a valid quantity and cost.');
    }
    onAddPurchase({
      supplier: values.supplier,
      productId: Number(values.product),
      qty,
      costPaise: rupeesToPaise(values.cost),
    });
    setDrawerOpen(false);
  }

  const rows = purchases.map((p, i) => ({
    key: `${p.date}-${p.product}-${i}`,
    cells: [
      p.date,
      p.supplier,
      p.product,
      String(p.qty),
      formatRupees(p.cost),
      formatRupees(p.qty * p.cost),
    ],
  }));

  return (
    <div className="fade" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="head">
        <div>
          <h1>Purchases</h1>
          <p className="mute small">{shop.name}</p>
        </div>
        <button
          type="button"
          className="btn pri"
          disabled={suppliers.length === 0 || activeProducts.length === 0}
          onClick={openAdd}
        >
          + New purchase
        </button>
      </div>

      {(suppliers.length === 0 || activeProducts.length === 0) && (
        <div className="alert" role="status">
          Add at least one supplier and one active product before recording a purchase.
        </div>
      )}

      <DataTable
        title="Purchase history"
        headers={['Date', 'Supplier', 'Product', 'Qty', 'Unit cost', 'Total']}
        rows={rows}
      />

      <Drawer
        isOpen={drawerOpen}
        title="New purchase"
        fields={[
          {
            name: 'supplier',
            label: 'Supplier',
            options: suppliers.map((s) => ({ value: s.name, label: s.name })),
          },
          {
            name: 'product',
            label: 'Product',
            options: activeProducts.map((p) => ({
              value: String(p.id),
              label: p.name,
            })),
          },
          { name: 'qty', label: 'Quantity' },
          { name: 'cost', label: 'Unit cost (₹)' },
        ]}
        values={values}
        onChange={(name, val) => setValues({ ...values, [name]: val })}
        error={error}
        onSave={handleSave}
        onClose={() => setDrawerOpen(false)}
      />
    </div>
  );
}

export default PurchasesPage;
