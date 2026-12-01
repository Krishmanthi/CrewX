import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../../constants/routes';
import { ApiError, authApi, type User } from '../../../lib/api';

export function DashboardPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState('');
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    let active = true;
    let expiryTimer: ReturnType<typeof setTimeout> | undefined;
    async function loadUser() {
      try {
        const currentUser = await authApi.me();
        if (!active) return;
        setUser(currentUser);
        if (currentUser.expiresAt) {
          clearTimeout(expiryTimer);
          expiryTimer = setTimeout(() => navigate(ROUTES.LOGIN, { replace: true }),
            Math.max(0, currentUser.expiresAt * 1000 - Date.now()));
        }
      } catch (err) {
        if (!active) return;
        if (err instanceof ApiError && err.status === 401) {
          navigate(ROUTES.LOGIN, { replace: true });
        } else {
          setError(err instanceof Error ? err.message : 'Unable to load your account.');
        }
      }
    }
    void loadUser();
    window.addEventListener('focus', loadUser);
    return () => {
      active = false;
      clearTimeout(expiryTimer);
      window.removeEventListener('focus', loadUser);
    };
  }, [navigate]);

  async function signOut() {
    setSigningOut(true);
    setError('');
    try {
      await authApi.logout();
      navigate(ROUTES.LOGIN, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign out.');
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#070b14] px-6 py-12 text-slate-100">
      <section className="mx-auto max-w-4xl rounded-2xl border border-white/10 bg-[#0d1424] p-8">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl font-bold text-[#dfc090]">CrewX Workspace</h1>
          {user && <button onClick={signOut} disabled={signingOut} className="rounded-lg bg-[#dfc090] px-4 py-2 text-[#0b1120] disabled:opacity-50">{signingOut ? 'Signing out…' : 'Sign out'}</button>}
        </header>
        {error && <p role="alert" className="mt-6 text-rose-300">{error} <button onClick={() => window.location.reload()} className="underline">Retry</button></p>}
        {!user && !error && <p role="status" className="mt-6">Loading your account…</p>}
        {user && <>
          <h2 className="mt-8 text-xl">Welcome, {user.name}</h2>
          <p className="mt-2 text-slate-400">{user.email} · {user.role}</p>
          <h3 className="mt-8 font-semibold">Your permissions</h3>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">{user.permissions.map(permission => <li key={permission} className="rounded-lg bg-white/5 px-3 py-2 text-sm">{permission}</li>)}</ul>
          <p className="mt-8 text-sm text-slate-400">Scheduling, employee management, and leave features are still in development.</p>
        </>}
      </section>
    </main>
  );
}
