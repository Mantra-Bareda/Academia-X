import React, { useState, useEffect } from 'react';
import {
  GraduationCap,
  Layers,
  Award,
  CheckCircle2,
  Clock,
  Search,
  Plus,
  Save,
  FileCheck,
  TrendingUp,
  AlertTriangle,
  FileSpreadsheet,
  HelpCircle,
  BarChart3,
  Check,
  X,
  Target,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export function OBEAccreditationPortal() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<'matrix' | 'grading' | 'attainment'>('matrix');
  const [loading, setLoading] = useState<boolean>(true);
  const [courses, setCourses] = useState<any[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');

  // 1. Matrix State
  const [cos, setCos] = useState<any[]>([]);
  const [pos, setPos] = useState<any[]>([]);
  const [matrix, setMatrix] = useState<any[]>([]);
  const [addCoModalOpen, setAddCoModalOpen] = useState(false);
  const [newCoCode, setNewCoCode] = useState('CO6');
  const [newCoDesc, setNewCoDesc] = useState('');
  const [newCoBloom, setNewCoBloom] = useState('APPLY');
  const [newCoTarget, setNewCoTarget] = useState('60');

  // Edit Mapping Modal
  const [editMappingModal, setEditMappingModal] = useState<{ open: boolean; coId: string; poId: string; coCode: string; poCode: string; level: number; justification: string }>({
    open: false,
    coId: '',
    poId: '',
    coCode: '',
    poCode: '',
    level: 2,
    justification: '',
  });

  // 2. Grading State
  const [assessments, setAssessments] = useState<any[]>([]);
  const [selectedAssessId, setSelectedAssessId] = useState<string>('');
  const [subQuestions, setSubQuestions] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [marksMap, setMarksMap] = useState<Record<string, Record<string, number>>>({});
  const [savingMarks, setSavingMarks] = useState(false);

  // 3. Attainment State
  const [coAttainment, setCoAttainment] = useState<any[]>([]);
  const [poAttainment, setPoAttainment] = useState<any[]>([]);
  const [accreditationAudit, setAccreditationAudit] = useState<any>(null);

  const getAuthToken = () => localStorage.getItem('academia_x_token') || localStorage.getItem('token') || '';

  // Initial fetch of courses
  useEffect(() => {
    fetchCourses();
  }, []);

  // Fetch course details when course changes
  useEffect(() => {
    if (selectedCourseId) {
      loadCourseOBEData(selectedCourseId);
    }
  }, [selectedCourseId]);

  // Load marks when assessment changes
  useEffect(() => {
    if (selectedAssessId) {
      loadAssessmentMarks(selectedAssessId);
    }
  }, [selectedAssessId]);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/pathway/prereqs', {
        headers: { Authorization: `Bearer ${getAuthToken()}` },
      });
      const data = await res.json();
      if (data.success && data.courses?.length > 0) {
        setCourses(data.courses);
        setSelectedCourseId(data.courses[0].id);
      }
    } catch (err: any) {
      showToast('error', 'Failed to fetch courses: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadCourseOBEData = async (cId: string) => {
    try {
      setLoading(true);
      // Fetch matrix
      const mRes = await fetch(`/api/obe/courses/${cId}/matrix`, {
        headers: { Authorization: `Bearer ${getAuthToken()}` },
      });
      const mData = await mRes.json();
      if (mData.success) {
        setCos(mData.cos || []);
        setPos(mData.pos || []);
        setMatrix(mData.matrix || []);
      }

      // Fetch assessments
      const aRes = await fetch(`/api/obe/courses/${cId}/assessments`, {
        headers: { Authorization: `Bearer ${getAuthToken()}` },
      });
      const aData = await aRes.json();
      if (aData.success && aData.assessments?.length > 0) {
        setAssessments(aData.assessments);
        setSelectedAssessId(aData.assessments[0].id);
      } else {
        setAssessments([]);
        setSelectedAssessId('');
        setSubQuestions([]);
        setStudents([]);
        setMarksMap({});
      }

      // Fetch continuous attainment
      const attRes = await fetch(`/api/obe/courses/${cId}/attainment`, {
        headers: { Authorization: `Bearer ${getAuthToken()}` },
      });
      const attData = await attRes.json();
      if (attData.success) {
        setCoAttainment(attData.coAttainment || []);
        setPoAttainment(attData.poAttainment || []);
        setAccreditationAudit(attData.accreditationAudit || null);
      }
    } catch (err: any) {
      showToast('error', 'Failed to load OBE course data: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadAssessmentMarks = async (assessId: string) => {
    try {
      const res = await fetch(`/api/obe/assessments/${assessId}/marks`, {
        headers: { Authorization: `Bearer ${getAuthToken()}` },
      });
      const data = await res.json();
      if (data.success) {
        setSubQuestions(data.subQuestions || []);
        setStudents(data.students || []);
        setMarksMap(data.marksMap || {});
      }
    } catch (err: any) {
      showToast('error', 'Failed to load assessment marks: ' + err.message);
    }
  };

  const handleSaveMarks = async () => {
    try {
      setSavingMarks(true);
      const entries: any[] = [];
      for (const [studentId, qMarks] of Object.entries(marksMap)) {
        for (const [subQuestionId, marks] of Object.entries(qMarks)) {
          entries.push({ studentId, subQuestionId, marksObtained: marks });
        }
      }

      const res = await fetch('/api/obe/evaluations/batch-submarks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getAuthToken()}` },
        body: JSON.stringify({ entries }),
      });
      const data = await res.json();
      if (data.success) {
        showToast('success', `Saved ${entries.length} sub-marks records!`);
        // Refresh attainment
        if (selectedCourseId) {
          const attRes = await fetch(`/api/obe/courses/${selectedCourseId}/attainment`, {
            headers: { Authorization: `Bearer ${getAuthToken()}` },
          });
          const attData = await attRes.json();
          if (attData.success) {
            setCoAttainment(attData.coAttainment || []);
            setPoAttainment(attData.poAttainment || []);
            setAccreditationAudit(attData.accreditationAudit || null);
          }
        }
      } else {
        showToast('error', data.message || 'Failed to save marks');
      }
    } catch (err: any) {
      showToast('error', 'Save marks failed: ' + err.message);
    } finally {
      setSavingMarks(false);
    }
  };

  const handleAddCO = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/obe/courses/${selectedCourseId}/cos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getAuthToken()}` },
        body: JSON.stringify({
          code: newCoCode,
          description: newCoDesc,
          bloomLevel: newCoBloom,
          targetPercentage: Number(newCoTarget),
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast('success', 'Course Outcome created successfully!');
        setAddCoModalOpen(false);
        setNewCoDesc('');
        loadCourseOBEData(selectedCourseId);
      } else {
        showToast('error', data.message || 'Failed to add CO');
      }
    } catch (err: any) {
      showToast('error', 'Failed to add CO: ' + err.message);
    }
  };

  const handleSaveMapping = async () => {
    try {
      const res = await fetch(`/api/obe/courses/${selectedCourseId}/matrix`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getAuthToken()}` },
        body: JSON.stringify({
          coId: editMappingModal.coId,
          poId: editMappingModal.poId,
          correlationLevel: editMappingModal.level,
          justification: editMappingModal.justification,
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast('success', `Mapping for ${editMappingModal.coCode} → ${editMappingModal.poCode} updated!`);
        setEditMappingModal({ ...editMappingModal, open: false });
        loadCourseOBEData(selectedCourseId);
      } else {
        showToast('error', data.message || 'Failed to update mapping');
      }
    } catch (err: any) {
      showToast('error', 'Mapping update failed: ' + err.message);
    }
  };

  const getBloomBadgeColor = (level: string) => {
    switch (level) {
      case 'REMEMBER': return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';
      case 'UNDERSTAND': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300';
      case 'APPLY': return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300';
      case 'ANALYZE': return 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300';
      case 'EVALUATE': return 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300';
      case 'CREATE': return 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header & Course Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 bg-[var(--color-surface-primary)] p-6 rounded-xl border border-[var(--color-border)] shadow-sm">
        <div className="flex items-center space-x-3.5">
          <div className="w-10 h-10 rounded-md bg-[#3B82F6]/10 border border-[#3B82F6]/30 text-[#3B82F6] flex items-center justify-center font-bold shrink-0">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div className="space-y-0.5">
            <h1 className="text-xl font-bold tracking-tight text-[var(--color-text-primary)]">
              Outcome-Based Education (OBE) &amp; Accreditation Ledger
            </h1>
            <p className="text-xs text-[var(--color-text-secondary)]">
              Sub-question CO-PO attainment calculation matrix, continuous evaluation ledger &amp; NBA/NAAC audit evidence.
            </p>
          </div>
        </div>

        {/* Course Dropdown */}
        <div className="flex items-center gap-2.5">
          <label className="text-xs font-medium text-[var(--color-text-secondary)]">Target Course:</label>
          <select
            value={selectedCourseId}
            onChange={(e) => setSelectedCourseId(e.target.value)}
            className="px-3 py-1.5 bg-[var(--color-surface-secondary)] border border-[var(--color-border)] rounded-md text-xs font-semibold text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/40"
          >
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} - {c.title} ({c.credits} Credits)
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-[var(--color-border)] gap-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('matrix')}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 font-medium text-xs transition-colors ${
            activeTab === 'matrix'
              ? 'border-[#3B82F6] text-[#3B82F6]'
              : 'border-transparent text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>CO-PO Correlation Matrix &amp; Bloom Taxonomy</span>
        </button>

        <button
          onClick={() => setActiveTab('grading')}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 font-medium text-xs transition-colors ${
            activeTab === 'grading'
              ? 'border-[#3B82F6] text-[#3B82F6]'
              : 'border-transparent text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
          }`}
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>Sub-Question Evaluation &amp; Continuous Grading</span>
        </button>

        <button
          onClick={() => setActiveTab('attainment')}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 font-medium text-xs transition-colors ${
            activeTab === 'attainment'
              ? 'border-[#3B82F6] text-[#3B82F6]'
              : 'border-transparent text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Attainment Ledger &amp; Accreditation Audit</span>
        </button>
      </div>

      {/* TAB 1: CO-PO MATRIX */}
      {activeTab === 'matrix' && (
        <div className="space-y-6">
          {/* Action Row */}
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-indigo-600" />
              Defined Course Outcomes (COs) & Bloom's Cognitive Levels
            </h2>
            <button
              onClick={() => setAddCoModalOpen(true)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-xl flex items-center gap-2 shadow-sm transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Course Outcome
            </button>
          </div>

          {/* CO Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {cos.map((co) => (
              <div key={co.id} className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-base text-indigo-600 dark:text-indigo-400">{co.code}</span>
                  <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${getBloomBadgeColor(co.bloom_level)}`}>
                    {co.bloom_level}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed min-h-[3rem]">
                  {co.description}
                </p>
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
                  <span>Target Threshold:</span>
                  <span className="font-bold text-slate-900 dark:text-white">{co.target_percentage}%</span>
                </div>
              </div>
            ))}
          </div>

          {/* Interactive CO-PO Matrix Grid */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Program Outcome Correlation Matrix (1: Slight, 2: Moderate, 3: Substantial)
                </h3>
                <p className="text-xs text-slate-500">Click any matrix cell to modify correlation level and audit justification.</p>
              </div>
              <div className="flex items-center gap-3 text-xs font-semibold">
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-slate-200 dark:bg-slate-700 inline-block" /> -: None</span>
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-blue-100 text-blue-700 font-bold text-[10px] flex items-center justify-center">1</span> 1: Slight</span>
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-indigo-100 text-indigo-700 font-bold text-[10px] flex items-center justify-center">2</span> 2: Moderate</span>
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-indigo-600 text-white font-bold text-[10px] flex items-center justify-center">3</span> 3: Substantial</span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700">
                    <th className="p-3 font-bold text-slate-700 dark:text-slate-300 sticky left-0 bg-slate-50 dark:bg-slate-800">Course Outcome</th>
                    {pos.map((po) => (
                      <th key={po.id} className="p-3 font-bold text-center text-slate-700 dark:text-slate-300" title={po.title}>
                        {po.code}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {cos.map((co) => (
                    <tr key={co.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                      <td className="p-3 font-bold text-indigo-600 dark:text-indigo-400 sticky left-0 bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800">
                        {co.code}
                      </td>
                      {pos.map((po) => {
                        const cell = matrix.find((m) => m.co_id === co.id && m.po_id === po.id);
                        const level = cell?.correlation_level || 0;
                        return (
                          <td key={po.id} className="p-2 text-center">
                            <button
                              onClick={() =>
                                setEditMappingModal({
                                  open: true,
                                  coId: co.id,
                                  poId: po.id,
                                  coCode: co.code,
                                  poCode: po.code,
                                  level: level || 2,
                                  justification: cell?.justification || '',
                                })
                              }
                              className={`w-7 h-7 rounded-lg font-bold transition-all text-xs flex items-center justify-center mx-auto ${
                                level === 3
                                  ? 'bg-indigo-600 text-white shadow-sm'
                                  : level === 2
                                  ? 'bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300'
                                  : level === 1
                                  ? 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300'
                                  : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                              }`}
                            >
                              {level > 0 ? level : '-'}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SUB-QUESTION GRADING */}
      {activeTab === 'grading' && (
        <div className="space-y-6">
          {/* Assessment Picker & Save Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Assessment:</label>
              <select
                value={selectedAssessId}
                onChange={(e) => setSelectedAssessId(e.target.value)}
                className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm font-semibold text-slate-800 dark:text-slate-200"
              >
                {assessments.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} (Max: {a.max_marks} Marks)
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={handleSaveMarks}
              disabled={savingMarks || subQuestions.length === 0}
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold text-sm rounded-xl flex items-center gap-2 shadow-sm transition-colors"
            >
              <Save className="w-4 h-4" />
              {savingMarks ? 'Saving Records...' : 'Save Evaluated Marks'}
            </button>
          </div>

          {/* Sub-Question Evaluation Table */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300">
                    <th className="p-3 sticky left-0 bg-slate-50 dark:bg-slate-800 font-bold">Enrollment ID</th>
                    <th className="p-3 sticky left-28 bg-slate-50 dark:bg-slate-800 font-bold">Student Name</th>
                    {subQuestions.map((sq) => (
                      <th key={sq.id} className="p-3 text-center min-w-[100px]">
                        <div className="font-bold text-slate-900 dark:text-white">{sq.question_number}</div>
                        <div className="text-[10px] text-indigo-600 font-semibold">{sq.co_code}</div>
                        <div className="text-[10px] text-slate-400">Max: {sq.max_marks}m</div>
                      </th>
                    ))}
                    <th className="p-3 text-center font-bold">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {students.map((stu) => {
                    let studentTotal = 0;
                    return (
                      <tr key={stu.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                        <td className="p-3 font-semibold text-slate-800 dark:text-slate-200 sticky left-0 bg-white dark:bg-slate-900">
                          {stu.enrollment_id}
                        </td>
                        <td className="p-3 font-semibold text-slate-900 dark:text-white sticky left-28 bg-white dark:bg-slate-900">
                          {stu.full_name}
                        </td>
                        {subQuestions.map((sq) => {
                          const currentVal = marksMap[stu.id]?.[sq.id] ?? 0;
                          studentTotal += Number(currentVal);
                          return (
                            <td key={sq.id} className="p-2 text-center">
                              <input
                                type="number"
                                step="0.5"
                                min="0"
                                max={sq.max_marks}
                                value={currentVal}
                                onChange={(e) => {
                                  const val = parseFloat(e.target.value) || 0;
                                  setMarksMap((prev) => ({
                                    ...prev,
                                    [stu.id]: {
                                      ...(prev[stu.id] || {}),
                                      [sq.id]: Math.min(sq.max_marks, Math.max(0, val)),
                                    },
                                  }));
                                }}
                                className="w-16 px-2 py-1 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-center font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                              />
                            </td>
                          );
                        })}
                        <td className="p-3 text-center font-bold text-indigo-600 dark:text-indigo-400">
                          {studentTotal.toFixed(1)}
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

      {/* TAB 3: CONTINUOUS ATTAINMENT LEDGER */}
      {activeTab === 'attainment' && (
        <div className="space-y-6">
          {/* Accreditation Readiness Card */}
          {accreditationAudit && (
            <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 text-white p-6 rounded-2xl shadow-md border border-indigo-700/50">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <span className="text-xs uppercase tracking-wider font-bold text-indigo-300 flex items-center gap-1.5">
                    <FileCheck className="w-4 h-4 text-emerald-400" />
                    Continuous Audit Ledger & Self-Assessment Status
                  </span>
                  <h3 className="text-2xl font-bold mt-1">
                    Accreditation Readiness: {accreditationAudit.accreditationReadinessStatus}
                  </h3>
                  <p className="text-xs text-indigo-200 mt-1">
                    Standard: {accreditationAudit.complianceStandard} • Audit Checksum:{' '}
                    <code className="text-emerald-300 font-mono">{accreditationAudit.verifiedChecksum}</code>
                  </p>
                </div>

                <div className="flex items-center gap-6">
                  <div className="text-center">
                    <div className="text-2xl font-extrabold text-white">{accreditationAudit.averageCOAttainmentPercent}%</div>
                    <div className="text-[11px] text-indigo-300">Avg CO Attainment</div>
                  </div>
                  <div className="h-8 w-px bg-indigo-700" />
                  <div className="text-center">
                    <div className="text-2xl font-extrabold text-emerald-400">{accreditationAudit.averagePOAttainmentScale3} / 3.0</div>
                    <div className="text-[11px] text-indigo-300">Avg PO Projection</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* CO Attainment Cards */}
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
              <Target className="w-5 h-5 text-indigo-600" />
              Course Outcome Attainment Breakdown (Threshold 60% Benchmark)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {coAttainment.map((co) => (
                <div key={co.coId} className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-indigo-600 dark:text-indigo-400">{co.code}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                      co.attainmentLevel === 3 ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' :
                      co.attainmentLevel === 2 ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300' :
                      co.attainmentLevel === 1 ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300' :
                      'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                    }`}>
                      Level {co.attainmentLevel} / 3
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">{co.description}</p>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-500">Cohort Attainment:</span>
                      <span className="text-slate-900 dark:text-white">{co.attainmentPercentage}%</span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          co.attainmentPercentage >= 70 ? 'bg-emerald-500' :
                          co.attainmentPercentage >= 60 ? 'bg-indigo-500' :
                          co.attainmentPercentage >= 50 ? 'bg-amber-500' : 'bg-rose-500'
                        }`}
                        style={{ width: `${Math.min(100, co.attainmentPercentage)}%` }}
                      />
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-between text-[11px] text-slate-500">
                    <span>Assessed: {co.totalAssessedStudents} Students</span>
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                      {co.studentsMetThreshold} Met Benchmark
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* PO Projection Bar Cards */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-600" />
              Program Outcome & Program Specific Outcome Direct Attainment (Scale 0.0 - 3.0)
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {poAttainment.map((po) => (
                <div key={po.poId} className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-sm text-slate-900 dark:text-white">{po.code}</span>
                      <span className="text-xs text-slate-500 ml-2">{po.title}</span>
                    </div>
                    <span className="font-extrabold text-sm text-indigo-600 dark:text-indigo-400">
                      {po.attainmentValue} <span className="text-xs text-slate-400 font-normal">/ 3.0</span>
                    </span>
                  </div>

                  <div className="w-full bg-slate-200 dark:bg-slate-700 h-2.5 rounded-full overflow-hidden">
                    <div
                      className="bg-indigo-600 dark:bg-indigo-500 h-full rounded-full transition-all"
                      style={{ width: `${Math.min(100, (po.attainmentValue / 3.0) * 100)}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>Mapped to {po.mappedCOCount} Course Outcomes</span>
                    <span>{po.percentage}% Normalized Attainment</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODAL: ADD COURSE OUTCOME */}
      {addCoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 bg-[var(--color-surface-primary)] p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">Add Course Outcome (CO)</h3>
              <button onClick={() => setAddCoModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddCO} className="space-y-4 text-sm">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">CO Code</label>
                <input
                  type="text"
                  value={newCoCode}
                  onChange={(e) => setNewCoCode(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Description</label>
                <textarea
                  value={newCoDesc}
                  onChange={(e) => setNewCoDesc(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl"
                  placeholder="e.g., Design scalable concurrent algorithms..."
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Bloom Level</label>
                  <select
                    value={newCoBloom}
                    onChange={(e) => setNewCoBloom(e.target.value)}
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
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Benchmark Target %</label>
                  <input
                    type="number"
                    value={newCoTarget}
                    onChange={(e) => setNewCoTarget(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl"
                    min="10"
                    max="100"
                    required
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAddCoModalOpen(false)}
                  className="px-4 py-2 text-slate-600 dark:text-slate-400 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl"
                >
                  Save CO
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: EDIT CO-PO CORRELATION */}
      {editMappingModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 bg-[var(--color-surface-primary)] p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                Edit Mapping: {editMappingModal.coCode} → {editMappingModal.poCode}
              </h3>
              <button
                onClick={() => setEditMappingModal({ ...editMappingModal, open: false })}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-sm">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Correlation Level (1: Slight, 2: Moderate, 3: Substantial)
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[1, 2, 3].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setEditMappingModal({ ...editMappingModal, level: lvl })}
                      className={`py-2 rounded-xl font-bold border transition-all ${
                        editMappingModal.level === lvl
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {lvl}: {lvl === 1 ? 'Slight' : lvl === 2 ? 'Moderate' : 'Substantial'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Accreditation Audit Justification
                </label>
                <textarea
                  value={editMappingModal.justification}
                  onChange={(e) => setEditMappingModal({ ...editMappingModal, justification: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl"
                  placeholder="State the curricular justification for this mapping..."
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditMappingModal({ ...editMappingModal, open: false })}
                  className="px-4 py-2 text-slate-600 dark:text-slate-400 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveMapping}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl"
                >
                  Save Mapping
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
export default OBEAccreditationPortal;
