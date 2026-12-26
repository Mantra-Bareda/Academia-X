import React, { useState } from 'react';
import {
  Lock,
  Mail,
  ArrowRight,
  ShieldCheck,
  GraduationCap,
  Sun,
  Moon,
  AlertCircle,
  Building2,
  BookOpen,
} from 'lucide-react';
import { useAuth, SEED_PERSONAS } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import type { UserRole } from '../../types';

interface LoginProps {
  onNavigate: (view: 'landing' | 'login' | 'activate' | 'forgot') => void;
  onSuccessRedirect?: (path: string) => void;
}

export function Login({ onNavigate, onSuccessRedirect }: LoginProps) {
  const { login } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [loginId, setLoginId] = useState('aryan.sharma@college.ac.in');
  const [password, setPassword] = useState('Pass123!');
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeRoleFill, setActiveRoleFill] = useState<UserRole | null>('STUDENT');

  const demoRoles = [
    {
      role: 'STUDENT' as UserRole,
      label: 'Student',
      persona: SEED_PERSONAS.find((p) => p.role === 'STUDENT') || {
        name: 'Aryan Sharma',
        id: '25ENG3CAI1025',
        email: 'aryan.sharma@college.ac.in',
      },
    },
    {
      role: 'FACULTY' as UserRole,
      label: 'Faculty',
      persona: SEED_PERSONAS.find((p) => p.role === 'FACULTY') || {
        name: 'Dr. Radhika Nair',
        id: 'FAC-CSE-042',
        email: 'radhika.nair@college.ac.in',
      },
    },
    {
      role: 'HOD' as UserRole,
      label: 'HOD',
      persona: SEED_PERSONAS.find((p) => p.role === 'HOD') || {
        name: 'Prof. K. S. Venkatesh',
        id: 'HOD-CSE-001',
        email: 'ks.venkatesh@college.ac.in',
      },
    },
    {
      role: 'ADMINISTRATOR' as UserRole,
      label: 'Admin',
      persona: SEED_PERSONAS.find((p) => p.role === 'ADMINISTRATOR') || {
        name: 'Dr. S. Ramanujan',
        id: 'ADM-INST-001',
        email: 'admin@college.ac.in',
      },
    },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginId || !password) {
      setErrorMessage('Please provide both Email/Enrollment ID and Password.');
      return;
    }

    setErrorMessage(null);
    setIsLoading(true);

    try {
      const result = await login(loginId, password);
      if (result.success && result.redirectUrl) {
        if (onSuccessRedirect) {
          onSuccessRedirect(result.redirectUrl);
        }
      } else {
        setErrorMessage(result.error || 'Authentication failed. Please verify credentials.');
      }
    } catch {
      setErrorMessage('Network connection error. Offline fallback activated.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRoleQuickFill = (role: UserRole) => {
    setActiveRoleFill(role);
    const persona = SEED_PERSONAS.find((p) => p.role === role);
    if (persona) {
      setLoginId(persona.email);
      setPassword('Pass123!');
      setErrorMessage(null);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--color-canvas)] text-[var(--color-text-primary)] font-sans flex flex-col justify-between p-4 sm:p-6 transition-colors duration-150">
      {/* Top Navbar */}
      <header className="max-w-6xl w-full mx-auto flex items-center justify-between py-2">
        <div className="flex items-center space-x-3">
          <div className="h-9 w-9 rounded-[8px] bg-[#3B82F6]/10 border border-[#3B82F6]/20 flex items-center justify-center text-[#3B82F6] shadow-sm">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-bold text-base tracking-tight text-[var(--color-text-primary)]">
                AcademiaX
              </span>
              <span className="text-[11px] px-2 py-0.5 rounded-[6px] bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-secondary)] font-medium">
                Academic Gateway
              </span>
            </div>
            <p className="text-xs text-[var(--color-text-secondary)]">
              Institutional Management &amp; Student Information System
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button
            type="button"
            onClick={() => onNavigate('landing')}
            className="px-3 py-2 rounded-[8px] bg-[var(--color-surface-secondary)] border border-[var(--color-border)] hover:bg-[var(--color-surface-hover)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] text-xs font-medium transition-colors duration-150"
          >
            ← Overview
          </button>
          <button
            id="theme-toggle-btn"
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-[8px] bg-[var(--color-surface-secondary)] border border-[var(--color-border)] hover:bg-[var(--color-surface-hover)] text-[var(--color-text-primary)] transition-all duration-150 shadow-sm"
            title="Toggle theme"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-[#F59E0B]" />
            ) : (
              <Moon className="h-4 w-4 text-[#64748B]" />
            )}
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-6xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center my-6">
        {/* Left Column: Functional Campus Introduction */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-3">
            <div className="flex items-center space-x-2 text-xs font-medium text-[var(--color-text-secondary)]">
              <Building2 className="h-4 w-4 text-[#3B82F6]" />
              <span>University Enterprise Gateway</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--color-text-primary)] leading-tight">
              Department of Computer Science &amp; Engineering
            </h1>

            <p className="text-xs sm:text-sm text-[var(--color-text-secondary)] leading-relaxed">
              Centralized institutional authentication for verified academic records, continuous internal evaluations, laboratory journals, and departmental governance.
            </p>
          </div>

          {/* Functional Campus Modules */}
          <div className="space-y-3 pt-1">
            <div className="p-4 rounded-[12px] bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-1">
              <div className="flex items-center space-x-2">
                <GraduationCap className="h-4 w-4 text-[#3B82F6]" />
                <h3 className="text-xs font-semibold text-[var(--color-text-primary)]">
                  Academic Records &amp; Attendance
                </h3>
              </div>
              <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                Biometric session logging, course progress tracking, and mandatory regulatory attendance verification.
              </p>
            </div>

            <div className="p-4 rounded-[12px] bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-1">
              <div className="flex items-center space-x-2">
                <BookOpen className="h-4 w-4 text-[#10B981]" />
                <h3 className="text-xs font-semibold text-[var(--color-text-primary)]">
                  Continuous Internal Evaluation
                </h3>
              </div>
              <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                Internal assessment mark ledgers, rubric-based laboratory grading, and verified semester hall tickets.
              </p>
            </div>

            <div className="p-4 rounded-[12px] bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-1">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="h-4 w-4 text-[#F59E0B]" />
                <h3 className="text-xs font-semibold text-[var(--color-text-primary)]">
                  Institutional Governance &amp; Services
                </h3>
              </div>
              <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                Curriculum change approvals, student campus housing, dining rebates, and emergency relief services.
              </p>
            </div>
          </div>

          {/* System Status Strip */}
          <div className="flex items-center space-x-2 text-xs text-[var(--color-text-muted)] pt-1">
            <span className="w-2 h-2 rounded-full bg-[#10B981] inline-block shrink-0" />
            <span>Institutional services operational • Unified single sign-on</span>
          </div>
        </div>

        {/* Right Column: Dominant Focal Point — Tactile Soft-Clay Authentication Card */}
        <div className="lg:col-span-7 bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-[12px] p-6 sm:p-8 shadow-[var(--shadow-clay)] space-y-5">
          <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-4">
            <div>
              <h2 className="text-lg font-bold text-[var(--color-text-primary)] tracking-tight">
                Sign In
              </h2>
              <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">
                Enter your institutional email address or Enrollment ID
              </p>
            </div>
            <span className="text-[11px] px-2.5 py-1 rounded-[6px] bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-secondary)] font-medium">
              Secure Session
            </span>
          </div>

          {/* Error Message Box */}
          {errorMessage && (
            <div className="p-3 rounded-[6px] bg-[#F43F5E]/10 border border-[#F43F5E]/30 text-[#F43F5E] text-xs flex items-start space-x-2.5">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <div className="leading-relaxed">{errorMessage}</div>
            </div>
          )}

          {/* Role Switch Selector for Demo Evaluation */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[var(--color-text-secondary)]">
                Evaluation demo personas
              </span>
              <span className="text-[11px] font-mono text-[var(--color-text-muted)]">
                Default: Pass123!
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {demoRoles.map(({ role, persona, label }) => {
                const isSelected = activeRoleFill === role;
                return (
                  <button
                    key={role}
                    type="button"
                    onClick={() => handleRoleQuickFill(role)}
                    className={`p-2.5 rounded-[6px] border text-left transition-all duration-150 ${
                      isSelected
                        ? 'bg-[var(--color-surface-secondary)] border-[#3B82F6] shadow-sm'
                        : 'bg-[var(--color-surface-secondary)]/40 border-[var(--color-border)] hover:bg-[var(--color-surface-secondary)] hover:border-[var(--color-border)]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span
                        className={`text-[10px] font-medium px-1.5 py-0.5 rounded-[4px] ${
                          isSelected
                            ? 'bg-[#3B82F6]/15 text-[#3B82F6]'
                            : 'bg-[var(--color-canvas)] text-[var(--color-text-secondary)]'
                        }`}
                      >
                        {label}
                      </span>
                    </div>
                    <p className="text-xs font-semibold truncate text-[var(--color-text-primary)]">
                      {persona.name}
                    </p>
                    <p className="text-[11px] font-mono text-[var(--color-text-muted)] truncate">
                      {persona.id}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4 pt-1">
            <div className="space-y-1.5">
              <label
                htmlFor="login-id-input"
                className="text-xs font-medium text-[var(--color-text-secondary)] block"
              >
                Institutional Email or Enrollment ID
              </label>
              <div className="relative">
                <input
                  id="login-id-input"
                  type="text"
                  value={loginId}
                  onChange={(e) => setLoginId(e.target.value)}
                  placeholder="e.g. aryan.sharma@college.ac.in or 25ENG3CAI1025"
                  required
                  className="w-full px-3.5 py-2.5 pr-10 rounded-[6px] bg-[var(--color-canvas)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] focus:outline-none focus:border-[#3B82F6] focus:ring-1 focus:ring-[#3B82F6] transition-all duration-150"
                />
                <Mail className="h-4 w-4 text-[var(--color-text-muted)] absolute right-3.5 top-3" />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="password-input"
                  className="text-xs font-medium text-[var(--color-text-secondary)]"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => onNavigate('forgot')}
                  className="text-xs text-[#3B82F6] hover:underline focus:outline-none font-medium transition-colors"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <input
                  id="password-input"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                  className="w-full px-3.5 py-2.5 pr-10 rounded-[6px] bg-[var(--color-canvas)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] focus:outline-none focus:border-[#3B82F6] focus:ring-1 focus:ring-[#3B82F6] transition-all duration-150"
                />
                <Lock className="h-4 w-4 text-[var(--color-text-muted)] absolute right-3.5 top-3" />
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-0.5">
              <label className="flex items-center space-x-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded-[4px] border-[var(--color-border)] text-[#3B82F6] accent-[#3B82F6] focus:ring-0"
                />
                <span className="text-[var(--color-text-secondary)]">Remember session for 30 days</span>
              </label>
            </div>

            {/* Single Primary CTA Button */}
            <div className="pt-2">
              <button
                id="sign-in-submit-btn"
                type="submit"
                disabled={isLoading}
                className="w-full py-2.5 px-4 rounded-[8px] bg-[#3B82F6] hover:bg-[#2563EB] active:bg-[#1D4ED8] text-white font-medium text-xs tracking-wide transition-all duration-150 shadow-sm flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <span>Signing In...</span>
                ) : (
                  <>
                    <span>Sign In to Dashboard</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Secondary Links Footer */}
          <div className="border-t border-[var(--color-border)] pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[var(--color-text-secondary)]">
            <span>New student or faculty member?</span>
            <button
              type="button"
              onClick={() => onNavigate('activate')}
              className="text-[#3B82F6] hover:underline font-medium text-left sm:text-right transition-colors"
            >
              Activate institutional credentials →
            </button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-6xl w-full mx-auto border-t border-[var(--color-border)] pt-4 flex flex-col sm:flex-row items-center justify-between text-xs text-[var(--color-text-muted)] gap-2">
        <div>
          <span>AcademiaX Unified Portal • Department of Computer Science &amp; Engineering</span>
        </div>
        <div className="flex items-center space-x-4">
          <span>Academic Regulations 2026</span>
          <span>•</span>
          <span>Single Sign-On Gateway</span>
        </div>
      </footer>
    </div>
  );
}
