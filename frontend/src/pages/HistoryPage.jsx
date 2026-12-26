import { useState } from 'react';
import DataTable from '../components/DataTable';

const TYPES = ['All', 'SALE', 'PURCHASE', 'RETURN', 'ADJUSTMENT', 'CANCEL'];

// Audit log showing every stock increase or decrease.
function HistoryPage({ history, shop }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');

  const filtered = history.filter(
    (h) =>
      (filter === 'All' || h.type === filter) &&
      (h.product + h.note).toLowerCase().includes(query.toLowerCase())
  );

  const rows = filtered.map((h, i) => ({
    key: `${h.date}-${h.product}-${i}`,
    cells: [
      h.date,
      h.product,
      h.type,
      {
        text: (h.change > 0 ? '+' : '') + h.change,
        color: h.change > 0 ? 'var(--good)' : 'var(--bad)',
        bold: true,
      },
      String(h.after),
      h.by,
      h.note,
    ],
  }));

  return (
    <div className="fade" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="head">
        <div>
          <h1>Stock history</h1>
          <p className="mute small">{shop.name}, sample data</p>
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
        {TYPES.map((type) => (
          <button
            key={type}
            type="button"
            className={filter === type ? 'chip on' : 'chip'}
            onClick={() => setFilter(type)}
          >
            {type}
          </button>
        ))}
      </div>

      <DataTable
        title="Every stock change"
        headers={['Date', 'Product', 'Type', 'Change', 'Stock after', 'By', 'Note']}
        rows={rows}
      />
    </div>
  );
}

export default HistoryPage;
