import { useState } from 'react';
import DataTable from '../components/DataTable';
import Drawer from '../components/Drawer';
import { formatRupees, rupeesToPaise } from '../utils/money';

// Purchases history and New purchase form.
// Manager / Main Admin types the product name directly in a textbox (no product dropdown).
function PurchasesPage({ purchases, suppliers, shop, onAddPurchase }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [values, setValues] = useState({});
  const [error, setError] = useState('');

  function openAdd() {
    if (suppliers.length === 0) {
      return;
    }
    setValues({
      supplier: suppliers[0].name,
      productName: '',
      qty: '',
      cost: '',
    });
    setError('');
    setDrawerOpen(true);
  }

  function handleSave() {
    const cleanName = (values.productName || '').trim();
    if (!cleanName) {
      return setError('Product name is required.');
    }
    const qty = Number(values.qty);
    if (!Number.isInteger(qty) || qty < 1 || values.cost === '' || Number(values.cost) < 0) {
      return setError('Enter a valid quantity and cost.');
    }
    onAddPurchase({
      supplier: values.supplier,
      productName: cleanName,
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
          disabled={suppliers.length === 0}
          onClick={openAdd}
        >
          + New purchase
        </button>
      </div>

      {suppliers.length === 0 && (
        <div className="alert" role="status">
          Add at least one supplier before recording a purchase.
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
        subtitle="Enter the product name, quantity, and unit cost. Existing products update stock automatically."
        fields={[
          {
            name: 'supplier',
            label: 'Supplier',
            options: suppliers.map((s) => ({ value: s.name, label: s.name })),
          },
          {
            name: 'productName',
            label: 'Product name',
            placeholder: 'Type product name (e.g. Tempered Glass)',
          },
          { name: 'qty', label: 'Quantity' },
          { name: 'cost', label: 'Unit cost (₹)' },
        ]}
        values={values}
        onChange={(name, val) => {
          setError('');
          setValues({ ...values, [name]: val });
        }}
        error={error}
        onSave={handleSave}
        onClose={() => setDrawerOpen(false)}
      />
    </div>
  );
}

export default PurchasesPage;
