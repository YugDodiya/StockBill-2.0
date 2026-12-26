import { useState } from 'react';
import DataTable from '../components/DataTable';
import Drawer from '../components/Drawer';
import { formatRupees } from '../utils/money';
import { sumSales } from '../utils/billing';

// Customers list showing total bills and amount spent, plus Add customer drawer.
function CustomersPage({ customers, invoices, shop, onAddCustomer }) {
  const [query, setQuery] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [values, setValues] = useState({ name: '', phone: '', city: '' });
  const [error, setError] = useState('');

  const liveInvoices = invoices.filter((inv) => inv.status === 'ACTIVE');
  const filtered = customers.filter((c) =>
    (c.name + c.phone).toLowerCase().includes(query.toLowerCase())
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
    onAddCustomer({
      name: values.name.trim(),
      phone: values.phone.trim(),
      city: values.city.trim(),
    });
    setDrawerOpen(false);
  }

  const rows = filtered.map((c) => {
    const bills = liveInvoices.filter((inv) => inv.cust === c.name);
    return {
      key: c.name + c.phone,
      cells: [
        { text: c.name, bold: true },
        c.phone,
        c.city,
        String(bills.length),
        formatRupees(sumSales(bills)),
      ],
    };
  });

  return (
    <div className="fade" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="head">
        <div>
          <h1>Customers</h1>
          <p className="mute small">{shop.name}, sample data</p>
        </div>
        <button type="button" className="btn pri" onClick={openAdd}>
          + Add customer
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
        title="All customers"
        headers={['Name', 'Phone', 'City', 'Bills', 'Total bought']}
        rows={rows}
      />

      <Drawer
        isOpen={drawerOpen}
        title="New customer"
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

export default CustomersPage;
