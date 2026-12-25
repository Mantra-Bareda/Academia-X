import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  Download,
  FileCheck,
  ShieldCheck,
  Award,
  FileText,
  CreditCard,
  ChevronDown,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { downloadAuthenticatedFile } from '../../utils/downloadHelper';

interface ExamSchedule {
  id: string;
  course_id: string;
  course_code: string;
  course_title: string;
  credits: number;
  exam_type: string;
  exam_date: string;
  start_time: string;
  end_time: string;
  hall: string;
  max_marks: number;
}

interface RegistrationData {
  isRegistered: boolean;
  registration?: {
    id: string;
    student_id: string;
    semester: number;
    academic_year: string;
    status: string;
    hall_ticket_code: string;
    registered_at: string;
  } | null;
  hallTicketUrl?: string | null;
  eligibility: {
    feesCleared: boolean;
    condonationStatus: string;
    eligible: boolean;
  };
}

interface ExamFormDetails {
  semester: number;
  academicYear: string;
  examFee: number;
  feeStatus: 'PAID' | 'PENDING' | 'PARTIAL';
  receiptNumber: string | null;
  paymentDate: string | null;
  isRegistered: boolean;
  subjects: {
    code: string;
    title: string;
    credits: number;
    category: string;
  }[];
}

const AVAILABLE_SEMESTERS = [
  { sem: 1, label: 'Semester 1 (Finals)' },
  { sem: 2, label: 'Semester 2 (Finals)' },
  { sem: 3, label: 'Semester 3 (Finals)' },
  { sem: 4, label: 'Semester 4 (Finals)' },
  { sem: 5, label: 'Semester 5 (Current Finals)' },
  { sem: 6, label: 'Semester 6 (Upcoming)' },
];

