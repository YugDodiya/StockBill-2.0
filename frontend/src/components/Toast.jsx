import { useEffect } from 'react';
import Icon from './Icon';

// Confirmation toast shown at the bottom-right. Auto-hides after 3.5 seconds.
function Toast({ message, onClose }) {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => {
      onClose();
    }, 3500);
    return () => clearTimeout(timer);
    // Only restart the timer when a new message appears.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [message]);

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
