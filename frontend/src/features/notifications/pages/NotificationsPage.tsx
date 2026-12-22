import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  DashboardLayout,
  type NavSection,
} from '../../../components/layout/DashboardLayout';
import { ROUTES } from '../../../constants/routes';
import { useAuth } from '../../../hooks/useAuth';
import { INITIAL_NOTIFICATIONS } from '../data/mockNotifications';
import type { NotificationItem } from '../types/notification';

export function NotificationsPage() {
  const navigate = useNavigate();
  const { user, offlineNotice, logout } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  const [items, setItems] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const isEmployee = user?.role === 'Employee';
  const canManage =
    user?.role === 'Administrator' ||
    user?.role === 'HR' ||
    user?.role === 'Manager';

  const unreadCount = items.filter((n) => !n.read).length;

  const navSections: NavSection[] = [
    {
      title: 'Core Operations',
      items: [
        { label: 'Dashboard' },
        ...(isEmployee ? [{ label: 'My Roster' }] : []),
        ...(canManage ? [{ label: 'Employee Management' }] : []),
        { label: isEmployee ? 'My Availability' : 'Availability & Leave' },
        { label: isEmployee ? 'My Leave Requests' : 'Leave Management' },
        ...(canManage ? [{ label: 'Smart Scheduling' }] : []),
        {
          label: 'Notifications',
          badge: unreadCount > 0 ? String(unreadCount) : undefined,
        },
      ],
    },
  ];

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await logout();
      navigate(ROUTES.LOGIN, { replace: true });
    } finally {
      setSigningOut(false);
    }
  }

  function handleSelectNav(label: string) {
    if (label === 'Dashboard') navigate(ROUTES.DASHBOARD);
    if (label === 'My Roster') navigate(ROUTES.MY_ROSTER);
    if (label === 'Employee Management') navigate(ROUTES.EMPLOYEES);
    if (label === 'My Availability' || label === 'Availability & Leave') {
      navigate(ROUTES.AVAILABILITY);
    }
    if (label === 'My Leave Requests' || label === 'Leave Management') {
      navigate(ROUTES.LEAVE);
    }
    if (label === 'Smart Scheduling') navigate(ROUTES.SCHEDULING);
  }

  function handleMarkRead(id: string) {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, read: true } : item))
    );
  }

  function handleMarkAllRead() {
    setItems((prev) => prev.map((item) => ({ ...item, read: true })));
  }

  const filteredItems = items.filter((item) => {
    const matchesTab = filter === 'all' || !item.read;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.message.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q);
    return matchesTab && matchesSearch;
  });

  return (
    <DashboardLayout
      portalLabel={isEmployee ? 'Employee Portal' : 'Crew OS'}
      breadcrumbSection="Communications"
      breadcrumbPage="Notifications"
      navSections={navSections}
      activeNav="Notifications"
      onSelectNav={handleSelectNav}
      searchPlaceholder="Search notifications..."
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      displayName={user?.name || 'Alex Rivera'}
      displayRole={user?.role || 'Employee'}
      offlineNotice={offlineNotice}
      signingOut={signingOut}
      onSignOut={handleSignOut}
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.16em] text-[#d4b483] uppercase">
            Module 5 • Alerts &amp; Roster Updates
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white">
            Notification Center
          </h1>
          <p className="mt-0.5 text-xs text-slate-400">
            Schedule publications, shift updates, and leave decision alerts.
          </p>
        </div>

        <button
          type="button"
          onClick={handleMarkAllRead}
          disabled={unreadCount === 0}
          className="rounded-xl bg-[#dfc090] px-4 py-2 text-xs font-semibold text-[#0b1120] hover:bg-[#e8cca0] disabled:opacity-50 cursor-pointer"
        >
          Mark All as Read
        </button>
      </div>

      <section className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex rounded-xl border border-white/10 bg-[#090f1d] p-1">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer ${
                filter === 'all'
                  ? 'bg-[#dfc090] text-[#0b1120]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              All ({items.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('unread')}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer ${
                filter === 'unread'
                  ? 'bg-[#dfc090] text-[#0b1120]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Unread ({unreadCount})
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {filteredItems.length === 0 ? (
            <div className="rounded-xl border border-white/[0.06] bg-[#111b30]/60 py-10 text-center text-xs text-slate-400">
              No notifications match your current filter.
            </div>
          ) : (
            filteredItems.map((item) => {
              const categoryBadge =
                item.category === 'roster'
                  ? 'border-emerald-500/30 bg-emerald-950/60 text-emerald-400'
                  : item.category === 'shift'
                    ? 'border-sky-500/30 bg-sky-950/60 text-sky-300'
                    : item.category === 'leave'
                      ? 'border-amber-500/30 bg-[#221f1c] text-[#e4c698]'
                      : 'border-white/10 bg-[#141c2f] text-slate-300';

              return (
                <div
                  key={item.id}
                  className={`flex flex-wrap items-start justify-between gap-4 rounded-xl border p-4 transition ${
                    item.read
                      ? 'border-white/[0.06] bg-[#111b30]/60'
                      : 'border-[#dfc090]/30 bg-[#131d33]'
                  }`}
                >
                  <div className="space-y-1 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2">
                      {!item.read && (
                        <span className="h-2 w-2 rounded-full bg-[#dfc090]" />
                      )}
                      <p className="text-xs font-semibold text-white">
                        {item.title}
                      </p>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase ${categoryBadge}`}
                      >
                        {item.category}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-300">
                      {item.message}
                    </p>
                    <p className="text-[10px] text-slate-500">
                      {item.timestamp}
                    </p>
                  </div>

                  {!item.read && (
                    <button
                      type="button"
                      onClick={() => handleMarkRead(item.id)}
                      className="rounded-lg border border-white/10 bg-[#0d1424] px-3 py-1.5 text-[11px] font-medium text-slate-200 hover:border-[#dfc090]/40 cursor-pointer"
                    >
                      Mark as Read
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </section>
    </DashboardLayout>
  );
}
