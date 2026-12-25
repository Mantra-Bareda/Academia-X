import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  Lock,
  Unlock,
  Key,
  Cpu,
  FileText,
  FileCheck,
  AlertTriangle,
  Play,
  Plus,
  Save,
  Printer,
  CheckCircle2,
  Clock,
  Sparkles,
  Layers,
  Search,
  Eye,
  EyeOff,
  X,
  Compass,
  Check,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export function ExamVaultPortal() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<'quorum' | 'synthesizer' | 'vault' | 'center'>('quorum');
  const [loading, setLoading] = useState(true);

  // 1. Quorum & Papers State
  const [papers, setPapers] = useState<any[]>([]);
  const [selectedPaperId, setSelectedPaperId] = useState<string>('');
  const [authorizingShare, setAuthorizingShare] = useState<string | null>(null);

  // 2. Synthesizer State
  const [templates, setTemplates] = useState<any[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('');
  const [synthesizing, setSynthesizing] = useState(false);
  const [paperTitle, setPaperTitle] = useState('End-Semester Comprehensive Examination');
  const [examDate, setExamDate] = useState('2026-12-20');

  // 3. Question Vault State
  const [questions, setQuestions] = useState<any[]>([]);
  const [addQuestionModalOpen, setAddQuestionModalOpen] = useState(false);
  const [newQCourse, setNewQCourse] = useState('course-cs501');
  const [newQModule, setNewQModule] = useState('1');
  const [newQBloom, setNewQBloom] = useState('APPLY');
  const [newQDiff, setNewQDiff] = useState('0.60');
  const [newQMarks, setNewQMarks] = useState('10');
  const [newQTopic, setNewQTopic] = useState('');
  const [newQBody, setNewQBody] = useState('');
  const [depositingQ, setDepositingQ] = useState(false);

  // 4. Center Superintendent Secure Render State
  const [centerCode, setCenterCode] = useState('EXAM-CTR-KA04');
  const [decryptedPaper, setDecryptedPaper] = useState<any>(null);
  const [renderingPaper, setRenderingPaper] = useState(false);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);

  const getAuthToken = () => localStorage.getItem('academia_x_token') || localStorage.getItem('token') || '';

  useEffect(() => {
    loadAllData();
  }, []);

  useEffect(() => {
    if (selectedPaperId) {
      const p = papers.find((x) => x.id === selectedPaperId);
      if (p && p.isQuorumMet) {
        fetchDecryptedPaper(selectedPaperId, centerCode);
      } else {
        setDecryptedPaper(null);
      }
    }
  }, [selectedPaperId, centerCode]);

  const loadAllData = async () => {
    try {
      setLoading(true);
      // Fetch Papers
      const pRes = await fetch('/api/exam/papers', {
        headers: { Authorization: `Bearer ${getAuthToken()}` },
      });
      const pData = await pRes.json();
      if (pData.success) {
        setPapers(pData.papers || []);
        if (pData.papers?.length > 0 && !selectedPaperId) {
          setSelectedPaperId(pData.papers[0].id);
        }
      }

      // Fetch Templates
      const tRes = await fetch('/api/exam/templates?courseId=course-cs501', {
        headers: { Authorization: `Bearer ${getAuthToken()}` },
      });
      const tData = await tRes.json();
      if (tData.success && tData.templates?.length > 0) {
        setTemplates(tData.templates);
        setSelectedTemplateId(tData.templates[0].id);
      }

      // Fetch Questions
      const qRes = await fetch('/api/exam/questions?courseId=course-cs501', {
        headers: { Authorization: `Bearer ${getAuthToken()}` },
      });
      const qData = await qRes.json();
      if (qData.success) {
        setQuestions(qData.questions || []);
      }

      // Fetch Audit Logs
      const aRes = await fetch('/api/exam/audit-log', {
        headers: { Authorization: `Bearer ${getAuthToken()}` },
      });
      const aData = await aRes.json();
      if (aData.success) {
        setAuditLogs(aData.logs || []);
      }
    } catch (err: any) {
      showToast('error', 'Failed to load exam vault data: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAuthorizeShare = async (paperId: string, custodianUserId: string) => {
    try {
      setAuthorizingShare(custodianUserId);
      const res = await fetch(`/api/exam/papers/${paperId}/authorize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getAuthToken()}` },
        body: JSON.stringify({ custodianUserId }),
      });
      const data = await res.json();
      if (data.success) {
        showToast('success', data.message);
        loadAllData();
      } else {
        showToast('error', data.message || 'Authorization failed');
      }
    } catch (err: any) {
      showToast('error', 'Authorization error: ' + err.message);
    } finally {
      setAuthorizingShare(null);
    }
  };

  const handleSynthesizePaper = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTemplateId) {
      showToast('error', 'Select an exam template blueprint!');
      return;
    }
    try {
      setSynthesizing(true);
      const res = await fetch('/api/exam/papers/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getAuthToken()}` },
        body: JSON.stringify({
          templateId: selectedTemplateId,
          title: paperTitle,
          examDate,
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast('success', 'Knapsack algorithm compiled exam paper & locked under Shamir quorum!');
        loadAllData();
        setSelectedPaperId(data.paperId);
        setActiveTab('quorum');
      } else {
        showToast('error', data.message || 'Synthesis failed');
      }
    } catch (err: any) {
      showToast('error', 'Generation error: ' + err.message);
    } finally {
      setSynthesizing(false);
    }
  };

  const handleDepositQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setDepositingQ(true);
      const res = await fetch('/api/exam/questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getAuthToken()}` },
        body: JSON.stringify({
          courseId: newQCourse,
          moduleIndex: Number(newQModule),
          bloomLevel: newQBloom,
          difficultyScore: parseFloat(newQDiff),
          marks: Number(newQMarks),
          topic: newQTopic,
          questionBody: newQBody,
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast('success', 'Question encrypted with AES-256-GCM and stored in vault!');
        setAddQuestionModalOpen(false);
        setNewQTopic('');
        setNewQBody('');
        loadAllData();
      } else {
        showToast('error', data.message || 'Failed to deposit question');
      }
    } catch (err: any) {
      showToast('error', 'Error depositing question: ' + err.message);
    } finally {
      setDepositingQ(false);
    }
  };

  const fetchDecryptedPaper = async (paperId: string, center: string) => {
    try {
      setRenderingPaper(true);
      const res = await fetch(`/api/exam/papers/${paperId}/render-secure?centerCode=${center}`, {
        headers: { Authorization: `Bearer ${getAuthToken()}` },
      });
      const data = await res.json();
      if (data.success) {
        setDecryptedPaper(data);
      } else {
        setDecryptedPaper(null);
      }
    } catch (err: any) {
      showToast('error', 'Failed to render decrypted paper: ' + err.message);
    } finally {
      setRenderingPaper(false);
    }
  };

  const activePaper = papers.find((p) => p.id === selectedPaperId) || papers[0];

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 bg-[var(--color-surface-primary)] p-6 rounded-xl border border-[var(--color-border)] shadow-sm">
        <div className="flex items-center space-x-3.5">
          <div className="w-10 h-10 rounded-md bg-[#F43F5E]/10 border border-[#F43F5E]/30 text-[#F43F5E] flex items-center justify-center font-bold shrink-0">
            <Lock className="w-5 h-5" />
          </div>
          <div className="space-y-0.5">
            <h1 className="text-xl font-bold tracking-tight text-[var(--color-text-primary)]">
              Official Examination Paper Vault &amp; Custody
            </h1>
            <p className="text-xs text-[var(--color-text-secondary)]">
              Secure paper repository with multi-custodian quorum authorization and tamper-evident printing.
            </p>
          </div>
        </div>

        {/* Security Feature Badges */}
        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="px-2.5 py-1 bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] rounded-sm border border-[var(--color-border)]">
            AES-256-GCM
          </span>
          <span className="px-2.5 py-1 bg-[var(--color-surface-secondary)] text-[#3B82F6] rounded-sm border border-[var(--color-border)]">
            Dual-Key Quorum
          </span>
          <span className="px-2.5 py-1 bg-[var(--color-surface-secondary)] text-[#10B981] rounded-sm border border-[var(--color-border)]">
            Forensic Watermark
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[var(--color-border)] gap-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('quorum')}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 font-medium text-xs transition-colors ${
            activeTab === 'quorum'
              ? 'border-[#3B82F6] text-[#3B82F6]'
              : 'border-transparent text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
          }`}
        >
          <Key className="w-4 h-4" />
          <span>COE Quorum Command Center</span>
        </button>

        <button
          onClick={() => setActiveTab('synthesizer')}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 font-medium text-xs transition-colors ${
            activeTab === 'synthesizer'
              ? 'border-[#3B82F6] text-[#3B82F6]'
              : 'border-transparent text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
          }`}
        >
          <Cpu className="w-4 h-4" />
          <span>Knapsack Paper Synthesizer</span>
        </button>

        <button
          onClick={() => setActiveTab('vault')}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 font-medium text-xs transition-colors ${
            activeTab === 'vault'
              ? 'border-[#3B82F6] text-[#3B82F6]'
              : 'border-transparent text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
          }`}
        >
          <Lock className="w-4 h-4" />
          <span>Encrypted Question Vault ({questions.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('center')}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 font-medium text-xs transition-colors ${
            activeTab === 'center'
              ? 'border-[#3B82F6] text-[#3B82F6]'
              : 'border-transparent text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
          }`}
        >
          <Printer className="w-4 h-4" />
          <span>Secure Printing &amp; Watermark Inspector</span>
        </button>
      </div>

      {/* TAB 1: COE QUORUM COMMAND CENTER */}
      {activeTab === 'quorum' && (
        <div className="space-y-6">
          {/* Active Papers Selector */}
          <div className="flex items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Target Paper:</label>
              <select
                value={selectedPaperId}
                onChange={(e) => setSelectedPaperId(e.target.value)}
                className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm font-semibold text-slate-800 dark:text-slate-200"
              >
                {papers.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} ({p.status})
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={() => setActiveTab('synthesizer')}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-semibold text-sm rounded-xl flex items-center gap-2 shadow-sm transition-colors"
            >
              <Plus className="w-4 h-4" />
              Synthesize New Paper
            </button>
          </div>

          {activePaper && (
            <div className="space-y-6">
              {/* Paper Status Card */}
              <div
                className={`p-6 rounded-2xl border shadow-sm ${
                  activePaper.isQuorumMet
                    ? 'bg-gradient-to-r from-emerald-900 to-slate-900 text-white border-emerald-700/50'
                    : 'bg-gradient-to-r from-rose-950 via-slate-900 to-slate-900 text-white border-rose-800/50'
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <span className="text-xs uppercase tracking-wider font-bold text-rose-300 flex items-center gap-1.5">
                      {activePaper.isQuorumMet ? (
                        <Unlock className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Lock className="w-4 h-4 text-rose-400" />
                      )}
                      Status: {activePaper.status}
                    </span>
                    <h3 className="text-2xl font-bold mt-1">{activePaper.title}</h3>
                    <p className="text-xs text-slate-300 mt-1">
                      Exam Date: {activePaper.exam_date} • SHA-256 Checksum:{' '}
                      <code className="text-emerald-300 font-mono">{activePaper.checksum.slice(0, 16)}...</code>
                    </p>
                  </div>

                  <div className="flex items-center gap-6">
                    <div className="text-center">
                      <div className="text-3xl font-black text-white">
                        {activePaper.authorizedCount} / {activePaper.shamir_threshold}
                      </div>
                      <div className="text-[11px] text-slate-300">Custodian Shares Authorized</div>
                    </div>

                    <div className="h-8 w-px bg-slate-700" />

                    <div>
                      {activePaper.isQuorumMet ? (
                        <button
                          onClick={() => setActiveTab('center')}
                          className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm rounded-xl flex items-center gap-2 shadow-sm transition-colors"
                        >
                          <Printer className="w-4 h-4" />
                          View Decrypted Paper
                        </button>
                      ) : (
                        <span className="px-4 py-2 bg-rose-500/20 text-rose-300 border border-rose-500/40 rounded-xl text-xs font-bold flex items-center gap-1.5">
                          <Lock className="w-3.5 h-3.5" />
                          {activePaper.shamir_threshold - activePaper.authorizedCount} More Shares Required
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Custodians Quorum Grid */}
              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Key className="w-5 h-5 text-rose-600" />
                    Shamir 3-of-5 Custodian Authorization Matrix
                  </h3>
                  <span className="text-xs text-slate-500">
                    Lagrange reconstruction triggers automatically when 3 distinct custodians check in.
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {(activePaper.custodyShares || []).map((share: any) => {
                    const isAuthorized = share.has_authorized === 1;
                    return (
                      <div
                        key={share.id}
                        className={`p-4 rounded-xl border transition-all ${
                          isAuthorized
                            ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800'
                            : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-bold text-slate-500">Share #{share.share_index}</span>
                          {isAuthorized ? (
                            <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950 px-2 py-0.5 rounded-full">
                              <CheckCircle2 className="w-3 h-3" /> Authorized
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-[11px] font-bold text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-950 px-2 py-0.5 rounded-full">
                              <Clock className="w-3 h-3" /> Pending Check-In
                            </span>
                          )}
                        </div>

                        <div className="font-bold text-sm text-slate-900 dark:text-white">{share.custodian_name}</div>
                        <div className="text-xs text-slate-500">{share.custodian_role}</div>

                        <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700 flex justify-between items-center">
                          <span className="text-[10px] text-slate-400 font-mono">
                            Payload: {share.encrypted_share_payload.slice(0, 10)}...
                          </span>

                          {!isAuthorized ? (
                            <button
                              onClick={() => handleAuthorizeShare(activePaper.id, share.custodian_user_id)}
                              disabled={authorizingShare === share.custodian_user_id}
                              className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-lg flex items-center gap-1 shadow-sm transition-colors"
                            >
                              <Key className="w-3 h-3" />
                              Authorize Share
                            </button>
                          ) : (
                            <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                              Verified at {share.authorized_at?.slice(11, 16)}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: KNAPSACK PAPER SYNTHESIZER */}
      {activeTab === 'synthesizer' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Cpu className="w-5 h-5 text-rose-600" />
                Algorithmic Knapsack Paper Synthesizer & Bloom Balance Config
              </h3>
              <p className="text-xs text-slate-500">
                Solves multi-objective Knapsack constraints to balance Module quotas (1–5), Bloom cognitive depth, and target marks without recycling duplicate questions.
              </p>
            </div>

            <form onSubmit={handleSynthesizePaper} className="space-y-4 text-sm">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Blueprint Template
                  </label>
                  <select
                    value={selectedTemplateId}
                    onChange={(e) => setSelectedTemplateId(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-semibold"
                  >
                    {templates.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} ({t.total_marks} Marks, {t.duration_minutes} Mins)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Paper Title / Header
                  </label>
                  <input
                    type="text"
                    value={paperTitle}
                    onChange={(e) => setPaperTitle(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Exam Date</label>
                  <input
                    type="date"
                    value={examDate}
                    onChange={(e) => setExamDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Knapsack Objective
                  </label>
                  <input
                    type="text"
                    value="Uniform Module (1-5) + Bloom Diversity"
                    disabled
                    className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Custody Security
                  </label>
                  <input
                    type="text"
                    value="Shamir 3-of-5 Polynomial Quorum"
                    disabled
                    className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-xl"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                <button
                  type="submit"
                  disabled={synthesizing}
                  className="px-6 py-2.5 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-bold text-sm rounded-xl flex items-center gap-2 shadow-sm transition-colors"
                >
                  <Cpu className="w-4 h-4" />
                  {synthesizing ? 'Solving Knapsack Constraints...' : 'Generate Balanced Exam Paper'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TAB 3: ENCRYPTED QUESTION VAULT */}
      {activeTab === 'vault' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Lock className="w-5 h-5 text-rose-600" />
                Zero-Knowledge Encrypted Question Vault
              </h3>
              <p className="text-xs text-slate-500">
                All questions stored in AES-256-GCM encrypted format with tamper-resistant authentication tags.
              </p>
            </div>

            <button
              onClick={() => setAddQuestionModalOpen(true)}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-semibold text-sm rounded-xl flex items-center gap-2 shadow-sm transition-colors"
            >
              <Plus className="w-4 h-4" />
              Deposit Encrypted Question
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {questions.map((q) => (
              <div key={q.id} className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-rose-600 dark:text-rose-400">
                    Module {q.moduleIndex} • {q.marks} Marks
                  </span>
                  <span className="text-[11px] px-2.5 py-0.5 rounded-full font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                    {q.bloomLevel}
                  </span>
                </div>

                <div className="font-bold text-sm text-slate-900 dark:text-white">{q.topic}</div>

                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800/40 p-3 rounded-lg border border-slate-100 dark:border-slate-800 font-mono">
                  {q.preview}
                </p>

                <div className="flex justify-between items-center text-[10px] text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <span>Difficulty: {q.difficultyScore}</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold">✓ AES-256 Verified</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: SECURE PRINTING & STEGANOGRAPHIC INSPECTOR */}
      {activeTab === 'center' && (
        <div className="space-y-6">
          {/* Center Code Switcher */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Examination Center:</label>
              <select
                value={centerCode}
                onChange={(e) => setCenterCode(e.target.value)}
                className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm font-semibold text-slate-800 dark:text-slate-200"
              >
                <option value="EXAM-CTR-KA04">EXAM-CTR-KA04 (Bengaluru Tech Campus)</option>
                <option value="EXAM-CTR-MH02">EXAM-CTR-MH02 (Mumbai Central Center)</option>
                <option value="EXAM-CTR-DL01">EXAM-CTR-DL01 (New Delhi South Hall)</option>
              </select>
            </div>

            <button
              onClick={() => window.print()}
              disabled={!decryptedPaper}
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-sm rounded-xl flex items-center gap-2 shadow-sm transition-colors"
            >
              <Printer className="w-4 h-4" />
              Print Exam Paper (Watermarked)
            </button>
          </div>

          {decryptedPaper ? (
            <div className="space-y-6">
              {/* Steganographic Inspector Card */}
              <div className="bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-300 dark:border-emerald-800/60 p-4 rounded-xl text-xs space-y-2">
                <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-bold">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  Anti-Leak Steganographic Forensics Active
                </div>
                <p className="text-slate-600 dark:text-slate-300">
                  Every paragraph contains zero-width non-printable Unicode characters (ZWSP/ZWNJ/ZWJ) encoding Center Code:{' '}
                  <strong>{decryptedPaper.watermarkAudit?.centerCode}</strong> and Audit Signature:{' '}
                  <code className="font-mono text-emerald-600">{decryptedPaper.watermarkAudit?.watermarkHash?.slice(0, 16)}</code>.
                  Any photograph or leak can be traced back to this printing terminal within seconds.
                </p>
              </div>

              {/* Decrypted Printable Exam Paper */}
              <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-300 dark:border-slate-700 shadow-md space-y-6 text-slate-900 dark:text-white font-serif">
                {/* Paper Header */}
                <div className="text-center border-b-2 border-slate-900 dark:border-slate-100 pb-4 space-y-1">
                  <div className="text-xs font-mono font-bold tracking-widest uppercase text-rose-600">
                    CONFIDENTIAL • CONTROLLER OF EXAMINATIONS
                  </div>
                  <h2 className="text-xl font-bold font-sans">{decryptedPaper.title}</h2>
                  <div className="text-sm font-semibold font-sans">
                    Course: {decryptedPaper.courseCode} - {decryptedPaper.courseTitle} ({decryptedPaper.department})
                  </div>
                  <div className="flex justify-between items-center text-xs font-sans text-slate-600 dark:text-slate-300 pt-2">
                    <span>Duration: {decryptedPaper.durationMinutes} Minutes</span>
                    <span>Max Marks: {decryptedPaper.totalMarks}</span>
                    <span>Exam Date: {decryptedPaper.examDate}</span>
                  </div>
                </div>

                {/* Questions List */}
                <div className="space-y-6 font-sans">
                  {decryptedPaper.questions?.map((q: any) => (
                    <div key={q.questionNumber} className="space-y-1 border-b border-slate-100 dark:border-slate-800 pb-4">
                      <div className="flex items-start justify-between">
                        <span className="font-bold text-base text-slate-900 dark:text-white">{q.questionNumber}.</span>
                        <span className="font-bold text-xs text-rose-600 dark:text-rose-400">[{q.marks} Marks]</span>
                      </div>
                      <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-serif pl-6">
                        {q.body}
                      </p>
                      <div className="pl-6 text-[11px] text-slate-400 flex items-center gap-3">
                        <span>Module {q.module}</span>
                        <span>•</span>
                        <span>Bloom: {q.bloomLevel}</span>
                        <span>•</span>
                        <span className="text-emerald-600">Watermark: {q.watermarkHash}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
              <Lock className="w-12 h-12 text-rose-500 mx-auto" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Exam Paper Locked Under Quorum</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                This exam paper requires 3-of-5 authorized custodian shares to reconstruct the AES-256 decryption key. Check in custodians in the COE Command Center to unlock this view.
              </p>
              <button
                onClick={() => setActiveTab('quorum')}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs rounded-xl"
              >
                Go to COE Quorum Command Center
              </button>
            </div>
          )}
        </div>
      )}

      {/* MODAL: DEPOSIT QUESTION */}
      {addQuestionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 bg-[var(--color-surface-primary)] p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">Deposit Encrypted Question</h3>
              <button onClick={() => setAddQuestionModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleDepositQuestion} className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Module</label>
                  <select
                    value={newQModule}
                    onChange={(e) => setNewQModule(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-semibold"
                  >
                    <option value="1">Module 1</option>
                    <option value="2">Module 2</option>
                    <option value="3">Module 3</option>
                    <option value="4">Module 4</option>
                    <option value="5">Module 5</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Bloom Level</label>
                  <select
                    value={newQBloom}
                    onChange={(e) => setNewQBloom(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-semibold"
                  >
                    <option value="REMEMBER">REMEMBER</option>
                    <option value="UNDERSTAND">UNDERSTAND</option>
                    <option value="APPLY">APPLY</option>
                    <option value="ANALYZE">ANALYZE</option>
                    <option value="EVALUATE">EVALUATE</option>
                    <option value="CREATE">CREATE</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Marks</label>
                  <input
                    type="number"
                    value={newQMarks}
                    onChange={(e) => setNewQMarks(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Difficulty (0.1 - 1.0)</label>
                  <input
                    type="number"
                    step="0.05"
                    min="0.1"
                    max="1.0"
                    value={newQDiff}
                    onChange={(e) => setNewQDiff(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Topic</label>
                <input
                  type="text"
                  value={newQTopic}
                  onChange={(e) => setNewQTopic(e.target.value)}
                  placeholder="e.g., Graph Attention Networks"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Question Body / Problem Statement</label>
                <textarea
                  value={newQBody}
                  onChange={(e) => setNewQBody(e.target.value)}
                  rows={4}
                  placeholder="State the problem formulation..."
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-mono text-xs"
                  required
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAddQuestionModalOpen(false)}
                  className="px-4 py-2 text-slate-600 dark:text-slate-400 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={depositingQ}
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-xl"
                >
                  {depositingQ ? 'Encrypting...' : 'Deposit in Vault'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
export default ExamVaultPortal;
