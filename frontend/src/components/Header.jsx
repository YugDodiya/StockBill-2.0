import { useNavigate } from 'react-router-dom';

// Sticky top bar with page search trigger, dark/light theme toggle, and "New bill" button.
function Header({ onOpenSearch, theme, onToggleTheme }) {
  const navigate = useNavigate();

  return (
    <header className="top">
      <button type="button" className="btn search" onClick={onOpenSearch}>
        <span>Search pages</span>
        <kbd className="hide-s">Ctrl K</kbd>
      </button>

      <span className="spacer" />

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
