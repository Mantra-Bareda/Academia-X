import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  Database,
  ShieldCheck,
  Sun,
  Moon,
  GraduationCap,
  BookOpen,
  Users,
  Cpu,
  Layers,
  Sparkles,
  Terminal,
  FileText,
  AlertTriangle,
  Receipt,
  X,
  ExternalLink,
  Lock,
  ArrowRight,
  BookCheck,
  Check,
  Sliders,
  FileCode,
  RotateCcw,
  BookMarked,
  Award,
  HelpCircle,
  ShieldAlert,
  Settings,
  UploadCloud,
  Bell,
} from 'lucide-react';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { AuthProvider, useAuth, SEED_PERSONAS } from './context/AuthContext';
import { ToastProvider, useToast } from './context/ToastContext';
import { Login } from './pages/auth/Login';
import { ActivateAccount } from './pages/auth/ActivateAccount';
import { ForgotPassword } from './pages/auth/ForgotPassword';
import { LandingPage } from './pages/public/LandingPage';
import { AppShell } from './components/layout/AppShell';
import { StudentOverview } from './pages/student/StudentOverview';
import { StudentAttendance } from './pages/student/StudentAttendance';
import { StudentCourses } from './pages/student/StudentCourses';
import { StudentResults } from './pages/student/StudentResults';
import { StudentFees } from './pages/student/StudentFees';
import { StudentAssignments } from './pages/student/StudentAssignments';
import { StudentExams } from './pages/student/StudentExams';
import { AIStudio } from './pages/shared/AIStudio';
import { StudentDoubts } from './pages/student/StudentDoubts';
import { FacultyOverview } from './pages/faculty/FacultyOverview';
import { AssignmentEvaluator } from './pages/faculty/AssignmentEvaluator';
import { BloomMatrixBuilder } from './pages/faculty/BloomMatrixBuilder';
import { HODOverview } from './pages/hod/HODOverview';
import { AdminOverview } from './pages/admin/AdminOverview';
import { AdmissionsPortal } from './pages/admin/AdmissionsPortal';
import { TimetablePortal } from './pages/admin/TimetablePortal';
import { FinanceHub } from './pages/admin/FinanceHub';
import { DocumentVaultPortal } from './pages/student/DocumentVaultPortal';
import { CertificateRegistrarPortal } from './pages/admin/CertificateRegistrarPortal';
import { CampusServicesPortal } from './pages/student/CampusServicesPortal';
import { CampusServicesAdmin } from './pages/admin/CampusServicesAdmin';
import { PlacementPortal } from './pages/student/PlacementPortal';
import { PlacementAdmin } from './pages/admin/PlacementAdmin';
import { OBEAccreditationPortal } from './pages/faculty/OBEAccreditationPortal';
import { DegreePathwayPortal } from './pages/student/DegreePathwayPortal';
import { ExamVaultPortal } from './pages/admin/ExamVaultPortal';
import { RetentionSentinelPortal } from './pages/admin/RetentionSentinelPortal';
import { WelfareArbiterPortal } from './pages/admin/WelfareArbiterPortal';
import { StudentWelfarePortal } from './pages/student/StudentWelfarePortal';
import { TestManager } from './pages/faculty/TestManager';
import { FacultyStudyStudio } from './pages/faculty/FacultyStudyStudio';
import { StudentTestPortal } from './pages/student/StudentTestPortal';
import { StudentStudyHub } from './pages/student/StudentStudyHub';
import type { UserRole, RecoveryStudyPack } from './types';

const SCHEMA_TABLES = [
  { name: 'users', count: 6, purpose: 'RBAC accounts with bcrypt hashes across 4 roles' },
  { name: 'courses', count: 5, purpose: 'Semester V engineering syllabus (CS501-CS505)' },
  { name: 'syllabus_units', count: 25, purpose: 'Unit 1-5 syllabus breakdowns with topic arrays' },
  { name: 'enrollments', count: 15, purpose: 'Student-course mappings with semester tracking' },
  { name: 'attendance_logs', count: 140, purpose: 'Lecture date logs with 72.4% CS501 shortage' },
  { name: 'cie_marks', count: 7, purpose: 'Internal marks with <25/50 weak topic trigger' },
  { name: 'study_materials', count: 3, purpose: 'Lecture notes with Course AI Provenance flags' },
  { name: 'doubts', count: 4, purpose: 'All 4 doubt states (SUBMITTED -> FAQ PUBLISHED)' },
  { name: 'assignment_submissions', count: 1, purpose: 'Split-screen rubric evaluation fixtures' },
  { name: 'question_papers', count: 1, purpose: '50-mark Bloom matrix exam + model answers' },
  { name: 'interventions', count: 1, purpose: 'HOD counseling logs for attendance shortage' },
  { name: 'fee_records', count: 3, purpose: '₹ INR tuition & exam fee ledger records' },
  { name: 'institutional_policies', count: 5, purpose: '75% AICTE threshold, 65% condonation floor' },
  { name: 'notifications', count: 3, purpose: 'Campus broadcasts (URGENT & NORMAL priorities)' },
  { name: 'recovery_packs', count: 1, purpose: 'Closed-loop telemetry recovery study pack' },
];

