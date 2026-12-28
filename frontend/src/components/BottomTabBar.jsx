import { NavLink, useLocation } from 'react-router-dom';
import Icon from './Icon';
import {
  ADMIN_TAB_KEYS,
  MAIN_ADMIN_TAB_KEYS,
  STAFF_TAB_KEYS,
  getNavItemByKey,
} from '../data/navItems';

// Fixed bottom navigation bar shown only on phone/tablet screens (<= 860px).
function BottomTabBar({ user, onOpenMore }) {
  const location = useLocation();
  const keys =
    user.role === 'MainAdmin'
      ? MAIN_ADMIN_TAB_KEYS
      : user.role === 'Admin'
      ? ADMIN_TAB_KEYS
      : STAFF_TAB_KEYS;

  const tabItems = keys.map((key) => getNavItemByKey(key));
  const isOnTab = tabItems.some((item) =>
    item.key === 'hq'
      ? location.pathname === '/hq'
      : location.pathname.startsWith(item.path)
  );

  return (
    <nav className="tabbar noprint" aria-label="Quick navigation">
      {tabItems.map((item) => (
        <NavLink
          key={item.key}
          to={item.path}
          end={item.key === 'hq'}
          className={({ isActive }) => (isActive ? 'on' : '')}
        >
          <Icon name={item.key} size={20} />
          {item.shortLabel || item.label}
        </NavLink>
      ))}

      <button
        type="button"
        className={!isOnTab ? 'on' : ''}
        onClick={onOpenMore}
      >
        <Icon name="more" size={20} />
        More
      </button>
    </nav>
  );
}

export default BottomTabBar;
