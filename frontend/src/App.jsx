import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import BottomTabBar from './components/BottomTabBar';
import PageJumpModal from './components/PageJumpModal';
import PlaceholderPage from './pages/PlaceholderPage';
import { NAV_ITEMS } from './data/navItems';

// App shell wraps every signed-in screen with Sidebar, Header, and mobile tab bar.
function AppLayout({ user, onLogout, jumpOpen, setJumpOpen, children }) {
  return (
    <div className="app">
      <Sidebar user={user} onLogout={onLogout} />

      <div className="body">
        <Header onOpenSearch={() => setJumpOpen(true)} />
        <main className="page">{children}</main>
      </div>

      <BottomTabBar onOpenMore={() => setJumpOpen(true)} />

      <PageJumpModal
        isOpen={jumpOpen}
        user={user}
        onClose={() => setJumpOpen(false)}
        onLogout={onLogout}
      />
    </div>
  );
}

function App() {
  // Shared app state lives here and will be passed down using props.
  // Demo user is pre-filled in Step 1 so we can preview Sidebar + Header right away.
  // Step 2 will start logged out and connect the Login page.
  const [user, setUser] = useState({
    name: 'Ramesh',
    email: 'admin@demo.com',
    role: 'Admin',
  });
  const [shop] = useState({
    name: 'Ramesh Mobile Shop',
    address: 'Station Road, Vadodara, Gujarat',
    gstin: '[YOUR GSTIN]',
    prefix: 'INV/2627/',
    tax: 18,
  });
  const [products] = useState([]);
  const [invoices] = useState([]);
  const [customers] = useState([]);
  const [jumpOpen, setJumpOpen] = useState(false);

  // Keyboard shortcut: Ctrl+K (or Cmd+K on Mac) opens "Search pages"
  useEffect(() => {
    function handleKeyDown(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setJumpOpen(true);
      } else if (e.key === 'Escape') {
        setJumpOpen(false);
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  function handleLogout() {
    setJumpOpen(false);
    // Real sign-out redirect will be wired in Step 2.
    alert('Logout will be connected to the Login page in Step 2.');
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            <div className="page">
              <PlaceholderPage
                title="Login"
                shopName={shop.name}
                step={2}
              />
            </div>
          }
        />

        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        {NAV_ITEMS.map((item) => (
          <Route
            key={item.key}
            path={item.path}
            element={
              <AppLayout
                user={user}
                onLogout={handleLogout}
                jumpOpen={jumpOpen}
                setJumpOpen={setJumpOpen}
              >
                <PlaceholderPage
                  title={item.label}
                  shopName={shop.name}
                  step={item.step}
                />
              </AppLayout>
            }
          />
        ))}

        {/* Invoice detail route (Step 5) */}
        <Route
          path="/invoices/:no"
          element={
            <AppLayout
              user={user}
              onLogout={handleLogout}
              jumpOpen={jumpOpen}
              setJumpOpen={setJumpOpen}
            >
              <PlaceholderPage
                title="Invoice Detail"
                shopName={shop.name}
                step={5}
              />
            </AppLayout>
          }
        />

        {/* Any unknown URL goes back to Dashboard */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
