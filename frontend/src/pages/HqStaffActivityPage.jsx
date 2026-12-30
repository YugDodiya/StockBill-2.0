import { useState } from 'react';
import DataTable from '../components/DataTable';
import { HorizontalBarChart } from '../components/Charts';
import { getRoleLabel } from '../data/navItems';
import { formatRupees } from '../utils/money';
import { getInvoiceDue, getToday, sumSales } from '../utils/billing';

// Main Admin Staff Work Report: tracks which staff/admin created which bills, sales,
// stock adjustments, purchases, and returns across ALL branches.
function HqStaffActivityPage({
  branches,
  users,
  invoices,
  history,
  returns,
}) {
  const [branchFilter, setBranchFilter] = useState('All');
  const [actionFilter, setActionFilter] = useState('All');
  const [query, setQuery] = useState('');

  const today = getToday();
  const getBranchName = (bId) => {
    const found = branches.find((b) => b.id === bId);
    return found ? found.name : 'Unknown';
  };

  // All branch-level Admins & Staff (exclude MainAdmin from shop staff ranking).
  const staffList = users
    .filter((u) => u.role !== 'MainAdmin')
    .filter((u) => branchFilter === 'All' || u.branchId === branchFilter)
    .filter((u) =>
      (u.name + u.email + getBranchName(u.branchId))
        .toLowerCase()
        .includes(query.toLowerCase())
    );

  const staffStats = staffList.map((u) => {
    const userInvoices = invoices.filter(
      (inv) =>
        inv.branchId === u.branchId &&
        inv.status === 'ACTIVE' &&
        (inv.byUserId === u.id || inv.by === u.name || inv.by === `${u.name} (Staff)`)
    );
    const todayBills = userInvoices.filter((inv) => inv.date === today).length;
    const totalSales = sumSales(userInvoices);
    const udharBills = userInvoices.filter((inv) => getInvoiceDue(inv) > 0).length;

    const userHistory = history.filter(
      (h) =>
        h.branchId === u.branchId &&
        (h.byUserId === u.id || h.by === u.name || h.by === `${u.name} (Staff)`)
    );
    const stockActions = userHistory.filter(
      (h) => h.type === 'PURCHASE' || h.type === 'ADJUSTMENT'
    ).length;
    const returnsCount = userHistory.filter((h) => h.type === 'RETURN').length;

    return {
      user: u,
      branchName: getBranchName(u.branchId),
      billsCount: userInvoices.length,
      todayBills,
      totalSales,
      udharBills,
      stockActions,
      returnsCount,
    };
  });

  // Charts
  const salesByStaff = {};
  const billsByStaff = {};
  staffStats.forEach((s) => {
    const key = `${s.user.name} (${s.branchName})`;
    salesByStaff[key] = s.totalSales;
    billsByStaff[key] = s.billsCount;
  });

  const staffRows = staffStats
    .sort((a, b) => b.totalSales - a.totalSales)
    .map((s) => ({
      key: s.user.id,
      cells: [
        { text: s.user.name, bold: true },
        s.branchName,
        getRoleLabel(s.user.role),
        String(s.billsCount),
        String(s.todayBills),
        formatRupees(s.totalSales),
        String(s.udharBills),
        String(s.stockActions),
        String(s.returnsCount),
        s.user.active
          ? { text: 'Active', color: 'var(--good)' }
          : { text: 'Inactive', color: 'var(--bad)' },
      ],
    }));

  // Combined recent activity log across all shops.
  const activityRows = history
    .filter((h) => branchFilter === 'All' || h.branchId === branchFilter)
    .filter((h) => actionFilter === 'All' || h.type === actionFilter)
    .filter((h) =>
      (h.product + h.by + h.note + getBranchName(h.branchId))
        .toLowerCase()
        .includes(query.toLowerCase())
    )
    .map((h, i) => ({
      key: `${h.date}-${h.product}-${i}`,
      cells: [
        h.date,
        getBranchName(h.branchId),
        { text: h.by, bold: true },
        h.type,
        h.product,
        {
          text: (h.change > 0 ? '+' : '') + h.change,
          color: h.change > 0 ? 'var(--good)' : 'var(--bad)',
          bold: true,
        },
        h.note,
      ],
    }));

  return (
    <div className="fade" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="head">
        <div>
          <h1>Staff Work Report</h1>
          <p className="mute small">
            See every Manager &amp; Staff member&apos;s bills, sales, stock actions, and returns across all shops
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="filter-row">
        <input
          className="search-input"
          aria-label="Search staff or activity"
          placeholder="Search staff, branch, product..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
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

      {/* Summary KPIs */}
      <div className="kpis">
        <div className="card kpi">
          <span className="small mute">Total staff &amp; managers</span>
          <strong>{staffList.length}</strong>
          <span className="small mute">
            Active: {staffList.filter((u) => u.active).length}
          </span>
        </div>

        <div className="card kpi">
          <span className="small mute">Bills made today</span>
          <strong>
            {staffStats.reduce((sum, s) => sum + s.todayBills, 0)}
          </strong>
          <span className="small mute">Across selected shops</span>
        </div>

        <div className="card kpi">
          <span className="small mute">Total returns logged</span>
          <strong>
            {
              returns.filter(
                (r) => branchFilter === 'All' || r.branchId === branchFilter
              ).length
            }
          </strong>
          <span className="small mute">Sales returns</span>
        </div>

        <div className="card kpi">
          <span className="small mute">Total stock actions</span>
          <strong>
            {staffStats.reduce((sum, s) => sum + s.stockActions, 0)}
          </strong>
          <span className="small mute">Purchases &amp; adjustments</span>
        </div>
      </div>

      {/* Charts */}
      <div className="charts">
        <HorizontalBarChart
          title="Sales value by staff"
          note="Total active bills created"
          totals={salesByStaff}
          formatValue={(v) => formatRupees(v)}
        />
        <HorizontalBarChart
          title="Bills created by staff"
          note="Number of invoices"
          totals={billsByStaff}
          formatValue={(v) => `${v} bills`}
        />
      </div>

      <DataTable
        title={`Staff performance (${staffRows.length})`}
        headers={[
          'Name',
          'Branch',
          'Role',
          'Bills',
          'Today',
          'Sales',
          'Udhar bills',
          'Stock work',
          'Returns',
          'Status',
        ]}
        rows={staffRows}
        emptyText="No staff or branch managers found."
      />

      {/* Activity filter chips */}
      <div className="filter-row chips-only">
        {['All', 'SALE', 'PURCHASE', 'ADJUSTMENT', 'RETURN', 'CANCEL'].map((t) => (
          <button
            key={t}
            type="button"
            className={actionFilter === t ? 'chip on' : 'chip'}
            onClick={() => setActionFilter(t)}
          >
            {t}
          </button>
        ))}
      </div>

      <DataTable
        title={`All branches activity log (${activityRows.length})`}
        headers={['Date', 'Branch', 'Done by', 'Action', 'Product', 'Qty change', 'Note']}
        rows={activityRows}
        emptyText="Work done by staff and managers will appear here live."
      />
    </div>
  );
}

export default HqStaffActivityPage;
