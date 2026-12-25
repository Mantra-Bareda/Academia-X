import React, { useState } from 'react';
import { Mail, KeyRound, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

interface ForgotPasswordProps {
  onNavigate: (view: 'login' | 'activate' | 'forgot') => void;
}

export function ForgotPassword({ onNavigate }: ForgotPasswordProps) {
  const { theme } = useTheme();
  const [email, setEmail] = useState('aryan.sharma@college.ac.in');
  const [step, setStep] = useState<'request' | 'verify' | 'completed'>('request');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setErrorMessage('Please enter your institutional email or enrollment ID.');
      return;
    }
    setErrorMessage('');
    setStep('verify');
    setOtp('482910'); // Pre-fill realistic OTP for testing ease
    setStatusMessage(`Verification OTP dispatched to registered college email: ${email}`);
  };

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp || !newPassword) {
      setErrorMessage('Please provide both the 6-digit OTP and new password.');
      return;
    }
    if (newPassword.length < 6) {
      setErrorMessage('New password must be at least 6 characters long.');
      return;
    }
    setErrorMessage('');
    setStep('completed');
    setStatusMessage('Password reset successfully. You can now log in with your updated credentials.');
  };

  return (
    <div className="min-h-screen bg-[var(--color-canvas)] text-[var(--color-text-primary)] font-sans flex flex-col justify-center items-center p-4 sm:p-6 transition-colors duration-200">
      <div className="max-w-md w-full bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="flex items-center space-x-3 border-b border-[var(--color-border)] pb-4">
          <div className="h-10 w-10 rounded-xl bg-[#3B82F6]/15 border border-[#3B82F6]/40 flex items-center justify-center text-[#3B82F6]">
            <KeyRound className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-[var(--color-text-primary)]">
              Password Recovery
            </h1>
            <p className="text-xs text-[var(--color-text-secondary)] font-mono">
              Institutional Credential Reset
            </p>
          </div>
        </div>

        {errorMessage && (
          <div className="p-3 rounded-lg bg-[#EF4444]/15 border border-[#EF4444]/30 text-[#EF4444] text-xs font-mono flex items-center space-x-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {statusMessage && (
          <div className="p-3 rounded-lg bg-[#10B981]/15 border border-[#10B981]/30 text-[#10B981] text-xs font-mono flex items-center space-x-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}

        {step === 'request' && (
          <form onSubmit={handleSendOtp} className="space-y-4 text-xs font-mono">
            <p className="text-[var(--color-text-secondary)] font-sans text-xs">
              Enter your college email address or student enrollment ID. A 6-digit recovery code will be dispatched.
            </p>

            <div className="space-y-1">
              <label className="text-[var(--color-text-secondary)]">Registered Email or ID</label>
              <div className="relative">
                <input
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="aryan.sharma@college.ac.in"
                  required
                  className="w-full px-3 py-2 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:outline-none focus:border-[#3B82F6]"
                />
                <Mail className="h-4 w-4 text-[var(--color-text-muted)] absolute right-3 top-2.5" />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl bg-[#3B82F6] hover:bg-[#3B82F6]/90 text-black font-mono font-bold text-xs transition-colors shadow-md"
            >
              Send Verification OTP →
            </button>
          </form>
        )}

        {step === 'verify' && (
          <form onSubmit={handleResetPassword} className="space-y-4 text-xs font-mono">
            <div className="space-y-1">
              <label className="text-[var(--color-text-secondary)]">6-Digit OTP</label>
              <input
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="482910"
                maxLength={6}
                required
                className="w-full px-3 py-2 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:outline-none focus:border-[#3B82F6] tracking-widest text-center text-sm font-bold"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[var(--color-text-secondary)]">New Secure Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••••••"
                required
                className="w-full px-3 py-2 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:outline-none focus:border-[#3B82F6]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl bg-[#10B981] hover:bg-[#10B981]/90 text-black font-mono font-bold text-xs transition-colors shadow-md"
            >
              Reset Password &amp; Update Account
            </button>
          </form>
        )}

        {step === 'completed' && (
          <div className="space-y-4">
            <button
              onClick={() => onNavigate('login')}
              className="w-full py-2.5 px-4 rounded-xl bg-[#10B981] hover:bg-[#10B981]/90 text-black font-mono font-bold text-xs transition-colors shadow-md"
            >
              Return to Sign In Now →
            </button>
          </div>
        )}

        <div className="border-t border-[var(--color-border)] pt-4 flex justify-between items-center text-xs font-mono">
          <button
            onClick={() => onNavigate('login')}
            className="text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] flex items-center space-x-1"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Sign In</span>
          </button>
          <span className="text-[var(--color-text-muted)]">College Security Ops</span>
        </div>
      </div>
    </div>
  );
}
