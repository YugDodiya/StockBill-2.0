import { useEffect } from 'react';
import { createPortal } from 'react-dom';

// Centered responsive form modal rendered directly into document.body via createPortal.
// This guarantees the form ALWAYS opens dead-center on screen regardless of page height or scroll position.
function Drawer({
  isOpen,
  title,
  subtitle = 'Fill in the details below and press Save.',
  fields,
  values,
  onChange,
  error,
  onSave,
  onClose,
}) {
  // Lock background page scroll while modal is open and close on Escape.
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleEsc(e) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleEsc);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleEsc);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isSingleColumn = fields.length <= 2;

  // Span an odd trailing field across both columns for a clean balanced layout.
  let spanCount = 0;
  const computedFields = fields.map((f) => {
    const isFull = Boolean(isSingleColumn || f.full);
    if (isFull) {
      spanCount = 0;
      return { ...f, computedFull: true };
    }
    spanCount += 1;
    return { ...f, computedFull: false };
  });

  if (!isSingleColumn && spanCount % 2 === 1) {
    computedFields[computedFields.length - 1].computedFull = true;
  }

  function handleSubmit(e) {
    e.preventDefault();
    onSave();
  }

  return createPortal(
    <div className="scrim noprint" onClick={onClose}>
      <form
        className={`form-modal ${isSingleColumn ? 'narrow' : ''}`.trim()}
        role="dialog"
        aria-label={title}
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
      >
        <div className="form-modal-head">
          <div>
            <h2>{title}</h2>
            <p className="small mute" style={{ marginTop: 2 }}>
              {subtitle}
            </p>
          </div>
          <button type="button" className="btn sm ghost" onClick={onClose}>
            Close
          </button>
        </div>

        <div className={isSingleColumn ? 'form-modal-body single' : 'form-modal-body'}>
          {computedFields.map((field) => (
            <label
              key={field.name}
              className={`field-label ${field.computedFull ? 'full' : ''}`.trim()}
            >
              <span>{field.label}</span>
              {field.options ? (
                <select
                  value={values[field.name] ?? ''}
                  onChange={(e) => onChange(field.name, e.target.value)}
                >
                  {field.options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type={field.type || 'text'}
                  placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}`}
                  value={values[field.name] ?? ''}
                  onChange={(e) => onChange(field.name, e.target.value)}
                />
              )}
            </label>
          ))}

          {error && (
            <div className="alert field-label full" role="alert">
              {error}
            </div>
          )}
        </div>

        <div className="form-modal-foot">
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn pri">
            Save
          </button>
        </div>
      </form>
    </div>,
    document.body
  );
}

export default Drawer;
