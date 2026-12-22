import React, { useMemo, useRef, useState } from 'react';
import {
  RefreshCw,
  Plus,
  LogIn,
  LogOut,
  Wifi,
  Pencil,
  ScrollText,
  X,
  Trash2,
  ShieldAlert,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BiometricAdapterType, BiometricDevice, DevicePurpose } from '../types';
import { StatusBadge } from '../components/StatusBadge';

export function BiometricDeviceManagement() {
  const {
    devices,
    syncLogs,
    syncDevice,
    syncAllDevices,
    saveDevice,
    removeDevice,
    toggleDeviceEnabled,
    pingDevice,
  } = useApp();

  const [logFilter, setLogFilter] = useState('All Devices');
  const [onlyErrors, setOnlyErrors] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const logsRef = useRef<HTMLElement>(null);

  const [form, setForm] = useState<BiometricDevice>({
    id: '',
    deviceCode: 'DEVICE 03',
    name: '',
    purpose: 'IN Attendance',
    connectionType: 'TCP/IP (Unverified)',
    ipAddress: '192.168.10.43',
    port: 4370,
    lastSyncTime: 'Pending Sync',
    todayPunches: 0,
    lifetimeRecords: 0,
    status: 'Connected',
    enabled: true,
    adapterType: 'MockBiometricAdapter',
    protocolVerified: false,
    deviceModel: '',
  });

  const filteredLogs = useMemo(() => {
    return syncLogs.filter((l) => {
      if (logFilter !== 'All Devices' && l.deviceId !== logFilter) return false;
      if (onlyErrors && l.status === 'Success') return false;
      return true;
    });
  }, [syncLogs, logFilter, onlyErrors]);

  const openAdd = () => {
    const nextNum = devices.length + 1;
    setForm({
      id: `BIO00${nextNum}`,
      deviceCode: `DEVICE 0${nextNum}`,
      name: '',
      purpose: 'IN Attendance',
      connectionType: 'TCP/IP (Unverified)',
      ipAddress: `192.168.10.${40 + nextNum}`,
      port: 4370,
      lastSyncTime: 'Pending Sync',
      todayPunches: 0,
      lifetimeRecords: 0,
      status: 'Connected',
      enabled: true,
      adapterType: 'MockBiometricAdapter',
      protocolVerified: false,
      deviceModel: '',
    });
    setIsEdit(false);
    setModalOpen(true);
  };

  const openEdit = (dev: BiometricDevice) => {
    setForm({ ...dev });
    setIsEdit(true);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.id.trim()) return;
    saveDevice(
      {
        ...form,
        name: form.name.trim(),
        id: form.id.trim(),
        protocolVerified: false,
      },
      isEdit,
    );
    setModalOpen(false);
  };

  const viewLogsFor = (deviceId: string) => {
    setLogFilter(deviceId);
    setOnlyErrors(false);
    logsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <main className="flex-1 p-page-margin flex flex-col gap-section max-w-7xl w-full mx-auto">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">Biometric Device Management</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Manage dedicated IN/OUT terminals through a local Windows Python Sync Agent — never exposed publicly
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <button
            type="button"
            onClick={syncAllDevices}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-150 shadow-sm cursor-pointer whitespace-nowrap shrink-0"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span className="font-label text-label-lg">Synchronize All (Demo)</span>
          </button>
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded bg-light-secondary text-light-on-secondary hover:bg-light-primary transition-colors duration-150 shadow-sm cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span className="font-label text-label-lg">Add Device</span>
          </button>
        </div>
      </div>

      {/* Existing Hardware Discovery / Unverified Protocol Card */}
      <section className="bg-light-surface-container-lowest border border-brand-warning/50 rounded-md p-gutter-lg shadow-sm flex flex-col gap-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="w-9 h-9 rounded bg-light-warning-container text-light-on-warning-container flex items-center justify-center shrink-0">
              <ShieldAlert className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-headline text-title-lg text-light-on-surface">
                Existing Biometric Hardware Profile — Pending Protocol Verification
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Manufacturer SDK availability and communication protocol are not yet verified. Active integration runs
                via <span className="font-mono text-mono-sm">MockBiometricAdapter</span>.
              </p>
            </div>
          </div>
          <StatusBadge label="Protocol Unverified" tone="warning" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-gutter-sm pt-3 border-t border-light-outline-variant">
          <div>
            <span className="font-label text-label-sm text-light-on-surface-variant block">Device Name</span>
            <span className="font-mono text-mono-sm text-light-on-surface">X2008</span>
          </div>
          <div>
            <span className="font-label text-label-sm text-light-on-surface-variant block">Serial Number</span>
            <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">BJ2C184160117</span>
          </div>
          <div>
            <span className="font-label text-label-sm text-light-on-surface-variant block">Platform</span>
            <span className="font-mono text-mono-sm text-light-on-surface">ZMM200_TFT</span>
          </div>
          <div>
            <span className="font-label text-label-sm text-light-on-surface-variant block">Algorithm</span>
            <span className="font-mono text-mono-sm text-light-on-surface">Finger VX10.0</span>
          </div>
          <div>
            <span className="font-label text-label-sm text-light-on-surface-variant block">MAC Address</span>
            <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">00:17:61:11:49:38</span>
          </div>
          <div>
            <span className="font-label text-label-sm text-light-on-surface-variant block">Firmware</span>
            <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">8.0.4.2-20160713</span>
          </div>
          <div>
            <span className="font-label text-label-sm text-light-on-surface-variant block">Existing Software</span>
            <span className="font-mono text-mono-sm text-light-on-surface">eSSL</span>
          </div>
        </div>
      </section>

      {/* Biometric Device Cards */}
      <section className="grid grid-cols-1 xl:grid-cols-2 gap-gutter-lg items-stretch">
        {devices.map((dev) => {
          const isIn = dev.purpose === 'IN Attendance';
          const isSyncing = dev.status === 'Synchronizing';
          return (
            <article
              key={dev.id}
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-lg h-full"
            >
              <div className="flex flex-col gap-gutter-md">
                <header className="flex items-start justify-between gap-gutter-md">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-12 h-12 rounded-md flex items-center justify-center shrink-0 ${
                        isIn
                          ? 'bg-light-primary-container text-light-on-primary-container'
                          : 'bg-light-secondary-container text-light-on-secondary-container'
                      }`}
                    >
                      {isIn ? <LogIn className="w-5 h-5" /> : <LogOut className="w-5 h-5" />}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-mono-sm px-2 py-0.5 rounded bg-light-surface-container text-light-on-surface">
                          {dev.deviceCode}
                        </span>
                        <StatusBadge label={dev.purpose} square />
                        {dev.adapterType === 'MockBiometricAdapter' && (
                          <StatusBadge label="DEMO MODE" tone="warning" square />
                        )}
                      </div>
                      <h2 className="font-headline text-headline-md text-light-on-surface mt-1 truncate">
                        {dev.name}
                      </h2>
                    </div>
                  </div>
                  <StatusBadge label={dev.status} withDot className="px-3 py-1" />
                </header>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-gutter-md p-gutter-md rounded bg-light-surface border border-light-outline-variant">
                  <div>
                    <span className="font-label text-label-sm text-light-on-surface-variant block">Device ID</span>
                    <span className="font-mono text-mono-md text-light-on-surface">{dev.id}</span>
                  </div>
                  <div>
                    <span className="font-label text-label-sm text-light-on-surface-variant block">Adapter</span>
                    <span className="font-mono text-mono-sm text-light-on-surface truncate block">{dev.adapterType}</span>
                  </div>
                  <div>
                    <span className="font-label text-label-sm text-light-on-surface-variant block">Model</span>
                    <span className="font-body text-body-sm text-light-on-surface truncate block">
                      {dev.deviceModel || 'Unverified'}
                    </span>
                  </div>
                  <div>
                    <span className="font-label text-label-sm text-light-on-surface-variant block">IP Address</span>
                    <span className="font-mono text-mono-md text-light-on-surface tabular-nums">{dev.ipAddress}</span>
                  </div>
                  <div>
                    <span className="font-label text-label-sm text-light-on-surface-variant block">Port</span>
                    <span className="font-mono text-mono-md text-light-on-surface tabular-nums">{dev.port}</span>
                  </div>
                  <div>
                    <span className="font-label text-label-sm text-light-on-surface-variant block">Last Sync Time</span>
                    <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                      {dev.lastSyncTime}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between px-1">
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    Synced Transactions (Demo Count)
                  </span>
                  <span className="font-headline text-title-lg text-light-on-surface tabular-nums">
                    {dev.lifetimeRecords.toLocaleString()} records
                  </span>
                </div>
              </div>

              <footer className="flex flex-wrap items-center gap-gutter-sm pt-gutter-md border-t border-light-outline-variant">
                <button
                  type="button"
                  disabled={isSyncing || !dev.enabled}
                  onClick={() => syncDevice(dev.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-light-secondary text-light-on-secondary hover:bg-light-primary font-label text-label-md transition-colors duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                >
                  <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
                  <span>{isSyncing ? 'Syncing...' : 'Sync Now'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => pingDevice(dev)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low font-label text-label-md transition-colors duration-150 cursor-pointer whitespace-nowrap"
                >
                  <Wifi className="w-4 h-4" />
                  <span>Test Connection</span>
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(dev)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low font-label text-label-md transition-colors duration-150 cursor-pointer whitespace-nowrap"
                >
                  <Pencil className="w-4 h-4" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => viewLogsFor(dev.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded text-light-secondary hover:bg-light-surface-container-low font-label text-label-md transition-colors duration-150 cursor-pointer whitespace-nowrap"
                >
                  <ScrollText className="w-4 h-4" />
                  <span>Logs</span>
                </button>
                <div className="flex items-center gap-2 ml-auto">
                  <button
                    type="button"
                    onClick={() => toggleDeviceEnabled(dev.id)}
                    className={`px-2.5 py-1.5 rounded font-label text-label-sm cursor-pointer whitespace-nowrap ${
                      dev.enabled
                        ? 'text-light-warning hover:bg-light-warning-container'
                        : 'text-light-success hover:bg-light-success-container'
                    }`}
                  >
                    {dev.enabled ? 'Disable' : 'Enable'}
                  </button>
                  {devices.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeDevice(dev.id)}
                      aria-label={`Remove ${dev.id}`}
                      title={`Remove ${dev.id}`}
                      className="inline-flex items-center justify-center w-8 h-8 rounded text-light-error hover:bg-light-error-container cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </footer>
            </article>
          );
        })}
      </section>

      {/* Device Synchronization History & Connection Errors */}
      <section
        ref={logsRef}
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-sm overflow-hidden"
      >
        <div className="p-gutter-lg border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-md">
          <div>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Synchronization History &amp; Connection Errors
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Adapter execution trail (Demo records are flagged separately from live agent pushes)
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => setOnlyErrors((v) => !v)}
              className={`px-3 py-1.5 rounded font-label text-label-sm cursor-pointer border ${
                onlyErrors
                  ? 'bg-light-error-container border-light-error text-light-on-error-container'
                  : 'bg-light-surface-container-lowest border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low'
              }`}
            >
              {onlyErrors ? 'Showing Errors Only' : 'Filter Connection Errors'}
            </button>
            <select
              value={logFilter}
              onChange={(e) => setLogFilter(e.target.value)}
              aria-label="Filter by device"
              className="px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-sm text-light-on-surface focus:border-light-secondary"
            >
              <option value="All Devices">All Devices</option>
              {devices.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.id} ({d.name})
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
              <tr>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                  Sync Timestamp
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                  Device
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                  Direction
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                  Adapter
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                  Records
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                  Status / Error Detail
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-gutter-md py-8 text-center font-body text-body-sm text-light-on-surface-variant">
                    No matching synchronization logs.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-light-surface-container-low transition-colors duration-150">
                    <td className="px-gutter-md py-3.5 font-mono text-mono-sm text-light-on-surface tabular-nums whitespace-nowrap">
                      {log.timestamp}
                    </td>
                    <td className="px-gutter-md py-3.5 whitespace-nowrap">
                      <span className="font-mono text-mono-sm text-light-on-surface">{log.deviceId}</span>
                      <span className="font-body text-body-sm text-light-on-surface-variant block">
                        {log.deviceName}
                      </span>
                    </td>
                    <td className="px-gutter-md py-3.5">
                      <StatusBadge label={log.direction} square />
                    </td>
                    <td className="px-gutter-md py-3.5 whitespace-nowrap">
                      <span className="font-mono text-mono-sm text-light-on-surface-variant">
                        {log.adapterUsed ?? 'MockBiometricAdapter'}
                      </span>
                      {log.isDemoData && <span className="block font-label text-label-sm text-light-warning">DEMO</span>}
                    </td>
                    <td className="px-gutter-md py-3.5 font-mono text-mono-md text-light-on-surface tabular-nums">
                      {log.recordsPulled}
                    </td>
                    <td className="px-gutter-md py-3.5">
                      <StatusBadge label={log.status} />
                      {log.errorDetail && (
                        <p className="font-body text-label-sm text-light-error mt-1 max-w-md">{log.errorDetail}</p>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Device Configuration Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-deep-navy/50 flex items-center justify-center p-gutter-md"
          onClick={() => setModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="device-modal-title"
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-lg w-full max-w-lg overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant flex items-center justify-between">
              <h3 id="device-modal-title" className="font-headline text-headline-md text-light-on-surface">
                {isEdit ? 'Configure Biometric Device' : 'Add Biometric Device'}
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">Device Name</span>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Side Gate"
                    className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">Device ID</span>
                  <input
                    type="text"
                    required
                    readOnly={isEdit}
                    value={form.id}
                    onChange={(e) => setForm({ ...form, id: e.target.value })}
                    className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-mono text-mono-md read-only:bg-light-surface"
                  />
                </label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">Purpose</span>
                  <select
                    value={form.purpose}
                    onChange={(e) => setForm({ ...form, purpose: e.target.value as DevicePurpose })}
                    className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md"
                  >
                    <option value="IN Attendance">IN Attendance</option>
                    <option value="OUT Attendance">OUT Attendance</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">Biometric Adapter</span>
                  <select
                    value={form.adapterType}
                    onChange={(e) => setForm({ ...form, adapterType: e.target.value as BiometricAdapterType })}
                    className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-mono text-mono-sm"
                  >
                    <option value="MockBiometricAdapter">MockBiometricAdapter (DEMO)</option>
                    <option value="VerifiedSDKAdapter">VerifiedSDKAdapter (Unverified)</option>
                    <option value="TCPIPAdapter">TCPIPAdapter (Unverified)</option>
                    <option value="PushADMSAdapter">PushADMSAdapter (Unverified)</option>
                  </select>
                </label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">Local IP Address</span>
                  <input
                    type="text"
                    required
                    value={form.ipAddress}
                    onChange={(e) => setForm({ ...form, ipAddress: e.target.value })}
                    className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-mono text-mono-md"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">Port</span>
                  <input
                    type="number"
                    required
                    value={form.port}
                    onChange={(e) => setForm({ ...form, port: Number(e.target.value) || 4370 })}
                    className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-mono text-mono-md"
                  />
                </label>
              </div>
              <p className="font-body text-label-sm text-light-on-surface-variant bg-light-surface p-2.5 rounded border border-light-outline-variant">
                Note: Private LAN IP addresses are only accessed by the local Windows Python Sync Agent. Never expose
                biometric ports to the public internet.
              </p>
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
                  Save Configuration
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
