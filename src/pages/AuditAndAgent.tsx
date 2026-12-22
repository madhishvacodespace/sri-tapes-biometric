import { useState } from 'react';
import { ShieldCheck, Lock, Server, Laptop, Database, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StatusBadge } from '../components/StatusBadge';

export function AuditAndAgent() {
  const { auditLogs, navigate } = useApp();
  const [entityFilter, setEntityFilter] = useState('All');

  const filteredLogs = auditLogs.filter((l) => entityFilter === 'All' || l.entityType === entityFilter);

  return (
    <main className="flex-1 p-page-margin flex flex-col gap-section max-w-7xl w-full mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">
            Audit Log &amp; Deployment Architecture
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Immutable administrative trail, biometric privacy guarantees, and three-tier Sync Agent architecture
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('biometric-devices')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-md text-light-on-surface hover:bg-light-surface-container-low cursor-pointer whitespace-nowrap"
        >
          <span>Manage Devices</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Three-Tier Architecture Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch">
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="w-9 h-9 rounded bg-light-primary-container text-light-on-primary-container flex items-center justify-center">
              <Laptop className="w-4 h-4" />
            </span>
            <StatusBadge label="sync_agent/" square />
          </div>
          <h2 className="font-headline text-title-lg text-light-on-surface">1. Windows Python Sync Agent</h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Runs on the company LAN computer. Connects privately to BIO001 (IN) &amp; BIO002 (OUT), tracks checkpoints,
            prevents duplicate uploads, retries on failure, and pushes via HTTPS.
          </p>
        </article>

        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="w-9 h-9 rounded bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center">
              <Server className="w-4 h-4" />
            </span>
            <StatusBadge label="backend/" square />
          </div>
          <h2 className="font-headline text-title-lg text-light-on-surface">2. Django REST + PostgreSQL</h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            11 normalized models, role-based access, token authentication, unique device-event identity constraints,
            common <span className="font-mono text-mono-sm">BiometricAdapter</span> interface, and audit logging.
          </p>
        </article>

        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="w-9 h-9 rounded bg-light-success-container text-light-on-success-container flex items-center justify-center">
              <Database className="w-4 h-4" />
            </span>
            <StatusBadge label="Privacy Verified" tone="success" />
          </div>
          <h2 className="font-headline text-title-lg text-light-on-surface">3. Biometric Privacy Guarantee</h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Stores only employee biometric ID references and IN/OUT timestamps. Zero fingerprint images, templates, or
            device passwords are stored or returned in API responses.
          </p>
        </article>
      </section>

      {/* Audit Log Security Note */}
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-5 h-5 text-light-success shrink-0" />
          <span className="font-body text-body-sm text-light-on-surface">
            Complete Django backend files are in <span className="font-mono text-mono-sm">backend/</span> and the
            standalone Windows Python Sync Agent is in <span className="font-mono text-mono-sm">sync_agent/</span>.
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-on-surface-variant">
          <Lock className="w-3.5 h-3.5" />
          No public exposure of biometric LAN ports
        </span>
      </div>

      {/* Audit Log Table */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-sm overflow-hidden">
        <div className="p-gutter-lg border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-md">
          <div>
            <h2 className="font-headline text-headline-md text-light-on-surface">Administrative Audit Log</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Tracks employee edits, attendance corrections, device config changes, leave decisions, and backups
            </p>
          </div>
          <select
            value={entityFilter}
            onChange={(e) => setEntityFilter(e.target.value)}
            aria-label="Filter audit logs by entity"
            className="px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-sm"
          >
            <option value="All">All Entities</option>
            <option value="Attendance">Attendance</option>
            <option value="Device">Device</option>
            <option value="Employee">Employee</option>
            <option value="Shift">Shift</option>
            <option value="Leave">Leave</option>
            <option value="Department">Department</option>
            <option value="Settings">Settings</option>
            <option value="System">System</option>
          </select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
              <tr>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                  Timestamp
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                  Actor
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                  Action
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                  Entity
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                  Details &amp; Change Diff
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-light-surface-container-low">
                  <td className="px-gutter-md py-3.5 font-mono text-mono-sm text-light-on-surface tabular-nums whitespace-nowrap">
                    {log.timestamp}
                  </td>
                  <td className="px-gutter-md py-3.5 font-label text-label-md text-light-on-surface whitespace-nowrap">
                    {log.actor}
                  </td>
                  <td className="px-gutter-md py-3.5 whitespace-nowrap">
                    <StatusBadge label={log.action} tone="info" square />
                  </td>
                  <td className="px-gutter-md py-3.5 font-mono text-mono-sm text-light-on-surface-variant whitespace-nowrap">
                    {log.entityType} · {log.entityId}
                  </td>
                  <td className="px-gutter-md py-3.5">
                    <p className="font-body text-body-sm text-light-on-surface">{log.summary}</p>
                    {log.beforeAfter && (
                      <p className="font-mono text-mono-sm text-light-on-surface-variant mt-0.5">{log.beforeAfter}</p>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
