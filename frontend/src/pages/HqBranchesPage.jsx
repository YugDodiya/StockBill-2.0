import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DataTable from '../components/DataTable';
import Drawer from '../components/Drawer';
import ConfirmModal from '../components/ConfirmModal';
import { getRoleLabel } from '../data/navItems';
import { formatRupees } from '../utils/money';
import { getInvoiceDue, getMonthStart, getToday, sumSales } from '../utils/billing';

// Branch Details page for Main Admin: pick any shop and inspect its stock, low stock,
// customers, udhar due, daily sales, and staff list.
function HqBranchesPage({
  branches,
  users,
  products,
  invoices,
  customers,
  selectedBranchId,
  onSelectBranch,
  onCreateBranch,
  onDeleteBranch,
}) {
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [values, setValues] = useState({ name: '', address: '', loadStarter: 'yes' });
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const branch =
    branches.find((b) => b.id === selectedBranchId) || branches[0] || null;

  function handleSaveBranch() {
    if (!values.name.trim()) {
      setError('Branch / shop name is required.');
      return;
    }
    onCreateBranch({
      shopName: values.name.trim(),
      address: values.address.trim(),
      loadSampleProducts: values.loadStarter === 'yes',
    });
    setDrawerOpen(false);
  }

  if (!branch) {
    return (
      <div className="fade" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="head">
          <div>
            <h1>Branch details</h1>
            <p className="mute small">Create a shop branch to inspect its live data.</p>
          </div>
          <button
            type="button"
            className="btn pri"
            onClick={() => {
              setValues({ name: '', address: '', loadStarter: 'yes' });
              setError('');
              setDrawerOpen(true);
            }}
          >
            + Create branch
          </button>
        </div>

        <section className="card empty">
          <b>No branches yet</b>
          <p className="small mute">Use &quot;+ Create branch&quot; above to add your first shop.</p>
        </section>

        <Drawer
          isOpen={drawerOpen}
          title="Create new shop branch"
          fields={[
            { name: 'name', label: 'Shop / branch name' },
            { name: 'address', label: 'Address (optional)' },
            {
              name: 'loadStarter',
              label: 'Starter products',
              full: true,
              options: [
                { value: 'yes', label: 'Load 24 starter mobile & accessories products' },
                { value: 'no', label: 'Start empty' },
              ],
            },
          ]}
          values={values}
          onChange={(name, val) => setValues({ ...values, [name]: val })}
          error={error}
          onSave={handleSaveBranch}
          onClose={() => setDrawerOpen(false)}
        />
      </div>
    );
  }

  const today = getToday();
  const monthStart = getMonthStart();

  const bProducts = products.filter((p) => p.branchId === branch.id && p.active);
  const bLow = bProducts.filter((p) => p.stock <= p.min);
  const bStockUnits = bProducts.reduce((sum, p) => sum + p.stock, 0);
  const bStockValue = bProducts.reduce((sum, p) => sum + p.stock * p.cost, 0);
  const bCustomers = customers.filter((c) => c.branchId === branch.id);
  const bLive = invoices.filter((inv) => inv.branchId === branch.id && inv.status === 'ACTIVE');
  const bTodayBills = bLive.filter((inv) => inv.date === today);
  const bTodaySales = sumSales(bTodayBills);
  const bMonthSales = sumSales(bLive.filter((inv) => inv.date >= monthStart));
  const bUdhar = bLive.reduce((sum, inv) => sum + getInvoiceDue(inv), 0);
  const bStaff = users.filter((u) => u.branchId === branch.id && u.role !== 'MainAdmin');

  const lowRows = bLow.map((p) => ({
    key: p.id,
    cells: [
      { text: p.name, bold: true },
      { text: p.sku, mono: true },
      { text: String(p.stock), color: 'var(--bad)', bold: true },
      String(p.min),
    ],
  }));

  const staffRows = bStaff.map((u) => {
    const bills = bLive.filter(
      (inv) => inv.byUserId === u.id || inv.by === u.name || inv.by === `${u.name} (Staff)`
    );
    return {
      key: u.id,
      cells: [
        { text: u.name, bold: true },
        u.email,
        getRoleLabel(u.role),
        String(bills.length),
        formatRupees(sumSales(bills)),
        u.active
          ? { text: 'Active', color: 'var(--good)' }
          : { text: 'Inactive', color: 'var(--bad)' },
      ],
    };
  });

  const udharRows = bLive
    .filter((inv) => getInvoiceDue(inv) > 0)
    .map((inv) => ({
      key: inv.no,
      cells: [
        { text: inv.no, bold: true, mono: true },
        inv.date,
        inv.cust,
        formatRupees(inv.total),
        { text: formatRupees(getInvoiceDue(inv)), color: 'var(--warn)', bold: true },
      ],
      actions: [
        {
          label: 'View bill',
          onClick: () => {
            onSelectBranch(branch.id);
            navigate(`/invoices/${inv.no}`);
          },
        },
      ],
    }));

  const customerRows = bCustomers.map((c) => {
    const cBills = bLive.filter((inv) => inv.cust === c.name);
    const cDue = cBills.reduce((sum, inv) => sum + getInvoiceDue(inv), 0);
    return {
      key: c.name + c.phone,
      cells: [
        { text: c.name, bold: true },
        c.phone,
        String(cBills.length),
        formatRupees(sumSales(cBills)),
        cDue > 0
          ? { text: formatRupees(cDue), color: 'var(--warn)', bold: true }
          : formatRupees(0),
      ],
    };
  });

  return (
    <div className="fade" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="head">
        <div>
          <h1>Branch details: {branch.name}</h1>
          <p className="mute small">
            {branch.address || 'No address added'} · GSTIN: {branch.gstin || 'Not set'}
          </p>
        </div>

        <div className="actions-row">
          <button
            type="button"
            className="btn pri"
            onClick={() => {
              onSelectBranch(branch.id);
              navigate('/dashboard');
            }}
          >
            Open full layout
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setValues({ name: '', address: '', loadStarter: 'yes' });
              setError('');
              setDrawerOpen(true);
            }}
          >
            + Create branch
          </button>
          <button
            type="button"
            className="btn danger"
            onClick={() => setConfirmDelete(true)}
          >
            Delete branch
          </button>
        </div>
      </div>

      {/* Shop picker chips */}
      <div className="filter-row chips-only">
        {branches.map((b) => (
          <button
            key={b.id}
            type="button"
            className={b.id === branch.id ? 'chip on' : 'chip'}
            onClick={() => onSelectBranch(b.id)}
          >
            {b.name}
          </button>
        ))}
      </div>

      {/* Branch KPIs */}
      <div className="kpis">
        <div className="card kpi">
          <span className="small mute">Today&apos;s sales</span>
          <strong>{formatRupees(bTodaySales)}</strong>
          <span className="small mute">
            {bTodayBills.length} bills · Month: {formatRupees(bMonthSales)}
          </span>
        </div>

        <div className="card kpi">
          <span className="small mute">Stock units</span>
          <strong>{bStockUnits}</strong>
          <span className="small mute">Value: {formatRupees(bStockValue)}</span>
        </div>

        <div className="card kpi">
          <span className="small mute">Low stock items</span>
          <strong style={{ color: bLow.length > 0 ? 'var(--bad)' : 'var(--good)' }}>
            {bLow.length}
          </strong>
          <span className="small mute">Need reorder</span>
        </div>

        <div className="card kpi">
          <span className="small mute">Customers</span>
          <strong>{bCustomers.length}</strong>
          <span className="small mute">{bStaff.length} staff/managers</span>
        </div>

        <div className="card kpi">
          <span className="small mute">Udhar due</span>
          <strong style={{ color: bUdhar > 0 ? 'var(--warn)' : 'var(--good)' }}>
            {formatRupees(bUdhar)}
          </strong>
          <span className="small mute">Pending balance</span>
        </div>
      </div>

      <div className="charts-off">
        <DataTable
          title={`Low stock products (${bLow.length})`}
          headers={['Product', 'SKU', 'Stock', 'Minimum']}
          rows={lowRows}
          emptyText="All products in this shop are above minimum stock."
        />

        <DataTable
          title={`Staff & Managers work (${bStaff.length})`}
          headers={['Name', 'Email', 'Role', 'Bills', 'Sales', 'Status']}
          rows={staffRows}
          emptyText="No staff accounts added in this branch."
        />

        <DataTable
          title={`Bills with udhar due (${udharRows.length})`}
          headers={['Invoice', 'Date', 'Customer', 'Amount', 'Due']}
          rows={udharRows}
          emptyText="No pending udhar bills in this branch."
        />

        <DataTable
          title={`Customers (${bCustomers.length})`}
          headers={['Name', 'Phone', 'Bills', 'Total bought', 'Udhar due']}
          rows={customerRows}
          emptyText="No customers added in this branch yet."
        />
      </div>

      <Drawer
        isOpen={drawerOpen}
        title="Create new shop branch"
        fields={[
          { name: 'name', label: 'Shop / branch name' },
          { name: 'address', label: 'Address (optional)' },
          {
            name: 'loadStarter',
            label: 'Starter products',
            full: true,
            options: [
              { value: 'yes', label: 'Load 24 starter mobile & accessories products' },
              { value: 'no', label: 'Start empty' },
            ],
          },
        ]}
        values={values}
        onChange={(name, val) => setValues({ ...values, [name]: val })}
        error={error}
        onSave={handleSaveBranch}
        onClose={() => setDrawerOpen(false)}
      />

      <ConfirmModal
        isOpen={confirmDelete}
        title={`Delete branch "${branch.name}"?`}
        message={`This will permanently remove "${branch.name}" along with all its products, invoices, customers, staff accounts, purchases, returns, and expenses. This cannot be undone.`}
        confirmLabel="Delete branch"
        cancelLabel="Cancel"
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          onDeleteBranch(branch.id);
          setConfirmDelete(false);
        }}
      />
    </div>
  );
}

export default HqBranchesPage;
