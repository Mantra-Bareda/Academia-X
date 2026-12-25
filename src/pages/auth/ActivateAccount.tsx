import React, { useState } from 'react';
import { Cpu, ShieldCheck, KeyRound, Lock, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

interface ActivateAccountProps {
  onNavigate: (view: 'login' | 'activate' | 'forgot') => void;
}

export function ActivateAccount({ onNavigate }: ActivateAccountProps) {
  const { activateAccount } = useAuth();
  const { theme } = useTheme();

  const [enrollmentId, setEnrollmentId] = useState('25ENG3CAI1025');
  const [activationCode, setActivationCode] = useState('ACT-CSE-2026');
  const [newPassword, setNewPassword] = useState('Pass123!');
  const [confirmPassword, setConfirmPassword] = useState('Pass123!');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState('');

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!enrollmentId || !activationCode || !newPassword) {
      setStatus('error');
      setStatusMessage('All fields are required.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setStatus('error');
      setStatusMessage('Passwords do not match. Please verify.');
      return;
    }

    if (newPassword.length < 6) {
      setStatus('error');
      setStatusMessage('Password must be at least 6 characters.');
      return;
    }

    setStatus('loading');
    try {
      const result = await activateAccount(enrollmentId, activationCode, newPassword);
      if (result.success) {
        setStatus('success');
        setStatusMessage(result.message || 'Account activated successfully! You may now sign in.');
      } else {
        setStatus('error');
        setStatusMessage(result.message || 'Activation failed. Please verify enrollment ID and code.');
      }
    } catch {
      setStatus('error');
      setStatusMessage('Error contacting activation service.');
    }
  };

  return (
    <div className="min-h-screen bg-[var(--color-canvas)] text-[var(--color-text-primary)] font-sans flex flex-col justify-center items-center p-4 sm:p-6 transition-colors duration-200">
      <div className="max-w-md w-full bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="flex items-center space-x-3 border-b border-[var(--color-border)] pb-4">
          <div className="h-10 w-10 rounded-xl bg-[#10B981]/15 border border-[#10B981]/40 flex items-center justify-center text-[#10B981]">
            <KeyRound className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-[var(--color-text-primary)]">
              Activate Account
            </h1>
            <p className="text-xs text-[var(--color-text-secondary)] font-mono">
              Student &amp; Faculty Onboarding
            </p>
          </div>
        </div>

        {status === 'success' ? (
          <div className="p-4 rounded-xl bg-[#10B981]/15 border border-[#10B981]/30 text-xs font-mono space-y-4">
            <div className="flex items-center space-x-2 text-[#10B981] font-bold">
              <CheckCircle2 className="h-4 w-4" />
              <span>Activation Complete!</span>
            </div>
            <p className="text-[var(--color-text-primary)]">{statusMessage}</p>
            <button
              onClick={() => onNavigate('login')}
              className="w-full py-2.5 px-4 rounded-xl bg-[#10B981] hover:bg-[#10B981]/90 text-black font-mono font-bold text-xs transition-colors"
            >
              Proceed to Sign In →
            </button>
          </div>
        ) : (
          <form onSubmit={handleActivate} className="space-y-4 text-xs font-mono">
            {status === 'error' && (
              <div className="p-3 rounded-lg bg-[#EF4444]/15 border border-[#EF4444]/30 text-[#EF4444] flex items-center space-x-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{statusMessage}</span>
              </div>
            )}

            <div className="space-y-1">
              <label className="text-[var(--color-text-secondary)]">Enrollment ID or Faculty ID</label>
              <input
                type="text"
                value={enrollmentId}
                onChange={(e) => setEnrollmentId(e.target.value)}
                placeholder="25ENG3CAI1025"
                required
                className="w-full px-3 py-2 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:outline-none focus:border-[#10B981]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[var(--color-text-secondary)]">Department Activation Key</label>
              <input
                type="text"
                value={activationCode}
                onChange={(e) => setActivationCode(e.target.value)}
                placeholder="ACT-CSE-2026"
                required
                className="w-full px-3 py-2 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:outline-none focus:border-[#10B981]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[var(--color-text-secondary)]">New Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••••••"
                required
                className="w-full px-3 py-2 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:outline-none focus:border-[#10B981]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[var(--color-text-secondary)]">Confirm New Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••••••"
                required
                className="w-full px-3 py-2 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:outline-none focus:border-[#10B981]"
              />
            </div>

            <button
              type="submit"
              disabled={status === 'loading'}
              className="w-full py-2.5 px-4 rounded-xl bg-[#10B981] hover:bg-[#10B981]/90 text-black font-mono font-bold text-xs transition-colors shadow-md disabled:opacity-50"
            >
              {status === 'loading' ? 'Activating Account...' : 'Complete Account Activation'}
            </button>
          </form>
        )}

        <div className="border-t border-[var(--color-border)] pt-4 flex justify-between items-center text-xs font-mono">
          <button
            onClick={() => onNavigate('login')}
            className="text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] flex items-center space-x-1"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Sign In</span>
          </button>
          <span className="text-[var(--color-text-muted)]">College IT Services</span>
        </div>
      </div>
    </div>
  );
}
