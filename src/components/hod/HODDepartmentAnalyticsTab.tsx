import React, { useState, useEffect } from 'react';
import {
  Users,
  CreditCard,
  FileCheck,
  TrendingUp,
  Award,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  BookOpen,
  Filter,
  DollarSign,
  Layers,
  ChevronDown,
} from 'lucide-react';
import { HODService } from '../../services/hodService';
import { useToast } from '../../context/ToastContext';

export function HODDepartmentAnalyticsTab() {
  const { showToast } = useToast();
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedYearFilter, setSelectedYearFilter] = useState('ALL');

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    setIsLoading(true);
    try {
      const res = await HODService.getDepartmentAnalytics();
      setData(res);
    } catch (err: any) {
      showToast(err.message || 'Failed to load department analytics', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const summary = data?.summary || {
    totalStudents: 0,
    totalFaculty: 0,
    totalCourses: 0,
    totalPendingFees: 0,
    totalPendingExamForms: 0,
  };

  const yearBreakdown = data?.yearBreakdown || [];
  const subjectBreakdown = data?.subjectBreakdown || [];
  const pendingStudents = data?.pendingStudents || [];

  const filteredSubjects = selectedYearFilter === 'ALL'
    ? subjectBreakdown
    : subjectBreakdown.filter((s: any) => s.yearLabel.toLowerCase().includes(`year ${selectedYearFilter}`.toLowerCase()));

  return (
    <div className="space-y-6 animate-fade-in font-mono text-xs">
      {/* 1. Header Banner & Quick Counters */}
      <div className="p-6 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[var(--color-border)] pb-4">
          <div>
            <div className="flex items-center space-x-2 text-[#10B981] mb-1">
              <Layers className="h-4 w-4" />
              <span className="font-bold uppercase tracking-wider text-xs">
                Department Academic &amp; Administrative Governance
              </span>
            </div>
            <h2 className="text-lg font-bold font-sans text-[var(--color-text-primary)]">
              {data?.department || 'Computer Science & Engineering'} • Executive Overview
            </h2>
            <p className="text-xs text-[var(--color-text-secondary)] font-sans mt-0.5">
              Live telemetry tracking student strength by year, fee clearance status, exam form submission, and subject CIE averages.
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <span className="px-3 py-1.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs text-[var(--color-text-primary)] font-bold">
              {summary.totalStudents} Active Students
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs text-[#3B82F6] font-bold">
              {summary.totalCourses} Department Courses
            </span>
          </div>
        </div>

        {/* 4 Summary Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Total Students */}
          <div className="p-4 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-1">
            <span className="text-[10px] text-[var(--color-text-secondary)] uppercase block">Department Students</span>
            <span className="font-bold text-2xl text-[var(--color-text-primary)] tabular-nums">
              {summary.totalStudents}
            </span>
            <span className="text-[11px] text-[var(--color-text-secondary)] font-sans block">
              Enrolled across 4 B.Tech years
            </span>
          </div>

          {/* Card 2: Faculty Strength */}
          <div className="p-4 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-1">
            <span className="text-[10px] text-[var(--color-text-secondary)] uppercase block">Faculty Strength</span>
            <span className="font-bold text-2xl text-[#3B82F6] tabular-nums">
              {summary.totalFaculty}
            </span>
            <span className="text-[11px] text-[var(--color-text-secondary)] font-sans block">
              Professors &amp; Assistant Professors
            </span>
          </div>

          {/* Card 3: Pending Fees */}
          <div className="p-4 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-1">
            <span className="text-[10px] text-[var(--color-text-secondary)] uppercase block">Fee Clearance Dues</span>
            <span className={`font-bold text-2xl tabular-nums ${summary.totalPendingFees > 0 ? 'text-[#EF4444]' : 'text-[#10B981]'}`}>
              {summary.totalPendingFees} Students
            </span>
            <span className="text-[11px] text-[var(--color-text-secondary)] font-sans block">
              Students with outstanding fee balances
            </span>
          </div>

          {/* Card 4: Pending Exam Forms */}
          <div className="p-4 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-1">
            <span className="text-[10px] text-[var(--color-text-secondary)] uppercase block">Pending Exam Forms</span>
            <span className={`font-bold text-2xl tabular-nums ${summary.totalPendingExamForms > 0 ? 'text-[#F59E0B]' : 'text-[#10B981]'}`}>
              {summary.totalPendingExamForms} Students
            </span>
            <span className="text-[11px] text-[var(--color-text-secondary)] font-sans block">
              Forms awaiting exam fee or submission
            </span>
          </div>
        </div>
      </div>

      {/* 2. Year-Wise Cohort Academic & Fee Overview Table */}
      <div className="p-6 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
          <div className="flex items-center space-x-2">
            <Calendar className="h-4 w-4 text-[#10B981]" />
            <h3 className="font-bold uppercase tracking-wider text-xs text-[var(--color-text-primary)]">
              Year-Wise Department Performance &amp; Fee Telemetry
            </h3>
          </div>
          <span className="text-[11px] text-[var(--color-text-secondary)]">
            4-Year Cohort Breakdown
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--color-border)] text-[var(--color-text-secondary)] uppercase text-[10px]">
                <th className="py-2.5 px-3">Academic Cohort</th>
                <th className="py-2.5 px-3 text-center">Student Strength</th>
                <th className="py-2.5 px-3 text-center">Avg CIE Marks</th>
                <th className="py-2.5 px-3 text-center">Avg Attendance</th>
                <th className="py-2.5 px-3 text-center">Pending Tuition Fees</th>
                <th className="py-2.5 px-3 text-right">Pending Exam Forms</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {yearBreakdown.map((y: any) => (
                <tr key={y.yearLabel} className="hover:bg-[var(--color-surface-secondary)]/50 transition-colors">
                  <td className="py-3 px-3 font-bold text-[var(--color-text-primary)]">
                    {y.yearLabel}
                  </td>
                  <td className="py-3 px-3 text-center tabular-nums font-semibold">
                    {y.totalStudents} students
                  </td>
                  <td className="py-3 px-3 text-center tabular-nums font-bold text-[#10B981]">
                    {y.avgCie} / 50
                  </td>
                  <td className="py-3 px-3 text-center tabular-nums font-bold">
                    <span className={y.avgAttendance >= 75 ? 'text-[#10B981]' : 'text-[#F59E0B]'}>
                      {y.avgAttendance}%
                    </span>
                  </td>
                  <td className="py-3 px-3 text-center tabular-nums">
                    {y.pendingFeesCount > 0 ? (
                      <span className="px-2 py-0.5 rounded bg-[#EF4444]/10 text-[#EF4444] font-bold">
                        {y.pendingFeesCount} Pending
                      </span>
                    ) : (
                      <span className="text-[#10B981] font-bold">✓ Cleared</span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-right tabular-nums">
                    {y.pendingExamFormsCount > 0 ? (
                      <span className="px-2 py-0.5 rounded bg-[#F59E0B]/10 text-[#F59E0B] font-bold">
                        {y.pendingExamFormsCount} Due
                      </span>
                    ) : (
                      <span className="text-[#10B981] font-bold">✓ 100% Registered</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Subject-Wise / Course-Wise Department Evaluation Breakdown */}
      <div className="p-6 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--color-border)] pb-3">
          <div className="flex items-center space-x-2">
            <BookOpen className="h-4 w-4 text-[#3B82F6]" />
            <h3 className="font-bold uppercase tracking-wider text-xs text-[var(--color-text-primary)]">
              Subject-Wise &amp; Year-Wise CIE Evaluation Results
            </h3>
          </div>

          {/* Year Filter Dropdown */}
          <div className="flex items-center space-x-2">
            <span className="text-[10px] text-[var(--color-text-secondary)] uppercase">Filter Year:</span>
            <select
              value={selectedYearFilter}
              onChange={(e) => setSelectedYearFilter(e.target.value)}
              className="px-2.5 py-1 rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] focus:outline-none focus:border-[#3B82F6]"
            >
              <option value="ALL">All Subjects &amp; Years</option>
              <option value="1">1st Year Subjects</option>
              <option value="2">2nd Year Subjects</option>
              <option value="3">3rd Year Subjects</option>
              <option value="4">4th Year Subjects</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--color-border)] text-[var(--color-text-secondary)] uppercase text-[10px]">
                <th className="py-2.5 px-3">Code</th>
                <th className="py-2.5 px-3">Subject / Course Title</th>
                <th className="py-2.5 px-3">Assigned Faculty</th>
                <th className="py-2.5 px-3 text-center">Semester / Year</th>
                <th className="py-2.5 px-3 text-center">Enrolled</th>
                <th className="py-2.5 px-3 text-center">Avg CIE Marks</th>
                <th className="py-2.5 px-3 text-center">Avg Attendance</th>
                <th className="py-2.5 px-3 text-right">At-Risk (&lt;25)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {filteredSubjects.map((s: any) => (
                <tr key={s.courseId} className="hover:bg-[var(--color-surface-secondary)]/50 transition-colors">
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 rounded bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[#3B82F6] font-bold">
                      {s.courseCode}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-sans font-medium text-[var(--color-text-primary)]">
                    {s.courseTitle}
                  </td>
                  <td className="py-3 px-3 text-[var(--color-text-secondary)]">
                    {s.facultyName || 'Faculty Instructor'}
                  </td>
                  <td className="py-3 px-3 text-center">
                    <span className="text-[11px] font-bold">
                      Sem {s.semester} ({s.yearLabel})
                    </span>
                  </td>
                  <td className="py-3 px-3 text-center tabular-nums">
                    {s.enrolledStudents} students
                  </td>
                  <td className="py-3 px-3 text-center tabular-nums font-bold text-[#10B981]">
                    {s.avgCieMarks} / 50
                  </td>
                  <td className="py-3 px-3 text-center tabular-nums font-bold">
                    <span className={s.avgAttendancePct >= 75 ? 'text-[#10B981]' : 'text-[#EF4444]'}>
                      {s.avgAttendancePct}%
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right tabular-nums">
                    {s.atRiskCieCount > 0 ? (
                      <span className="px-2 py-0.5 rounded bg-[#EF4444]/10 text-[#EF4444] font-bold">
                        {s.atRiskCieCount} at risk
                      </span>
                    ) : (
                      <span className="text-[#10B981] font-bold">None</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. Action Queue: Students with Pending Fees or Exam Form Dues */}
      <div className="p-6 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="h-4 w-4 text-[#F59E0B]" />
            <h3 className="font-bold uppercase tracking-wider text-xs text-[var(--color-text-primary)]">
              Administrative Action Queue: Pending Fees &amp; Exam Forms
            </h3>
          </div>
          <span className="text-[11px] text-[var(--color-text-secondary)]">
            {pendingStudents.length} Students Requiring Clearance
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--color-border)] text-[var(--color-text-secondary)] uppercase text-[10px]">
                <th className="py-2.5 px-3">Student Name</th>
                <th className="py-2.5 px-3">Enrollment ID</th>
                <th className="py-2.5 px-3 text-center">Semester &amp; Section</th>
                <th className="py-2.5 px-3 text-center">Tuition Fee Status</th>
                <th className="py-2.5 px-3 text-center">Exam Fee Due</th>
                <th className="py-2.5 px-3 text-right">Exam Form Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {pendingStudents.map((st: any) => (
                <tr key={st.id} className="hover:bg-[var(--color-surface-secondary)]/50 transition-colors">
                  <td className="py-3 px-3 font-bold text-[var(--color-text-primary)]">
                    {st.fullName}
                  </td>
                  <td className="py-3 px-3 font-mono text-[#3B82F6]">
                    {st.enrollmentId}
                  </td>
                  <td className="py-3 px-3 text-center">
                    Sem {st.semester} - Sec {st.section}
                  </td>
                  <td className="py-3 px-3 text-center">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      st.feeStatus === 'PAID'
                        ? 'bg-[#10B981]/10 text-[#10B981]'
                        : 'bg-[#EF4444]/10 text-[#EF4444]'
                    }`}>
                      {st.feeStatus}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-center tabular-nums font-bold text-[var(--color-text-primary)]">
                    ₹{st.examFee.toLocaleString('en-IN')}/-
                  </td>
                  <td className="py-3 px-3 text-right">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      st.examFormStatus === 'REGISTERED'
                        ? 'bg-[#10B981]/10 text-[#10B981]'
                        : 'bg-[#F59E0B]/10 text-[#F59E0B]'
                    }`}>
                      {st.examFormStatus === 'REGISTERED' ? 'REGISTERED' : 'PENDING APPROVAL'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
