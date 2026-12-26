import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import BottomTabBar from './components/BottomTabBar';
import PageJumpModal from './components/PageJumpModal';
import Toast from './components/Toast';

import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ReportsPage from './pages/ReportsPage';
import BillingPage from './pages/BillingPage';
import InvoicesPage from './pages/InvoicesPage';
import InvoiceDetailPage from './pages/InvoiceDetailPage';
import ProductsPage from './pages/ProductsPage';
import CategoriesPage from './pages/CategoriesPage';
import InventoryPage from './pages/InventoryPage';
import HistoryPage from './pages/HistoryPage';
import SuppliersPage from './pages/SuppliersPage';
import PurchasesPage from './pages/PurchasesPage';
import CustomersPage from './pages/CustomersPage';
import LedgerPage from './pages/LedgerPage';
import ReturnsPage from './pages/ReturnsPage';
import ImeiPage from './pages/ImeiPage';
import ExpensesPage from './pages/ExpensesPage';
import StaffPage from './pages/StaffPage';
import SettingsPage from './pages/SettingsPage';
import ProfilePage from './pages/ProfilePage';

import {
  INITIAL_CATS,
  INITIAL_CUSTOMERS,
  INITIAL_EXPENSES,
  INITIAL_HISTORY,
  INITIAL_INVOICES,
  INITIAL_PRODUCTS,
  INITIAL_PURCHASES,
  INITIAL_SHOP,
  INITIAL_STAFF,
  INITIAL_SUPPLIERS,
} from './data/demoData';
import { canAccessPage } from './data/navItems';
import { TODAY, getInvoiceDue, getNetItems } from './utils/billing';
import { formatRupees, rupeesToPaise } from './utils/money';

// Shared layout shell for all signed-in pages.
function AppLayout({ user, onLogout, jumpOpen, setJumpOpen, toast, onCloseToast, children }) {
  return (
    <div className="app">
      <Sidebar user={user} onLogout={onLogout} />

      <div className="body">
        <Header onOpenSearch={() => setJumpOpen(true)} />
        <main className="page">{children}</main>
      </div>

      <BottomTabBar user={user} onOpenMore={() => setJumpOpen(true)} />

      <PageJumpModal
        isOpen={jumpOpen}
        user={user}
        onClose={() => setJumpOpen(false)}
        onLogout={onLogout}
      />

      <Toast message={toast} onClose={onCloseToast} />
    </div>
  );
}

// Guard wrapper: sends logged-out users to /login and blocks Staff from Admin-only pages.
function ProtectedPage({ user, pageKey, layoutProps, children }) {
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (!canAccessPage(user.role, pageKey)) {
    return <Navigate to="/billing" replace />;
  }
  return <AppLayout {...layoutProps}>{children}</AppLayout>;
}

