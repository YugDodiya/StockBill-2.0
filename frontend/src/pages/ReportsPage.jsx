import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DataTable from '../components/DataTable';
import { DailyBarChart, DonutChart, HorizontalBarChart } from '../components/Charts';
import { formatRupees } from '../utils/money';
import {
  getDateOffset,
  getInvoiceDue,
  getMonthStart,
  getNetItems,
  getToday,
  sumProfit,
  sumSales,
} from '../utils/billing';
import { tallySales, tallyStockByCat, tallyUnitsSold } from '../utils/tallies';

// Reports page with range filter, KPIs, 5 plain-CSS charts, and summary tables.
function ReportsPage({ products, invoices, expenses, shop }) {
  const navigate = useNavigate();
  const [range, setRange] = useState('This month');

  const liveInvoices = invoices.filter((inv) => inv.status === 'ACTIVE');
  const fromDate =
    range === 'Today'
      ? getToday()
      : range === 'Last 7 days'
      ? getDateOffset(6)
      : getMonthStart();

  const list = liveInvoices.filter((inv) => inv.date >= fromDate);
  const grossProfit = sumProfit(list);
  const periodExpenses = expenses
    .filter((e) => e.date >= fromDate)
    .reduce((sum, e) => sum + e.amount, 0);
  const balanceDue = list.reduce((sum, inv) => sum + getInvoiceDue(inv), 0);

  const soldMap = {};
  list.forEach((inv) => {
    getNetItems(inv)
      .filter((l) => l.qty > 0)
      .forEach((line) => {
        if (!soldMap[line.name]) soldMap[line.name] = { qty: 0, value: 0 };
        soldMap[line.name].qty += line.qty;
        soldMap[line.name].value += line.qty * line.price;
      });
  });

  const topRows = Object.entries(soldMap)
    .sort((a, b) => b[1].value - a[1].value)
    .slice(0, 6)
    .map(([name, info]) => ({
      key: name,
      cells: [name, String(info.qty), formatRupees(info.value)],
    }));

  const lowRows = products
    .filter((p) => p.active && p.stock <= p.min)
    .map((p) => ({
      key: p.id,
      cells: [
        p.name,
        p.sku,
        { text: String(p.stock), color: 'var(--bad)', bold: true },
        String(p.min),
      ],
    }));

  return (
    <div className="fade" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="head">
        <div>
          <h1>Reports</h1>
          <p className="mute small">{shop.name}</p>
        </div>
      </div>

      <div className="kpis">
        <button
          type="button"
          className="card kpi"
          onClick={() => navigate('/invoices')}
        >
          <span className="small mute">Sales</span>
          <strong>{formatRupees(sumSales(list))}</strong>
          <span className="small mute">{range}</span>
        </button>

        <button
          type="button"
          className="card kpi"
          onClick={() => navigate('/invoices')}
        >
          <span className="small mute">Invoices</span>
          <strong>{list.length}</strong>
          <span className="small mute">{range}</span>
        </button>

        <div className="card kpi">
          <span className="small mute">Estimated profit</span>
          <strong>{formatRupees(Math.round(grossProfit))}</strong>
          <span className="small mute">Excl. GST</span>
        </div>

        <div className="card kpi">
          <span className="small mute">Net profit</span>
          <strong>{formatRupees(Math.round(grossProfit - periodExpenses))}</strong>
          <span className="small mute">After expenses</span>
        </div>

        <button
          type="button"
          className="card kpi"
          onClick={() => navigate('/ledger')}
        >
          <span className="small mute">Balance due</span>
          <strong style={{ color: 'var(--warn)' }}>
            {formatRupees(balanceDue)}
          </strong>
          <span className="small mute">To collect</span>
        </button>
      </div>

      <div className="filter-row chips-only">
        {['Today', 'Last 7 days', 'This month'].map((opt) => (
          <button
            key={opt}
            type="button"
            className={range === opt ? 'chip on' : 'chip'}
            onClick={() => setRange(opt)}
          >
            {opt}
          </button>
        ))}
      </div>

      <div className="charts">
        <DailyBarChart title="Daily sales, this month" invoices={liveInvoices} />

        <DonutChart
          title={`Sales by category, ${range}`}
          totals={tallySales(list, products, 'cat')}
        />

        <DonutChart
          title={`Payment methods, ${range}`}
          totals={tallySales(list, products, 'method')}
        />

        <HorizontalBarChart
          title="Best sellers"
          note={`Units, ${range}`}
          totals={tallyUnitsSold(list)}
          formatValue={(v) => `${v} units`}
        />

        <HorizontalBarChart
          title="Stock by category"
          note="Units in stock now"
          totals={tallyStockByCat(products)}
          formatValue={(v) => `${v} units`}
        />
      </div>

      <div className="charts-off">
        <DataTable
          title="Top products (before discount)"
          headers={['Product', 'Units', 'Value']}
          rows={topRows}
          emptyText="Choose a longer date range."
        />

        <DataTable
          title="Low stock"
          headers={['Product', 'SKU', 'Stock', 'Minimum']}
          rows={lowRows}
          emptyText="All products are above minimum stock."
        />
      </div>
    </div>
  );
}

export default ReportsPage;
