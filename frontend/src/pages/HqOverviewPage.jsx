import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DataTable from '../components/DataTable';
import Drawer from '../components/Drawer';
import ConfirmModal from '../components/ConfirmModal';
import { DailyBarChart, DonutChart, HorizontalBarChart } from '../components/Charts';
import { formatRupees } from '../utils/money';
import {
  formatReadableDate,
  getInvoiceDue,
  getMonthStart,
  getToday,
  sumSales,
} from '../utils/billing';

// Main Admin HQ Overview: combines live metrics from ALL branches in one dashboard.
function HqOverviewPage({
  branches,
  users,
  products,
  invoices,
  customers,
  onSelectBranch,
  onCreateBranch,
  onDeleteBranch,
}) {
  const navigate = useNavigate();
  const [chartRange, setChartRange] = useState('Month');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [values, setValues] = useState({ name: '', address: '', loadStarter: 'yes' });
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const today = getToday();
  const monthStart = getMonthStart();
  const liveInvoices = invoices.filter((inv) => inv.status === 'ACTIVE');

  // Build live summary for every branch.
  const branchStats = branches.map((b) => {
    const bProducts = products.filter((p) => p.branchId === b.id && p.active);
    const bLow = bProducts.filter((p) => p.stock <= p.min);
    const bStockUnits = bProducts.reduce((sum, p) => sum + p.stock, 0);
    const bStockValue = bProducts.reduce((sum, p) => sum + p.stock * p.cost, 0);
    const bCustomers = customers.filter((c) => c.branchId === b.id);
    const bLive = liveInvoices.filter((inv) => inv.branchId === b.id);
    const bTodaySales = sumSales(bLive.filter((inv) => inv.date === today));
    const bMonthSales = sumSales(bLive.filter((inv) => inv.date >= monthStart));
    const bUdhar = bLive.reduce((sum, inv) => sum + getInvoiceDue(inv), 0);
    const bStaff = users.filter((u) => u.branchId === b.id && u.role !== 'MainAdmin');

    return {
      branch: b,
      stockUnits: bStockUnits,
      stockValue: bStockValue,
      lowCount: bLow.length,
      customerCount: bCustomers.length,
      todaySales: bTodaySales,
      monthSales: bMonthSales,
      udhar: bUdhar,
      staffCount: bStaff.length,
    };
  });

  // Grand totals across all shops.
  const totalStockUnits = branchStats.reduce((sum, s) => sum + s.stockUnits, 0);
  const totalStockValue = branchStats.reduce((sum, s) => sum + s.stockValue, 0);
  const totalLow = branchStats.reduce((sum, s) => sum + s.lowCount, 0);
  const totalCustomers = branchStats.reduce((sum, s) => sum + s.customerCount, 0);
  const totalTodaySales = branchStats.reduce((sum, s) => sum + s.todaySales, 0);
  const totalMonthSales = branchStats.reduce((sum, s) => sum + s.monthSales, 0);
  const totalUdhar = branchStats.reduce((sum, s) => sum + s.udhar, 0);

  // Find which shop gets the most customers & highest sales today.
  const topCustomerShop = [...branchStats].sort(
    (a, b) => b.customerCount - a.customerCount
  )[0];
  const topSalesShop = [...branchStats].sort(
    (a, b) => b.monthSales - a.monthSales
  )[0];

  // Chart data maps.
  const salesByShop = {};
  const customersByShop = {};
  const udharByShop = {};
  const stockByShop = {};
  branchStats.forEach((s) => {
    salesByShop[s.branch.name] = s.monthSales;
    customersByShop[s.branch.name] = s.customerCount;
    udharByShop[s.branch.name] = s.udhar;
    stockByShop[s.branch.name] = s.stockUnits;
  });

  function handleSaveBranch() {
    if (!values.name.trim()) {
      setError('Branch / shop name is required.');
      return;
    }
    onCreateBranch({
      shopName: values.name.trim(),
      address: values.address.trim(),
      loadSampleProducts: values.loadStarter === 'yes',
    });
    setDrawerOpen(false);
  }

  const tableRows = branchStats.map((s) => ({
    key: s.branch.id,
    cells: [
      { text: s.branch.name, bold: true },
      String(s.stockUnits),
      formatRupees(s.stockValue),
      s.lowCount > 0
        ? { text: String(s.lowCount), color: 'var(--bad)', bold: true }
        : '0',
      String(s.customerCount),
      formatRupees(s.todaySales),
      formatRupees(s.monthSales),
      s.udhar > 0
        ? { text: formatRupees(s.udhar), color: 'var(--warn)', bold: true }
        : formatRupees(0),
      String(s.staffCount),
    ],
    actions: [
      {
        label: 'Details',
        onClick: () => {
          onSelectBranch(s.branch.id);
          navigate('/hq/branches');
        },
      },
      {
        label: 'Open layout',
        onClick: () => {
          onSelectBranch(s.branch.id);
          navigate('/dashboard');
        },
      },
      {
        label: 'Delete',
        danger: true,
        onClick: () => setDeleteTarget(s.branch),
      },
    ],
  }));

  return (
    <div className="fade" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="head">
        <div>
          <h1>All Shops Overview (Main Admin)</h1>
          <p className="mute small">
            {formatReadableDate(today)} · Monitoring {branches.length} shop
            {branches.length === 1 ? '' : 's'} live
          </p>
        </div>

        <div className="actions-row">
          <button
            type="button"
            className="btn pri"
            onClick={() => {
              setValues({ name: '', address: '', loadStarter: 'yes' });
              setError('');
              setDrawerOpen(true);
            }}
          >
            + Create branch
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => navigate('/hq/staff-activity')}
          >
            Staff work report
          </button>
        </div>
      </div>

      {/* Global KPIs */}
      <div className="kpis">
        <button
          type="button"
          className="card kpi"
          onClick={() => navigate('/hq/branches')}
        >
          <span className="small mute">Today&apos;s total sales</span>
          <strong>{formatRupees(totalTodaySales)}</strong>
          <span className="small mute">
            Month: {formatRupees(totalMonthSales)}
          </span>
        </button>

        <button
          type="button"
          className="card kpi"
          onClick={() => navigate('/hq/branches')}
        >
          <span className="small mute">Total stock units</span>
          <strong>{totalStockUnits}</strong>
          <span className="small mute">
            Value: {formatRupees(totalStockValue)}
          </span>
        </button>

        <button
          type="button"
          className="card kpi"
          onClick={() => navigate('/hq/branches')}
        >
          <span className="small mute">Total low stock</span>
          <strong style={{ color: totalLow > 0 ? 'var(--bad)' : 'var(--good)' }}>
            {totalLow}
          </strong>
          <span className="small mute">Across {branches.length} shops</span>
        </button>

        <button
          type="button"
          className="card kpi"
          onClick={() => navigate('/hq/customers')}
        >
          <span className="small mute">Total customers</span>
          <strong>{totalCustomers}</strong>
          <span className="small mute">
            {topCustomerShop && topCustomerShop.customerCount > 0
              ? `Most: ${topCustomerShop.branch.name}`
              : 'All registered shops'}
          </span>
        </button>

        <button
          type="button"
          className="card kpi"
          onClick={() => navigate('/hq/customers')}
        >
          <span className="small mute">Total udhar due</span>
          <strong style={{ color: totalUdhar > 0 ? 'var(--warn)' : 'var(--good)' }}>
            {formatRupees(totalUdhar)}
          </strong>
          <span className="small mute">Pending across all shops</span>
        </button>
      </div>

      {/* Top shop highlights */}
      {branches.length > 0 && (
        <div className="cols">
          <section className="card pad">
            <div className="small mute">Most customers shop</div>
            <h2 style={{ marginTop: 4 }}>
              {topCustomerShop && topCustomerShop.customerCount > 0
                ? topCustomerShop.branch.name
                : 'No customers yet'}
            </h2>
            <p className="small mute" style={{ marginTop: 4 }}>
              {topCustomerShop && topCustomerShop.customerCount > 0
                ? `${topCustomerShop.customerCount} customers registered`
                : 'Customers added in any shop will rank automatically.'}
            </p>
          </section>

          <section className="card pad">
            <div className="small mute">Highest sales this month</div>
            <h2 style={{ marginTop: 4 }}>
              {topSalesShop && topSalesShop.monthSales > 0
                ? topSalesShop.branch.name
                : 'No sales yet'}
            </h2>
            <p className="small mute" style={{ marginTop: 4 }}>
              {topSalesShop && topSalesShop.monthSales > 0
                ? `${formatRupees(topSalesShop.monthSales)} in sales`
                : 'Bills made in any shop will update this ranking.'}
            </p>
          </section>
        </div>
      )}

      {/* Charts across ALL branches */}
      {branches.length > 0 && (
        <div className="charts">
          <DailyBarChart
            title="Combined daily sales (All shops)"
            invoices={liveInvoices}
            range={chartRange}
            onRangeChange={setChartRange}
            showToggle
          />

          <HorizontalBarChart
            title="Customers by shop"
            note="Which shop gets the most customers"
            totals={customersByShop}
            formatValue={(v) => `${v} customers`}
          />

          <HorizontalBarChart
            title="Udhar (balance due) by shop"
            note="Pending credit to collect"
            totals={udharByShop}
            formatValue={(v) => formatRupees(v)}
          />

          <DonutChart
            title="Sales share by shop"
            note="This month's sales share"
            totals={salesByShop}
          />

          <HorizontalBarChart
            title="Stock units by shop"
            note="Active products stock now"
            totals={stockByShop}
            formatValue={(v) => `${v} units`}
          />
        </div>
      )}

      {/* Full branch comparison table */}
      <DataTable
        title={`All branches summary (${branches.length})`}
        headers={[
          'Branch',
          'Stock',
          'Stock value',
          'Low stock',
          'Customers',
          'Today sales',
          'Month sales',
          'Udhar due',
          'Staff',
        ]}
        rows={tableRows}
        emptyTitle="No branches created yet"
        emptyText="Click '+ Create branch' above, or register a shop branch from the Register page."
      />

      <Drawer
        isOpen={drawerOpen}
        title="Create new shop branch"
        subtitle="Creates a fresh isolated branch that appears in Main Admin HQ immediately."
        fields={[
          { name: 'name', label: 'Shop / branch name', placeholder: 'e.g. Surat Ring Road' },
          { name: 'address', label: 'Address (optional)', placeholder: 'Street, city, state' },
          {
            name: 'loadStarter',
            label: 'Starter products',
            full: true,
            options: [
              { value: 'yes', label: 'Load 24 starter mobile & accessories products' },
              { value: 'no', label: 'Start with an empty product list' },
            ],
          },
        ]}
        values={values}
        onChange={(name, val) => setValues({ ...values, [name]: val })}
        error={error}
        onSave={handleSaveBranch}
        onClose={() => setDrawerOpen(false)}
      />

      <ConfirmModal
        isOpen={!!deleteTarget}
        title={deleteTarget ? `Delete branch "${deleteTarget.name}"?` : ''}
        message={
          deleteTarget
            ? `This will permanently remove "${deleteTarget.name}" along with all its products, invoices, customers, staff accounts, purchases, returns, and expenses. This cannot be undone.`
            : ''
        }
        confirmLabel="Delete branch"
        cancelLabel="Cancel"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          onDeleteBranch(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}

export default HqOverviewPage;
