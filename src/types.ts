export type PageId =
  | 'login'
  | 'dashboard'
  | 'employees'
  | 'employee-details'
  | 'biometric-devices'
  | 'attendance'
  | 'shifts'
  | 'leaves'
  | 'departments'
  | 'reports'
  | 'notifications'
  | 'audit'
  | 'settings';

export type EmployeeStatus = 'Active' | 'Inactive';

export interface Employee {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  department: string;
  designation: string;
  joiningDate: string;
  shift: string;
  biometricId: string;
  status: EmployeeStatus;
  initials: string;
}

export type DevicePurpose = 'IN Attendance' | 'OUT Attendance';
export type DeviceStatus = 'Connected' | 'Synchronizing' | 'Disconnected' | 'Connection Error';
export type BiometricAdapterType =
  | 'MockBiometricAdapter'
  | 'VerifiedSDKAdapter'
  | 'TCPIPAdapter'
  | 'PushADMSAdapter';

export interface BiometricDevice {
  id: string;
  deviceCode: string; // e.g., "DEVICE 01"
  name: string;
  purpose: DevicePurpose;
  connectionType: string;
  ipAddress: string;
  port: number;
  lastSyncTime: string;
  todayPunches: number;
  lifetimeRecords: number;
  status: DeviceStatus;
  enabled: boolean;
  adapterType: BiometricAdapterType;
  protocolVerified: boolean;
  deviceModel?: string;
  serialNumber?: string;
  platform?: string;
  algorithm?: string;
  macAddress?: string;
  firmwareVersion?: string;
  legacySoftware?: string;
}

export interface SyncLog {
  id: string;
  timestamp: string;
  deviceId: string;
  deviceName: string;
  direction: 'IN' | 'OUT';
  recordsPulled: number;
  trigger: 'Scheduled Auto-Sync' | 'Manual Admin Sync' | 'Sync Agent Push';
  status: 'Success' | 'Timeout Retry' | 'Connection Error';
  adapterUsed?: BiometricAdapterType;
  isDemoData?: boolean;
  errorDetail?: string;
}

export type AttendanceStatus =
  | 'Present'
  | 'Late Arrival'
  | 'Early Departure'
  | 'Missing IN'
  | 'Missing OUT'
  | 'Checked Out'
  | 'Absent';

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  date: string;
  inTime: string | null;
  outTime: string | null;
  inDevice: string | null;
  outDevice: string | null;
  duration: string;
  overtimeMinutes?: number;
  isOvernightShift?: boolean;
  eventKey?: string;
  corrected?: boolean;
  correctionNote?: string;
  correctedBy?: string;
  status: AttendanceStatus;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  entityType: 'Employee' | 'Device' | 'Attendance' | 'Shift' | 'Leave' | 'Department' | 'Settings' | 'System';
  entityId: string;
  summary: string;
  beforeAfter?: string;
}

export interface LivePunch {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  deviceName: string;
  direction: 'IN' | 'OUT';
  badgeText: string;
  variant: 'success' | 'info' | 'warning';
  time: string;
  isDemo?: boolean;
}

export interface ShiftConfig {
  id: string;
  name: string;
  employeeCount: number;
  departmentsLabel: string;
  startTime: string;
  endTime: string;
  gracePeriod: string;
  breakDuration: string;
  overtimeSettings: string;
  isOvernight?: boolean;
  badge: 'Default' | 'Active' | 'Inactive';
}

export type LeaveStatus = 'Pending' | 'Approved' | 'Rejected';

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  leaveType: 'Annual Leave' | 'Sick Leave' | 'Casual Leave' | 'Emergency Leave';
  startDate: string;
  endDate: string;
  durationLabel: string;
  days: number;
  reason: string;
  status: LeaveStatus;
  decidedBy?: string;
}

export interface Department {
  id: string;
  code: string;
  name: string;
  manager: string;
  employeeCount: number;
  presentToday: number;
  lateToday: number;
  absentToday: number;
  status: 'Active' | 'Inactive';
}

export type NotificationCategory = 'Device Alert' | 'Sync Retry' | 'Punch Exception' | 'HR Action' | 'System';

export interface AppNotification {
  id: string;
  title: string;
  category: NotificationCategory;
  severity: 'error' | 'warning' | 'info' | 'success';
  message: string;
  timestamp: string;
  read: boolean;
  actionLabel?: string;
  actionPage?: PageId;
}

export interface HolidayItem {
  id: string;
  name: string;
  date: string;
}

export interface SystemSettings {
  organizationName: string;
  primaryTimezone: string;
  primaryAdminEmail: string;
  enforceTwoFactor: boolean;
  duplicatePunchWindow: string;
  halfDayThreshold: string;
  workingDays: string[];
  holidays: HolidayItem[];
  autoSyncInterval: string;
  emailAlertsDisconnect: boolean;
  dailyMissingDigest: boolean;
  lastBackupTimestamp: string;
  lastBackupSize: string;
}

export interface CalendarDayEntry {
  day: number;
  status: 'P' | 'Late' | 'Miss' | 'Off' | 'Today' | 'Empty';
  inTime?: string;
  outTime?: string;
  note?: string;
}

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning' | 'error';
}
