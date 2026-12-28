import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DataTable from '../components/DataTable';
import { DailyBarChart, DonutChart, HorizontalBarChart } from '../components/Charts';
import { formatRupees } from '../utils/money';
import {
  formatReadableDate,
  getCurrentMonthInfo,
  getDateOffset,
  getInvoiceDue,
  getMonthStart,
  getToday,
  sumSales,
} from '../utils/billing';
import { tallySales, tallyUnitsSold } from '../utils/tallies';

// Admin overview dashboard matching design-reference.html.
function DashboardPage({ products, invoices, customers, shop }) {
  const navigate = useNavigate();
  const [chartRange, setChartRange] = useState('Month');
  const [topMode, setTopMode] = useState('Value');

  const activeProducts = products.filter((p) => p.active);
  const lowStock = activeProducts.filter((p) => p.stock <= p.min);
  const liveInvoices = invoices.filter((inv) => inv.status === 'ACTIVE');

  const todayStr = getToday();
  const yesterdayStr = getDateOffset(1);
  const monthStart = getMonthStart();
  const { monthName, todayDay } = getCurrentMonthInfo();

  const todayBills = liveInvoices.filter((inv) => inv.date === todayStr);
  const todaySales = sumSales(todayBills);
  const yesterdaySales = sumSales(
    liveInvoices.filter((inv) => inv.date === yesterdayStr)
  );
  const monthBills = liveInvoices.filter((inv) => inv.date >= monthStart);
  const monthSales = sumSales(monthBills);
  const unpaidBills = liveInvoices.filter((inv) => getInvoiceDue(inv) > 0);
  const toCollect = unpaidBills.reduce((sum, inv) => sum + getInvoiceDue(inv), 0);

  const compareNote = yesterdaySales
    ? `${Math.round((Math.abs(todaySales - yesterdaySales) / yesterdaySales) * 100)}% ${
        todaySales >= yesterdaySales ? 'above' : 'below'
      } yesterday`
    : 'no sales yesterday';

  const recentRows = invoices.slice(0, 5).map((inv) => {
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
        inv.cust,
        formatRupees(inv.total),
        statusCell,
      ],
      actions: [
        {
          label: 'View',
          onClick: () => navigate(`/invoices/${encodeURIComponent(inv.no)}`),
        },
      ],
    };
  });

  const lowRows = lowStock.map((p) => ({
    key: p.id,
    cells: [
      p.name,
      { text: String(p.stock), color: 'var(--bad)', bold: true },
      String(p.min),
    ],
  }));

  const topTotals =
    topMode === 'Value'
      ? tallySales(liveInvoices, products, 'name')
      : tallyUnitsSold(liveInvoices);

  return (
    <div className="fade" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="head">
        <div>
          <h1>Dashboard</h1>
          <p className="mute small">
            {formatReadableDate(todayStr)} · {shop ? `${shop.name} · ` : ''}
            {activeProducts.length} products, {customers.length} customers,{' '}
            {liveInvoices.length} active bills.
          </p>
        </div>

        <div className="actions-row">
          <button
            type="button"
            className="btn pri"
            onClick={() => navigate('/billing')}
          >
            New bill
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => navigate('/purchases')}
          >
            Add purchase
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => navigate('/expenses')}
          >
            Add expense
          </button>
        </div>
      </div>

      <div className="kpis">
        <button
          type="button"
          className="card kpi"
          onClick={() => navigate('/invoices')}
        >
          <span className="small mute">Today&apos;s sales</span>
          <strong>{formatRupees(Math.round(todaySales))}</strong>
          <span className="small mute">
            {todayBills.length} bills, {compareNote}
          </span>
        </button>

        <button
          type="button"
          className="card kpi"
          onClick={() => navigate('/reports')}
        >
          <span className="small mute">This month</span>
          <strong>{formatRupees(Math.round(monthSales))}</strong>
          <span className="small mute">1 to {todayDay} {monthName}</span>
        </button>

        <button
          type="button"
          className="card kpi"
          onClick={() => navigate('/ledger')}
        >
          <span className="small mute">To collect</span>
          <strong style={{ color: 'var(--warn)' }}>
            {formatRupees(toCollect)}
          </strong>
          <span className="small mute">{unpaidBills.length} bills unpaid</span>
        </button>

        <button
          type="button"
          className="card kpi"
          onClick={() => navigate('/inventory')}
        >
          <span className="small mute">Low stock</span>
          <strong style={{ color: 'var(--warn)' }}>{lowStock.length}</strong>
          <span className="small mute">products to reorder</span>
        </button>
      </div>

      <div className="charts">
        <DailyBarChart
          title="Daily sales"
          invoices={liveInvoices}
          range={chartRange}
          onRangeChange={setChartRange}
          showToggle
        />

        <DonutChart
          title="Sales by category"
          totals={tallySales(liveInvoices, products, 'cat')}
        />

        <DonutChart
          title="Payment methods"
          totals={tallySales(liveInvoices, products, 'method')}
        />

        <HorizontalBarChart
          title="Top products"
          note={
            topMode === 'Value'
              ? 'Sales value this month'
              : 'Units sold this month'
          }
          totals={topTotals}
          formatValue={(v) =>
            topMode === 'Value' ? formatRupees(Math.round(v)) : `${v} units`
          }
          toggleOptions={['Value', 'Units']}
          toggleValue={topMode}
          onToggle={setTopMode}
        />
      </div>

      <div className="cols">
        <DataTable
          title="Recent bills"
          headers={['Invoice', 'Customer', 'Amount', 'Status']}
          rows={recentRows}
          emptyText="Saved bills appear here."
        />

        <DataTable
          title="Low stock"
          headers={['Product', 'Stock', 'Minimum']}
          rows={lowRows}
          emptyText="All products are above minimum stock."
        />
      </div>
    </div>
  );
}

export default DashboardPage;
