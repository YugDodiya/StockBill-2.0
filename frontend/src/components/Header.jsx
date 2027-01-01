import { useLocation, useNavigate } from 'react-router-dom';
import Icon from './Icon';
import { formatReadableDate, getToday } from '../utils/billing';

// Sticky top bar with page search, branch switcher (MainAdmin) / active branch label,
// live today date pill, theme toggle, and "New bill" button.
function Header({
  user,
  shop,
  branches = [],
  selectedBranchId,
  onSelectBranch,
  onOpenSearch,
  theme,
  onToggleTheme,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const todayLabel = formatReadableDate(getToday());
  const isMainAdmin = user && user.role === 'MainAdmin';
  const isBillingPage = location.pathname === '/billing';

  return (
    <header className="top">
      <button type="button" className="btn search" onClick={onOpenSearch}>
        <span>Search pages</span>
        <kbd className="hide-s">Ctrl K</kbd>
      </button>

      {isMainAdmin && branches.length > 0 ? (
        <select
          aria-label="Select branch to view"
          className="hide-s"
          value={selectedBranchId || ''}
          onChange={(e) => onSelectBranch(e.target.value)}
          style={{ width: 'auto', minWidth: 190, maxWidth: 260, minHeight: 42, padding: '6px 12px' }}
        >
          {branches.map((b) => (
            <option key={b.id} value={b.id}>
              Branch: {b.name}
            </option>
          ))}
        </select>
      ) : (
        shop && (
          <span
            className="small mute hide-s"
            style={{ fontWeight: 700, whiteSpace: 'nowrap' }}
          >
            {shop.name}
          </span>
        )
      )}

      <span className="spacer" />

      <span className="date-pill hide-s">{todayLabel}</span>

      <button
        type="button"
        className="btn ghost theme-icon-btn"
        onClick={onToggleTheme}
        aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
      >
        <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={19} />
      </button>

      {shop && !isBillingPage && (
        <button
          type="button"
          className="btn pri hide-s"
          onClick={() => navigate('/billing')}
        >
          New bill
        </button>
      )}
    </header>
  );
}

export default Header;