function MainDashboard() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [activeSection, setActiveSection] = useState<string>('overview');
  const [statusMessage, setStatusMessage] = useState<string>(
    'Institutional Academic Management Console & Verified Learning Systems Active'
  );

  // Modals & interactive state
  const [recoveryModalOpen, setRecoveryModalOpen] = useState(false);
  const [receiptModalOpen, setReceiptModalOpen] = useState(false);
  const [provenanceModalOpen, setProvenanceModalOpen] = useState(false);
  const [attendanceSimClasses, setAttendanceSimClasses] = useState(3);

  // Dynamic attendance math for CS501
  const simulatedAttended = 21 + attendanceSimClasses;
  const simulatedConducted = 29 + attendanceSimClasses;
  const simulatedPct = Number(((simulatedAttended / simulatedConducted) * 100).toFixed(2));
  const isSimSafe = simulatedPct >= 75.0;

  // Handler for global command bar actions
  const handleTriggerAction = (actionId: string) => {
    if (actionId === 'open-provenance') {
      setProvenanceModalOpen(true);
      showToast("Opened Course AI Source Provenance Inspector", 'info');
    } else if (actionId === 'open-recovery') {
      setRecoveryModalOpen(true);
      showToast("Opened Closed-Loop Recovery Pack", 'info');
    } else if (actionId === 'generate-bloom') {
      setActiveSection('bloom');
      showToast("Navigated to Bloom Matrix Builder", 'info');
    }
  };

  return (
    <AppShell
      activeSection={activeSection}
      onSelectSection={setActiveSection}
      onTriggerAction={handleTriggerAction}
    >
      {/* 1. Student Academic Portal Views (Phase 6) */}
      {user?.role === 'STUDENT' && (
        <>
          {activeSection === 'overview' && (
            <StudentOverview
              onNavigateSection={setActiveSection}
              onOpenRecoveryPack={(c) => {
                setRecoveryModalOpen(true);
                showToast(`Synthesizing Closed-Loop Recovery Study Pack for ${c}`, 'info');
              }}
            />
          )}

          {activeSection === 'attendance' && (
            <StudentAttendance
              onOpenRecoveryPack={(c) => {
                setRecoveryModalOpen(true);
                showToast(`Synthesizing Closed-Loop Recovery Study Pack for ${c}`, 'info');
              }}
            />
          )}

          {activeSection === 'courses' && (
            <StudentCourses onNavigateSection={setActiveSection} />
          )}

          {activeSection === 'assignments' && <StudentAssignments />}

          {activeSection === 'exams' && <StudentExams />}

          {activeSection === 'results' && (
            <StudentResults
              onOpenRecoveryPack={(c) => {
                setRecoveryModalOpen(true);
                showToast(`Synthesizing AI Remediation Pack for ${c}`, 'info');
              }}
            />
          )}

          {activeSection === 'pathway' && <DegreePathwayPortal />}
          {activeSection === 'timetable' && <TimetablePortal />}
          {activeSection === 'tests' && <StudentTestPortal />}
          {activeSection === 'study-hub' && <StudentStudyHub />}

          {activeSection === 'fees' && <StudentFees />}
          {activeSection === 'welfare-wallet' && <StudentWelfarePortal />}

          {activeSection === 'certificates' && <DocumentVaultPortal />}

          {activeSection === 'campus-services' && <CampusServicesPortal />}

          {activeSection === 'placement' && <PlacementPortal />}

          {activeSection === 'doubts' && <StudentDoubts />}

          {activeSection === 'ai-studio' && <AIStudio />}
        </>
      )}

      {/* 2. Faculty Academic Portal Views (Phase 8 & 9) */}
      {user?.role === 'FACULTY' && (
        <>
          {(activeSection === 'overview' ||
            activeSection === 'attendance' ||
            activeSection === 'cie' ||
            activeSection === 'resources') && (
            <FacultyOverview
              onNavigateSection={setActiveSection}
              initialTab={
                activeSection === 'cie'
                  ? 'cie'
                  : activeSection === 'resources'
                  ? 'resources'
                  : 'attendance'
              }
            />
          )}

          {activeSection === 'timetable' && <TimetablePortal />}
          {activeSection === 'test-manager' && <TestManager />}
          {activeSection === 'study-hub' && <FacultyStudyStudio />}
          {activeSection === 'obe-ledger' && <OBEAccreditationPortal />}
          {activeSection === 'exam-vault' && <ExamVaultPortal />}
          {activeSection === 'sentinel-workload' && <RetentionSentinelPortal />}

          {activeSection === 'evaluator' && (
            <AssignmentEvaluator onNavigateSection={setActiveSection} />
          )}

          {activeSection === 'bloom' && (
            <BloomMatrixBuilder onNavigateSection={setActiveSection} />
          )}

          {activeSection === 'doubts' && <StudentDoubts />}
          {activeSection === 'ai-studio' && <AIStudio />}

          {/* Permitted Staff / Special Responsibility Sections for Faculty */}
          {activeSection === 'placement' && <PlacementAdmin />}
          {activeSection === 'finance' && <FinanceHub />}
          {activeSection === 'campus-services' && <CampusServicesAdmin />}
          {activeSection === 'admissions' && <AdmissionsPortal />}
          {activeSection === 'certificates' && <CertificateRegistrarPortal />}
        </>
      )}

      {/* 3. HOD Department Intelligence Portal Views (Phase 10) */}
      {user?.role === 'HOD' && (
        <>
          {(activeSection === 'overview' ||
            activeSection === 'risk-radar' ||
            activeSection === 'syllabus' ||
            activeSection === 'cohorts' ||
            activeSection === 'interventions') && (
            <HODOverview
              onNavigateSection={setActiveSection}
              activeSection={activeSection}
            />
          )}
          {activeSection === 'users' && (
            <AdminOverview
              activeSection="users"
              onNavigateSection={setActiveSection}
            />
          )}
          {activeSection === 'certificates' && <CertificateRegistrarPortal />}
          {(activeSection === 'test-analytics' || activeSection === 'test-manager') && <TestManager />}
          {activeSection === 'study-hub' && <FacultyStudyStudio />}
          {activeSection === 'campus-services' && <CampusServicesAdmin />}
          {activeSection === 'placement' && <PlacementAdmin />}
          {activeSection === 'finance' && <FinanceHub />}
          {activeSection === 'timetable' && <TimetablePortal />}
          {activeSection === 'admissions' && <AdmissionsPortal />}
          {activeSection === 'obe-ledger' && <OBEAccreditationPortal />}
          {activeSection === 'exam-vault' && <ExamVaultPortal />}
          {activeSection === 'sentinel-workload' && <RetentionSentinelPortal />}
          {activeSection === 'welfare-arbiter' && <WelfareArbiterPortal />}
          {activeSection === 'doubts' && <StudentDoubts />}
          {activeSection === 'ai-studio' && <AIStudio />}
        </>
      )}

      {/* 3.5 Operational Staff / Specialist Views */}
      {user?.role === 'STAFF' && (
        <>
          {(activeSection === 'overview' || activeSection === 'placement') && user?.permissions?.includes('CAN_MANAGE_PLACEMENTS') && (
            <PlacementAdmin />
          )}
          {(activeSection === 'overview' || activeSection === 'finance') && user?.permissions?.includes('CAN_MANAGE_FEES') && (
            <FinanceHub />
          )}
          {(activeSection === 'overview' || activeSection === 'campus-services') && user?.permissions?.includes('CAN_MANAGE_HOSTEL_MESS') && (
            <CampusServicesAdmin />
          )}
          {(activeSection === 'overview' || activeSection === 'admissions') && user?.permissions?.includes('CAN_MANAGE_ADMISSIONS') && (
            <AdmissionsPortal />
          )}
          {(activeSection === 'overview' || activeSection === 'certificates') && user?.permissions?.includes('CAN_MANAGE_CERTIFICATES') && (
            <CertificateRegistrarPortal />
          )}
          {activeSection === 'placement' && <PlacementAdmin />}
          {activeSection === 'finance' && <FinanceHub />}
          {activeSection === 'campus-services' && <CampusServicesAdmin />}
          {activeSection === 'admissions' && <AdmissionsPortal />}
          {activeSection === 'certificates' && <CertificateRegistrarPortal />}
        </>
      )}

      {/* Shared Workbenches for non-faculty roles when navigated directly */}
      {user?.role !== 'FACULTY' && activeSection === 'evaluator' && (
        <AssignmentEvaluator onNavigateSection={setActiveSection} />
      )}
      {user?.role !== 'FACULTY' && activeSection === 'bloom' && (
        <BloomMatrixBuilder onNavigateSection={setActiveSection} />
      )}

      {/* Shared AI Studio & Doubts View for Administrator role */}
      {user?.role === 'ADMINISTRATOR' && activeSection === 'ai-studio' && <AIStudio />}
      {user?.role === 'ADMINISTRATOR' && activeSection === 'doubts' && <StudentDoubts />}

      {/* 4. Administrator Institutional Console Views (Phase 11) */}
      {user?.role === 'ADMINISTRATOR' && (
        <>
          {(activeSection === 'overview' ||
            activeSection === 'users' ||
            activeSection === 'csv-import' ||
            activeSection === 'curriculum' ||
            activeSection === 'policies' ||
            activeSection === 'broadcasts' ||
            activeSection === 'attendance') && (
            <AdminOverview
              activeSection={activeSection}
              onNavigateSection={setActiveSection}
            />
          )}
          {activeSection === 'admissions' && <AdmissionsPortal />}
          {activeSection === 'timetable' && <TimetablePortal />}
          {activeSection === 'finance' && <FinanceHub />}
          {activeSection === 'certificates' && <CertificateRegistrarPortal />}
          {(activeSection === 'test-analytics' || activeSection === 'test-manager') && <TestManager />}
          {activeSection === 'study-hub' && <FacultyStudyStudio />}
          {activeSection === 'campus-services' && <CampusServicesAdmin />}
          {activeSection === 'placement' && <PlacementAdmin />}
          {activeSection === 'obe-ledger' && <OBEAccreditationPortal />}
          {activeSection === 'exam-vault' && <ExamVaultPortal />}
          {activeSection === 'sentinel-workload' && <RetentionSentinelPortal />}
          {activeSection === 'welfare-arbiter' && <WelfareArbiterPortal />}
        </>
      )}

      {/* Recovery Study Pack Modal */}
      {recoveryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 bg-[var(--color-surface-primary)] animate-fade-in">
          <div className="bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-4">
              <div className="flex items-center space-x-2 text-[#10B981]">
                <Sparkles className="h-5 w-5" />
                <h2 className="text-base font-bold text-[var(--color-text-primary)] font-mono">
                  Closed-Loop Recovery Study Pack: CS501
                </h2>
              </div>
              <button
                onClick={() => setRecoveryModalOpen(false)}
                className="p-1 rounded-lg hover:bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs font-mono">
              <div className="p-3 rounded-xl bg-[#10B981]/10 border border-[#10B981]/30 text-[#10B981]">
                <span>Provenance Trigger: Attendance Shortage in CS501 (72.41% &lt; 75.0%)</span>
              </div>

              <div>
                <h3 className="text-xs font-bold text-[var(--color-text-primary)] uppercase tracking-wider mb-2">
                  1. High-Yield 5-Minute Summary Notes
                </h3>
                <div className="p-3 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-secondary)] space-y-1">
                  <p>• Temporal Unfolding: Recurrent nets unfolded across T time-steps share weight matrix W_hh.</p>
                  <p>• Vanishing Gradients: Over sequences T &gt; 20, Jacobian spectral radius &lt; 1 causes exponential decay.</p>
                  <p>• LSTM Cell State: Additive constant error carousel prevents vanishing gradient through forget gate f_t.</p>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold text-[var(--color-text-primary)] uppercase tracking-wider mb-2">
                  2. Core Mathematical Formula Sheet
                </h3>
                <div className="p-3 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-1.5 text-[var(--color-text-primary)]">
                  <div className="p-1.5 rounded-lg bg-[var(--color-canvas)]">{'Attention(Q, K, V) = softmax(Q * K^T / sqrt(d_k)) * V'}</div>
                  <div className="p-1.5 rounded-lg bg-[var(--color-canvas)]">{'C_t = f_t * C_{t-1} + i_t * C~_t'}</div>
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setRecoveryModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] hover:bg-[var(--color-surface-hover)] text-xs font-mono font-medium transition-colors"
              >
                Close Recovery Pack
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Printable ₹ Fee Receipt Modal */}
      {receiptModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 bg-[var(--color-surface-primary)] animate-fade-in">
          <div className="bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
              <div className="flex items-center space-x-2 text-[#3B82F6]">
                <Receipt className="h-5 w-5" />
                <h2 className="text-sm font-bold text-[var(--color-text-primary)] font-mono">
                  Official Institutional Fee Receipt
                </h2>
              </div>
              <button
                onClick={() => setReceiptModalOpen(false)}
                className="p-1 rounded-lg hover:bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-2 font-mono text-xs">
              <div className="flex justify-between border-b border-[var(--color-border)] pb-2">
                <span className="text-[var(--color-text-secondary)]">Receipt Number:</span>
                <span className="font-bold text-[#3B82F6]">REC-2026-SEM5-8492</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--color-text-secondary)]">Student Name:</span>
                <span className="font-bold text-[var(--color-text-primary)]">Aryan Sharma</span>
              </div>
              <div className="flex justify-between border-t border-[var(--color-border)] pt-2 font-bold text-sm">
                <span className="text-[#10B981]">Total Paid (INR):</span>
                <span className="text-[#10B981]">₹52,000.00</span>
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => {
                  setStatusMessage('Receipt downloaded / printed successfully.');
                  showToast('Receipt downloaded', 'success');
                  setReceiptModalOpen(false);
                }}
                className="px-4 py-2 rounded-xl bg-[#10B981] text-black font-mono text-xs font-bold hover:bg-[#10B981]/90 transition-colors"
              >
                Print / Download
              </button>
              <button
                onClick={() => setReceiptModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs font-mono transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Provenance Source Snippet Preview Modal (USP 2) */}
      {provenanceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 bg-[var(--color-surface-primary)] animate-fade-in">
          <div className="bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
              <div className="flex items-center space-x-2 text-[#3B82F6]">
                <BookMarked className="h-5 w-5" />
                <h2 className="text-sm font-bold text-[var(--color-text-primary)] font-mono">
                  Verified Course AI Source Provenance
                </h2>
              </div>
              <button
                onClick={() => setProvenanceModalOpen(false)}
                className="p-1 rounded-lg hover:bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-3 font-mono text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[var(--color-text-secondary)]">Document Title:</span>
                <span className="font-bold text-[#10B981]">Prof. Verma's Notes - Unit 3</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--color-text-secondary)]">Provenance Status:</span>
                <span className="px-2 py-0.5 rounded bg-[#10B981]/15 border border-[#10B981]/30 text-[#10B981]">FACULTY APPROVED</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--color-text-secondary)]">Course &amp; Unit:</span>
                <span>CS501 (Deep Learning) • Unit 3</span>
              </div>
              <div className="p-3 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border)] space-y-1 text-[var(--color-text-primary)]">
                <span className="text-[#3B82F6] block font-semibold">Indexed Excerpt (Section 3.2):</span>
                <p className="text-[11px] leading-relaxed">
                  "Backpropagation Through Time (BPTT) unfolds the recurrent computational graph across T discrete time-steps.
                  Let h_t = tanh(W_hh * h_{'{t-1}'} + W_xh * x_t + b_h). The loss gradient with respect to recurrent weight tensor W_hh involves repeated products of Jacobian matrices, leading to exponential decay (vanishing gradient) or explosion."
                </p>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setProvenanceModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs font-mono transition-colors"
              >
                Close Provenance Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}

