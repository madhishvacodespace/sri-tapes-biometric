import React, { useMemo, useRef, useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Users,
  ScanLine,
  ClipboardCheck,
  Clock,
  CalendarCheck2,
  Building2,
  BarChart3,
  Bell,
  Settings,
  Fingerprint,
  Search,
  Calendar,
  LogOut,
  Menu,
  X,
  ArrowLeft,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PageId } from '../types';

interface NavItem {
  id: PageId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'employees', label: 'Employees', icon: Users },
  { id: 'biometric-devices', label: 'Biometric Devices', icon: ScanLine },
  { id: 'attendance', label: 'Attendance', icon: ClipboardCheck },
  { id: 'shifts', label: 'Shift Management', icon: Clock },
  { id: 'leaves', label: 'Leave Management', icon: CalendarCheck2 },
  { id: 'departments', label: 'Departments', icon: Building2 },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'audit', label: 'Audit & Agent', icon: ShieldCheck },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const {
    currentPage,
    navigate,
    signOut,
    unreadCount,
    connectedDevicesCount,
    globalSearch,
    setGlobalSearch,
    employees,
    devices,
    isDemoMode,
  } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const searchResults = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return { employees: [], devices: [] };
    return {
      employees: employees
        .filter(
          (e) =>
            e.fullName.toLowerCase().includes(q) ||
            e.id.toLowerCase().includes(q) ||
            e.biometricId.toLowerCase().includes(q) ||
            e.department.toLowerCase().includes(q),
        )
        .slice(0, 5),
      devices: devices
        .filter(
          (d) =>
            d.name.toLowerCase().includes(q) ||
            d.id.toLowerCase().includes(q) ||
            d.ipAddress.toLowerCase().includes(q),
        )
        .slice(0, 3),
    };
  }, [globalSearch, employees, devices]);

  const activeNavId: PageId = currentPage === 'employee-details' ? 'employees' : currentPage;

  const handleNav = (id: PageId) => {
    navigate(id);
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen flex bg-light-surface">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-deep-navy/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Fixed Left Sidebar */}
      <aside
        id="app-sidebar"
        className={`fixed inset-y-0 left-0 z-30 w-64 bg-deep-navy text-light-on-primary flex flex-col border-r border-neutral-20 transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 no-print`}
      >
        <div className="h-16 px-gutter-lg flex items-center justify-between gap-3 border-b border-neutral-20 shrink-0">
          <button
            type="button"
            onClick={() => handleNav('dashboard')}
            className="flex items-center gap-3 text-left cursor-pointer min-w-0"
          >
            <div className="w-9 h-9 rounded bg-royal-blue flex items-center justify-center text-light-on-secondary shrink-0">
              <Fingerprint className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <span className="font-headline text-title-lg text-light-on-primary block leading-tight">AttendX</span>
              <span className="font-label text-label-sm text-primary-90 block">Biometric Suite</span>
            </div>
          </button>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation menu"
            className="lg:hidden text-primary-90 hover:text-light-on-primary cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-gutter-md flex flex-col gap-1 overflow-y-auto" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeNavId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded transition-colors duration-150 cursor-pointer whitespace-nowrap text-left ${
                  isActive
                    ? 'bg-royal-blue text-light-on-secondary font-label text-label-lg'
                    : 'text-primary-90 hover:bg-neutral-20 hover:text-light-on-primary font-body text-body-md'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.id === 'notifications' && unreadCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-brand-danger text-light-on-error font-label text-label-sm tabular-nums shrink-0">
                    {unreadCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-gutter-md border-t border-neutral-20">
          <button
            type="button"
            onClick={() => handleNav('biometric-devices')}
            className="w-full px-3 py-2.5 rounded bg-neutral-20 hover:bg-neutral-20/80 flex items-center justify-between gap-2 cursor-pointer transition-colors"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span
                className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                  connectedDevicesCount > 0 ? 'bg-brand-success' : 'bg-brand-danger'
                }`}
                aria-hidden="true"
              />
              <span className="font-label text-label-md text-light-on-primary truncate tabular-nums">
                {connectedDevicesCount} {connectedDevicesCount === 1 ? 'Terminal' : 'Terminals'} Online
              </span>
            </div>
            <span className="font-mono text-mono-sm text-primary-90 shrink-0">TCP/IP</span>
          </button>
        </div>
      </aside>

      {/* Main Workspace Wrapper */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-20 h-16 bg-light-surface-container-lowest border-b border-light-outline-variant px-gutter-lg flex items-center justify-between gap-gutter-md no-print">
          <div className="flex items-center gap-gutter-md min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant text-light-on-surface cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-2 lg:hidden shrink-0">
              <Fingerprint className="w-5 h-5 text-deep-navy" aria-hidden="true" />
              <span className="font-headline text-title-lg text-deep-navy">AttendX</span>
            </div>

            {currentPage === 'employee-details' ? (
              <button
                type="button"
                onClick={() => navigate('employees')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low font-label text-label-md transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Back to Employees</span>
              </button>
            ) : (
              <div ref={searchRef} className="relative hidden sm:block w-72 md:w-96">
                <Search
                  className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={globalSearch}
                  onFocus={() => setSearchFocused(true)}
                  onChange={(e) => {
                    setGlobalSearch(e.target.value);
                    setSearchFocused(true);
                  }}
                  placeholder="Search employees, IDs, or devices..."
                  aria-label="Global search"
                  className="w-full pl-9 pr-3 py-1.5 rounded border border-light-outline-variant bg-light-surface font-body text-body-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-secondary focus:outline-none focus:ring-1 focus:ring-light-secondary"
                />
                {searchFocused && globalSearch.trim().length > 0 && (
                  <div className="absolute left-0 right-0 top-full mt-1.5 bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-lg overflow-hidden z-40">
                    {searchResults.employees.length === 0 && searchResults.devices.length === 0 ? (
                      <div className="px-4 py-3 font-body text-body-sm text-light-on-surface-variant">
                        No matching employees or devices for &ldquo;{globalSearch}&rdquo;.
                      </div>
                    ) : (
                      <div className="divide-y divide-light-outline-variant">
                        {searchResults.employees.length > 0 && (
                          <div className="py-1.5">
                            <p className="px-3 py-1 font-label text-label-sm text-light-on-surface-variant">Employees</p>
                            {searchResults.employees.map((emp) => (
                              <button
                                key={emp.id}
                                type="button"
                                onClick={() => {
                                  navigate('employee-details', emp.id);
                                  setSearchFocused(false);
                                  setGlobalSearch('');
                                }}
                                className="w-full px-3 py-2 flex items-center justify-between gap-2 text-left hover:bg-light-surface-container-low cursor-pointer"
                              >
                                <div className="min-w-0">
                                  <p className="font-label text-label-md text-light-on-surface truncate">{emp.fullName}</p>
                                  <p className="font-body text-label-sm text-light-on-surface-variant truncate">
                                    {emp.department} · {emp.designation}
                                  </p>
                                </div>
                                <span className="font-mono text-mono-sm text-light-secondary shrink-0 tabular-nums">
                                  {emp.id}
                                </span>
                              </button>
                            ))}
                          </div>
                        )}
                        {searchResults.devices.length > 0 && (
                          <div className="py-1.5">
                            <p className="px-3 py-1 font-label text-label-sm text-light-on-surface-variant">
                              Biometric Devices
                            </p>
                            {searchResults.devices.map((dev) => (
                              <button
                                key={dev.id}
                                type="button"
                                onClick={() => {
                                  navigate('biometric-devices');
                                  setSearchFocused(false);
                                  setGlobalSearch('');
                                }}
                                className="w-full px-3 py-2 flex items-center justify-between gap-2 text-left hover:bg-light-surface-container-low cursor-pointer"
                              >
                                <div className="min-w-0">
                                  <p className="font-label text-label-md text-light-on-surface truncate">{dev.name}</p>
                                  <p className="font-mono text-mono-sm text-light-on-surface-variant truncate">
                                    {dev.ipAddress}:{dev.port}
                                  </p>
                                </div>
                                <span className="font-mono text-mono-sm text-light-on-surface shrink-0">{dev.id}</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-gutter-md shrink-0">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded bg-light-surface border border-light-outline-variant">
              <Calendar className="w-4 h-4 text-light-on-surface-variant shrink-0" aria-hidden="true" />
              <span className="font-mono text-mono-sm text-light-on-surface tabular-nums whitespace-nowrap">
                Tue, Dec 22, 2026 · 09:42 AM
              </span>
            </div>

            <button
              type="button"
              onClick={() => navigate('notifications')}
              aria-label={`Notifications, ${unreadCount} unread`}
              className="relative inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface transition-colors duration-150 cursor-pointer shrink-0"
            >
              <Bell className="w-[18px] h-[18px]" aria-hidden="true" />
              {unreadCount > 0 && (
                <span
                  aria-label="Unread notifications"
                  className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-light-error ring-2 ring-light-surface-container-lowest"
                />
              )}
            </button>

            <div className="flex items-center gap-2.5 pl-gutter-sm border-l border-light-outline-variant">
              <div className="w-9 h-9 rounded-full bg-deep-navy text-light-on-primary flex items-center justify-center font-label text-label-md shrink-0">
                <span>SJ</span>
              </div>
              <div className="hidden sm:block text-left">
                <p className="font-label text-label-md text-light-on-surface leading-tight whitespace-nowrap">
                  Sarah Jenkins
                </p>
                <p className="font-body text-label-sm text-light-on-surface-variant leading-tight whitespace-nowrap">
                  System Administrator
                </p>
              </div>
              <button
                type="button"
                onClick={signOut}
                aria-label="Sign out"
                title="Sign out"
                className="inline-flex items-center justify-center w-8 h-8 rounded text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface cursor-pointer shrink-0"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </header>

        {/* Explicit DEMO MODE Notice */}
        {isDemoMode && (
          <div className="bg-light-warning-container border-b border-brand-warning/40 px-gutter-lg py-2 flex flex-wrap items-center justify-between gap-2 text-light-on-warning-container no-print">
            <div className="flex items-center gap-2 min-w-0">
              <AlertTriangle className="w-4 h-4 text-light-warning shrink-0" aria-hidden="true" />
              <p className="font-body text-body-sm">
                <strong className="font-label">DEMO MODE Active:</strong> Using{' '}
                <span className="font-mono text-mono-sm">MockBiometricAdapter</span> — physical device protocol for
                X2008 (SN: BJ2C184160117, ZMM200_TFT) is pending verification. No live hardware is connected.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('biometric-devices')}
              className="font-label text-label-sm text-light-warning hover:underline cursor-pointer whitespace-nowrap shrink-0"
            >
              View Device Status →
            </button>
          </div>
        )}

        {/* Main Content */}
        <div className="flex-1">{children}</div>
      </div>
    </div>
  );
}
