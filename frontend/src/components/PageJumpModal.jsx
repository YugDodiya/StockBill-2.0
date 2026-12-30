import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { NAV_ITEMS, canAccessPage, getRoleLabel } from '../data/navItems';

// Quick page switcher modal opened by "Search pages", Ctrl+K, or mobile "More".
function PageJumpModal({ isOpen, user, onClose, onLogout }) {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  if (!isOpen) return null;

  const matches = NAV_ITEMS.filter(
    (item) =>
      canAccessPage(user.role, item.key) &&
      item.label.toLowerCase().includes(query.trim().toLowerCase())
  );

  function goToPage(path) {
    setQuery('');
    onClose();
    navigate(path);
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && matches[0]) {
      goToPage(matches[0].path);
    } else if (e.key === 'Escape') {
      setQuery('');
      onClose();
    }
  }

  return (
    <div className="scrim noprint" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-label="Search pages"
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', gap: 8 }}>
          <input
            aria-label="Page name"
            placeholder="Type a page name"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            autoFocus
          />
          <button
            type="button"
            className="btn"
            onClick={() => {
              setQuery('');
              onClose();
            }}
          >
            Close
          </button>
        </div>

        <div className="jump-grid">
          {matches.map((item) => (
            <button
              key={item.key}
              type="button"
              className="nav"
              onClick={() => goToPage(item.path)}
            >
              {item.label}
            </button>
          ))}
        </div>

        {matches.length === 0 && (
          <p className="mute">No page with that name.</p>
        )}

        <div className="modal-foot">
          <span className="small mute">
            Signed in as {user.name}, {getRoleLabel(user.role)}
          </span>
          <button type="button" className="btn sm" onClick={onLogout}>
            Log out
          </button>
        </div>
      </div>
    </div>
  );
}

export default PageJumpModal;
