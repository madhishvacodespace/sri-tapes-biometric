import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

const ALL_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function Settings() {
  const { settings, updateSettings, runBackupNow } = useApp();
  const [draft, setDraft] = useState(settings);
  const [addingHoliday, setAddingHoliday] = useState(false);
  const [holidayName, setHolidayName] = useState('');
  const [holidayDate, setHolidayDate] = useState('2027-01-18');

  const toggleDay = (day: string) => {
    setDraft((prev) => ({
      ...prev,
      workingDays: prev.workingDays.includes(day)
        ? prev.workingDays.filter((d) => d !== day)
        : [...prev.workingDays, day],
    }));
  };

  const addHoliday = () => {
    if (!holidayName.trim() || !holidayDate) return;
    setDraft((prev) => ({
      ...prev,
      holidays: [
        ...prev.holidays,
        { id: `HOL-${Date.now()}`, name: holidayName.trim(), date: holidayDate },
      ],
    }));
    setHolidayName('');
    setAddingHoliday(false);
  };

  const removeHoliday = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      holidays: prev.holidays.filter((h) => h.id !== id),
    }));
  };

  const handleSave = () => {
    updateSettings(draft);
  };

  return (
    <main className="flex-1 p-page-margin flex flex-col gap-section max-w-6xl w-full mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">System Settings</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Configure company profile, attendance rules, working days, holidays, biometric sync, and backups
          </p>
        </div>
        <button
          type="button"
          onClick={handleSave}
          className="px-4 py-2 rounded bg-light-secondary text-light-on-secondary hover:bg-light-primary font-label text-label-lg cursor-pointer transition-colors whitespace-nowrap shrink-0"
        >
          Save Changes
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
        {/* Company Profile */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <h2 className="font-headline text-title-lg text-light-on-surface">Company Profile</h2>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface">Organization Name</span>
            <input
              type="text"
              value={draft.organizationName}
              onChange={(e) => setDraft({ ...draft, organizationName: e.target.value })}
              className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface">Primary Timezone</span>
            <select
              value={draft.primaryTimezone}
              onChange={(e) => setDraft({ ...draft, primaryTimezone: e.target.value })}
              className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md"
            >
              <option>America/Los_Angeles (UTC-08:00)</option>
              <option>America/New_York (UTC-05:00)</option>
              <option>Europe/London (UTC+00:00)</option>
            </select>
          </label>
        </section>

        {/* Administrator Settings */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <h2 className="font-headline text-title-lg text-light-on-surface">Administrator Settings</h2>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface">Primary Admin Email</span>
            <input
              type="email"
              value={draft.primaryAdminEmail}
              onChange={(e) => setDraft({ ...draft, primaryAdminEmail: e.target.value })}
              className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md"
            />
          </label>
          <label className="flex items-center justify-between pt-2 cursor-pointer">
            <span className="font-body text-body-md text-light-on-surface">
              Enforce Two-Factor Authentication (2FA)
            </span>
            <input
              type="checkbox"
              checked={draft.enforceTwoFactor}
              onChange={(e) => setDraft({ ...draft, enforceTwoFactor: e.target.checked })}
              className="w-4 h-4 rounded border-light-outline-variant text-light-secondary focus:ring-light-secondary"
            />
          </label>
        </section>

        {/* Attendance Rules & Working Days */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <h2 className="font-headline text-title-lg text-light-on-surface">Attendance Rules &amp; Working Days</h2>
          <div className="grid grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface">Duplicate Punch Window</span>
              <input
                type="text"
                value={draft.duplicatePunchWindow}
                onChange={(e) => setDraft({ ...draft, duplicatePunchWindow: e.target.value })}
                className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-mono text-mono-md"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface">Half-Day Threshold</span>
              <input
                type="text"
                value={draft.halfDayThreshold}
                onChange={(e) => setDraft({ ...draft, halfDayThreshold: e.target.value })}
                className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-mono text-mono-md"
              />
            </label>
          </div>
          <div>
            <span className="font-label text-label-md text-light-on-surface block mb-2">Working Days</span>
            <div className="flex flex-wrap gap-2">
              {ALL_DAYS.map((day) => {
                const active = draft.workingDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    className={`px-3 py-1 rounded font-label text-label-sm cursor-pointer transition-colors ${
                      active
                        ? 'bg-light-secondary text-light-on-secondary'
                        : 'bg-light-surface border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Holiday Management */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-title-lg text-light-on-surface">Holiday Management</h2>
            <button
              type="button"
              onClick={() => setAddingHoliday((v) => !v)}
              className="font-label text-label-md text-light-secondary hover:underline cursor-pointer"
            >
              {addingHoliday ? 'Cancel' : '+ Add Holiday'}
            </button>
          </div>
          {addingHoliday && (
            <div className="flex flex-wrap items-center gap-2 p-2.5 rounded bg-light-surface border border-light-outline-variant">
              <input
                type="text"
                placeholder="Holiday name"
                value={holidayName}
                onChange={(e) => setHolidayName(e.target.value)}
                className="flex-1 min-w-32 px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-sm"
              />
              <input
                type="date"
                value={holidayDate}
                onChange={(e) => setHolidayDate(e.target.value)}
                className="px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-mono text-mono-sm"
              />
              <button
                type="button"
                onClick={addHoliday}
                className="px-3 py-1.5 rounded bg-light-secondary text-light-on-secondary font-label text-label-sm cursor-pointer"
              >
                Add
              </button>
            </div>
          )}
          <div className="divide-y divide-light-outline-variant">
            {draft.holidays.map((h) => (
              <div key={h.id} className="py-2 flex items-center justify-between gap-2">
                <span className="font-body text-body-md text-light-on-surface">{h.name}</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">{h.date}</span>
                  <button
                    type="button"
                    onClick={() => removeHoliday(h.id)}
                    aria-label={`Remove ${h.name}`}
                    className="text-light-on-surface-variant hover:text-light-error cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Device Configuration & Notification Preferences */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <h2 className="font-headline text-title-lg text-light-on-surface">
            Device Configuration &amp; Notification Preferences
          </h2>
          <div className="flex items-center justify-between">
            <span className="font-body text-body-md text-light-on-surface">Auto-Sync Interval</span>
            <select
              value={draft.autoSyncInterval}
              onChange={(e) => setDraft({ ...draft, autoSyncInterval: e.target.value })}
              className="px-2.5 py-1 rounded border border-light-outline-variant bg-light-surface-container-lowest font-mono text-mono-sm"
            >
              <option>Every 1 min</option>
              <option>Every 5 mins</option>
              <option>Every 15 mins</option>
              <option>Every 30 mins</option>
            </select>
          </div>
          <label className="flex items-center justify-between cursor-pointer">
            <span className="font-body text-body-md text-light-on-surface">Email alerts on Device Disconnect</span>
            <input
              type="checkbox"
              checked={draft.emailAlertsDisconnect}
              onChange={(e) => setDraft({ ...draft, emailAlertsDisconnect: e.target.checked })}
              className="w-4 h-4 rounded border-light-outline-variant text-light-secondary"
            />
          </label>
          <label className="flex items-center justify-between cursor-pointer">
            <span className="font-body text-body-md text-light-on-surface">Daily Missing IN/OUT Digest</span>
            <input
              type="checkbox"
              checked={draft.dailyMissingDigest}
              onChange={(e) => setDraft({ ...draft, dailyMissingDigest: e.target.checked })}
              className="w-4 h-4 rounded border-light-outline-variant text-light-secondary"
            />
          </label>
        </section>

        {/* Database / Backup Information */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <h2 className="font-headline text-title-lg text-light-on-surface">Database &amp; Backup Information</h2>
          <div className="p-3 rounded bg-light-surface border border-light-outline-variant flex items-center justify-between gap-3">
            <div>
              <p className="font-label text-label-md text-light-on-surface">Last Automated Backup</p>
              <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                {settings.lastBackupTimestamp} ({settings.lastBackupSize})
              </p>
            </div>
            <button
              type="button"
              onClick={runBackupNow}
              className="px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low font-label text-label-md text-light-on-surface cursor-pointer whitespace-nowrap shrink-0"
            >
              Backup Now
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
