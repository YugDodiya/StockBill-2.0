import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DataTable from '../components/DataTable';

// IMEI & warranty lookup for all sold mobile handsets (12-month sample warranty).
function ImeiPage({ invoices }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const rows = [];
  invoices.forEach((inv) => {
    inv.items.forEach((line) => {
      (line.imei || []).forEach((imei, idx) => {
        const hay = (imei + inv.cust + inv.no + line.name).toLowerCase();
        if (!hay.includes(query.toLowerCase())) return;

        const statusCell =
          inv.status === 'CANCELLED'
            ? { text: 'Bill cancelled', color: 'var(--bad)', bold: true }
            : idx < (line.ret || 0)
            ? { text: 'Returned', color: 'var(--warn)', bold: true }
            : { text: 'In warranty', color: 'var(--good)', bold: true };

        const warrantyTill =
          String(Number(inv.date.slice(0, 4)) + 1) + inv.date.slice(4);

        rows.push({
          key: `${inv.no}-${imei}`,
          cells: [
            { text: imei, bold: true, mono: true },
            line.name,
            inv.cust,
            { text: inv.no, mono: true },
            inv.date,
            warrantyTill,
            statusCell,
          ],
          actions: [
            {
              label: 'View bill',
              onClick: () => navigate(`/invoices/${inv.no}`),
            },
          ],
        });
      });
    });
  });

  return (
    <div className="fade" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="head">
        <div>
          <h1>IMEI &amp; warranty</h1>
          <p className="mute small">
            Search by IMEI, customer or bill number · 12 month warranty (sample)
          </p>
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
      </div>

      <DataTable
        title={`${rows.length} handsets`}
        headers={[
          'IMEI',
          'Phone',
          'Customer',
          'Invoice',
          'Sold on',
          'Warranty till',
          'Status',
        ]}
        rows={rows}
      />
    </div>
  );
}

export default ImeiPage;
