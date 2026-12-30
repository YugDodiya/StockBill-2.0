import { useState } from 'react';
import DataTable from '../components/DataTable';
import Drawer from '../components/Drawer';
import ConfirmModal from '../components/ConfirmModal';
import { getRoleLabel } from '../data/navItems';

// Branch-scoped account management.
// Receives ONLY this branch's accounts (`staff`), never other branches' users.
function StaffPage({
  currentUser,
  staff,
  shop,
  onAddStaff,
  onToggleStaff,
  onDeleteStaff,
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [values, setValues] = useState({
    name: '',
    email: '',
    role: 'Staff',
    password: '',
  });
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  function openAdd() {
    setValues({ name: '', email: '', role: 'Staff', password: '' });
    setError('');
    setDrawerOpen(true);
  }

  function handleSave() {
    const email = values.email.trim().toLowerCase();
    if (!values.name.trim() || !email.includes('@')) {
      return setError('Name and a valid email are required.');
    }
    if (values.password.length < 6) {
      return setError('Password must be at least 6 characters.');
    }

    const result = onAddStaff({
      name: values.name.trim(),
      email,
      role: values.role,
      password: values.password,
    });

    if (result && result.error) {
      setError(result.error);
      return;
    }

    setDrawerOpen(false);
  }

  const rows = staff.map((u) => {
    const isSelf = u.id === currentUser.id;
    const actions = isSelf
      ? []
      : [
          {
            label: u.active ? 'Deactivate' : 'Activate',
            onClick: () => onToggleStaff(u.id),
          },
          {
            label: 'Delete',
            onClick: () => setDeleteTarget(u),
          },
        ];

    return {
      key: u.id,
      cells: [
        { text: isSelf ? `${u.name} (You)` : u.name, bold: true },
        u.email,
        getRoleLabel(u.role),
        u.active
          ? { text: 'Active', color: 'var(--good)' }
          : { text: 'Inactive', color: 'var(--bad)' },
      ],
      actions,
    };
  });

  return (
    <div className="fade" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="head">
        <div>
          <h1>Staff &amp; Managers</h1>
          <p className="mute small">
            Accounts for branch: <b>{shop.name}</b>
          </p>
        </div>
        <button type="button" className="btn pri" onClick={openAdd}>
          + Add account
        </button>
      </div>

      <DataTable
        title={`${shop.name} accounts (${staff.length})`}
        headers={['Name', 'Email', 'Role', 'Status']}
        rows={rows}
      />

      <Drawer
        isOpen={drawerOpen}
        title={`Add account (${shop.name})`}
        subtitle={`This account will only have access to ${shop.name}.`}
        fields={[
          { name: 'name', label: 'Full name' },
          { name: 'email', label: 'Email (Login ID)', type: 'email' },
          {
            name: 'role',
            label: 'Role',
            options: [
              { value: 'Staff', label: 'Staff' },
              { value: 'Admin', label: 'Manager' },
            ],
          },
          {
            name: 'password',
            label: 'Password (min 6 characters)',
            type: 'password',
          },
        ]}
        values={values}
        onChange={(name, val) => setValues({ ...values, [name]: val })}
        error={error}
        onSave={handleSave}
        onClose={() => setDrawerOpen(false)}
      />

      <ConfirmModal
        isOpen={!!deleteTarget}
        title={deleteTarget ? `Delete account ${deleteTarget.name}?` : ''}
        message={
          deleteTarget
            ? `${deleteTarget.email} (${getRoleLabel(deleteTarget.role)}) will be permanently removed from ${shop.name} and can no longer sign in. This cannot be undone.`
            : ''
        }
        confirmLabel="Delete account"
        cancelLabel="Cancel"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          onDeleteStaff(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}

export default StaffPage;
