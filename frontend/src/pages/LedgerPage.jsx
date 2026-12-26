import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DataTable from '../components/DataTable';
import Drawer from '../components/Drawer';
import { formatRupees, paiseToInput, rupeesToPaise } from '../utils/money';
import { getInvoiceDue } from '../utils/billing';

// Customer ledger showing outstanding balances and Receive payment flow.
function LedgerPage({ customers, invoices, payments, shop, onReceivePayment }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [targetCustomer, setTargetCustomer] = useState(null);
  const [values, setValues] = useState({ amount: '', method: 'Cash' });
  const [error, setError] = useState('');

  const liveInvoices = invoices.filter((inv) => inv.status === 'ACTIVE');

  const owing = customers
    .map((c) => {
      const bills = liveInvoices.filter(
        (inv) => inv.cust === c.name && getInvoiceDue(inv) > 0
      );
      return {
        customer: c,
        bills: bills.length,
        due: bills.reduce((sum, inv) => sum + getInvoiceDue(inv), 0),
      };
    })
    .filter((entry) => entry.due > 0);

  const totalToCollect = owing.reduce((sum, x) => sum + x.due, 0);
  const totalCollected = payments.reduce((sum, p) => sum + p.amount, 0);

  function openPayment(entry) {
    setTargetCustomer(entry);
    setValues({ amount: paiseToInput(entry.due), method: 'Cash' });
    setError('');
    setDrawerOpen(true);
  }

  function handleSave() {
    const amountPaise = rupeesToPaise(values.amount);
    if (amountPaise <= 0 || amountPaise > targetCustomer.due) {
      return setError(
        `Amount must be more than 0 and not more than ${formatRupees(
          targetCustomer.due
        )}.`
      );
    }
    onReceivePayment(targetCustomer.customer.name, amountPaise, values.method);
    setDrawerOpen(false);
  }

  const customerRows = owing
    .filter((x) =>
      (x.customer.name + x.customer.phone)
        .toLowerCase()
        .includes(query.toLowerCase())
    )
    .map((x) => ({
      key: x.customer.name,
      cells: [
        { text: x.customer.name, bold: true },
        x.customer.phone,
        String(x.bills),
        { text: formatRupees(x.due), color: 'var(--warn)', bold: true },
      ],
      actions: [
        { label: 'Receive payment', onClick: () => openPayment(x) },
      ],
    }));

  const dueBillRows = liveInvoices
    .filter(
      (inv) =>
        getInvoiceDue(inv) > 0 &&
        (inv.no + inv.cust).toLowerCase().includes(query.toLowerCase())
    )
    .map((inv) => ({
      key: inv.no,
      cells: [
        { text: inv.no, bold: true, mono: true },
        inv.date,
        inv.cust,
        formatRupees(inv.total),
        {
          text: `${formatRupees(getInvoiceDue(inv))} due`,
          color: 'var(--warn)',
          bold: true,
        },
      ],
      actions: [
        {
          label: 'View',
          onClick: () => navigate(`/invoices/${inv.no}`),
        },
      ],
    }));

  const paymentRows = payments.map((p, i) => ({
    key: `${p.date}-${p.cust}-${i}`,
    cells: [p.date, p.cust, formatRupees(p.amount), p.method],
  }));

  return (
    <div className="fade" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="head">
        <div>
          <h1>Customer ledger</h1>
          <p className="mute small">{shop.name}, sample data</p>
        </div>
      </div>

      <div className="kpis">
        <div className="card kpi">
          <span className="small mute">Total to collect</span>
          <strong style={{ color: 'var(--warn)' }}>
            {formatRupees(totalToCollect)}
          </strong>
          <span className="small mute">{owing.length} customers</span>
        </div>

        <div className="card kpi">
          <span className="small mute">Collected</span>
          <strong>{formatRupees(totalCollected)}</strong>
          <span className="small mute">Payments received here</span>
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
          title="Customers with balance"
          headers={['Customer', 'Phone', 'Bills due', 'Balance']}
          rows={customerRows}
          emptyText="Nothing to show. Payments and dues appear here."
        />

        <DataTable
          title="Bills with balance"
          headers={['Invoice', 'Date', 'Customer', 'Amount', 'Status']}
          rows={dueBillRows}
          emptyText="Nothing to show. Payments and dues appear here."
        />

        <DataTable
          title="Payments received"
          headers={['Date', 'Customer', 'Amount', 'Method']}
          rows={paymentRows}
          emptyText="Nothing to show. Payments and dues appear here."
        />
      </div>

      <Drawer
        isOpen={drawerOpen}
        title={
          targetCustomer
            ? `Receive payment: ${targetCustomer.customer.name}`
            : 'Receive payment'
        }
        fields={[
          { name: 'amount', label: 'Amount (₹)' },
          {
            name: 'method',
            label: 'Method',
            options: ['Cash', 'UPI', 'Card'].map((m) => ({
              value: m,
              label: m,
            })),
          },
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

export default LedgerPage;
