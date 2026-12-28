import { useNavigate } from 'react-router-dom';
import { formatReadableDate, getToday } from '../utils/billing';

// Sticky top bar with page search trigger, live today date pill, theme toggle, and "New bill" button.
function Header({ onOpenSearch, theme, onToggleTheme }) {
  const navigate = useNavigate();
  const todayLabel = formatReadableDate(getToday());

  return (
    <header className="top">
      <button type="button" className="btn search" onClick={onOpenSearch}>
        <span>Search pages</span>
        <kbd className="hide-s">Ctrl K</kbd>
      </button>

      <span className="spacer" />

      <span className="date-pill hide-s">{todayLabel}</span>

      <button type="button" className="btn ghost" onClick={onToggleTheme}>
        {theme === 'dark' ? 'Light mode' : 'Dark mode'}
      </button>

      <button
        type="button"
        className="btn pri hide-s"
        onClick={() => navigate('/billing')}
      >
        New bill
      </button>
    </header>
  );
}

export default Header;
