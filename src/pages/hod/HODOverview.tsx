import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Users,
  Award,
  Layers,
  Sparkles,
  FileText,
  Clock,
  Loader2,
  AlertTriangle,
  RefreshCw,
  Search,
  Filter,
  ArrowRight,
  TrendingUp,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  HODService,
  type DepartmentOverview,
  type CohortSection,
  type CourseSyllabusPacing,
  type FacultyLoadMetric,
  type InterventionLogItem,
} from '../../services/hodService';
import { DepartmentKPIRibbon } from '../../components/hod/DepartmentKPIRibbon';
import { RiskRadarTable } from '../../components/hod/RiskRadarTable';
import { SyllabusFacultyLoad } from '../../components/hod/SyllabusFacultyLoad';
import { CohortSectionComparison } from '../../components/hod/CohortSectionComparison';
import { StudentTrajectoryDrawer } from '../../components/hod/StudentTrajectoryDrawer';
import { HODDepartmentAnalyticsTab } from '../../components/hod/HODDepartmentAnalyticsTab';
import type { StudentRiskProfile } from '../../types';

interface HODOverviewProps {
  onNavigateSection?: (section: string) => void;
  activeSection?: string;
}

export function HODOverview({
  onNavigateSection,
  activeSection = 'overview',
}: HODOverviewProps) {
  const { user } = useAuth();
  const { showToast } = useToast();

  // Primary data states
  const [overview, setOverview] = useState<DepartmentOverview>({
    aggregateAttendance: 79.1,
    totalStudents: 340,
    totalFaculty: 18,
    averageCIE: 34.2,
    syllabusProgressPct: 74.0,
    atRiskCount: 14,
    pendingEscalatedDoubts: 6,
    attendanceWeeklyDelta: 1.2,
    department: 'Computer Science & Engineering',
  });

  const [profiles, setProfiles] = useState<StudentRiskProfile[]>([]);
  const [cohortSections, setCohortSections] = useState<CohortSection[]>([]);
  const [syllabusCourses, setSyllabusCourses] = useState<CourseSyllabusPacing[]>([]);
  const [facultyLoad, setFacultyLoad] = useState<FacultyLoadMetric[]>([]);
  const [allInterventions, setAllInterventions] = useState<InterventionLogItem[]>([]);

  // UI state
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<StudentRiskProfile | null>(null);
  const [isTrajectoryDrawerOpen, setIsTrajectoryDrawerOpen] = useState(false);
  const [interventionsSearch, setInterventionsSearch] = useState('');

  // Active view tab (synced with activeSection prop or internal state)
  const [currentTab, setCurrentTab] = useState<string>(activeSection || 'overview');

  useEffect(() => {
    if (activeSection) {
      setCurrentTab(activeSection);
    }
  }, [activeSection]);

  // Load telemetry data on mount
  useEffect(() => {
    loadAllDepartmentData();
  }, []);

  const loadAllDepartmentData = async () => {
    setIsLoading(true);
    try {
      const [overviewData, radarData, cohortData, interventionsData] = await Promise.all([
        HODService.getOverview(),
        HODService.getRiskRadar(),
        HODService.getCohortComparison(),
        HODService.getInterventions(),
      ]);

      setOverview(overviewData);
      setProfiles(radarData.profiles);
      setCohortSections(cohortData);
      setAllInterventions(interventionsData);

      const pacingAndLoad = HODService.getSyllabusProgress();
      setSyllabusCourses(pacingAndLoad.courses);
      setFacultyLoad(pacingAndLoad.facultyLoad);

      // Auto-select Aryan Sharma (primary high-risk persona) as default student
      const primaryStudent =
        radarData.profiles.find((p) => p.studentId === 'user-stu-01') ||
        radarData.profiles[0] ||
        null;
      setSelectedStudent(primaryStudent);
    } catch (err: any) {
      showToast('Failed to load department telemetry, using cached data', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadAllDepartmentData();
    setIsRefreshing(false);
    showToast('Department telemetry refreshed successfully', 'success');
  };

  // Trajectory drawer handlers
  const handleOpenTrajectoryDrawer = (student: StudentRiskProfile) => {
    setSelectedStudent(student);
    setIsTrajectoryDrawerOpen(true);
  };

  const handleCloseTrajectoryDrawer = () => {
    setIsTrajectoryDrawerOpen(false);
  };

  // Functional [Log Counseling Session] handler
  const handleLogIntervention = async (payload: {
    studentId: string;
    actionTaken: string;
    notes: string;
    studentName?: string;
  }): Promise<boolean> => {
    try {
      const res = await HODService.logIntervention(payload);
      if (res.success) {
        showToast(res.message || 'Counseling session logged successfully', 'success');

        const newInterventionItem = {
          id: res.interventionId,
          loggedBy: user?.fullName || 'Prof. K. S. Venkatesh (HOD)',
          date: res.loggedAt,
          actionTaken: payload.actionTaken,
          notes: payload.notes,
        };

        // Update local profiles list
        setProfiles((prev) =>
          prev.map((p) => {
            if (p.studentId === payload.studentId) {
              return {
                ...p,
                interventions: [newInterventionItem, ...p.interventions],
              };
            }
            return p;
          })
        );

        // Update selectedStudent
        if (selectedStudent && selectedStudent.studentId === payload.studentId) {
          setSelectedStudent((prev) =>
            prev
              ? {
                  ...prev,
                  interventions: [newInterventionItem, ...prev.interventions],
                }
              : null
          );
        }

        // Add to allInterventions
        setAllInterventions((prev) => [
          {
            id: res.interventionId,
            studentId: payload.studentId,
            studentName: payload.studentName || selectedStudent?.fullName || 'Student',
            enrollmentId: selectedStudent?.enrollmentId || '25ENG3CAI1025',
            section: selectedStudent?.section || 'A',
            loggedBy: user?.fullName || 'Prof. K. S. Venkatesh (HOD)',
            actionTaken: payload.actionTaken,
            notes: payload.notes,
            date: res.loggedAt,
          },
          ...prev,
        ]);

        return true;
      }
      return false;
    } catch (err: any) {
      showToast('Failed to log intervention: ' + (err.message || 'Network error'), 'error');
      return false;
    }
  };

  // Filtered interventions for the Interventions Tab
  const filteredInterventions = allInterventions.filter((inv) => {
    if (!interventionsSearch.trim()) return true;
    const q = interventionsSearch.toLowerCase();
    return (
      inv.studentName.toLowerCase().includes(q) ||
      inv.enrollmentId.toLowerCase().includes(q) ||
      inv.actionTaken.toLowerCase().includes(q)
    );
  });

  if (isLoading) {
    return (
      <div
        data-testid="hod-overview-loading"
        className="min-h-[500px] flex flex-col items-center justify-center space-y-3 font-mono text-xs text-[var(--color-text-secondary)]"
      >
        <Loader2 className="h-7 w-7 text-[#10B981] animate-spin" />
        <p>Synthesizing HOD Strategic Department Intelligence...</p>
      </div>
    );
  }

  return (
    <div
      data-testid="hod-overview-page"
      className="space-y-6 pb-12 animate-fade-in"
    >
      {/* 5-Metric Department KPI Ribbon & Top Header */}
      <DepartmentKPIRibbon
        overview={overview}
        onSelectMetric={(m) => {
          if (m === 'risk') setCurrentTab('risk-radar');
          else if (m === 'syllabus') setCurrentTab('syllabus');
          else if (m === 'doubts') onNavigateSection?.('doubts');
          else setCurrentTab('overview');
        }}
      />

      {/* View Switcher / Quick Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] pb-3">
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          <button
            onClick={() => setCurrentTab('overview')}
            className={`px-3 py-1.5 rounded-xl transition-all ${
              currentTab === 'overview'
                ? 'bg-[#10B981] text-black font-bold shadow-sm'
                : 'bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
            }`}
          >
            Intelligence Hub (Unified)
          </button>
          <button
            onClick={() => setCurrentTab('dept-analytics')}
            className={`px-3 py-1.5 rounded-xl transition-all ${
              currentTab === 'dept-analytics'
                ? 'bg-[#3B82F6] text-black font-bold shadow-sm'
                : 'bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
            }`}
          >
            Year &amp; Subject Analytics (Fees / Exams)
          </button>
          <button
            onClick={() => setCurrentTab('risk-radar')}
            className={`px-3 py-1.5 rounded-xl transition-all ${
              currentTab === 'risk-radar'
                ? 'bg-[#EF4444] text-white font-bold shadow-sm'
                : 'bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
            }`}
          >
            Predictive Risk Radar ({profiles.filter((p) => p.riskTier === 'HIGH').length} High)
          </button>
          <button
            onClick={() => setCurrentTab('syllabus')}
            className={`px-3 py-1.5 rounded-xl transition-all ${
              currentTab === 'syllabus'
                ? 'bg-[#A855F7] text-white font-bold shadow-sm'
                : 'bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
            }`}
          >
            Syllabus Pacing &amp; Faculty Load
          </button>
          <button
            onClick={() => setCurrentTab('cohorts')}
            className={`px-3 py-1.5 rounded-xl transition-all ${
              currentTab === 'cohorts'
                ? 'bg-[#3B82F6] text-black font-bold shadow-sm'
                : 'bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
            }`}
          >
            Cohort Section Telemetry
          </button>
          <button
            onClick={() => setCurrentTab('interventions')}
            className={`px-3 py-1.5 rounded-xl transition-all ${
              currentTab === 'interventions'
                ? 'bg-[#F59E0B] text-black font-bold shadow-sm'
                : 'bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
            }`}
          >
            Counseling Logs ({allInterventions.length})
          </button>
        </div>

        <div className="flex items-center space-x-2 font-mono text-xs">
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="px-3 py-1.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] hover:bg-[var(--color-surface-hover)] text-[var(--color-text-primary)] transition-colors flex items-center space-x-1.5"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin text-[#10B981]' : ''}`} />
            <span>Sync Live Telemetry</span>
          </button>
        </div>
      </div>

      {/* Tab 1: Unified Intelligence Hub (Two-Column Layout per UI_SPEC.md Section 4.3) */}
      {currentTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column (55% / 7 cols): Predictive At-Risk Student Radar */}
          <div className="lg:col-span-7 min-w-0 space-y-6">
            <RiskRadarTable
              profiles={profiles}
              selectedStudentId={selectedStudent?.studentId || null}
              onSelectStudent={(student) => {
                setSelectedStudent(student);
                handleOpenTrajectoryDrawer(student);
              }}
              onOpenTrajectoryDrawer={handleOpenTrajectoryDrawer}
            />
          </div>

          {/* Right Column (45% / 5 cols): Syllabus Progress & Cohort Section Comparison */}
          <div className="lg:col-span-5 min-w-0 space-y-6">
            <SyllabusFacultyLoad
              courses={syllabusCourses}
              facultyLoad={facultyLoad}
            />

            <CohortSectionComparison sections={cohortSections} />
          </div>
        </div>
      )}

      {/* Tab 1.5: Department Deep Analytics (Year-Wise, Subject-Wise, Fees & Exam Forms) */}
      {currentTab === 'dept-analytics' && (
        <HODDepartmentAnalyticsTab />
      )}

      {/* Tab 2: Predictive Risk Radar Focused View */}
      {currentTab === 'risk-radar' && (
        <div className="space-y-6">
          <RiskRadarTable
            profiles={profiles}
            selectedStudentId={selectedStudent?.studentId || null}
            onSelectStudent={(student) => {
              setSelectedStudent(student);
              handleOpenTrajectoryDrawer(student);
            }}
            onOpenTrajectoryDrawer={handleOpenTrajectoryDrawer}
          />
        </div>
      )}

      {/* Tab 3: Syllabus Pacing & Faculty Workload Focused View */}
      {currentTab === 'syllabus' && (
        <div className="space-y-6">
          <SyllabusFacultyLoad
            courses={syllabusCourses}
            facultyLoad={facultyLoad}
          />
        </div>
      )}

      {/* Tab 4: Cohort Section Comparison Focused View */}
      {currentTab === 'cohorts' && (
        <div className="space-y-6">
          <CohortSectionComparison sections={cohortSections} />
        </div>
      )}

      {/* Tab 5: Department Counseling Logs Audit View */}
      {currentTab === 'interventions' && (
        <div className="p-5 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-4 font-mono">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center space-x-2">
                <div className="h-6 w-6 rounded-lg bg-[#F59E0B]/15 border border-[#F59E0B]/30 flex items-center justify-center text-[#F59E0B]">
                  <FileText className="h-3.5 w-3.5" />
                </div>
                <h2 className="text-base font-bold text-[var(--color-text-primary)]">
                  Department Counseling &amp; Intervention Registry
                </h2>
              </div>
              <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">
                Official audit history of all student counseling sessions and academic recovery plans
              </p>
            </div>

            <div className="w-full sm:w-72 relative">
              <Search className="h-3.5 w-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-secondary)]" />
              <input
                type="text"
                placeholder="Search counseling sessions..."
                value={interventionsSearch}
                onChange={(e) => setInterventionsSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs text-[var(--color-text-primary)] placeholder-[var(--color-text-secondary)]/60 focus:outline-none focus:border-[#10B981]"
              />
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[var(--color-border)]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--color-surface-secondary)]/80 text-[var(--color-text-secondary)] border-b border-[var(--color-border)]">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">Date</th>
                  <th className="py-2.5 px-3 font-semibold">Student</th>
                  <th className="py-2.5 px-3 font-semibold">Action Taken</th>
                  <th className="py-2.5 px-3 font-semibold">Counselor</th>
                  <th className="py-2.5 px-3 font-semibold">Notes</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)] bg-[var(--color-surface-primary)]">
                {filteredInterventions.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-6 text-center text-[var(--color-text-secondary)]">
                      No counseling sessions found matching your search.
                    </td>
                  </tr>
                ) : (
                  filteredInterventions.map((inv) => (
                    <tr
                      key={inv.id}
                      className="hover:bg-[var(--color-surface-secondary)]/50 transition-colors"
                    >
                      <td className="py-3 px-3 text-[var(--color-text-secondary)] whitespace-nowrap">
                        {inv.date}
                      </td>
                      <td className="py-3 px-3">
                        <span className="font-bold text-[var(--color-text-primary)] block">
                          {inv.studentName}
                        </span>
                        <span className="text-[10px] text-[#3B82F6]">
                          {inv.enrollmentId} (Sec {inv.section})
                        </span>
                      </td>
                      <td className="py-3 px-3 font-semibold text-[#3B82F6]">
                        {inv.actionTaken}
                      </td>
                      <td className="py-3 px-3 text-[var(--color-text-secondary)]">
                        {inv.loggedBy}
                      </td>
                      <td className="py-3 px-3 text-[var(--color-text-primary)] max-w-xs truncate">
                        {inv.notes}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button
                          onClick={() => {
                            const found = profiles.find((p) => p.studentId === inv.studentId);
                            if (found) {
                              handleOpenTrajectoryDrawer(found);
                            } else {
                              showToast(`Loaded counseling log for ${inv.studentName}`, 'info');
                            }
                          }}
                          className="px-2.5 py-1 rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border)] hover:bg-[#10B981] hover:text-black transition-colors text-[11px] font-semibold"
                        >
                          View Trajectory
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Slide-Over Student Trajectory Drawer (UI_SPEC.md Section 4.3) */}
      <StudentTrajectoryDrawer
        student={selectedStudent}
        isOpen={isTrajectoryDrawerOpen}
        onClose={handleCloseTrajectoryDrawer}
        onLogIntervention={handleLogIntervention}
      />
    </div>
  );
}
