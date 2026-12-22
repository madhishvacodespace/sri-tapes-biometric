import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  SEED_ATTENDANCE,
  SEED_AUDIT_LOGS,
  SEED_DEPARTMENTS,
  SEED_DEVICES,
  SEED_EMPLOYEES,
  SEED_LEAVES,
  SEED_LIVE_PUNCHES,
  SEED_NOTIFICATIONS,
  SEED_SHIFTS,
  SEED_SETTINGS,
  SEED_SYNC_LOGS,
} from '../data/seedData';
import {
  AppNotification,
  AttendanceRecord,
  AttendanceStatus,
  AuditLogEntry,
  BiometricDevice,
  Department,
  Employee,
  LeaveRequest,
  LivePunch,
  PageId,
  ShiftConfig,
  SyncLog,
  SystemSettings,
  ToastItem,
} from '../types';
import { formatCurrentTime, formatShortTime } from '../utils/export';

interface PersistedState {
  employees: Employee[];
  devices: BiometricDevice[];
  syncLogs: SyncLog[];
  attendance: AttendanceRecord[];
  livePunches: LivePunch[];
  shifts: ShiftConfig[];
  leaves: LeaveRequest[];
  departments: Department[];
  notifications: AppNotification[];
  auditLogs: AuditLogEntry[];
  settings: SystemSettings;
  adminEmail: string;
}

const STORAGE_KEY = 'attendx_state_v2';

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        employees: parsed.employees?.length ? parsed.employees : SEED_EMPLOYEES,
        devices: parsed.devices?.length ? parsed.devices : SEED_DEVICES,
        syncLogs: parsed.syncLogs?.length ? parsed.syncLogs : SEED_SYNC_LOGS,
        attendance: parsed.attendance?.length ? parsed.attendance : SEED_ATTENDANCE,
        livePunches: parsed.livePunches?.length ? parsed.livePunches : SEED_LIVE_PUNCHES,
        shifts: parsed.shifts?.length ? parsed.shifts : SEED_SHIFTS,
        leaves: parsed.leaves?.length ? parsed.leaves : SEED_LEAVES,
        departments: parsed.departments?.length ? parsed.departments : SEED_DEPARTMENTS,
        notifications: parsed.notifications?.length ? parsed.notifications : SEED_NOTIFICATIONS,
        auditLogs: parsed.auditLogs?.length ? parsed.auditLogs : SEED_AUDIT_LOGS,
        settings: parsed.settings ? { ...SEED_SETTINGS, ...parsed.settings } : SEED_SETTINGS,
        adminEmail: parsed.adminEmail || 'sarah.jenkins@attendx.io',
      };
    }
  } catch {
    // ignore storage parse failures
  }
  return {
    employees: SEED_EMPLOYEES,
    devices: SEED_DEVICES,
    syncLogs: SEED_SYNC_LOGS,
    attendance: SEED_ATTENDANCE,
    livePunches: SEED_LIVE_PUNCHES,
    shifts: SEED_SHIFTS,
    leaves: SEED_LEAVES,
    departments: SEED_DEPARTMENTS,
    notifications: SEED_NOTIFICATIONS,
    auditLogs: SEED_AUDIT_LOGS,
    settings: SEED_SETTINGS,
    adminEmail: 'sarah.jenkins@attendx.io',
  };
}

interface AttendanceCorrectionPayload {
  inTime: string | null;
  outTime: string | null;
  duration: string;
  overtimeMinutes: number;
  status: AttendanceStatus;
  reason: string;
}

