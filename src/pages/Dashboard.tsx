import {
  RefreshCw,
  Download,
  Users,
  CheckCircle2,
  UserX,
  CalendarX2,
  Clock,
  LogIn,
  LogOut,
  ArrowRight,
  UserCheck,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { DAILY_HOURLY_DATA, MONTHLY_TREND_DATA, WEEKLY_TREND_DATA } from '../data/seedData';
import { StatusBadge } from '../components/StatusBadge';
import { downloadCsv } from '../utils/export';

export function Dashboard() {
  const {
    devices,
    departments,
    livePunches,
    attendance,
    navigate,
    syncAllDevices,
    showToast,
    settings,
  } = useApp();

  const totalEmployees = departments.reduce((acc, d) => acc + d.employeeCount, 0);
  const presentToday = departments.reduce((acc, d) => acc + d.presentToday, 0);
  const lateArrivals = departments.reduce((acc, d) => acc + d.lateToday, 0);
  const absentToday = departments.reduce((acc, d) => acc + d.absentToday, 0);
  const onLeave = Math.max(0, totalEmployees - presentToday - absentToday);
  const inRecords = devices
    .filter((d) => d.purpose === 'IN Attendance')
    .reduce((acc, d) => acc + d.todayPunches, 0);
  const outRecords = devices
    .filter((d) => d.purpose === 'OUT Attendance')
    .reduce((acc, d) => acc + d.todayPunches, 0);
  const currentlyInside = Math.max(0, inRecords - outRecords);

  const presentPct = totalEmployees > 0 ? ((presentToday / totalEmployees) * 100).toFixed(1) : '0.0';
  const absentPct = totalEmployees > 0 ? ((absentToday / totalEmployees) * 100).toFixed(1) : '0.0';
  const onTimeCount = Math.max(0, presentToday - lateArrivals);

  const circumference = 2 * Math.PI * 40;
  const dashOffset = circumference * (1 - (totalEmployees > 0 ? presentToday / totalEmployees : 0));

  const deptChartData = departments.map((d) => ({
    name: d.name.split(' ')[0],
    present: d.presentToday,
    absent: d.absentToday,
  }));

  const handleDailyReport = () => {
    downloadCsv(
      'attendx-daily-report-2026-12-22.csv',
      ['Employee ID', 'Name', 'Department', 'Date', 'IN Time', 'OUT Time', 'Duration', 'Overtime (m)', 'Status'],
      attendance.map((r) => [
        r.employeeId,
        r.employeeName,
        r.department,
        r.date,
        r.inTime ?? '—',
        r.outTime ?? '—',
        r.duration,
        r.overtimeMinutes ?? 0,
        r.status,
      ]),
    );
    showToast('Daily attendance report exported as CSV (DEMO dataset).', 'success');
  };

  return (
    <main className="flex-1 p-page-margin flex flex-col gap-section max-w-7xl w-full mx-auto">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">Attendance Overview</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Centralized dual-terminal attendance dashboard · Timezone: {settings.primaryTimezone}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <button
            type="button"
            onClick={syncAllDevices}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-150 shadow-sm cursor-pointer whitespace-nowrap shrink-0"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span className="font-label text-label-lg">Sync Devices (Demo)</span>
          </button>
          <button
            type="button"
            onClick={handleDailyReport}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded bg-light-secondary text-light-on-secondary hover:bg-light-primary transition-colors duration-150 shadow-sm cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span className="font-label text-label-lg">Daily Report</span>
          </button>
        </div>
      </div>

      {/* 8 Summary KPI Cards (4x2 balanced grid) */}
      <section aria-label="Attendance summary metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-sm h-full">
          <header className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-light-on-surface-variant">Total Employees</span>
            <span className="w-8 h-8 rounded bg-light-primary-container text-light-on-primary-container flex items-center justify-center shrink-0">
              <Users className="w-4 h-4" aria-hidden="true" />
            </span>
          </header>
          <div className="flex items-center justify-between gap-2">
            <span className="font-display text-display-md text-light-on-surface tabular-nums">{totalEmployees}</span>
            <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
              {departments.length} Depts
            </span>
          </div>
        </article>

        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-sm h-full">
          <header className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-light-on-surface-variant">Present Today</span>
            <span className="w-8 h-8 rounded bg-light-success-container text-light-on-success-container flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            </span>
          </header>
          <div className="flex items-center justify-between gap-2">
            <span className="font-display text-display-md text-light-on-surface tabular-nums">{presentToday}</span>
            <StatusBadge label={`${presentPct}%`} tone="success" />
          </div>
        </article>

        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-sm h-full">
          <header className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-light-on-surface-variant">Absent Today</span>
            <span className="w-8 h-8 rounded bg-light-error-container text-light-on-error-container flex items-center justify-center shrink-0">
              <UserX className="w-4 h-4" aria-hidden="true" />
            </span>
          </header>
          <div className="flex items-center justify-between gap-2">
            <span className="font-display text-display-md text-light-on-surface tabular-nums">{absentToday}</span>
            <StatusBadge label={`${absentPct}%`} tone="error" />
          </div>
        </article>

        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-sm h-full">
          <header className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-light-on-surface-variant">On Leave</span>
            <span className="w-8 h-8 rounded bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
              <CalendarX2 className="w-4 h-4" aria-hidden="true" />
            </span>
          </header>
          <div className="flex items-center justify-between gap-2">
            <span className="font-display text-display-md text-light-on-surface tabular-nums">{onLeave}</span>
            <StatusBadge label="Approved" tone="info" />
          </div>
        </article>

        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-sm h-full">
          <header className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-light-on-surface-variant">Late Arrivals</span>
            <span className="w-8 h-8 rounded bg-light-warning-container text-light-on-warning-container flex items-center justify-center shrink-0">
              <Clock className="w-4 h-4" aria-hidden="true" />
            </span>
          </header>
          <div className="flex items-center justify-between gap-2">
            <span className="font-display text-display-md text-light-on-surface tabular-nums">{lateArrivals}</span>
            <StatusBadge label="> 15m" tone="warning" />
          </div>
        </article>

        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-sm h-full">
          <header className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-light-on-surface-variant">Currently Inside</span>
            <span className="w-8 h-8 rounded bg-light-success-container text-light-on-success-container flex items-center justify-center shrink-0">
              <UserCheck className="w-4 h-4" aria-hidden="true" />
            </span>
          </header>
          <div className="flex items-center justify-between gap-2">
            <span className="font-display text-display-md text-light-on-surface tabular-nums">{currentlyInside}</span>
            <span className="font-label text-label-sm text-light-on-surface-variant">IN − OUT</span>
          </div>
        </article>

        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-sm h-full">
          <header className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-light-on-surface-variant">IN Records (BIO001)</span>
            <span className="w-8 h-8 rounded bg-light-primary-container text-light-on-primary-container flex items-center justify-center shrink-0">
              <LogIn className="w-4 h-4" aria-hidden="true" />
            </span>
          </header>
          <div className="flex items-center justify-between gap-2">
            <span className="font-display text-display-md text-light-on-surface tabular-nums">{inRecords}</span>
            <StatusBadge label="DEMO" tone="warning" square />
          </div>
        </article>

        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-sm h-full">
          <header className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-light-on-surface-variant">OUT Records (BIO002)</span>
            <span className="w-8 h-8 rounded bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
              <LogOut className="w-4 h-4" aria-hidden="true" />
            </span>
          </header>
          <div className="flex items-center justify-between gap-2">
            <span className="font-display text-display-md text-light-on-surface tabular-nums">{outRecords}</span>
            <StatusBadge label="DEMO" tone="warning" square />
          </div>
        </article>
      </section>

      {/* Dual Biometric Device Status Overview + Daily Attendance Rate */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-stretch">
        <div className="lg:col-span-2 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-md">
            <div>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Biometric Device Connectivity
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Dedicated IN/OUT architecture routed through local Windows Sync Agent over HTTPS
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('biometric-devices')}
              className="inline-flex items-center gap-1 font-label text-label-md text-light-secondary hover:underline cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Manage Devices</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            {devices.slice(0, 2).map((dev) => {
              const isIn = dev.purpose === 'IN Attendance';
              return (
                <div
                  key={dev.id}
                  className="border border-light-outline-variant rounded p-gutter-md bg-light-surface flex flex-col gap-gutter-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-9 h-9 rounded flex items-center justify-center shrink-0 ${
                          isIn
                            ? 'bg-light-primary-container text-light-on-primary-container'
                            : 'bg-light-secondary-container text-light-on-secondary-container'
                        }`}
                      >
                        {isIn ? <LogIn className="w-4 h-4" /> : <LogOut className="w-4 h-4" />}
                      </span>
                      <div className="min-w-0">
                        <h3 className="font-title text-title-md text-light-on-surface truncate">
                          {dev.name} – {isIn ? 'IN' : 'OUT'}
                        </h3>
                        <p className="font-mono text-mono-sm text-light-on-surface-variant truncate tabular-nums">
                          {dev.id} · {dev.deviceModel ?? 'Terminal'}
                        </p>
                      </div>
                    </div>
                    <StatusBadge
                      label={dev.adapterType === 'MockBiometricAdapter' ? 'DEMO' : dev.status}
                      tone={dev.adapterType === 'MockBiometricAdapter' ? 'warning' : undefined}
                      withDot
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-gutter-sm pt-2 border-t border-light-outline-variant">
                    <div>
                      <span className="font-label text-label-sm text-light-on-surface-variant block">Last Sync</span>
                      <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                        {dev.lastSyncTime}
                      </span>
                    </div>
                    <div>
                      <span className="font-label text-label-sm text-light-on-surface-variant block">Adapter</span>
                      <span className="font-mono text-mono-sm text-light-on-surface truncate block">
                        {dev.adapterType === 'MockBiometricAdapter' ? 'MockAdapter' : dev.adapterType}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Daily Attendance Percentage Gauge Card */}
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md">
          <div>
            <h2 className="font-headline text-headline-md text-light-on-surface">Daily Attendance Rate</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">Active workforce check-in ratio</p>
          </div>
          <div className="flex items-center gap-gutter-lg">
            <div className="relative w-28 h-28 shrink-0">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90" aria-hidden="true">
                <circle cx="50" cy="50" r="40" fill="none" stroke="#E5EEFF" strokeWidth="12" />
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke="#2563EB"
                  strokeWidth="12"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
                  {presentPct}%
                </span>
              </div>
            </div>
            <div className="flex flex-col gap-2 flex-1">
              <div className="flex items-center justify-between">
                <span className="font-body text-body-sm text-light-on-surface-variant">On Time</span>
                <span className="font-mono text-mono-sm text-light-success tabular-nums">{onTimeCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-body text-body-sm text-light-on-surface-variant">Late</span>
                <span className="font-mono text-mono-sm text-light-warning tabular-nums">{lateArrivals}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-body text-body-sm text-light-on-surface-variant">Leave / Absent</span>
                <span className="font-mono text-mono-sm text-light-error tabular-nums">{onLeave + absentToday}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Recharts Analytics Grid (Daily, Weekly, Monthly, Department) */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg items-stretch">
        {/* Daily Hourly IN/OUT Chart */}
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <div>
            <h2 className="font-headline text-title-lg text-light-on-surface">Daily Attendance Chart (IN vs OUT)</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">Hourly punches from BIO001 &amp; BIO002</p>
          </div>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={DAILY_HOURLY_DATA} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EEFF" />
                <XAxis dataKey="hour" tick={{ fontSize: 12, fill: '#44474E' }} />
                <YAxis tick={{ fontSize: 12, fill: '#44474E' }} />
                <Tooltip />
                <Bar dataKey="inCount" name="IN (BIO001)" fill="#2563EB" radius={[4, 4, 0, 0]} />
                <Bar dataKey="outCount" name="OUT (BIO002)" fill="#142B4D" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Weekly Attendance Chart */}
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <div>
            <h2 className="font-headline text-title-lg text-light-on-surface">Weekly Attendance Trend</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">Mon–Sat present percentage</p>
          </div>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={WEEKLY_TREND_DATA} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EEFF" />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#44474E' }} />
                <YAxis domain={[70, 100]} tick={{ fontSize: 12, fill: '#44474E' }} />
                <Tooltip formatter={(val) => [`${val}%`, 'Present Rate']} />
                <Bar dataKey="pct" name="Present %" fill="#2563EB" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Monthly Attendance Chart */}
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <div>
            <h2 className="font-headline text-title-lg text-light-on-surface">Monthly Attendance Chart</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">Jul – Dec 2026 average presence</p>
          </div>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={MONTHLY_TREND_DATA} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EEFF" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#44474E' }} />
                <YAxis domain={[75, 100]} tick={{ fontSize: 12, fill: '#44474E' }} />
                <Tooltip formatter={(val) => [`${val}%`, 'Monthly Avg']} />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#2563EB"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#142B4D' }}
                  activeDot={{ r: 6, fill: '#2563EB' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Department-wise Attendance Chart */}
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <div>
            <h2 className="font-headline text-title-lg text-light-on-surface">Department-wise Attendance</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">Present vs absent headcount today</p>
          </div>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptChartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EEFF" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#44474E' }} />
                <YAxis tick={{ fontSize: 12, fill: '#44474E' }} />
                <Tooltip />
                <Bar dataKey="present" name="Present" fill="#16A34A" radius={[4, 4, 0, 0]} />
                <Bar dataKey="absent" name="Absent" fill="#DC2626" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Live Attendance Activity & Recent Attendance Table */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-gutter-lg items-start">
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-title-lg text-light-on-surface">Recent Attendance Activity</h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">Simulated terminal punch stream</p>
            </div>
            <StatusBadge label="DEMO" tone="warning" />
          </div>

          <div className="flex flex-col divide-y divide-light-outline-variant">
            {livePunches.slice(0, 4).map((punch) => (
              <button
                key={punch.id}
                type="button"
                onClick={() => navigate('employee-details', punch.employeeId)}
                className="py-3 flex items-center justify-between gap-3 text-left hover:bg-light-surface-container-low/60 -mx-2 px-2 rounded transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="font-label text-label-lg text-light-on-surface truncate">{punch.employeeName}</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                    {punch.employeeId} · {punch.department}
                  </p>
                  <p className="font-mono text-mono-sm text-light-on-surface-variant truncate">{punch.deviceName}</p>
                </div>
                <div className="text-right shrink-0">
                  <StatusBadge label={punch.badgeText} tone={punch.variant} square />
                  <p className="font-mono text-mono-sm text-light-on-surface tabular-nums mt-1">{punch.time}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="xl:col-span-2 bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-sm overflow-hidden">
          <div className="p-gutter-lg border-b border-light-outline-variant flex items-center justify-between gap-gutter-md">
            <div>
              <h2 className="font-headline text-title-lg text-light-on-surface">Recent Attendance Records</h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Demo IN/OUT logs across departments
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('attendance')}
              className="inline-flex items-center gap-1 font-label text-label-md text-light-secondary hover:underline cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>View All Records</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                    Employee ID
                  </th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                    Name
                  </th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                    Department
                  </th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                    IN Time
                  </th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                    OUT Time
                  </th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {attendance.slice(0, 5).map((rec) => {
                  const displayStatus =
                    rec.status === 'Late Arrival'
                      ? 'Late'
                      : rec.status === 'Early Departure'
                        ? 'Checked Out'
                        : rec.status;
                  return (
                    <tr key={rec.id} className="hover:bg-light-surface-container-low transition-colors duration-150">
                      <td className="px-gutter-md py-3.5 font-mono text-mono-md text-light-on-surface tabular-nums whitespace-nowrap">
                        {rec.employeeId}
                      </td>
                      <td className="px-gutter-md py-3.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => navigate('employee-details', rec.employeeId)}
                          className="font-label text-body-md text-light-on-surface hover:text-light-secondary cursor-pointer"
                        >
                          {rec.employeeName}
                        </button>
                      </td>
                      <td className="px-gutter-md py-3.5 font-body text-body-md text-light-on-surface-variant whitespace-nowrap">
                        {rec.department}
                      </td>
                      <td className="px-gutter-md py-3.5 font-mono text-mono-md text-light-on-surface tabular-nums whitespace-nowrap">
                        {rec.inTime ?? <span className="text-light-on-surface-variant">—</span>}
                      </td>
                      <td className="px-gutter-md py-3.5 font-mono text-mono-md text-light-on-surface tabular-nums whitespace-nowrap">
                        {rec.outTime ?? <span className="text-light-on-surface-variant">—</span>}
                      </td>
                      <td className="px-gutter-md py-3.5">
                        <StatusBadge label={displayStatus} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  );
}
