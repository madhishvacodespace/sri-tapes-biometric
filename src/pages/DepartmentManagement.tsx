import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Department } from '../types';
import { StatusBadge } from '../components/StatusBadge';

export function DepartmentManagement() {
  const { departments, saveDepartment } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [form, setForm] = useState<Department>({
    id: '',
    code: '',
    name: '',
    manager: '',
    employeeCount: 0,
    presentToday: 0,
    lateToday: 0,
    absentToday: 0,
    status: 'Active',
  });

  const totalHeadcount = departments.reduce((acc, d) => acc + d.employeeCount, 0);

  const openAdd = () => {
    setForm({
      id: `DEPT-${Date.now().toString().slice(-4)}`,
      code: 'DEPT-NEW',
      name: '',
      manager: '',
      employeeCount: 12,
      presentToday: 10,
      lateToday: 1,
      absentToday: 1,
      status: 'Active',
    });
    setIsEdit(false);
    setModalOpen(true);
  };

  const openEdit = (dept: Department) => {
    setForm({ ...dept });
    setIsEdit(true);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.code.trim()) return;
    saveDepartment({ ...form, name: form.name.trim(), code: form.code.trim().toUpperCase() }, isEdit);
    setModalOpen(false);
  };

  return (
    <main className="flex-1 p-page-margin flex flex-col gap-section max-w-7xl w-full mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">Department Management</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Organize company departments, assigned managers, and headcount across {totalHeadcount} employees
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded bg-light-secondary text-light-on-secondary hover:bg-light-primary transition-colors duration-150 shadow-sm cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span className="font-label text-label-lg">Add Department</span>
        </button>
      </div>

      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
              <tr>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                  Department Code
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                  Department Name
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                  Department Manager
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                  Number of Employees
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                  Department Status
                </th>
                <th
                  scope="col"
                  className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant text-right"
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {departments.map((dept) => (
                <tr key={dept.id} className="hover:bg-light-surface-container-low transition-colors duration-150">
                  <td className="px-gutter-md py-3.5 font-mono text-mono-md text-light-on-surface whitespace-nowrap">
                    {dept.code}
                  </td>
                  <td className="px-gutter-md py-3.5 font-label text-label-lg text-light-on-surface whitespace-nowrap">
                    {dept.name}
                  </td>
                  <td className="px-gutter-md py-3.5 font-body text-body-md text-light-on-surface-variant whitespace-nowrap">
                    {dept.manager}
                  </td>
                  <td className="px-gutter-md py-3.5 font-mono text-mono-md text-light-on-surface tabular-nums">
                    {dept.employeeCount}
                  </td>
                  <td className="px-gutter-md py-3.5">
                    <StatusBadge label={dept.status} />
                  </td>
                  <td className="px-gutter-md py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => openEdit(dept)}
                      className="font-label text-label-md text-light-secondary hover:underline cursor-pointer"
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-deep-navy/50 flex items-center justify-center p-gutter-md"
          onClick={() => setModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="dept-modal-title"
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-lg w-full max-w-md overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant flex items-center justify-between">
              <h3 id="dept-modal-title" className="font-headline text-headline-md text-light-on-surface">
                {isEdit ? 'Edit Department' : 'Add Department'}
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
            <form onSubmit={handleSave} className="p-gutter-lg flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Department Code</span>
                <input
                  type="text"
                  required
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value })}
                  className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-mono text-mono-md"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Department Name</span>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Product Design"
                  className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Department Manager</span>
                <input
                  type="text"
                  required
                  value={form.manager}
                  onChange={(e) => setForm({ ...form, manager: e.target.value })}
                  placeholder="e.g. Elena Rostova"
                  className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md"
                />
              </label>
              <div className="grid grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">Headcount</span>
                  <input
                    type="number"
                    min={0}
                    value={form.employeeCount}
                    onChange={(e) => setForm({ ...form, employeeCount: Math.max(0, Number(e.target.value) || 0) })}
                    className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-mono text-mono-md"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">Status</span>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as 'Active' | 'Inactive' })}
                    className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </label>
              </div>
              <div className="flex items-center justify-end gap-gutter-sm pt-gutter-md border-t border-light-outline-variant">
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
                  Save Department
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
