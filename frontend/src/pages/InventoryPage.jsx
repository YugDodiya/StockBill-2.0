import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DataTable from '../components/DataTable';
import Drawer from '../components/Drawer';
import { HorizontalBarChart } from '../components/Charts';
import { formatRupees } from '../utils/money';
import { tallyStockByCat } from '../utils/tallies';

// Inventory stock levels with charts and stock adjustment drawer.
function InventoryPage({ products, shop, onAdjustStock }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [targetProduct, setTargetProduct] = useState(null);
  const [values, setValues] = useState({ change: '', reason: '' });
  const [error, setError] = useState('');

  const active = products.filter((p) => p.active);
  const low = active.filter((p) => p.stock <= p.min);
  const totalUnits = active.reduce((sum, p) => sum + p.stock, 0);
  const totalValue = active.reduce((sum, p) => sum + p.stock * p.cost, 0);

  const valueByCat = {};
  active.forEach((p) => {
    valueByCat[p.cat] = (valueByCat[p.cat] || 0) + p.stock * p.cost;
  });

  const filtered = (filter === 'Low stock' ? low : active).filter((p) =>
    (p.name + p.sku).toLowerCase().includes(query.toLowerCase())
  );

  function openAdjust(product) {
    setTargetProduct(product);
    setValues({ change: '', reason: '' });
    setError('');
    setDrawerOpen(true);
  }

  function handleSave() {
    const ch = Number(values.change);
    if (!Number.isInteger(ch) || ch === 0) {
      return setError('Enter a whole number like 5 or -2.');
    }
    if (targetProduct.stock + ch < 0) {
      return setError('Stock cannot go below zero.');
    }
    if (!values.reason.trim()) {
      return setError('Reason is required.');
    }
    onAdjustStock(targetProduct.id, ch, values.reason.trim());
    setDrawerOpen(false);
  }

  const rows = filtered.map((p) => ({
    key: p.id,
    cells: [
      { text: p.name, bold: true },
      { text: p.sku, mono: true },
      {
        text: String(p.stock),
        color: p.stock <= p.min ? 'var(--bad)' : 'var(--ink)',
        bold: true,
      },
      String(p.min),
    ],
    actions: [{ label: 'Adjust', onClick: () => openAdjust(p) }],
  }));

  return (
    <div className="fade" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="head">
        <div>
          <h1>Inventory</h1>
          <p className="mute small">{shop.name}, sample data</p>
        </div>
      </div>

      <div className="kpis">
        <button
          type="button"
          className="card kpi"
          onClick={() => navigate('/products')}
        >
          <span className="small mute">Units in stock</span>
          <strong>{totalUnits}</strong>
          <span className="small mute">All products</span>
        </button>

        <div className="card kpi">
          <span className="small mute">Stock value</span>
          <strong>{formatRupees(totalValue)}</strong>
          <span className="small mute">At purchase price</span>
        </div>

        <button
          type="button"
          className="card kpi"
          onClick={() => setFilter('Low stock')}
        >
          <span className="small mute">Low stock</span>
          <strong style={{ color: 'var(--warn)' }}>{low.length}</strong>
          <span className="small mute">At or below minimum</span>
        </button>
      </div>

      <div className="charts">
        <HorizontalBarChart
          title="Stock by category"
          note="Units in stock now"
          totals={tallyStockByCat(products)}
          formatValue={(v) => `${v} units`}
        />

        <HorizontalBarChart
          title="Stock value by category"
          note="At purchase price"
          totals={valueByCat}
          formatValue={(v) => formatRupees(v)}
        />
      </div>

      <div className="filter-row">
        <input
          className="search-input"
          aria-label="Search this list"
          placeholder="Search this list"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {['All', 'Low stock'].map((opt) => (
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
        title="Stock levels"
        headers={['Product', 'SKU', 'Stock', 'Minimum']}
        rows={rows}
      />

      <Drawer
        isOpen={drawerOpen}
        title={
          targetProduct
            ? `Stock adjustment: ${targetProduct.name}`
            : 'Stock adjustment'
        }
        fields={[
          { name: 'change', label: 'Change (+ or -)' },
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

export default InventoryPage;
