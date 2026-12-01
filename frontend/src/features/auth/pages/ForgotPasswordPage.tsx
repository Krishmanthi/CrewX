import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../../constants/routes';

export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setIsError(true);
      setStatusMessage('Please enter your registered work email address.');
      return;
    }
    setIsError(false);
    setStatusMessage(
      `If ${email.trim()} is registered, recovery instructions have been sent.`
    );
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
        {/* Left Card: Recovery Overview & Token Policy */}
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
              Secure Account{' '}
              <span className="block text-[#e4c698]">
                Access &amp; Password Recovery.
              </span>
            </h1>
            <p className="text-xs sm:text-[13px] leading-relaxed text-slate-400">
              Verify your registered work email to generate a single-use
              recovery link and restore access to your CrewX workspace.
            </p>
          </div>

          {/* Compact Recovery Policy Preview */}
          <div className="rounded-xl border border-white/[0.07] bg-[#111b30]/80 p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white">
                <svg
                  className="h-3.5 w-3.5 text-[#dfc090]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="7.5" cy="15.5" r="5.5" />
                  <path d="m21 2-9.6 9.6" />
                  <path d="m15.5 7.5 3 3L22 7l-3-3" />
                </svg>
                Recovery Token Policy
              </span>
              <span className="rounded-full border border-emerald-500/30 bg-emerald-950/50 px-2 py-0.5 text-[10px] font-medium text-emerald-400">
                Active
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-[#0d1526] px-3 py-2 text-xs">
                <span className="text-slate-400">Link Expiration</span>
                <span className="font-medium text-white">15 Minutes</span>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-[#0d1526] px-3 py-2 text-xs">
                <span className="text-slate-400">Usage Limit</span>
                <span className="font-medium text-[#e4c698]">
                  Single-Use Token
                </span>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-[#0d1526] px-3 py-2 text-xs">
                <span className="text-slate-400">Verification</span>
                <span className="font-medium text-emerald-400">
                  Work Email Required
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-white/[0.06] pt-2.5 text-[11px] text-slate-400">
              <span>
                Audit Status: <strong className="text-white">Logged</strong>
              </span>
              <span className="text-emerald-400 font-medium">
                Role Access Preserved
              </span>
            </div>
          </div>

          {/* Footer */}
          <footer className="border-t border-white/[0.06] pt-3.5 text-[11px] text-slate-400">
            Role-Based Access Control • Account Recovery
          </footer>
        </section>

        {/* Right Card: Forgot Password Form */}
        <section className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-7 shadow-2xl flex flex-col justify-between gap-5">
          <div>
            <span className="text-[10px] font-semibold tracking-[0.18em] text-[#d4b483] uppercase">
              Account Recovery
            </span>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-white">
              Forgot Your Password?
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Enter your registered work email to receive password reset
              instructions.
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
                For security, recovery links expire in 15 minutes and can only
                be used once to reset your credentials.
              </p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="recovery-email"
                className="mb-1.5 block text-xs font-medium text-slate-200"
              >
                Work Email
              </label>
              <div className="relative flex items-center">
                <span className="pointer-events-none absolute left-3.5 text-slate-400 text-sm">
                  @
                </span>
                <input
                  id="recovery-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@organization.com"
                  className="w-full rounded-xl border border-white/10 bg-[#090f1d] py-2.5 pr-3.5 pl-9 text-sm text-white placeholder:text-slate-500 focus:border-[#dfc090]/60 focus:outline-none focus:ring-1 focus:ring-[#dfc090]/40 transition"
                />
              </div>
              <p className="mt-1.5 text-[11px] text-slate-400">
                Standard format: user@organization.com
              </p>
            </div>

            {statusMessage && (
              <div
                className={`rounded-lg border px-3 py-2 text-xs ${
                  isError
                    ? 'border-rose-500/30 bg-rose-950/50 text-rose-300'
                    : 'border-[#dfc090]/30 bg-[#dfc090]/10 text-[#f2d9b3]'
                }`}
              >
                {statusMessage}
              </div>
            )}

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#dfc090] py-2.5 text-sm font-semibold text-[#0b1120] shadow-lg shadow-[#dfc090]/10 hover:bg-[#e8cca0] active:scale-[0.99] transition cursor-pointer"
            >
              Send Recovery Instructions
              <span aria-hidden="true">→</span>
            </button>

            <div className="text-center pt-1">
              <button
                type="button"
                onClick={() => navigate(ROUTES.LOGIN)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white transition cursor-pointer"
              >
                <span aria-hidden="true">←</span>
                Back to Sign In
              </button>
            </div>
          </form>

          {/* Footer */}
          <footer className="border-t border-white/[0.06] pt-3.5 text-center text-[11px] text-slate-400">
            Authorized personnel only • CrewX Workforce System
          </footer>
        </section>
      </div>
    </div>
  );
}
