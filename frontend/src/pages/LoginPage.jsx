import { useState } from 'react';
import Logo from '../components/Logo';

// Split-screen login page matching the design reference closely.
function LoginPage({ onLogin, error }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    onLogin(email, password);
  }

  return (
    <div className="login-wrap">
      <section className="login-hero hide-s">
        <Logo variant="big" />

        <div style={{ maxWidth: 440, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2>Billing and stock for your shop, in one place.</h2>
          <p className="lead">
            Make a GST bill and stock updates with it. See today’s sales,
            pending payments and low stock at a glance.
          </p>
        </div>

        <p className="small" style={{ color: '#BBD6DB' }}>
          Demo app with sample data for Ramesh Mobile Shop.
        </p>
      </section>

      <section className="login-pane">
        <form className="login-card fade" onSubmit={handleSubmit}>
          <Logo className="m-brand" />

          <h1>Sign in to StockBill</h1>
          <p className="mute" style={{ marginBottom: 12 }}>
            Use your shop account.
          </p>

          <label htmlFor="em" className="small">
            Email
          </label>
          <input
            id="em"
            type="email"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label htmlFor="pw" className="small">
            Password
          </label>
          <input
            id="pw"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          {error && (
            <div className="alert" role="alert">
              {error}
            </div>
          )}

          <button type="submit" className="btn pri" style={{ marginTop: 8 }}>
            Sign in
          </button>

          <p className="small mute" style={{ marginTop: 20 }}>
            Demo accounts
          </p>

          <button
            type="button"
            className="btn"
            style={{ justifyContent: 'space-between' }}
            onClick={() => onLogin('admin@demo.com', 'admin123')}
          >
            <span>Admin</span>
            <span className="small mute">admin@demo.com / admin123</span>
          </button>

          <button
            type="button"
            className="btn"
            style={{ justifyContent: 'space-between' }}
            onClick={() => onLogin('staff@demo.com', 'staff123')}
          >
            <span>Staff</span>
            <span className="small mute">staff@demo.com / staff123</span>
          </button>
        </form>
      </section>
    </div>
  );
}

export default LoginPage;
