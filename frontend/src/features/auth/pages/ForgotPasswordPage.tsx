import { Link } from 'react-router-dom';
import { ROUTES } from '../../../constants/routes';

export function ForgotPasswordPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-[#070b14] px-6 text-slate-100">
      <section className="max-w-md rounded-2xl border border-white/10 bg-[#0d1424] p-8">
        <h1 className="text-2xl font-bold text-[#dfc090]">Account recovery</h1>
        <p className="mt-4 text-slate-300">Password reset emails are not available yet. Contact your administrator for help accessing your account.</p>
        <Link to={ROUTES.LOGIN} className="mt-6 inline-block text-[#dfc090] underline">Back to sign in</Link>
      </section>
    </main>
  );
}
