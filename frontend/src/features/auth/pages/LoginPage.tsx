import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import { ROUTES } from '../../../constants/routes';

export function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberDevice, setRememberDevice] = useState(true);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!email.trim() || !password) {
      setStatusMessage('Please enter both your work email and password.');
      return;
    }
    setIsSubmitting(true);
    setStatusMessage(null);
    try {
      await login(email.trim(), password, rememberDevice);
      navigate(ROUTES.DASHBOARD, { replace: true });
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen lg:h-screen lg:overflow-hidden bg-[#070b14] text-slate-100 flex items-center justify-center px-6 py-8 selection:bg-[#dfc090]/30 selection:text-[#f5dfc0]">
      {/* Subtle ambient background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -left-32 h-[420px] w-[420px] rounded-full bg-indigo-500/[0.06] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-10 h-[320px] w-[320px] rounded-full bg-[#dfc090]/[0.04] blur-3xl"
      />

      {/* Centered Equal-Size Cards */}
      <div className="relative z-10 w-full max-w-[880px] grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* Left Card: Brand Overview & Roster Preview */}
        <section className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-7 shadow-2xl flex flex-col justify-between gap-5">
          {/* Header */}
          <header className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#131c31] border border-white/10">
                <svg
                  className="h-4 w-4 text-[#dfc090]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 2 4 6.5v11L12 22l8-4.5v-11L12 2Z" />
                  <circle cx="12" cy="12" r="2.2" fill="currentColor" />
                </svg>
              </div>
              <div>
                <span className="text-base font-bold tracking-tight text-white">
                  CrewX
                </span>
                <p className="text-[11px] text-slate-400">
                  Crew Scheduling System
                </p>
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-[#0f1a2b] px-2.5 py-1 text-[11px] font-medium text-slate-200">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Online
            </div>
          </header>

          {/* Hero */}
          <div className="space-y-2.5">
            <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight leading-[1.18] text-white">
              Smart Crew{' '}
              <span className="block text-[#e4c698]">
                Scheduling &amp; Workforce Management.
              </span>
            </h1>
            <p className="text-xs sm:text-[13px] leading-relaxed text-slate-400">
              Organize team shifts, monitor crew availability, and manage daily
              operational assignments from a single unified workspace.
            </p>
          </div>

          {/* Compact Roster Preview */}
          <div className="rounded-xl border border-white/[0.07] bg-[#111b30]/80 p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-white">
                Weekly Duty Roster
              </span>
              <span className="font-mono text-[11px] text-slate-400">
                Cycle W45
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.06] bg-[#0d1526] px-3 py-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#1c263b] text-[11px] font-semibold text-[#e4c698]">
                    SJ
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-white">
                      Sarah Jenkins
                    </p>
                    <p className="truncate text-[10px] text-slate-400">
                      Ops Lead
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-md border border-indigo-400/25 bg-[#1a2540] px-2 py-1 text-[10px] font-medium text-slate-200">
                  Mon-Wed • Primary
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.06] bg-[#0d1526] px-3 py-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#1c263b] text-[11px] font-semibold text-slate-300">
                    DK
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-white">
                      David Kim
                    </p>
                    <p className="truncate text-[10px] text-slate-400">
                      Specialist
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-md border border-amber-500/25 bg-[#221f1c] px-2 py-1 text-[10px] font-medium text-[#e4c698]">
                  Thu-Fri • Standby
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-white/[0.06] pt-2.5 text-[11px] text-slate-400">
              <span>
                Adherence: <strong className="text-white">99.4%</strong>
              </span>
              <span className="text-emerald-400 font-medium">
                All Shifts Assigned
              </span>
            </div>
          </div>

          {/* Footer */}
          <footer className="border-t border-white/[0.06] pt-3.5 text-[11px] text-slate-400">
            Role-Based Access Control • Centralized Roster Management
          </footer>
        </section>

        {/* Right Card: Login Form */}
        <section className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-7 shadow-2xl flex flex-col justify-between gap-5">
          <div>
            <span className="text-[10px] font-semibold tracking-[0.18em] text-[#d4b483] uppercase">
              Account Sign In
            </span>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-white">
              Welcome Back
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Sign in to access your CrewX operational workspace.
            </p>

            {/* Info Banner */}
            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-white/[0.07] bg-[#131d33] p-3">
              <svg
                className="mt-0.5 h-4 w-4 shrink-0 text-[#d4b483]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M12 16v-4M12 8h.01" />
              </svg>
              <p className="text-xs leading-relaxed text-slate-300">
                Your account details and role permissions will load
                automatically after authentication.
              </p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label
                htmlFor="work-email"
                className="mb-1.5 block text-xs font-medium text-slate-200"
              >
                Work Email
              </label>
              <div className="relative flex items-center">
                <span className="pointer-events-none absolute left-3.5 text-slate-400 text-sm">
                  @
                </span>
                <input
                  id="work-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@organization.com"
                  className="w-full rounded-xl border border-white/10 bg-[#090f1d] py-2.5 pr-3.5 pl-9 text-sm text-white placeholder:text-slate-500 focus:border-[#dfc090]/60 focus:outline-none focus:ring-1 focus:ring-[#dfc090]/40 transition"
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="text-xs font-medium text-slate-200"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => navigate(ROUTES.FORGOT_PASSWORD)}
                  className="text-xs text-slate-400 hover:text-slate-200 transition cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative flex items-center">
                <svg
                  className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="11" width="18" height="11" rx="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full rounded-xl border border-white/10 bg-[#090f1d] py-2.5 pr-10 pl-9 text-sm text-white placeholder:text-slate-500 focus:border-[#dfc090]/60 focus:outline-none focus:ring-1 focus:ring-[#dfc090]/40 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 text-slate-400 hover:text-slate-200 transition cursor-pointer"
                >
                  {showPassword ? (
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberDevice}
                onChange={(e) => setRememberDevice(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-white/20 bg-[#090f1d] accent-[#dfc090] cursor-pointer"
              />
              <span>Remember this device</span>
            </label>

            {statusMessage && (
              <div role="alert" className="rounded-lg border border-[#dfc090]/30 bg-[#dfc090]/10 px-3 py-2 text-xs text-[#f2d9b3]">
                {statusMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#dfc090] py-2.5 text-sm font-semibold text-[#0b1120] shadow-lg shadow-[#dfc090]/10 hover:bg-[#e8cca0] active:scale-[0.99] transition cursor-pointer"
            >
              {isSubmitting ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          {/* Footer */}
          <footer className="border-t border-white/[0.06] pt-3.5 flex items-center justify-between text-[11px] text-slate-400">
            <span>Authorized personnel only • CrewX</span>
            <button
              type="button"
              onClick={() => navigate(ROUTES.HOME)}
              className="text-slate-300 hover:text-white transition cursor-pointer"
            >
              Back to Home
            </button>
          </footer>
        </section>
      </div>
    </div>
  );
}
