import { NavLink } from 'react-router-dom';
import Logo from './Logo';
import Icon from './Icon';
import { NAV_GROUPS, canAccessPage, getNavItemByKey } from '../data/navItems';

// Sticky left sidebar shown on desktop screens (> 860px).
// Hides Admin-only pages and empty groups when signed in as Staff.
function Sidebar({ user, shop, onLogout }) {
  return (
    <aside className="side">
      <div className="side-inner">
        <Logo />

        <nav aria-label="Main">
          {NAV_GROUPS.map((group) => {
            const visibleKeys = group.keys.filter((key) =>
              canAccessPage(user.role, key)
            );
            if (visibleKeys.length === 0) return null;

            return (
              <div key={group.title}>
                <div className="group">{group.title}</div>
                {visibleKeys.map((key) => {
                  const item = getNavItemByKey(key);
                  return (
                    <NavLink
                      key={item.key}
                      to={item.path}
                      className={({ isActive }) => (isActive ? 'nav on' : 'nav')}
                    >
                      <Icon name={item.key} size={17} />
                      {item.label}
                    </NavLink>
                  );
                })}
              </div>
            );
          })}
        </nav>

        <div className="side-user">
          <div style={{ minWidth: 0 }}>
            <b>{user.name}</b>
            <div className="small mute">
              {user.role} · {shop ? shop.name : ''}
            </div>
          </div>
          <button type="button" className="btn sm ghost" onClick={onLogout}>
            Log out
          </button>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
