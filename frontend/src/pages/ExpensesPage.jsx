import { useState } from 'react';
import DataTable from '../components/DataTable';
import Drawer from '../components/Drawer';
import { DonutChart } from '../components/Charts';
import { formatRupees, rupeesToPaise } from '../utils/money';
import { sumProfit } from '../utils/billing';

const EXPENSE_TYPES = ['Rent', 'Electricity', 'Salary', 'Transport', 'Other'];

// Expenses page with profit summary KPIs, donut chart, and Add expense drawer.
function ExpensesPage({ expenses, invoices, shop, onAddExpense }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [values, setValues] = useState({ type: 'Rent', amount: '', note: '' });
  const [error, setError] = useState('');

  const liveInvoices = invoices.filter((inv) => inv.status === 'ACTIVE');
  const gross = Math.round(sumProfit(liveInvoices));
  const spent = expenses.reduce((sum, e) => sum + e.amount, 0);

  const byType = {};
  expenses.forEach((e) => {
    byType[e.type] = (byType[e.type] || 0) + e.amount;
  });

  function openAdd() {
    setValues({ type: 'Rent', amount: '', note: '' });
    setError('');
    setDrawerOpen(true);
  }

  function handleSave() {
    const amountPaise = rupeesToPaise(values.amount);
    if (amountPaise <= 0) {
      return setError('Enter an amount more than 0.');
    }
    onAddExpense({
      type: values.type,
      amount: amountPaise,
      note: values.note.trim(),
    });
    setDrawerOpen(false);
  }

  const rows = expenses.map((e, i) => ({
    key: `${e.date}-${e.type}-${i}`,
    cells: [e.date, e.type, formatRupees(e.amount), e.note],
  }));

  return (
    <div className="fade" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="head">
        <div>
          <h1>Expenses</h1>
          <p className="mute small">{shop.name}, sample data</p>
        </div>
        <button type="button" className="btn pri" onClick={openAdd}>
          + Add expense
        </button>
      </div>

      <div className="kpis">
        <div className="card kpi">
          <span className="small mute">Gross profit</span>
          <strong>{formatRupees(gross)}</strong>
          <span className="small mute">This month, excl. GST</span>
        </div>

        <div className="card kpi">
          <span className="small mute">Expenses</span>
          <strong style={{ color: 'var(--warn)' }}>{formatRupees(spent)}</strong>
          <span className="small mute">This month</span>
        </div>

        <div className="card kpi">
          <span className="small mute">Net profit</span>
          <strong>{formatRupees(gross - spent)}</strong>
          <span className="small mute">Gross profit − expenses</span>
        </div>
      </div>

      <div className="charts">
        <DonutChart
          title="Where money is spent"
          note="Expenses by type"
          totals={byType}
        />
      </div>

      <DataTable
        title="All expenses"
        headers={['Date', 'Type', 'Amount', 'Note']}
        rows={rows}
      />

      <Drawer
        isOpen={drawerOpen}
        title="New expense"
        fields={[
          {
            name: 'type',
            label: 'Type',
            options: EXPENSE_TYPES.map((t) => ({ value: t, label: t })),
          },
          { name: 'amount', label: 'Amount (₹)' },
          { name: 'note', label: 'Note' },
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

export default ExpensesPage;
