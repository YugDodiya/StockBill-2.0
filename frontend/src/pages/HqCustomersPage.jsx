import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DataTable from '../components/DataTable';
import { formatRupees } from '../utils/money';
import { getInvoiceDue, sumSales } from '../utils/billing';

// Main Admin consolidated Customers & Udhar view across ALL branches.
function HqCustomersPage({
  branches,
  customers,
  invoices,
  onSelectBranch,
}) {
  const navigate = useNavigate();
  const [branchFilter, setBranchFilter] = useState('All');
  const [udharOnly, setUdharOnly] = useState(false);
  const [query, setQuery] = useState('');

  const getBranchName = (bId) => {
    const found = branches.find((b) => b.id === bId);
    return found ? found.name : 'Unknown';
  };

  const liveInvoices = invoices.filter((inv) => inv.status === 'ACTIVE');

  const records = customers.map((c) => {
    const cBills = liveInvoices.filter(
      (inv) => inv.branchId === c.branchId && inv.cust === c.name
    );
    return {
      customer: c,
      branchName: getBranchName(c.branchId),
      bills: cBills.length,
      bought: sumSales(cBills),
      due: cBills.reduce((sum, inv) => sum + getInvoiceDue(inv), 0),
    };
  });

  const filtered = records
    .filter((r) => branchFilter === 'All' || r.customer.branchId === branchFilter)
    .filter((r) => !udharOnly || r.due > 0)
    .filter((r) =>
      (r.customer.name + r.customer.phone + r.branchName)
        .toLowerCase()
        .includes(query.toLowerCase())
    )
    .sort((a, b) => b.due - a.due || b.bought - a.bought);

  const totalCustomers = records.length;
  const withUdharCount = records.filter((r) => r.due > 0).length;
  const totalUdhar = records.reduce((sum, r) => sum + r.due, 0);
  const totalBought = records.reduce((sum, r) => sum + r.bought, 0);

  const rows = filtered.map((r, i) => ({
    key: `${r.customer.branchId}-${r.customer.name}-${i}`,
    cells: [
      { text: r.customer.name, bold: true },
      r.branchName,
      r.customer.phone,
      r.customer.city || '-',
      String(r.bills),
      formatRupees(r.bought),
      r.due > 0
        ? { text: formatRupees(r.due), color: 'var(--warn)', bold: true }
        : formatRupees(0),
    ],
    actions: [
      {
        label: 'Open ledger',
        onClick: () => {
          onSelectBranch(r.customer.branchId);
          navigate('/ledger');
        },
      },
    ],
  }));

  return (
    <div className="fade" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="head">
        <div>
          <h1>All Customers &amp; Udhar</h1>
          <p className="mute small">
            Combined customer directory and pending balances across all branches
          </p>
        </div>
      </div>

      <div className="kpis">
        <div className="card kpi">
          <span className="small mute">Total customers</span>
          <strong>{totalCustomers}</strong>
          <span className="small mute">Across {branches.length} shops</span>
        </div>

        <div className="card kpi">
          <span className="small mute">Customers with udhar</span>
          <strong style={{ color: withUdharCount > 0 ? 'var(--warn)' : 'var(--good)' }}>
            {withUdharCount}
          </strong>
          <span className="small mute">Pending payment</span>
        </div>

        <div className="card kpi">
          <span className="small mute">Total udhar due</span>
          <strong style={{ color: totalUdhar > 0 ? 'var(--warn)' : 'var(--good)' }}>
            {formatRupees(totalUdhar)}
          </strong>
          <span className="small mute">To collect overall</span>
        </div>

        <div className="card kpi">
          <span className="small mute">Total sales to customers</span>
          <strong>{formatRupees(totalBought)}</strong>
          <span className="small mute">Registered customer bills</span>
        </div>
      </div>

      <div className="filter-row">
        <input
          className="search-input"
          aria-label="Search customers across shops"
          placeholder="Search customer, phone, or branch..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button
          type="button"
          className={udharOnly ? 'chip on' : 'chip'}
          onClick={() => setUdharOnly((v) => !v)}
        >
          Udhar only
        </button>
        <button
          type="button"
          className={branchFilter === 'All' ? 'chip on' : 'chip'}
          onClick={() => setBranchFilter('All')}
        >
          All shops
        </button>
        {branches.map((b) => (
          <button
            key={b.id}
            type="button"
            className={branchFilter === b.id ? 'chip on' : 'chip'}
            onClick={() => setBranchFilter(b.id)}
          >
            {b.name}
          </button>
        ))}
      </div>

      <DataTable
        title={`Customers (${rows.length})`}
        headers={['Customer', 'Branch', 'Phone', 'City', 'Bills', 'Total bought', 'Udhar due']}
        rows={rows}
        emptyText="Customers added in any branch will show up here."
      />
    </div>
  );
}

export default HqCustomersPage;
