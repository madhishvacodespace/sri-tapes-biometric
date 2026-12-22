import React, { useMemo, useState } from 'react';
import { FileSpreadsheet, FileText, Pencil, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AttendanceRecord, AttendanceStatus } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { downloadCsv } from '../utils/export';

const TABS = [
  "Today's Attendance",
  'Employee-wise',
  'IN Records (BIO001)',
  'OUT Records (BIO002)',
  'Missing IN',
  'Missing OUT',
  'Late Arrivals',
  'Early Departures',
  'Overtime',
] as const;

type AttendanceTab = (typeof TABS)[number];

const PAGE_SIZE = 7;

export function AttendanceManagement() {
  const { attendance, navigate, showToast, correctAttendance, settings } = useApp();
  const [activeTab, setActiveTab] = useState<AttendanceTab>("Today's Attendance");
  const [dateFilter, setDateFilter] = useState('');
  const [deptFilter, setDeptFilter] = useState('All Departments');
  const [empSearch, setEmpSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [page, setPage] = useState(1);

  const [editing, setEditing] = useState<AttendanceRecord | null>(null);
  const [editIn, setEditIn] = useState('');
  const [editOut, setEditOut] = useState('');
  const [editDuration, setEditDuration] = useState('');
  const [editOvertime, setEditOvertime] = useState(0);
  const [editStatus, setEditStatus] = useState<AttendanceStatus>('Present');
  const [editReason, setEditReason] = useState('');

  const filtered = useMemo(() => {
    const q = empSearch.trim().toLowerCase();
    return attendance.filter((rec) => {
      if (activeTab === 'IN Records (BIO001)' && rec.inDevice !== 'BIO001') return false;
      if (activeTab === 'OUT Records (BIO002)' && rec.outDevice !== 'BIO002') return false;
      if (activeTab === 'Missing IN' && rec.status !== 'Missing IN') return false;
      if (activeTab === 'Missing OUT' && rec.status !== 'Missing OUT') return false;
      if (activeTab === 'Late Arrivals' && rec.status !== 'Late Arrival') return false;
      if (activeTab === 'Early Departures' && rec.status !== 'Early Departure') return false;
      if (activeTab === 'Overtime' && !(rec.overtimeMinutes && rec.overtimeMinutes > 0)) return false;
      if (dateFilter && rec.date !== dateFilter) return false;
      if (deptFilter !== 'All Departments' && rec.department !== deptFilter) return false;
      if (statusFilter !== 'All Statuses' && rec.status !== statusFilter) return false;
      if (q && !rec.employeeName.toLowerCase().includes(q) && !rec.employeeId.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [attendance, activeTab, dateFilter, deptFilter, empSearch, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const openCorrection = (rec: AttendanceRecord) => {
    setEditing(rec);
    setEditIn(rec.inTime ?? '');
    setEditOut(rec.outTime ?? '');
    setEditDuration(rec.duration);
    setEditOvertime(rec.overtimeMinutes ?? 0);
    setEditStatus(rec.status);
    setEditReason('');
  };

  const submitCorrection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editReason.trim()) return;
    correctAttendance(editing.id, {
      inTime: editIn.trim() || null,
      outTime: editOut.trim() || null,
      duration: editDuration.trim() || editing.duration,
      overtimeMinutes: editOvertime,
      status: editStatus,
      reason: editReason.trim(),
    });
    setEditing(null);
  };

  const handleExcelExport = () => {
    downloadCsv(
      `attendx-attendance-${activeTab.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.csv`,
      ['Employee ID', 'Employee Name', 'Department', 'Date', 'IN Time', 'OUT Time', 'Duration', 'Overtime (m)', 'Status'],
      filtered.map((r) => [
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
    showToast(`Exported ${filtered.length} attendance records to CSV.`, 'success');
  };

  const handlePdfExport = () => {
    showToast('Opening print dialog for PDF export...', 'info');
    window.setTimeout(() => window.print(), 250);
  };

  return (
    <main className="flex-1 p-page-margin flex flex-col gap-section max-w-7xl w-full mx-auto">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">Attendance Management</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            BIO001=IN · BIO002=OUT · Duplicate-safe event keys · Displayed in {settings.primaryTimezone}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-sm no-print">
          <button
            type="button"
            onClick={handleExcelExport}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-150 shadow-sm cursor-pointer whitespace-nowrap shrink-0"
          >
            <FileSpreadsheet className="w-4 h-4 text-light-success" aria-hidden="true" />
            <span className="font-label text-label-lg">Excel Export</span>
          </button>
          <button
            type="button"
            onClick={handlePdfExport}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-150 shadow-sm cursor-pointer whitespace-nowrap shrink-0"
          >
            <FileText className="w-4 h-4 text-light-error" aria-hidden="true" />
            <span className="font-label text-label-lg">PDF Export</span>
          </button>
        </div>
      </div>

      {/* Category Tabs */}
      <div
        className="flex flex-wrap items-center gap-2 border-b border-light-outline-variant pb-3 no-print"
        role="tablist"
        aria-label="Attendance views"
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab;
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => {
                setActiveTab(tab);
                setPage(1);
              }}
              className={`px-3.5 py-1.5 rounded font-label text-label-md transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-light-secondary text-light-on-secondary'
                  : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low'
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {/* Filters & Attendance Table */}
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-sm overflow-hidden">
        <div className="p-gutter-md border-b border-light-outline-variant grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-sm no-print">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface-variant">Date</span>
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => {
                setDateFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-mono text-mono-sm text-light-on-surface"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface-variant">Department</span>
            <select
              value={deptFilter}
              onChange={(e) => {
                setDeptFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-sm text-light-on-surface"
            >
              <option>All Departments</option>
              <option>Engineering</option>
              <option>Operations</option>
              <option>Sales</option>
              <option>Finance</option>
              <option>HR</option>
              <option>Customer Support</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface-variant">Employee</span>
            <input
              type="search"
              value={empSearch}
              onChange={(e) => {
                setEmpSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Name or Employee ID..."
              className="px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-sm text-light-on-surface"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface-variant">Attendance Status</span>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-sm text-light-on-surface"
            >
              <option>All Statuses</option>
              <option>Present</option>
              <option>Late Arrival</option>
              <option>Early Departure</option>
              <option>Missing IN</option>
              <option>Missing OUT</option>
              <option>Checked Out</option>
              <option>Absent</option>
            </select>
          </label>
        </div>

        <div className="overflow-x-auto">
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
                  IN (BIO001)
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                  OUT (BIO002)
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                  Duration / OT
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                  Status
                </th>
                <th
                  scope="col"
                  className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant text-right no-print"
                >
                  Correct
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {pageItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-gutter-md py-10 text-center font-body text-body-md text-light-on-surface-variant">
                    No attendance records found for this filter combination.
                  </td>
                </tr>
              ) : (
                pageItems.map((rec) => (
                  <tr key={rec.id} className="hover:bg-light-surface-container-low transition-colors duration-150">
                    <td className="px-gutter-md py-3.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => navigate('employee-details', rec.employeeId)}
                        className="font-label text-label-lg text-light-on-surface hover:text-light-secondary cursor-pointer block text-left"
                      >
                        {rec.employeeName}
                      </button>
                      <span className="font-mono text-mono-sm text-light-on-surface-variant">
                        {rec.employeeId} · {rec.department}
                      </span>
                    </td>
                    <td className="px-gutter-md py-3.5 font-mono text-mono-sm text-light-on-surface tabular-nums whitespace-nowrap">
                      {rec.date}
                      {rec.isOvernightShift && (
                        <span className="block font-label text-label-sm text-light-secondary">Overnight</span>
                      )}
                    </td>
                    <td className="px-gutter-md py-3.5 font-mono text-mono-md text-light-on-surface tabular-nums whitespace-nowrap">
                      {rec.inTime ?? <span className="text-light-on-surface-variant">—</span>}
                    </td>
                    <td className="px-gutter-md py-3.5 font-mono text-mono-md text-light-on-surface tabular-nums whitespace-nowrap">
                      {rec.outTime ?? <span className="text-light-on-surface-variant">—</span>}
                    </td>
                    <td className="px-gutter-md py-3.5 font-mono text-mono-md text-light-on-surface tabular-nums whitespace-nowrap">
                      {rec.duration}
                      {rec.overtimeMinutes && rec.overtimeMinutes > 0 ? (
                        <span className="block font-label text-label-sm text-light-success">
                          +{rec.overtimeMinutes}m OT
                        </span>
                      ) : null}
                    </td>
                    <td className="px-gutter-md py-3.5">
                      <div className="flex flex-col items-start gap-1">
                        <StatusBadge label={rec.status} />
                        {rec.corrected && (
                          <span className="font-label text-label-sm text-light-secondary" title={rec.correctionNote}>
                            Edited (Audited)
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-gutter-md py-3.5 text-right no-print">
                      <button
                        type="button"
                        onClick={() => openCorrection(rec)}
                        title="Correct attendance record (audited)"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low font-label text-label-sm cursor-pointer whitespace-nowrap"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Correct</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="px-gutter-md py-3 border-t border-light-outline-variant flex items-center justify-between bg-light-surface-container-lowest no-print">
          <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
            Showing {filtered.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}–
            {Math.min(safePage * PAGE_SIZE, filtered.length)} of {filtered.length} records
          </span>
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1 rounded border border-light-outline-variant font-label text-label-md text-light-on-surface hover:bg-light-surface-container-low disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-3 py-1 rounded border border-light-outline-variant font-label text-label-md text-light-on-surface hover:bg-light-surface-container-low disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Admin Attendance Correction Modal (Audit Trail Enforced) */}
      {editing && (
        <div
          className="fixed inset-0 z-50 bg-deep-navy/50 flex items-center justify-center p-gutter-md"
          onClick={() => setEditing(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="correct-modal-title"
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-lg w-full max-w-lg overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant flex items-center justify-between">
              <div>
                <h3 id="correct-modal-title" className="font-headline text-headline-md text-light-on-surface">
                  Correct Attendance Record
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {editing.employeeName} ({editing.employeeId}) · {editing.date}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditing(null)}
                aria-label="Close modal"
                className="w-8 h-8 rounded flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={submitCorrection} className="p-gutter-lg grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">IN Time (BIO001)</span>
                <input
                  type="text"
                  value={editIn}
                  onChange={(e) => setEditIn(e.target.value)}
                  placeholder="09:00 AM"
                  className="px-3 py-2 rounded border border-light-outline-variant font-mono text-mono-md"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">OUT Time (BIO002)</span>
                <input
                  type="text"
                  value={editOut}
                  onChange={(e) => setEditOut(e.target.value)}
                  placeholder="06:00 PM"
                  className="px-3 py-2 rounded border border-light-outline-variant font-mono text-mono-md"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">Working Duration</span>
                <input
                  type="text"
                  value={editDuration}
                  onChange={(e) => setEditDuration(e.target.value)}
                  className="px-3 py-2 rounded border border-light-outline-variant font-mono text-mono-md"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">Overtime (Minutes)</span>
                <input
                  type="number"
                  min={0}
                  value={editOvertime}
                  onChange={(e) => setEditOvertime(Math.max(0, Number(e.target.value) || 0))}
                  className="px-3 py-2 rounded border border-light-outline-variant font-mono text-mono-md"
                />
              </label>
              <label className="sm:col-span-2 flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">Status</span>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as AttendanceStatus)}
                  className="px-3 py-2 rounded border border-light-outline-variant font-body text-body-md"
                >
                  <option>Present</option>
                  <option>Late Arrival</option>
                  <option>Early Departure</option>
                  <option>Missing IN</option>
                  <option>Missing OUT</option>
                  <option>Checked Out</option>
                  <option>Absent</option>
                </select>
              </label>
              <label className="sm:col-span-2 flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">Correction Reason (Required for Audit Log)</span>
                <textarea
                  required
                  rows={2}
                  value={editReason}
                  onChange={(e) => setEditReason(e.target.value)}
                  placeholder="e.g. Verified manual sign-in with floor supervisor after missed punch"
                  className="px-3 py-2 rounded border border-light-outline-variant font-body text-body-sm"
                />
              </label>
              <div className="sm:col-span-2 flex items-center justify-end gap-gutter-sm pt-gutter-md border-t border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="px-4 py-2 rounded border border-light-outline-variant font-label text-label-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-light-secondary text-light-on-secondary hover:bg-light-primary font-label text-label-lg cursor-pointer"
                >
                  Save &amp; Log Audit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
