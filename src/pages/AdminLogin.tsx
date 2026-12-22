import React, { useState } from 'react';
import { Eye, EyeOff, Fingerprint, Lock, Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function AdminLogin() {
  const { signIn, adminEmail, connectedDevicesCount, devices } = useApp();
  const [email, setEmail] = useState(adminEmail);
  const [password, setPassword] = useState('••••••••••••');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [forgotMode, setForgotMode] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    signIn(email.trim() || adminEmail);
  };

  const handleReset = (e: React.FormEvent) => {
    e.preventDefault();
    setResetSent(true);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-gutter-lg bg-light-surface">
      <div className="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-lg overflow-hidden">
        {/* Deep Navy Brand Header */}
        <div className="bg-deep-navy px-gutter-xl py-gutter-lg flex items-center gap-3">
          <div className="w-11 h-11 rounded bg-royal-blue flex items-center justify-center text-light-on-secondary shrink-0">
            <Fingerprint className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-headline text-headline-md text-light-on-primary leading-tight">AttendX</h1>
            <p className="font-body text-body-sm text-primary-90">Biometric Attendance Management System</p>
          </div>
        </div>

        {forgotMode ? (
          <form onSubmit={handleReset} className="p-gutter-xl flex flex-col gap-gutter-md">
            <button
              type="button"
              onClick={() => {
                setForgotMode(false);
                setResetSent(false);
              }}
              className="inline-flex items-center gap-1.5 text-light-secondary font-label text-label-md hover:underline w-fit cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Sign In</span>
            </button>
            <div>
              <h2 className="font-headline text-title-lg text-light-on-surface">Reset Administrator Password</h2>
              <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                Enter your registered administrator email to receive a password reset link.
              </p>
            </div>
            {resetSent ? (
              <div className="p-3.5 rounded bg-light-success-container text-light-on-success-container flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                <p className="font-body text-body-sm">
                  A recovery link has been dispatched to <strong>{email}</strong>.
                </p>
              </div>
            ) : (
              <>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">Email</span>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@attendx.io"
                      className="w-full pl-9 pr-3 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md text-light-on-surface focus:border-light-secondary focus:outline-none focus:ring-1 focus:ring-light-secondary"
                    />
                  </div>
                </label>
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-gutter-md py-2.5 rounded bg-light-secondary text-light-on-secondary hover:bg-light-primary font-label text-label-lg transition-colors duration-150 shadow-sm cursor-pointer mt-2"
                >
                  <span>Send Reset Link</span>
                </button>
              </>
            )}
          </form>
        ) : (
          <form onSubmit={handleSubmit} className="p-gutter-xl flex flex-col gap-gutter-md">
            <div>
              <h2 className="font-headline text-title-lg text-light-on-surface">Administrator Sign In</h2>
              <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                Access centralized IN/OUT biometric terminals and workforce records
              </p>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Email</span>
              <div className="relative">
                <Mail
                  className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@attendx.io"
                  required
                  className="w-full pl-9 pr-3 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md text-light-on-surface focus:border-light-secondary focus:outline-none focus:ring-1 focus:ring-light-secondary"
                />
              </div>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Password</span>
              <div className="relative">
                <Lock
                  className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full pl-9 pr-10 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md text-light-on-surface focus:border-light-secondary focus:outline-none focus:ring-1 focus:ring-light-secondary"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label="Toggle password visibility"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </label>

            <div className="flex items-center justify-between gap-2">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="rounded border-light-outline-variant text-light-secondary focus:ring-light-secondary"
                />
                <span className="font-body text-body-sm text-light-on-surface">Remember Me</span>
              </label>
              <button
                type="button"
                onClick={() => setForgotMode(true)}
                className="font-label text-label-md text-light-secondary hover:underline cursor-pointer"
              >
                Forgot Password?
              </button>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-gutter-md py-2.5 rounded bg-light-secondary text-light-on-secondary hover:bg-light-primary font-label text-label-lg transition-colors duration-150 shadow-sm cursor-pointer mt-2"
            >
              <span>Sign In to AttendX</span>
            </button>

            <div className="pt-gutter-md border-t border-light-outline-variant flex items-center justify-between text-light-on-surface-variant">
              <span className="font-mono text-mono-sm tabular-nums">
                {devices
                  .slice(0, 2)
                  .map((d) => d.id)
                  .join(' & ')}{' '}
                · DEMO MODE
              </span>
              <span className="font-body text-label-sm">
                {connectedDevicesCount > 0 ? 'MockAdapter Active' : 'Offline'}
              </span>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
