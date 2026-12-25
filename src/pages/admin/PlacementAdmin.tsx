import React, { useState, useEffect } from 'react';
import {
  Briefcase,
  Users,
  Award,
  CheckCircle2,
  Clock,
  TrendingUp,
  Search,
  Building,
  Building2,
  Check,
  X,
  Sparkles,
  ChevronRight,
  Filter,
  Plus,
  MapPin,
  Calendar,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export function PlacementAdmin() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<'candidates' | 'drives'>('candidates');
  const [loading, setLoading] = useState<boolean>(true);

  const [analytics, setAnalytics] = useState<any>(null);
  const [applications, setApplications] = useState<any[]>([]);
  const [drives, setDrives] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [roundFilter, setRoundFilter] = useState('ALL');

  // Candidate Progression Modal
  const [selectedApp, setSelectedApp] = useState<any>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [targetRound, setTargetRound] = useState<'SCREENING' | 'OA' | 'TECH_1' | 'TECH_2' | 'HR' | 'OFFER'>('TECH_1');
  const [targetStatus, setTargetStatus] = useState<'APPLIED' | 'SHORTLISTED' | 'TECHNICAL_ROUND' | 'HR_ROUND' | 'OFFERED' | 'REJECTED'>('TECHNICAL_ROUND');
  const [reviewerNotes, setReviewerNotes] = useState('');
  const [offerLetterUrl, setOfferLetterUrl] = useState('');
  const [updating, setUpdating] = useState(false);

  // Create Drive Modal state
  const [isCreateDriveModalOpen, setIsCreateDriveModalOpen] = useState(false);
  const [newCompanyName, setNewCompanyName] = useState('');
  const [newRoleTitle, setNewRoleTitle] = useState('');
  const [newPackageLpa, setNewPackageLpa] = useState<number>(18.0);
  const [newTier, setNewTier] = useState<'TIER_1' | 'DREAM' | 'SUPER_DREAM'>('DREAM');
  const [newMinCgpa, setNewMinCgpa] = useState<number>(7.5);
  const [newJobLocation, setNewJobLocation] = useState('Bengaluru, India / Hybrid');
  const [newDriveDate, setNewDriveDate] = useState('2026-12-05');
  const [newDeadlineDate, setNewDeadlineDate] = useState('2026-11-30');
  const [newJobDesc, setNewJobDesc] = useState('');
  const [newAllowedBranches, setNewAllowedBranches] = useState<string[]>([
    'Computer Science & Engineering (AI)',
    'Computer Science & Engineering',
    'Information Technology',
  ]);
  const [creatingDrive, setCreatingDrive] = useState(false);

  const ALL_BRANCH_OPTIONS = [
    'Computer Science & Engineering (AI)',
    'Computer Science & Engineering',
    'Information Technology',
    'Electronics & Communication Engineering',
    'Mechanical Engineering',
    'Civil Engineering',
  ];

  const handleCreateDrive = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompanyName.trim() || !newRoleTitle.trim()) {
      showToast('Company name and role title are required', 'error');
      return;
    }
    setCreatingDrive(true);
    try {
      const token = getAuthToken();
      const res = await fetch('/api/placement/drives', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          companyName: newCompanyName.trim(),
          roleTitle: newRoleTitle.trim(),
          packageLpa: Number(newPackageLpa),
          tier: newTier,
          minCgpa: Number(newMinCgpa),
          allowedBranches: newAllowedBranches,
          jobLocation: newJobLocation,
          driveDate: newDriveDate,
          deadlineDate: newDeadlineDate,
          jobDescription: newJobDesc || `Campus recruitment drive for ${newRoleTitle} at ${newCompanyName}.`,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(data.message, 'success');
        setIsCreateDriveModalOpen(false);
        setNewCompanyName('');
        setNewRoleTitle('');
        setNewJobDesc('');
        fetchAnalyticsAndData();
      } else {
        showToast(data.message || data.error || 'Failed to create drive', 'error');
      }
    } catch (err: any) {
      showToast(err.message || 'Network error', 'error');
    } finally {
      setCreatingDrive(false);
    }
  };

  const getAuthToken = () => localStorage.getItem('academia_x_token') || localStorage.getItem('token') || '';

  const fetchAnalyticsAndData = async () => {
    try {
      const token = getAuthToken();
      const res = await fetch('/api/placement/analytics', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setAnalytics(data.metrics);
        setApplications(data.applications);
        setDrives(data.drives);
      }
    } catch (err) {
      console.error('Failed to load placement analytics', err);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchAnalyticsAndData().finally(() => setLoading(false));
  }, []);

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApp) return;
    setUpdating(true);
    try {
      const token = getAuthToken();
      const res = await fetch('/api/placement/applications/update-status', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          applicationId: selectedApp.id,
          currentRound: targetRound,
          status: targetStatus,
          reviewerNotes,
          offerLetterUrl: offerLetterUrl || undefined,
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message, 'success');
        setModalOpen(false);
        setSelectedApp(null);
        setReviewerNotes('');
        setOfferLetterUrl('');
        fetchAnalyticsAndData();
      } else {
        showToast(data.message || 'Update failed', 'error');
      }
    } catch (err: any) {
      showToast(err.message || 'Network error', 'error');
    } finally {
      setUpdating(false);
    }
  };

  const filteredApps = applications.filter((a) => {
    const matchesSearch =
      a.student_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.company_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.enrollment_id?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRound = roundFilter === 'ALL' || a.current_round === roundFilter;
    return matchesSearch && matchesRound;
  });

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-1 text-xs font-bold rounded-md bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30">
                Corporate Placement &amp; Relations Cell
              </span>
              <span className="text-xs text-[var(--color-text-secondary)] font-mono">
                Institutional Recruitment Operations & Candidate Progression Board
              </span>
            </div>
            <h1 className="text-2xl font-bold font-mono text-[var(--color-text-primary)] mt-1">
              Placement Cell Command Center
            </h1>
            <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">
              Manage enterprise campus recruitment pipelines, candidate stage progression, and institutional offer letter releases.
            </p>
          </div>

          {/* Tab Navigation */}
          <div className="flex items-center bg-[var(--color-surface-secondary)] p-1 rounded-xl border border-[var(--color-border)] self-start md:self-auto">
            <button
              onClick={() => setActiveTab('candidates')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-mono transition-colors ${
                activeTab === 'candidates'
                  ? 'bg-[#10B981] text-black font-bold shadow'
                  : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              <Users className="h-4 w-4" />
              <span>Candidate Pipeline</span>
            </button>
            <button
              onClick={() => setActiveTab('drives')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-mono transition-colors ${
                activeTab === 'drives'
                  ? 'bg-[#10B981] text-black font-bold shadow'
                  : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              <Briefcase className="h-4 w-4" />
              <span>Corporate Drives</span>
            </button>
          </div>
        </div>

        {/* Global KPI Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-[var(--color-border)]">
          <div className="p-4 bg-[var(--color-surface-secondary)] rounded-xl border border-[var(--color-border)]">
            <div className="text-[10px] uppercase font-mono text-[var(--color-text-secondary)]">Total Drives</div>
            <div className="text-xl font-bold font-mono text-[var(--color-text-primary)] mt-1">
              {analytics?.totalDrives || 5} <span className="text-xs text-[#10B981]">Companies</span>
            </div>
          </div>

          <div className="p-4 bg-[var(--color-surface-secondary)] rounded-xl border border-[var(--color-border)]">
            <div className="text-[10px] uppercase font-mono text-[var(--color-text-secondary)]">Applications Tracked</div>
            <div className="text-xl font-bold font-mono text-[#3B82F6] mt-1">
              {analytics?.totalApplications || 0} <span className="text-xs text-[var(--color-text-secondary)]">Candidates</span>
            </div>
          </div>

          <div className="p-4 bg-[var(--color-surface-secondary)] rounded-xl border border-[var(--color-border)]">
            <div className="text-[10px] uppercase font-mono text-[var(--color-text-secondary)]">Highest CTC</div>
            <div className="text-xl font-bold font-mono text-[#10B981] mt-1">
              ₹{analytics?.highestLpa || 48.0} <span className="text-xs text-[var(--color-text-secondary)]">LPA</span>
            </div>
          </div>

          <div className="p-4 bg-[var(--color-surface-secondary)] rounded-xl border border-[var(--color-border)]">
            <div className="text-[10px] uppercase font-mono text-[var(--color-text-secondary)]">Placement Conversion</div>
            <div className="text-xl font-bold font-mono text-[#10B981] mt-1">
              {analytics?.placementRatePercent || 88.4}%
            </div>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* 1. CANDIDATE PIPELINE BOARD TAB */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'candidates' && (
        <div className="space-y-6">
          <div className="bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-2xl p-6 shadow-sm space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold font-mono text-[var(--color-text-primary)]">
                  Candidate Progression & Shortlisting Board
                </h3>
                <p className="text-xs text-[var(--color-text-secondary)]">
                  Advance candidates through Screening, Technical Rounds, HR, and Final Offer issuance.
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <div className="relative">
                  <Search className="h-4 w-4 absolute left-3 top-2.5 text-[var(--color-text-secondary)]" />
                  <input
                    type="text"
                    placeholder="Search candidate, company..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 pr-3 py-1.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] focus:outline-none focus:border-[#10B981] w-56"
                  />
                </div>

                <select
                  value={roundFilter}
                  onChange={(e) => setRoundFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] focus:outline-none focus:border-[#10B981]"
                >
                  <option value="ALL">All Rounds</option>
                  <option value="SCREENING">Screening</option>
                  <option value="OA">Online Assessment</option>
                  <option value="TECH_1">Tech Round 1</option>
                  <option value="TECH_2">Tech Round 2</option>
                  <option value="HR">HR Round</option>
                  <option value="OFFER">Offer</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs font-mono text-left">
                <thead className="bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] border-b border-[var(--color-border)]">
                  <tr>
                    <th className="p-3">Candidate</th>
                    <th className="p-3">Company & Role</th>
                    <th className="p-3">Package</th>
                    <th className="p-3">Current Round</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Applied At</th>
                    <th className="p-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {filteredApps && filteredApps.length > 0 ? (
                    filteredApps.map((a: any) => (
                      <tr key={a.id} className="hover:bg-[var(--color-surface-secondary)]/50">
                        <td className="p-3">
                          <div className="font-bold text-[var(--color-text-primary)]">{a.student_name}</div>
                          <div className="text-[10px] text-[var(--color-text-secondary)]">
                            {a.enrollment_id} • {a.department}
                          </div>
                        </td>
                        <td className="p-3">
                          <div className="font-bold text-[var(--color-text-primary)]">{a.company_name}</div>
                          <div className="text-[10px] text-[var(--color-text-secondary)]">{a.role_title}</div>
                        </td>
                        <td className="p-3 font-bold text-[#10B981]">₹{a.package_lpa} LPA</td>
                        <td className="p-3">
                          <span className="px-2 py-0.5 rounded bg-[#3B82F6]/10 text-[#3B82F6] border border-[#3B82F6]/20 font-bold text-[10px]">
                            {a.current_round}
                          </span>
                        </td>
                        <td className="p-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              a.status === 'OFFERED'
                                ? 'bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30'
                                : a.status === 'REJECTED'
                                ? 'bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30'
                                : 'bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/30'
                            }`}
                          >
                            {a.status}
                          </span>
                        </td>
                        <td className="p-3 text-[var(--color-text-secondary)]">{a.applied_at?.substring(0, 10)}</td>
                        <td className="p-3 text-right">
                          <button
                            onClick={() => {
                              setSelectedApp(a);
                              setTargetRound(a.current_round || 'TECH_1');
                              setTargetStatus(a.status || 'TECHNICAL_ROUND');
                              setReviewerNotes(a.reviewer_notes || '');
                              setModalOpen(true);
                            }}
                            className="px-3 py-1 rounded-lg bg-[#10B981] hover:bg-[#10B981]/90 text-black font-bold text-xs shadow"
                          >
                            Advance
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="p-6 text-center text-xs text-[var(--color-text-secondary)]">
                        No candidate applications found matching criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 2. CORPORATE DRIVES TAB */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'drives' && (
        <div className="space-y-6">
          <div className="bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[var(--color-border)] pb-3 gap-3">
              <div>
                <h3 className="text-base font-bold font-mono text-[var(--color-text-primary)]">
                  Registered Corporate Partners & Recruitment Drives
                </h3>
                <p className="text-xs text-[var(--color-text-secondary)]">
                  Active recruitment contracts, compensation matrices, and statutory eligibility rules.
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30">
                  {drives.length} Active Drives
                </span>
                <button
                  type="button"
                  onClick={() => setIsCreateDriveModalOpen(true)}
                  className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-[#10B981] hover:bg-[#10B981]/90 text-black font-bold text-xs shadow transition-all"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Drive</span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs font-mono text-left">
                <thead className="bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] border-b border-[var(--color-border)]">
                  <tr>
                    <th className="p-3">Company</th>
                    <th className="p-3">Role Title</th>
                    <th className="p-3">Tier</th>
                    <th className="p-3">Package (CTC)</th>
                    <th className="p-3">Min CGPA</th>
                    <th className="p-3">Drive Date</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {drives && drives.length > 0 ? (
                    drives.map((d: any) => (
                      <tr key={d.id} className="hover:bg-[var(--color-surface-secondary)]/50">
                        <td className="p-3 font-bold text-[var(--color-text-primary)]">{d.company_name}</td>
                        <td className="p-3 text-[var(--color-text-primary)]">{d.role_title}</td>
                        <td className="p-3">
                          <span className="px-2 py-0.5 rounded bg-[#10B981]/10 text-[#10B981] border border-[#10B981]/20 text-[10px] font-bold">
                            {d.tier}
                          </span>
                        </td>
                        <td className="p-3 font-bold text-[#10B981]">₹{d.package_lpa} LPA</td>
                        <td className="p-3 font-bold">{d.min_cgpa} CGPA</td>
                        <td className="p-3 text-[var(--color-text-secondary)]">{d.drive_date}</td>
                        <td className="p-3">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30">
                            {d.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="p-6 text-center text-xs text-[var(--color-text-secondary)]">
                        No drives registered.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* CANDIDATE ADVANCEMENT MODAL */}
      {/* ------------------------------------------------------------- */}
      {modalOpen && selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 bg-[var(--color-surface-primary)] animate-fade-in">
          <div className="bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
              <div className="flex items-center space-x-2 text-[#10B981]">
                <Check className="h-5 w-5" />
                <h3 className="text-base font-bold font-mono text-[var(--color-text-primary)]">
                  Advance Candidate Round
                </h3>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg hover:bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateStatus} className="space-y-4 text-xs font-mono">
              <div className="p-3 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-1">
                <div className="font-bold text-[var(--color-text-primary)]">{selectedApp.student_name}</div>
                <div className="text-[11px] text-[var(--color-text-secondary)]">
                  {selectedApp.company_name} • {selectedApp.role_title} (₹{selectedApp.package_lpa} LPA)
                </div>
              </div>

              <div>
                <label className="block text-[var(--color-text-secondary)] mb-1">Target Evaluation Round</label>
                <select
                  value={targetRound}
                  onChange={(e) => setTargetRound(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:outline-none focus:border-[#10B981]"
                >
                  <option value="SCREENING">Screening & Resume Shortlist</option>
                  <option value="OA">Online Assessment (OA)</option>
                  <option value="TECH_1">Technical Interview 1</option>
                  <option value="TECH_2">Technical Interview 2</option>
                  <option value="HR">HR & Cultural Fit Round</option>
                  <option value="OFFER">Final Offer Issuance</option>
                </select>
              </div>

              <div>
                <label className="block text-[var(--color-text-secondary)] mb-1">Application Status</label>
                <select
                  value={targetStatus}
                  onChange={(e) => setTargetStatus(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:outline-none focus:border-[#10B981]"
                >
                  <option value="APPLIED">Applied</option>
                  <option value="SHORTLISTED">Shortlisted</option>
                  <option value="TECHNICAL_ROUND">Technical Round In Progress</option>
                  <option value="HR_ROUND">HR Round In Progress</option>
                  <option value="OFFERED">Offered</option>
                  <option value="REJECTED">Rejected</option>
                </select>
              </div>

              <div>
                <label className="block text-[var(--color-text-secondary)] mb-1">Recruiter & Placement Notes</label>
                <textarea
                  rows={3}
                  value={reviewerNotes}
                  onChange={(e) => setReviewerNotes(e.target.value)}
                  placeholder="Specify interviewer feedback, scorecard, or instructions..."
                  className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:outline-none focus:border-[#10B981]"
                />
              </div>

              <div>
                <label className="block text-[var(--color-text-secondary)] mb-1">Offer Letter PDF URL (Optional)</label>
                <input
                  type="text"
                  placeholder="https://institution.edu/docs/offers/..."
                  value={offerLetterUrl}
                  onChange={(e) => setOfferLetterUrl(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:outline-none focus:border-[#10B981]"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="px-5 py-2 rounded-xl bg-[#10B981] text-black font-bold hover:bg-[#10B981]/90 shadow"
                >
                  {updating ? 'Updating...' : 'Save & Transition'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE PLACEMENT DRIVE MODAL */}
      {isCreateDriveModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
              <div className="flex items-center space-x-2 text-[#10B981]">
                <Building2 className="h-5 w-5" />
                <h3 className="font-bold font-mono text-base text-[var(--color-text-primary)]">
                  Add New Campus Recruitment Drive
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateDriveModalOpen(false)}
                className="text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateDrive} className="space-y-4 text-xs font-mono">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[var(--color-text-secondary)] mb-1">Company Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Google India, Microsoft, Nvidia"
                    value={newCompanyName}
                    onChange={(e) => setNewCompanyName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:outline-none focus:border-[#10B981]"
                  />
                </div>

                <div>
                  <label className="block text-[var(--color-text-secondary)] mb-1">Job Role Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Software Engineer - Cloud & AI"
                    value={newRoleTitle}
                    onChange={(e) => setNewRoleTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:outline-none focus:border-[#10B981]"
                  />
                </div>

                <div>
                  <label className="block text-[var(--color-text-secondary)] mb-1">Package CTC (₹ LPA) *</label>
                  <input
                    type="number"
                    step="0.5"
                    min="1"
                    max="200"
                    required
                    value={newPackageLpa}
                    onChange={(e) => setNewPackageLpa(parseFloat(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:outline-none focus:border-[#10B981]"
                  />
                </div>

                <div>
                  <label className="block text-[var(--color-text-secondary)] mb-1">Recruitment Tier</label>
                  <select
                    value={newTier}
                    onChange={(e) => setNewTier(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:outline-none focus:border-[#10B981]"
                  >
                    <option value="TIER_1">Tier 1 (&lt; 12 LPA)</option>
                    <option value="DREAM">Dream (12 - 25 LPA)</option>
                    <option value="SUPER_DREAM">Super Dream (&gt; 25 LPA)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[var(--color-text-secondary)] mb-1">Minimum CGPA Cutoff</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="10"
                    value={newMinCgpa}
                    onChange={(e) => setNewMinCgpa(parseFloat(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:outline-none focus:border-[#10B981]"
                  />
                </div>

                <div>
                  <label className="block text-[var(--color-text-secondary)] mb-1">Job Location</label>
                  <input
                    type="text"
                    value={newJobLocation}
                    onChange={(e) => setNewJobLocation(e.target.value)}
                    placeholder="e.g. Bengaluru / Pune / Remote"
                    className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:outline-none focus:border-[#10B981]"
                  />
                </div>

                <div>
                  <label className="block text-[var(--color-text-secondary)] mb-1">Application Deadline</label>
                  <input
                    type="date"
                    required
                    value={newDeadlineDate}
                    onChange={(e) => setNewDeadlineDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:outline-none focus:border-[#10B981]"
                  />
                </div>

                <div>
                  <label className="block text-[var(--color-text-secondary)] mb-1">Drive / Interview Date</label>
                  <input
                    type="date"
                    required
                    value={newDriveDate}
                    onChange={(e) => setNewDriveDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:outline-none focus:border-[#10B981]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[var(--color-text-secondary)] mb-1.5">Eligible B.Tech Departments</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-3 bg-[var(--color-surface-secondary)] rounded-xl border border-[var(--color-border)]">
                  {ALL_BRANCH_OPTIONS.map((branch) => {
                    const isChecked = newAllowedBranches.includes(branch);
                    return (
                      <label key={branch} className="flex items-center space-x-2 cursor-pointer text-[11px] text-[var(--color-text-primary)]">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setNewAllowedBranches([...newAllowedBranches, branch]);
                            } else {
                              setNewAllowedBranches(newAllowedBranches.filter((b) => b !== branch));
                            }
                          }}
                          className="rounded border-[var(--color-border)] text-[#10B981] focus:ring-[#10B981]"
                        />
                        <span>{branch}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-[var(--color-text-secondary)] mb-1">Job Description & Candidate Instructions</label>
                <textarea
                  rows={3}
                  value={newJobDesc}
                  onChange={(e) => setNewJobDesc(e.target.value)}
                  placeholder="Outline key responsibilities, mandatory tech stack, interview format, and bond requirements..."
                  className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:outline-none focus:border-[#10B981]"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreateDriveModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingDrive}
                  className="flex items-center space-x-1.5 px-5 py-2 rounded-xl bg-[#10B981] text-black font-bold hover:bg-[#10B981]/90 shadow transition-all"
                >
                  <Plus className="h-4 w-4" />
                  <span>{creatingDrive ? 'Posting Drive...' : 'Publish Recruitment Drive'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
