import { useState } from 'react';
import DataTable from '../components/DataTable';
import Drawer from '../components/Drawer';

// Suppliers directory with search and Add supplier drawer.
function SuppliersPage({ suppliers, purchases, shop, onAddSupplier }) {
  const [query, setQuery] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [values, setValues] = useState({ name: '', phone: '', city: '' });
  const [error, setError] = useState('');

  const filtered = suppliers.filter((s) =>
    (s.name + s.phone).toLowerCase().includes(query.toLowerCase())
  );

  function openAdd() {
    setValues({ name: '', phone: '', city: '' });
    setError('');
    setDrawerOpen(true);
  }

  function handleSave() {
    if (!values.name.trim() || values.phone.replace(/\D/g, '').length < 10) {
      return setError('Name and a 10 digit phone are required.');
    }
    onAddSupplier({
      name: values.name.trim(),
      phone: values.phone.trim(),
      city: values.city.trim(),
    });
    setDrawerOpen(false);
  }

  const rows = filtered.map((s) => ({
    key: s.name + s.phone,
    cells: [
      { text: s.name, bold: true },
      s.phone,
      s.city,
      String(purchases.filter((p) => p.supplier === s.name).length),
    ],
  }));

  return (
    <div className="fade" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="head">
        <div>
          <h1>Suppliers</h1>
          <p className="mute small">{shop.name}, sample data</p>
        </div>
        <button type="button" className="btn pri" onClick={openAdd}>
          + Add supplier
        </button>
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
        title="All suppliers"
        headers={['Name', 'Phone', 'City', 'Purchases']}
        rows={rows}
      />

      <Drawer
        isOpen={drawerOpen}
        title="New supplier"
        fields={[
          { name: 'name', label: 'Name' },
          { name: 'phone', label: 'Phone' },
          { name: 'city', label: 'City' },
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

export default SuppliersPage;
