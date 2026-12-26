import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DataTable from '../components/DataTable';
import { formatRupees } from '../utils/money';
import { getInvoiceDue } from '../utils/billing';

// Invoices list with status filter chips. Staff see only bills they created.
function InvoicesPage({ user, invoices, shop }) {
  const navigate = useNavigate();
  const isAdmin = user.role === 'Admin';
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');

  const visible = invoices
    .filter(
      (inv) =>
        isAdmin ||
        inv.byUserId === user.id ||
        (!inv.byUserId && inv.by.includes('Staff'))
    )
    .filter((inv) =>
      (inv.no + inv.cust + inv.date).toLowerCase().includes(query.toLowerCase())
    )
    .filter((inv) => {
      if (filter === 'All') return true;
      if (filter === 'Cancelled') return inv.status === 'CANCELLED';
      if (inv.status !== 'ACTIVE') return false;
      return filter === 'Due' ? getInvoiceDue(inv) > 0 : getInvoiceDue(inv) === 0;
    });

  const rows = visible.map((inv) => {
    const due = getInvoiceDue(inv);
    const statusCell =
      inv.status === 'CANCELLED'
        ? { text: 'Cancelled', color: 'var(--bad)', bold: true }
        : due > 0
        ? { text: `${formatRupees(due)} due`, color: 'var(--warn)', bold: true }
        : { text: 'Paid', color: 'var(--good)', bold: true };

    return {
      key: inv.no,
      cells: [
        { text: inv.no, bold: true, mono: true },
        inv.date,
        inv.cust,
        formatRupees(inv.total),
        statusCell,
      ],
      actions: [
        {
          label: 'View',
          onClick: () => navigate(`/invoices/${inv.no}`),
        },
      ],
    };
  });

  return (
    <div className="fade" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="head">
        <div>
          <h1>Invoices</h1>
          <p className="mute small">{shop.name}</p>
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
        {['All', 'Paid', 'Due', 'Cancelled'].map((opt) => (
          <button
            key={opt}
            type="button"
            className={filter === opt ? 'chip on' : 'chip'}
            onClick={() => setFilter(opt)}
          >
            {opt}
          </button>
        ))}
      </div>

      <DataTable
        title={isAdmin ? 'All invoices' : 'My invoices'}
        headers={['Invoice', 'Date', 'Customer', 'Amount', 'Status']}
        rows={rows}
        emptyTitle={query ? 'No matches' : 'Nothing here yet'}
        emptyText={
          query
            ? `Nothing matches "${query}". Try a shorter search.`
            : 'Saved bills appear here.'
        }
      />
    </div>
  );
}

export default InvoicesPage;
