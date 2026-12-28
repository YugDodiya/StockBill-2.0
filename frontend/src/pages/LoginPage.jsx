import { useState } from 'react';
import Logo from '../components/Logo';

// Split-screen Sign in & Register branch page.
// Demo admin and demo staff buttons have been removed — all users sign in with registered email & password.
function LoginPage({ onLogin, onRegister, error, clearError, theme, onToggleTheme }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'

  // Login fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Register fields
  const [accountType, setAccountType] = useState('BranchAdmin'); // 'BranchAdmin' | 'MainAdmin'
  const [shopName, setShopName] = useState('');
  const [address, setAddress] = useState('');
  const [name, setName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loadSampleProducts, setLoadSampleProducts] = useState(true);
  const [localError, setLocalError] = useState('');

  const displayError = localError || error;

  function switchMode(nextMode) {
    setMode(nextMode);
    setLocalError('');
    if (clearError) clearError();
  }

  function handleLoginSubmit(e) {
    e.preventDefault();
    setLocalError('');
    if (!email.trim() || !password) {
      setLocalError('Please enter both email and password.');
      return;
    }
    onLogin(email, password);
  }

  function handleRegisterSubmit(e) {
    e.preventDefault();
    setLocalError('');
    if (clearError) clearError();

    if (accountType === 'BranchAdmin' && !shopName.trim()) {
      setLocalError('Shop / branch name is required.');
      return;
    }
    if (!name.trim()) {
      setLocalError('Your full name is required.');
      return;
    }
    if (!regEmail.trim() || !regEmail.includes('@')) {
      setLocalError('Please enter a valid email address.');
      return;
    }
    if (regPassword.length < 6) {
      setLocalError('Password must be at least 6 characters.');
      return;
    }
    if (regPassword !== confirmPassword) {
      setLocalError('Passwords do not match.');
      return;
    }

    onRegister({
      accountType,
      shopName: shopName.trim(),
      address: address.trim(),
      name: name.trim(),
      email: regEmail.trim().toLowerCase(),
      password: regPassword,
      loadSampleProducts: accountType === 'BranchAdmin' && loadSampleProducts,
    });
  }

  return (
    <div className="login-wrap">
      <section className="login-hero hide-s">
        <Logo variant="big" />

        <div style={{ maxWidth: 440, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2>Billing and stock for every branch, isolated and secure.</h2>
          <p className="lead">
            Register each shop branch with its own Admin and Staff accounts.
            Every branch sees only its own products, bills, customers, and reports.
          </p>
        </div>

        <p className="small" style={{ color: '#BBD6DB' }}>
          Multi-branch Inventory and GST Billing System.
        </p>
      </section>

      <section className="login-pane">
        {onToggleTheme && (
          <button
            type="button"
            className="btn sm ghost login-theme-btn"
            onClick={onToggleTheme}
          >
            {theme === 'dark' ? 'Light mode' : 'Dark mode'}
          </button>
        )}
        <div className="login-card fade">
          <Logo className="m-brand" />

          <div
            className="seg"
            style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', marginBottom: 8 }}
          >
            <button
              type="button"
              className={mode === 'login' ? 'on' : ''}
              onClick={() => switchMode('login')}
            >
              Sign in
            </button>
            <button
              type="button"
              className={mode === 'register' ? 'on' : ''}
              onClick={() => switchMode('register')}
            >
              Register
            </button>
          </div>

          {mode === 'login' ? (
            <form
              onSubmit={handleLoginSubmit}
              style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
            >
              <h1>Sign in to StockBill</h1>
              <p className="mute" style={{ marginBottom: 8 }}>
                Enter your registered email and password.
              </p>

              <label htmlFor="em" className="small">
                Email (Login ID)
              </label>
              <input
                id="em"
                type="email"
                autoComplete="username"
                placeholder="you@shop.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setLocalError('');
                  if (clearError) clearError();
                }}
              />

              <label htmlFor="pw" className="small">
                Password
              </label>
              <input
                id="pw"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setLocalError('');
                  if (clearError) clearError();
                }}
              />

              {accountType === 'BranchAdmin' && (
                <label
                  htmlFor="reg-sample"
                  className="small"
                  style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}
                >
                  <input
                    id="reg-sample"
                    type="checkbox"
                    checked={loadSampleProducts}
                    onChange={(e) => setLoadSampleProducts(e.target.checked)}
                    style={{ width: 18, minHeight: 18, margin: 0 }}
                  />
                  Load 24 starter mobile &amp; accessories products
                </label>
              )}

              {displayError && (
                <div className="alert" role="alert">
                  {displayError}
                </div>
              )}

              <button type="submit" className="btn pri" style={{ marginTop: 8 }}>
                Sign in
              </button>

              <p className="small mute" style={{ textAlign: 'center', marginTop: 8 }}>
                New shop or branch?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('register')}
                  style={{
                    border: 0,
                    background: 'none',
                    color: 'var(--pri)',
                    fontWeight: 700,
                    padding: 0,
                  }}
                >
                  Register account
                </button>
              </p>
            </form>
          ) : (
            <form
              onSubmit={handleRegisterSubmit}
              style={{ display: 'flex', flexDirection: 'column', gap: 9 }}
            >
              <h1>
                {accountType === 'MainAdmin'
                  ? 'Register Main Admin'
                  : 'Register branch'}
              </h1>
              <p className="mute small" style={{ marginBottom: 6 }}>
                {accountType === 'MainAdmin'
                  ? 'Owner account that can monitor ALL shops, stock, sales, udhar & staff work.'
                  : 'Create a new isolated branch with an Admin account.'}
              </p>

              <div className="seg" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
                <button
                  type="button"
                  className={accountType === 'BranchAdmin' ? 'on' : ''}
                  onClick={() => {
                    setAccountType('BranchAdmin');
                    setLocalError('');
                  }}
                >
                  Shop Branch
                </button>
                <button
                  type="button"
                  className={accountType === 'MainAdmin' ? 'on' : ''}
                  onClick={() => {
                    setAccountType('MainAdmin');
                    setLocalError('');
                  }}
                >
                  Main Admin
                </button>
              </div>

              {accountType === 'BranchAdmin' && (
                <>
                  <label htmlFor="reg-shop" className="small">
                    Shop / branch name
                  </label>
                  <input
                    id="reg-shop"
                    placeholder="e.g. Vadodara Main Branch"
                    value={shopName}
                    onChange={(e) => setShopName(e.target.value)}
                  />

                  <label htmlFor="reg-addr" className="small">
                    Branch address (optional)
                  </label>
                  <input
                    id="reg-addr"
                    placeholder="Street, city, state"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                </>
              )}

              <label htmlFor="reg-name" className="small">
                {accountType === 'MainAdmin' ? 'Owner full name' : 'Admin full name'}
              </label>
              <input
                id="reg-name"
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />

              <label htmlFor="reg-email" className="small">
                Email (Login ID)
              </label>
              <input
                id="reg-email"
                type="email"
                autoComplete="email"
                placeholder="owner@shop.com"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
              />

              <label htmlFor="reg-pw" className="small">
                Password (min 6 characters)
              </label>
              <input
                id="reg-pw"
                type="password"
                autoComplete="new-password"
                placeholder="Create a password"
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
              />

              <label htmlFor="reg-pw2" className="small">
                Confirm password
              </label>
              <input
                id="reg-pw2"
                type="password"
                autoComplete="new-password"
                placeholder="Re-enter password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />

              {accountType === 'BranchAdmin' && (
                <label
                  htmlFor="reg-sample"
                  className="small"
                  style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}
                >
                  <input
                    id="reg-sample"
                    type="checkbox"
                    checked={loadSampleProducts}
                    onChange={(e) => setLoadSampleProducts(e.target.checked)}
                    style={{ width: 18, minHeight: 18, margin: 0 }}
                  />
                  Load 24 starter mobile &amp; accessories products
                </label>
              )}

              {displayError && (
                <div className="alert" role="alert">
                  {displayError}
                </div>
              )}

              <button type="submit" className="btn pri" style={{ marginTop: 8 }}>
                {accountType === 'MainAdmin'
                  ? 'Create Main Admin & sign in'
                  : 'Create branch & sign in'}
              </button>

              <p className="small mute" style={{ textAlign: 'center', marginTop: 6 }}>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  style={{
                    border: 0,
                    background: 'none',
                    color: 'var(--pri)',
                    fontWeight: 700,
                    padding: 0,
                  }}
                >
                  Sign in
                </button>
              </p>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}

export default LoginPage;
