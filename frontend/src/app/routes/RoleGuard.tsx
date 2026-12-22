import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import { useAuth } from '../../hooks/useAuth';

interface RoleGuardProps {
  allowedRoles: string[];
  children: ReactNode;
}

export function RoleGuard({ allowedRoles, children }: RoleGuardProps) {
  const { user } = useAuth();

  if (!user || !allowedRoles.includes(user.role)) {
    return (
      <div className="min-h-screen bg-[#070b14] flex items-center justify-center px-6 text-slate-100">
        <div className="max-w-md rounded-2xl border border-white/10 bg-[#0d1424] p-7 text-center space-y-4">
          <span className="inline-block rounded-full border border-rose-500/30 bg-rose-950/50 px-3 py-1 text-[11px] font-semibold text-rose-300 uppercase">
            Access Restricted
          </span>
          <h1 className="text-xl font-bold text-white">
            Insufficient Permissions
          </h1>
          <p className="text-xs leading-relaxed text-slate-400">
            Your current role does not have access to this workspace section.
          </p>
          <Link
            to={ROUTES.DASHBOARD}
            className="inline-block rounded-xl bg-[#dfc090] px-4 py-2 text-xs font-semibold text-[#0b1120] hover:bg-[#e8cca0] transition"
          >
            Return to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
