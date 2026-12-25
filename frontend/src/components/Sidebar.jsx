import { NavLink } from 'react-router-dom';
import Logo from './Logo';
import Icon from './Icon';
import { NAV_GROUPS, getNavItemByKey } from '../data/navItems';

// Sticky left sidebar shown on desktop screens (> 860px).
function Sidebar({ user, onLogout }) {
  return (
    <aside className="side">
      <div className="side-inner">
        <Logo />

        <nav aria-label="Main">
          {NAV_GROUPS.map((group) => (
            <div key={group.title}>
              <div className="group">{group.title}</div>
              {group.keys.map((key) => {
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
          ))}
        </nav>

        <div className="side-user">
          <div>
            <b>{user.name}</b>
            <div className="small mute">{user.role}</div>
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
