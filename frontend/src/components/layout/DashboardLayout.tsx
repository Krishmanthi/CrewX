import { useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';

export interface NavItem {
  label: string;
  badge?: string;
}

export interface NavSection {
  title?: string;
  items: NavItem[];
}

interface DashboardLayoutProps {
  portalLabel: string;
  breadcrumbSection: string;
  breadcrumbPage: string;
  navSections: NavSection[];
  activeNav: string;
  onSelectNav: (label: string) => void;
  searchPlaceholder: string;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  displayName: string;
  displayRole: string;
  offlineNotice?: string;
  signingOut: boolean;
  onSignOut: () => void;
  children: ReactNode;
}

export function DashboardLayout({
  portalLabel,
  breadcrumbSection,
  breadcrumbPage,
  navSections,
  activeNav,
  onSelectNav,
  searchPlaceholder,
  searchQuery,
  onSearchChange,
  displayName,
  displayRole,
  offlineNotice,
  signingOut,
  onSignOut,
  children,
}: DashboardLayoutProps) {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const displayInitials = displayName
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const sidebarContent = (
    <>
      <div className="space-y-6">
        <div className="flex items-center justify-between px-2 pt-1">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-[#131c31]">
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
              <p className="text-sm font-bold text-white leading-tight">
                CrewX
              </p>
              <p className="text-[10px] tracking-[0.14em] text-slate-400 uppercase">
                {portalLabel}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden text-xs text-slate-400 hover:text-white cursor-pointer"
          >
            Close
          </button>
        </div>

        <div className="space-y-5">
          {navSections.map((section, idx) => (
            <div key={section.title || idx} className="space-y-1.5">
              {section.title && (
                <p className="px-3 text-[10px] font-semibold tracking-[0.16em] text-slate-500 uppercase">
                  {section.title}
                </p>
              )}
              <nav className="space-y-1">
                {section.items.map((item) => {
                  const isSelected = activeNav === item.label;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        onSelectNav(item.label);
                        setMobileMenuOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium transition cursor-pointer ${
                        isSelected
                          ? 'border border-[#dfc090]/25 bg-[#131c31] text-[#e4c698]'
                          : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            isSelected ? 'bg-[#dfc090]' : 'bg-slate-600'
                          }`}
                        />
                        {item.label}
                      </span>
                      {item.badge && (
                        <span className="rounded-md bg-[#1a2540] px-1.5 py-0.5 text-[10px] font-semibold text-[#e4c698]">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-2.5">
        <div className="rounded-xl border border-white/[0.07] bg-[#0d1424] p-3">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            <span className="text-xs font-semibold text-white">
              CrewX Workspace
            </span>
          </div>
          <p className="mt-1 text-[10px] text-slate-400">
            Status: Operational
          </p>
        </div>

        <button
          type="button"
          onClick={onSignOut}
          disabled={signingOut}
          className="w-full rounded-xl border border-white/10 bg-[#111b30] py-2 text-xs font-medium text-slate-300 hover:border-[#dfc090]/40 hover:text-white disabled:opacity-50 transition cursor-pointer"
        >
          {signingOut ? 'Signing out...' : 'Sign Out'}
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 flex selection:bg-[#dfc090]/30 selection:text-[#f5dfc0]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col justify-between border-r border-white/[0.07] bg-[#080d1a] p-4">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 flex w-64 flex-col justify-between border-r border-white/[0.08] bg-[#080d1a] p-4">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="border-b border-white/[0.07] bg-[#090f1d]/90 px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden rounded-lg border border-white/10 bg-[#0d1424] px-2.5 py-1.5 text-xs text-slate-300 cursor-pointer"
            >
              Menu
            </button>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span className="font-semibold text-white">CrewX</span>
              <span>/</span>
              <span className="hidden sm:inline">{breadcrumbSection}</span>
              <span className="hidden sm:inline">/</span>
              <span className="font-medium text-[#e4c698]">
                {breadcrumbPage}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-48 sm:w-64 rounded-xl border border-white/10 bg-[#0d1424] py-1.5 pr-12 pl-3 text-xs text-white placeholder:text-slate-500 focus:border-[#dfc090]/60 focus:outline-none"
              />
              <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-white/10 bg-[#131c31] px-1.5 py-0.5 text-[10px] text-slate-400">
                Ctrl K
              </span>
            </div>

            <div className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-[#0f1a2b] px-3 py-1 text-[11px] font-medium text-slate-200">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Sync: Active
            </div>

            <button
              type="button"
              onClick={() => navigate(ROUTES.PROFILE)}
              title="View My Profile"
              className="flex items-center gap-2.5 rounded-xl border border-white/[0.08] bg-[#0d1424] px-3 py-1.5 text-left hover:border-[#dfc090]/40 transition cursor-pointer"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#1c263b] text-[11px] font-semibold text-[#e4c698]">
                {displayInitials}
              </div>
              <div className="hidden sm:block leading-tight">
                <p className="text-xs font-semibold text-white">
                  {displayName}
                </p>
                <p className="text-[10px] text-slate-400">{displayRole}</p>
              </div>
            </button>
          </div>
        </header>

        <main className="flex-1 p-6 space-y-6">
          {offlineNotice && (
            <div className="rounded-xl border border-amber-500/25 bg-amber-950/30 px-4 py-2.5 text-xs text-[#e4c698]">
              {offlineNotice}
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
