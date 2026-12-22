import { useMemo, useState } from 'react';
import { FileSpreadsheet, FileText } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { downloadCsv } from '../utils/export';

const REPORT_CATEGORIES = [
  { id: 'daily', title: 'Daily Attendance Report', desc: 'IN/OUT timestamps & status' },
  { id: 'monthly', title: 'Monthly Attendance Report', desc: '22-day payroll summary' },
  { id: 'employee', title: 'Employee Attendance Report', desc: 'Individual punch audit' },
  { id: 'department', title: 'Department Attendance Report', desc: 'Team-level presence rates' },
  { id: 'late', title: 'Late Arrival Report', desc: 'Grace period breaches' },
  { id: 'early', title: 'Early Departure Report', desc: 'Pre-shift OUT punches' },
  { id: 'missing', title: 'Missing Punch Report', desc: 'Unpaired BIO001/BIO002 logs' },
  { id: 'overtime', title: 'Overtime Report', desc: 'Extra hours by shift' },
] as const;

type ReportCategoryId = (typeof REPORT_CATEGORIES)[number]['id'];

export function ReportsAnalytics() {
  const { departments, employees, attendance, showToast } = useApp();
  const [selectedReport, setSelectedReport] = useState<ReportCategoryId>('daily');
  const [dateRange, setDateRange] = useState('2026-12-22');
  const [deptFilter, setDeptFilter] = useState('All Departments');
  const [empFilter, setEmpFilter] = useState('All Employees');

  const activeCategory = REPORT_CATEGORIES.find((c) => c.id === selectedReport) ?? REPORT_CATEGORIES[0];

  const rows = useMemo(() => {
    const base =
      deptFilter === 'All Departments' ? departments : departments.filter((d) => d.name === deptFilter);
    return base.map((d) => {
      const pct = d.employeeCount > 0 ? (d.presentToday / d.employeeCount) * 100 : 0;
      return {
        ...d,
        shortName: d.name.split(' ')[0],
        pct: Number(pct.toFixed(1)),
        pctStr: `${pct.toFixed(1)}%`,
      };
    });
  }, [departments, deptFilter]);

  const filteredAttendance = useMemo(() => {
    return attendance.filter((r) => {
      if (deptFilter !== 'All Departments' && !deptFilter.startsWith(r.department)) return false;
      if (empFilter !== 'All Employees' && r.employeeId !== empFilter) return false;
      if (selectedReport === 'late' && r.status !== 'Late Arrival') return false;
      if (selectedReport === 'early' && r.status !== 'Early Departure') return false;
      if (selectedReport === 'missing' && r.status !== 'Missing IN' && r.status !== 'Missing OUT') return false;
      if (selectedReport === 'overtime' && !(r.overtimeMinutes && r.overtimeMinutes > 0)) return false;
      return true;
    });
  }, [attendance, deptFilter, empFilter, selectedReport]);

  const showDetailedAttendance =
    selectedReport === 'late' ||
    selectedReport === 'early' ||
    selectedReport === 'missing' ||
    selectedReport === 'overtime' ||
    selectedReport === 'employee';

  const handleExcel = () => {
    if (showDetailedAttendance) {
      downloadCsv(
        `attendx-${selectedReport}-report-${dateRange}.csv`,
        ['Employee ID', 'Name', 'Department', 'Date', 'IN', 'OUT', 'Duration', 'Overtime (m)', 'Status'],
        filteredAttendance.map((r) => [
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
    } else {
      downloadCsv(
        `attendx-${selectedReport}-report-${dateRange}.csv`,
        ['Department', 'Total Staff', 'Present', 'Absent', 'Late Arrivals', 'Attendance %'],
        rows.map((r) => [r.name, r.employeeCount, r.presentToday, r.absentToday, r.lateToday, r.pctStr]),
      );
    }
    showToast(`Exported ${activeCategory.title} as CSV.`, 'success');
  };

  const handlePdf = () => {
    showToast('Opening print dialog for PDF export...', 'info');
    window.setTimeout(() => window.print(), 250);
  };

  const handleGenerate = () => {
    showToast(`Generated ${activeCategory.title} for ${dateRange}.`, 'success');
  };

  return (
    <main className="flex-1 p-page-margin flex flex-col gap-section max-w-7xl w-full mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">Reports &amp; Analytics</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Payroll-ready attendance reports, exception audits, and overtime summaries (DEMO dataset)
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-sm no-print">
          <button
            type="button"
            onClick={handleExcel}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-150 shadow-sm cursor-pointer whitespace-nowrap shrink-0"
          >
            <FileSpreadsheet className="w-4 h-4 text-light-success" aria-hidden="true" />
            <span className="font-label text-label-lg">Excel Export</span>
          </button>
          <button
            type="button"
            onClick={handlePdf}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-150 shadow-sm cursor-pointer whitespace-nowrap shrink-0"
          >
            <FileText className="w-4 h-4 text-light-error" aria-hidden="true" />
            <span className="font-label text-label-lg">PDF Export</span>
          </button>
        </div>
      </div>

      {/* 8 Report Categories Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch no-print">
        {REPORT_CATEGORIES.map((cat) => {
          const isSelected = selectedReport === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedReport(cat.id)}
              className={`text-left bg-light-surface-container-lowest rounded-md p-gutter-md shadow-sm flex flex-col gap-1 cursor-pointer transition-colors duration-150 ${
                isSelected
                  ? 'border-2 border-light-secondary'
                  : 'border border-light-outline-variant hover:border-light-secondary'
              }`}
            >
              <span
                className={`font-title text-title-md ${
                  isSelected ? 'text-light-secondary' : 'text-light-on-surface'
                }`}
              >
                {cat.title}
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant">{cat.desc}</span>
            </button>
          );
        })}
      </section>

      {/* Filters & Recharts Chart */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md no-print">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface-variant">Date</span>
            <input
              type="date"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-mono text-mono-sm text-light-on-surface"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface-variant">Department Filter</span>
            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-sm text-light-on-surface"
            >
              <option>All Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.name}>
                  {d.name}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface-variant">Employee Filter</span>
            <select
              value={empFilter}
              onChange={(e) => setEmpFilter(e.target.value)}
              className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-sm text-light-on-surface"
            >
              <option>All Employees</option>
              {employees.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.fullName} ({e.id})
                </option>
              ))}
            </select>
          </label>
          <div className="flex items-end">
            <button
              type="button"
              onClick={handleGenerate}
              className="w-full px-4 py-2 rounded bg-light-secondary text-light-on-secondary hover:bg-light-primary font-label text-label-lg cursor-pointer transition-colors"
            >
              Generate Report
            </button>
          </div>
        </div>

        <div className="pt-4 border-t border-light-outline-variant">
          <h2 className="font-headline text-title-lg text-light-on-surface mb-4">
            {activeCategory.title} — Comparison ({dateRange})
          </h2>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={rows} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EEFF" />
                <XAxis dataKey="shortName" tick={{ fontSize: 12, fill: '#44474E' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#44474E' }} />
                <Tooltip formatter={(val) => [`${val}%`, 'Attendance Rate']} />
                <Bar dataKey="pct" name="Attendance %" fill="#2563EB" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Report Data Table */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          {showDetailedAttendance ? (
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                    Employee
                  </th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                    Date
                  </th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                    IN
                  </th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                    OUT
                  </th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                    Duration
                  </th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                    Overtime
                  </th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {filteredAttendance.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-gutter-md py-8 text-center font-body text-body-sm text-light-on-surface-variant">
                      No records match the selected report filters.
                    </td>
                  </tr>
                ) : (
                  filteredAttendance.map((r) => (
                    <tr key={r.id} className="hover:bg-light-surface-container-low">
                      <td className="px-gutter-md py-3.5 whitespace-nowrap">
                        <span className="font-label text-label-md text-light-on-surface">{r.employeeName}</span>
                        <span className="block font-mono text-mono-sm text-light-on-surface-variant">
                          {r.employeeId} · {r.department}
                        </span>
                      </td>
                      <td className="px-gutter-md py-3.5 font-mono text-mono-sm tabular-nums">{r.date}</td>
                      <td className="px-gutter-md py-3.5 font-mono text-mono-sm tabular-nums">{r.inTime ?? '—'}</td>
                      <td className="px-gutter-md py-3.5 font-mono text-mono-sm tabular-nums">{r.outTime ?? '—'}</td>
                      <td className="px-gutter-md py-3.5 font-mono text-mono-sm tabular-nums">{r.duration}</td>
                      <td className="px-gutter-md py-3.5 font-mono text-mono-sm text-light-success tabular-nums">
                        {r.overtimeMinutes ? `+${r.overtimeMinutes}m` : '0m'}
                      </td>
                      <td className="px-gutter-md py-3.5 font-label text-label-sm">{r.status}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                    Department
                  </th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                    Total Staff
                  </th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                    Present
                  </th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                    Absent
                  </th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                    Late Arrivals
                  </th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                    Attendance %
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {rows.map((r) => (
                  <tr key={r.id} className="hover:bg-light-surface-container-low transition-colors duration-150">
                    <td className="px-gutter-md py-3.5 font-label text-label-lg text-light-on-surface whitespace-nowrap">
                      {r.name}
                    </td>
                    <td className="px-gutter-md py-3.5 font-mono text-mono-md tabular-nums">{r.employeeCount}</td>
                    <td className="px-gutter-md py-3.5 font-mono text-mono-md text-light-success tabular-nums">
                      {r.presentToday}
                    </td>
                    <td className="px-gutter-md py-3.5 font-mono text-mono-md text-light-error tabular-nums">
                      {r.absentToday}
                    </td>
                    <td className="px-gutter-md py-3.5 font-mono text-mono-md text-light-warning tabular-nums">
                      {r.lateToday}
                    </td>
                    <td className="px-gutter-md py-3.5 font-mono text-mono-md tabular-nums">{r.pctStr}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </main>
  );
}