function App() {
  // All shared app state lives here in useState and is passed down via props.
  const [user, setUser] = useState(null);
  const [loginError, setLoginError] = useState('');
  const [jumpOpen, setJumpOpen] = useState(false);
  const [toast, setToast] = useState('');

  const [cats, setCats] = useState(INITIAL_CATS);
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [invoices, setInvoices] = useState(INITIAL_INVOICES);
  const [customers, setCustomers] = useState(INITIAL_CUSTOMERS);
  const [suppliers, setSuppliers] = useState(INITIAL_SUPPLIERS);
  const [purchases, setPurchases] = useState(INITIAL_PURCHASES);
  const [history, setHistory] = useState(INITIAL_HISTORY);
  const [returns, setReturns] = useState([]);
  const [payments, setPayments] = useState([]);
  const [expenses, setExpenses] = useState(INITIAL_EXPENSES);
  const [staff, setStaff] = useState(INITIAL_STAFF);
  const [shop, setShop] = useState(INITIAL_SHOP);

  // Keyboard shortcuts: Ctrl/Cmd+K opens page search, Escape closes modal.
  useEffect(() => {
    function handleKeyDown(e) {
      if (!user) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setJumpOpen(true);
      } else if (e.key === 'Escape') {
        setJumpOpen(false);
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [user]);

  // --- Auth ---
  function handleLogin(email, pass) {
    const cleanEmail = email.trim().toLowerCase();
    const account = staff.find((s) => s.email === cleanEmail);
    const expectedPass =
      account && account.role === 'Admin' ? 'admin123' : 'staff123';

    if (!account || !account.active || pass !== expectedPass) {
      setLoginError('Wrong email or password, or the account is inactive.');
      return;
    }

    setUser(account);
    setLoginError('');
    setToast('');
  }

  function handleLogout() {
    setUser(null);
    setJumpOpen(false);
    setToast('');
  }

  // --- Products & Categories ---
  function handleSaveProduct(editingId, data) {
    if (editingId) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === editingId
            ? {
                ...p,
                name: data.name,
                sku: data.sku,
                cat: data.cat,
                cost: data.cost,
                price: data.price,
                min: data.min,
              }
            : p
        )
      );
    } else {
      const nextId = Math.max(0, ...products.map((p) => p.id)) + 1;
      setProducts((prev) => [
        ...prev,
        {
          id: nextId,
          ...data,
          rate: Number(shop.tax) || 18,
          active: true,
        },
      ]);
    }
    setToast('Product saved.');
  }

  function handleToggleProduct(id) {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, active: !p.active } : p))
    );
  }

  function handleImportProducts(goodRows) {
    const nextCats = [...cats];
    const nextProducts = [...products];
    const nextHistory = [...history];

    goodRows.forEach((r) => {
      let cat = nextCats.find((c) => c.toLowerCase() === r.cat.toLowerCase());
      if (!cat) {
        cat = r.cat;
        nextCats.push(cat);
      }
      const stock = Number(r.stock);
      const nextId = Math.max(0, ...nextProducts.map((p) => p.id)) + 1;
      nextProducts.push({
        id: nextId,
        name: r.name,
        sku: r.sku,
        cat,
        cost: rupeesToPaise(r.cost),
        price: rupeesToPaise(r.price),
        stock,
        min: Math.floor(Number(r.min)),
        rate: Number(r.rate),
        hsn: r.hsn,
        active: true,
      });
      if (stock > 0) {
        nextHistory.unshift({
          date: TODAY,
          product: r.name,
          type: 'PURCHASE',
          change: stock,
          after: stock,
          by: 'Ramesh',
          note: 'CSV import',
        });
      }
    });

    setCats(nextCats);
    setProducts(nextProducts);
    setHistory(nextHistory);
    setToast(
      `${goodRows.length} ${
        goodRows.length === 1 ? 'product imported.' : 'products imported.'
      }`
    );
  }

  function handleSaveCategory(oldName, newName) {
    if (oldName) {
      setCats((prev) => prev.map((c) => (c === oldName ? newName : c)));
      setProducts((prev) =>
        prev.map((p) => (p.cat === oldName ? { ...p, cat: newName } : p))
      );
    } else {
      setCats((prev) => [...prev, newName]);
    }
    setToast('Category saved.');
  }

  function handleDeleteCategory(cat, count) {
    if (count > 0) {
      setToast(`Move or edit its products first. ${cat} has ${count}.`);
      return;
    }
    setCats((prev) => prev.filter((c) => c !== cat));
    setToast('Category deleted.');
  }

  // --- Inventory & Purchases ---
  function handleAdjustStock(productId, change, reason) {
    const product = products.find((p) => p.id === productId);
    if (!product) return;

    const after = product.stock + change;
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, stock: after } : p))
    );
    setHistory((prev) => [
      {
        date: TODAY,
        product: product.name,
        type: 'ADJUSTMENT',
        change,
        after,
        by: 'Ramesh',
        note: reason,
      },
      ...prev,
    ]);
    setToast('Stock adjusted.');
  }

  function handleAddSupplier(supplier) {
    setSuppliers((prev) => [...prev, supplier]);
    setToast('Saved.');
  }

  function handleAddPurchase({ supplier, productId, qty, costPaise }) {
    const product = products.find((p) => p.id === productId);
    if (!product) return;

    const after = product.stock + qty;
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId ? { ...p, stock: after, cost: costPaise } : p
      )
    );
    setPurchases((prev) => [
      { date: TODAY, supplier, product: product.name, qty, cost: costPaise },
      ...prev,
    ]);
    setHistory((prev) => [
      {
        date: TODAY,
        product: product.name,
        type: 'PURCHASE',
        change: qty,
        after,
        by: 'Ramesh',
        note: supplier,
      },
      ...prev,
    ]);
    setToast('Purchase saved and stock added.');
  }

  // --- Billing & Invoices ---
  function handleSaveBill(bill) {
    let nextProducts = [...products];
    const nextHistory = [...history];

    bill.items.forEach((line) => {
      nextProducts = nextProducts.map((p) =>
        p.id === line.id ? { ...p, stock: p.stock - line.qty } : p
      );
      const updated = nextProducts.find((p) => p.id === line.id);
      nextHistory.unshift({
        date: TODAY,
        product: line.name,
        type: 'SALE',
        change: -line.qty,
        after: updated.stock,
        by: bill.by,
        note: bill.no,
      });
    });

    if (bill.newCustomer) {
      setCustomers((prev) => [...prev, bill.newCustomer]);
    }

    const newInvoice = {
      no: bill.no,
      date: TODAY,
      cust: bill.cust,
      items: bill.items,
      disc: bill.disc,
      total: bill.total,
      paid: bill.paid,
      method: bill.method,
      by: bill.by,
      status: 'ACTIVE',
    };

    setProducts(nextProducts);
    setHistory(nextHistory);
    setInvoices((prev) => [newInvoice, ...prev]);
    setToast('Invoice saved and stock updated.');
  }

  function handleCancelBill(invNo) {
    const inv = invoices.find((i) => i.no === invNo);
    if (!inv || inv.status === 'CANCELLED') return;

    let nextProducts = [...products];
    const nextHistory = [...history];

    getNetItems(inv)
      .filter((l) => l.qty > 0)
      .forEach((line) => {
        nextProducts = nextProducts.map((p) =>
          p.id === line.id ? { ...p, stock: p.stock + line.qty } : p
        );
        const updated = nextProducts.find((p) => p.id === line.id);
        nextHistory.unshift({
          date: TODAY,
          product: line.name,
          type: 'CANCEL',
          change: line.qty,
          after: updated.stock,
          by: 'Ramesh',
          note: inv.no,
        });
      });

    setProducts(nextProducts);
    setHistory(nextHistory);
    setInvoices((prev) =>
      prev.map((i) => (i.no === invNo ? { ...i, status: 'CANCELLED' } : i))
    );
    setToast('Bill cancelled and stock returned.');
  }

  // --- Customers, Ledger & Returns ---
  function handleAddCustomer(customer) {
    setCustomers((prev) => [...prev, customer]);
    setToast('Saved.');
  }

  function handleReceivePayment(custName, amountPaise, method) {
    let remaining = amountPaise;
    const paidMap = {};

    invoices
      .filter(
        (i) => i.status === 'ACTIVE' && i.cust === custName && getInvoiceDue(i) > 0
      )
      .sort((a, b) => a.date.localeCompare(b.date))
      .forEach((i) => {
        if (remaining <= 0) return;
        const pay = Math.min(remaining, getInvoiceDue(i));
        paidMap[i.no] = pay;
        remaining -= pay;
      });

    setInvoices((prev) =>
      prev.map((i) => (paidMap[i.no] ? { ...i, paid: i.paid + paidMap[i.no] } : i))
    );
    setPayments((prev) => [
      { date: TODAY, cust: custName, amount: amountPaise, method },
      ...prev,
    ]);
    setToast('Payment received.');
  }

  function handleReturnItem(invNo, lineIndex, qty, reason) {
    const inv = invoices.find((i) => i.no === invNo);
    if (!inv) return;
    const line = inv.items[lineIndex];
    const returnedBefore = line.ret || 0;
    const grossSub = inv.items.reduce((sum, l) => sum + l.price * l.qty, 0);
    const factor = grossSub > 0 ? inv.total / grossSub : 0;
    const amount = Math.round(qty * line.price * factor);
    const refund = Math.max(0, amount - getInvoiceDue(inv));

    const product = products.find((p) => p.id === line.id);
    const afterStock = product.stock + qty;

    setProducts((prev) =>
      prev.map((p) => (p.id === line.id ? { ...p, stock: afterStock } : p))
    );
    setInvoices((prev) =>
      prev.map((i) =>
        i.no !== invNo
          ? i
          : {
              ...i,
              returned: (i.returned || 0) + amount,
              paid: i.paid - refund,
              items: i.items.map((l, idx) =>
                idx === lineIndex ? { ...l, ret: returnedBefore + qty } : l
              ),
            }
      )
    );
    setReturns((prev) => [
      { date: TODAY, no: invNo, product: line.name, qty, amount, refund, reason },
      ...prev,
    ]);
    setHistory((prev) => [
      {
        date: TODAY,
        product: line.name,
        type: 'RETURN',
        change: qty,
        after: afterStock,
        by: 'Ramesh',
        note: invNo,
      },
      ...prev,
    ]);
    setToast(`Return saved. Stock updated, refund ${formatRupees(refund)}.`);
  }

  // --- Expenses, Staff & Settings ---
  function handleAddExpense(expense) {
    setExpenses((prev) => [{ date: TODAY, ...expense }, ...prev]);
    setToast('Expense saved.');
  }

  function handleAddStaff({ name, email }) {
    setStaff((prev) => [...prev, { name, email, role: 'Staff', active: true }]);
    setToast('Staff added. Demo password: staff123');
  }

  function handleToggleStaff(email) {
    setStaff((prev) =>
      prev.map((u) => (u.email === email ? { ...u, active: !u.active } : u))
    );
  }

  function handleSaveShop(nextShop) {
    setShop(nextShop);
    setToast('Settings saved.');
  }

  const homePath =
    user && user.role === 'Staff' ? '/billing' : '/dashboard';

  const layoutProps = {
    user,
    onLogout: handleLogout,
    jumpOpen,
    setJumpOpen,
    toast,
    onCloseToast: () => setToast(''),
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            user ? (
              <Navigate to={homePath} replace />
            ) : (
              <LoginPage onLogin={handleLogin} error={loginError} />
            )
          }
        />

        <Route
          path="/"
          element={<Navigate to={user ? homePath : '/login'} replace />}
        />

        <Route
          path="/dashboard"
          element={
            <ProtectedPage user={user} pageKey="dashboard" layoutProps={layoutProps}>
              <DashboardPage
                products={products}
                invoices={invoices}
                customers={customers}
              />
            </ProtectedPage>
          }
        />

        <Route
          path="/reports"
          element={
            <ProtectedPage user={user} pageKey="reports" layoutProps={layoutProps}>
              <ReportsPage
                products={products}
                invoices={invoices}
                expenses={expenses}
                shop={shop}
              />
            </ProtectedPage>
          }
        />

        <Route
          path="/billing"
          element={
            <ProtectedPage user={user} pageKey="billing" layoutProps={layoutProps}>
              <BillingPage
                products={products}
                cats={cats}
                invoices={invoices}
                customers={customers}
                shop={shop}
                user={user}
                onSaveBill={handleSaveBill}
              />
            </ProtectedPage>
          }
        />

        <Route
          path="/invoices"
          element={
            <ProtectedPage user={user} pageKey="invoices" layoutProps={layoutProps}>
              <InvoicesPage user={user} invoices={invoices} shop={shop} />
            </ProtectedPage>
          }
        />

        <Route
          path="/invoices/*"
          element={
            <ProtectedPage user={user} pageKey="invoices" layoutProps={layoutProps}>
              <InvoiceDetailPage
                user={user}
                invoices={invoices}
                shop={shop}
                customers={customers}
                onCancelBill={handleCancelBill}
              />
            </ProtectedPage>
          }
        />

        <Route
          path="/products"
          element={
            <ProtectedPage user={user} pageKey="products" layoutProps={layoutProps}>
              <ProductsPage
                user={user}
                products={products}
                cats={cats}
                shop={shop}
                onSaveProduct={handleSaveProduct}
                onToggleProduct={handleToggleProduct}
                onImportProducts={handleImportProducts}
              />
            </ProtectedPage>
          }
        />

        <Route
          path="/categories"
          element={
            <ProtectedPage user={user} pageKey="categories" layoutProps={layoutProps}>
              <CategoriesPage
                cats={cats}
                products={products}
                shop={shop}
                onSaveCategory={handleSaveCategory}
                onDeleteCategory={handleDeleteCategory}
              />
            </ProtectedPage>
          }
        />

        <Route
          path="/inventory"
          element={
            <ProtectedPage user={user} pageKey="inventory" layoutProps={layoutProps}>
              <InventoryPage
                products={products}
                shop={shop}
                onAdjustStock={handleAdjustStock}
              />
            </ProtectedPage>
          }
        />

        <Route
          path="/history"
          element={
            <ProtectedPage user={user} pageKey="history" layoutProps={layoutProps}>
              <HistoryPage history={history} shop={shop} />
            </ProtectedPage>
          }
        />

        <Route
          path="/suppliers"
          element={
            <ProtectedPage user={user} pageKey="suppliers" layoutProps={layoutProps}>
              <SuppliersPage
                suppliers={suppliers}
                purchases={purchases}
                shop={shop}
                onAddSupplier={handleAddSupplier}
              />
            </ProtectedPage>
          }
        />

        <Route
          path="/purchases"
          element={
            <ProtectedPage user={user} pageKey="purchases" layoutProps={layoutProps}>
              <PurchasesPage
                purchases={purchases}
                suppliers={suppliers}
                products={products}
                shop={shop}
                onAddPurchase={handleAddPurchase}
              />
            </ProtectedPage>
          }
        />

        <Route
          path="/customers"
          element={
            <ProtectedPage user={user} pageKey="customers" layoutProps={layoutProps}>
              <CustomersPage
                customers={customers}
                invoices={invoices}
                shop={shop}
                onAddCustomer={handleAddCustomer}
              />
            </ProtectedPage>
          }
        />

        <Route
          path="/ledger"
          element={
            <ProtectedPage user={user} pageKey="ledger" layoutProps={layoutProps}>
              <LedgerPage
                customers={customers}
                invoices={invoices}
                payments={payments}
                shop={shop}
                onReceivePayment={handleReceivePayment}
              />
            </ProtectedPage>
          }
        />

        <Route
          path="/returns"
          element={
            <ProtectedPage user={user} pageKey="returns" layoutProps={layoutProps}>
              <ReturnsPage
                invoices={invoices}
                returns={returns}
                onReturnItem={handleReturnItem}
              />
            </ProtectedPage>
          }
        />

        <Route
          path="/imei"
          element={
            <ProtectedPage user={user} pageKey="imei" layoutProps={layoutProps}>
              <ImeiPage invoices={invoices} />
            </ProtectedPage>
          }
        />

        <Route
          path="/expenses"
          element={
            <ProtectedPage user={user} pageKey="expenses" layoutProps={layoutProps}>
              <ExpensesPage
                expenses={expenses}
                invoices={invoices}
                shop={shop}
                onAddExpense={handleAddExpense}
              />
            </ProtectedPage>
          }
        />

        <Route
          path="/staff"
          element={
            <ProtectedPage user={user} pageKey="staff" layoutProps={layoutProps}>
              <StaffPage
                staff={staff}
                shop={shop}
                onAddStaff={handleAddStaff}
                onToggleStaff={handleToggleStaff}
              />
            </ProtectedPage>
          }
        />

        <Route
          path="/settings"
          element={
            <ProtectedPage user={user} pageKey="settings" layoutProps={layoutProps}>
              <SettingsPage shop={shop} onSaveShop={handleSaveShop} />
            </ProtectedPage>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedPage user={user} pageKey="profile" layoutProps={layoutProps}>
              <ProfilePage user={user} shop={shop} />
            </ProtectedPage>
          }
        />

        <Route
          path="*"
          element={<Navigate to={user ? homePath : '/login'} replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
