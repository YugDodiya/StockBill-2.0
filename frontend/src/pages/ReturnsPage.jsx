import { useState } from 'react';
import DataTable from '../components/DataTable';
import Drawer from '../components/Drawer';
import { formatRupees } from '../utils/money';

// Sales return page: search bill/customer, return items, restore stock, track refund.
function ReturnsPage({ invoices, returns, onReturnItem }) {
  const [query, setQuery] = useState('');

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [target, setTarget] = useState(null);
  const [values, setValues] = useState({ qty: '1', reason: '' });
  const [error, setError] = useState('');

  const liveInvoices = invoices.filter((inv) => inv.status === 'ACTIVE');

  const soldRows = [];
  liveInvoices.forEach((inv) => {
    inv.items.forEach((line, index) => {
      const left = line.qty - (line.ret || 0);
      if (
        left > 0 &&
        (inv.no + inv.cust + line.name).toLowerCase().includes(query.toLowerCase())
      ) {
        soldRows.push({
          key: `${inv.no}-${index}`,
          cells: [
            { text: inv.no, bold: true, mono: true },
            inv.date,
            inv.cust,
            line.name,
            String(left),
          ],
          actions: [
            {
              label: 'Return',
              onClick: () => {
                setTarget({ invNo: inv.no, index, name: line.name, maxQty: left });
                setValues({ qty: '1', reason: '' });
                setError('');
                setDrawerOpen(true);
              },
            },
          ],
        });
      }
    });
  });

  function handleSave() {
    const qty = Number(values.qty);
    if (!Number.isInteger(qty) || qty < 1 || qty > target.maxQty) {
      return setError(`Return quantity must be 1 to ${target.maxQty}.`);
    }
    if (!values.reason.trim()) {
      return setError('Reason is required.');
    }
    onReturnItem(target.invNo, target.index, qty, values.reason.trim());
    setDrawerOpen(false);
  }

  const returnRows = returns.map((r, i) => ({
    key: `${r.date}-${r.no}-${i}`,
    cells: [
      r.date,
      { text: r.no, mono: true },
      r.product,
      String(r.qty),
      formatRupees(r.amount),
      formatRupees(r.refund),
      r.reason,
    ],
  }));

  return (
    <div className="fade" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="head">
        <div>
          <h1>Sales return</h1>
          <p className="mute small">
            Search the bill number or customer, then press Return on the item
          </p>
        </div>
      </div>

      <div className="filter-row">
        <input
          className="search-input"
          aria-label="Search this list"
          placeholder="Search this list"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="charts-off">
        <DataTable
          title="Return history"
          headers={['Date', 'Invoice', 'Product', 'Qty', 'Value', 'Refunded', 'Reason']}
          rows={returnRows}
          emptyText="Returns you save will show here."
        />

        <DataTable
          title="Sold items (latest 12 matches)"
          headers={['Invoice', 'Date', 'Customer', 'Product', 'Qty']}
          rows={soldRows.slice(0, 12)}
        />
      </div>

      <Drawer
        isOpen={drawerOpen}
        title={
          target ? `Sales return: ${target.invNo}, ${target.name}` : 'Sales return'
        }
        fields={[
          { name: 'qty', label: 'Quantity to return' },
          { name: 'reason', label: 'Reason' },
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

export default ReturnsPage;
