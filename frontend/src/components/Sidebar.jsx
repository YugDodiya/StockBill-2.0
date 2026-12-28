import { NavLink } from 'react-router-dom';
import Logo from './Logo';
import Icon from './Icon';
import { NAV_GROUPS, canAccessPage, getNavItemByKey } from '../data/navItems';

// Sticky left sidebar shown on desktop screens (> 860px).
// Shows Main Admin HQ section ONLY for MainAdmin, and hides Admin-only pages for Staff.
function Sidebar({ user, shop, onLogout }) {
  const roleLabel = user.role === 'MainAdmin' ? 'Main Admin' : user.role;
  const branchLabel =
    user.role === 'MainAdmin'
      ? shop
        ? `Viewing: ${shop.name}`
        : 'All branches'
      : shop
      ? shop.name
      : '';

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
                      end={item.key === 'hq'}
                      className={({ isActive }) => (isActive ? 'nav on' : 'nav')}
                    >
                      <Icon name={item.key} size={18} />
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
            <div className="small mute" style={{ fontSize: 13.5 }}>
              {roleLabel}
              {branchLabel ? ` · ${branchLabel}` : ''}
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
