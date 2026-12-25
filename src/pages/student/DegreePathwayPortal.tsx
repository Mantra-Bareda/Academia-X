import React, { useState, useEffect } from 'react';
import {
  GitFork,
  CheckCircle2,
  Lock,
  AlertTriangle,
  Plus,
  Building,
  GraduationCap,
  Sparkles,
  Award,
  Layers,
  ArrowRight,
  BookOpen,
  X,
  Clock,
  Check,
  Compass,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export function DegreePathwayPortal() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<'pathway' | 'abc'>('pathway');
  const [loading, setLoading] = useState(true);

  // Student progress state
  const [studentProgress, setStudentProgress] = useState<any>(null);

  // Prerequisite DAG State
  const [courses, setCourses] = useState<any[]>([]);
  const [prereqs, setPrereqs] = useState<any[]>([]);

  // ABC Credit Ledger State
  const [abcLedger, setAbcLedger] = useState<any[]>([]);
  const [apaarId, setApaarId] = useState('APAAR-2024-998124');
  const [totalAbcCredits, setTotalAbcCredits] = useState(0);
  const [addAbcModalOpen, setAddAbcModalOpen] = useState(false);
  const [newCreditCode, setNewCreditCode] = useState('');
  const [newCreditName, setNewCreditName] = useState('');
  const [newCreditCount, setNewCreditCount] = useState('3');
  const [newCreditInstitution, setNewCreditInstitution] = useState('');
  const [newCreditGrade, setNewCreditGrade] = useState('A+');
  const [submittingCredit, setSubmittingCredit] = useState(false);

  const getAuthToken = () => localStorage.getItem('academia_x_token') || localStorage.getItem('token') || '';

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    try {
      setLoading(true);
      const studentId = user?.id || 'user-stu-01';

      // 1. Fetch student degree progress
      const progRes = await fetch(`/api/pathway/student/${studentId}`, {
        headers: { Authorization: `Bearer ${getAuthToken()}` },
      });
      const progData = await progRes.json();
      if (progData.success) {
        setStudentProgress(progData);
      }

      // 2. Fetch Prereq DAG
      const dagRes = await fetch('/api/pathway/prereqs', {
        headers: { Authorization: `Bearer ${getAuthToken()}` },
      });
      const dagData = await dagRes.json();
      if (dagData.success) {
        setCourses(dagData.courses || []);
        setPrereqs(dagData.prereqs || []);
      }

      // 3. Fetch ABC credits
      const abcRes = await fetch('/api/pathway/abc/credits', {
        headers: { Authorization: `Bearer ${getAuthToken()}` },
      });
      const abcData = await abcRes.json();
      if (abcData.success) {
        setAbcLedger(abcData.records || []);
        setApaarId(abcData.apaarId || 'APAAR-2024-998124');
        setTotalAbcCredits(abcData.totalAcceptedCredits || 0);
      }
    } catch (err: any) {
      showToast('error', 'Failed to load degree pathway data: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitCredit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmittingCredit(true);
      const res = await fetch('/api/pathway/abc/credits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getAuthToken()}` },
        body: JSON.stringify({
          apaarAbcId: apaarId,
          courseCode: newCreditCode,
          courseName: newCreditName,
          credits: Number(newCreditCount),
          awardingInstitution: newCreditInstitution,
          gradeEarned: newCreditGrade,
          exitLevelQualifier: 'BACHELOR_DEGREE',
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast('success', 'External credit submitted for institutional approval!');
        setAddAbcModalOpen(false);
        setNewCreditCode('');
        setNewCreditName('');
        setNewCreditInstitution('');
        loadAllData();
      } else {
        showToast('error', data.message || 'Submission failed');
      }
    } catch (err: any) {
      showToast('error', 'Failed to submit credit: ' + err.message);
    } finally {
      setSubmittingCredit(false);
    }
  };

  const completedCourseIds = new Set(
    (studentProgress?.completedCourses || []).map((c: any) => c.course_id || c.id)
  );

  return (
    <div className="space-y-6 pb-12">
      {/* Header & NEP 2020 Multi-Entry/Exit Ribbon */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-purple-600/10 dark:bg-purple-500/20 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold">
              <Compass className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                Degree Pathway & Academic Bank of Credits (ABC)
                <span className="text-xs px-2.5 py-1 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 font-semibold border border-purple-200 dark:border-purple-800">
                  NEP 2020 Compliant
                </span>
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Directed Acyclic Graph (DAG) prerequisite solver, graduation milestone tracker & APAAR wallet.
              </p>
            </div>
          </div>

          {/* NEP 2020 Exit Milestone Pill */}
          {studentProgress?.nep2020 && (
            <div className="flex items-center gap-4 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
              <div>
                <div className="text-[10px] uppercase font-bold text-slate-400">Current NEP Qualifier</div>
                <div className="text-base font-extrabold text-purple-600 dark:text-purple-400">
                  {studentProgress.nep2020.currentQualifier.replace('_', ' ')}
                </div>
              </div>
              <div className="h-8 w-px bg-slate-200 dark:bg-slate-700" />
              <div>
                <div className="text-[10px] uppercase font-bold text-slate-400">Total Banked Credits</div>
                <div className="text-base font-extrabold text-slate-900 dark:text-white">
                  {studentProgress.totalCumulativeCredits}{' '}
                  <span className="text-xs font-normal text-slate-500">
                    ({studentProgress.institutionalCredits} campus + {studentProgress.externalCredits} ABC)
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Milestone Progress Bar */}
        {studentProgress?.nep2020 && (
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-slate-600 dark:text-slate-400">
                Milestone: <strong>{studentProgress.nep2020.nextMilestone.replace('_', ' ')}</strong> (
                {studentProgress.nep2020.creditsNeededForNext} more credits needed)
              </span>
              <span className="text-purple-600 dark:text-purple-400">
                {studentProgress.nep2020.progressPercentage}% of 160 Credits
              </span>
            </div>
            <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
              <div
                className="bg-purple-600 dark:bg-purple-500 h-full rounded-full transition-all"
                style={{ width: `${studentProgress.nep2020.progressPercentage}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-2">
        <button
          onClick={() => setActiveTab('pathway')}
          className={`flex items-center gap-2 px-5 py-3 border-b-2 font-semibold text-sm transition-all ${
            activeTab === 'pathway'
              ? 'border-purple-600 text-purple-600 dark:text-purple-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
          }`}
        >
          <GitFork className="w-4 h-4" />
          Interactive Degree Pathway DAG
        </button>

        <button
          onClick={() => setActiveTab('abc')}
          className={`flex items-center gap-2 px-5 py-3 border-b-2 font-semibold text-sm transition-all ${
            activeTab === 'abc'
              ? 'border-purple-600 text-purple-600 dark:text-purple-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
          }`}
        >
          <Award className="w-4 h-4" />
          APAAR Academic Bank of Credits (ABC)
        </button>
      </div>

      {/* TAB 1: INTERACTIVE DEGREE PATHWAY DAG */}
      {activeTab === 'pathway' && (
        <div className="space-y-6">
          {/* Legend */}
          <div className="flex flex-wrap items-center gap-4 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold">
            <span className="text-slate-500">Node Status:</span>
            <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
              <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block" /> Completed & Verified
            </span>
            <span className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400">
              <span className="w-3 h-3 rounded-full bg-blue-500 inline-block animate-pulse" /> Currently Enrolled
            </span>
            <span className="flex items-center gap-1.5 text-purple-600 dark:text-purple-400">
              <span className="w-3 h-3 rounded-full bg-purple-500 inline-block" /> Prerequisites Satisfied (Eligible)
            </span>
            <span className="flex items-center gap-1.5 text-slate-400">
              <span className="w-3 h-3 rounded-full bg-slate-300 dark:bg-slate-700 inline-block" /> Locked (Strict Prereq Required)
            </span>
          </div>

          {/* Course Graph Cards by Semester */}
          <div className="space-y-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => {
              const semCourses = courses.filter((c) => c.semester === sem);
              if (semCourses.length === 0) return null;

              return (
                <div key={sem} className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                    <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-purple-600" />
                      Semester {sem} Curriculum
                    </h3>
                    <span className="text-xs font-semibold text-slate-500">
                      {semCourses.reduce((sum, c) => sum + (c.credits || 4), 0)} Credits
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {semCourses.map((course) => {
                      const isCompleted = completedCourseIds.has(course.id);
                      // Check prerequisites for this course
                      const coursePrereqs = prereqs.filter((p) => p.course_id === course.id);
                      const missingStrict = coursePrereqs.filter(
                        (p) => p.is_strict === 1 && !completedCourseIds.has(p.prereq_course_id)
                      );
                      const isLocked = !isCompleted && missingStrict.length > 0;

                      return (
                        <div
                          key={course.id}
                          className={`p-4 rounded-xl border transition-all ${
                            isCompleted
                              ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/60'
                              : isLocked
                              ? 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 opacity-75'
                              : 'bg-white dark:bg-slate-900 border-purple-200 dark:border-purple-800/50 hover:shadow-md'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-bold text-sm text-slate-900 dark:text-white">{course.code}</span>
                            {isCompleted ? (
                              <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950 px-2 py-0.5 rounded-full">
                                <CheckCircle2 className="w-3 h-3" /> Completed
                              </span>
                            ) : isLocked ? (
                              <span className="flex items-center gap-1 text-[11px] font-bold text-slate-500 bg-slate-200 dark:bg-slate-800 px-2 py-0.5 rounded-full">
                                <Lock className="w-3 h-3" /> Locked
                              </span>
                            ) : (
                              <span className="text-[11px] font-bold text-purple-600 dark:text-purple-400 bg-purple-100 dark:bg-purple-950 px-2 py-0.5 rounded-full">
                                Eligible
                              </span>
                            )}
                          </div>

                          <h4 className="font-semibold text-xs text-slate-800 dark:text-slate-200 mb-2">{course.title}</h4>

                          <div className="flex justify-between items-center text-[11px] text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-800">
                            <span>{course.department}</span>
                            <span className="font-bold text-slate-900 dark:text-white">{course.credits || 4} Credits</span>
                          </div>

                          {/* Prerequisite Tags */}
                          {coursePrereqs.length > 0 && (
                            <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800 text-[10px] space-y-1">
                              <span className="text-slate-400 font-semibold">Prerequisites:</span>
                              {coursePrereqs.map((p) => {
                                const satisfied = completedCourseIds.has(p.prereq_course_id);
                                return (
                                  <div
                                    key={p.id}
                                    className={`flex items-center justify-between px-2 py-0.5 rounded ${
                                      satisfied
                                        ? 'bg-emerald-100/60 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                                        : 'bg-rose-100/60 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
                                    }`}
                                  >
                                    <span>
                                      {p.prereq_code} ({p.is_strict === 1 ? 'Strict' : 'Advisory'})
                                    </span>
                                    <span>{satisfied ? '✓ Satisfied' : '✗ Pending'}</span>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: APAAR ABC LEDGER */}
      {activeTab === 'abc' && (
        <div className="space-y-6">
          {/* APAAR Ribbon */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-white p-6 rounded-2xl shadow-sm">
            <div>
              <span className="text-xs uppercase tracking-wider font-bold text-purple-300">
                Ministry of Education • Academic Bank of Credits
              </span>
              <h3 className="text-2xl font-bold mt-1">APAAR ID: {apaarId}</h3>
              <p className="text-xs text-purple-200 mt-1">
                Verified national depository credit transfer ledger for Indian Higher Education (NEP 2020).
              </p>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-center">
                <div className="text-2xl font-black text-white">{totalAbcCredits}</div>
                <div className="text-[11px] text-purple-300">Accepted Transfer Credits</div>
              </div>
              <button
                onClick={() => setAddAbcModalOpen(true)}
                className="px-4 py-2.5 bg-white text-purple-900 hover:bg-purple-50 font-bold text-sm rounded-xl flex items-center gap-2 shadow-sm transition-colors"
              >
                <Plus className="w-4 h-4" />
                Submit External Credit
              </button>
            </div>
          </div>

          {/* Credits Table */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300">
                    <th className="p-3 font-bold">Course Code</th>
                    <th className="p-3 font-bold">Course Title</th>
                    <th className="p-3 font-bold">Awarding Institution</th>
                    <th className="p-3 font-bold text-center">Credits</th>
                    <th className="p-3 font-bold text-center">Grade</th>
                    <th className="p-3 font-bold text-center">Status</th>
                    <th className="p-3 font-bold">Verified By</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {abcLedger.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                      <td className="p-3 font-bold text-purple-600 dark:text-purple-400">{row.course_code}</td>
                      <td className="p-3 font-semibold text-slate-900 dark:text-white">{row.course_name}</td>
                      <td className="p-3 text-slate-600 dark:text-slate-300">{row.awarding_institution}</td>
                      <td className="p-3 text-center font-bold text-slate-900 dark:text-white">{row.credits}</td>
                      <td className="p-3 text-center font-extrabold text-emerald-600 dark:text-emerald-400">
                        {row.grade_earned}
                      </td>
                      <td className="p-3 text-center">
                        <span
                          className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                            row.status === 'ACCEPTED'
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                              : row.status === 'REJECTED'
                              ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                              : 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                          }`}
                        >
                          {row.status}
                        </span>
                      </td>
                      <td className="p-3 text-slate-500">
                        {row.verified_by ? (
                          <span>
                            {row.verified_by} <br />
                            <span className="text-[10px] text-slate-400">{row.verified_at}</span>
                          </span>
                        ) : (
                          <span className="italic text-slate-400">Pending HOD Review</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: SUBMIT EXTERNAL CREDIT */}
      {addAbcModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 bg-[var(--color-surface-primary)] p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">Submit External Credit for Transfer</h3>
              <button onClick={() => setAddAbcModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitCredit} className="space-y-4 text-sm">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Course Code</label>
                <input
                  type="text"
                  value={newCreditCode}
                  onChange={(e) => setNewCreditCode(e.target.value)}
                  placeholder="e.g., NPTEL-CS104"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Course Title</label>
                <input
                  type="text"
                  value={newCreditName}
                  onChange={(e) => setNewCreditName(e.target.value)}
                  placeholder="e.g., Deep Learning for Computer Vision"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Awarding Institution / Platform
                </label>
                <input
                  type="text"
                  value={newCreditInstitution}
                  onChange={(e) => setNewCreditInstitution(e.target.value)}
                  placeholder="e.g., IIT Madras (NPTEL) / SWAYAM"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Credits</label>
                  <input
                    type="number"
                    value={newCreditCount}
                    onChange={(e) => setNewCreditCount(e.target.value)}
                    min="1"
                    max="10"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Grade Earned</label>
                  <select
                    value={newCreditGrade}
                    onChange={(e) => setNewCreditGrade(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold"
                  >
                    <option value="O">O (Outstanding)</option>
                    <option value="A+">A+ (Excellent)</option>
                    <option value="A">A (Very Good)</option>
                    <option value="B+">B+ (Good)</option>
                    <option value="B">B (Above Average)</option>
                  </select>
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAddAbcModalOpen(false)}
                  className="px-4 py-2 text-slate-600 dark:text-slate-400 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingCredit}
                  className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-xl"
                >
                  {submittingCredit ? 'Submitting...' : 'Submit Transfer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
export default DegreePathwayPortal;
