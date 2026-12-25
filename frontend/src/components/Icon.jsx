import { ICON_PATHS } from '../data/navItems';

// Renders a small outline SVG icon from our icon path map.
function Icon({ name, size = 17 }) {
  const path = ICON_PATHS[name];
  if (!path) return null;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={path} />
    </svg>
  );
}

export default Icon;
