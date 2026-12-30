import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DataTable from '../components/DataTable';
import { formatRupees } from '../utils/money';
import { getInvoiceDue } from '../utils/billing';

// Invoices list with status filter chips.
// Main Admin sees ALL branches' invoices with Branch name and Created by columns.
// Manager sees their branch's invoices. Staff sees only bills they created.
function InvoicesPage({ user, invoices, shop, branches = [], onSelectBranch }) {
  const navigate = useNavigate();
  const isMainAdmin = user.role === 'MainAdmin';
  const isManager = user.role !== 'Staff';
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const [branchFilter, setBranchFilter] = useState('All');

  const getBranchName = (bId) => {
    const found = branches.find((b) => b.id === bId);
    return found ? found.name : shop ? shop.name : 'Unknown';
  };

  const visible = invoices
    .filter(
      (inv) =>
        isManager ||
        inv.byUserId === user.id ||
        (!inv.byUserId && inv.by.includes('Staff'))
    )
    .filter(
      (inv) => !isMainAdmin || branchFilter === 'All' || inv.branchId === branchFilter
    )
    .filter((inv) => {
      const bName = isMainAdmin ? getBranchName(inv.branchId) : '';
      return (inv.no + inv.cust + inv.date + (inv.by || '') + bName)
        .toLowerCase()
        .includes(query.toLowerCase());
    })
    .filter((inv) => {
      if (filter === 'All') return true;
      if (filter === 'Cancelled') return inv.status === 'CANCELLED';
      if (inv.status !== 'ACTIVE') return false;
      return filter === 'Due' ? getInvoiceDue(inv) > 0 : getInvoiceDue(inv) === 0;
    });

  const headers = isMainAdmin
    ? ['Invoice', 'Branch', 'Created by', 'Date', 'Customer', 'Amount', 'Status']
    : ['Invoice', 'Date', 'Customer', 'Amount', 'Status'];

  const rows = visible.map((inv) => {
    const due = getInvoiceDue(inv);
    const statusCell =
      inv.status === 'CANCELLED'
        ? { text: 'Cancelled', color: 'var(--bad)', bold: true }
        : due > 0
        ? { text: `${formatRupees(due)} due`, color: 'var(--warn)', bold: true }
        : { text: 'Paid', color: 'var(--good)', bold: true };

    const cells = isMainAdmin
      ? [
          { text: inv.no, bold: true, mono: true },
          { text: getBranchName(inv.branchId), bold: true },
          inv.by || '-',
          inv.date,
          inv.cust,
          formatRupees(inv.total),
          statusCell,
        ]
      : [
          { text: inv.no, bold: true, mono: true },
          inv.date,
          inv.cust,
          formatRupees(inv.total),
          statusCell,
        ];

    return {
      key: `${inv.branchId || ''}-${inv.no}`,
      cells,
      actions: [
        {
          label: 'View',
          onClick: () => {
            if (isMainAdmin && onSelectBranch && inv.branchId) {
              onSelectBranch(inv.branchId);
            }
            navigate(`/invoices/${inv.no}`);
          },
        },
      ],
    };
  });

  return (
    <div className="fade" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="head">
        <div>
          <h1>Invoices</h1>
          <p className="mute small">
            {isMainAdmin ? `All branches (${branches.length})` : shop.name}
          </p>
        </div>
      </div>

      <div className="filter-row">
        <input
          className="search-input"
          aria-label="Search this list"
          placeholder={
            isMainAdmin
              ? 'Search bill, branch, staff, customer...'
              : 'Search this list'
          }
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

      {isMainAdmin && branches.length > 0 && (
        <div className="filter-row chips-only">
          <button
            type="button"
            className={branchFilter === 'All' ? 'chip on' : 'chip'}
            onClick={() => setBranchFilter('All')}
          >
            All branches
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
      )}

      <DataTable
        title={
          isMainAdmin
            ? `All branches invoices (${rows.length})`
            : isManager
            ? 'All invoices'
            : 'My invoices'
        }
        headers={headers}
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