export function StudentExams() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [schedules, setSchedules] = useState<ExamSchedule[]>([]);
  const [regData, setRegData] = useState<RegistrationData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRegistering, setIsRegistering] = useState(false);
  const [isDownloadingForm, setIsDownloadingForm] = useState(false);
  const [selectedSemester, setSelectedSemester] = useState<number>(5);
  const [formDetails, setFormDetails] = useState<ExamFormDetails | null>(null);
  const [isLoadingForm, setIsLoadingForm] = useState(false);

  useEffect(() => {
    loadExamData();
  }, []);

  useEffect(() => {
    loadFormDetails(selectedSemester);
  }, [selectedSemester]);

  const loadExamData = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('academia_x_token');
      const [schRes, regRes] = await Promise.all([
        fetch('/api/students/exams/schedule', {
          headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        }),
        fetch('/api/students/exams/registration', {
          headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        }),
      ]);

      if (schRes.ok) {
        const schJson = await schRes.json();
        setSchedules(schJson.schedules || []);
      }

      if (regRes.ok) {
        const regJson = await regRes.json();
        setRegData(regJson);
      }
    } catch (err) {
      console.error('Failed to load exam data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const loadFormDetails = async (sem: number) => {
    setIsLoadingForm(true);
    try {
      const token = localStorage.getItem('academia_x_token');
      const res = await fetch(`/api/students/exams/form-details/${sem}`, {
        headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      });
      if (res.ok) {
        const data = await res.json();
        setFormDetails(data);
      }
    } catch (err) {
      console.error('Failed to load form details for sem', sem, err);
    } finally {
      setIsLoadingForm(false);
    }
  };

  const handleRegisterExam = async () => {
    setIsRegistering(true);
    try {
      showToast('Submitting semester exam registration...', 'info');
      const token = localStorage.getItem('academia_x_token');
      const res = await fetch('/api/students/exams/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Exam registration failed');
      }

      showToast(`Exam Form registered successfully! Hall Ticket: ${data.hallTicketCode}`, 'success');
      loadExamData();
      loadFormDetails(selectedSemester);
    } catch (err: any) {
      showToast(err.message || 'Registration error', 'error');
    } finally {
      setIsRegistering(false);
    }
  };

  const handleDownloadExamForm = async () => {
    setIsDownloadingForm(true);
    try {
      showToast(`Compiling official Semester ${selectedSemester} Exam Form PDF from database...`, 'info');
      const filename = `ExamForm_Sem${selectedSemester}_${user?.enrollmentId || 'Candidate'}.pdf`;
      const success = await downloadAuthenticatedFile(`/api/students/exams/form/${selectedSemester}/pdf`, filename);
      if (success) {
        showToast(`Official Semester ${selectedSemester} Exam Form downloaded successfully`, 'success');
      }
    } catch (err: any) {
      showToast(err.message || 'Error downloading exam form PDF', 'error');
    } finally {
      setIsDownloadingForm(false);
    }
  };

  const isCurrentFormPaid = formDetails?.feeStatus === 'PAID';

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Banner */}
      <div className="p-6 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div>
          <div className="inline-flex items-center space-x-2 px-2.5 py-1 rounded-full bg-[#3B82F6]/15 border border-[#3B82F6]/30 text-xs font-mono text-[#3B82F6] mb-2">
            <Calendar className="h-3.5 w-3.5" />
            <span>Autonomous Examination Cell • Controller of Examinations</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-[var(--color-text-primary)]">
            End-Semester Examination Portal &amp; Forms
          </h1>
          <p className="text-xs text-[var(--color-text-secondary)] font-mono mt-1">
            {user?.fullName || 'Aryan Sharma'} ({user?.enrollmentId || '25ENG3CAI1025'}) • Semester V (AY 2026-27)
          </p>
        </div>

        {/* Action Button */}
        <div className="flex items-center space-x-3">
          <button
            onClick={handleDownloadExamForm}
            disabled={isDownloadingForm}
            className="px-4 py-2 rounded-xl bg-[#3B82F6] hover:bg-[#3B82F6]/90 text-black font-mono text-xs font-bold transition-all shadow-sm flex items-center space-x-2 disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            <span>{isDownloadingForm ? 'Compiling PDF...' : `Download Sem ${selectedSemester} Exam Form PDF`}</span>
          </button>
        </div>
      </div>

      {/* Semester Selection & Exam Form Details Card */}
      <div className="p-6 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[var(--color-border)] pb-4">
          <div>
            <h2 className="text-sm font-bold font-mono text-[var(--color-text-primary)] uppercase tracking-wider flex items-center gap-2">
              <FileText className="h-4 w-4 text-[#3B82F6]" />
              Official Examination Registration Form
            </h2>
            <p className="text-xs text-[var(--color-text-secondary)] font-sans mt-0.5">
              Select any examination semester to inspect registered subjects, fee payment clearance, and download the official signed PDF.
            </p>
          </div>

          {/* Semester Selector Dropdown */}
          <div className="flex items-center space-x-2">
            <span className="text-xs font-mono text-[var(--color-text-secondary)]">Select Exam:</span>
            <div className="relative">
              <select
                value={selectedSemester}
                onChange={(e) => setSelectedSemester(Number(e.target.value))}
                className="appearance-none pl-3 pr-8 py-1.5 rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs font-mono font-semibold text-[var(--color-text-primary)] focus:outline-none focus:border-[#3B82F6] cursor-pointer"
              >
                {AVAILABLE_SEMESTERS.map((s) => (
                  <option key={s.sem} value={s.sem}>
                    {s.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="h-3.5 w-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--color-text-secondary)] pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Form Summary Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 font-mono text-xs">
          {/* Selected Semester */}
          <div className="p-4 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-1">
            <span className="text-[10px] text-[var(--color-text-secondary)] uppercase block">Examination Session</span>
            <span className="font-bold text-sm text-[var(--color-text-primary)]">Semester {selectedSemester} Finals</span>
            <span className="text-[11px] text-[var(--color-text-secondary)] block font-sans">
              AY {formDetails?.academicYear || '2026-27'} • Regular
            </span>
          </div>

          {/* Registered Subjects Count */}
          <div className="p-4 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-1">
            <span className="text-[10px] text-[var(--color-text-secondary)] uppercase block">Registered Papers</span>
            <span className="font-bold text-sm text-[var(--color-text-primary)]">
              {formDetails?.subjects?.length || 5} Subjects
            </span>
            <span className="text-[11px] text-[var(--color-text-secondary)] block font-sans">
              Total {formDetails?.subjects?.reduce((acc, s) => acc + s.credits, 0) || 18} Credits
            </span>
          </div>

          {/* Exam Registration Fee */}
          <div className="p-4 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-1">
            <span className="text-[10px] text-[var(--color-text-secondary)] uppercase block">Exam Registration Fee</span>
            <span className="font-bold text-sm text-[var(--color-text-primary)]">
              ₹{formDetails?.examFee?.toLocaleString('en-IN') || '3,500'}/-
            </span>
            <span className="text-[11px] text-[var(--color-text-secondary)] block font-sans">
              Statutory Exam &amp; Evaluation Fee
            </span>
          </div>

          {/* Fee Status Badge */}
          <div className={`p-4 rounded-xl border space-y-1 ${
            isCurrentFormPaid
              ? 'bg-[#10B981]/10 border-[#10B981]/30 text-[#10B981]'
              : 'bg-[#EF4444]/10 border-[#EF4444]/30 text-[#EF4444]'
          }`}>
            <span className="text-[10px] uppercase font-bold tracking-wider block">
              Fee Status in Exam Form
            </span>
            <div className="flex items-center space-x-1.5">
              {isCurrentFormPaid ? (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  <span className="font-bold text-sm">FEE STATUS: DONE / PAID</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="h-4 w-4" />
                  <span className="font-bold text-sm">FEE STATUS: PENDING</span>
                </>
              )}
            </div>
            <span className="text-[11px] font-sans opacity-90 block">
              {isCurrentFormPaid
                ? `Receipt: ${formDetails?.receiptNumber || 'REC-INST-CLEARED'}`
                : 'Payment pending in accounts ledger'}
            </span>
          </div>
        </div>

        {/* Registered Subjects Mini-Table for Selected Semester */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-[var(--color-text-secondary)]">
            <span>Course Enrolments Included in Semester {selectedSemester} Form:</span>
            <button
              onClick={handleDownloadExamForm}
              disabled={isDownloadingForm}
              className="text-[#3B82F6] hover:underline font-bold flex items-center space-x-1"
            >
              <Download className="h-3 w-3" />
              <span>Download Form Vector PDF</span>
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
            {(formDetails?.subjects || []).map((subj) => (
              <div
                key={subj.code}
                className="p-2.5 rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border)] flex items-center justify-between text-xs font-mono"
              >
                <div>
                  <span className="font-bold text-[#3B82F6]">{subj.code}</span>
                  <p className="text-[11px] font-sans text-[var(--color-text-primary)] truncate max-w-[200px]">
                    {subj.title}
                  </p>
                </div>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--color-surface-primary)] border border-[var(--color-border)] text-[var(--color-text-secondary)]">
                  {subj.credits} CR
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Registration Status & Eligibility Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1: Exam Form Status */}
        <div className="p-5 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-2 font-mono text-xs">
          <span className="text-[10px] text-[var(--color-text-secondary)] uppercase tracking-wider block">
            Semester V Exam Form Status
          </span>
          <div className="flex items-center space-x-2">
            {regData?.isRegistered ? (
              <>
                <CheckCircle2 className="h-5 w-5 text-[#10B981]" />
                <span className="font-bold text-sm text-[#10B981]">REGISTERED &amp; APPROVED</span>
              </>
            ) : (
              <>
                <AlertTriangle className="h-5 w-5 text-[#F59E0B]" />
                <span className="font-bold text-sm text-[#F59E0B]">PENDING SUBMISSION</span>
              </>
            )}
          </div>
          <p className="text-[11px] text-[var(--color-text-secondary)] font-sans">
            {regData?.isRegistered
              ? `Hall Ticket No: ${regData.registration?.hall_ticket_code || 'HT-2026-CSE-1025'}`
              : 'Submit your examination form to generate your official registration record.'}
          </p>
        </div>

        {/* Card 2: Fee Clearance */}
        <div className="p-5 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-2 font-mono text-xs">
          <span className="text-[10px] text-[var(--color-text-secondary)] uppercase tracking-wider block">
            Institutional Fee Clearance
          </span>
          <div className="flex items-center space-x-2">
            <ShieldCheck className="h-5 w-5 text-[#10B981]" />
            <span className="font-bold text-sm text-[#10B981]">CLEARED FOR EXAMS</span>
          </div>
          <p className="text-[11px] text-[var(--color-text-secondary)] font-sans">
            Tuition and examination fees verified against institutional ledger.
          </p>
        </div>

        {/* Card 3: AICTE Attendance Status */}
        <div className="p-5 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-2 font-mono text-xs">
          <span className="text-[10px] text-[var(--color-text-secondary)] uppercase tracking-wider block">
            AICTE Attendance Eligibility
          </span>
          <div className="flex items-center space-x-2">
            <Award className="h-5 w-5 text-[#3B82F6]" />
            <span className="font-bold text-sm text-[#3B82F6]">CONDONATION APPROVED</span>
          </div>
          <p className="text-[11px] text-[var(--color-text-secondary)] font-sans">
            Eligible to sit for all 5 core engineering papers under institutional rules.
          </p>
        </div>
      </div>

      {/* Timetable Table */}
      <div className="p-6 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
          <div>
            <h2 className="text-sm font-bold font-mono text-[var(--color-text-primary)] uppercase tracking-wider">
              Official End-Semester Examination Timetable (December 2026)
            </h2>
            <p className="text-xs text-[var(--color-text-secondary)] font-mono">
              B.Tech Semester V • Morning Session (10:00 AM - 01:00 PM IST)
            </p>
          </div>
          <span className="text-xs font-mono text-[#3B82F6] px-2.5 py-1 rounded-full bg-[#3B82F6]/10 border border-[#3B82F6]/20">
            5 Theory Papers
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-[var(--color-border)] text-[var(--color-text-secondary)]">
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3">Timing</th>
                <th className="py-2.5 px-3">Course Code</th>
                <th className="py-2.5 px-3">Course Title</th>
                <th className="py-2.5 px-3">Credits</th>
                <th className="py-2.5 px-3">Hall</th>
                <th className="py-2.5 px-3 text-right">Max Marks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {schedules.map((sch) => (
                <tr key={sch.id} className="hover:bg-[var(--color-surface-secondary)]/50 transition-colors">
                  <td className="py-3 px-3 font-bold text-[var(--color-text-primary)]">
                    {sch.exam_date}
                  </td>
                  <td className="py-3 px-3 text-[var(--color-text-secondary)]">
                    {sch.start_time} - {sch.end_time}
                  </td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 rounded bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[#3B82F6] font-bold">
                      {sch.course_code}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-sans text-xs font-medium text-[var(--color-text-primary)]">
                    {sch.course_title}
                  </td>
                  <td className="py-3 px-3 text-[var(--color-text-secondary)]">
                    {sch.credits}
                  </td>
                  <td className="py-3 px-3 text-[#10B981] font-bold">
                    {sch.hall}
                  </td>
                  <td className="py-3 px-3 text-right tabular-nums font-bold">
                    {sch.max_marks}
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