type PublicAuthView = 'landing' | 'login' | 'activate' | 'forgot';

function getInitialAuthView(): PublicAuthView {
  const path = window.location.pathname.toLowerCase();
  if (path === '/login') return 'login';
  if (path === '/activate') return 'activate';
  if (path === '/forgot') return 'forgot';
  return 'landing';
}

function AppContent() {
  const { isAuthenticated, isLoading } = useAuth();
  const [authView, setAuthView] = useState<PublicAuthView>(getInitialAuthView);

  const navigateAuth = (view: PublicAuthView) => {
    setAuthView(view);
    const targetPath = view === 'landing' ? '/' : `/${view}`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
  };

  useEffect(() => {
    const onPopState = () => {
      setAuthView(getInitialAuthView());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (isAuthenticated && window.location.pathname !== '/') {
      window.history.replaceState(null, '', '/');
    }
  }, [isAuthenticated]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[var(--color-canvas)] text-[var(--color-text-primary)] flex items-center justify-center font-mono text-xs">
        <div className="flex items-center space-x-3">
          <Cpu className="h-5 w-5 text-[#10B981] animate-spin" />
          <span>Initializing AcademiaX AI Environment...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    if (authView === 'activate') {
      return <ActivateAccount onNavigate={navigateAuth} />;
    }
    if (authView === 'forgot') {
      return <ForgotPassword onNavigate={navigateAuth} />;
    }
    if (authView === 'login') {
      return <Login onNavigate={navigateAuth} />;
    }
    return <LandingPage onLoginClick={() => navigateAuth('login')} />;
  }

  return <MainDashboard />;
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <AppContent />
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
