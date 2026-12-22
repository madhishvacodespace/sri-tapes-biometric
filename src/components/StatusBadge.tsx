import React from 'react';

type BadgeTone = 'success' | 'warning' | 'error' | 'info' | 'neutral';

const TONE_CLASSES: Record<BadgeTone, string> = {
  success: 'bg-light-success-container text-light-on-success-container',
  warning: 'bg-light-warning-container text-light-on-warning-container',
  error: 'bg-light-error-container text-light-on-error-container',
  info: 'bg-light-secondary-container text-light-on-secondary-container',
  neutral: 'bg-light-surface-container text-light-on-surface',
};

const DOT_CLASSES: Record<BadgeTone, string> = {
  success: 'bg-light-success',
  warning: 'bg-light-warning',
  error: 'bg-light-error',
  info: 'bg-light-secondary',
  neutral: 'bg-light-outline',
};

export function resolveTone(status: string): BadgeTone {
  switch (status) {
    case 'Connected':
    case 'Present':
    case 'Active':
    case 'Success':
    case 'Approved':
    case 'Default':
    case 'IN':
    case 'IN Attendance':
      return 'success';
    case 'Late':
    case 'Late Arrival':
    case 'Early Departure':
    case 'Disconnected':
    case 'Pending':
    case 'Sync Retry':
    case 'Punch Exception':
      return 'warning';
    case 'Absent':
    case 'Inactive':
    case 'Missing IN':
    case 'Missing OUT':
    case 'Connection Error':
    case 'Timeout Retry':
    case 'Rejected':
    case 'Device Alert':
      return 'error';
    case 'Checked Out':
    case 'Synchronizing':
    case 'OUT':
    case 'OUT Attendance':
    case 'HR Action':
      return 'info';
    default:
      return 'neutral';
  }
}

interface StatusBadgeProps {
  label: string;
  tone?: BadgeTone;
  withDot?: boolean;
  square?: boolean;
  className?: string;
}

export function StatusBadge({ label, tone, withDot = false, square = false, className = '' }: StatusBadgeProps) {
  const finalTone = tone ?? resolveTone(label);
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 font-label text-label-sm ${
        square ? 'px-2 py-0.5 rounded' : 'px-2.5 py-0.5 rounded-full'
      } ${TONE_CLASSES[finalTone]} ${className}`}
    >
      {withDot && (
        <span
          className={`w-2 h-2 rounded-full shrink-0 ${DOT_CLASSES[finalTone]} ${
            label === 'Synchronizing' ? 'animate-pulse' : ''
          }`}
          aria-hidden="true"
        />
      )}
      <span>{label}</span>
    </span>
  );
}
