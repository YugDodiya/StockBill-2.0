import { useNavigate } from 'react-router-dom';

// Sticky top bar with page search trigger and primary "New bill" button.
function Header({ onOpenSearch }) {
  const navigate = useNavigate();

  return (
    <header className="top">
      <button type="button" className="btn search" onClick={onOpenSearch}>
        <span>Search pages</span>
        <kbd className="hide-s">Ctrl K</kbd>
      </button>

      <span className="spacer" />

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
