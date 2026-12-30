import { useState } from 'react';
import DataTable from '../components/DataTable';
import Drawer from '../components/Drawer';
import CsvImportPanel from '../components/CsvImportPanel';
import { formatRupees, paiseToInput, rupeesToPaise } from '../utils/money';
import { getBarcode } from '../utils/billing';

// Products catalog with search, category filter, add/edit drawer (Admin), and CSV import (Admin).
function ProductsPage({
  user,
  products,
  cats,
  shop,
  onSaveProduct,
  onToggleProduct,
  onImportProducts,
  onLoadStarterProducts,
}) {
  const isAdmin = user.role !== 'Staff';
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const [importOpen, setImportOpen] = useState(false);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [values, setValues] = useState({});
  const [formError, setFormError] = useState('');

  const filtered = products.filter(
    (p) =>
      (filter === 'All' || p.cat === filter) &&
      (p.name + p.sku).toLowerCase().includes(query.toLowerCase())
  );

  function openAdd() {
    setEditingId(null);
    setValues({
      name: '',
      sku: '',
      cat: cats[0] || '__NEW__',
      newCat: '',
      cost: '',
      price: '',
      stock: '0',
      min: '5',
    });
    setFormError('');
    setDrawerOpen(true);
  }

  function openEdit(product) {
    setEditingId(product.id);
    setValues({
      name: product.name,
      sku: product.sku,
      cat: product.cat,
      newCat: '',
      cost: paiseToInput(product.cost),
      price: paiseToInput(product.price),
      stock: String(product.stock),
      min: String(product.min),
    });
    setFormError('');
    setDrawerOpen(true);
  }

  function handleSave() {
    const isNum = (x) => x !== '' && Number(x) >= 0;
    if (!values.name.trim() || !values.sku.trim()) {
      return setFormError('Name and SKU are required.');
    }

    let finalCat = values.cat;
    if (values.cat === '__NEW__') {
      const typedCat = (values.newCat || '').trim();
      if (!typedCat) {
        return setFormError('Enter a new category name (e.g. Gaming).');
      }
      // Reuse existing spelling if the user typed an existing category in different case.
      const existing = cats.find((c) => c.toLowerCase() === typedCat.toLowerCase());
      finalCat = existing || typedCat;
    }
    if (!finalCat) {
      return setFormError('Please select or create a category.');
    }

    const duplicate = products.some(
      (p) => p.sku.toLowerCase() === values.sku.trim().toLowerCase() && p.id !== editingId
    );
    if (duplicate) {
      return setFormError('This SKU already exists.');
    }
    if (![values.cost, values.price, values.min, values.stock].every(isNum)) {
      return setFormError('Prices and quantities must be 0 or more.');
    }

    onSaveProduct(editingId, {
      name: values.name.trim(),
      sku: values.sku.trim(),
      cat: finalCat,
      cost: rupeesToPaise(values.cost),
      price: rupeesToPaise(values.price),
      stock: Math.floor(Number(values.stock)),
      min: Math.floor(Number(values.min)),
    });
    setDrawerOpen(false);
  }

  const fields = [
    { name: 'name', label: 'Product name', placeholder: 'e.g. Gaming Finger Band' },
    { name: 'sku', label: 'SKU', placeholder: 'e.g. GMG-FB1' },
    {
      name: 'cat',
      label: 'Category',
      options: [
        ...cats.map((c) => ({ value: c, label: c })),
        { value: '__NEW__', label: '+ Create new category...' },
      ],
    },
    ...(values.cat === '__NEW__'
      ? [
          {
            name: 'newCat',
            label: 'New category name',
            placeholder: 'e.g. Gaming',
          },
        ]
      : []),
    { name: 'cost', label: 'Purchase price (₹)' },
    { name: 'price', label: 'Selling price with GST (₹)' },
    ...(editingId ? [] : [{ name: 'stock', label: 'Opening stock' }]),
    { name: 'min', label: 'Minimum stock' },
  ];

  const headers = isAdmin
    ? ['Product', 'SKU', 'Barcode', 'Category', 'Purchase', 'Selling', 'Stock', 'Status']
    : ['Product', 'SKU', 'Barcode', 'Category', 'Selling', 'Stock', 'Status'];

  const rows = filtered.map((p) => {
    const base = [
      { text: p.name, bold: true },
      { text: p.sku, mono: true },
      { text: getBarcode(p.id), mono: true },
      p.cat,
    ];
    const rest = [
      formatRupees(p.price),
      {
        text: String(p.stock),
        color: p.stock <= p.min ? 'var(--bad)' : 'var(--ink)',
        bold: p.stock <= p.min,
      },
      p.active
        ? { text: 'Active', color: 'var(--good)' }
        : { text: 'Inactive', color: 'var(--mute)' },
    ];

    return {
      key: p.id,
      cells: isAdmin ? [...base, formatRupees(p.cost), ...rest] : [...base, ...rest],
      actions: isAdmin
        ? [
            { label: 'Edit', onClick: () => openEdit(p) },
            {
              label: p.active ? 'Deactivate' : 'Activate',
              onClick: () => onToggleProduct(p.id),
            },
          ]
        : [],
    };
  });

  return (
    <div className="fade" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="head">
        <div>
          <h1>Products</h1>
          <p className="mute small">{shop.name}</p>
        </div>

        {isAdmin && (
          <div className="actions-row">
            <button type="button" className="btn pri" onClick={openAdd}>
              + Add product
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => setImportOpen((open) => !open)}
            >
              Import CSV
            </button>
            {products.length === 0 && onLoadStarterProducts && (
              <button
                type="button"
                className="btn"
                onClick={onLoadStarterProducts}
              >
                Load starter products (24)
              </button>
            )}
          </div>
        )}
      </div>

      {isAdmin && importOpen && (
        <CsvImportPanel
          products={products}
          cats={cats}
          defaultTax={shop.tax}
          onImport={(goodRows) => {
            onImportProducts(goodRows);
            setImportOpen(false);
            setFilter('All');
            setQuery('');
          }}
          onClose={() => setImportOpen(false)}
        />
      )}

      <div className="filter-row">
        <input
          className="search-input"
          aria-label="Search this list"
          placeholder="Search this list"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {['All', ...cats].map((cat) => (
          <button
            key={cat}
            type="button"
            className={filter === cat ? 'chip on' : 'chip'}
            onClick={() => setFilter(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <DataTable
        title={`${filtered.length} products`}
        headers={headers}
        rows={rows}
        emptyTitle={query ? 'No matches' : 'Nothing here yet'}
        emptyText={
          query
            ? `Nothing matches "${query}". Try a shorter search.`
            : 'Use the button above to add the first one.'
        }
      />

      <Drawer
        isOpen={drawerOpen}
        title={editingId ? 'Edit product' : 'Product'}
        fields={fields}
        values={values}
        onChange={(name, val) => {
          setFormError('');
          setValues((prev) =>
            name === 'cat' && val !== '__NEW__'
              ? { ...prev, cat: val, newCat: '' }
              : { ...prev, [name]: val }
          );
        }}
        error={formError}
        onSave={handleSave}
        onClose={() => setDrawerOpen(false)}
      />
    </div>
  );
}

export default ProductsPage;
