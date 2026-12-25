import React, { useState } from 'react';
import {
  Layers,
  CheckCircle2,
  Clock,
  AlertCircle,
  Calendar,
  User,
  ChevronDown,
  ChevronUp,
  Award,
  BookOpen,
} from 'lucide-react';
import type { CourseSyllabusPacing, FacultyLoadMetric } from '../../services/hodService';

interface SyllabusFacultyLoadProps {
  courses: CourseSyllabusPacing[];
  facultyLoad: FacultyLoadMetric[];
}

export function SyllabusFacultyLoad({
  courses,
  facultyLoad,
}: SyllabusFacultyLoadProps) {
  const [activeSubTab, setActiveSubTab] = useState<'syllabus' | 'faculty'>('syllabus');
  const [expandedCourseId, setExpandedCourseId] = useState<string | null>('course-cs501');

  const toggleCourseExpand = (courseId: string) => {
    setExpandedCourseId(expandedCourseId === courseId ? null : courseId);
  };

  return (
    <div
      data-testid="syllabus-faculty-load-card"
      className="p-5 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-4"
    >
      {/* Header and Subtabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center space-x-2">
            <div className="h-6 w-6 rounded-lg bg-[#A855F7]/15 border border-[#A855F7]/30 flex items-center justify-center text-[#A855F7]">
              <Layers className="h-3.5 w-3.5" />
            </div>
            <h2 className="text-base font-bold text-[var(--color-text-primary)] font-mono">
              Syllabus Pacing &amp; Faculty Load
            </h2>
          </div>
          <p className="text-xs text-[var(--color-text-secondary)] font-mono mt-0.5">
            Unit 1-5 progress vs academic calendar deadline &amp; teaching workloads
          </p>
        </div>

        {/* Subtabs Switch */}
        <div className="flex items-center space-x-1 p-1 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] self-start sm:self-auto font-mono text-xs">
          <button
            onClick={() => setActiveSubTab('syllabus')}
            className={`px-3 py-1 rounded-lg transition-all ${
              activeSubTab === 'syllabus'
                ? 'bg-[#A855F7] text-white font-bold shadow-sm'
                : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
            }`}
          >
            Syllabus (5 Courses)
          </button>
          <button
            onClick={() => setActiveSubTab('faculty')}
            className={`px-3 py-1 rounded-lg transition-all ${
              activeSubTab === 'faculty'
                ? 'bg-[#A855F7] text-white font-bold shadow-sm'
                : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
            }`}
          >
            Faculty Workload
          </button>
        </div>
      </div>

      {/* View 1: Syllabus Progress Bars */}
      {activeSubTab === 'syllabus' && (
        <div className="space-y-3 font-mono">
          {courses.map((course) => {
            const isExpanded = expandedCourseId === course.courseId;

            return (
              <div
                key={course.courseId}
                className="p-3.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-2.5 transition-all"
              >
                {/* Course Header */}
                <div
                  onClick={() => toggleCourseExpand(course.courseId)}
                  className="flex items-start justify-between cursor-pointer gap-2"
                >
                  <div className="space-y-0.5 min-w-0 flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-xs text-[#3B82F6] shrink-0">
                        {course.courseCode}
                      </span>
                      <span className="text-xs font-semibold text-[var(--color-text-primary)] truncate">
                        {course.courseName}
                      </span>
                    </div>
                    <div className="text-[10px] text-[var(--color-text-secondary)] flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="truncate">{course.facultyName}</span>
                      <span>•</span>
                      <span>{course.completedUnits}/{course.totalUnits} Units</span>
                      <span>•</span>
                      <span>Target: {course.targetCompletionDate}</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 shrink-0">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${
                        course.status === 'AHEAD'
                          ? 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30'
                          : course.status === 'SLIGHT_DELAY'
                          ? 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30'
                          : 'bg-[#3B82F6]/15 text-[#3B82F6] border-[#3B82F6]/30'
                      }`}
                    >
                      {course.status.replace('_', ' ')}
                    </span>
                    <span className="text-xs font-bold tabular-nums text-[var(--color-text-primary)] w-8 text-right">
                      {course.progressPct}%
                    </span>
                    {isExpanded ? (
                      <ChevronUp className="h-4 w-4 text-[var(--color-text-secondary)] shrink-0" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-[var(--color-text-secondary)] shrink-0" />
                    )}
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="w-full h-2 rounded-full bg-[var(--color-canvas)] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      course.progressPct >= 80
                        ? 'bg-[#10B981]'
                        : course.progressPct >= 65
                        ? 'bg-[#3B82F6]'
                        : 'bg-[#F59E0B]'
                    }`}
                    style={{ width: `${course.progressPct}%` }}
                  />
                </div>

                {/* Expanded Unit Breakdown */}
                {isExpanded && (
                  <div className="pt-2 border-t border-[var(--color-border)]/60 space-y-1.5 animate-fade-in">
                    <div className="text-[10px] text-[var(--color-text-secondary)] uppercase tracking-wider">
                      Unit 1-5 Pacing Milestones:
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px]">
                      {course.units.map((u) => (
                        <div
                          key={u.unitNumber}
                          className={`p-2 rounded-lg border flex items-center justify-between ${
                            u.status === 'COMPLETED'
                              ? 'bg-[#10B981]/10 border-[#10B981]/30 text-[#10B981]'
                              : u.status === 'IN_PROGRESS'
                              ? 'bg-[#3B82F6]/10 border-[#3B82F6]/30 text-[#3B82F6]'
                              : 'bg-[var(--color-surface-primary)] border-[var(--color-border)] text-[var(--color-text-secondary)]'
                          }`}
                        >
                          <span className="truncate">{u.title}</span>
                          <span className="text-[9px] font-bold uppercase ml-2 shrink-0">
                            {u.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* View 2: Faculty Workload Allocation */}
      {activeSubTab === 'faculty' && (
        <div className="space-y-3 font-mono">
          <div className="p-3 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] flex items-center justify-between text-xs">
            <span className="text-[var(--color-text-secondary)]">
              Department Workload Telemetry:
            </span>
            <span className="font-bold text-[#10B981]">
              248 Weekly Contact Hours • 18 Faculty Members
            </span>
          </div>

          <div className="space-y-2">
            {facultyLoad.map((fac) => (
              <div
                key={fac.facultyId}
                className="p-3 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div className="space-y-0.5 min-w-0 flex-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-[var(--color-text-primary)] truncate">
                      {fac.facultyName}
                    </span>
                    <span className="text-[10px] text-[var(--color-text-secondary)] shrink-0">
                      ({fac.designation})
                    </span>
                  </div>
                  <div className="text-[10px] text-[var(--color-text-secondary)] truncate">
                    Courses: {fac.assignedCourses.join(' • ')}
                  </div>
                </div>

                <div className="flex items-center space-x-3 shrink-0">
                  <div className="text-right text-[11px]">
                    <span className="text-[var(--color-text-secondary)]">Theory: {fac.theoryHours}h | Labs: {fac.labHours}h</span>
                    <span className="block font-bold text-[var(--color-text-primary)]">
                      {fac.totalWeeklyHours} Hours / Week
                    </span>
                  </div>

                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                      fac.status === 'HIGH'
                        ? 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30'
                        : 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30'
                    }`}
                  >
                    {fac.status} LOAD
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
