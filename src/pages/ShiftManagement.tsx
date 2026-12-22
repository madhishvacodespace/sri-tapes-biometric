import React, { useState } from 'react';
import { Plus, X, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ShiftConfig } from '../types';
import { StatusBadge } from '../components/StatusBadge';

export function ShiftManagement() {
  const { shifts, employees, saveShift, deleteShift, assignEmployeesToShift } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [assignShift, setAssignShift] = useState<ShiftConfig | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const [form, setForm] = useState<ShiftConfig>({
    id: '',
    name: '',
    employeeCount: 0,
    departmentsLabel: '',
    startTime: '09:00 AM',
    endTime: '06:00 PM',
    gracePeriod: '15 mins',
    breakDuration: '60 mins',
    overtimeSettings: 'Enabled after 30 mins (1.5x rate)',
    isOvernight: false,
    badge: 'Active',
  });

  const openCreate = () => {
    setForm({
      id: `SHIFT-${Date.now().toString().slice(-4)}`,
      name: '',
      employeeCount: 0,
      departmentsLabel: 'All Departments',
      startTime: '08:00 AM',
      endTime: '05:00 PM',
      gracePeriod: '15 mins',
      breakDuration: '60 mins',
      overtimeSettings: 'Enabled after 30 mins (1.5x rate)',
      isOvernight: false,
      badge: 'Active',
    });
    setIsEdit(false);
    setModalOpen(true);
  };

  const openEdit = (shift: ShiftConfig) => {
    setForm({ ...shift });
    setIsEdit(true);
    setModalOpen(true);
  };

  const openAssign = (shift: ShiftConfig) => {
    setAssignShift(shift);
    setSelectedIds([]);
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleAssignSave = () => {
    if (!assignShift) return;
    const label = `${assignShift.name.replace(' Shift', '')}`;
    assignEmployeesToShift(label, selectedIds);
    setAssignShift(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    saveShift({ ...form, name: form.name.trim() }, isEdit);
    setModalOpen(false);
  };

  return (
    <main className="flex-1 p-page-margin flex flex-col gap-section max-w-7xl w-full mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">Shift Management</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Configure standard &amp; overnight work schedules, grace periods, overtime rules, and employee assignments
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded bg-light-secondary text-light-on-secondary hover:bg-light-primary transition-colors duration-150 shadow-sm cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span className="font-label text-label-lg">Create Shift</span>
        </button>
      </div>

      {/* Shift Configurations Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
        {shifts.map((shift) => (
          <article
            key={shift.id}
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md h-full"
          >
            <div className="flex flex-col gap-gutter-md">
              <header className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-headline text-headline-md text-light-on-surface">{shift.name}</h2>
                    {shift.isOvernight && <StatusBadge label="Overnight" tone="info" square />}
                  </div>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Assigned to {shift.employeeCount} employees ({shift.departmentsLabel})
                  </p>
                </div>
                <StatusBadge
                  label={shift.badge}
                  tone={shift.badge === 'Default' ? 'success' : shift.badge === 'Active' ? 'info' : 'error'}
                />
              </header>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-gutter-md p-gutter-md rounded bg-light-surface border border-light-outline-variant">
                <div>
                  <span className="font-label text-label-sm text-light-on-surface-variant block">Start Time</span>
                  <span className="font-mono text-mono-md text-light-on-surface tabular-nums">{shift.startTime}</span>
                </div>
                <div>
                  <span className="font-label text-label-sm text-light-on-surface-variant block">End Time</span>
                  <span className="font-mono text-mono-md text-light-on-surface tabular-nums">{shift.endTime}</span>
                </div>
                <div>
                  <span className="font-label text-label-sm text-light-on-surface-variant block">Grace Period</span>
                  <span className="font-mono text-mono-md text-light-on-surface tabular-nums">{shift.gracePeriod}</span>
                </div>
                <div>
                  <span className="font-label text-label-sm text-light-on-surface-variant block">Break Duration</span>
                  <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                    {shift.breakDuration}
                  </span>
                </div>
                <div className="col-span-2">
                  <span className="font-label text-label-sm text-light-on-surface-variant block">
                    Overtime Rules
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface">{shift.overtimeSettings}</span>
                </div>
              </div>
            </div>
            <footer className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-light-outline-variant">
              {shift.badge !== 'Default' && (
                <button
                  type="button"
                  onClick={() => deleteShift(shift.id)}
                  className="px-3 py-1.5 rounded text-light-error hover:bg-light-error-container font-label text-label-md cursor-pointer mr-auto"
                >
                  Remove
                </button>
              )}
              <button
                type="button"
                onClick={() => openAssign(shift)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant font-label text-label-md text-light-secondary hover:bg-light-surface-container-low cursor-pointer"
              >
                <Users className="w-3.5 h-3.5" />
                <span>Assign Employees</span>
              </button>
              <button
                type="button"
                onClick={() => openEdit(shift)}
                className="px-3 py-1.5 rounded border border-light-outline-variant font-label text-label-md text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
              >
                Edit Shift
              </button>
            </footer>
          </article>
        ))}
      </section>

      {/* Assign Employees Modal */}
      {assignShift && (
        <div
          className="fixed inset-0 z-50 bg-deep-navy/50 flex items-center justify-center p-gutter-md"
          onClick={() => setAssignShift(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-lg w-full max-w-lg max-h-[85vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant flex items-center justify-between">
              <div>
                <h3 className="font-headline text-headline-md text-light-on-surface">
                  Assign Employees to {assignShift.name}
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Select employees to update their shift schedule (audited).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAssignShift(null)}
                className="w-8 h-8 rounded flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-gutter-md overflow-y-auto flex-1 divide-y divide-light-outline-variant">
              {employees.map((emp) => (
                <label
                  key={emp.id}
                  className="py-2.5 px-2 flex items-center justify-between gap-3 hover:bg-light-surface-container-low cursor-pointer rounded"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(emp.id)}
                      onChange={() => toggleSelect(emp.id)}
                      className="w-4 h-4 rounded border-light-outline-variant text-light-secondary"
                    />
                    <div className="min-w-0">
                      <p className="font-label text-label-md text-light-on-surface truncate">{emp.fullName}</p>
                      <p className="font-body text-label-sm text-light-on-surface-variant truncate">
                        {emp.id} · {emp.department}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant shrink-0">{emp.shift}</span>
                </label>
              ))}
            </div>
            <div className="px-gutter-lg py-gutter-md border-t border-light-outline-variant flex items-center justify-between">
              <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                {selectedIds.length} selected
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setAssignShift(null)}
                  className="px-4 py-2 rounded border border-light-outline-variant font-label text-label-md cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={!selectedIds.length}
                  onClick={handleAssignSave}
                  className="px-4 py-2 rounded bg-light-secondary text-light-on-secondary hover:bg-light-primary font-label text-label-md cursor-pointer disabled:opacity-40"
                >
                  Assign Selected
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create/Edit Shift Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-deep-navy/50 flex items-center justify-center p-gutter-md"
          onClick={() => setModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="shift-modal-title"
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-lg w-full max-w-lg overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant flex items-center justify-between">
              <h3 id="shift-modal-title" className="font-headline text-headline-md text-light-on-surface">
                {isEdit ? 'Edit Shift Schedule' : 'Create Shift Schedule'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="w-8 h-8 rounded flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-gutter-lg grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="sm:col-span-2 flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Shift Name</span>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Weekend Maintenance Shift"
                  className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Start Time</span>
                <input
                  type="text"
                  value={form.startTime}
                  onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                  className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-mono text-mono-md"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">End Time</span>
                <input
                  type="text"
                  value={form.endTime}
                  onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                  className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-mono text-mono-md"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Grace Period</span>
                <input
                  type="text"
                  value={form.gracePeriod}
                  onChange={(e) => setForm({ ...form, gracePeriod: e.target.value })}
                  className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-mono text-mono-md"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Break Duration</span>
                <input
                  type="text"
                  value={form.breakDuration}
                  onChange={(e) => setForm({ ...form, breakDuration: e.target.value })}
                  className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-mono text-mono-md"
                />
              </label>
              <label className="sm:col-span-2 flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Overtime Rules</span>
                <input
                  type="text"
                  value={form.overtimeSettings}
                  onChange={(e) => setForm({ ...form, overtimeSettings: e.target.value })}
                  className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md"
                />
              </label>
              <label className="flex items-center gap-2 sm:col-span-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!form.isOvernight}
                  onChange={(e) => setForm({ ...form, isOvernight: e.target.checked })}
                  className="w-4 h-4 rounded border-light-outline-variant text-light-secondary"
                />
                <span className="font-body text-body-sm text-light-on-surface">
                  Overnight shift (crosses midnight boundary when pairing IN/OUT punches)
                </span>
              </label>
              <div className="sm:col-span-2 flex items-center justify-end gap-gutter-sm pt-gutter-md border-t border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded border border-light-outline-variant font-label text-label-lg text-light-on-surface cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-light-secondary text-light-on-secondary hover:bg-light-primary font-label text-label-lg cursor-pointer"
                >
                  Save Shift
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
