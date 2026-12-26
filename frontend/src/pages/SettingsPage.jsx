import { useState } from 'react';
import DataTable from '../components/DataTable';
import Drawer from '../components/Drawer';

// Business settings page with Edit settings drawer.
function SettingsPage({ shop, onSaveShop }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [values, setValues] = useState({ ...shop });
  const [error, setError] = useState('');

  function openEdit() {
    setValues({ ...shop });
    setError('');
    setDrawerOpen(true);
  }

  function handleSave() {
    if (!values.name.trim() || values.tax === '' || Number(values.tax) < 0) {
      return setError('Shop name and tax rate are required.');
    }
    onSaveShop({
      name: values.name.trim(),
      address: values.address.trim(),
      gstin: values.gstin.trim(),
      prefix: values.prefix.trim(),
      tax: String(values.tax).trim(),
    });
    setDrawerOpen(false);
  }

  const rows = [
    ['Shop name', shop.name],
    ['Address', shop.address],
    ['GSTIN', shop.gstin],
    ['Invoice prefix', shop.prefix],
    ['Default GST % (new products)', shop.tax],
    ['Price type', 'MRP, GST included'],
  ].map(([label, val]) => ({ key: label, cells: [label, val] }));

  return (
    <div className="fade" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="head">
        <div>
          <h1>Settings</h1>
          <p className="mute small">{shop.name}, sample data</p>
        </div>
        <button type="button" className="btn pri" onClick={openEdit}>
          Edit settings
        </button>
      </div>

      <DataTable title="Business" headers={['Setting', 'Value']} rows={rows} />

      <Drawer
        isOpen={drawerOpen}
        title="Business settings"
        fields={[
          { name: 'name', label: 'Shop name' },
          { name: 'address', label: 'Address' },
          { name: 'gstin', label: 'GSTIN' },
          { name: 'prefix', label: 'Invoice prefix' },
          { name: 'tax', label: 'Default GST %' },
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

export default SettingsPage;
