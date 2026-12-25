import React, { useState, useEffect } from 'react';
import {
  Users,
  Award,
  CreditCard,
  FileCheck,
  CheckCircle2,
  Clock,
  Sparkles,
  Search,
  Filter,
  Check,
  Building,
  UserPlus,
  Send,
  Layers,
  ArrowRight,
  ShieldCheck,
  Phone,
  Mail,
  FileText,
  ExternalLink,
  ChevronRight,
  Receipt,
  Download,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

interface Lead {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  source: string;
  consultantName?: string;
  intendedProgram: string;
  intendedDepartment: string;
  status: string;
  notes?: string;
  createdAt: string;
}

interface Application {
  id: string;
  applicantName: string;
  email: string;
  phone: string;
  programApplied: string;
  department: string;
  twelfthPercentage: number;
  entranceExam: string;
  entranceScore: number;
  category: string;
  compositeScore: number;
  meritRank: number;
  feePaid: number;
  feeStatus: string;
  feeReceipt?: string;
  aadhaarLast4?: string;
  digilockerVerified: boolean | number;
  documentsVerified: boolean | number;
  antiRaggingSubmitted: boolean | number;
  medicalSubmitted: boolean | number;
  bloodGroup: string;
  parentName?: string;
  parentPhone?: string;
  status: string;
  allocatedCategory?: string;
  seatDeadline?: string;
}

interface SeatMatrixItem {
  id: string;
  department: string;
  program: string;
  category: string;
  totalSeats: number;
  allocatedSeats: number;
  availableSeats: number;
}

export function AdmissionsPortal() {
  const { token, user } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<'overview' | 'leads' | 'applications' | 'seats' | 'register'>('overview');
  const [loading, setLoading] = useState(false);

  // Data states
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [seatMatrix, setSeatMatrix] = useState<SeatMatrixItem[]>([]);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');

  // New Application Form State
  const [newApp, setNewApp] = useState({
    applicantName: '',
    email: '',
    phone: '',
    programApplied: 'B.Tech in Artificial Intelligence',
    department: 'Computer Science & Engineering (AI)',
    twelfthPercentage: 92.5,
    entranceExamName: 'JEE Main 2026',
    entranceScore: 95.0,
    category: 'GENERAL',
    kycAadhaarLast4: '3344',
    bloodGroup: 'B+',
    parentName: '',
    parentEmail: '',
    parentPhone: '',
  });

  // Modal / Action feedback
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);

  useEffect(() => {
    fetchDashboard();
    fetchLeads();
    fetchApplications();
    fetchSeatMatrix();
  }, []);

  const fetchDashboard = async () => {
    try {
      const res = await fetch('/api/admissions/dashboard', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setDashboardData(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchLeads = async () => {
    try {
      const res = await fetch('/api/admissions/leads', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setLeads(data.leads || []);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchApplications = async () => {
    try {
      const res = await fetch('/api/admissions/applications', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setApplications(data.applications || []);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchSeatMatrix = async () => {
    try {
      const res = await fetch('/api/admissions/public/seat-matrix');
      const data = await res.json();
      if (data.success) {
        setSeatMatrix(data.seatMatrix || []);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreateApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/admissions/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newApp),
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Application registered for ${newApp.applicantName}! Merit Rank: #${data.application?.meritRank}`, 'success');
        fetchApplications();
        fetchDashboard();
        setActiveTab('applications');
      } else {
        showToast(data.message || 'Application failed', 'error');
      }
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handlePayFee = async (appId: string) => {
    try {
      const res = await fetch(`/api/admissions/applications/${appId}/pay-fee`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: 1500, paymentMethod: 'ONLINE_UPI' }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Receipt ${data.receiptNumber} generated! ₹1,500 Fee Settled.`, 'success');
        fetchApplications();
        fetchDashboard();
      } else {
        showToast(data.message, 'error');
      }
    } catch (e: any) {
      showToast(e.message, 'error');
    }
  };

  const handleAllocateSeat = async (appId: string) => {
    try {
      const res = await fetch('/api/admissions/counseling/allocate-seat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ applicationId: appId, roundNumber: 1 }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message, 'success');
        fetchApplications();
        fetchSeatMatrix();
        fetchDashboard();
      } else {
        showToast(data.message, 'error');
      }
    } catch (e: any) {
      showToast(e.message, 'error');
    }
  };

  const handleVerifyKyc = async (appId: string) => {
    try {
      const res = await fetch(`/api/admissions/applications/${appId}/verify-kyc`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ digilocker: true, documents: true, antiRagging: true, medical: true }),
      });
      const data = await res.json();
      if (data.success) {
        showToast('DigiLocker, e-KYC & Anti-Ragging affidavit verified!', 'success');
        fetchApplications();
        fetchDashboard();
      } else {
        showToast(data.message, 'error');
      }
    } catch (e: any) {
      showToast(e.message, 'error');
    }
  };

  const handleEnrollStudent = async (appId: string) => {
    try {
      const res = await fetch(`/api/admissions/applications/${appId}/enroll-student`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Student Enrolled! Generated PRN: ${data.student?.prn}`, 'success');
        fetchApplications();
        fetchDashboard();
      } else {
        showToast(data.message, 'error');
      }
    } catch (e: any) {
      showToast(e.message, 'error');
    }
  };

  const filteredApps = applications.filter((app) => {
    const matchesSearch =
      !searchQuery ||
      app.applicantName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.phone.includes(searchQuery);

    const matchesDept = selectedDept === 'ALL' || app.department === selectedDept;
    const matchesStatus = selectedStatus === 'ALL' || app.status === selectedStatus;

    return matchesSearch && matchesDept && matchesStatus;
  });

  return (
    <div className="space-y-6 animate-fade-in font-sans">
      {/* Top Banner Header */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-[var(--color-surface-secondary)] to-[var(--color-surface-primary)] border border-[var(--color-border)] flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div>
          <div className="flex items-center space-x-2.5 text-[#10B981] mb-1">
            <Users className="h-5 w-5" />
            <span className="font-mono text-xs font-bold uppercase tracking-wider">
              Admissions &amp; Enrollment Operations
            </span>
          </div>
          <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">
            Admissions, Merit List &amp; Seat Allotment Engine
          </h1>
          <p className="text-xs text-[var(--color-text-secondary)] mt-1">
            End-to-end recruitment funnel: Multi-channel inquiries, weighted composite merit scoring, DigiLocker e-KYC, and automated seat allotment.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('register')}
            className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-[#10B981] text-black font-mono text-xs font-bold hover:bg-[#10B981]/90 transition-all shadow-md"
          >
            <UserPlus className="h-4 w-4" />
            <span>Apply / Register Applicant</span>
          </button>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center space-x-2 border-b border-[var(--color-border)] pb-2 overflow-x-auto">
        {[
          { id: 'overview', label: 'Dashboard & Funnel' },
          { id: 'applications', label: `Merit List & Applicants (${applications.length})` },
          { id: 'leads', label: `Recruitment CRM Leads (${leads.length})` },
          { id: 'seats', label: 'Seat Matrix & Vacancies' },
          { id: 'register', label: 'Online Application Form' },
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

      {/* TAB 1: OVERVIEW & FUNNEL */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* KPI Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] space-y-1 shadow-sm">
              <span className="text-[11px] font-mono text-[var(--color-text-secondary)] uppercase">Total Inquiries (CRM Leads)</span>
              <p className="text-2xl font-bold font-mono text-[#3B82F6]">{dashboardData?.kpis?.totalLeads || leads.length}</p>
              <span className="text-[10px] text-[var(--color-text-muted)]">Across Website, Meta Ads &amp; WhatsApp</span>
            </div>

            <div className="p-5 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] space-y-1 shadow-sm">
              <span className="text-[11px] font-mono text-[var(--color-text-secondary)] uppercase">Submitted Applications</span>
              <p className="text-2xl font-bold font-mono text-[#10B981]">{dashboardData?.kpis?.totalApplications || applications.length}</p>
              <span className="text-[10px] text-[var(--color-text-muted)]">Ranked by Composite Merit</span>
            </div>

            <div className="p-5 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] space-y-1 shadow-sm">
              <span className="text-[11px] font-mono text-[var(--color-text-secondary)] uppercase">Application Fee Collected</span>
              <p className="text-2xl font-bold font-mono text-[#F59E0B]">₹{(dashboardData?.kpis?.applicationFeesCollected || 7500).toLocaleString('en-IN')}</p>
              <span className="text-[10px] text-[var(--color-text-muted)]">₹1,500 / verified candidate</span>
            </div>

            <div className="p-5 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] space-y-1 shadow-sm">
              <span className="text-[11px] font-mono text-[var(--color-text-secondary)] uppercase">Funnel Conversion Rate</span>
              <p className="text-2xl font-bold font-mono text-[var(--color-text-primary)]">{dashboardData?.kpis?.conversionRate || 85.0}%</p>
              <span className="text-[10px] text-[#10B981]">Lead to Verified Applicant Ratio</span>
            </div>
          </div>

          {/* Department Seat Matrix Overview */}
          <div className="p-5 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] space-y-4">
            <h2 className="text-sm font-bold text-[var(--color-text-primary)] font-mono flex items-center space-x-2">
              <Building className="h-4 w-4 text-[#10B981]" />
              <span>Departmental Capacity &amp; Allotment Velocity</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {dashboardData?.seatSummary?.map((s: any, idx: number) => {
                const pct = s.totalCapacity > 0 ? Math.round((s.totalAllocated / s.totalCapacity) * 100) : 0;
                return (
                  <div key={idx} className="p-4 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-[var(--color-text-primary)] truncate">{s.department}</span>
                      <span className="text-xs font-mono font-bold text-[#10B981]">{pct}% Filled</span>
                    </div>
                    <div className="w-full bg-[var(--color-border)] h-2 rounded-full overflow-hidden">
                      <div className="bg-[#10B981] h-full transition-all" style={{ width: `${pct}%` }} />
                    </div>
                    <div className="flex justify-between text-[11px] font-mono text-[var(--color-text-secondary)]">
                      <span>Allocated: {s.totalAllocated}</span>
                      <span>Vacant: {s.totalAvailable}</span>
                      <span>Total: {s.totalCapacity}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Top 5 Merit Ranks Showcase */}
          <div className="p-5 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[var(--color-text-primary)] font-mono flex items-center space-x-2">
                <Award className="h-4 w-4 text-[#F59E0B]" />
                <span>Top Ranked Candidates (Composite Merit Score Matrix)</span>
              </h2>
              <button
                onClick={() => setActiveTab('applications')}
                className="text-xs font-mono text-[#10B981] hover:underline flex items-center space-x-1"
              >
                <span>View Full Merit Register</span>
                <ChevronRight className="h-3 w-3" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-[var(--color-border)] text-[var(--color-text-secondary)]">
                    <th className="py-2.5 px-3">Rank</th>
                    <th className="py-2.5 px-3">Applicant Name</th>
                    <th className="py-2.5 px-3">Department</th>
                    <th className="py-2.5 px-3">12th %</th>
                    <th className="py-2.5 px-3">Entrance</th>
                    <th className="py-2.5 px-3">Composite Score</th>
                    <th className="py-2.5 px-3">Fee Status</th>
                    <th className="py-2.5 px-3">Admissions Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {dashboardData?.topMerit?.slice(0, 5).map((app: any) => (
                    <tr key={app.id} className="hover:bg-[var(--color-surface-hover)]">
                      <td className="py-2.5 px-3 font-bold text-[#10B981]">#{app.meritRank}</td>
                      <td className="py-2.5 px-3 font-semibold text-[var(--color-text-primary)]">{app.applicantName}</td>
                      <td className="py-2.5 px-3 text-[var(--color-text-secondary)] truncate max-w-[200px]">{app.department}</td>
                      <td className="py-2.5 px-3">{app.twelfthPercentage}%</td>
                      <td className="py-2.5 px-3">{app.entranceScore}</td>
                      <td className="py-2.5 px-3 font-bold text-[#3B82F6]">{app.compositeScore}</td>
                      <td className="py-2.5 px-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] border ${
                          app.feeStatus === 'PAID'
                            ? 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30'
                            : 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30'
                        }`}>
                          {app.feeStatus}
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 rounded text-[10px] bg-[var(--color-surface-secondary)] border border-[var(--color-border)]">
                          {app.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: APPLICATIONS & MERIT REGISTER */}
      {activeTab === 'applications' && (
        <div className="space-y-4">
          {/* Controls & Filter Bar */}
          <div className="p-4 rounded-xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center space-x-2 flex-1 min-w-[240px]">
              <Search className="h-4 w-4 text-[var(--color-text-secondary)]" />
              <input
                type="text"
                placeholder="Search candidate name, email, or phone..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent text-xs font-mono outline-none text-[var(--color-text-primary)]"
              />
            </div>

            <div className="flex items-center space-x-2">
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="px-3 py-1.5 rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] outline-none"
              >
                <option value="ALL">All Departments</option>
                <option value="Computer Science & Engineering (AI)">CSE (AI)</option>
                <option value="Electronics & Communication Engineering">ECE</option>
                <option value="Mechanical Engineering">Mechanical</option>
              </select>

              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="px-3 py-1.5 rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] outline-none"
              >
                <option value="ALL">All Statuses</option>
                <option value="SUBMITTED">SUBMITTED</option>
                <option value="VERIFIED">VERIFIED</option>
                <option value="SEAT_OFFERED">SEAT_OFFERED</option>
                <option value="ENROLLED">ENROLLED</option>
              </select>
            </div>
          </div>

          {/* Applications Table */}
          <div className="p-4 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] overflow-x-auto shadow-sm">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-[var(--color-border)] text-[var(--color-text-secondary)]">
                  <th className="py-3 px-3">Rank</th>
                  <th className="py-3 px-3">Candidate</th>
                  <th className="py-3 px-3">Program / Branch</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3">Composite Score</th>
                  <th className="py-3 px-3">KYC &amp; Affidavits</th>
                  <th className="py-3 px-3">Fee (₹1,500)</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {filteredApps.map((app) => (
                  <tr key={app.id} className="hover:bg-[var(--color-surface-hover)] transition-colors">
                    <td className="py-3 px-3 font-bold text-[#10B981]">#{app.meritRank || '-'}</td>
                    <td className="py-3 px-3">
                      <div className="font-semibold text-[var(--color-text-primary)]">{app.applicantName}</div>
                      <div className="text-[10px] text-[var(--color-text-secondary)]">{app.email} • {app.phone}</div>
                    </td>
                    <td className="py-3 px-3">
                      <div className="text-[var(--color-text-primary)] truncate max-w-[200px]">{app.department}</div>
                      <div className="text-[10px] text-[var(--color-text-muted)]">12th: {app.twelfthPercentage}% • {app.entranceExam}: {app.entranceScore}</div>
                    </td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded text-[10px] bg-[var(--color-surface-secondary)] border border-[var(--color-border)] font-bold">
                        {app.category}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-bold text-[#3B82F6]">{app.compositeScore}</td>
                    <td className="py-3 px-3">
                      <div className="flex items-center space-x-1.5 text-[10px]">
                        <span className={`px-1.5 py-0.5 rounded border ${
                          app.digilockerVerified ? 'text-[#10B981] border-[#10B981]/30 bg-[#10B981]/10' : 'text-[var(--color-text-muted)] border-[var(--color-border)]'
                        }`}>
                          DigiLocker
                        </span>
                        <span className={`px-1.5 py-0.5 rounded border ${
                          app.antiRaggingSubmitted ? 'text-[#10B981] border-[#10B981]/30 bg-[#10B981]/10' : 'text-[var(--color-text-muted)] border-[var(--color-border)]'
                        }`}>
                          Affidavit
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      {app.feeStatus === 'PAID' ? (
                        <span className="px-2 py-0.5 rounded text-[10px] bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30 font-bold">
                          PAID
                        </span>
                      ) : (
                        <button
                          onClick={() => handlePayFee(app.id)}
                          className="px-2 py-1 rounded text-[10px] font-bold bg-[#F59E0B] text-black hover:bg-[#F59E0B]/90 transition-colors"
                        >
                          Pay ₹1,500
                        </button>
                      )}
                    </td>
                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] border font-bold ${
                        app.status === 'ENROLLED'
                          ? 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30'
                          : app.status === 'SEAT_OFFERED'
                          ? 'bg-[#3B82F6]/15 text-[#3B82F6] border-[#3B82F6]/30'
                          : app.status === 'VERIFIED'
                          ? 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30'
                          : 'bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] border-[var(--color-border)]'
                      }`}>
                        {app.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <div className="flex items-center justify-end space-x-1.5">
                        {(!app.digilockerVerified || !app.antiRaggingSubmitted) && (
                          <button
                            onClick={() => handleVerifyKyc(app.id)}
                            className="px-2 py-1 rounded bg-[var(--color-surface-secondary)] hover:bg-[var(--color-surface-hover)] border border-[var(--color-border)] text-[10px] font-mono text-[var(--color-text-primary)]"
                            title="Verify DigiLocker & Anti-Ragging"
                          >
                            Verify KYC
                          </button>
                        )}

                        {app.status === 'VERIFIED' && app.feeStatus === 'PAID' && (
                          <button
                            onClick={() => handleAllocateSeat(app.id)}
                            className="px-2 py-1 rounded bg-[#3B82F6] text-black font-bold text-[10px] font-mono hover:bg-[#3B82F6]/90 shadow-sm"
                          >
                            Allot Seat
                          </button>
                        )}

                        {app.status === 'SEAT_OFFERED' && (
                          <button
                            onClick={() => handleEnrollStudent(app.id)}
                            className="px-2 py-1 rounded bg-[#10B981] text-black font-bold text-[10px] font-mono hover:bg-[#10B981]/90 shadow-sm"
                          >
                            Matriculate (PRN)
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: LEADS & CRM ATTR */}
      {activeTab === 'leads' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] overflow-x-auto shadow-sm">
            <h2 className="text-sm font-bold text-[var(--color-text-primary)] font-mono mb-3 flex items-center space-x-2">
              <Phone className="h-4 w-4 text-[#3B82F6]" />
              <span>Multi-Channel Lead Capture &amp; Consultant Attribution</span>
            </h2>

            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-[var(--color-border)] text-[var(--color-text-secondary)]">
                  <th className="py-2.5 px-3">Lead Name</th>
                  <th className="py-2.5 px-3">Channel Source</th>
                  <th className="py-2.5 px-3">Consultant / Partner</th>
                  <th className="py-2.5 px-3">Intended Branch</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Notes</th>
                  <th className="py-2.5 px-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {leads.map((l) => (
                  <tr key={l.id} className="hover:bg-[var(--color-surface-hover)]">
                    <td className="py-2.5 px-3 font-semibold text-[var(--color-text-primary)]">{l.fullName}</td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded text-[10px] bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[#3B82F6] font-bold">
                        {l.source}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-[var(--color-text-secondary)]">{l.consultantName || 'Direct (Self)'}</td>
                    <td className="py-2.5 px-3 text-[var(--color-text-primary)] truncate max-w-[220px]">{l.intendedDepartment}</td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded text-[10px] bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30 font-bold">
                        {l.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-[10px] text-[var(--color-text-muted)] truncate max-w-[200px]">{l.notes || '-'}</td>
                    <td className="py-2.5 px-3 text-[10px] text-[var(--color-text-secondary)]">{l.createdAt?.substring(0, 10)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: SEAT MATRIX */}
      {activeTab === 'seats' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] overflow-x-auto shadow-sm">
            <h2 className="text-sm font-bold text-[var(--color-text-primary)] font-mono mb-3 flex items-center space-x-2">
              <Layers className="h-4 w-4 text-[#10B981]" />
              <span>Real-Time Seat Allocation Matrix by Category (Round 1)</span>
            </h2>

            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-[var(--color-border)] text-[var(--color-text-secondary)]">
                  <th className="py-2.5 px-3">Department</th>
                  <th className="py-2.5 px-3">Program</th>
                  <th className="py-2.5 px-3">Category Quota</th>
                  <th className="py-2.5 px-3">Total Sanctioned</th>
                  <th className="py-2.5 px-3">Allotted</th>
                  <th className="py-2.5 px-3">Vacant / Available</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {seatMatrix.map((sm) => (
                  <tr key={sm.id} className="hover:bg-[var(--color-surface-hover)]">
                    <td className="py-2.5 px-3 font-semibold text-[var(--color-text-primary)]">{sm.department}</td>
                    <td className="py-2.5 px-3 text-[var(--color-text-secondary)]">{sm.program}</td>
                    <td className="py-2.5 px-3 font-bold text-[#F59E0B]">{sm.category}</td>
                    <td className="py-2.5 px-3">{sm.totalSeats}</td>
                    <td className="py-2.5 px-3 font-bold text-[#10B981]">{sm.allocatedSeats}</td>
                    <td className="py-2.5 px-3 font-bold text-[#3B82F6]">{sm.availableSeats}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: REGISTER APPLICANT FORM */}
      {activeTab === 'register' && (
        <div className="p-6 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] max-w-3xl mx-auto shadow-md space-y-6">
          <div>
            <h2 className="text-base font-bold text-[var(--color-text-primary)] font-mono flex items-center space-x-2">
              <UserPlus className="h-5 w-5 text-[#10B981]" />
              <span>Register New Candidate Application (Admissions Cycle 2026-27)</span>
            </h2>
            <p className="text-xs text-[var(--color-text-secondary)] mt-1 font-mono">
              Automatically evaluates 12th percentage and Entrance examination scores to compute composite rank in real-time.
            </p>
          </div>

          <form onSubmit={handleCreateApplication} className="space-y-4 text-xs font-mono">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[var(--color-text-secondary)] mb-1">Applicant Full Name *</label>
                <input
                  type="text"
                  required
                  value={newApp.applicantName}
                  onChange={(e) => setNewApp({ ...newApp, applicantName: e.target.value })}
                  placeholder="e.g. Gaurav Sharma"
                  className="w-full p-2.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] outline-none focus:border-[#10B981]"
                />
              </div>

              <div>
                <label className="block text-[var(--color-text-secondary)] mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  value={newApp.email}
                  onChange={(e) => setNewApp({ ...newApp, email: e.target.value })}
                  placeholder="e.g. gaurav.s@example.com"
                  className="w-full p-2.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] outline-none focus:border-[#10B981]"
                />
              </div>

              <div>
                <label className="block text-[var(--color-text-secondary)] mb-1">Mobile Phone *</label>
                <input
                  type="text"
                  required
                  value={newApp.phone}
                  onChange={(e) => setNewApp({ ...newApp, phone: e.target.value })}
                  placeholder="+91 98765 00000"
                  className="w-full p-2.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] outline-none focus:border-[#10B981]"
                />
              </div>

              <div>
                <label className="block text-[var(--color-text-secondary)] mb-1">Department / Branch *</label>
                <select
                  value={newApp.department}
                  onChange={(e) => setNewApp({ ...newApp, department: e.target.value })}
                  className="w-full p-2.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] outline-none focus:border-[#10B981]"
                >
                  <option value="Computer Science & Engineering (AI)">Computer Science &amp; Engineering (AI)</option>
                  <option value="Electronics & Communication Engineering">Electronics &amp; Communication Engineering</option>
                  <option value="Mechanical Engineering">Mechanical Engineering</option>
                </select>
              </div>

              <div>
                <label className="block text-[var(--color-text-secondary)] mb-1">Class 12th / HSC Aggregate % *</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={newApp.twelfthPercentage}
                  onChange={(e) => setNewApp({ ...newApp, twelfthPercentage: parseFloat(e.target.value) || 0 })}
                  className="w-full p-2.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] outline-none focus:border-[#10B981]"
                />
              </div>

              <div>
                <label className="block text-[var(--color-text-secondary)] mb-1">Entrance Score / Percentile *</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={newApp.entranceScore}
                  onChange={(e) => setNewApp({ ...newApp, entranceScore: parseFloat(e.target.value) || 0 })}
                  className="w-full p-2.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] outline-none focus:border-[#10B981]"
                />
              </div>

              <div>
                <label className="block text-[var(--color-text-secondary)] mb-1">Quota / Category</label>
                <select
                  value={newApp.category}
                  onChange={(e) => setNewApp({ ...newApp, category: e.target.value })}
                  className="w-full p-2.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] outline-none focus:border-[#10B981]"
                >
                  <option value="GENERAL">GENERAL</option>
                  <option value="OBC">OBC</option>
                  <option value="SC">SC</option>
                  <option value="ST">ST</option>
                  <option value="EWS">EWS</option>
                </select>
              </div>

              <div>
                <label className="block text-[var(--color-text-secondary)] mb-1">Aadhaar (Last 4 Digits)</label>
                <input
                  type="text"
                  maxLength={4}
                  value={newApp.kycAadhaarLast4}
                  onChange={(e) => setNewApp({ ...newApp, kycAadhaarLast4: e.target.value })}
                  placeholder="e.g. 7890"
                  className="w-full p-2.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] outline-none focus:border-[#10B981]"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-[var(--color-border)] flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => setActiveTab('applications')}
                className="px-4 py-2 rounded-xl bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2 rounded-xl bg-[#10B981] text-black font-bold hover:bg-[#10B981]/90 transition-all shadow-md"
              >
                {loading ? 'Submitting...' : 'Submit Application & Compute Rank'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
