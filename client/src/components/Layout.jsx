import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { initNativeApp } from '../platform/native';
import { isNativePlatform } from '../platform';

const navItems = [
  { to: '/', label: 'Home', end: true },
  { to: '/readings', label: 'Readings' },
  { to: '/reports', label: 'Reports' },
  { to: '/profile', label: 'Profile' },
];

function NavItems({ className = '' }) {
  return (
    <nav className={className}>
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) =>
            [
              'rounded-xl px-3 py-2 text-sm font-semibold transition',
              isActive ? 'bg-brand-700 text-white' : 'text-brand-900 hover:bg-teal-50',
            ].join(' ')
          }
        >
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}

export default function Layout() {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let cleanup = () => {};

    initNativeApp({
      onBackButton: ({ canGoBack }) => {
        if (canGoBack) {
          window.history.back();
        } else if (window.location.pathname !== '/') {
          navigate('/');
        }
      },
    }).then((dispose) => {
      cleanup = dispose || (() => {});
    });

    return () => cleanup();
  }, [navigate]);

  return (
    <div className={`mx-auto flex min-h-dvh max-w-6xl flex-col ${isNativePlatform() ? 'pb-20' : 'pb-6 md:pb-8'}`}>
      <header className="sticky top-0 z-20 border-b border-teal-100/80 bg-white/90 backdrop-blur">
        <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div>
            <p className="font-display text-2xl font-bold text-brand-800">Sweety</p>
            <p className="text-xs text-slate-500">Blood glucose tracker</p>
          </div>
          <div className="hidden text-right md:block">
            <p className="text-sm font-semibold text-slate-800">{user?.name}</p>
            <p className="text-xs text-slate-500">Patient</p>
          </div>
        </div>
        <NavItems className="hidden gap-1 px-4 pb-3 md:flex sm:px-6" />
      </header>

      <main className="flex-1 px-4 py-4 sm:px-6 sm:py-6">
        <Outlet />
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-teal-100 bg-white/95 px-2 py-2 backdrop-blur md:hidden">
        <div className="mx-auto grid max-w-lg grid-cols-4 gap-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                [
                  'flex min-h-12 flex-col items-center justify-center rounded-xl px-1 text-xs font-semibold',
                  isActive ? 'bg-brand-700 text-white' : 'text-slate-600',
                ].join(' ')
              }
            >
              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
