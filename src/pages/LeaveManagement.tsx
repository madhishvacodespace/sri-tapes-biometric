import React, { useMemo, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LeaveRequest } from '../types';
import { StatusBadge } from '../components/StatusBadge';

type LeaveTab = 'pending' | 'approved' | 'rejected' | 'history';

export function LeaveManagement() {
  const { leaves, employees, decideLeave, addLeaveRequest, navigate } = useApp();
  const [activeTab, setActiveTab] = useState<LeaveTab>('pending');
  const [applyOpen, setApplyOpen] = useState(false);

  const [empId, setEmpId] = useState(employees[0]?.id ?? 'EMP-1042');
  const [leaveType, setLeaveType] = useState<LeaveRequest['leaveType']>('Annual Leave');
  const [startDate, setStartDate] = useState('2026-12-28');
  const [endDate, setEndDate] = useState('2026-12-29');
  const [reason, setReason] = useState('');

  const pendingCount = leaves.filter((l) => l.status === 'Pending').length;
  const approvedCount = leaves.filter((l) => l.status === 'Approved').length;
  const rejectedCount = leaves.filter((l) => l.status === 'Rejected').length;

  const displayApproved = 22 + approvedCount;
  const displayRejected = 3 + rejectedCount;
  const displayTotal = pendingCount + displayApproved + displayRejected;

  const filtered = useMemo(() => {
    switch (activeTab) {
      case 'pending':
        return leaves.filter((l) => l.status === 'Pending');
      case 'approved':
        return leaves.filter((l) => l.status === 'Approved');
      case 'rejected':
        return leaves.filter((l) => l.status === 'Rejected');
      default:
        return leaves;
    }
  }, [leaves, activeTab]);

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    const emp = employees.find((x) => x.id === empId) ?? employees[0];
    if (!emp || !startDate || !endDate || !reason.trim()) return;
    const s = new Date(startDate);
    const en = new Date(endDate);
    const days = Math.max(1, Math.round((en.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)) + 1);
    const fmt = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    addLeaveRequest({
      employeeId: emp.id,
      employeeName: emp.fullName,
      department: emp.department,
      leaveType,
      startDate,
      endDate,
      days,
      durationLabel: startDate === endDate ? `${fmt(s)} (${days}d)` : `${fmt(s)} – ${fmt(en)} (${days}d)`,
      reason: reason.trim(),
    });
    setReason('');
    setApplyOpen(false);
    setActiveTab('pending');
  };

  return (
    <main className="flex-1 p-page-margin flex flex-col gap-section max-w-7xl w-full mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">Leave Management</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Apply, review, approve or reject leave applications, and track employee leave history
          </p>
        </div>
        <button
          type="button"
          onClick={() => setApplyOpen(true)}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded bg-light-secondary text-light-on-secondary hover:bg-light-primary transition-colors duration-150 shadow-sm cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span className="font-label text-label-lg">Apply Leave</span>
        </button>
      </div>

      {/* Leave Summary KPIs */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-2">
          <span className="font-label text-label-md text-light-on-surface-variant">Leave Requests (Dec)</span>
          <span className="font-display text-display-md text-light-on-surface tabular-nums">{displayTotal}</span>
        </article>
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-2">
          <span className="font-label text-label-md text-light-on-surface-variant">Pending Approvals</span>
          <span className="font-display text-display-md text-light-warning tabular-nums">{pendingCount}</span>
        </article>
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-2">
          <span className="font-label text-label-md text-light-on-surface-variant">Approved Leaves</span>
          <span className="font-display text-display-md text-light-success tabular-nums">{displayApproved}</span>
        </article>
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-2">
          <span className="font-label text-label-md text-light-on-surface-variant">Rejected Leaves</span>
          <span className="font-display text-display-md text-light-error tabular-nums">{displayRejected}</span>
        </article>
      </section>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-light-outline-variant pb-3" role="tablist">
        {(
          [
            { id: 'pending', label: `Pending Approvals (${pendingCount})` },
            { id: 'approved', label: 'Approved Leaves' },
            { id: 'rejected', label: 'Rejected Leaves' },
            { id: 'history', label: 'Employee Leave History' },
          ] as { id: LeaveTab; label: string }[]
        ).map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-1.5 rounded font-label text-label-md cursor-pointer transition-colors duration-150 whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-light-secondary text-light-on-secondary'
                  : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Leave Requests Table */}
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
              <tr>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                  Employee
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                  Department
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                  Leave Type
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                  Duration
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                  Reason
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                  Status
                </th>
                <th
                  scope="col"
                  className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant text-right"
                >
                  Decision
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-gutter-md py-10 text-center font-body text-body-md text-light-on-surface-variant">
                    No leave requests in this category.
                  </td>
                </tr>
              ) : (
                filtered.map((req) => (
                  <tr key={req.id} className="hover:bg-light-surface-container-low transition-colors duration-150">
                    <td className="px-gutter-md py-3.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => navigate('employee-details', req.employeeId)}
                        className="font-label text-label-lg text-light-on-surface hover:text-light-secondary text-left block cursor-pointer"
                      >
                        {req.employeeName}
                      </button>
                      <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                        {req.employeeId}
                      </p>
                    </td>
                    <td className="px-gutter-md py-3.5 font-body text-body-md text-light-on-surface-variant whitespace-nowrap">
                      {req.department}
                    </td>
                    <td className="px-gutter-md py-3.5 font-body text-body-md text-light-on-surface whitespace-nowrap">
                      {req.leaveType}
                    </td>
                    <td className="px-gutter-md py-3.5 font-mono text-mono-sm text-light-on-surface tabular-nums whitespace-nowrap">
                      {req.durationLabel}
                    </td>
                    <td className="px-gutter-md py-3.5 font-body text-body-sm text-light-on-surface-variant">
                      {req.reason}
                    </td>
                    <td className="px-gutter-md py-3.5">
                      <StatusBadge label={req.status} />
                    </td>
                    <td className="px-gutter-md py-3.5 text-right whitespace-nowrap">
                      {req.status === 'Pending' ? (
                        <>
                          <button
                            type="button"
                            onClick={() => decideLeave(req.id, 'Approved')}
                            className="px-3 py-1 rounded bg-light-success text-light-on-success hover:opacity-90 font-label text-label-sm mr-1.5 cursor-pointer"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => decideLeave(req.id, 'Rejected')}
                            className="px-3 py-1 rounded border border-light-error text-light-error hover:bg-light-error-container font-label text-label-sm cursor-pointer"
                          >
                            Reject
                          </button>
                        </>
                      ) : (
                        <span className="font-body text-body-sm text-light-on-surface-variant">
                          {req.status} by {req.decidedBy ?? 'S. Jenkins'}
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Apply Leave Modal */}
      {applyOpen && (
        <div
          className="fixed inset-0 z-50 bg-deep-navy/50 flex items-center justify-center p-gutter-md"
          onClick={() => setApplyOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-lg w-full max-w-md overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant flex items-center justify-between">
              <h3 className="font-headline text-headline-md text-light-on-surface">Apply Leave Request</h3>
              <button
                type="button"
                onClick={() => setApplyOpen(false)}
                className="w-8 h-8 rounded flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleApply} className="p-gutter-lg flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Employee</span>
                <select
                  value={empId}
                  onChange={(e) => setEmpId(e.target.value)}
                  className="px-3 py-2 rounded border border-light-outline-variant font-body text-body-md"
                >
                  {employees.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.fullName} ({e.id})
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Leave Type</span>
                <select
                  value={leaveType}
                  onChange={(e) => setLeaveType(e.target.value as LeaveRequest['leaveType'])}
                  className="px-3 py-2 rounded border border-light-outline-variant font-body text-body-md"
                >
                  <option>Annual Leave</option>
                  <option>Sick Leave</option>
                  <option>Casual Leave</option>
                  <option>Emergency Leave</option>
                </select>
              </label>
              <div className="grid grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">Start Date</span>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="px-3 py-2 rounded border border-light-outline-variant font-mono text-mono-sm"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">End Date</span>
                  <input
                    type="date"
                    required
                    value={endDate}
                    min={startDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="px-3 py-2 rounded border border-light-outline-variant font-mono text-mono-sm"
                  />
                </label>
              </div>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Reason</span>
                <textarea
                  required
                  rows={2}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Enter leave reason..."
                  className="px-3 py-2 rounded border border-light-outline-variant font-body text-body-sm"
                />
              </label>
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => setApplyOpen(false)}
                  className="px-4 py-2 rounded border border-light-outline-variant font-label text-label-md cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-light-secondary text-light-on-secondary hover:bg-light-primary font-label text-label-md cursor-pointer"
                >
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
