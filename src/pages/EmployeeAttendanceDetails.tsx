import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { DEFAULT_DECEMBER_CALENDAR } from '../data/seedData';
import { CalendarDayEntry } from '../types';
import { StatusBadge } from '../components/StatusBadge';

export function EmployeeAttendanceDetails() {
  const { employees, selectedEmployeeId } = useApp();
  const employee = employees.find((e) => e.id === selectedEmployeeId) ?? employees[0];
  const [selectedDay, setSelectedDay] = useState<CalendarDayEntry | null>(
    DEFAULT_DECEMBER_CALENDAR.find((d) => d.day === 22) ?? null,
  );

  const historyRows = [
    { date: '2026-12-22', inTime: '08:54 AM', outTime: '—', total: 'In Progress', status: 'Present' },
    { date: '2026-12-21', inTime: '08:51 AM', outTime: '06:08 PM', total: '08h 17m', status: 'Present' },
    { date: '2026-12-15', inTime: '09:24 AM', outTime: '06:12 PM', total: '07h 48m', status: 'Late Arrival' },
    { date: '2026-12-10', inTime: '08:52 AM', outTime: '—', total: 'Incomplete', status: 'Missing OUT' },
    { date: '2026-12-04', inTime: '09:19 AM', outTime: '06:15 PM', total: '07h 56m', status: 'Late Arrival' },
  ];

  const getCellStyle = (entry: CalendarDayEntry) => {
    switch (entry.status) {
      case 'P':
        return 'bg-light-success-container text-light-on-success-container hover:ring-1 hover:ring-light-success';
      case 'Late':
        return 'bg-light-warning-container text-light-on-warning-container hover:ring-1 hover:ring-light-warning';
      case 'Miss':
        return 'bg-light-error-container text-light-on-error-container hover:ring-1 hover:ring-light-error';
      case 'Today':
        return 'bg-light-secondary text-light-on-secondary ring-2 ring-deep-navy';
      case 'Off':
        return 'bg-light-surface border border-light-outline-variant text-light-on-surface-variant';
      default:
        return 'bg-light-surface border border-light-outline-variant text-light-on-surface-variant opacity-60';
    }
  };

  return (
    <main className="flex-1 p-page-margin flex flex-col gap-section max-w-7xl w-full mx-auto">
      {/* Employee Profile Summary Header */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-wrap items-center justify-between gap-gutter-lg">
        <div className="flex items-center gap-gutter-md">
          <div className="w-16 h-16 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center font-headline text-headline-md shrink-0">
            <span>{employee.initials}</span>
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-headline text-headline-lg text-light-on-surface">{employee.fullName}</h1>
              <StatusBadge label={employee.status} />
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {employee.designation} · {employee.department} Department
            </p>
            <div className="flex flex-wrap items-center gap-gutter-md mt-2">
              <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">ID: {employee.id}</span>
              <span className="font-mono text-mono-sm text-light-secondary tabular-nums">
                Biometric ID: {employee.biometricId}
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant">Shift: {employee.shift}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-gutter-md">
          <div className="px-gutter-md py-2.5 rounded bg-light-surface border border-light-outline-variant text-center">
            <span className="font-label text-label-sm text-light-on-surface-variant block">Total Hours (Dec)</span>
            <span className="font-headline text-title-lg text-light-on-surface tabular-nums">142h 15m</span>
          </div>
          <div className="px-gutter-md py-2.5 rounded bg-light-surface border border-light-outline-variant text-center">
            <span className="font-label text-label-sm text-light-on-surface-variant block">Late Arrivals</span>
            <span className="font-headline text-title-lg text-light-warning tabular-nums">2</span>
          </div>
          <div className="px-gutter-md py-2.5 rounded bg-light-surface border border-light-outline-variant text-center">
            <span className="font-label text-label-sm text-light-on-surface-variant block">Missing Punches</span>
            <span className="font-headline text-title-lg text-light-error tabular-nums">1</span>
          </div>
        </div>
      </section>

      {/* Monthly Attendance Calendar & Exceptions */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-start">
        <div className="lg:col-span-2 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              December 2026 Attendance Calendar
            </h2>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-on-surface-variant">
                <span className="w-2.5 h-2.5 rounded-full bg-light-success" />
                Present
              </span>
              <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-on-surface-variant">
                <span className="w-2.5 h-2.5 rounded-full bg-light-warning" />
                Late
              </span>
              <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-on-surface-variant">
                <span className="w-2.5 h-2.5 rounded-full bg-light-error" />
                Missing Punch
              </span>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2 text-center">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
              <span key={d} className="font-label text-label-sm text-light-on-surface-variant py-1">
                {d}
              </span>
            ))}

            {DEFAULT_DECEMBER_CALENDAR.map((entry, idx) => (
              <button
                key={`${entry.day}-${idx}`}
                type="button"
                disabled={entry.status === 'Empty'}
                onClick={() => setSelectedDay(entry)}
                className={`p-2 rounded transition-all cursor-pointer disabled:cursor-default ${getCellStyle(entry)} ${
                  selectedDay?.day === entry.day && selectedDay?.status === entry.status
                    ? 'ring-2 ring-royal-blue'
                    : ''
                }`}
              >
                <span className="font-mono text-mono-sm block tabular-nums">{entry.day}</span>
                {entry.status !== 'Empty' && <span className="font-label text-label-sm">{entry.status}</span>}
              </button>
            ))}
          </div>

          {selectedDay && selectedDay.status !== 'Empty' && (
            <div className="p-3 rounded bg-light-surface border border-light-outline-variant flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-label text-label-md text-light-on-surface">
                  Dec {selectedDay.day}, 2026 ·{' '}
                  {selectedDay.status === 'P'
                    ? 'Present'
                    : selectedDay.status === 'Late'
                      ? 'Late Arrival'
                      : selectedDay.status === 'Miss'
                        ? 'Missing Punch'
                        : selectedDay.status === 'Today'
                          ? 'In Progress'
                          : 'Weekend Off'}
                </p>
                <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  {selectedDay.inTime ? `IN: ${selectedDay.inTime} (BIO001)` : 'No IN punch'} ·{' '}
                  {selectedDay.outTime ? `OUT: ${selectedDay.outTime} (BIO002)` : 'No OUT punch'}
                </p>
              </div>
              {selectedDay.note && (
                <span className="font-body text-body-sm text-light-on-surface-variant">{selectedDay.note}</span>
              )}
            </div>
          )}
        </div>

        {/* Late Arrivals & Missing Punch Records */}
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <h2 className="font-headline text-title-lg text-light-on-surface">Exceptions &amp; Alerts</h2>
          <div className="flex flex-col gap-3">
            <div className="p-3 rounded border border-light-outline-variant bg-light-warning-container text-light-on-warning-container">
              <p className="font-label text-label-md">Late Arrival · Dec 15, 2026</p>
              <p className="font-mono text-mono-sm mt-0.5 tabular-nums">IN: 09:24 AM (+24m) via BIO001</p>
            </div>
            <div className="p-3 rounded border border-light-outline-variant bg-light-error-container text-light-on-error-container">
              <p className="font-label text-label-md">Missing OUT Punch · Dec 10, 2026</p>
              <p className="font-mono text-mono-sm mt-0.5 tabular-nums">IN: 08:52 AM · OUT: No record on BIO002</p>
            </div>
            <div className="p-3 rounded border border-light-outline-variant bg-light-warning-container text-light-on-warning-container">
              <p className="font-label text-label-md">Late Arrival · Dec 04, 2026</p>
              <p className="font-mono text-mono-sm mt-0.5 tabular-nums">IN: 09:19 AM (+19m) via BIO001</p>
            </div>
          </div>
        </div>
      </section>

      {/* Attendance History Table */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-sm overflow-hidden">
        <div className="p-gutter-lg border-b border-light-outline-variant">
          <h2 className="font-headline text-headline-md text-light-on-surface">Attendance History</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
              <tr>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                  Date
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                  IN Time (BIO001)
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                  OUT Time (BIO002)
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                  Total Working Hours
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {historyRows.map((row) => (
                <tr key={row.date} className="hover:bg-light-surface-container-low transition-colors duration-150">
                  <td className="px-gutter-md py-3.5 font-mono text-mono-md text-light-on-surface tabular-nums">
                    {row.date}
                  </td>
                  <td className="px-gutter-md py-3.5 font-mono text-mono-md text-light-on-surface tabular-nums">
                    {row.inTime}
                  </td>
                  <td className="px-gutter-md py-3.5 font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                    {row.outTime}
                  </td>
                  <td className="px-gutter-md py-3.5 font-mono text-mono-md text-light-on-surface tabular-nums">
                    {row.total}
                  </td>
                  <td className="px-gutter-md py-3.5">
                    <StatusBadge label={row.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
