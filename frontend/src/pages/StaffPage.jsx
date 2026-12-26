import { useState } from 'react';
import DataTable from '../components/DataTable';
import Drawer from '../components/Drawer';

// Admin staff accounts management. Demo password for added staff is staff123.
function StaffPage({ staff, shop, onAddStaff, onToggleStaff }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [values, setValues] = useState({ name: '', email: '' });
  const [error, setError] = useState('');

  function openAdd() {
    setValues({ name: '', email: '' });
    setError('');
    setDrawerOpen(true);
  }

  function handleSave() {
    const email = values.email.trim().toLowerCase();
    if (!values.name.trim() || !email.includes('@')) {
      return setError('Name and email are required.');
    }
    if (staff.some((u) => u.email === email)) {
      return setError('This email already exists.');
    }
    onAddStaff({ name: values.name.trim(), email });
    setDrawerOpen(false);
  }

  const rows = staff.map((u) => ({
    key: u.email,
    cells: [
      { text: u.name, bold: true },
      u.email,
      u.role,
      u.active
        ? { text: 'Active', color: 'var(--good)' }
        : { text: 'Inactive', color: 'var(--bad)' },
    ],
    actions:
      u.role === 'Admin'
        ? []
        : [
            {
              label: u.active ? 'Deactivate' : 'Activate',
              onClick: () => onToggleStaff(u.email),
            },
          ],
  }));

  return (
    <div className="fade" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="head">
        <div>
          <h1>Staff</h1>
          <p className="mute small">{shop.name}, sample data</p>
        </div>
        <button type="button" className="btn pri" onClick={openAdd}>
          + Add staff
        </button>
      </div>

      <DataTable
        title="Accounts"
        headers={['Name', 'Email', 'Role', 'Status']}
        rows={rows}
      />

      <Drawer
        isOpen={drawerOpen}
        title="New staff"
        fields={[
          { name: 'name', label: 'Name' },
          { name: 'email', label: 'Email', type: 'email' },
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

export default StaffPage;
