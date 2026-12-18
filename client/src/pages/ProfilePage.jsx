import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getPlatform, isNativePlatform } from '../platform';

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <section className="card-panel space-y-3">
        <h1 className="font-display text-3xl font-semibold text-brand-900">Profile</h1>
        <dl className="space-y-3 text-sm">
          <div>
            <dt className="text-slate-500">Name</dt>
            <dd className="font-semibold text-slate-800">{user?.name}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Email</dt>
            <dd className="font-semibold text-slate-800">{user?.email}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Role</dt>
            <dd className="font-semibold text-slate-800">{user?.role || 'PATIENT'}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Platform</dt>
            <dd className="font-semibold text-slate-800">
              {isNativePlatform() ? `Android (${getPlatform()})` : 'Web browser'}
            </dd>
          </div>
        </dl>
        <button type="button" className="btn-danger w-full" onClick={handleLogout}>
          Log out
        </button>
      </section>
    </div>
  );
}