interface AppContextValue extends PersistedState {
  currentPage: PageId;
  selectedEmployeeId: string;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
  navigate: (page: PageId, employeeId?: string) => void;
  signIn: (email: string) => void;
  signOut: () => void;
  addOrUpdateEmployee: (emp: Employee, isEdit: boolean) => void;
  toggleEmployeeStatus: (id: string) => void;
  syncDevice: (deviceId: string) => void;
  syncAllDevices: () => void;
  saveDevice: (device: BiometricDevice, isEdit: boolean) => void;
  removeDevice: (deviceId: string) => void;
  toggleDeviceEnabled: (deviceId: string) => void;
  pingDevice: (device: BiometricDevice) => void;
  correctAttendance: (recordId: string, patch: AttendanceCorrectionPayload) => void;
  saveShift: (shift: ShiftConfig, isEdit: boolean) => void;
  deleteShift: (id: string) => void;
  assignEmployeesToShift: (shiftLabel: string, employeeIds: string[]) => void;
  decideLeave: (id: string, status: 'Approved' | 'Rejected') => void;
  addLeaveRequest: (req: Omit<LeaveRequest, 'id' | 'status'>) => void;
  saveDepartment: (dept: Department, isEdit: boolean) => void;
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
  dismissNotification: (id: string) => void;
  updateSettings: (next: SystemSettings) => void;
  runBackupNow: () => void;
  toasts: ToastItem[];
  showToast: (message: string, type?: ToastItem['type']) => void;
  dismissToast: (id: string) => void;
  unreadCount: number;
  connectedDevicesCount: number;
  pendingLeavesCount: number;
  isDemoMode: boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

function makeAudit(
  actor: string,
  action: string,
  entityType: AuditLogEntry['entityType'],
  entityId: string,
  summary: string,
  beforeAfter?: string,
): AuditLogEntry {
  return {
    id: `AUD-${Date.now().toString().slice(-5)}`,
    timestamp: `Dec 22, 2026 · ${formatShortTime()}`,
    actor,
    action,
    entityType,
    entityId,
    summary,
    beforeAfter,
  };
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(() => loadInitialState());
  const [currentPage, setCurrentPage] = useState<PageId>('dashboard');
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('EMP-1042');
  const [globalSearch, setGlobalSearch] = useState('');
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  const showToast = (message: string, type: ToastItem['type'] = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const navigate = (page: PageId, employeeId?: string) => {
    if (employeeId) setSelectedEmployeeId(employeeId);
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const signIn = (email: string) => {
    const finalEmail = email || state.adminEmail;
    setState((prev) => ({
      ...prev,
      adminEmail: finalEmail,
      auditLogs: [
        makeAudit(finalEmail, 'Admin Login', 'System', 'AUTH', 'Administrator signed in to AttendX dashboard.'),
        ...prev.auditLogs,
      ].slice(0, 60),
    }));
    setCurrentPage('dashboard');
    showToast('Signed in to AttendX Enterprise Suite (DEMO MODE).', 'success');
  };

  const signOut = () => {
    setCurrentPage('login');
  };

  const addOrUpdateEmployee = (emp: Employee, isEdit: boolean) => {
    setState((prev) => {
      const exists = prev.employees.some((e) => e.id === emp.id);
      const nextEmployees = isEdit || exists
        ? prev.employees.map((e) => (e.id === emp.id ? emp : e))
        : [emp, ...prev.employees];
      const audit = makeAudit(
        'Sarah Jenkins',
        isEdit ? 'Employee Updated' : 'Employee Created',
        'Employee',
        emp.id,
        `${isEdit ? 'Updated' : 'Registered'} ${emp.fullName} (Biometric ID: ${emp.biometricId}).`,
      );
      return {
        ...prev,
        employees: nextEmployees,
        auditLogs: [audit, ...prev.auditLogs].slice(0, 60),
      };
    });
    showToast(
      isEdit ? `Updated employee profile for ${emp.fullName}.` : `Added ${emp.fullName} (${emp.id}) to directory.`,
      'success',
    );
  };

  const toggleEmployeeStatus = (id: string) => {
    let targetName = '';
    let nextStatus: 'Active' | 'Inactive' = 'Active';
    setState((prev) => ({
      ...prev,
      employees: prev.employees.map((e) => {
        if (e.id !== id) return e;
        targetName = e.fullName;
        nextStatus = e.status === 'Active' ? 'Inactive' : 'Active';
        return { ...e, status: nextStatus };
      }),
      auditLogs: [
        makeAudit(
          'Sarah Jenkins',
          'Status Changed',
          'Employee',
          id,
          `Marked ${targetName || id} as ${nextStatus}.`,
          `${nextStatus === 'Active' ? 'Inactive' : 'Active'} → ${nextStatus}`,
        ),
        ...prev.auditLogs,
      ].slice(0, 60),
    }));
    showToast(`${targetName} marked as ${nextStatus}.`, nextStatus === 'Active' ? 'success' : 'warning');
  };

  const syncDevice = (deviceId: string) => {
    const dev = state.devices.find((d) => d.id === deviceId);
    if (!dev || !dev.enabled) {
      showToast('Device is disabled. Enable it before synchronizing.', 'warning');
      return;
    }
    if (dev.adapterType !== 'MockBiometricAdapter') {
      const timeStr = formatCurrentTime();
      setState((prev) => ({
        ...prev,
        syncLogs: [
          {
            id: `SYNC-ERR-${Date.now().toString().slice(-4)}`,
            timestamp: `Dec 22, ${timeStr}`,
            deviceId: dev.id,
            deviceName: dev.name,
            direction: dev.purpose === 'IN Attendance' ? 'IN' : 'OUT',
            recordsPulled: 0,
            trigger: 'Manual Admin Sync',
            status: 'Connection Error',
            adapterUsed: dev.adapterType,
            isDemoData: false,
            errorDetail: `${dev.adapterType} is not yet verified for ${dev.deviceModel ?? 'this device'}. Switch to MockBiometricAdapter for DEMO MODE testing.`,
          },
          ...prev.syncLogs,
        ],
      }));
      showToast(`${dev.adapterType} requires verified manufacturer SDK documentation.`, 'error');
      return;
    }

    setState((prev) => ({
      ...prev,
      devices: prev.devices.map((d) => (d.id === deviceId ? { ...d, status: 'Synchronizing' } : d)),
    }));
    window.setTimeout(() => {
      const pulled = Math.floor(Math.random() * 14) + 3;
      const timeStr = formatCurrentTime();
      const shortStr = formatShortTime();
      const direction: 'IN' | 'OUT' = dev.purpose === 'IN Attendance' ? 'IN' : 'OUT';
      setState((prev) => {
        const sampleEmp = prev.employees[Math.floor(Math.random() * Math.min(6, prev.employees.length))];
        const newLog: SyncLog = {
          id: `SYNC-${Date.now().toString().slice(-5)}`,
          timestamp: `Dec 22, ${timeStr}`,
          deviceId: dev.id,
          deviceName: dev.name,
          direction,
          recordsPulled: pulled,
          trigger: 'Manual Admin Sync',
          status: 'Success',
          adapterUsed: 'MockBiometricAdapter',
          isDemoData: true,
        };
        const newPunch: LivePunch = {
          id: `LP-${Date.now()}`,
          employeeId: sampleEmp.id,
          employeeName: sampleEmp.fullName,
          department: sampleEmp.department,
          deviceName: `${dev.name} (${dev.id})`,
          direction,
          badgeText: `${direction} · DEMO`,
          variant: direction === 'IN' ? 'success' : 'info',
          time: shortStr,
          isDemo: true,
        };
        const audit = makeAudit(
          'Sarah Jenkins',
          'Demo Sync',
          'Device',
          dev.id,
          `Ran MockBiometricAdapter sync for ${dev.name} (${pulled} simulated ${direction} records).`,
        );
        return {
          ...prev,
          devices: prev.devices.map((d) =>
            d.id === deviceId
              ? {
                  ...d,
                  status: 'Connected',
                  lastSyncTime: timeStr,
                  todayPunches: d.todayPunches + pulled,
                  lifetimeRecords: d.lifetimeRecords + pulled,
                }
              : d,
          ),
          syncLogs: [newLog, ...prev.syncLogs],
          livePunches: [newPunch, ...prev.livePunches].slice(0, 6),
          auditLogs: [audit, ...prev.auditLogs].slice(0, 60),
        };
      });
      showToast(`DEMO SYNC: ${dev.id} (${dev.name}) pulled ${pulled} simulated records.`, 'info');
    }, 650);
  };

  const syncAllDevices = () => {
    const active = state.devices.filter((d) => d.enabled && d.adapterType === 'MockBiometricAdapter');
    if (!active.length) {
      showToast('No enabled MockBiometricAdapter terminals available to sync.', 'warning');
      return;
    }
    setState((prev) => ({
      ...prev,
      devices: prev.devices.map((d) =>
        d.enabled && d.adapterType === 'MockBiometricAdapter' ? { ...d, status: 'Synchronizing' } : d,
      ),
    }));
    window.setTimeout(() => {
      const timeStr = formatCurrentTime();
      let totalPulled = 0;
      setState((prev) => {
        const addedLogs: SyncLog[] = [];
        const updatedDevices = prev.devices.map((d) => {
          if (!d.enabled || d.adapterType !== 'MockBiometricAdapter') return d;
          const pulled = Math.floor(Math.random() * 10) + 4;
          totalPulled += pulled;
          addedLogs.push({
            id: `SYNC-${d.id}-${Date.now().toString().slice(-4)}`,
            timestamp: `Dec 22, ${timeStr}`,
            deviceId: d.id,
            deviceName: d.name,
            direction: d.purpose === 'IN Attendance' ? 'IN' : 'OUT',
            recordsPulled: pulled,
            trigger: 'Manual Admin Sync',
            status: 'Success',
            adapterUsed: 'MockBiometricAdapter',
            isDemoData: true,
          });
          return {
            ...d,
            status: 'Connected' as const,
            lastSyncTime: timeStr,
            todayPunches: d.todayPunches + pulled,
            lifetimeRecords: d.lifetimeRecords + pulled,
          };
        });
        return {
          ...prev,
          devices: updatedDevices,
          syncLogs: [...addedLogs, ...prev.syncLogs],
          auditLogs: [
            makeAudit(
              'Sarah Jenkins',
              'Demo Sync All',
              'Device',
              'ALL',
              `MockBiometricAdapter synced ${addedLogs.length} terminals (${totalPulled} simulated records).`,
            ),
            ...prev.auditLogs,
          ].slice(0, 60),
        };
      });
      showToast(`DEMO MODE: Synchronized ${active.length} terminals — ${totalPulled} simulated records.`, 'info');
    }, 750);
  };

  const saveDevice = (device: BiometricDevice, isEdit: boolean) => {
    setState((prev) => {
      const exists = prev.devices.some((d) => d.id === device.id);
      return {
        ...prev,
        devices:
          isEdit || exists
            ? prev.devices.map((d) => (d.id === device.id ? device : d))
            : [...prev.devices, device],
        auditLogs: [
          makeAudit(
            'Sarah Jenkins',
            isEdit ? 'Device Configured' : 'Device Added',
            'Device',
            device.id,
            `${isEdit ? 'Updated' : 'Registered'} ${device.name} (${device.purpose}, ${device.adapterType}).`,
          ),
          ...prev.auditLogs,
        ].slice(0, 60),
      };
    });
    showToast(isEdit ? `Updated configuration for ${device.id}.` : `Added biometric terminal ${device.id}.`, 'success');
  };

  const removeDevice = (deviceId: string) => {
    const dev = state.devices.find((d) => d.id === deviceId);
    setState((prev) => ({
      ...prev,
      devices: prev.devices.filter((d) => d.id !== deviceId),
      auditLogs: [
        makeAudit(
          'Sarah Jenkins',
          'Device Removed',
          'Device',
          deviceId,
          `Removed biometric terminal ${dev?.name ?? deviceId}.`,
        ),
        ...prev.auditLogs,
      ].slice(0, 60),
    }));
    showToast(`Removed terminal ${deviceId}.`, 'info');
  };

  const toggleDeviceEnabled = (deviceId: string) => {
    let label = '';
    let nowEnabled = true;
    setState((prev) => ({
      ...prev,
      devices: prev.devices.map((d) => {
        if (d.id !== deviceId) return d;
        label = d.name;
        nowEnabled = !d.enabled;
        return {
          ...d,
          enabled: nowEnabled,
          status: nowEnabled ? 'Connected' : 'Disconnected',
        };
      }),
      auditLogs: [
        makeAudit(
          'Sarah Jenkins',
          nowEnabled ? 'Device Enabled' : 'Device Disabled',
          'Device',
          deviceId,
          `${nowEnabled ? 'Enabled' : 'Disabled'} terminal ${label || deviceId}.`,
        ),
        ...prev.auditLogs,
      ].slice(0, 60),
    }));
    showToast(`${label} ${nowEnabled ? 'enabled' : 'disabled'}.`, nowEnabled ? 'success' : 'warning');
  };

  const pingDevice = (device: BiometricDevice) => {
    if (!device.enabled) {
      showToast(`Ping ${device.ipAddress}:${device.port} skipped — Terminal is disabled.`, 'error');
      return;
    }
    if (device.adapterType !== 'MockBiometricAdapter') {
      showToast(
        `${device.adapterType} cannot connect directly from the cloud. Install the local Windows Sync Agent and verify device protocol.`,
        'warning',
      );
      return;
    }
    showToast(
      `DEMO TEST: MockBiometricAdapter responded for ${device.id} (${device.ipAddress}:${device.port}) — not a real hardware socket test.`,
      'info',
    );
  };

  const correctAttendance = (recordId: string, patch: AttendanceCorrectionPayload) => {
    const existing = state.attendance.find((r) => r.id === recordId);
    if (!existing) return;
    setState((prev) => ({
      ...prev,
      attendance: prev.attendance.map((r) =>
        r.id === recordId
          ? {
              ...r,
              inTime: patch.inTime,
              outTime: patch.outTime,
              duration: patch.duration,
              overtimeMinutes: patch.overtimeMinutes,
              status: patch.status,
              corrected: true,
              correctionNote: patch.reason,
              correctedBy: 'Sarah Jenkins',
            }
          : r,
      ),
      auditLogs: [
        makeAudit(
          'Sarah Jenkins',
          'Attendance Correction',
          'Attendance',
          existing.employeeId,
          `Corrected ${existing.employeeName} (${existing.date}): ${patch.reason}`,
          `IN: ${existing.inTime ?? '—'}→${patch.inTime ?? '—'} · OUT: ${existing.outTime ?? '—'}→${patch.outTime ?? '—'} · Status: ${existing.status}→${patch.status}`,
        ),
        ...prev.auditLogs,
      ].slice(0, 60),
    }));
    showToast(`Attendance record corrected and logged to Audit Trail.`, 'success');
  };

  const saveShift = (shift: ShiftConfig, isEdit: boolean) => {
    setState((prev) => ({
      ...prev,
      shifts: isEdit
        ? prev.shifts.map((s) => (s.id === shift.id ? shift : s))
        : [...prev.shifts, shift],
      auditLogs: [
        makeAudit(
          'Sarah Jenkins',
          isEdit ? 'Shift Updated' : 'Shift Created',
          'Shift',
          shift.id,
          `${isEdit ? 'Updated' : 'Created'} shift "${shift.name}" (${shift.startTime} – ${shift.endTime}).`,
        ),
        ...prev.auditLogs,
      ].slice(0, 60),
    }));
    showToast(isEdit ? `Updated ${shift.name}.` : `Created shift "${shift.name}".`, 'success');
  };

  const deleteShift = (id: string) => {
    setState((prev) => ({
      ...prev,
      shifts: prev.shifts.filter((s) => s.id !== id),
      auditLogs: [
        makeAudit('Sarah Jenkins', 'Shift Removed', 'Shift', id, `Removed shift schedule ${id}.`),
        ...prev.auditLogs,
      ].slice(0, 60),
    }));
    showToast('Shift schedule removed.', 'info');
  };

  const assignEmployeesToShift = (shiftLabel: string, employeeIds: string[]) => {
    if (!employeeIds.length) return;
    setState((prev) => ({
      ...prev,
      employees: prev.employees.map((e) => (employeeIds.includes(e.id) ? { ...e, shift: shiftLabel } : e)),
      auditLogs: [
        makeAudit(
          'Sarah Jenkins',
          'Shift Assigned',
          'Shift',
          shiftLabel,
          `Assigned ${employeeIds.length} employee(s) to ${shiftLabel}.`,
          employeeIds.join(', '),
        ),
        ...prev.auditLogs,
      ].slice(0, 60),
    }));
    showToast(`Assigned ${employeeIds.length} employee(s) to ${shiftLabel}.`, 'success');
  };

  const decideLeave = (id: string, status: 'Approved' | 'Rejected') => {
    let empName = '';
    setState((prev) => ({
      ...prev,
      leaves: prev.leaves.map((l) => {
        if (l.id !== id) return l;
        empName = l.employeeName;
        return { ...l, status, decidedBy: 'S. Jenkins' };
      }),
      auditLogs: [
        makeAudit(
          'Sarah Jenkins',
          `Leave ${status}`,
          'Leave',
          id,
          `${status} leave request for ${empName || id}.`,
          `Pending → ${status}`,
        ),
        ...prev.auditLogs,
      ].slice(0, 60),
    }));
    showToast(`${status} leave request for ${empName}.`, status === 'Approved' ? 'success' : 'warning');
  };

  const addLeaveRequest = (req: Omit<LeaveRequest, 'id' | 'status'>) => {
    const id = `LV-${Date.now().toString().slice(-4)}`;
    const newLeave: LeaveRequest = { ...req, id, status: 'Pending' };
    setState((prev) => ({
      ...prev,
      leaves: [newLeave, ...prev.leaves],
      auditLogs: [
        makeAudit(
          'Sarah Jenkins',
          'Leave Applied',
          'Leave',
          id,
          `Submitted ${req.leaveType} for ${req.employeeName} (${req.durationLabel}).`,
        ),
        ...prev.auditLogs,
      ].slice(0, 60),
    }));
    showToast(`Logged ${req.leaveType} request for ${req.employeeName}.`, 'success');
  };

  const saveDepartment = (dept: Department, isEdit: boolean) => {
    setState((prev) => ({
      ...prev,
      departments: isEdit
        ? prev.departments.map((d) => (d.id === dept.id ? dept : d))
        : [...prev.departments, dept],
      auditLogs: [
        makeAudit(
          'Sarah Jenkins',
          isEdit ? 'Department Updated' : 'Department Created',
          'Department',
          dept.code,
          `${isEdit ? 'Updated' : 'Added'} department ${dept.name}.`,
        ),
        ...prev.auditLogs,
      ].slice(0, 60),
    }));
    showToast(isEdit ? `Updated ${dept.name}.` : `Added department ${dept.name}.`, 'success');
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    showToast('All notifications marked as read.', 'info');
  };

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  const dismissNotification = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.filter((n) => n.id !== id),
    }));
  };

  const updateSettings = (next: SystemSettings) => {
    setState((prev) => ({
      ...prev,
      settings: next,
      auditLogs: [
        makeAudit(
          'Sarah Jenkins',
          'Settings Updated',
          'Settings',
          'SYSTEM',
          `Updated system settings (Timezone: ${next.primaryTimezone}, 2FA: ${next.enforceTwoFactor ? 'On' : 'Off'}).`,
        ),
        ...prev.auditLogs,
      ].slice(0, 60),
    }));
    showToast('Settings saved successfully.', 'success');
  };

  const runBackupNow = () => {
    const timeStr = formatShortTime();
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        lastBackupTimestamp: `Dec 22, 2026 · ${timeStr} UTC`,
        lastBackupSize: '143 MB',
      },
      notifications: [
        {
          id: `N-${Date.now()}`,
          title: 'System Notification — Manual Backup Complete',
          category: 'System',
          severity: 'success',
          message: `On-demand encrypted snapshot completed at ${timeStr} UTC (143 MB).`,
          timestamp: `Dec 22, 2026 · ${timeStr}`,
          read: false,
        },
        ...prev.notifications,
      ],
      auditLogs: [
        makeAudit(
          'Sarah Jenkins',
          'Manual Backup',
          'System',
          'DB-SNAP',
          `Triggered demo database backup snapshot (143 MB).`,
        ),
        ...prev.auditLogs,
      ].slice(0, 60),
    }));
    showToast('Demo backup snapshot recorded (143 MB).', 'success');
  };

  const unreadCount = state.notifications.filter((n) => !n.read).length;
  const connectedDevicesCount = state.devices.filter(
    (d) => d.status === 'Connected' || d.status === 'Synchronizing',
  ).length;
  const pendingLeavesCount = state.leaves.filter((l) => l.status === 'Pending').length;
  const isDemoMode = state.devices.some((d) => d.adapterType === 'MockBiometricAdapter');

  return (
    <AppContext.Provider
      value={{
        ...state,
        currentPage,
        selectedEmployeeId,
        globalSearch,
        setGlobalSearch,
        navigate,
        signIn,
        signOut,
        addOrUpdateEmployee,
        toggleEmployeeStatus,
        syncDevice,
        syncAllDevices,
        saveDevice,
        removeDevice,
        toggleDeviceEnabled,
        pingDevice,
        correctAttendance,
        saveShift,
        deleteShift,
        assignEmployeesToShift,
        decideLeave,
        addLeaveRequest,
        saveDepartment,
        markAllNotificationsRead,
        markNotificationRead,
        dismissNotification,
        updateSettings,
        runBackupNow,
        toasts,
        showToast,
        dismissToast,
        unreadCount,
        connectedDevicesCount,
        pendingLeavesCount,
        isDemoMode,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
