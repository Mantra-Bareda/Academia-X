import React, { useState, useEffect } from 'react';
import {
  DollarSign,
  TrendingUp,
  Receipt,
  Users,
  AlertTriangle,
  Download,
  CheckCircle2,
  XCircle,
  FileText,
  Send,
  Building,
  Filter,
  Check,
  RefreshCw,
  Award,
  Layers,
  ArrowRight,
  ShieldCheck,
  Sliders,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

interface DepartmentBreakdown {
  department: string;
  totalStudents: number;
  assessedAmount: number;
  collectedAmount: number;
  outstandingAmount: number;
  defaultersCount: number;
  recoveryRate: number;
}

interface Defaulter {
  studentId: string;
  studentName: string;
  enrollmentId: string;
  email: string;
  department: string;
  semester: number;
  totalAmount: number;
  amountPaid: number;
  balanceDue: number;
  daysOverdue: number;
  lateFeePenalty: number;
}

interface Scholarship {
  id: string;
  student_id: string;
  student_name: string;
  enrollment_id: string;
  department: string;
  scholarship_name: string;
  concession_type: string;
  waiver_percentage: number;
  waiver_amount: number;
  status: string;
  applied_at: string;
  remarks?: string;
}

interface LedgerEntry {
  id: string;
  voucher_number: string;
  voucher_type: string;
  voucher_date: string;
  student_name: string;
  enrollment_id: string;
  department: string;
  debit_account: string;
  credit_account: string;
  amount: number;
  narration: string;
  payment_channel: string;
}

export function FinanceHub() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<'overview' | 'defaulters' | 'scholarships' | 'export'>('overview');
  const [loading, setLoading] = useState<boolean>(true);

  // Data states
  const [kpis, setKpis] = useState<any>({
    totalAssessed: 462500,
    totalCollected: 254000,
    totalOutstanding: 208500,
    totalScholarshipsDisbursed: 16250,
    collectionRate: 54.9,
    defaulterCount: 3,
  });
  const [departmentBreakdown, setDepartmentBreakdown] = useState<DepartmentBreakdown[]>([]);
  const [defaulters, setDefaulters] = useState<Defaulter[]>([]);
  const [scholarships, setScholarships] = useState<Scholarship[]>([]);
  const [recentLedger, setRecentLedger] = useState<LedgerEntry[]>([]);
  const [selectedDeptFilter, setSelectedDeptFilter] = useState<string>('ALL');

  // Reminders dispatch state
  const [isDispatchingReminders, setIsDispatchingReminders] = useState<boolean>(false);
  const [reminderChannel, setReminderChannel] = useState<'WHATSAPP' | 'SMS' | 'EMAIL'>('WHATSAPP');

  const token = localStorage.getItem('academia_x_token');

  const fetchFinanceOverview = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/finance/overview', {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      const data = await res.json();
      if (data.success) {
        setKpis(data.kpis);
        setDepartmentBreakdown(data.departmentBreakdown || []);
        setScholarships(data.pendingScholarships || []);
        setRecentLedger(data.recentLedger || []);
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to fetch financial overview', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchDefaulters = async () => {
    try {
      const url = selectedDeptFilter === 'ALL'
        ? '/api/finance/defaulters'
        : `/api/finance/defaulters?department=${encodeURIComponent(selectedDeptFilter)}`;
      const res = await fetch(url, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      const data = await res.json();
      if (data.success) {
        setDefaulters(data.defaulters || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchFinanceOverview();
    fetchDefaulters();
  }, [selectedDeptFilter]);

  const handleReviewScholarship = async (scholId: string, action: 'APPROVE' | 'VERIFY' | 'REJECT') => {
    try {
      const res = await fetch(`/api/finance/scholarships/${scholId}/review`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          action,
          remarks: `${action} processed by ${user?.fullName || 'Finance Board'}`,
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message, 'success');
        fetchFinanceOverview();
      } else {
        showToast(data.message || 'Action failed', 'error');
      }
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleDispatchReminders = async () => {
    setIsDispatchingReminders(true);
    try {
      const targetIds = defaulters.map((d) => d.studentId);
      const res = await fetch('/api/finance/defaulters/remind', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          studentIds: targetIds,
          channel: reminderChannel,
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message, 'success');
      } else {
        showToast(data.message || 'Failed to dispatch reminders', 'error');
      }
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsDispatchingReminders(false);
    }
  };

  const handleDownloadExport = async (format: 'tally' | 'sap') => {
    try {
      showToast(`Generating ${format.toUpperCase()} export data file...`, 'info');
      const res = await fetch(`/api/finance/export/${format}`, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (!res.ok) throw new Error(`Export failed for ${format}`);

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = format === 'tally' ? 'Tally_Daybook_2026.xml' : 'SAP_FI_Postings_2026.csv';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      showToast(`Successfully downloaded ${format.toUpperCase()} financial export!`, 'success');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in font-sans">
      {/* Top Banner Header */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-[var(--color-surface-secondary)] to-[var(--color-surface-primary)] border border-[var(--color-border)] flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div>
          <div className="flex items-center space-x-2 text-[#10B981] mb-1">
            <DollarSign className="h-5 w-5" />
            <span className="font-mono text-xs font-bold uppercase tracking-wider">
              Institutional Finance &amp; Accounts Hub
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)]">
            Institutional Finance, Tally/SAP Export &amp; Fee Recovery Console
          </h1>
          <p className="text-xs text-[var(--color-text-secondary)] font-mono mt-1">
            Automated fee ledger schedules, merit/means scholarship concessions, daily late fee accruals, and double-entry ERP synchronization.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => handleDownloadExport('tally')}
            className="px-3.5 py-2 rounded-xl bg-[var(--color-surface-secondary)] hover:bg-[var(--color-surface-hover)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] transition-colors flex items-center space-x-1.5"
          >
            <Download className="h-3.5 w-3.5 text-[#3B82F6]" />
            <span>Tally XML</span>
          </button>
          <button
            onClick={() => handleDownloadExport('sap')}
            className="px-3.5 py-2 rounded-xl bg-[var(--color-surface-secondary)] hover:bg-[var(--color-surface-hover)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] transition-colors flex items-center space-x-1.5"
          >
            <Download className="h-3.5 w-3.5 text-[#10B981]" />
            <span>SAP CSV</span>
          </button>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex items-center space-x-2 border-b border-[var(--color-border)] pb-2 overflow-x-auto">
        {[
          { id: 'overview', label: 'Executive Financial KPIs & Recovery' },
          { id: 'defaulters', label: `Defaulter Recovery Desk (${defaulters.length})` },
          { id: 'scholarships', label: `Scholarship & Concession Approvals (${scholarships.length})` },
          { id: 'export', label: 'Tally & SAP ERP Daybook Postings' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2 rounded-xl text-xs font-mono transition-all shrink-0 ${
              activeTab === tab.id
                ? 'bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30 font-bold'
                : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-hover)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: EXECUTIVE FINANCIAL KPIS & RECOVERY */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Top 4 KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-1">
              <span className="text-[10px] font-mono text-[var(--color-text-secondary)] uppercase tracking-wider block">
                Total Assessed Tuition
              </span>
              <span className="text-2xl font-bold font-mono text-[var(--color-text-primary)] tabular-nums block">
                ₹{kpis.totalAssessed?.toLocaleString('en-IN') || '4,62,500'}
              </span>
              <span className="text-[10px] font-mono text-[var(--color-text-secondary)]">
                AY 2026-27 Active Semesters
              </span>
            </div>

            <div className="p-5 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-1">
              <span className="text-[10px] font-mono text-[var(--color-text-secondary)] uppercase tracking-wider block">
                Realized Collections
              </span>
              <span className="text-2xl font-bold font-mono text-[#10B981] tabular-nums block">
                ₹{kpis.totalCollected?.toLocaleString('en-IN') || '2,54,000'}
              </span>
              <span className="text-[10px] font-mono text-[#10B981] font-bold">
                {kpis.collectionRate}% Collection Rate
              </span>
            </div>

            <div className="p-5 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-1">
              <span className="text-[10px] font-mono text-[var(--color-text-secondary)] uppercase tracking-wider block">
                Outstanding Balance
              </span>
              <span className="text-2xl font-bold font-mono text-[#F59E0B] tabular-nums block">
                ₹{kpis.totalOutstanding?.toLocaleString('en-IN') || '2,08,500'}
              </span>
              <span className="text-[10px] font-mono text-[#EF4444]">
                {kpis.defaulterCount} Students with Pending Dues
              </span>
            </div>

            <div className="p-5 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-1">
              <span className="text-[10px] font-mono text-[var(--color-text-secondary)] uppercase tracking-wider block">
                Scholarships Disbursed
              </span>
              <span className="text-2xl font-bold font-mono text-[#3B82F6] tabular-nums block">
                ₹{kpis.totalScholarshipsDisbursed?.toLocaleString('en-IN') || '16,250'}
              </span>
              <span className="text-[10px] font-mono text-[#3B82F6]">
                Institutional Waivers Credited
              </span>
            </div>
          </div>

          {/* Department-wise Fee Recovery Matrix */}
          <div className="p-6 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-4">
            <h2 className="text-sm font-bold font-mono text-[var(--color-text-primary)] uppercase tracking-wider flex items-center space-x-2">
              <Building className="h-4 w-4 text-[#10B981]" />
              <span>Departmental Fee Recovery Matrix &amp; Collection Rates</span>
            </h2>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-[var(--color-border)] text-[var(--color-text-secondary)]">
                    <th className="py-2.5 px-3">Department Branch</th>
                    <th className="py-2.5 px-3">Students</th>
                    <th className="py-2.5 px-3">Assessed (₹)</th>
                    <th className="py-2.5 px-3">Collected (₹)</th>
                    <th className="py-2.5 px-3">Outstanding (₹)</th>
                    <th className="py-2.5 px-3">Defaulters</th>
                    <th className="py-2.5 px-3">Recovery Progress</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {departmentBreakdown.map((d, idx) => (
                    <tr key={idx} className="hover:bg-[var(--color-surface-hover)]">
                      <td className="py-3 px-3 font-semibold text-[var(--color-text-primary)]">{d.department}</td>
                      <td className="py-3 px-3">{d.totalStudents}</td>
                      <td className="py-3 px-3">₹{d.assessedAmount.toLocaleString('en-IN')}</td>
                      <td className="py-3 px-3 font-bold text-[#10B981]">₹{d.collectedAmount.toLocaleString('en-IN')}</td>
                      <td className="py-3 px-3 font-bold text-[#F59E0B]">₹{d.outstandingAmount.toLocaleString('en-IN')}</td>
                      <td className="py-3 px-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          d.defaultersCount > 0 ? 'bg-[#EF4444]/15 text-[#EF4444]' : 'bg-[#10B981]/15 text-[#10B981]'
                        }`}>
                          {d.defaultersCount}
                        </span>
                      </td>
                      <td className="py-3 px-3 w-48">
                        <div className="flex items-center space-x-2">
                          <div className="flex-1 bg-[var(--color-surface-secondary)] h-2 rounded-full overflow-hidden border border-[var(--color-border)]">
                            <div
                              className="bg-[#10B981] h-full rounded-full transition-all"
                              style={{ width: `${Math.min(100, d.recoveryRate)}%` }}
                            />
                          </div>
                          <span className="text-[11px] font-bold text-[var(--color-text-primary)]">{d.recoveryRate}%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: DEFAULTER RECOVERY DESK */}
      {activeTab === 'defaulters' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center space-x-2">
              <Filter className="h-4 w-4 text-[var(--color-text-secondary)]" />
              <span className="text-xs font-mono text-[var(--color-text-secondary)]">Filter Dept:</span>
              <select
                value={selectedDeptFilter}
                onChange={(e) => setSelectedDeptFilter(e.target.value)}
                className="px-3 py-1.5 rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] outline-none"
              >
                <option value="ALL">All Departments</option>
                <option value="Computer Science & Engineering (AI)">CSE (AI)</option>
                <option value="Electronics & Communication Engineering">ECE</option>
                <option value="Mechanical Engineering">Mechanical</option>
                <option value="Civil Engineering">Civil</option>
              </select>
            </div>

            <div className="flex items-center space-x-2">
              <select
                value={reminderChannel}
                onChange={(e) => setReminderChannel(e.target.value as any)}
                className="px-3 py-1.5 rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] outline-none"
              >
                <option value="WHATSAPP">WhatsApp Notice</option>
                <option value="SMS">SMS Gateway</option>
                <option value="EMAIL">Official Email</option>
              </select>
              <button
                onClick={handleDispatchReminders}
                disabled={isDispatchingReminders || defaulters.length === 0}
                className="px-4 py-1.5 rounded-xl bg-[#EF4444] hover:bg-[#EF4444]/90 text-white font-mono text-xs font-bold transition-colors flex items-center space-x-1.5 disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{isDispatchingReminders ? 'Dispatching...' : 'Dispatch Overdue Fee Notices'}</span>
              </button>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-4">
            <h2 className="text-sm font-bold font-mono text-[var(--color-text-primary)] uppercase tracking-wider flex items-center space-x-2">
              <AlertTriangle className="h-4 w-4 text-[#EF4444]" />
              <span>Overdue Fee Defaulters Register ({defaulters.length} Candidates)</span>
            </h2>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-[var(--color-border)] text-[var(--color-text-secondary)]">
                    <th className="py-2.5 px-3">Student Name</th>
                    <th className="py-2.5 px-3">Enrollment ID</th>
                    <th className="py-2.5 px-3">Department</th>
                    <th className="py-2.5 px-3">Sem</th>
                    <th className="py-2.5 px-3">Total Due</th>
                    <th className="py-2.5 px-3">Paid (₹)</th>
                    <th className="py-2.5 px-3">Outstanding</th>
                    <th className="py-2.5 px-3">Overdue</th>
                    <th className="py-2.5 px-3">Penalty</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {defaulters.map((d) => (
                    <tr key={d.studentId} className="hover:bg-[var(--color-surface-hover)]">
                      <td className="py-3 px-3 font-bold text-[var(--color-text-primary)]">{d.studentName}</td>
                      <td className="py-3 px-3 text-[#3B82F6]">{d.enrollmentId}</td>
                      <td className="py-3 px-3 text-[var(--color-text-secondary)]">{d.department}</td>
                      <td className="py-3 px-3">{d.semester}</td>
                      <td className="py-3 px-3">₹{d.totalAmount.toLocaleString('en-IN')}</td>
                      <td className="py-3 px-3 text-[#10B981]">₹{d.amountPaid.toLocaleString('en-IN')}</td>
                      <td className="py-3 px-3 font-bold text-[#EF4444]">₹{d.balanceDue.toLocaleString('en-IN')}</td>
                      <td className="py-3 px-3 font-bold text-[#F59E0B]">{d.daysOverdue} Days</td>
                      <td className="py-3 px-3 text-[#EF4444]">₹{d.lateFeePenalty}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: SCHOLARSHIPS & CONCESSION APPROVALS */}
      {activeTab === 'scholarships' && (
        <div className="p-6 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
            <div>
              <h2 className="text-sm font-bold font-mono text-[var(--color-text-primary)] uppercase tracking-wider flex items-center space-x-2">
                <Award className="h-4 w-4 text-[#F59E0B]" />
                <span>Scholarship &amp; Fee Concession Review Queue</span>
              </h2>
              <p className="text-xs text-[var(--color-text-secondary)] font-mono">
                HOD Academic Verification &amp; Bursar Ledger Credit Authorization
              </p>
            </div>
            <span className="font-mono text-xs px-2.5 py-1 rounded-full bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/30 font-bold">
              {scholarships.length} Active Records
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-[var(--color-border)] text-[var(--color-text-secondary)]">
                  <th className="py-2.5 px-3">Candidate</th>
                  <th className="py-2.5 px-3">Scholarship Title</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Waiver %</th>
                  <th className="py-2.5 px-3">Waiver Amount</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {scholarships.map((s) => (
                  <tr key={s.id} className="hover:bg-[var(--color-surface-hover)]">
                    <td className="py-3 px-3">
                      <span className="font-bold text-[var(--color-text-primary)] block">{s.student_name}</span>
                      <span className="text-[10px] text-[var(--color-text-secondary)] block">{s.enrollment_id} • {s.department}</span>
                    </td>
                    <td className="py-3 px-3 font-semibold text-[var(--color-text-primary)]">{s.scholarship_name}</td>
                    <td className="py-3 px-3">{s.concession_type}</td>
                    <td className="py-3 px-3 font-bold text-[#3B82F6]">{s.waiver_percentage}%</td>
                    <td className="py-3 px-3 font-bold text-[#10B981]">₹{s.waiver_amount.toLocaleString('en-IN')}</td>
                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                        s.status === 'APPROVED_FINANCE'
                          ? 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30'
                          : s.status === 'VERIFIED_BY_HOD'
                          ? 'bg-[#3B82F6]/15 text-[#3B82F6] border-[#3B82F6]/30'
                          : 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30'
                      }`}>
                        {s.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right space-x-1.5">
                      {s.status !== 'APPROVED_FINANCE' && (
                        <button
                          onClick={() => handleReviewScholarship(s.id, 'APPROVE')}
                          className="px-2.5 py-1 rounded-lg bg-[#10B981] hover:bg-[#10B981]/90 text-black font-bold text-[10px] transition-colors"
                        >
                          Approve &amp; Credit
                        </button>
                      )}
                      {s.status === 'SUBMITTED' && (
                        <button
                          onClick={() => handleReviewScholarship(s.id, 'VERIFY')}
                          className="px-2.5 py-1 rounded-lg bg-[#3B82F6]/15 hover:bg-[#3B82F6]/25 text-[#3B82F6] border border-[#3B82F6]/30 text-[10px]"
                        >
                          Verify HOD
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: TALLY & SAP ERP EXPORT */}
      {activeTab === 'export' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-3">
              <div className="flex items-center space-x-2 text-[#3B82F6]">
                <FileText className="h-5 w-5" />
                <h3 className="text-sm font-bold font-mono text-[var(--color-text-primary)]">
                  Tally Prime / ERP 9 XML Export
                </h3>
              </div>
              <p className="text-xs text-[var(--color-text-secondary)] font-mono leading-relaxed">
                Generates standard Tally XML envelope with complete double-entry receipt and journal vouchers for seamless import into Tally Prime Company Master.
              </p>
              <button
                onClick={() => handleDownloadExport('tally')}
                className="w-full py-2.5 rounded-xl bg-[#3B82F6] hover:bg-[#3B82F6]/90 text-black font-mono font-bold text-xs transition-colors flex items-center justify-center space-x-2 shadow-sm"
              >
                <Download className="h-4 w-4" />
                <span>Download Tally XML Daybook</span>
              </button>
            </div>

            <div className="p-5 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-3">
              <div className="flex items-center space-x-2 text-[#10B981]">
                <Layers className="h-5 w-5" />
                <h3 className="text-sm font-bold font-mono text-[var(--color-text-primary)]">
                  SAP ERP FI-CO Posting CSV
                </h3>
              </div>
              <p className="text-xs text-[var(--color-text-secondary)] font-mono leading-relaxed">
                Generates standard SAP RFC/BAPI compliant comma-separated values (Doc Date, Company Code, Posting Key 40/50, Cost Centers, Item Text).
              </p>
              <button
                onClick={() => handleDownloadExport('sap')}
                className="w-full py-2.5 rounded-xl bg-[#10B981] hover:bg-[#10B981]/90 text-black font-mono font-bold text-xs transition-colors flex items-center justify-center space-x-2 shadow-sm"
              >
                <Download className="h-4 w-4" />
                <span>Download SAP CSV Daybook</span>
              </button>
            </div>
          </div>

          {/* Recent Ledger Daybook */}
          <div className="p-6 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-4">
            <h2 className="text-sm font-bold font-mono text-[var(--color-text-primary)] uppercase tracking-wider flex items-center space-x-2">
              <Receipt className="h-4 w-4 text-[#10B981]" />
              <span>Real-Time Institutional Daybook &amp; General Ledger</span>
            </h2>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-[var(--color-border)] text-[var(--color-text-secondary)]">
                    <th className="py-2.5 px-3">Voucher No</th>
                    <th className="py-2.5 px-3">Type</th>
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-3">Student Name</th>
                    <th className="py-2.5 px-3">Debit Account</th>
                    <th className="py-2.5 px-3">Credit Account</th>
                    <th className="py-2.5 px-3">Amount (₹)</th>
                    <th className="py-2.5 px-3">Narration</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {recentLedger.map((e) => (
                    <tr key={e.id} className="hover:bg-[var(--color-surface-hover)]">
                      <td className="py-2.5 px-3 font-bold text-[#3B82F6]">{e.voucher_number}</td>
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[var(--color-surface-secondary)] border border-[var(--color-border)]">
                          {e.voucher_type}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-[var(--color-text-secondary)]">{e.voucher_date.split(' ')[0]}</td>
                      <td className="py-2.5 px-3 font-semibold text-[var(--color-text-primary)]">{e.student_name}</td>
                      <td className="py-2.5 px-3 text-[var(--color-text-secondary)]">{e.debit_account}</td>
                      <td className="py-2.5 px-3 text-[var(--color-text-secondary)]">{e.credit_account}</td>
                      <td className="py-2.5 px-3 font-bold text-[#10B981]">₹{e.amount.toLocaleString('en-IN')}</td>
                      <td className="py-2.5 px-3 text-[11px] text-[var(--color-text-muted)] truncate max-w-xs" title={e.narration}>
                        {e.narration}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
