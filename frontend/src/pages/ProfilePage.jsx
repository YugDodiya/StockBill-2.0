import DataTable from '../components/DataTable';

// Signed-in user's account profile page showing their assigned branch.
function ProfilePage({ user, shop }) {
  const rows = [
    { key: 'name', cells: ['Name', user.name] },
    { key: 'email', cells: ['Email (Login ID)', user.email] },
    { key: 'role', cells: ['Role', user.role] },
    { key: 'branch', cells: ['Branch / Shop', shop.name] },
  ];

  return (
    <div className="fade" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="head">
        <div>
          <h1>Profile</h1>
          <p className="mute small">{shop.name}</p>
        </div>
      </div>

      <DataTable title="My account" headers={['Field', 'Value']} rows={rows} />
    </div>
  );
}

export default ProfilePage;
