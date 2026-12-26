import DataTable from '../components/DataTable';

// Signed-in user's account profile page.
function ProfilePage({ user, shop }) {
  const rows = [
    { key: 'name', cells: ['Name', user.name] },
    { key: 'email', cells: ['Email', user.email] },
    { key: 'role', cells: ['Role', user.role] },
  ];

  return (
    <div className="fade" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="head">
        <div>
          <h1>Profile</h1>
          <p className="mute small">{shop.name}, sample data</p>
        </div>
      </div>

      <DataTable title="My account" headers={['Field', 'Value']} rows={rows} />
    </div>
  );
}

export default ProfilePage;
