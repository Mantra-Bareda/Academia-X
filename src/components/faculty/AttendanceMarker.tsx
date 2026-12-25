import React, { useState, useEffect, useMemo } from 'react';
import {
  CheckCircle2,
  XCircle,
  Clock,
  Calendar,
  AlertTriangle,
  UserCheck,
  UserX,
  Search,
  Filter,
  Check,
  RotateCcw,
  Sparkles,
  ShieldAlert,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { FacultyService, type FacultyRosterStudent, type AttendanceBatchRecord } from '../../services/facultyService';
import type { Course } from '../../types';

interface AttendanceMarkerProps {
  course: Course;
  roster: FacultyRosterStudent[];
  isLoadingRoster: boolean;
  onAttendanceSubmitted?: () => void;
}

export function AttendanceMarker({
  course,
  roster,
  isLoadingRoster,
  onAttendanceSubmitted,
}: AttendanceMarkerProps) {
  const { showToast } = useToast();

  // Selected lecture date
  const [date, setDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });

  // Local attendance status mapping: studentId -> 'PRESENT' | 'ABSENT' | 'EXCUSED'
  const [attendanceMap, setAttendanceMap] = useState<Record<string, 'PRESENT' | 'ABSENT' | 'EXCUSED'>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'ALL' | 'SHORTAGE' | 'ABSENT' | 'PRESENT'>('ALL');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isExistingRecord, setIsExistingRecord] = useState(false);
  const [isLoadingSession, setIsLoadingSession] = useState(false);
  const [lastSubmitMessage, setLastSubmitMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Track course ID to avoid wiping submit message on roster re-fetch
  const lastCourseIdRef = React.useRef(course.id);

  // Check if attendance already exists for course & date
  useEffect(() => {
    let isCancelled = false;
    async function checkSession() {
      if (!course.id || !date) return;
      setIsLoadingSession(true);
      try {
        const session = await FacultyService.getSessionAttendance(course.id, date);
        if (!isCancelled) {
          if (session.exists && session.records.length > 0) {
            setIsExistingRecord(true);
            const loadedMap: Record<string, 'PRESENT' | 'ABSENT' | 'EXCUSED'> = {};
            // First set defaults from roster
            roster.forEach((s) => {
              loadedMap[s.id] = 'PRESENT';
            });
            // Then overlay saved statuses
            session.records.forEach((r) => {
              loadedMap[r.studentId] = r.status;
            });
            setAttendanceMap(loadedMap);
          } else {
            setIsExistingRecord(false);
          }
        }
      } catch {
        if (!isCancelled) setIsExistingRecord(false);
      } finally {
        if (!isCancelled) setIsLoadingSession(false);
      }
    }
    checkSession();
    return () => {
      isCancelled = true;
    };
  }, [course.id, date, roster]);

  // Initialize all students to PRESENT when roster changes for a new course if no existing session
  useEffect(() => {
    if (roster && roster.length > 0 && !isExistingRecord) {
      if (lastCourseIdRef.current !== course.id || Object.keys(attendanceMap).length === 0) {
        const initialMap: Record<string, 'PRESENT' | 'ABSENT' | 'EXCUSED'> = {};
        roster.forEach((s) => {
          initialMap[s.id] = 'PRESENT';
        });
        setAttendanceMap(initialMap);
        lastCourseIdRef.current = course.id;
      }
    }
  }, [roster, course.id, isExistingRecord]);

  // Bulk actions
  const handleMarkAllPresent = () => {
    const nextMap: Record<string, 'PRESENT' | 'ABSENT' | 'EXCUSED'> = {};
    roster.forEach((s) => {
      nextMap[s.id] = 'PRESENT';
    });
    setAttendanceMap(nextMap);
    showToast(`Marked all ${roster.length} students PRESENT`, 'info');
  };

  const handleMarkAllAbsent = () => {
    const nextMap: Record<string, 'PRESENT' | 'ABSENT' | 'EXCUSED'> = {};
    roster.forEach((s) => {
      nextMap[s.id] = 'ABSENT';
    });
    setAttendanceMap(nextMap);
    showToast(`Marked all ${roster.length} students ABSENT`, 'warning');
  };

  const handleToggleStatus = (studentId: string, status: 'PRESENT' | 'ABSENT' | 'EXCUSED') => {
    setAttendanceMap((prev) => ({
      ...prev,
      [studentId]: status,
    }));
  };

  // Live calculation metrics
  const stats = useMemo(() => {
    let presentCount = 0;
    let absentCount = 0;
    let excusedCount = 0;

    roster.forEach((s) => {
      const st = attendanceMap[s.id] || 'PRESENT';
      if (st === 'PRESENT') presentCount++;
      else if (st === 'ABSENT') absentCount++;
      else if (st === 'EXCUSED') excusedCount++;
    });

    // Count students with attendance shortage (<75%)
    const shortageStudents = roster.filter((s) => s.attendancePct < 75.0);

    return {
      total: roster.length,
      present: presentCount,
      absent: absentCount,
      excused: excusedCount,
      shortageCount: shortageStudents.length,
    };
  }, [roster, attendanceMap]);

  // Filtered roster for table
  const filteredRoster = useMemo(() => {
    return roster.filter((s) => {
      const matchesSearch =
        s.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.enrollmentId.toLowerCase().includes(searchQuery.toLowerCase());

      if (!matchesSearch) return false;

      const currentStatus = attendanceMap[s.id] || 'PRESENT';

      if (filterMode === 'SHORTAGE') {
        return s.attendancePct < 75.0;
      }
      if (filterMode === 'ABSENT') {
        return currentStatus === 'ABSENT';
      }
      if (filterMode === 'PRESENT') {
        return currentStatus === 'PRESENT';
      }

      return true;
    });
  }, [roster, searchQuery, filterMode, attendanceMap]);

  // Submit batch attendance (handles initial recording or in-place edit)
  const handleSubmitBatch = async (forceUpdate = false) => {
    if (roster.length === 0) return;

    setIsSubmitting(true);
    setErrorMessage(null);
    setLastSubmitMessage(null);

    const records: AttendanceBatchRecord[] = roster.map((s) => ({
      studentId: s.id,
      status: attendanceMap[s.id] || 'PRESENT',
    }));

    try {
      const res = await FacultyService.submitAttendanceBatch(
        course.id,
        date,
        records,
        forceUpdate || isExistingRecord
      );
      setIsExistingRecord(true);
      setLastSubmitMessage(
        res.isUpdated
          ? `Attendance updated successfully for ${date} (${stats.present} present, ${stats.absent} absent).`
          : `Batch attendance recorded: ${res.markedCount} marked (${stats.present} present, ${stats.absent} absent). ${
              res.newlyShortlistedCount > 0
                ? `${res.newlyShortlistedCount} student(s) currently in condonation zone (<75%).`
                : 'All attendees within safe bounds.'
            }`
      );
      showToast(res.isUpdated ? 'Attendance updated successfully' : 'Batch attendance successfully posted', 'success');
      if (onAttendanceSubmitted) {
        onAttendanceSubmitted();
      }
    } catch (err: any) {
      if (err.status === 409 || err.code === 'ATTENDANCE_EXISTS' || err.canEdit) {
        setIsExistingRecord(true);
        setErrorMessage(
          `Attendance for ${course.code} on ${date} is already saved in the database. You can modify student statuses and click "Update Saved Attendance" below.`
        );
        showToast(`Existing record found for ${date}`, 'info');
      } else {
        const msg = err.message || 'Failed to submit batch attendance';
        setErrorMessage(msg);
        showToast(msg, 'error');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header bar: Title, Date Picker & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--color-border)]">
        <div>
          <div className="flex items-center space-x-2">
            <UserCheck className="h-4 w-4 text-[#10B981]" />
            <h3 className="text-sm font-bold text-[var(--color-text-primary)] font-mono">
              Fast Attendance Register
            </h3>
            <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[#3B82F6]/15 border border-[#3B82F6]/30 text-[#3B82F6]">
              {course.code}
            </span>
          </div>
          <p className="text-xs text-[var(--color-text-secondary)] font-mono mt-0.5">
            1-click attendance orchestration with duplicate-date guard &amp; live AICTE 75% counter
          </p>
        </div>

        {/* Date Selector & Mode Indicator */}
        <div className="flex flex-wrap items-center gap-2">
          {isExistingRecord && (
            <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-[#3B82F6]/10 border border-[#3B82F6]/30 text-[#3B82F6] text-xs font-mono">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>Editing Saved Attendance</span>
            </div>
          )}
          <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs font-mono">
            <Calendar className="h-3.5 w-3.5 text-[#3B82F6]" />
            <span className="text-[var(--color-text-secondary)]">Lecture Date:</span>
            <input
              data-testid="attendance-date-input"
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setErrorMessage(null);
                setLastSubmitMessage(null);
              }}
              className="bg-transparent text-[var(--color-text-primary)] font-bold focus:outline-none cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Live Telemetry KPI Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)]">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-[var(--color-text-secondary)] uppercase">Enrolled</span>
            <span className="h-2 w-2 rounded-full bg-[#3B82F6]" />
          </div>
          <p className="text-lg font-bold font-mono text-[var(--color-text-primary)] tabular-nums mt-1">
            {stats.total}
          </p>
        </div>

        <div className="p-3 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)]">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-[var(--color-text-secondary)] uppercase">Present</span>
            <span className="h-2 w-2 rounded-full bg-[#10B981]" />
          </div>
          <p className="text-lg font-bold font-mono text-[#10B981] tabular-nums mt-1">
            {stats.present} <span className="text-xs font-normal text-[var(--color-text-secondary)]">({stats.total > 0 ? Math.round((stats.present / stats.total) * 100) : 0}%)</span>
          </p>
        </div>

        <div className="p-3 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)]">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-[var(--color-text-secondary)] uppercase">Absent</span>
            <span className="h-2 w-2 rounded-full bg-[#EF4444]" />
          </div>
          <p className="text-lg font-bold font-mono text-[#EF4444] tabular-nums mt-1">
            {stats.absent}
          </p>
        </div>

        <div className="p-3 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)]">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-[var(--color-text-secondary)] uppercase">Shortage (&lt;75%)</span>
            <ShieldAlert className="h-3.5 w-3.5 text-[#F59E0B]" />
          </div>
          <p className="text-lg font-bold font-mono text-[#F59E0B] tabular-nums mt-1">
            {stats.shortageCount} <span className="text-xs font-normal text-[var(--color-text-secondary)]">Students</span>
          </p>
        </div>
      </div>

      {/* Control Strip: 1-Click "Mark All Present", "Mark All Absent", Filters */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)]">
        <div className="flex items-center space-x-2">
          <button
            data-testid="mark-all-present-btn"
            onClick={handleMarkAllPresent}
            className="px-3 py-1.5 rounded-lg bg-[#10B981] hover:bg-[#10B981]/90 text-black text-xs font-mono font-bold transition-colors flex items-center space-x-1.5 shadow-sm"
          >
            <UserCheck className="h-3.5 w-3.5" />
            <span>Mark All Present</span>
          </button>

          <button
            data-testid="mark-all-absent-btn"
            onClick={handleMarkAllAbsent}
            className="px-3 py-1.5 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border)] hover:bg-[#EF4444]/15 hover:text-[#EF4444] hover:border-[#EF4444]/30 text-[var(--color-text-secondary)] text-xs font-mono font-medium transition-colors flex items-center space-x-1.5"
          >
            <UserX className="h-3.5 w-3.5" />
            <span>Mark All Absent</span>
          </button>
        </div>

        {/* Filter Chips & Search */}
        <div className="flex items-center space-x-2">
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-[var(--color-text-muted)] absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Search student or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-1 text-xs font-mono rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:outline-none focus:border-[#10B981] w-44"
            />
          </div>

          <div className="flex items-center space-x-1">
            {(['ALL', 'SHORTAGE', 'ABSENT', 'PRESENT'] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setFilterMode(mode)}
                className={`px-2 py-1 rounded text-[10px] font-mono font-semibold transition-colors ${
                  filterMode === mode
                    ? 'bg-[#3B82F6]/20 text-[#3B82F6] border border-[#3B82F6]/40'
                    : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                }`}
              >
                {mode === 'SHORTAGE' ? '<75%' : mode}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Success / Error Notification Strips */}
      {errorMessage && (
        <div data-testid="attendance-error-message" className="p-3 rounded-xl bg-[#EF4444]/10 border border-[#EF4444]/30 flex items-start space-x-2.5 text-xs font-mono text-[#EF4444] animate-fade-in">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-bold">Duplicate or Invalid Submission</p>
            <p className="text-[11px] opacity-90 mt-0.5">{errorMessage}</p>
          </div>
        </div>
      )}

      {lastSubmitMessage && (
        <div data-testid="attendance-success-message" className="p-3 rounded-xl bg-[#10B981]/10 border border-[#10B981]/30 flex items-start space-x-2.5 text-xs font-mono text-[#10B981] animate-fade-in">
          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-bold">Attendance Verified &amp; Saved to Database</p>
            <p className="text-[11px] opacity-90 mt-0.5">{lastSubmitMessage}</p>
          </div>
        </div>
      )}

      {/* Student Roster Table */}
      <div className="rounded-xl border border-[var(--color-border)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="bg-[var(--color-surface-secondary)] border-b border-[var(--color-border)] text-[var(--color-text-secondary)]">
                <th className="py-2.5 px-3">Student Name &amp; ID</th>
                <th className="py-2.5 px-3">Sec</th>
                <th className="py-2.5 px-3">Current Attendance</th>
                <th className="py-2.5 px-3">CIE Score</th>
                <th className="py-2.5 px-3 text-right">Attendance Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {isLoadingRoster ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[var(--color-text-secondary)]">
                    <Loader2 className="h-5 w-5 text-[#10B981] animate-spin inline mr-2" />
                    Loading enrolled student roster...
                  </td>
                </tr>
              ) : filteredRoster.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[var(--color-text-muted)]">
                    No students match the current filter.
                  </td>
                </tr>
              ) : (
                filteredRoster.map((student) => {
                  const currentStatus = attendanceMap[student.id] || 'PRESENT';
                  const isShortage = student.attendancePct < 75.0;

                  return (
                    <tr
                      key={student.id}
                      className={`hover:bg-[var(--color-surface-hover)] transition-colors ${
                        isShortage ? 'bg-[#EF4444]/5' : ''
                      }`}
                    >
                      <td className="py-3 px-3">
                        <div className="flex items-center space-x-2.5">
                          <div className="h-7 w-7 rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border)] flex items-center justify-center font-bold text-[10px] text-[var(--color-text-primary)] shrink-0">
                            {student.fullName.charAt(0)}
                          </div>
                          <div>
                            <p className="font-semibold text-[var(--color-text-primary)] font-sans">
                              {student.fullName}
                            </p>
                            <p className="text-[10px] text-[#3B82F6] tabular-nums">
                              {student.enrollmentId}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-3 text-[var(--color-text-secondary)]">
                        {student.section || 'A'}
                      </td>

                      <td className="py-3 px-3">
                        <div className="flex items-center space-x-2">
                          <span
                            className={`font-bold tabular-nums ${
                              isShortage ? 'text-[#EF4444]' : 'text-[#10B981]'
                            }`}
                          >
                            {student.attendancePct.toFixed(1)}%
                          </span>
                          <span
                            className={`px-1.5 py-0.2 rounded text-[9px] font-semibold border ${
                              isShortage
                                ? 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30'
                                : 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30'
                            }`}
                          >
                            {isShortage ? 'CONDONATION' : 'SAFE'}
                          </span>
                        </div>
                      </td>

                      <td className="py-3 px-3 tabular-nums">
                        <span
                          className={`font-semibold ${
                            student.cieScore < 25 ? 'text-[#EF4444]' : 'text-[var(--color-text-primary)]'
                          }`}
                        >
                          {student.cieScore} / 50
                        </span>
                      </td>

                      {/* Interactive 3-way Status Toggle */}
                      <td className="py-3 px-3 text-right">
                        <div className="inline-flex items-center rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border)] p-0.5">
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(student.id, 'PRESENT')}
                            className={`px-2.5 py-1 rounded text-[10px] font-bold transition-all flex items-center space-x-1 ${
                              currentStatus === 'PRESENT'
                                ? 'bg-[#10B981] text-black shadow-sm'
                                : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                            }`}
                          >
                            <Check className="h-3 w-3" />
                            <span>Present</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleStatus(student.id, 'ABSENT')}
                            className={`px-2.5 py-1 rounded text-[10px] font-bold transition-all flex items-center space-x-1 ${
                              currentStatus === 'ABSENT'
                                ? 'bg-[#EF4444] text-white shadow-sm'
                                : 'text-[var(--color-text-secondary)] hover:text-[#EF4444]'
                            }`}
                          >
                            <XCircle className="h-3 w-3" />
                            <span>Absent</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleStatus(student.id, 'EXCUSED')}
                            className={`px-2 py-1 rounded text-[10px] font-bold transition-all ${
                              currentStatus === 'EXCUSED'
                                ? 'bg-[#F59E0B] text-black shadow-sm'
                                : 'text-[var(--color-text-secondary)] hover:text-[#F59E0B]'
                            }`}
                          >
                            <span>Excused</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom Sticky Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-[var(--color-border)]">
        <div className="text-xs font-mono text-[var(--color-text-secondary)] flex items-center space-x-2">
          <span>Target: {roster.length} students</span>
          <span>•</span>
          <span className="text-[#10B981] font-semibold">{stats.present} Present</span>
          <span>•</span>
          <span className="text-[#EF4444] font-semibold">{stats.absent} Absent</span>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => {
              handleMarkAllPresent();
              setDate(new Date().toISOString().split('T')[0]);
            }}
            className="px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors flex items-center space-x-1.5"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>

          <button
            data-testid="submit-batch-attendance-btn"
            onClick={() => handleSubmitBatch(isExistingRecord)}
            disabled={isSubmitting || roster.length === 0}
            className={`px-5 py-2 rounded-xl text-xs font-mono font-bold transition-colors flex items-center space-x-2 disabled:opacity-50 shadow-md ${
              isExistingRecord
                ? 'bg-[#3B82F6] hover:bg-[#2563EB] text-white'
                : 'bg-[#10B981] hover:bg-[#059669] text-white'
            }`}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>{isExistingRecord ? 'Updating Attendance...' : 'Recording in SQLite...'}</span>
              </>
            ) : (
              <>
                <Check className="h-4 w-4" />
                <span>
                  {isExistingRecord
                    ? `Update Saved Attendance (${date})`
                    : `Submit Batch Attendance (${date})`}
                </span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
