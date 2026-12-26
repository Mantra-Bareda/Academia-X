import React, { useState } from 'react';
import {
  GraduationCap,
  Sun,
  Moon,
  ArrowRight,
  Lock,
  Check,
  AlertTriangle,
  Database,
  ShieldCheck,
  BookOpen,
  Receipt,
  Terminal,
  Briefcase,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

interface LandingPageProps {
  onLoginClick: () => void;
}

type PreviewRole = 'STUDENT' | 'FACULTY' | 'HOD' | 'ADMIN';
type FeatureGroup = 'STUDENT' | 'FACULTY' | 'GOVERNANCE';

export function LandingPage({ onLoginClick }: LandingPageProps) {
  const { theme, toggleTheme } = useTheme();
  const [previewRole, setPreviewRole] = useState<PreviewRole>('STUDENT');
  const [attendedSim, setAttendedSim] = useState<number>(21);
  const [featureGroup, setFeatureGroup] = useState<FeatureGroup>('STUDENT');

  const conductedTotal = 29;
  const simPct = Number(((attendedSim / conductedTotal) * 100).toFixed(1));
  const isBelowThreshold = simPct < 75.0;

  return (
    <div className="min-h-screen bg-[var(--color-canvas)] text-[var(--color-text-primary)] flex flex-col">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-[var(--color-border)] bg-[var(--color-canvas)]/95 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-[8px] bg-[#3B82F6] text-white flex items-center justify-center shrink-0">
              <GraduationCap className="h-4 w-4" />
            </div>
            <div>
              <span className="font-bold text-base tracking-tight text-[var(--color-text-primary)]">
                AcademiaX
              </span>
              <span className="hidden sm:inline text-xs text-[var(--color-text-muted)] ml-2">
                Institutional ERP &amp; AI Learning System
              </span>
            </div>
          </div>

          <nav className="hidden md:flex items-center space-x-6 text-sm text-[var(--color-text-secondary)]">
            <a href="#workflow" className="hover:text-[var(--color-text-primary)] transition-colors duration-150">
              Workflow
            </a>
            <a href="#capabilities" className="hover:text-[var(--color-text-primary)] transition-colors duration-150">
              Capabilities
            </a>
            <a href="#architecture" className="hover:text-[var(--color-text-primary)] transition-colors duration-150">
              Architecture
            </a>
            <a href="#access" className="hover:text-[var(--color-text-primary)] transition-colors duration-150">
              Access Model
            </a>
          </nav>

          <div className="flex items-center space-x-3">
            <button
              id="landing-theme-toggle"
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-[8px] bg-[var(--color-surface-primary)] border border-[var(--color-border)] hover:bg-[var(--color-surface-hover)] text-[var(--color-text-primary)] transition-colors duration-150"
              title="Toggle color theme"
              aria-label="Toggle color theme"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-[#F59E0B]" />
              ) : (
                <Moon className="h-4 w-4 text-[#64748B]" />
              )}
            </button>

            <button
              id="nav-login-btn"
              type="button"
              onClick={onLoginClick}
              className="px-4 py-2 rounded-[8px] bg-[#3B82F6] hover:bg-[#2563EB] text-white text-xs sm:text-sm font-medium transition-colors duration-150 flex items-center space-x-1.5"
            >
              <span>Sign In</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Section 1: Asymmetric Hero (Copy Left, Interactive System Preview Right) */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left Column: 3-Second Clarity */}
            <div className="lg:col-span-6 space-y-6 pt-2">
              <h1 className="text-3xl sm:text-4xl lg:text-[40px] font-bold tracking-tight text-[var(--color-text-primary)] leading-[1.16]">
                Academic operations, attendance compliance, and syllabus-locked AI study tools in one campus system.
              </h1>

              <p className="text-base text-[var(--color-text-secondary)] leading-relaxed max-w-xl">
                Built for Indian engineering institutions and technical reviewers. AcademiaX connects daily lecture registers, Continuous Internal Evaluation (CIE), dynamic fee ledgers, and multi-provider AI tutoring on a single SQLite-backed TypeScript stack.
              </p>

              {/* Single Primary CTA + Quiet Secondary Link */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  id="hero-login-cta"
                  type="button"
                  onClick={onLoginClick}
                  className="px-6 py-3 rounded-[8px] bg-[#3B82F6] hover:bg-[#2563EB] text-white text-sm font-semibold transition-colors duration-150 flex items-center space-x-2"
                >
                  <span>Sign in to Portal</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <a
                  href="#architecture"
                  className="text-sm font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors duration-150 px-2 py-2"
                >
                  Inspect system architecture →
                </a>
              </div>

              <div className="pt-4 border-t border-[var(--color-border)] grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <div className="font-mono font-semibold text-[var(--color-text-primary)]">4 Core Roles</div>
                  <div className="text-[var(--color-text-secondary)] mt-0.5">Student, Faculty, HOD, Admin</div>
                </div>
                <div>
                  <div className="font-mono font-semibold text-[var(--color-text-primary)]">OpenAI + Groq</div>
                  <div className="text-[var(--color-text-secondary)] mt-0.5">Dynamic /models fallback</div>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <div className="font-mono font-semibold text-[var(--color-text-primary)]">12 E2E Suites</div>
                  <div className="text-[var(--color-text-secondary)] mt-0.5">Playwright &amp; API verified</div>
                </div>
              </div>
            </div>

            {/* Right Column: Signature Interactive Role & Telemetry Previewer */}
            <div className="lg:col-span-6 bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-[8px] p-4 sm:p-6 shadow-[var(--shadow-clay)] space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[var(--color-border)]">
                <div>
                  <div className="text-sm font-semibold text-[var(--color-text-primary)]">
                    Interactive System Walkthrough
                  </div>
                  <div className="text-xs text-[var(--color-text-secondary)]">
                    Switch persona views to inspect live implemented workflows
                  </div>
                </div>
                <span className="font-mono text-[11px] text-[#10B981] self-start sm:self-center">
                  RBAC Verified
                </span>
              </div>

              {/* Role Switcher Tabs */}
              <div className="grid grid-cols-4 gap-2">
                {(['STUDENT', 'FACULTY', 'HOD', 'ADMIN'] as PreviewRole[]).map((role) => {
                  const active = previewRole === role;
                  return (
                    <button
                      key={role}
                      type="button"
                      onClick={() => setPreviewRole(role)}
                      className={`px-2 py-2 rounded-[6px] text-xs font-medium border transition-colors duration-150 ${
                        active
                          ? 'bg-[#3B82F6] text-white border-[#3B82F6]'
                          : 'bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] border-[var(--color-border)] hover:text-[var(--color-text-primary)]'
                      }`}
                    >
                      {role === 'ADMIN' ? 'Admin' : role.charAt(0) + role.slice(1).toLowerCase()}
                    </button>
                  );
                })}
              </div>

              {/* Dynamic Role Preview Body */}
              {previewRole === 'STUDENT' && (
                <div className="space-y-4 pt-1">
                  <div className="p-4 rounded-[6px] bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[var(--color-text-secondary)]">
                        CS501 • Deep Learning (AICTE 75% Floor)
                      </span>
                      <span
                        className={`font-mono text-xs font-semibold px-2 py-0.5 rounded-[4px] ${
                          isBelowThreshold
                            ? 'bg-[#F43F5E]/15 text-[#F43F5E]'
                            : 'bg-[#10B981]/15 text-[#10B981]'
                        }`}
                      >
                        {simPct}% ({attendedSim}/{conductedTotal})
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-mono text-[var(--color-text-muted)]">
                        <span>Simulate attended lectures</span>
                        <span>{attendedSim} of {conductedTotal} classes</span>
                      </div>
                      <input
                        aria-label="Simulate attended lectures"
                        type="range"
                        min={18}
                        max={26}
                        value={attendedSim}
                        onChange={(e) => setAttendedSim(Number(e.target.value))}
                        className="w-full accent-[#3B82F6] cursor-pointer"
                      />
                    </div>

                    <div
                      className={`p-3 rounded-[6px] border text-xs flex items-start space-x-2.5 ${
                        isBelowThreshold
                          ? 'bg-[#F59E0B]/10 border-[#F59E0B]/30 text-[var(--color-text-primary)]'
                          : 'bg-[#10B981]/10 border-[#10B981]/30 text-[var(--color-text-primary)]'
                      }`}
                    >
                      {isBelowThreshold ? (
                        <AlertTriangle className="h-4 w-4 text-[#F59E0B] shrink-0 mt-0.5" />
                      ) : (
                        <Check className="h-4 w-4 text-[#10B981] shrink-0 mt-0.5" />
                      )}
                      <div>
                        <div className="font-semibold">
                          {isBelowThreshold
                            ? 'Shortage Trigger Active: AI Recovery Study Pack Ready'
                            : 'Statutory Eligibility Cleared (+Above 75% Floor)'}
                        </div>
                        <div className="text-[var(--color-text-secondary)] mt-0.5">
                          {isBelowThreshold
                            ? 'Synthesizes unit notes & 10 hard MCQs for missed lectures; flags HOD Retention Radar.'
                            : 'Examination hall ticket unlocked; cached unit notes & KaTeX doubt tutor available.'}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-[6px] bg-[var(--color-surface-secondary)] border border-[var(--color-border)]">
                      <div className="text-[var(--color-text-muted)]">Fee Ledger Breakdown</div>
                      <div className="font-mono font-semibold text-[var(--color-text-primary)] mt-1">
                        Hostel + Transport / Day Scholar
                      </div>
                    </div>
                    <div className="p-3 rounded-[6px] bg-[var(--color-surface-secondary)] border border-[var(--color-border)]">
                      <div className="text-[var(--color-text-muted)]">AI Study Guardrails</div>
                      <div className="font-mono font-semibold text-[var(--color-text-primary)] mt-1">
                        1 Note/Unit • 3 Doubts/min
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {previewRole === 'FACULTY' && (
                <div className="space-y-3 pt-1 text-xs">
                  <div className="p-4 rounded-[6px] bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-2">
                    <div className="flex items-center justify-between font-semibold text-[var(--color-text-primary)]">
                      <span>Fast Attendance &amp; Atomic Edit Mode</span>
                      <span className="font-mono text-[#10B981]">No Duplicate 409</span>
                    </div>
                    <p className="text-[var(--color-text-secondary)]">
                      Records batch attendance for assigned courses (`POST /api/faculty/attendance/batch`) and automatically switches to in-place editing if a session date already exists.
                    </p>
                  </div>
                  <div className="p-4 rounded-[6px] bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-2">
                    <div className="flex items-center justify-between font-semibold text-[var(--color-text-primary)]">
                      <span>Subject-Aware MCQ &amp; Written Test Grading</span>
                      <span className="font-mono text-[#3B82F6]">AI + Rubric</span>
                    </div>
                    <p className="text-[var(--color-text-secondary)]">
                      Compares student written answers against faculty model keys—strict on spelling for language courses, focused on logic and content for programming subjects.
                    </p>
                  </div>
                  <div className="p-3 rounded-[6px] bg-[var(--color-surface-secondary)] border border-[var(--color-border)] flex items-center justify-between">
                    <span className="text-[var(--color-text-secondary)]">Unit Notes Governance</span>
                    <span className="font-mono font-semibold text-[var(--color-text-primary)]">
                      Draft → Publish (Max 3/day/unit)
                    </span>
                  </div>
                </div>
              )}

              {previewRole === 'HOD' && (
                <div className="space-y-3 pt-1 text-xs">
                  <div className="p-4 rounded-[6px] bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-2">
                    <div className="flex items-center justify-between font-semibold text-[var(--color-text-primary)]">
                      <span>Predictive Retention Radar &amp; Roster Drilldown</span>
                      <span className="font-mono text-[#F59E0B]">4-Factor Risk</span>
                    </div>
                    <p className="text-[var(--color-text-secondary)]">
                      Scores dropout risk from attendance trajectory, CIE internal marks, fee arrears, and engagement—paired with attempted vs. unattempted test student lists.
                    </p>
                  </div>
                  <div className="p-4 rounded-[6px] bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-2">
                    <div className="flex items-center justify-between font-semibold text-[var(--color-text-primary)]">
                      <span>NBA / NAAC OBE Attainment &amp; Staff Delegation</span>
                      <span className="font-mono text-[#10B981]">CO1–CO6 / PO1–PO12</span>
                    </div>
                    <p className="text-[var(--color-text-secondary)]">
                      Computes direct CO-PO attainment from CIE/SEE sub-questions and delegates TPO or Finance permissions to non-teaching staff without full admin access.
                    </p>
                  </div>
                </div>
              )}

              {previewRole === 'ADMIN' && (
                <div className="space-y-3 pt-1 text-xs">
                  <div className="p-4 rounded-[6px] bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-2">
                    <div className="flex items-center justify-between font-semibold text-[var(--color-text-primary)]">
                      <span>Shamir (3-of-5) Exam Paper Vault</span>
                      <span className="font-mono text-[#3B82F6]">AES-256 Quorum</span>
                    </div>
                    <p className="text-[var(--color-text-secondary)]">
                      Splits question paper decryption keys into 5 shares across Dean, HOD, Exam Controller, Expert, and Registrar—requiring 3 shares to unlock papers.
                    </p>
                  </div>
                  <div className="p-4 rounded-[6px] bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-2">
                    <div className="flex items-center justify-between font-semibold text-[var(--color-text-primary)]">
                      <span>Closed-Loop QR Welfare &amp; TPO Drive Operations</span>
                      <span className="font-mono text-[#10B981]">Audit Logged</span>
                    </div>
                    <p className="text-[var(--color-text-secondary)]">
                      Disburses scannable campus dining/bookstore relief vouchers (no cash withdrawal) and manages placement eligibility, fee reconciliation, and Tally/SAP exports.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Section 2: 4-Stage Closed-Loop Workflow */}
        <section id="workflow" className="border-t border-[var(--color-border)] bg-[var(--color-surface-primary)]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 lg:py-16 space-y-8">
            <div className="max-w-2xl space-y-2">
              <h2 className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)]">
                Closed-loop academic telemetry instead of disconnected records
              </h2>
              <p className="text-sm text-[var(--color-text-secondary)]">
                Every operational event in AcademiaX feeds directly into student remediation and departmental oversight.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-6 rounded-[8px] bg-[var(--color-canvas)] border border-[var(--color-border)] space-y-2">
                <div className="font-mono text-xs font-semibold text-[#3B82F6]">01 / CAPTURE</div>
                <h3 className="text-sm font-semibold text-[var(--color-text-primary)]">
                  Attendance &amp; CIE Register
                </h3>
                <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                  Faculty record batch attendance with in-place editing and enter Unit Test / assignment marks per enrolled student.
                </p>
              </div>

              <div className="p-6 rounded-[8px] bg-[var(--color-canvas)] border border-[var(--color-border)] space-y-2">
                <div className="font-mono text-xs font-semibold text-[#F59E0B]">02 / DETECT</div>
                <h3 className="text-sm font-semibold text-[var(--color-text-primary)]">
                  75% Floor &amp; Risk Scoring
                </h3>
                <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                  Telemetry computes exact classes needed for AICTE 75% clearance and updates composite retention risk profiles.
                </p>
              </div>

              <div className="p-6 rounded-[8px] bg-[var(--color-canvas)] border border-[var(--color-border)] space-y-2">
                <div className="font-mono text-xs font-semibold text-[#10B981]">03 / REMEDIATE</div>
                <h3 className="text-sm font-semibold text-[var(--color-text-primary)]">
                  Syllabus-Locked AI Study Hub
                </h3>
                <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                  Students trigger cached unit notes, 10-question hard practice quizzes, and rate-limited KaTeX doubt explanations.
                </p>
              </div>

              <div className="p-6 rounded-[8px] bg-[var(--color-canvas)] border border-[var(--color-border)] space-y-2">
                <div className="font-mono text-xs font-semibold text-[var(--color-text-primary)]">04 / GOVERN</div>
                <h3 className="text-sm font-semibold text-[var(--color-text-primary)]">
                  OBE Audit &amp; Welfare Action
                </h3>
                <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                  HODs and Admins track test participation rosters, CO-PO attainment matrices, and disburse emergency relief vouchers.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Implemented Capabilities (Tabbed by Audience for Low Cognitive Load) */}
        <section id="capabilities" className="max-w-6xl mx-auto px-4 sm:px-6 py-12 lg:py-16 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <h2 className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)]">
                Implemented modules across campus roles
              </h2>
              <p className="text-sm text-[var(--color-text-secondary)]">
                Every workflow below is wired end-to-end between the React UI, Express REST APIs, and SQLite persistence.
              </p>
            </div>

            <div className="inline-flex p-1 rounded-[8px] bg-[var(--color-surface-primary)] border border-[var(--color-border)] self-start">
              {(
                [
                  { id: 'STUDENT', label: 'Student Portal' },
                  { id: 'FACULTY', label: 'Faculty Workbench' },
                  { id: 'GOVERNANCE', label: 'HOD, TPO & Admin' },
                ] as { id: FeatureGroup; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFeatureGroup(tab.id)}
                  className={`px-3 py-1.5 rounded-[6px] text-xs font-medium transition-colors duration-150 ${
                    featureGroup === tab.id
                      ? 'bg-[#3B82F6] text-white'
                      : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {featureGroup === 'STUDENT' && (
            <div className="border border-[var(--color-border)] rounded-[8px] bg-[var(--color-surface-primary)] divide-y divide-[var(--color-border)]">
              <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-4 flex items-center space-x-2 text-sm font-semibold text-[var(--color-text-primary)]">
                  <BookOpen className="h-4 w-4 text-[#3B82F6] shrink-0" />
                  <span>AI Study Hub &amp; Doubt Guardrails</span>
                </div>
                <div className="md:col-span-8 text-xs sm:text-sm text-[var(--color-text-secondary)]">
                  Generate structured unit notes once per unit (persisted in SQLite for editing), run 1 daily 10-question hard MCQ practice set with explanations, and ask subject-locked doubts capped at 3 requests/minute with KaTeX math rendering.
                </div>
              </div>
              <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-4 flex items-center space-x-2 text-sm font-semibold text-[var(--color-text-primary)]">
                  <Receipt className="h-4 w-4 text-[#10B981] shrink-0" />
                  <span>Dynamic Multi-Head Fee Ledger</span>
                </div>
                <div className="md:col-span-8 text-xs sm:text-sm text-[var(--color-text-secondary)]">
                  Computes tuition and lab fees automatically alongside conditional transport route and hostel/mess charges—day scholars see zero housing or bus levies—with PDFKit receipt downloads.
                </div>
              </div>
              <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-4 flex items-center space-x-2 text-sm font-semibold text-[var(--color-text-primary)]">
                  <Briefcase className="h-4 w-4 text-[#F59E0B] shrink-0" />
                  <span>Placement Portal &amp; Resume Audit</span>
                </div>
                <div className="md:col-span-8 text-xs sm:text-sm text-[var(--color-text-secondary)]">
                  Apply to eligible placement drives filtered by CGPA and backlogs, audit uploaded resumes once per day across visual design and technical content, and access NEP 2020 ABC credit pathways and QR campus relief vouchers.
                </div>
              </div>
            </div>
          )}

          {featureGroup === 'FACULTY' && (
            <div className="border border-[var(--color-border)] rounded-[8px] bg-[var(--color-surface-primary)] divide-y divide-[var(--color-border)]">
              <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-4 flex items-center space-x-2 text-sm font-semibold text-[var(--color-text-primary)]">
                  <ShieldCheck className="h-4 w-4 text-[#10B981] shrink-0" />
                  <span>In-Place Attendance &amp; CIE Register</span>
                </div>
                <div className="md:col-span-8 text-xs sm:text-sm text-[var(--color-text-secondary)]">
                  Enforces course-ownership guards, prevents duplicate date collisions, and switches saved sessions into clean Edit mode while computing real-time student shortage alerts.
                </div>
              </div>
              <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-4 flex items-center space-x-2 text-sm font-semibold text-[var(--color-text-primary)]">
                  <BookOpen className="h-4 w-4 text-[#3B82F6] shrink-0" />
                  <span>Draft/Publish Notes &amp; Question Banks</span>
                </div>
                <div className="md:col-span-8 text-xs sm:text-sm text-[var(--color-text-secondary)]">
                  Generate unit notes up to 3 times per day per unit, refine drafts privately before publishing one authoritative version to students, and build Bloom&apos;s Taxonomy balanced exam papers with answer keys.
                </div>
              </div>
              <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-4 flex items-center space-x-2 text-sm font-semibold text-[var(--color-text-primary)]">
                  <Terminal className="h-4 w-4 text-[#F59E0B] shrink-0" />
                  <span>MCQ + Subject-Aware Written Grading</span>
                </div>
                <div className="md:col-span-8 text-xs sm:text-sm text-[var(--color-text-secondary)]">
                  Create mixed MCQ and written Q&amp;A tests with model answers. AI grading applies strict spelling checks for language subjects and prioritizes algorithmic logic for STEM subjects, with faculty override controls.
                </div>
              </div>
            </div>
          )}

          {featureGroup === 'GOVERNANCE' && (
            <div className="border border-[var(--color-border)] rounded-[8px] bg-[var(--color-surface-primary)] divide-y divide-[var(--color-border)]">
              <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-4 flex items-center space-x-2 text-sm font-semibold text-[var(--color-text-primary)]">
                  <Lock className="h-4 w-4 text-[#3B82F6] shrink-0" />
                  <span>Shamir (3, 5) Cryptographic Exam Vault</span>
                </div>
                <div className="md:col-span-8 text-xs sm:text-sm text-[var(--color-text-secondary)]">
                  Splits AES-256 paper decryption keys into 5 shares across senior university officers and logs all custodian unlock events to prevent single-point question paper leaks.
                </div>
              </div>
              <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-4 flex items-center space-x-2 text-sm font-semibold text-[var(--color-text-primary)]">
                  <Database className="h-4 w-4 text-[#10B981] shrink-0" />
                  <span>OBE Attainment, Admissions &amp; Analytics</span>
                </div>
                <div className="md:col-span-8 text-xs sm:text-sm text-[var(--color-text-secondary)]">
                  Calculates CO-PO attainment matrices, tracks test attempt vs. unattempted student rosters, manages lead-to-enrollment admissions, and exports Tally Prime XML and SAP CSV accounting daybooks.
                </div>
              </div>
              <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-4 flex items-center space-x-2 text-sm font-semibold text-[var(--color-text-primary)]">
                  <Briefcase className="h-4 w-4 text-[#F59E0B] shrink-0" />
                  <span>Delegable Staff Privileges &amp; Welfare Arbiter</span>
                </div>
                <div className="md:col-span-8 text-xs sm:text-sm text-[var(--color-text-secondary)]">
                  HODs and Admins assign scoped TPO placement or Finance fee privileges to staff accounts and review emergency student relief requests backed by alumni escrow pools.
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Section 4: Engineering & Technical Architecture (For Hiring Managers / Reviewers) */}
        <section id="architecture" className="border-t border-[var(--color-border)] bg-[var(--color-surface-primary)]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 lg:py-16 space-y-8">
            <div className="max-w-2xl space-y-2">
              <h2 className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)]">
                Engineering architecture &amp; production resilience
              </h2>
              <p className="text-sm text-[var(--color-text-secondary)]">
                Designed as a self-contained full-stack TypeScript monorepo with zero external database dependencies and automated regression coverage.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-6 rounded-[8px] bg-[var(--color-canvas)] border border-[var(--color-border)] space-y-4">
                <h3 className="text-base font-semibold text-[var(--color-text-primary)]">
                  Full-Stack System Specification
                </h3>
                <div className="space-y-3 text-xs">
                  <div className="flex justify-between gap-4 py-2 border-b border-[var(--color-border)]">
                    <span className="text-[var(--color-text-secondary)]">Client Presentation</span>
                    <span className="font-mono text-[var(--color-text-primary)] text-right">
                      React 18 • TypeScript • Vite • Tailwind • KaTeX
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 py-2 border-b border-[var(--color-border)]">
                    <span className="text-[var(--color-text-secondary)]">API &amp; Validation</span>
                    <span className="font-mono text-[var(--color-text-primary)] text-right">
                      Node.js • Express • Zod • JWT • bcryptjs
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 py-2 border-b border-[var(--color-border)]">
                    <span className="text-[var(--color-text-secondary)]">Relational Persistence</span>
                    <span className="font-mono text-[var(--color-text-primary)] text-right">
                      SQLite (better-sqlite3) • WAL Mode • 3NF
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 py-2 border-b border-[var(--color-border)]">
                    <span className="text-[var(--color-text-secondary)]">Documents &amp; Testing</span>
                    <span className="font-mono text-[var(--color-text-primary)] text-right">
                      PDFKit • qrcode • Playwright E2E (12 Suites)
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-6 rounded-[8px] bg-[var(--color-canvas)] border border-[var(--color-border)] space-y-4">
                <h3 className="text-base font-semibold text-[var(--color-text-primary)]">
                  Multi-Provider AI Gateway &amp; Cost Controls
                </h3>
                <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                  `AIEngine` (`server/services/aiEngine.ts`) routes requests through an automatic fallback pipeline without hardcoding model strings in environment config:
                </p>
                <div className="p-3 rounded-[6px] bg-[var(--color-surface-primary)] border border-[var(--color-border)] font-mono text-[11px] text-[var(--color-text-primary)] space-y-1.5">
                  <div>1. Discover chat models via GET /models (5m TTL cache)</div>
                  <div>2. Filter non-chat models (whisper, tts, guard, embedding)</div>
                  <div>3. On 429/5xx/timeout → try next model on active provider</div>
                  <div>4. On provider exhaustion → fall back OpenAI → Groq (GROQ_API)</div>
                  <div>5. On total outage → surface explicit HTTP 503 error to UI</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 5: Access Model (Login Only — Zero Self-Registration) */}
        <section id="access" className="max-w-6xl mx-auto px-4 sm:px-6 py-12 lg:py-16">
          <div className="p-6 sm:p-8 rounded-[8px] bg-[var(--color-surface-primary)] border border-[var(--color-border)] flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--color-text-primary)]">
                Explore the live platform with pre-provisioned institutional roles
              </h2>
              <p className="text-sm text-[var(--color-text-secondary)]">
                Accounts are institutionally provisioned (no public sign-up). Use the Sign In portal to test Student, Faculty, HOD, and Administrator workflows with 1-click demo credentials or your university Enrollment ID.
              </p>
            </div>

            <div className="shrink-0">
              <button
                id="bottom-login-cta"
                type="button"
                onClick={onLoginClick}
                className="px-6 py-3 rounded-[8px] bg-[#3B82F6] hover:bg-[#2563EB] text-white text-sm font-semibold transition-colors duration-150 flex items-center space-x-2"
              >
                <span>Sign in to Portal</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Section 6: Clean Footer */}
      <footer className="border-t border-[var(--color-border)] bg-[var(--color-surface-primary)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[var(--color-text-muted)]">
          <div>
            <span className="font-semibold text-[var(--color-text-primary)]">AcademiaX</span>
            <span className="ml-2">
              • Developed by Mantra Bareda, Deepika Patidar &amp; Janvi Mujawadiya (Dept. of CSE, Mandsaur University)
            </span>
          </div>
          <div className="flex items-center space-x-4">
            <button
              type="button"
              onClick={onLoginClick}
              className="text-[#3B82F6] hover:underline font-medium"
            >
              Portal Login
            </button>
            <span>•</span>
            <span>Session 2025–26</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
