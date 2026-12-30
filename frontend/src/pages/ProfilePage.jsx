import DataTable from '../components/DataTable';
import { getRoleLabel } from '../data/navItems';

// Signed-in user's account profile page showing their role and assigned branch.
function ProfilePage({ user, shop }) {
  const isMainAdmin = user.role === 'MainAdmin';
  const rows = [
    { key: 'name', cells: ['Name', user.name] },
    { key: 'email', cells: ['Email (Login ID)', user.email] },
    { key: 'role', cells: ['Role', isMainAdmin ? 'Main Admin (All Branches)' : getRoleLabel(user.role)] },
    {
      key: 'branch',
      cells: ['Branch / Shop', isMainAdmin ? 'All branches (HQ access)' : shop.name],
    },
  ];

  return (
    <div className="fade" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="head">
        <div>
          <h1>Profile</h1>
          <p className="mute small">
            {isMainAdmin ? 'Main Admin HQ' : shop.name}
          </p>
        </div>
      </div>

      <DataTable title="My account" headers={['Field', 'Value']} rows={rows} />
    </div>
  );
}

export default ProfilePage;
