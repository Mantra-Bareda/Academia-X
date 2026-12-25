import React, { useState, useEffect } from 'react';
import {
  Activity,
  AlertTriangle,
  UserCheck,
  HeartHandshake,
  TrendingUp,
  Award,
  BookOpen,
  Coffee,
  DollarSign,
  Calendar,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Plus,
  RefreshCw,
  Search,
  Eye,
  FileText,
  UserX,
  Zap,
  Sliders,
  ChevronRight,
  ExternalLink,
  Flame,
  Check,
  X,
  Info
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export function RetentionSentinelPortal() {
  const { user, token: authContextToken } = useAuth();
  const { showToast } = useToast();

  const getAuthToken = () => authContextToken || localStorage.getItem('academia_x_token') || localStorage.getItem('token') || '';

  const [activeTab, setActiveTab] = useState<'sentinel' | 'telemetry' | 'workload' | 'dossier'>('sentinel');
  const [loading, setLoading] = useState(true);

  // Tab 1: Sentinel & Triage State
  const [students, setStudents] = useState<any[]>([]);
  const [metrics, setMetrics] = useState<any>({
    totalTracked: 0,
    criticalCount: 0,
    elevatedCount: 0,
    monitoringCount: 0,
    healthyCount: 0,
    meanCohortRisk: 0,
  });
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [evaluatingCohort, setEvaluatingCohort] = useState(false);

  // Trajectory Modal
  const [selectedStudentTrajectory, setSelectedStudentTrajectory] = useState<any | null>(null);
  const [trajectoryLoading, setTrajectoryLoading] = useState(false);

  // Intervention Modal
  const [interventionModalOpen, setInterventionModalOpen] = useState(false);
  const [targetStudentId, setTargetStudentId] = useState('');
  const [interventionType, setInterventionType] = useState('WELLNESS_CHECK');
  const [interventionNotes, setInterventionNotes] = useState('');
  const [interventionFollowUp, setInterventionFollowUp] = useState('');
  const [submittingIntervention, setSubmittingIntervention] = useState(false);

  // Tab 2: Live Telemetry Stream & Ingest
  const [recentEvents, setRecentEvents] = useState<any[]>([]);
  const [ingestModalOpen, setIngestModalOpen] = useState(false);
  const [ingestStudentId, setIngestStudentId] = useState('user-stu-01');
  const [ingestChannel, setIngestChannel] = useState('DINING_SWIPE');
  const [ingestMetadata, setIngestMetadata] = useState('{"meal": "LUNCH", "messHall": "Block-A Central Mess"}');
  const [submittingEvent, setSubmittingEvent] = useState(false);

  // Tab 3: Faculty Workload Equilibrium
  const [facultyList, setFacultyList] = useState<any[]>([]);
  const [workloadSummary, setWorkloadSummary] = useState<any>({
    totalFaculty: 0,
    burnoutAlertCount: 0,
    avgWeightedHours: 0,
  });
  const [allocateModalOpen, setAllocateModalOpen] = useState(false);
  const [allocateFacultyId, setAllocateFacultyId] = useState('user-fac-01');
  const [allocateCategory, setAllocateCategory] = useState('DIRECT_TEACHING');
  const [allocateDesc, setAllocateDesc] = useState('');
  const [allocateHours, setAllocateHours] = useState('6');
  const [submittingAllocate, setSubmittingAllocate] = useState(false);

  // Tab 4: UGC / AICTE CAS Dossier
  const [dossierFacultyId, setDossierFacultyId] = useState('user-fac-01');
  const [dossierData, setDossierData] = useState<any | null>(null);
  const [synthesizedDossier, setSynthesizedDossier] = useState<any | null>(null);
  const [synthesizingDossier, setSynthesizingDossier] = useState(false);
  const [milestoneModalOpen, setMilestoneModalOpen] = useState(false);
  const [milestoneType, setMilestoneType] = useState('PUB_SCOPUS');
  const [milestoneTitle, setMilestoneTitle] = useState('');
  const [milestonePoints, setMilestonePoints] = useState('15');
  const [milestoneAuditRef, setMilestoneAuditRef] = useState('');
  const [submittingMilestone, setSubmittingMilestone] = useState(false);

  const token = getAuthToken();

  // Load Sentinel Students & Metrics
  const fetchSentinelData = async () => {
    try {
      const res = await fetch('/api/sentinel/students/at-risk', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setStudents(data.students);
        setMetrics(data.metrics);
      }
    } catch (err: any) {
      console.error('Failed to load sentinel data:', err);
    }
  };

  // Load Recent Telemetry Events
  const fetchRecentEvents = async () => {
    try {
      const res = await fetch('/api/sentinel/events/recent', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setRecentEvents(data.events);
      }
    } catch (err: any) {
      console.error('Failed to load recent events:', err);
    }
  };

  // Load Faculty Workload Data
  const fetchWorkloadData = async () => {
    try {
      const res = await fetch('/api/workload/faculty?term=2025-SPRING', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setFacultyList(data.faculty);
        setWorkloadSummary(data.summary);
      }
    } catch (err: any) {
      console.error('Failed to load workload data:', err);
    }
  };

  // Load Faculty Dossier Data
  const fetchDossierData = async (facId: string) => {
    try {
      const res = await fetch(`/api/workload/faculty/${facId}/dossier`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setDossierData(data);
      }
    } catch (err: any) {
      console.error('Failed to load dossier data:', err);
    }
  };

  useEffect(() => {
    const loadAll = async () => {
      setLoading(true);
      await Promise.all([fetchSentinelData(), fetchRecentEvents(), fetchWorkloadData(), fetchDossierData(dossierFacultyId)]);
      setLoading(false);
    };
    loadAll();
  }, [authContextToken, dossierFacultyId]);

  // Handle Cohort Re-evaluation
  const handleEvaluateCohort = async () => {
    setEvaluatingCohort(true);
    try {
      const res = await fetch('/api/sentinel/evaluate-cohort', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        showToast('success', data.message);
        await fetchSentinelData();
      } else {
        showToast('error', data.error || 'Evaluation failed');
      }
    } catch (err: any) {
      showToast('error', err.message);
    } finally {
      setEvaluatingCohort(false);
    }
  };

  // View Trajectory
  const handleViewTrajectory = async (stuId: string) => {
    setTrajectoryLoading(true);
    setSelectedStudentTrajectory(null);
    try {
      const res = await fetch(`/api/sentinel/student/${stuId}/trajectory`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setSelectedStudentTrajectory(data);
      } else {
        showToast('error', data.error || 'Could not fetch trajectory');
      }
    } catch (err: any) {
      showToast('error', err.message);
    } finally {
      setTrajectoryLoading(false);
    }
  };

  // Submit Intervention
  const handleSubmitIntervention = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetStudentId || !interventionNotes) {
      showToast('error', 'Please fill in required fields');
      return;
    }
    setSubmittingIntervention(true);
    try {
      const res = await fetch('/api/sentinel/interventions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          student_id: targetStudentId,
          intervention_type: interventionType,
          notes: interventionNotes,
          follow_up_date: interventionFollowUp || null,
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast('success', 'Intervention case logged and assigned successfully');
        setInterventionModalOpen(false);
        setInterventionNotes('');
        await fetchSentinelData();
        if (selectedStudentTrajectory && selectedStudentTrajectory.student.id === targetStudentId) {
          await handleViewTrajectory(targetStudentId);
        }
      } else {
        showToast('error', data.error || 'Failed to log intervention');
      }
    } catch (err: any) {
      showToast('error', err.message);
    } finally {
      setSubmittingIntervention(false);
    }
  };

  // Submit Telemetry Event
  const handleIngestEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingEvent(true);
    try {
      let metaParsed = null;
      try {
        metaParsed = ingestMetadata ? JSON.parse(ingestMetadata) : null;
      } catch (e) {
        metaParsed = { info: ingestMetadata };
      }

      const res = await fetch('/api/sentinel/events/ingest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          student_id: ingestStudentId,
          source_channel: ingestChannel,
          event_timestamp: new Date().toISOString(),
          metadata: metaParsed,
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast('success', 'Telemetry ingested & risk profile updated');
        setIngestModalOpen(false);
        await Promise.all([fetchSentinelData(), fetchRecentEvents()]);
      } else {
        showToast('error', data.error || 'Ingest failed');
      }
    } catch (err: any) {
      showToast('error', err.message);
    } finally {
      setSubmittingEvent(false);
    }
  };

  // Submit Workload Allocation
  const handleAllocateWorkload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!allocateDesc || !allocateHours) {
      showToast('error', 'Please fill in description and hours');
      return;
    }
    setSubmittingAllocate(true);
    try {
      const res = await fetch('/api/workload/allocate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          faculty_id: allocateFacultyId,
          term_id: '2025-SPRING',
          activity_category: allocateCategory,
          description: allocateDesc,
          hours_per_week: parseFloat(allocateHours),
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast('success', 'Workload logged successfully');
        setAllocateModalOpen(false);
        setAllocateDesc('');
        await fetchWorkloadData();
      } else {
        showToast('error', data.error || 'Workload allocation failed');
      }
    } catch (err: any) {
      showToast('error', err.message);
    } finally {
      setSubmittingAllocate(false);
    }
  };

  // Verify Workload Item
  const handleVerifyWorkload = async (id: string) => {
    try {
      const res = await fetch(`/api/workload/verify/${id}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        showToast('success', 'Workload verified by HOD');
        await fetchWorkloadData();
      }
    } catch (err: any) {
      showToast('error', err.message);
    }
  };

  // Synthesize CAS Dossier
  const handleSynthesizeDossier = async () => {
    setSynthesizingDossier(true);
    try {
      const res = await fetch('/api/workload/dossier/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ faculty_id: dossierFacultyId }),
      });
      const data = await res.json();
      if (data.success) {
        setSynthesizedDossier(data.dossier);
        showToast('success', 'UGC/AICTE Promotion Dossier generated with SHA-256 seal');
      } else {
        showToast('error', data.error || 'Failed to generate dossier');
      }
    } catch (err: any) {
      showToast('error', err.message);
    } finally {
      setSynthesizingDossier(false);
    }
  };

  // Add PBAS Milestone
  const handleAddMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!milestoneTitle || !milestonePoints) {
      showToast('error', 'Please fill required fields');
      return;
    }
    setSubmittingMilestone(true);
    try {
      const res = await fetch('/api/workload/dossier/milestone', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          faculty_id: dossierFacultyId,
          milestone_type: milestoneType,
          title: milestoneTitle,
          points_awarded: parseFloat(milestonePoints),
          audit_ref: milestoneAuditRef || null,
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast('success', 'PBAS Milestone added');
        setMilestoneModalOpen(false);
        setMilestoneTitle('');
        setMilestoneAuditRef('');
        await fetchDossierData(dossierFacultyId);
      } else {
        showToast('error', data.error || 'Failed to add milestone');
      }
    } catch (err: any) {
      showToast('error', err.message);
    } finally {
      setSubmittingMilestone(false);
    }
  };

  // Filtered Students
  const filteredStudents = students.filter((s) => {
    const matchesStatus = statusFilter === 'ALL' || s.status === statusFilter;
    const matchesSearch =
      s.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.enrollment_id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.department?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 font-sans">
      {/* Top Banner Header */}
      <div className="p-6 rounded-xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1">
            <h1 className="text-xl font-bold tracking-tight text-[var(--color-text-primary)]">
              Retention Sentinel &amp; Faculty Workload Equilibrium
            </h1>
            <p className="text-xs text-[var(--color-text-secondary)]">
              Multi-channel student disengagement detection via exponential time-decay signals alongside UGC/AICTE 7th Pay Commission faculty burnout balancing and PBAS dossier generation.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleEvaluateCohort}
              disabled={evaluatingCohort}
              className="h-10 px-4 rounded-md bg-[#3B82F6] hover:bg-[#2563EB] text-white text-xs font-medium shadow-sm transition-colors flex items-center space-x-2 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${evaluatingCohort ? 'animate-spin' : ''}`} />
              <span>{evaluatingCohort ? 'Synthesizing...' : 'Re-Evaluate Cohort'}</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 pt-3 border-t border-[var(--color-border)] overflow-x-auto">
          <button
            onClick={() => setActiveTab('sentinel')}
            className={`px-3.5 py-2 rounded-md text-xs font-medium transition-colors flex items-center space-x-2 ${
              activeTab === 'sentinel'
                ? 'bg-[var(--color-surface-secondary)] text-[var(--color-text-primary)] border border-[var(--color-border)] shadow-sm'
                : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-hover)]'
            }`}
          >
            <Activity className="w-4 h-4 text-[#F43F5E]" />
            <span>At-Risk Student Triage Radar</span>
            {metrics.criticalCount > 0 && (
              <span className="px-2 py-0.5 text-[10px] font-mono bg-[#F43F5E]/15 text-[#F43F5E] border border-[#F43F5E]/30 rounded-sm font-semibold">
                {metrics.criticalCount} Critical
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('telemetry')}
            className={`px-3.5 py-2 rounded-md text-xs font-medium transition-colors flex items-center space-x-2 ${
              activeTab === 'telemetry'
                ? 'bg-[var(--color-surface-secondary)] text-[var(--color-text-primary)] border border-[var(--color-border)] shadow-sm'
                : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-hover)]'
            }`}
          >
            <Clock className="w-4 h-4 text-[#3B82F6]" />
            <span>Campus Telemetry Stream</span>
          </button>
          <button
            onClick={() => setActiveTab('workload')}
            className={`px-3.5 py-2 rounded-md text-xs font-medium transition-colors flex items-center space-x-2 ${
              activeTab === 'workload'
                ? 'bg-[var(--color-surface-secondary)] text-[var(--color-text-primary)] border border-[var(--color-border)] shadow-sm'
                : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-hover)]'
            }`}
          >
            <Sliders className="w-4 h-4 text-[#F59E0B]" />
            <span>Faculty Workload Equilibrium</span>
          </button>
          <button
            onClick={() => setActiveTab('dossier')}
            className={`px-3.5 py-2 rounded-md text-xs font-medium transition-colors flex items-center space-x-2 ${
              activeTab === 'dossier'
                ? 'bg-[var(--color-surface-secondary)] text-[var(--color-text-primary)] border border-[var(--color-border)] shadow-sm'
                : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-hover)]'
            }`}
          >
            <Award className="w-4 h-4 text-[#10B981]" />
            <span>UGC/AICTE CAS Dossier</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: COUNSELOR TRIAGE & RETENTION SENTINEL                              */}
      {/* ========================================================================= */}
      {activeTab === 'sentinel' && (
        <div className="space-y-6">
          {/* Executive Metrics Ribbon */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="bg-slate-900/60 dark:bg-slate-900 p-4 rounded-xl border border-slate-800 shadow-sm">
              <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase">
                <span>Total Monitored</span>
                <UserCheck className="w-4 h-4 text-blue-400" />
              </div>
              <div className="text-2xl font-bold text-slate-100 mt-2">{metrics.totalTracked}</div>
              <div className="text-xs text-slate-500 mt-1">Under multi-signal telemetry</div>
            </div>

            <div className="bg-slate-900/60 dark:bg-slate-900 p-4 rounded-xl border border-red-900/50 shadow-sm">
              <div className="flex items-center justify-between text-red-400 text-xs font-semibold uppercase">
                <span>Critical Triage</span>
                <AlertTriangle className="w-4 h-4 text-red-500" />
              </div>
              <div className="text-2xl font-bold text-red-400 mt-2">{metrics.criticalCount}</div>
              <div className="text-xs text-red-300/80 mt-1">Risk index &ge; 70.0</div>
            </div>

            <div className="bg-slate-900/60 dark:bg-slate-900 p-4 rounded-xl border border-amber-900/50 shadow-sm">
              <div className="flex items-center justify-between text-amber-400 text-xs font-semibold uppercase">
                <span>Elevated Risk</span>
                <Flame className="w-4 h-4 text-amber-500" />
              </div>
              <div className="text-2xl font-bold text-amber-400 mt-2">{metrics.elevatedCount}</div>
              <div className="text-xs text-amber-300/80 mt-1">Risk index 50.0 - 69.9</div>
            </div>

            <div className="bg-slate-900/60 dark:bg-slate-900 p-4 rounded-xl border border-sky-900/50 shadow-sm">
              <div className="flex items-center justify-between text-sky-400 text-xs font-semibold uppercase">
                <span>Monitoring</span>
                <Clock className="w-4 h-4 text-sky-400" />
              </div>
              <div className="text-2xl font-bold text-sky-400 mt-2">{metrics.monitoringCount}</div>
              <div className="text-xs text-sky-300/80 mt-1">Risk index 25.0 - 49.9</div>
            </div>

            <div className="bg-slate-900/60 dark:bg-slate-900 p-4 rounded-xl border border-emerald-900/50 shadow-sm">
              <div className="flex items-center justify-between text-emerald-400 text-xs font-semibold uppercase">
                <span>Cohort Mean Risk</span>
                <TrendingUp className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-2xl font-bold text-emerald-400 mt-2">{metrics.meanCohortRisk}</div>
              <div className="text-xs text-slate-400 mt-1">Scale 0 - 100 Decay Score</div>
            </div>
          </div>

          {/* Controls: Search & Filter */}
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-slate-900/80 p-4 rounded-xl border border-slate-800">
            <div className="flex items-center gap-2 w-full md:w-auto">
              <div className="relative w-full md:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search student, enrollment, or dept..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-rose-500"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto">
              {['ALL', 'CRITICAL_INTERVENTION', 'ELEVATED_RISK', 'MONITORING', 'HEALTHY'].map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
                    statusFilter === st
                      ? 'bg-rose-600 text-white'
                      : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  {st.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          {/* Student Risk Profiles Table */}
          <div className="bg-slate-900/80 rounded-xl border border-slate-800 overflow-hidden shadow-lg">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-950/80 text-slate-400 text-xs uppercase tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Composite Risk</th>
                    <th className="py-3 px-4">Channel Signals (LMS / Dining / Fee / Att)</th>
                    <th className="py-3 px-4">Primary Drivers</th>
                    <th className="py-3 px-4">Status & Advisor</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {filteredStudents.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-500">
                        No students found matching the selected filters.
                      </td>
                    </tr>
                  ) : (
                    filteredStudents.map((stu) => {
                      const isCritical = stu.status === 'CRITICAL_INTERVENTION';
                      const isElevated = stu.status === 'ELEVATED_RISK';
                      const isMonitoring = stu.status === 'MONITORING';

                      return (
                        <tr key={stu.student_id} className="hover:bg-slate-800/40 transition-colors">
                          <td className="py-3.5 px-4">
                            <div className="font-semibold text-slate-100">{stu.full_name}</div>
                            <div className="text-xs text-slate-400">
                              {stu.enrollment_id} &bull; {stu.department} (Sem {stu.semester})
                            </div>
                          </td>

                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-2">
                              <div
                                className={`text-lg font-extrabold ${
                                  isCritical
                                    ? 'text-red-400'
                                    : isElevated
                                    ? 'text-amber-400'
                                    : isMonitoring
                                    ? 'text-sky-400'
                                    : 'text-emerald-400'
                                }`}
                              >
                                {stu.composite_risk_score.toFixed(1)}
                              </div>
                              <div className="w-16 h-2 bg-slate-800 rounded-full overflow-hidden">
                                <div
                                  className={`h-full ${
                                    isCritical
                                      ? 'bg-red-500'
                                      : isElevated
                                      ? 'bg-amber-500'
                                      : isMonitoring
                                      ? 'bg-sky-500'
                                      : 'bg-emerald-500'
                                  }`}
                                  style={{ width: `${Math.min(100, stu.composite_risk_score)}%` }}
                                />
                              </div>
                            </div>
                          </td>

                          <td className="py-3.5 px-4">
                            <div className="grid grid-cols-2 gap-1 text-xs">
                              <span className="text-slate-400">
                                LMS Decay:{' '}
                                <strong className={stu.lms_decay_score > 60 ? 'text-red-400' : 'text-slate-200'}>
                                  {stu.lms_decay_score}%
                                </strong>
                              </span>
                              <span className="text-slate-400">
                                Dining:{' '}
                                <strong className={stu.dining_anomalies_score > 60 ? 'text-red-400' : 'text-slate-200'}>
                                  {stu.dining_anomalies_score}%
                                </strong>
                              </span>
                              <span className="text-slate-400">
                                Fee:{' '}
                                <strong className={stu.fee_friction_score > 60 ? 'text-amber-400' : 'text-slate-200'}>
                                  {stu.fee_friction_score}%
                                </strong>
                              </span>
                              <span className="text-slate-400">
                                Attendance:{' '}
                                <strong className={stu.attendance_drop_score > 60 ? 'text-red-400' : 'text-slate-200'}>
                                  {stu.attendance_drop_score}%
                                </strong>
                              </span>
                            </div>
                          </td>

                          <td className="py-3.5 px-4 max-w-xs">
                            <ul className="text-xs text-slate-300 space-y-0.5 list-disc list-inside">
                              {stu.primary_drivers.slice(0, 2).map((d: string, idx: number) => (
                                <li key={idx} className="truncate" title={d}>
                                  {d}
                                </li>
                              ))}
                            </ul>
                          </td>

                          <td className="py-3.5 px-4">
                            <span
                              className={`inline-block px-2.5 py-0.5 text-xs font-semibold rounded-full border ${
                                isCritical
                                  ? 'bg-red-500/20 text-red-300 border-red-500/40'
                                  : isElevated
                                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                                  : isMonitoring
                                  ? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
                                  : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                              }`}
                            >
                              {stu.status.replace('_', ' ')}
                            </span>
                            <div className="text-xs text-slate-400 mt-1">
                              {stu.advisor_name ? `Adv: ${stu.advisor_name}` : 'Unassigned'}
                            </div>
                          </td>

                          <td className="py-3.5 px-4 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                onClick={() => handleViewTrajectory(stu.student_id)}
                                className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg transition-all flex items-center gap-1"
                                title="View Multi-Signal Trajectory"
                              >
                                <Eye className="w-3.5 h-3.5" /> Trajectory
                              </button>
                              <button
                                onClick={() => {
                                  setTargetStudentId(stu.student_id);
                                  setInterventionModalOpen(true);
                                }}
                                className="px-2.5 py-1.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-medium rounded-lg transition-all flex items-center gap-1 shadow"
                              >
                                <HeartHandshake className="w-3.5 h-3.5" /> Intervene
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
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: LIVE TELEMETRY INGESTION STREAM                                    */}
      {/* ========================================================================= */}
      {activeTab === 'telemetry' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between bg-slate-900/80 p-4 rounded-xl border border-slate-800">
            <div>
              <h2 className="text-lg font-bold text-slate-100">Live Multi-Signal Telemetry Ingestion</h2>
              <p className="text-xs text-slate-400">
                Continuous campus signal ingestion from turnstiles, mess halls, LMS access points, and finance gateways.
              </p>
            </div>
            <button
              onClick={() => setIngestModalOpen(true)}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-sm rounded-xl transition-all flex items-center gap-2 shadow"
            >
              <Plus className="w-4 h-4" /> Ingest Telemetry Signal
            </button>
          </div>

          <div className="bg-slate-900/80 rounded-xl border border-slate-800 overflow-hidden shadow-lg">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-950/80 text-slate-400 text-xs uppercase tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Channel</th>
                    <th className="py-3 px-4">Timestamp</th>
                    <th className="py-3 px-4">Metadata Payload</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {recentEvents.map((evt) => (
                    <tr key={evt.id} className="hover:bg-slate-800/40">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-100">{evt.student_name || evt.student_id}</div>
                        <div className="text-xs text-slate-400">{evt.enrollment_id}</div>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            evt.source_channel === 'DINING_SWIPE'
                              ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30'
                              : evt.source_channel === 'LMS_LOGIN'
                              ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'
                              : evt.source_channel === 'FEE_PAYMENT'
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                          }`}
                        >
                          {evt.source_channel === 'DINING_SWIPE' && <Coffee className="w-3 h-3" />}
                          {evt.source_channel === 'LMS_LOGIN' && <BookOpen className="w-3 h-3" />}
                          {evt.source_channel === 'FEE_PAYMENT' && <DollarSign className="w-3 h-3" />}
                          {evt.source_channel}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-400">
                        {new Date(evt.event_timestamp).toLocaleString()}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-slate-300">
                        {evt.metadata ? JSON.stringify(evt.metadata) : 'None'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: FACULTY WORKLOAD EQUILIBRIUM & BURNOUT RADAR                      */}
      {/* ========================================================================= */}
      {activeTab === 'workload' && (
        <div className="space-y-6">
          {/* Workload Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-900/60 p-5 rounded-xl border border-slate-800">
              <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase">
                <span>Faculty Members Active</span>
                <Sliders className="w-4 h-4 text-indigo-400" />
              </div>
              <div className="text-3xl font-bold text-slate-100 mt-2">{workloadSummary.totalFaculty}</div>
              <div className="text-xs text-slate-500 mt-1">Teaching & research appointments</div>
            </div>

            <div className="bg-slate-900/60 p-5 rounded-xl border border-rose-900/40">
              <div className="flex items-center justify-between text-rose-400 text-xs font-semibold uppercase">
                <span>Severe Burnout Alerts</span>
                <Flame className="w-4 h-4 text-rose-500" />
              </div>
              <div className="text-3xl font-bold text-rose-400 mt-2">{workloadSummary.burnoutAlertCount}</div>
              <div className="text-xs text-rose-300/80 mt-1">&gt; 48.0 weighted hours / week (AICTE statutory cap)</div>
            </div>

            <div className="bg-slate-900/60 p-5 rounded-xl border border-indigo-900/40">
              <div className="flex items-center justify-between text-indigo-400 text-xs font-semibold uppercase">
                <span>Department Average Load</span>
                <TrendingUp className="w-4 h-4 text-indigo-400" />
              </div>
              <div className="text-3xl font-bold text-indigo-400 mt-2">{workloadSummary.avgWeightedHours} hrs</div>
              <div className="text-xs text-indigo-300/80 mt-1">Weighted standard hours per week</div>
            </div>
          </div>

          {/* Allocation Actions Header */}
          <div className="flex items-center justify-between bg-slate-900/80 p-4 rounded-xl border border-slate-800">
            <div>
              <h2 className="text-lg font-bold text-slate-100">Faculty Equilibrium Ledger (Term: 2025-SPRING)</h2>
              <p className="text-xs text-slate-400">
                Cognitive evaluation balancing: lectures, labs, committee overhead, and sponsored research tracking.
              </p>
            </div>
            <button
              onClick={() => setAllocateModalOpen(true)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm rounded-xl transition-all flex items-center gap-2 shadow"
            >
              <Plus className="w-4 h-4" /> Allocate Workload Item
            </button>
          </div>

          {/* Faculty Workload Table */}
          <div className="bg-slate-900/80 rounded-xl border border-slate-800 overflow-hidden shadow-lg">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-950/80 text-slate-400 text-xs uppercase tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4">Faculty Member</th>
                    <th className="py-3 px-4">Teaching / Labs</th>
                    <th className="py-3 px-4">Research & Guidance</th>
                    <th className="py-3 px-4">Committees & Grading</th>
                    <th className="py-3 px-4">Total Weighted Load</th>
                    <th className="py-3 px-4">Burnout Radar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {facultyList.map((fac) => {
                    const isBurnout = fac.isBurnoutRisk;
                    const isStrained = fac.equilibriumStatus === 'STRAINED';

                    return (
                      <tr key={fac.id} className="hover:bg-slate-800/40">
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-slate-100">{fac.full_name}</div>
                          <div className="text-xs text-slate-400">
                            {fac.role} &bull; {fac.department}
                          </div>
                        </td>

                        <td className="py-3.5 px-4 text-xs">
                          <div>
                            Lectures: <strong>{fac.categories?.DIRECT_TEACHING || 0} hrs</strong>
                          </div>
                          <div className="text-slate-400">
                            Labs: <strong>{fac.categories?.LAB_SUPERVISION || 0} hrs</strong>
                          </div>
                        </td>

                        <td className="py-3.5 px-4 text-xs">
                          <div>
                            Sponsored R&amp;D: <strong>{fac.categories?.RESEARCH_SPONSORED || 0} hrs</strong>
                          </div>
                        </td>

                        <td className="py-3.5 px-4 text-xs">
                          <div>
                            Committees: <strong>{fac.categories?.COMMITTEE_SERVICE || 0} hrs</strong>
                          </div>
                          <div className="text-slate-400">
                            Grading: <strong>{fac.categories?.GRADING_COGNITIVE || 0} hrs</strong>
                          </div>
                        </td>

                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2">
                            <span
                              className={`text-base font-extrabold ${
                                isBurnout ? 'text-red-400' : isStrained ? 'text-amber-400' : 'text-emerald-400'
                              }`}
                            >
                              {fac.totalWeightedHours} hrs/wk
                            </span>
                          </div>
                          <div className="text-xs text-slate-500">Raw: {fac.totalRawHours} hrs</div>
                        </td>

                        <td className="py-3.5 px-4">
                          {isBurnout ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold bg-red-600/20 text-red-300 border border-red-500/40 rounded-full animate-pulse">
                              <Flame className="w-3.5 h-3.5 text-red-400" /> BURNOUT ALERT (&gt;48h)
                            </span>
                          ) : isStrained ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded-full">
                              <AlertTriangle className="w-3.5 h-3.5 text-amber-400" /> STRAINED (42-48h)
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded-full">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> EQUILIBRIUM OPTIMAL
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: UGC / AICTE CAS PROMOTION DOSSIER GENERATOR                        */}
      {/* ========================================================================= */}
      {activeTab === 'dossier' && (
        <div className="space-y-6">
          <div className="bg-slate-900/80 p-5 rounded-xl border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="w-full md:w-auto">
              <label className="text-xs text-slate-400 uppercase font-semibold block mb-1">
                Select Faculty Candidate
              </label>
              <select
                value={dossierFacultyId}
                onChange={(e) => {
                  setDossierFacultyId(e.target.value);
                  fetchDossierData(e.target.value);
                  setSynthesizedDossier(null);
                }}
                className="bg-slate-950 border border-slate-800 text-slate-200 text-sm rounded-lg px-4 py-2 w-full md:w-72 focus:outline-none focus:border-rose-500"
              >
                {facultyList.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.full_name} ({f.department})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setMilestoneModalOpen(true)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium rounded-xl transition-all flex items-center gap-2"
              >
                <Plus className="w-4 h-4" /> Add PBAS Milestone
              </button>
              <button
                onClick={handleSynthesizeDossier}
                disabled={synthesizingDossier}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold rounded-xl shadow-lg transition-all flex items-center gap-2 disabled:opacity-50"
              >
                <Award className="w-4 h-4" />
                {synthesizingDossier ? 'Synthesizing...' : 'Generate UGC CAS Dossier'}
              </button>
            </div>
          </div>

          {/* Dossier Scorecard Metrics */}
          {dossierData && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800">
                <div className="text-xs text-slate-400 font-semibold uppercase">Total PBAS API Score</div>
                <div className="text-3xl font-extrabold text-emerald-400 mt-2">
                  {dossierData.metrics.totalApiScore} pts
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  Threshold: {dossierData.metrics.qualifyingThreshold} pts (Stage IV CAS)
                </div>
              </div>

              <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800">
                <div className="text-xs text-slate-400 font-semibold uppercase">CAS Eligibility</div>
                <div className="mt-2">
                  {dossierData.metrics.eligibleForPromotion ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/20 text-emerald-300 text-xs font-bold rounded-full border border-emerald-500/40">
                      <CheckCircle2 className="w-3.5 h-3.5" /> ELIGIBLE FOR CAS PROMOTION
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/20 text-amber-300 text-xs font-bold rounded-full border border-amber-500/40">
                      <Clock className="w-3.5 h-3.5" /> UNDER ACCRUAL ({dossierData.metrics.totalApiScore}/75)
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-500 mt-2">UGC 7th Pay Commission Standard</div>
              </div>

              <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800">
                <div className="text-xs text-slate-400 font-semibold uppercase">Scopus &amp; Patents</div>
                <div className="text-2xl font-bold text-indigo-400 mt-2">
                  {(dossierData.metrics.pointBreakdown.PUB_SCOPUS || 0) + (dossierData.metrics.pointBreakdown.PATENT || 0)} pts
                </div>
                <div className="text-xs text-slate-500 mt-1">Research Publications &amp; IPR</div>
              </div>

              <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800">
                <div className="text-xs text-slate-400 font-semibold uppercase">Teaching &amp; Grants</div>
                <div className="text-2xl font-bold text-sky-400 mt-2">
                  {(dossierData.metrics.pointBreakdown.TEACHING_INDEX || 0) +
                    (dossierData.metrics.pointBreakdown.GRANT_SANCTIONED || 0)} pts
                </div>
                <div className="text-xs text-slate-500 mt-1">Student Evaluations &amp; Extramural Funding</div>
              </div>
            </div>
          )}

          {/* Generated Dossier Document Card */}
          {synthesizedDossier && (
            <div className="bg-slate-950 p-6 rounded-2xl border-2 border-emerald-500/50 shadow-2xl relative overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
                <div>
                  <div className="text-xs text-emerald-400 font-bold uppercase tracking-wider">
                    Official UGC/AICTE CAS Promotion Dossier Certificate
                  </div>
                  <h3 className="text-xl font-bold text-white mt-1">
                    Dossier Ref: {synthesizedDossier.dossierNumber}
                  </h3>
                </div>
                <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 font-bold text-xs rounded-full border border-emerald-500/40">
                  {synthesizedDossier.promotionRecommendation}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-300 mb-6">
                <div>
                  Candidate: <strong className="text-white">{synthesizedDossier.facultyName}</strong>
                </div>
                <div>
                  Department: <strong className="text-white">{synthesizedDossier.department}</strong>
                </div>
                <div>
                  Designation: <strong className="text-white">{synthesizedDossier.designation}</strong>
                </div>
                <div>
                  Academic Year: <strong className="text-white">{synthesizedDossier.academicYear}</strong>
                </div>
                <div>
                  Total API Accrued: <strong className="text-emerald-400">{synthesizedDossier.totalApiScore} Points</strong>
                </div>
                <div>
                  Min Requirement: <strong className="text-white">{synthesizedDossier.statutoryThreshold} Points</strong>
                </div>
              </div>

              <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                <div className="text-xs text-slate-400 font-semibold mb-1 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Cryptographic Integrity Signature (SHA-256)
                </div>
                <div className="font-mono text-xs text-emerald-300 break-all select-all">
                  {synthesizedDossier.cryptographicProofHash}
                </div>
              </div>
            </div>
          )}

          {/* Milestones Table */}
          {dossierData && (
            <div className="bg-slate-900/80 rounded-xl border border-slate-800 overflow-hidden shadow-lg">
              <div className="p-4 border-b border-slate-800">
                <h3 className="text-sm font-bold text-slate-100">Itemized CAS PBAS Milestones &amp; Audit Logs</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-950/80 text-slate-400 text-xs uppercase tracking-wider border-b border-slate-800">
                    <tr>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Title &amp; Description</th>
                      <th className="py-3 px-4">Audit Reference</th>
                      <th className="py-3 px-4">Awarded Date</th>
                      <th className="py-3 px-4 text-right">Points</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-slate-300">
                    {dossierData.milestones.map((m: any) => (
                      <tr key={m.id} className="hover:bg-slate-800/40">
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 bg-indigo-500/20 text-indigo-300 rounded text-xs font-semibold">
                            {m.milestone_type}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-medium text-slate-100">{m.title}</td>
                        <td className="py-3 px-4 font-mono text-xs text-slate-400">{m.audit_ref || 'Verified'}</td>
                        <td className="py-3 px-4 text-xs text-slate-400">{m.awarded_date}</td>
                        <td className="py-3 px-4 text-right font-bold text-emerald-400">+{m.points_awarded} pts</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: STUDENT LONGITUDINAL TRAJECTORY                                   */}
      {/* ========================================================================= */}
      {selectedStudentTrajectory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 bg-[var(--color-surface-primary)]">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-950">
              <div>
                <h3 className="text-lg font-bold text-white">
                  Longitudinal Telemetry Trajectory: {selectedStudentTrajectory.student.full_name}
                </h3>
                <p className="text-xs text-slate-400">
                  {selectedStudentTrajectory.student.enrollment_id} &bull; {selectedStudentTrajectory.student.department}
                </p>
              </div>
              <button
                onClick={() => setSelectedStudentTrajectory(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6">
              {/* Profile Overview */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-slate-950 p-4 rounded-xl border border-slate-800">
                <div>
                  <div className="text-xs text-slate-400 uppercase font-semibold">Composite Risk</div>
                  <div className="text-2xl font-bold text-rose-400 mt-1">
                    {selectedStudentTrajectory.profile.composite_risk_score}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 uppercase font-semibold">LMS Inactivity Decay</div>
                  <div className="text-2xl font-bold text-indigo-400 mt-1">
                    {selectedStudentTrajectory.profile.lms_decay_score}%
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 uppercase font-semibold">Dining Hall Anomaly</div>
                  <div className="text-2xl font-bold text-orange-400 mt-1">
                    {selectedStudentTrajectory.profile.dining_anomalies_score}%
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 uppercase font-semibold">Status</div>
                  <div className="text-sm font-bold text-white mt-2">
                    {selectedStudentTrajectory.profile.status}
                  </div>
                </div>
              </div>

              {/* Interventions History */}
              <div>
                <h4 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
                  <HeartHandshake className="w-4 h-4 text-rose-400" /> Counselor Interventions History
                </h4>
                {selectedStudentTrajectory.interventions.length === 0 ? (
                  <div className="text-xs text-slate-500 bg-slate-950 p-3 rounded-lg border border-slate-800">
                    No counseling or academic interventions recorded yet for this student.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {selectedStudentTrajectory.interventions.map((inv: any) => (
                      <div key={inv.id} className="p-3 bg-slate-950 rounded-lg border border-slate-800 text-xs">
                        <div className="flex items-center justify-between font-semibold text-slate-200">
                          <span className="text-rose-400">{inv.intervention_type.replace('_', ' ')}</span>
                          <span className="text-slate-500">{new Date(inv.created_at).toLocaleDateString()}</span>
                        </div>
                        <p className="text-slate-300 mt-1">{inv.notes}</p>
                        <div className="text-slate-500 mt-1">Advisor: {inv.advisor_name} &bull; Status: {inv.status}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Telemetry Stream */}
              <div>
                <h4 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-amber-400" /> Multi-Channel Raw Telemetry Logs
                </h4>
                <div className="bg-slate-950 rounded-xl border border-slate-800 max-h-60 overflow-y-auto divide-y divide-slate-800">
                  {selectedStudentTrajectory.events.map((evt: any) => (
                    <div key={evt.id} className="p-3 text-xs flex items-center justify-between">
                      <div>
                        <span className="font-semibold text-slate-200">{evt.source_channel}</span>
                        <div className="font-mono text-slate-400 mt-0.5">
                          {evt.metadata ? JSON.stringify(evt.metadata) : 'No metadata'}
                        </div>
                      </div>
                      <span className="text-slate-500">{new Date(evt.event_timestamp).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: LOG COUNSELOR INTERVENTION                                        */}
      {/* ========================================================================= */}
      {interventionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 bg-[var(--color-surface-primary)]">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-950">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <HeartHandshake className="w-5 h-5 text-rose-500" /> Log Counselor Intervention
              </h3>
              <button
                onClick={() => setInterventionModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitIntervention} className="p-6 space-y-4">
              <div>
                <label className="text-xs text-slate-300 uppercase font-semibold block mb-1">
                  Intervention Protocol
                </label>
                <select
                  value={interventionType}
                  onChange={(e) => setInterventionType(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-slate-100 focus:outline-none focus:border-rose-500"
                >
                  <option value="WELLNESS_CHECK">Wellness &amp; Mental Health Counseling</option>
                  <option value="ACADEMIC_TUTORING">Academic Tutoring &amp; Remedial Coaching</option>
                  <option value="FINANCIAL_AID_REFERRAL">Financial Aid &amp; Emergency Bursary Referral</option>
                  <option value="HOSTEL_WARDEN_FOLLOWUP">Hostel Warden In-Person Room Check</option>
                  <option value="MEAL_INSECURITY_RELIEF">Emergency Mess &amp; Meal Voucher Relief</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-300 uppercase font-semibold block mb-1">
                  Clinical &amp; Advisory Case Notes
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="Document specific triggers observed, counseling dialogue, and immediate action steps..."
                  value={interventionNotes}
                  onChange={(e) => setInterventionNotes(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="text-xs text-slate-300 uppercase font-semibold block mb-1">
                  Target Follow-Up Date
                </label>
                <input
                  type="date"
                  value={interventionFollowUp}
                  onChange={(e) => setInterventionFollowUp(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-slate-100 focus:outline-none focus:border-rose-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setInterventionModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingIntervention}
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold rounded-lg shadow-lg disabled:opacity-50"
                >
                  {submittingIntervention ? 'Saving...' : 'Record Case & Assign'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: INGEST TELEMETRY SIGNAL                                            */}
      {/* ========================================================================= */}
      {ingestModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 bg-[var(--color-surface-primary)]">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-950">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Zap className="w-5 h-5 text-amber-500" /> Ingest Campus Telemetry Signal
              </h3>
              <button
                onClick={() => setIngestModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleIngestEvent} className="p-6 space-y-4">
              <div>
                <label className="text-xs text-slate-300 uppercase font-semibold block mb-1">Target Student</label>
                <select
                  value={ingestStudentId}
                  onChange={(e) => setIngestStudentId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-slate-100"
                >
                  {students.map((s) => (
                    <option key={s.student_id} value={s.student_id}>
                      {s.full_name} ({s.enrollment_id})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-300 uppercase font-semibold block mb-1">Source Channel</label>
                <select
                  value={ingestChannel}
                  onChange={(e) => setIngestChannel(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-slate-100"
                >
                  <option value="DINING_SWIPE">Hostel Dining RFID Swipe</option>
                  <option value="LMS_LOGIN">LMS Learning Management Portal Login</option>
                  <option value="LIBRARY_ACCESS">Library Turnstile NFC Access</option>
                  <option value="FEE_PAYMENT">Fee Collection Gateway Payment</option>
                  <option value="ATTENDANCE">Biometric Classroom Attendance</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-300 uppercase font-semibold block mb-1">
                  Metadata (JSON format)
                </label>
                <textarea
                  rows={3}
                  value={ingestMetadata}
                  onChange={(e) => setIngestMetadata(e.target.value)}
                  className="w-full font-mono bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIngestModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 text-sm rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingEvent}
                  className="px-5 py-2 bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-sm rounded-lg shadow-lg disabled:opacity-50"
                >
                  {submittingEvent ? 'Ingesting...' : 'Ingest & Trigger Re-Score'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: ALLOCATE FACULTY WORKLOAD ITEM                                     */}
      {/* ========================================================================= */}
      {allocateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 bg-[var(--color-surface-primary)]">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-950">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Sliders className="w-5 h-5 text-indigo-400" /> Allocate Faculty Workload Item
              </h3>
              <button
                onClick={() => setAllocateModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAllocateWorkload} className="p-6 space-y-4">
              <div>
                <label className="text-xs text-slate-300 uppercase font-semibold block mb-1">Faculty Member</label>
                <select
                  value={allocateFacultyId}
                  onChange={(e) => setAllocateFacultyId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-slate-100"
                >
                  {facultyList.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.full_name} ({f.department})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-300 uppercase font-semibold block mb-1">Activity Category</label>
                <select
                  value={allocateCategory}
                  onChange={(e) => setAllocateCategory(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-slate-100"
                >
                  <option value="DIRECT_TEACHING">Direct Classroom Teaching (Multiplier 1.0)</option>
                  <option value="LAB_SUPERVISION">Lab Practicum Supervision (Multiplier 0.9)</option>
                  <option value="GRADING_COGNITIVE">Exam / CIA Cognitive Grading (Multiplier 1.2)</option>
                  <option value="COMMITTEE_SERVICE">Institutional Committee Service (Multiplier 1.0)</option>
                  <option value="RESEARCH_SPONSORED">Sponsored R&amp;D Projects &amp; PhD (Multiplier 1.1)</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-300 uppercase font-semibold block mb-1">
                  Activity Description
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. CS602 Cloud Security Lab Batches A & B"
                  value={allocateDesc}
                  onChange={(e) => setAllocateDesc(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-xs text-slate-300 uppercase font-semibold block mb-1">
                  Hours Per Week (Nominal)
                </label>
                <input
                  type="number"
                  step="0.5"
                  required
                  value={allocateHours}
                  onChange={(e) => setAllocateHours(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setAllocateModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 text-sm rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingAllocate}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm rounded-lg shadow-lg disabled:opacity-50"
                >
                  {submittingAllocate ? 'Allocating...' : 'Record Allocation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: ADD CAS PBAS MILESTONE                                             */}
      {/* ========================================================================= */}
      {milestoneModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 bg-[var(--color-surface-primary)]">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-950">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Award className="w-5 h-5 text-emerald-400" /> Add UGC / AICTE PBAS Milestone
              </h3>
              <button
                onClick={() => setMilestoneModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddMilestone} className="p-6 space-y-4">
              <div>
                <label className="text-xs text-slate-300 uppercase font-semibold block mb-1">Milestone Type</label>
                <select
                  value={milestoneType}
                  onChange={(e) => setMilestoneType(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-slate-100"
                >
                  <option value="PUB_SCOPUS">Research Paper in Scopus/WoS Indexed Journal (+15 pts)</option>
                  <option value="PATENT">Granted / Published Patent (+25 pts)</option>
                  <option value="PHD_GUIDED">Ph.D. Scholar Graduated / Awarded (+10 pts)</option>
                  <option value="GRANT_SANCTIONED">Extramural Sponsored Research Grant (+20 pts)</option>
                  <option value="TEACHING_INDEX">Teaching Performance Feedback Index (&ge; 4.5/5) (+25 pts)</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-300 uppercase font-semibold block mb-1">
                  Title / Milestone Description
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Distributed Consensus in Cloud Systems (IEEE Transactions)"
                  value={milestoneTitle}
                  onChange={(e) => setMilestoneTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-slate-100"
                />
              </div>

              <div>
                <label className="text-xs text-slate-300 uppercase font-semibold block mb-1">API Points</label>
                <input
                  type="number"
                  step="0.5"
                  required
                  value={milestonePoints}
                  onChange={(e) => setMilestonePoints(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-slate-100"
                />
              </div>

              <div>
                <label className="text-xs text-slate-300 uppercase font-semibold block mb-1">
                  Audit Reference / DOI / Patent No.
                </label>
                <input
                  type="text"
                  placeholder="e.g. DOI: 10.1109/TPDS.2024.12345"
                  value={milestoneAuditRef}
                  onChange={(e) => setMilestoneAuditRef(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-slate-100"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setMilestoneModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 text-sm rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingMilestone}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm rounded-lg shadow-lg disabled:opacity-50"
                >
                  {submittingMilestone ? 'Adding...' : 'Add Milestone to PBAS Dossier'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
export default RetentionSentinelPortal;
