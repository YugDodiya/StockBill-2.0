// Slide-over right drawer used for add/edit forms across pages.
function Drawer({ isOpen, title, fields, values, onChange, error, onSave, onClose }) {
  if (!isOpen) return null;

  function handleSubmit(e) {
    e.preventDefault();
    onSave();
  }

  return (
    <div className="scrim noprint" onClick={onClose}>
      <form
        className="drawer"
        role="dialog"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
      >
        <div className="head">
          <h2 style={{ fontSize: 18 }}>{title}</h2>
          <button type="button" className="btn sm ghost" onClick={onClose}>
            Close
          </button>
        </div>

        {fields.map((field) => (
          <label key={field.name} className="small field-label">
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
                placeholder={field.placeholder || ''}
                value={values[field.name] ?? ''}
                onChange={(e) => onChange(field.name, e.target.value)}
              />
            )}
          </label>
        ))}

        {error && (
          <div className="alert" role="alert">
            {error}
          </div>
        )}

        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 8 }}>
          <button type="button" className="btn" onClick={onClose}>
            Discard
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
