import React, { useState, useEffect } from 'react';
import {
  GraduationCap,
  BookOpen,
  UserCheck,
  Sliders,
  BookMarked,
  Sparkles,
  ChevronDown,
  Layers,
  Award,
  CheckCircle2,
  Clock,
  Loader2,
  AlertCircle,
  FileCode,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { FacultyService, type FacultyRosterStudent } from '../../services/facultyService';
import { AttendanceMarker } from '../../components/faculty/AttendanceMarker';
import { CIEMarks } from '../../components/faculty/CIEMarks';
import { ResourceIndexingHub } from '../../components/faculty/ResourceIndexingHub';
import { PendingActionQueues } from '../../components/faculty/PendingActionQueues';
import { DoubtVerificationDrawer } from '../../components/faculty/DoubtVerificationDrawer';
import type { Course, AssignmentSubmission, DoubtItem, StudyMaterial } from '../../types';

interface FacultyOverviewProps {
  onNavigateSection: (section: string) => void;
  initialTab?: 'attendance' | 'cie' | 'resources';
}

export function FacultyOverview({
  onNavigateSection,
  initialTab = 'attendance',
}: FacultyOverviewProps) {
  const { user } = useAuth();
  const { showToast } = useToast();

  // Active left-column tab
  const [activeTab, setActiveTab] = useState<'attendance' | 'cie' | 'resources'>(initialTab);

  // Sync with prop when changed
  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  // Courses state
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>('course-cs501');
  const [isLoadingCourses, setIsLoadingCourses] = useState(true);

  // Roster state
  const [roster, setRoster] = useState<FacultyRosterStudent[]>([]);
  const [isLoadingRoster, setIsLoadingRoster] = useState(false);

  // Queues state
  const [submissions, setSubmissions] = useState<AssignmentSubmission[]>([]);
  const [escalatedDoubts, setEscalatedDoubts] = useState<DoubtItem[]>([]);

  // Doubt Verification Drawer state
  const [selectedDoubtForVerification, setSelectedDoubtForVerification] = useState<DoubtItem | null>(null);
  const [isVerificationDrawerOpen, setIsVerificationDrawerOpen] = useState(false);

  // Load initial courses and action queues
  useEffect(() => {
    loadInitialData();
  }, []);

  // Reload roster when selected course changes
  useEffect(() => {
    if (selectedCourseId) {
      loadRoster(selectedCourseId);
    }
  }, [selectedCourseId]);

  const loadInitialData = async () => {
    setIsLoadingCourses(true);
    try {
      const [coursesList, subsList, doubtsList] = await Promise.all([
        FacultyService.getCourses(),
        FacultyService.getPendingSubmissions('all'),
        FacultyService.getEscalatedDoubts(),
      ]);

      setCourses(coursesList);
      setSubmissions(subsList);
      setEscalatedDoubts(doubtsList);

      if (coursesList.length > 0 && !coursesList.some((c) => c.id === selectedCourseId)) {
        setSelectedCourseId(coursesList[0].id);
      }
    } catch {
      // Handled
    } finally {
      setIsLoadingCourses(false);
    }
  };

  const loadRoster = async (courseId: string) => {
    setIsLoadingRoster(true);
    try {
      const students = await FacultyService.getRoster(courseId);
      setRoster(students);
    } catch {
      // Handled
    } finally {
      setIsLoadingRoster(false);
    }
  };

  const selectedCourse = courses.find((c) => c.id === selectedCourseId) ||
    courses[0] || {
      id: 'course-cs501',
      code: 'CS501',
      title: 'Deep Learning & Neural Architectures',
      department: 'Computer Science & Engineering',
      semester: 5,
      credits: 4,
      facultyId: 'user-fac-01',
      facultyName: 'Dr. Radhika Nair',
      syllabusUnits: [],
    };

  // Handlers for Doubt Verification
  const handleOpenDoubtVerify = (doubt: DoubtItem) => {
    setSelectedDoubtForVerification(doubt);
    setIsVerificationDrawerOpen(true);
  };

  const handleDoubtVerified = (verifiedDoubt: DoubtItem) => {
    // Remove from escalated queue
    setEscalatedDoubts((prev) => prev.filter((d) => d.id !== verifiedDoubt.id));
    showToast(`Doubt verified and promoted to Class FAQ`, 'success');
  };

  const handleOpenSubmission = (sub: AssignmentSubmission) => {
    onNavigateSection('evaluator');
    showToast(`Opened Rubric Evaluator for ${sub.studentName}`, 'info');
  };

  return (
    <div data-testid="faculty-overview-page" className="space-y-6 animate-fade-in">
      {/* 1. Top Section: Faculty Identity Ribbon & Course Selector */}
      <div className="p-6 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] relative overflow-hidden shadow-sm">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#10B981]/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 relative z-10">
          {/* Left: Faculty Profile and Roles */}
          <div className="space-y-2">
            <div className="flex items-center space-x-2 flex-wrap gap-y-1">
              <span className="font-mono text-xs px-2.5 py-0.5 rounded-full bg-[#3B82F6]/15 border border-[#3B82F6]/30 text-[#3B82F6] font-bold">
                {user?.enrollmentId || 'FAC-CSE-042'}
              </span>
              <span className="font-mono text-xs px-2.5 py-0.5 rounded-full bg-[#10B981]/15 border border-[#10B981]/30 text-[#10B981] font-bold">
                Faculty Portal
              </span>
              <span className="font-mono text-xs text-[var(--color-text-secondary)]">
                B.Tech Sem V • 2026-27 Academic Cycle
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)] font-sans">
              Welcome back, {user?.fullName || 'Dr. Radhika Nair'}
            </h1>

            <p className="text-xs text-[var(--color-text-secondary)] font-mono max-w-2xl leading-relaxed">
              Course orchestration dashboard with 1-click Fast Attendance, inline Continuous Internal Evaluation (CIE),
              and syllabus-grounded Course AI material indexing (USP 2).
            </p>
          </div>

          {/* Right: Course Selector Dropdown */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="p-3 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-1">
              <label className="text-[10px] font-mono text-[var(--color-text-secondary)] uppercase block">
                Active Orchestrated Course:
              </label>
              <div className="relative">
                <select
                  data-testid="course-select-dropdown"
                  value={selectedCourseId}
                  onChange={(e) => setSelectedCourseId(e.target.value)}
                  className="w-full sm:w-72 pl-3 pr-8 py-1.5 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border)] text-xs font-mono font-bold text-[var(--color-text-primary)] focus:outline-none focus:border-[#10B981] cursor-pointer appearance-none"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.code} - {c.title}
                    </option>
                  ))}
                </select>
                <ChevronDown className="h-4 w-4 text-[var(--color-text-secondary)] absolute right-2.5 top-2.5 pointer-events-none" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Asymmetric Workflows: Left 65% / Right 35% */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (65% -> col-span-8 in 12-col grid) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Module Switcher Tabs: Attendance | CIE Marks | Resource Indexing */}
          <div className="p-1 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] flex flex-wrap gap-1">
            <button
              data-testid="tab-fast-attendance"
              onClick={() => setActiveTab('attendance')}
              className={`flex-1 min-w-[140px] px-4 py-2.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center justify-center space-x-2 ${
                activeTab === 'attendance'
                  ? 'bg-[var(--color-surface-primary)] text-[#10B981] shadow-sm border border-[#10B981]/30'
                  : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              <UserCheck className="h-4 w-4" />
              <span>Fast Attendance</span>
            </button>

            <button
              data-testid="tab-cie-marks"
              onClick={() => setActiveTab('cie')}
              className={`flex-1 min-w-[140px] px-4 py-2.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center justify-center space-x-2 ${
                activeTab === 'cie'
                  ? 'bg-[var(--color-surface-primary)] text-[#3B82F6] shadow-sm border border-[#3B82F6]/30'
                  : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              <Sliders className="h-4 w-4" />
              <span>CIE Marks Register</span>
            </button>

            <button
              data-testid="tab-resource-indexing"
              onClick={() => setActiveTab('resources')}
              className={`flex-1 min-w-[140px] px-4 py-2.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center justify-center space-x-2 ${
                activeTab === 'resources'
                  ? 'bg-[var(--color-surface-primary)] text-[var(--color-text-primary)] shadow-sm border border-[var(--color-border)]'
                  : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              <BookMarked className="h-4 w-4 text-[#10B981]" />
              <span>Resource &amp; AI Indexing</span>
            </button>
          </div>

          {/* Tab Content Panels */}
          <div className="p-6 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm">
            {activeTab === 'attendance' && (
              <AttendanceMarker
                course={selectedCourse}
                roster={roster}
                isLoadingRoster={isLoadingRoster}
                onAttendanceSubmitted={() => loadRoster(selectedCourseId)}
              />
            )}

            {activeTab === 'cie' && (
              <CIEMarks
                course={selectedCourse}
                roster={roster}
                isLoadingRoster={isLoadingRoster}
                onMarksUpdated={() => loadRoster(selectedCourseId)}
              />
            )}

            {activeTab === 'resources' && (
              <ResourceIndexingHub
                course={selectedCourse}
                onResourceUploaded={() => {
                  loadInitialData();
                }}
              />
            )}
          </div>
        </div>

        {/* Right Column (35% -> col-span-4 in 12-col grid) */}
        <div className="lg:col-span-4 space-y-6">
          <PendingActionQueues
            submissions={submissions}
            escalatedDoubts={escalatedDoubts}
            onOpenSubmission={handleOpenSubmission}
            onOpenDoubtVerify={handleOpenDoubtVerify}
            onNavigateSection={onNavigateSection}
          />
        </div>
      </div>

      {/* Escalated Doubt Verification Slide-over Modal */}
      <DoubtVerificationDrawer
        doubt={selectedDoubtForVerification}
        isOpen={isVerificationDrawerOpen}
        onClose={() => setIsVerificationDrawerOpen(false)}
        onVerified={handleDoubtVerified}
      />
    </div>
  );
}
