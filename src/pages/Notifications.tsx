import { Unlink, RefreshCw, AlertTriangle, Calendar, Database, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StatusBadge } from '../components/StatusBadge';
import { AppNotification } from '../types';

export function Notifications() {
  const { notifications, markAllNotificationsRead, markNotificationRead, navigate } = useApp();

  const getIcon = (n: AppNotification) => {
    switch (n.category) {
      case 'Device Alert':
        return { Icon: Unlink, cls: 'bg-light-error-container text-light-on-error-container' };
      case 'Sync Retry':
        return { Icon: RefreshCw, cls: 'bg-light-warning-container text-light-on-warning-container' };
      case 'Punch Exception':
        return { Icon: AlertTriangle, cls: 'bg-light-warning-container text-light-on-warning-container' };
      case 'HR Action':
        return { Icon: Calendar, cls: 'bg-light-secondary-container text-light-on-secondary-container' };
      default:
        return { Icon: Database, cls: 'bg-light-success-container text-light-on-success-container' };
    }
  };

  return (
    <main className="flex-1 p-page-margin flex flex-col gap-section max-w-5xl w-full mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">Notifications</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Biometric device alerts, sync failures, missing punch warnings, and system events
          </p>
        </div>
        <button
          type="button"
          onClick={markAllNotificationsRead}
          className="px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-md text-light-on-surface hover:bg-light-surface-container-low cursor-pointer whitespace-nowrap shrink-0"
        >
          Mark All as Read
        </button>
      </div>

      <section className="flex flex-col gap-3">
        {notifications.map((n) => {
          const { Icon, cls } = getIcon(n);
          return (
            <article
              key={n.id}
              className={`bg-light-surface-container-lowest border rounded-md p-gutter-md shadow-sm flex flex-wrap sm:flex-nowrap items-start justify-between gap-gutter-md transition-opacity ${
                n.read ? 'border-light-outline-variant opacity-80' : 'border-light-secondary/50'
              }`}
            >
              <div className="flex items-start gap-3 min-w-0">
                <span className={`w-10 h-10 rounded flex items-center justify-center shrink-0 ${cls}`}>
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-title text-title-md text-light-on-surface">{n.title}</h2>
                    <StatusBadge label={n.category} />
                  </div>
                  <p className="font-body text-body-md text-light-on-surface-variant mt-0.5">{n.message}</p>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant mt-1 block tabular-nums">
                    {n.timestamp}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                {n.actionLabel && n.actionPage && (
                  <button
                    type="button"
                    onClick={() => {
                      markNotificationRead(n.id);
                      navigate(n.actionPage!);
                    }}
                    className="font-label text-label-md text-light-secondary hover:underline cursor-pointer whitespace-nowrap"
                  >
                    {n.actionLabel}
                  </button>
                )}
                {!n.read && (
                  <button
                    type="button"
                    onClick={() => markNotificationRead(n.id)}
                    title="Mark as read"
                    aria-label="Mark notification as read"
                    className="inline-flex items-center justify-center w-8 h-8 rounded border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-success cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </section>
    </main>
  );
}
