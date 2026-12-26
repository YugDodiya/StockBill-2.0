import { useState } from 'react';
import DataTable from '../components/DataTable';
import Drawer from '../components/Drawer';

// Categories management: add, rename, and delete empty categories.
function CategoriesPage({ cats, products, shop, onSaveCategory, onDeleteCategory }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [oldName, setOldName] = useState(null);
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  function openAdd() {
    setOldName(null);
    setName('');
    setError('');
    setDrawerOpen(true);
  }

  function openRename(cat) {
    setOldName(cat);
    setName(cat);
    setError('');
    setDrawerOpen(true);
  }

  function handleSave() {
    const trimmed = name.trim();
    if (!trimmed || cats.includes(trimmed)) {
      return setError('Enter a new category name.');
    }
    onSaveCategory(oldName, trimmed);
    setDrawerOpen(false);
  }

  const rows = cats.map((cat) => {
    const count = products.filter((p) => p.cat === cat).length;
    return {
      key: cat,
      cells: [{ text: cat, bold: true }, String(count)],
      actions: [
        { label: 'Rename', onClick: () => openRename(cat) },
        { label: 'Delete', onClick: () => onDeleteCategory(cat, count) },
      ],
    };
  });

  return (
    <div className="fade" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="head">
        <div>
          <h1>Categories</h1>
          <p className="mute small">{shop.name}, sample data</p>
        </div>
        <button type="button" className="btn pri" onClick={openAdd}>
          + Add category
        </button>
      </div>

      <DataTable
        title="All categories"
        headers={['Category', 'Products']}
        rows={rows}
      />

      <Drawer
        isOpen={drawerOpen}
        title="Category"
        fields={[{ name: 'name', label: 'Category name' }]}
        values={{ name }}
        onChange={(_, val) => setName(val)}
        error={error}
        onSave={handleSave}
        onClose={() => setDrawerOpen(false)}
      />
    </div>
  );
}

export default CategoriesPage;
