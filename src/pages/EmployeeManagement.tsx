import React, { useMemo, useState } from 'react';
import {
  UserPlus,
  Search,
  Eye,
  Pencil,
  UserX,
  UserCheck,
  X,
  ArrowUpDown,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Employee, EmployeeStatus } from '../types';
import { StatusBadge } from '../components/StatusBadge';

const PAGE_SIZE = 6;

const EMPTY_FORM: Omit<Employee, 'initials'> = {
  id: '',
  fullName: '',
  email: '',
  phone: '',
  department: 'Engineering',
  designation: '',
  joiningDate: '2026-12-22',
  shift: 'General (09–18)',
  biometricId: '',
  status: 'Active',
};

export function EmployeeManagement() {
  const { employees, navigate, addOrUpdateEmployee, toggleEmployeeStatus } = useApp();
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All Departments');
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [sortAsc, setSortAsc] = useState(true);
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [form, setForm] = useState<Omit<Employee, 'initials'>>(EMPTY_FORM);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return employees
      .filter((e) => {
        if (deptFilter !== 'All Departments' && e.department !== deptFilter) return false;
        if (statusFilter !== 'All Statuses' && e.status !== statusFilter) return false;
        if (!q) return true;
        return (
          e.fullName.toLowerCase().includes(q) ||
          e.id.toLowerCase().includes(q) ||
          e.email.toLowerCase().includes(q) ||
          e.biometricId.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => (sortAsc ? a.id.localeCompare(b.id) : b.id.localeCompare(a.id)));
  }, [employees, search, deptFilter, statusFilter, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const openAdd = () => {
    const nextNum = 1450 + employees.length;
    setForm({
      ...EMPTY_FORM,
      id: `EMP-${nextNum}`,
      biometricId: `BM-${nextNum}`,
    });
    setIsEdit(false);
    setModalOpen(true);
  };

  const openEdit = (emp: Employee) => {
    setForm({
      id: emp.id,
      fullName: emp.fullName,
      email: emp.email,
      phone: emp.phone,
      department: emp.department,
      designation: emp.designation,
      joiningDate: emp.joiningDate,
      shift: emp.shift,
      biometricId: emp.biometricId,
      status: emp.status,
    });
    setIsEdit(true);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.id.trim()) return;
    const initials = form.fullName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? '')
      .join('');
    addOrUpdateEmployee(
      {
        ...form,
        id: form.id.trim(),
        fullName: form.fullName.trim(),
        email: form.email.trim() || `${form.id.toLowerCase()}@attendx.io`,
        biometricId: form.biometricId.trim() || `BM-${form.id.replace(/\D/g, '')}`,
        initials: initials || 'EX',
      },
      isEdit,
    );
    setModalOpen(false);
  };

  return (
    <main className="flex-1 p-page-margin flex flex-col gap-section max-w-7xl w-full mx-auto">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">Employee Management</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Manage 450 employee profiles, shift assignments, and numeric Biometric IDs
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded bg-light-secondary text-light-on-secondary hover:bg-light-primary transition-colors duration-150 shadow-sm cursor-pointer whitespace-nowrap shrink-0"
        >
          <UserPlus className="w-4 h-4" aria-hidden="true" />
          <span className="font-label text-label-lg">Add Employee</span>
        </button>
      </div>

      {/* Employee Directory Table Card */}
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-sm overflow-hidden">
        {/* Filters & Search Toolbar */}
        <div className="p-gutter-md border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex flex-wrap items-center gap-gutter-sm flex-1">
            <div className="relative w-full sm:w-72">
              <Search
                className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search by name or Employee ID..."
                aria-label="Search employees"
                className="w-full pl-9 pr-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-sm text-light-on-surface focus:border-light-secondary focus:outline-none focus:ring-1 focus:ring-light-secondary"
              />
            </div>
            <select
              value={deptFilter}
              onChange={(e) => {
                setDeptFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by department"
              className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-sm text-light-on-surface focus:border-light-secondary focus:outline-none"
            >
              <option>All Departments</option>
              <option>Engineering</option>
              <option>Operations</option>
              <option>Sales</option>
              <option>Finance</option>
              <option>HR</option>
              <option>Customer Support</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by employment status"
              className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-sm text-light-on-surface focus:border-light-secondary focus:outline-none"
            >
              <option>All Statuses</option>
              <option>Active</option>
              <option>Inactive</option>
            </select>
          </div>
          <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
            Showing {filtered.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}–
            {Math.min(safePage * PAGE_SIZE, filtered.length)} of {filtered.length} employees
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
              <tr>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface">
                  <button
                    type="button"
                    onClick={() => setSortAsc((v) => !v)}
                    className="inline-flex items-center gap-1 cursor-pointer hover:text-light-secondary"
                  >
                    <span>Employee ID</span>
                    <ArrowUpDown className="w-3.5 h-3.5" />
                  </button>
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                  Full Name &amp; Email
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                  Phone
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                  Department &amp; Role
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                  Joining Date
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                  Shift
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                  Biometric ID
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                  Status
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
              {pageItems.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-gutter-md py-10 text-center font-body text-body-md text-light-on-surface-variant">
                    No employees match the current filters.
                  </td>
                </tr>
              ) : (
                pageItems.map((emp) => (
                  <tr key={emp.id} className="hover:bg-light-surface-container-low transition-colors duration-150">
                    <td className="px-gutter-md py-3.5 font-mono text-mono-md text-light-on-surface tabular-nums whitespace-nowrap">
                      {emp.id}
                    </td>
                    <td className="px-gutter-md py-3.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => navigate('employee-details', emp.id)}
                        className="font-label text-label-lg text-light-on-surface hover:text-light-secondary text-left cursor-pointer block"
                      >
                        {emp.fullName}
                      </button>
                      <p className="font-body text-body-sm text-light-on-surface-variant">{emp.email}</p>
                    </td>
                    <td className="px-gutter-md py-3.5 font-mono text-mono-sm text-light-on-surface-variant tabular-nums whitespace-nowrap">
                      {emp.phone}
                    </td>
                    <td className="px-gutter-md py-3.5 whitespace-nowrap">
                      <p className="font-body text-body-md text-light-on-surface">{emp.department}</p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">{emp.designation}</p>
                    </td>
                    <td className="px-gutter-md py-3.5 font-mono text-mono-sm text-light-on-surface-variant tabular-nums whitespace-nowrap">
                      {emp.joiningDate}
                    </td>
                    <td className="px-gutter-md py-3.5 font-body text-body-sm text-light-on-surface whitespace-nowrap">
                      {emp.shift}
                    </td>
                    <td className="px-gutter-md py-3.5 font-mono text-mono-md text-light-secondary tabular-nums whitespace-nowrap">
                      {emp.biometricId}
                    </td>
                    <td className="px-gutter-md py-3.5">
                      <StatusBadge label={emp.status} />
                    </td>
                    <td className="px-gutter-md py-3.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => navigate('employee-details', emp.id)}
                        title="View Details"
                        aria-label={`View ${emp.fullName} details`}
                        className="inline-flex items-center justify-center w-8 h-8 rounded text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-secondary cursor-pointer"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(emp)}
                        title="Edit Employee"
                        aria-label={`Edit ${emp.fullName}`}
                        className="inline-flex items-center justify-center w-8 h-8 rounded text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleEmployeeStatus(emp.id)}
                        title={emp.status === 'Active' ? 'Deactivate Employee' : 'Activate Employee'}
                        aria-label={`${emp.status === 'Active' ? 'Deactivate' : 'Activate'} ${emp.fullName}`}
                        className={`inline-flex items-center justify-center w-8 h-8 rounded cursor-pointer ${
                          emp.status === 'Active'
                            ? 'text-light-on-surface-variant hover:bg-light-error-container hover:text-light-error'
                            : 'text-light-success hover:bg-light-success-container'
                        }`}
                      >
                        {emp.status === 'Active' ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="px-gutter-md py-3 border-t border-light-outline-variant flex items-center justify-between bg-light-surface-container-lowest">
          <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
            Page {safePage} of {totalPages}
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

      {/* Add / Edit Employee Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-deep-navy/50 flex items-center justify-center p-gutter-md"
          onClick={() => setModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="employee-modal-title"
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-lg w-full max-w-2xl overflow-hidden max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant flex items-center justify-between gap-4 shrink-0">
              <div>
                <h3 id="employee-modal-title" className="font-headline text-headline-md text-light-on-surface">
                  {isEdit ? 'Edit Employee' : 'Add Employee'}
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Biometric ID maps to hardware terminal enrollment only; no fingerprint images are stored.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="w-8 h-8 rounded flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-gutter-lg grid grid-cols-1 sm:grid-cols-2 gap-gutter-md overflow-y-auto">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Employee ID</span>
                <input
                  type="text"
                  required
                  readOnly={isEdit}
                  value={form.id}
                  onChange={(e) => setForm({ ...form, id: e.target.value })}
                  placeholder="EMP-1451"
                  className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-mono text-mono-md text-light-on-surface read-only:bg-light-surface"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Full Name</span>
                <input
                  type="text"
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="e.g. Jordan Patel"
                  className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md text-light-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Email</span>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="name@attendx.io"
                  className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md text-light-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Phone</span>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+1 (415) 000-0000"
                  className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-mono text-mono-md text-light-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Department</span>
                <select
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                  className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md text-light-on-surface"
                >
                  <option>Engineering</option>
                  <option>Operations</option>
                  <option>Sales</option>
                  <option>Finance</option>
                  <option>HR</option>
                  <option>Customer Support</option>
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Designation</span>
                <input
                  type="text"
                  required
                  value={form.designation}
                  onChange={(e) => setForm({ ...form, designation: e.target.value })}
                  placeholder="e.g. Software Engineer"
                  className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md text-light-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Joining Date</span>
                <input
                  type="date"
                  value={form.joiningDate}
                  onChange={(e) => setForm({ ...form, joiningDate: e.target.value })}
                  className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-mono text-mono-md text-light-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Shift</span>
                <select
                  value={form.shift}
                  onChange={(e) => setForm({ ...form, shift: e.target.value })}
                  className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md text-light-on-surface"
                >
                  <option value="General (09–18)">General Shift (09:00 AM – 06:00 PM)</option>
                  <option value="Morning (06–15)">Morning Shift (06:00 AM – 03:00 PM)</option>
                  <option value="Evening (14–23)">Evening Shift (02:00 PM – 11:00 PM)</option>
                  <option value="Night (22–07)">Night Security (10:00 PM – 07:00 AM)</option>
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Biometric ID</span>
                <input
                  type="text"
                  value={form.biometricId}
                  onChange={(e) => setForm({ ...form, biometricId: e.target.value })}
                  placeholder="BM-1451"
                  className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-mono text-mono-md text-light-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Employment Status</span>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value as EmployeeStatus })}
                  className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md text-light-on-surface"
                >
                  <option>Active</option>
                  <option>Inactive</option>
                </select>
              </label>
              <div className="sm:col-span-2 flex items-center justify-end gap-gutter-sm pt-gutter-md border-t border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded border border-light-outline-variant font-label text-label-lg text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-light-secondary text-light-on-secondary hover:bg-light-primary font-label text-label-lg cursor-pointer"
                >
                  Save Employee
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
