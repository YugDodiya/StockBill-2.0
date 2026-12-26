import Icon from './Icon';

// Small confirmation banner shown at the bottom-right after saving changes.
function Toast({ message, onClose }) {
  if (!message) return null;

  return (
    <div role="status" className="toast noprint">
      <span style={{ color: 'var(--good)', display: 'flex' }}>
        <Icon name="check" size={20} />
      </span>
      <span>{message}</span>
      <button type="button" className="btn sm ghost" onClick={onClose}>
        Dismiss
      </button>
    </div>
  );
}

export default Toast;
