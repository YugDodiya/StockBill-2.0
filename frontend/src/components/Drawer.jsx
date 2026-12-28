// Centered responsive form modal used across the app whenever adding or editing items, people, or settings.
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
  if (!isOpen) return null;

  const isSingleColumn = fields.length <= 2;

  function handleSubmit(e) {
    e.preventDefault();
    onSave();
  }

  return (
    <div className="scrim noprint" onClick={onClose}>
      <form
        className="form-modal"
        role="dialog"
        aria-label={title}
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
          {fields.map((field) => (
            <label
              key={field.name}
              className={`small field-label ${field.full ? 'full' : ''}`.trim()}
            >
              {field.label}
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
    </div>
  );
}

export default Drawer;
