import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  DashboardLayout,
  type NavSection,
} from '../../../components/layout/DashboardLayout';
import { ROUTES } from '../../../constants/routes';
import { useAuth } from '../../../hooks/useAuth';

interface PersonalShift {
  id: string;
  day: string;
  date: string;
  timeRange: string;
  hours: number;
  shiftType: string;
  location: string;
  status: 'Confirmed' | 'Standby' | 'Off Duty';
}

const CYCLES: Record<'W45' | 'W46', PersonalShift[]> = {
  W45: [
    {
      id: 'W45-1',
      day: 'Mon',
      date: 'Mar 17',
      timeRange: '-',
      hours: 0,
      shiftType: 'Off Duty',
      location: '-',
      status: 'Off Duty',
    },
    {
      id: 'W45-2',
      day: 'Tue',
      date: 'Mar 18',
      timeRange: '06:00 - 14:30',
      hours: 8.5,
      shiftType: 'Morning Shift',
      location: 'Terminal A (T-04) • Ramp Operations',
      status: 'Confirmed',
    },
    {
      id: 'W45-3',
      day: 'Wed',
      date: 'Mar 19',
      timeRange: '08:30 - 16:30',
      hours: 8,
      shiftType: 'Day Shift',
      location: 'Terminal A (T-04) • Baggage Handling',
      status: 'Confirmed',
    },
    {
      id: 'W45-4',
      day: 'Thu',
      date: 'Mar 20',
      timeRange: '-',
      hours: 0,
      shiftType: 'Off Duty',
      location: '-',
      status: 'Off Duty',
    },
    {
      id: 'W45-5',
      day: 'Fri',
      date: 'Mar 21',
      timeRange: '13:00 - 21:00',
      hours: 8,
      shiftType: 'Evening Shift',
      location: 'Logistics Hub 2 • Cargo Dispatch',
      status: 'Confirmed',
    },
    {
      id: 'W45-6',
      day: 'Sat',
      date: 'Mar 22',
      timeRange: '07:00 - 15:00',
      hours: 8,
      shiftType: 'Standby Reserve',
      location: 'Station Standby Center',
      status: 'Standby',
    },
    {
      id: 'W45-7',
      day: 'Sun',
      date: 'Mar 23',
      timeRange: '-',
      hours: 0,
      shiftType: 'Off Duty',
      location: '-',
      status: 'Off Duty',
    },
  ],
  W46: [
    {
      id: 'W46-1',
      day: 'Mon',
      date: 'Mar 24',
      timeRange: '06:00 - 14:30',
      hours: 8.5,
      shiftType: 'Morning Shift',
      location: 'Terminal A (T-04) • Ramp Operations',
      status: 'Confirmed',
    },
    {
      id: 'W46-2',
      day: 'Tue',
      date: 'Mar 25',
      timeRange: '06:00 - 14:30',
      hours: 8.5,
      shiftType: 'Morning Shift',
      location: 'Terminal A (T-04) • Ramp Operations',
      status: 'Confirmed',
    },
    {
      id: 'W46-3',
      day: 'Wed',
      date: 'Mar 26',
      timeRange: '08:30 - 16:30',
      hours: 8,
      shiftType: 'Day Shift',
      location: 'Terminal B • Gate Support',
      status: 'Confirmed',
    },
    {
      id: 'W46-4',
      day: 'Thu',
      date: 'Mar 27',
      timeRange: '-',
      hours: 0,
      shiftType: 'Off Duty',
      location: '-',
      status: 'Off Duty',
    },
    {
      id: 'W46-5',
      day: 'Fri',
      date: 'Mar 28',
      timeRange: '13:00 - 21:00',
      hours: 8,
      shiftType: 'Evening Shift',
      location: 'Logistics Hub 2 • Cargo Dispatch',
      status: 'Confirmed',
    },
    {
      id: 'W46-6',
      day: 'Sat',
      date: 'Mar 29',
      timeRange: '-',
      hours: 0,
      shiftType: 'Off Duty',
      location: '-',
      status: 'Off Duty',
    },
    {
      id: 'W46-7',
      day: 'Sun',
      date: 'Mar 30',
      timeRange: '-',
      hours: 0,
      shiftType: 'Off Duty',
      location: '-',
      status: 'Off Duty',
    },
  ],
};

