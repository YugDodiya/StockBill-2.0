import Icon from '../components/Icon';

// Temporary placeholder page used in Step 1 until each feature step is built.
function PlaceholderPage({ title, shopName, step }) {
  return (
    <div className="fade" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="head">
        <div>
          <h1>{title}</h1>
          <p className="mute small">{shopName}, sample data</p>
        </div>
      </div>

      <section className="card">
        <div className="empty">
          <span className="ico">
            <Icon name="empty" size={20} />
          </span>
          <b>{title} screen will be built in Step {step}</b>
          <p className="small mute">
            Step 1 sets up the folder structure, routes, Sidebar, Header, CSS variables, and logo.
          </p>
        </div>
      </section>
    </div>
  );
}

export default PlaceholderPage;
