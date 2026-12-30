import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import BottomTabBar from './components/BottomTabBar';
import PageJumpModal from './components/PageJumpModal';
import Toast from './components/Toast';

import LoginPage from './pages/LoginPage';
import HqOverviewPage from './pages/HqOverviewPage';
import HqBranchesPage from './pages/HqBranchesPage';
import HqStaffActivityPage from './pages/HqStaffActivityPage';
import HqCustomersPage from './pages/HqCustomersPage';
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
  DEFAULT_CATS,
  createNewBranch,
  createStarterProducts,
} from './data/demoData';
import { HQ_KEYS, canAccessPage, getRoleLabel } from './data/navItems';
import { getInvoiceDue, getNetItems, getToday } from './utils/billing';
import { formatRupees, rupeesToPaise } from './utils/money';
import {
  STORAGE_PREFIX,
  loadSaved,
  loadSession,
  makeId,
  saveData,
  saveSession,
} from './utils/storage';

// Shared layout shell for all signed-in pages.
function AppLayout({
  user,
  shop,
  branches,
  selectedBranchId,
  onSelectBranch,
  theme,
  onToggleTheme,
  onLogout,
  jumpOpen,
  setJumpOpen,
  toast,
  onCloseToast,
  children,
}) {
  return (
    <div className="app">
      <Sidebar user={user} shop={shop} onLogout={onLogout} />

      <div className="body">
        <Header
          user={user}
          shop={shop}
          branches={branches}
          selectedBranchId={selectedBranchId}
          onSelectBranch={onSelectBranch}
          onOpenSearch={() => setJumpOpen(true)}
          theme={theme}
          onToggleTheme={onToggleTheme}
        />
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

// Guard wrapper: enforces login, role access, and ensures branch pages have an active branch.
function ProtectedPage({ user, shop, pageKey, layoutProps, children }) {
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (!canAccessPage(user.role, pageKey)) {
    const fallback = user.role === 'Staff' ? '/billing' : '/dashboard';
    return <Navigate to={fallback} replace />;
  }
  // If Main Admin has no branches created yet and tries to open a shop page, send to HQ.
  if (
    user.role === 'MainAdmin' &&
    !shop &&
    !HQ_KEYS.includes(pageKey) &&
    pageKey !== 'profile'
  ) {
    return <Navigate to="/hq" replace />;
  }
  return <AppLayout key={user.id} {...layoutProps}>{children}</AppLayout>;
}

function App() {
  // Multi-branch data persisted in localStorage.
  // Every branch record has its own branchId so no branch can see another branch's data.
  const [branches, setBranches] = useState(() => loadSaved('branches', []));
  const [users, setUsers] = useState(() => loadSaved('users', []));
  // Logged-in user id & MainAdmin selected branch live in sessionStorage per tab.
  const [currentUserId, setCurrentUserId] = useState(() =>
    loadSession('currentUserId', null)
  );
  const [selectedBranchId, setSelectedBranchId] = useState(() =>
    loadSession('selectedBranchId', null)
  );

  const [products, setProducts] = useState(() => loadSaved('products', []));
  const [invoices, setInvoices] = useState(() => loadSaved('invoices', []));
  const [customers, setCustomers] = useState(() => loadSaved('customers', []));
  const [suppliers, setSuppliers] = useState(() => loadSaved('suppliers', []));
  const [purchases, setPurchases] = useState(() => loadSaved('purchases', []));
  const [history, setHistory] = useState(() => loadSaved('history', []));
  const [returns, setReturns] = useState(() => loadSaved('returns', []));
  const [payments, setPayments] = useState(() => loadSaved('payments', []));
  const [expenses, setExpenses] = useState(() => loadSaved('expenses', []));

  const [theme, setTheme] = useState(() => loadSaved('theme', 'light'));
  const [loginError, setLoginError] = useState('');
  const [jumpOpen, setJumpOpen] = useState(false);
  const [toast, setToast] = useState('');

  // Apply and persist light/dark theme.
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    saveData('theme', theme);
  }, [theme]);

  function handleToggleTheme() {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }

  // Persist data to localStorage and active login session to sessionStorage.
  useEffect(() => { saveData('branches', branches); }, [branches]);
  useEffect(() => { saveData('users', users); }, [users]);
  useEffect(() => { saveSession('currentUserId', currentUserId); }, [currentUserId]);
  useEffect(() => { saveSession('selectedBranchId', selectedBranchId); }, [selectedBranchId]);
  useEffect(() => {
    try {
      localStorage.removeItem(STORAGE_PREFIX + 'currentUserId');
    } catch {
      // Ignore storage errors.
    }
  }, []);
  useEffect(() => { saveData('products', products); }, [products]);
  useEffect(() => { saveData('invoices', invoices); }, [invoices]);
  useEffect(() => { saveData('customers', customers); }, [customers]);
  useEffect(() => { saveData('suppliers', suppliers); }, [suppliers]);
  useEffect(() => { saveData('purchases', purchases); }, [purchases]);
  useEffect(() => { saveData('history', history); }, [history]);
  useEffect(() => { saveData('returns', returns); }, [returns]);
  useEffect(() => { saveData('payments', payments); }, [payments]);
  useEffect(() => { saveData('expenses', expenses); }, [expenses]);

  // Keep shared branch data synchronized if another browser tab makes an update,
  // while keeping each tab strictly locked to its own logged-in user/branch.
  useEffect(() => {
    function handleStorage(e) {
      if (!e.key || !e.key.startsWith(STORAGE_PREFIX) || e.newValue === null) return;
      try {
        const parsed = JSON.parse(e.newValue);
        const key = e.key.slice(STORAGE_PREFIX.length);
        if (key === 'branches') setBranches(parsed);
        else if (key === 'users') setUsers(parsed);
        else if (key === 'products') setProducts(parsed);
        else if (key === 'invoices') setInvoices(parsed);
        else if (key === 'customers') setCustomers(parsed);
        else if (key === 'suppliers') setSuppliers(parsed);
        else if (key === 'purchases') setPurchases(parsed);
        else if (key === 'history') setHistory(parsed);
        else if (key === 'returns') setReturns(parsed);
        else if (key === 'payments') setPayments(parsed);
        else if (key === 'expenses') setExpenses(parsed);
      } catch {
        // Ignore malformed storage values.
      }
    }
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  // Derive active user (must still exist and be active) and active branch context.
  const matchedUser = currentUserId
    ? users.find((u) => u.id === currentUserId && u.active) || null
    : null;
  const isMainAdmin = Boolean(matchedUser && matchedUser.role === 'MainAdmin');
  const activeShop = isMainAdmin
    ? branches.find((b) => b.id === selectedBranchId) || branches[0] || null
    : matchedUser
    ? branches.find((b) => b.id === matchedUser.branchId) || null
    : null;
  const user = matchedUser && (isMainAdmin || activeShop) ? matchedUser : null;
  const branchId = activeShop ? activeShop.id : null;

  // Strictly filter ALL data to the currently logged-in user's branch.
  const inBranch = (item) => Boolean(branchId && item.branchId === branchId);
  const branchCats = activeShop ? activeShop.cats : [];
  const branchProducts = products.filter(inBranch);
  const branchInvoices = invoices.filter(inBranch);
  const branchCustomers = customers.filter(inBranch);
  const branchSuppliers = suppliers.filter(inBranch);
  const branchPurchases = purchases.filter(inBranch);
  const branchHistory = history.filter(inBranch);
  const branchReturns = returns.filter(inBranch);
  const branchPayments = payments.filter(inBranch);
  const branchExpenses = expenses.filter(inBranch);
  const branchStaff = users.filter(inBranch);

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

  // --- Auth, Main Admin & Branch Registration ---
  function handleCreateBranch({ shopName, address, loadSampleProducts }) {
    const newBranchId = makeId('br');
    const newBranch = createNewBranch(newBranchId, shopName, address);
    setBranches((prev) => [...prev, newBranch]);

    if (loadSampleProducts) {
      const nextId = Math.max(0, ...products.map((p) => p.id)) + 1;
      const starter = createStarterProducts(newBranchId, nextId, newBranch.tax);
      setProducts((prev) => [...prev, ...starter]);
    }

    setSelectedBranchId(newBranchId);
    setToast(`Branch "${newBranch.name}" created.`);
    return newBranchId;
  }

  function handleDeleteBranch(targetBranchId) {
    if (!user || user.role !== 'MainAdmin') return;
    const target = branches.find((b) => b.id === targetBranchId);
    if (!target) return;

    const remainingBranches = branches.filter((b) => b.id !== targetBranchId);
    const keepOther = (item) => item.branchId !== targetBranchId;

    setBranches(remainingBranches);
    setUsers((prev) =>
      prev.filter((u) => u.role === 'MainAdmin' || u.branchId !== targetBranchId)
    );
    setProducts((prev) => prev.filter(keepOther));
    setInvoices((prev) => prev.filter(keepOther));
    setCustomers((prev) => prev.filter(keepOther));
    setSuppliers((prev) => prev.filter(keepOther));
    setPurchases((prev) => prev.filter(keepOther));
    setHistory((prev) => prev.filter(keepOther));
    setReturns((prev) => prev.filter(keepOther));
    setPayments((prev) => prev.filter(keepOther));
    setExpenses((prev) => prev.filter(keepOther));

    if (selectedBranchId === targetBranchId) {
      setSelectedBranchId(remainingBranches[0] ? remainingBranches[0].id : null);
    }

    setToast(`Branch "${target.name}" removed.`);
  }

  function handleRegister({
    accountType,
    shopName,
    address,
    name,
    email,
    password,
    loadSampleProducts,
  }) {
    const cleanEmail = email.trim().toLowerCase();
    if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      setLoginError('This email is already registered. Please sign in instead.');
      return;
    }

    if (accountType === 'MainAdmin') {
      const ownerUser = {
        id: makeId('usr'),
        branchId: null,
        name,
        email: cleanEmail,
        password,
        role: 'MainAdmin',
        active: true,
      };
      setUsers((prev) => [...prev, ownerUser]);
      setCurrentUserId(ownerUser.id);
      setSelectedBranchId(branches[0] ? branches[0].id : null);
      setLoginError('');
      setToast(`Main Admin account created. Welcome, ${name}!`);
      return;
    }

    const newBranchId = makeId('br');
    const newBranch = createNewBranch(newBranchId, shopName, address);
    const newUser = {
      id: makeId('usr'),
      branchId: newBranchId,
      name,
      email: cleanEmail,
      password,
      role: 'Admin',
      active: true,
    };

    setBranches((prev) => [...prev, newBranch]);
    setUsers((prev) => [...prev, newUser]);

    if (loadSampleProducts) {
      const nextId = Math.max(0, ...products.map((p) => p.id)) + 1;
      const starter = createStarterProducts(newBranchId, nextId, newBranch.tax);
      setProducts((prev) => [...prev, ...starter]);
    }

    setCurrentUserId(newUser.id);
    setSelectedBranchId(newBranchId);
    setLoginError('');
    setToast(`Branch "${newBranch.name}" created. Welcome, ${name}!`);
  }

  function handleLoadStarterProducts() {
    if (!branchId || !user || user.role === 'Staff') return;
    const nextId = Math.max(0, ...products.map((p) => p.id)) + 1;
    const starter = createStarterProducts(branchId, nextId, activeShop.tax);

    // Ensure all starter categories exist in the current branch.
    const nextCats = [...branchCats];
    DEFAULT_CATS.forEach((cat) => {
      if (!nextCats.some((c) => c.toLowerCase() === cat.toLowerCase())) {
        nextCats.push(cat);
      }
    });

    setBranches((prev) =>
      prev.map((b) => (b.id === branchId ? { ...b, cats: nextCats } : b))
    );
    setProducts((prev) => [...prev, ...starter]);
    setToast(`${starter.length} starter products added to ${activeShop.name}.`);
  }

  function handleLogin(email, pass) {
    const cleanEmail = email.trim().toLowerCase();
    const account = users.find((u) => u.email.toLowerCase() === cleanEmail);

    if (!account) {
      setLoginError('No account found with this email. Please register first.');
      return;
    }
    if (!account.active) {
      setLoginError('This account is inactive. Contact your branch Manager.');
      return;
    }
    if (account.password !== pass) {
      setLoginError('Wrong password. Please try again.');
      return;
    }

    setCurrentUserId(account.id);
    setLoginError('');
    setToast('');
  }

  function handleLogout() {
    setCurrentUserId(null);
    setSelectedBranchId(null);
    setJumpOpen(false);
    setToast('');
  }

  // --- Products & Categories (branch-scoped) ---
  function handleSaveProduct(editingId, data) {
    if (!branchId) return;

    // Automatically add a newly created category to this branch when entered inside the product form.
    const catExists = branchCats.some(
      (c) => c.toLowerCase() === data.cat.toLowerCase()
    );
    if (!catExists && data.cat) {
      setBranches((prev) =>
        prev.map((b) =>
          b.id === branchId ? { ...b, cats: [...b.cats, data.cat] } : b
        )
      );
    }

    if (editingId) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === editingId && p.branchId === branchId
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
          branchId,
          ...data,
          rate: Number(activeShop.tax) || 18,
          active: true,
        },
      ]);
    }

    setToast(
      catExists
        ? 'Product saved.'
        : `Product saved in new category "${data.cat}".`
    );
  }

  function handleToggleProduct(id) {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === id && p.branchId === branchId ? { ...p, active: !p.active } : p
      )
    );
  }

  function handleImportProducts(goodRows) {
    if (!branchId) return;
    const nextCats = [...branchCats];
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
        branchId,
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
          branchId,
          date: getToday(),
          product: r.name,
          type: 'PURCHASE',
          change: stock,
          after: stock,
          by: user.name,
          byUserId: user.id,
          note: 'CSV import',
        });
      }
    });

    setBranches((prev) =>
      prev.map((b) => (b.id === branchId ? { ...b, cats: nextCats } : b))
    );
    setProducts(nextProducts);
    setHistory(nextHistory);
    setToast(
      `${goodRows.length} ${
        goodRows.length === 1 ? 'product imported.' : 'products imported.'
      }`
    );
  }

  function handleSaveCategory(oldName, newName) {
    if (!branchId) return;
    if (oldName) {
      setBranches((prev) =>
        prev.map((b) =>
          b.id === branchId
            ? { ...b, cats: b.cats.map((c) => (c === oldName ? newName : c)) }
            : b
        )
      );
      setProducts((prev) =>
        prev.map((p) =>
          p.branchId === branchId && p.cat === oldName ? { ...p, cat: newName } : p
        )
      );
    } else {
      setBranches((prev) =>
        prev.map((b) =>
          b.id === branchId ? { ...b, cats: [...b.cats, newName] } : b
        )
      );
    }
    setToast('Category saved.');
  }

  function handleDeleteCategory(cat, count) {
    if (count > 0) {
      setToast(`Move or edit its products first. ${cat} has ${count}.`);
      return;
    }
    setBranches((prev) =>
      prev.map((b) =>
        b.id === branchId
          ? { ...b, cats: b.cats.filter((c) => c !== cat) }
          : b
      )
    );
    setToast('Category deleted.');
  }

  // --- Inventory & Purchases (branch-scoped) ---
  function handleAdjustStock(productId, change, reason) {
    const product = branchProducts.find((p) => p.id === productId);
    if (!product) return;

    const after = product.stock + change;
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId && p.branchId === branchId ? { ...p, stock: after } : p
      )
    );
    setHistory((prev) => [
      {
        branchId,
        date: getToday(),
        product: product.name,
        type: 'ADJUSTMENT',
        change,
        after,
        by: user.name,
        byUserId: user.id,
        note: reason,
      },
      ...prev,
    ]);
    setToast('Stock adjusted.');
  }

  function handleAddSupplier(supplier) {
    setSuppliers((prev) => [...prev, { ...supplier, branchId }]);
    setToast('Saved.');
  }

  function handleAddPurchase({ supplier, productName, qty, costPaise }) {
    const cleanName = String(productName || '').trim();
    if (!cleanName) return;

    const existing = branchProducts.find(
      (p) => p.name.toLowerCase() === cleanName.toLowerCase()
    );

    if (existing) {
      const after = existing.stock + qty;
      setProducts((prev) =>
        prev.map((p) =>
          p.id === existing.id && p.branchId === branchId
            ? { ...p, stock: after, cost: costPaise }
            : p
        )
      );
      setPurchases((prev) => [
        { branchId, date: getToday(), supplier, product: existing.name, qty, cost: costPaise },
        ...prev,
      ]);
      setHistory((prev) => [
        {
          branchId,
          date: getToday(),
          product: existing.name,
          type: 'PURCHASE',
          change: qty,
          after,
          by: user.name,
          byUserId: user.id,
          note: supplier,
        },
        ...prev,
      ]);
      setToast('Purchase saved and stock updated.');
      return;
    }

    // New/typed product name not yet in Products catalog: save purchase & log history cleanly.
    setPurchases((prev) => [
      { branchId, date: getToday(), supplier, product: cleanName, qty, cost: costPaise },
      ...prev,
    ]);
    setHistory((prev) => [
      {
        branchId,
        date: getToday(),
        product: cleanName,
        type: 'PURCHASE',
        change: qty,
        after: qty,
        by: user.name,
        byUserId: user.id,
        note: supplier,
      },
      ...prev,
    ]);
    setToast('Purchase saved.');
  }

  // --- Billing & Invoices (branch-scoped) ---
  function handleSaveBill(bill) {
    let nextProducts = [...products];
    const nextHistory = [...history];

    bill.items.forEach((line) => {
      nextProducts = nextProducts.map((p) =>
        p.id === line.id && p.branchId === branchId
          ? { ...p, stock: p.stock - line.qty }
          : p
      );
      const updated = nextProducts.find(
        (p) => p.id === line.id && p.branchId === branchId
      );
      nextHistory.unshift({
        branchId,
        date: getToday(),
        product: line.name,
        type: 'SALE',
        change: -line.qty,
        after: updated ? updated.stock : 0,
        by: bill.by,
        byUserId: user.id,
        note: bill.no,
      });
    });

    if (bill.newCustomer) {
      setCustomers((prev) => [...prev, { ...bill.newCustomer, branchId }]);
    }

    const newInvoice = {
      branchId,
      no: bill.no,
      date: getToday(),
      cust: bill.cust,
      items: bill.items,
      disc: bill.disc,
      total: bill.total,
      paid: bill.paid,
      method: bill.method,
      by: bill.by,
      byUserId: user.id,
      status: 'ACTIVE',
    };

    setProducts(nextProducts);
    setHistory(nextHistory);
    setInvoices((prev) => [newInvoice, ...prev]);
    setToast('Invoice saved and stock updated.');
  }

  function handleCancelBill(invNo) {
    const inv = branchInvoices.find((i) => i.no === invNo);
    if (!inv || inv.status === 'CANCELLED') return;

    let nextProducts = [...products];
    const nextHistory = [...history];

    getNetItems(inv)
      .filter((l) => l.qty > 0)
      .forEach((line) => {
        nextProducts = nextProducts.map((p) =>
          p.id === line.id && p.branchId === branchId
            ? { ...p, stock: p.stock + line.qty }
            : p
        );
        const updated = nextProducts.find(
          (p) => p.id === line.id && p.branchId === branchId
        );
        nextHistory.unshift({
          branchId,
          date: getToday(),
          product: line.name,
          type: 'CANCEL',
          change: line.qty,
          after: updated ? updated.stock : 0,
          by: user.name,
          byUserId: user.id,
          note: inv.no,
        });
      });

    setProducts(nextProducts);
    setHistory(nextHistory);
    setInvoices((prev) =>
      prev.map((i) =>
        i.no === invNo && i.branchId === branchId ? { ...i, status: 'CANCELLED' } : i
      )
    );
    setToast('Bill cancelled and stock returned.');
  }

  // --- Customers, Ledger & Returns (branch-scoped) ---
  function handleAddCustomer(customer) {
    setCustomers((prev) => [...prev, { ...customer, branchId }]);
    setToast('Saved.');
  }

  function handleReceivePayment(custName, amountPaise, method) {
    let remaining = amountPaise;
    const paidMap = {};

    branchInvoices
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
      prev.map((i) =>
        i.branchId === branchId && paidMap[i.no]
          ? { ...i, paid: i.paid + paidMap[i.no] }
          : i
      )
    );
    setPayments((prev) => [
      { branchId, date: getToday(), cust: custName, amount: amountPaise, method },
      ...prev,
    ]);
    setToast('Payment received.');
  }

  function handleReturnItem(
    invNo,
    lineIndex,
    qty,
    reason,
    customRefundPaise,
    targetBranchId
  ) {
    const activeBId = targetBranchId || branchId;
    const inv = invoices.find((i) => i.no === invNo && i.branchId === activeBId);
    if (!inv) return;
    const line = inv.items[lineIndex];
    const returnedBefore = line.ret || 0;
    const grossSub = inv.items.reduce((sum, l) => sum + l.price * l.qty, 0);
    const factor = grossSub > 0 ? inv.total / grossSub : 0;
    const amount = Math.round(qty * line.price * factor);
    const suggestedRefund = Math.max(0, amount - getInvoiceDue(inv));
    const rawRefund =
      typeof customRefundPaise === 'number' && !Number.isNaN(customRefundPaise)
        ? customRefundPaise
        : suggestedRefund;
    const refund = Math.max(0, Math.min(rawRefund, inv.paid));

    const product = products.find(
      (p) => p.id === line.id && p.branchId === activeBId
    );
    const afterStock = (product ? product.stock : 0) + qty;
    const doneBy =
      user.role === 'MainAdmin' ? `${user.name} (Main Admin)` : user.name;

    setProducts((prev) =>
      prev.map((p) =>
        p.id === line.id && p.branchId === activeBId
          ? { ...p, stock: afterStock }
          : p
      )
    );
    setInvoices((prev) =>
      prev.map((i) =>
        i.no !== invNo || i.branchId !== activeBId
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
      {
        branchId: activeBId,
        date: getToday(),
        no: invNo,
        product: line.name,
        qty,
        amount,
        refund,
        reason,
        by: doneBy,
        byUserId: user.id,
      },
      ...prev,
    ]);
    setHistory((prev) => [
      {
        branchId: activeBId,
        date: getToday(),
        product: line.name,
        type: 'RETURN',
        change: qty,
        after: afterStock,
        by: doneBy,
        byUserId: user.id,
        note: invNo,
      },
      ...prev,
    ]);
    setToast(`Return saved. Stock updated, refund ${formatRupees(refund)}.`);
  }

  // --- Expenses, Staff / Admins & Settings (branch-scoped) ---
  function handleAddExpense(expense) {
    setExpenses((prev) => [{ branchId, date: getToday(), ...expense }, ...prev]);
    setToast('Expense saved.');
  }

  function handleAddStaff({ name, email, role, password }) {
    if (!user || user.role === 'Staff' || !branchId) {
      return { error: 'Only branch Manager or Main Admin can add accounts.' };
    }
    const cleanEmail = email.trim().toLowerCase();
    // Always read latest saved users too, so cross-tab duplicates are prevented safely.
    const latestUsers = loadSaved('users', users);
    if (latestUsers.some((u) => u.email.toLowerCase() === cleanEmail)) {
      return { error: 'This email is already in use. Choose a different login email.' };
    }

    const newAccount = {
      id: makeId('usr'),
      branchId,
      name,
      email: cleanEmail,
      password,
      role,
      active: true,
    };

    setUsers((prev) => [...prev, newAccount]);
    setToast(`${getRoleLabel(role)} account created for ${activeShop.name}.`);
    return { ok: true };
  }

  function handleToggleStaff(targetId) {
    if (!user || user.role === 'Staff' || targetId === user.id) return;
    setUsers((prev) =>
      prev.map((u) =>
        u.id === targetId && u.branchId === branchId
          ? { ...u, active: !u.active }
          : u
      )
    );
  }

  function handleDeleteStaff(targetId) {
    if (!user || user.role === 'Staff' || targetId === user.id) return;
    const target = branchStaff.find((u) => u.id === targetId);
    if (!target) return;
    setUsers((prev) =>
      prev.filter((u) => !(u.id === targetId && u.branchId === branchId))
    );
    setToast(`Account "${target.name}" deleted.`);
  }

  function handleSaveShop(nextShop) {
    if (!branchId) return;
    setBranches((prev) =>
      prev.map((b) =>
        b.id === branchId ? { ...b, ...nextShop, cats: b.cats } : b
      )
    );
    setToast('Settings saved.');
  }

  const homePath = user
    ? user.role === 'MainAdmin'
      ? '/hq'
      : user.role === 'Staff'
      ? '/billing'
      : '/dashboard'
    : '/login';

  const layoutProps = {
    user,
    shop: activeShop,
    branches,
    selectedBranchId: activeShop ? activeShop.id : '',
    onSelectBranch: (id) => setSelectedBranchId(id),
    theme,
    onToggleTheme: handleToggleTheme,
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
              <LoginPage
                onLogin={handleLogin}
                onRegister={handleRegister}
                error={loginError}
                clearError={() => setLoginError('')}
                theme={theme}
                onToggleTheme={handleToggleTheme}
              />
            )
          }
        />

        <Route
          path="/"
          element={<Navigate to={user ? homePath : '/login'} replace />}
        />

        {/* --- Main Admin HQ Routes (strictly MainAdmin only) --- */}
        <Route
          path="/hq"
          element={
            <ProtectedPage user={user} shop={activeShop} pageKey="hq" layoutProps={layoutProps}>
              <HqOverviewPage
                branches={branches}
                users={users}
                products={products}
                invoices={invoices}
                customers={customers}
                onSelectBranch={(id) => setSelectedBranchId(id)}
                onCreateBranch={handleCreateBranch}
                onDeleteBranch={handleDeleteBranch}
              />
            </ProtectedPage>
          }
        />

        <Route
          path="/hq/branches"
          element={
            <ProtectedPage user={user} shop={activeShop} pageKey="hq-branches" layoutProps={layoutProps}>
              <HqBranchesPage
                branches={branches}
                users={users}
                products={products}
                invoices={invoices}
                customers={customers}
                selectedBranchId={activeShop ? activeShop.id : null}
                onSelectBranch={(id) => setSelectedBranchId(id)}
                onCreateBranch={handleCreateBranch}
                onDeleteBranch={handleDeleteBranch}
              />
            </ProtectedPage>
          }
        />

        <Route
          path="/hq/staff-activity"
          element={
            <ProtectedPage user={user} shop={activeShop} pageKey="hq-staff" layoutProps={layoutProps}>
              <HqStaffActivityPage
                branches={branches}
                users={users}
                invoices={invoices}
                history={history}
                returns={returns}
              />
            </ProtectedPage>
          }
        />

        <Route
          path="/hq/customers"
          element={
            <ProtectedPage user={user} shop={activeShop} pageKey="hq-customers" layoutProps={layoutProps}>
              <HqCustomersPage
                branches={branches}
                customers={customers}
                invoices={invoices}
                onSelectBranch={(id) => setSelectedBranchId(id)}
              />
            </ProtectedPage>
          }
        />

        <Route
          path="/dashboard"
          element={
            <ProtectedPage user={user} shop={activeShop} pageKey="dashboard" layoutProps={layoutProps}>
              <DashboardPage
                products={branchProducts}
                invoices={branchInvoices}
                customers={branchCustomers}
                shop={activeShop}
              />
            </ProtectedPage>
          }
        />

        <Route
          path="/reports"
          element={
            <ProtectedPage user={user} shop={activeShop} pageKey="reports" layoutProps={layoutProps}>
              <ReportsPage
                products={branchProducts}
                invoices={branchInvoices}
                expenses={branchExpenses}
                shop={activeShop}
              />
            </ProtectedPage>
          }
        />

        <Route
          path="/billing"
          element={
            <ProtectedPage user={user} shop={activeShop} pageKey="billing" layoutProps={layoutProps}>
              <BillingPage
                products={branchProducts}
                cats={branchCats}
                invoices={branchInvoices}
                customers={branchCustomers}
                shop={activeShop}
                user={user}
                onSaveBill={handleSaveBill}
                onLoadStarterProducts={handleLoadStarterProducts}
              />
            </ProtectedPage>
          }
        />

        <Route
          path="/invoices"
          element={
            <ProtectedPage user={user} shop={activeShop} pageKey="invoices" layoutProps={layoutProps}>
              <InvoicesPage
                user={user}
                invoices={isMainAdmin ? invoices : branchInvoices}
                shop={activeShop}
                branches={branches}
                onSelectBranch={(id) => setSelectedBranchId(id)}
              />
            </ProtectedPage>
          }
        />

        <Route
          path="/invoices/*"
          element={
            <ProtectedPage user={user} shop={activeShop} pageKey="invoices" layoutProps={layoutProps}>
              <InvoiceDetailPage
                user={user}
                invoices={branchInvoices}
                shop={activeShop}
                customers={branchCustomers}
                onCancelBill={handleCancelBill}
              />
            </ProtectedPage>
          }
        />

        <Route
          path="/products"
          element={
            <ProtectedPage user={user} shop={activeShop} pageKey="products" layoutProps={layoutProps}>
              <ProductsPage
                user={user}
                products={branchProducts}
                cats={branchCats}
                shop={activeShop}
                onSaveProduct={handleSaveProduct}
                onToggleProduct={handleToggleProduct}
                onImportProducts={handleImportProducts}
                onLoadStarterProducts={handleLoadStarterProducts}
              />
            </ProtectedPage>
          }
        />

        <Route
          path="/categories"
          element={
            <ProtectedPage user={user} shop={activeShop} pageKey="categories" layoutProps={layoutProps}>
              <CategoriesPage
                cats={branchCats}
                products={branchProducts}
                shop={activeShop}
                onSaveCategory={handleSaveCategory}
                onDeleteCategory={handleDeleteCategory}
              />
            </ProtectedPage>
          }
        />

        <Route
          path="/inventory"
          element={
            <ProtectedPage user={user} shop={activeShop} pageKey="inventory" layoutProps={layoutProps}>
              <InventoryPage
                products={branchProducts}
                shop={activeShop}
                onAdjustStock={handleAdjustStock}
              />
            </ProtectedPage>
          }
        />

        <Route
          path="/history"
          element={
            <ProtectedPage user={user} shop={activeShop} pageKey="history" layoutProps={layoutProps}>
              <HistoryPage history={branchHistory} shop={activeShop} />
            </ProtectedPage>
          }
        />

        <Route
          path="/suppliers"
          element={
            <ProtectedPage user={user} shop={activeShop} pageKey="suppliers" layoutProps={layoutProps}>
              <SuppliersPage
                suppliers={branchSuppliers}
                purchases={branchPurchases}
                shop={activeShop}
                onAddSupplier={handleAddSupplier}
              />
            </ProtectedPage>
          }
        />

        <Route
          path="/purchases"
          element={
            <ProtectedPage user={user} shop={activeShop} pageKey="purchases" layoutProps={layoutProps}>
              <PurchasesPage
                purchases={branchPurchases}
                suppliers={branchSuppliers}
                products={branchProducts}
                shop={activeShop}
                onAddPurchase={handleAddPurchase}
              />
            </ProtectedPage>
          }
        />

        <Route
          path="/customers"
          element={
            <ProtectedPage user={user} shop={activeShop} pageKey="customers" layoutProps={layoutProps}>
              <CustomersPage
                customers={branchCustomers}
                invoices={branchInvoices}
                shop={activeShop}
                onAddCustomer={handleAddCustomer}
              />
            </ProtectedPage>
          }
        />

        <Route
          path="/ledger"
          element={
            <ProtectedPage user={user} shop={activeShop} pageKey="ledger" layoutProps={layoutProps}>
              <LedgerPage
                customers={branchCustomers}
                invoices={branchInvoices}
                payments={branchPayments}
                shop={activeShop}
                onReceivePayment={handleReceivePayment}
              />
            </ProtectedPage>
          }
        />

        <Route
          path="/returns"
          element={
            <ProtectedPage user={user} shop={activeShop} pageKey="returns" layoutProps={layoutProps}>
              <ReturnsPage
                user={user}
                shop={activeShop}
                branches={branches}
                invoices={isMainAdmin ? invoices : branchInvoices}
                returns={isMainAdmin ? returns : branchReturns}
                onReturnItem={handleReturnItem}
              />
            </ProtectedPage>
          }
        />

        <Route
          path="/imei"
          element={
            <ProtectedPage user={user} shop={activeShop} pageKey="imei" layoutProps={layoutProps}>
              <ImeiPage invoices={branchInvoices} />
            </ProtectedPage>
          }
        />

        <Route
          path="/expenses"
          element={
            <ProtectedPage user={user} shop={activeShop} pageKey="expenses" layoutProps={layoutProps}>
              <ExpensesPage
                expenses={branchExpenses}
                invoices={branchInvoices}
                shop={activeShop}
                onAddExpense={handleAddExpense}
              />
            </ProtectedPage>
          }
        />

        <Route
          path="/staff"
          element={
            <ProtectedPage user={user} shop={activeShop} pageKey="staff" layoutProps={layoutProps}>
              <StaffPage
                currentUser={user}
                staff={branchStaff}
                shop={activeShop}
                onAddStaff={handleAddStaff}
                onToggleStaff={handleToggleStaff}
                onDeleteStaff={handleDeleteStaff}
              />
            </ProtectedPage>
          }
        />

        <Route
          path="/settings"
          element={
            <ProtectedPage user={user} shop={activeShop} pageKey="settings" layoutProps={layoutProps}>
              <SettingsPage shop={activeShop} onSaveShop={handleSaveShop} />
            </ProtectedPage>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedPage user={user} shop={activeShop} pageKey="profile" layoutProps={layoutProps}>
              <ProfilePage user={user} shop={activeShop} />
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