const NAV_SECTIONS: NavSection[] = [
  {
    items: [
      { label: 'Dashboard' },
      { label: 'My Roster' },
      { label: 'My Availability' },
      { label: 'My Leave Requests' },
      { label: 'Notifications', badge: '2' },
    ],
  },
];

export function MyRosterPage() {
  const navigate = useNavigate();
  const { user, offlineNotice, logout } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  const [cycle, setCycle] = useState<'W45' | 'W46'>('W45');
  const [searchQuery, setSearchQuery] = useState('');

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
    if (label === 'My Availability') navigate(ROUTES.AVAILABILITY);
    if (label === 'My Leave Requests') navigate(ROUTES.LEAVE);
    if (label === 'Notifications') navigate(ROUTES.NOTIFICATIONS);
  }

  const shifts = CYCLES[cycle].filter((s) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      s.day.toLowerCase().includes(q) ||
      s.shiftType.toLowerCase().includes(q) ||
      s.location.toLowerCase().includes(q)
    );
  });

  const totalHours = CYCLES[cycle].reduce((sum, s) => sum + s.hours, 0);
  const workingDays = CYCLES[cycle].filter((s) => s.status !== 'Off Duty').length;

  return (
    <DashboardLayout
      portalLabel="Employee Portal"
      breadcrumbSection="Employee Self-Service"
      breadcrumbPage="My Published Roster"
      navSections={NAV_SECTIONS}
      activeNav="My Roster"
      onSelectNav={handleSelectNav}
      searchPlaceholder="Search shifts or location..."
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
            Module 5 • Published Personal Schedule
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white">
            My Weekly Roster
          </h1>
          <p className="mt-0.5 text-xs text-slate-400">
            Confirmed shifts published by your department manager.
          </p>
        </div>

        <div className="flex rounded-xl border border-white/10 bg-[#0d1424] p-1">
          {(['W45', 'W46'] as const).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCycle(c)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-medium cursor-pointer ${
                cycle === c
                  ? 'bg-[#dfc090] text-[#0b1120]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Cycle {c}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5">
          <span className="text-[10px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
            Published Cycle
          </span>
          <p className="mt-2 text-2xl font-bold text-white">Cycle {cycle}</p>
        </div>
        <div className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5">
          <span className="text-[10px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
            Scheduled Hours
          </span>
          <p className="mt-2 text-2xl font-bold text-emerald-400">
            {totalHours.toFixed(1)}h
          </p>
        </div>
        <div className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5">
          <span className="text-[10px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
            Active Duty Days
          </span>
          <p className="mt-2 text-2xl font-bold text-[#e4c698]">
            {workingDays} Days
          </p>
        </div>
      </div>

      <section className="rounded-2xl border border-white/[0.08] bg-[#0d1424]/95 p-5 space-y-3">
        {shifts.map((shift) => {
          const badge =
            shift.status === 'Confirmed'
              ? 'border-emerald-500/30 bg-emerald-950/60 text-emerald-400'
              : shift.status === 'Standby'
                ? 'border-sky-500/30 bg-sky-950/60 text-sky-300'
                : 'border-white/10 bg-[#141c2f] text-slate-500';

          return (
            <div
              key={shift.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-[#111b30]/80 px-4 py-3"
            >
              <div className="flex items-center gap-4">
                <div className="w-20">
                  <p className="text-xs font-semibold text-white">
                    {shift.day}
                  </p>
                  <p className="text-[10px] text-slate-400">{shift.date}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-white">
                    {shift.shiftType}{' '}
                    {shift.timeRange !== '-' && (
                      <span className="font-mono text-[11px] text-[#e4c698]">
                        ({shift.timeRange})
                      </span>
                    )}
                  </p>
                  <p className="text-[11px] text-slate-400">{shift.location}</p>
                </div>
              </div>

              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${badge}`}
              >
                {shift.status}
              </span>
            </div>
          );
        })}
      </section>
    </DashboardLayout>
  );
}
