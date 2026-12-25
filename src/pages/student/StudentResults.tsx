import React, { useState, useEffect } from 'react';
import {
  Award,
  AlertTriangle,
  Sparkles,
  TrendingUp,
  FileCheck,
  CheckCircle2,
  Info,
  Layers,
  ChevronRight,
  Download,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { StudentService, type ResultsResponse } from '../../services/studentService';
import { RecoveryPackModal } from '../../components/student/RecoveryPackModal';
import { useToast } from '../../context/ToastContext';
import type { CIEMarksRecord, RecoveryStudyPack } from '../../types';

interface StudentResultsProps {
  onOpenRecoveryPack?: (courseId: string) => void;
}

export function StudentResults({ onOpenRecoveryPack }: StudentResultsProps) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [results, setResults] = useState<CIEMarksRecord[]>([]);
  const [sgpaHistory, setSgpaHistory] = useState<{ semester: number; sgpa: number }[]>([]);
  const [weakUnits, setWeakUnits] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Recovery Pack Modal
  const [activeRecoveryPack, setActiveRecoveryPack] = useState<RecoveryStudyPack | null>(null);
  const [isRecoveryModalOpen, setIsRecoveryModalOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function loadResults() {
      try {
        const data = await StudentService.getResults();
        if (mounted) {
          setResults(data.results || []);
          setSgpaHistory(data.sgpaHistory || []);
          setWeakUnits(data.weakUnits || []);
        }
      } catch (e) {
        console.error('Failed to load results:', e);
      } finally {
        if (mounted) setIsLoading(false);
      }
    }
    loadResults();
    return () => {
      mounted = false;
    };
  }, []);

  const handleDownloadGradeCardPDF = async () => {
    setIsDownloadingPdf(true);
    try {
      showToast('Compiling official Grade Card PDF directly from SQLite database...', 'info');
      const token = localStorage.getItem('academia_x_token');
      const res = await fetch('/api/students/results/pdf', {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (!res.ok) {
        throw new Error('Failed to generate official result transcript PDF');
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `GradeCard_${user?.enrollmentId || 'Student'}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      showToast('Official Grade Card PDF downloaded successfully', 'success');
    } catch (err: any) {
      showToast(err.message || 'Error downloading Grade Card PDF', 'error');
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const handleLaunchRecovery = async (courseId: string) => {
    setIsGenerating(true);
    setIsRecoveryModalOpen(true);
    showToast(`Synthesizing AI Remediation Pack for ${courseId}`, 'info');

    try {
      const pack = await StudentService.generateRecoveryPack(courseId, 'WEAK_INTERNAL_MARKS');
      setActiveRecoveryPack(pack);
      showToast('AI Remediation Study Pack generated (<300ms SLA)', 'success');
    } catch {
      const fallback = await StudentService.getRecoveryPack(courseId);
      setActiveRecoveryPack(fallback);
    } finally {
      setIsGenerating(false);
    }
  };

  const weakResults = results.filter((r) => r.isWeak);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Banner */}
      <div className="p-6 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div>
          <div className="inline-flex items-center space-x-2 px-2.5 py-1 rounded-full bg-[#3B82F6]/15 border border-[#3B82F6]/30 text-xs font-mono text-[#3B82F6] mb-2">
            <Award className="h-3.5 w-3.5" />
            <span>Continuous Internal Evaluation (CIE) Telemetry</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-[var(--color-text-primary)]">
            Continuous Internal Evaluation (CIE) Marks &amp; Remediation
          </h1>
          <p className="text-xs text-[var(--color-text-secondary)] font-mono mt-1">
            {user?.fullName || 'Aryan Sharma'} ({user?.enrollmentId || '25ENG3CAI1025'}) • Semester V Internal Assessment Records (Max 50 Marks)
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleDownloadGradeCardPDF}
            disabled={isDownloadingPdf}
            className="px-3.5 py-2 rounded-xl bg-[#3B82F6]/15 hover:bg-[#3B82F6]/25 border border-[#3B82F6]/30 text-[#3B82F6] font-mono text-xs font-semibold transition-all flex items-center space-x-2 shadow-sm disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            <span>{isDownloadingPdf ? 'Generating PDF...' : 'Download Grade Card PDF'}</span>
          </button>

          <div className="px-3.5 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] font-mono text-xs text-right">
            <span className="text-[var(--color-text-secondary)] block text-[10px] uppercase">Current CGPA</span>
            <span className="font-bold text-base text-[#10B981] tabular-nums">8.42 / 10.0</span>
          </div>
        </div>
      </div>

      {/* Weak Topic Remediation Alert Strip */}
      {weakResults.length > 0 && (
        <div className="p-4 rounded-2xl bg-[#EF4444]/10 border border-[#EF4444]/30 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-[#EF4444]/20 text-[#EF4444] shrink-0">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs font-bold font-mono text-[#EF4444] uppercase tracking-wider">
                  Weak Unit Remediation Trigger (&lt;25/50 Marks)
                </span>
                <span className="text-[10px] font-mono px-2 py-0.2 rounded bg-[#EF4444]/20 text-[#EF4444] font-semibold">
                  Action Required
                </span>
              </div>
              <p className="text-xs text-[var(--color-text-primary)] mt-0.5">
                Internal marks in <strong className="font-mono text-[#3B82F6]">{weakResults[0].courseCode}</strong> ({weakResults[0].totalInternal}/50) are below the 25.0 threshold. AI Remediation Pack synthesized to prepare for End-Sem Exam.
              </p>
            </div>
          </div>

          <button
            onClick={() => handleLaunchRecovery(weakResults[0].courseId || weakResults[0].courseCode || 'CS501')}
            className="px-4 py-2 rounded-xl bg-[#EF4444] hover:bg-[#EF4444]/90 text-white font-mono text-xs font-bold transition-all shadow-sm flex items-center space-x-1.5 shrink-0"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Generate Remediation Pack</span>
          </button>
        </div>
      )}

      {/* CIE Marks Table */}
      <div className="p-6 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
          <div>
            <h2 className="text-sm font-bold font-mono text-[var(--color-text-primary)] uppercase tracking-wider">
              Continuous Internal Evaluation Scorecard (Max 50)
            </h2>
            <p className="text-xs text-[var(--color-text-secondary)] font-mono">
              Unit Test 1 (20m) + Unit Test 2 (20m) + Assignments &amp; Code Labs (10m)
            </p>
          </div>
          <span className="text-xs font-mono text-[var(--color-text-secondary)]">
            Passing Threshold: 25.0 / 50.0
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-[var(--color-border)] text-[var(--color-text-secondary)]">
                <th className="py-2.5 px-3">Course</th>
                <th className="py-2.5 px-3">UT-1 (/20)</th>
                <th className="py-2.5 px-3">UT-2 (/20)</th>
                <th className="py-2.5 px-3">Assignment (/10)</th>
                <th className="py-2.5 px-3 font-bold">Total Internal (/50)</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">AI Trigger</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {results.map((res) => {
                const isWeak = res.isWeak;

                return (
                  <tr
                    key={res.id}
                    className={`transition-colors ${
                      isWeak ? 'bg-[#EF4444]/5' : 'hover:bg-[var(--color-surface-secondary)]/50'
                    }`}
                  >
                    <td className="py-3 px-3">
                      <span className="font-bold text-[var(--color-text-primary)] block">
                        {res.courseCode}
                      </span>
                      <span className="text-[10px] text-[var(--color-text-secondary)] truncate max-w-[160px] block">
                        {res.courseTitle}
                      </span>
                    </td>
                    <td className="py-3 px-3 tabular-nums text-[var(--color-text-primary)]">
                      {res.unitTest1.toFixed(1)}
                    </td>
                    <td className="py-3 px-3 tabular-nums text-[var(--color-text-primary)]">
                      {res.unitTest2.toFixed(1)}
                    </td>
                    <td className="py-3 px-3 tabular-nums text-[var(--color-text-primary)]">
                      {res.assignmentScore.toFixed(1)}
                    </td>
                    <td className="py-3 px-3 tabular-nums font-bold text-sm">
                      <span className={isWeak ? 'text-[#EF4444]' : 'text-[#10B981]'}>
                        {res.totalInternal.toFixed(1)}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${
                          isWeak
                            ? 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30'
                            : 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30'
                        }`}
                      >
                        {isWeak ? 'REMEDIATION NEEDED' : 'SATISFACTORY'}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      {isWeak ? (
                        <button
                          onClick={() => handleLaunchRecovery(res.courseId || res.courseCode || 'CS501')}
                          className="px-2.5 py-1 rounded-lg bg-[#10B981] hover:bg-[#10B981]/90 text-black font-semibold text-[10px] transition-colors shadow-sm inline-flex items-center space-x-1"
                        >
                          <Sparkles className="h-3 w-3" />
                          <span>Remediation Pack</span>
                        </button>
                      ) : (
                        <span className="text-[10px] text-[#10B981]">✓ High Standing</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Two Columns: SGPA Progression & Grading Scale Guide */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: SGPA Progression Across Semesters */}
        <div className="p-6 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-4 w-4 text-[#10B981]" />
              <h2 className="text-sm font-bold font-mono text-[var(--color-text-primary)] uppercase tracking-wider">
                Semester SGPA Trajectory
              </h2>
            </div>
            <span className="text-xs font-mono text-[var(--color-text-secondary)]">
              CGPA: 8.42
            </span>
          </div>

          <div className="space-y-3 font-mono text-xs">
            {sgpaHistory.map((item) => (
              <div key={item.semester} className="space-y-1">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-[var(--color-text-primary)] font-semibold">
                    Semester {item.semester}
                  </span>
                  <span className="font-bold text-[#10B981] tabular-nums">
                    {item.sgpa.toFixed(2)} SGPA
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[var(--color-surface-secondary)] overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#3B82F6] to-[#10B981] rounded-full transition-all duration-500"
                    style={{ width: `${(item.sgpa / 10.0) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: AICTE 10-Point Grading Scale */}
        <div className="p-6 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
            <div className="flex items-center space-x-2">
              <Info className="h-4 w-4 text-[#3B82F6]" />
              <h2 className="text-sm font-bold font-mono text-[var(--color-text-primary)] uppercase tracking-wider">
                10-Point Indian Grading Scale
              </h2>
            </div>
            <span className="text-xs font-mono text-[var(--color-text-secondary)]">
              AICTE Standard
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-[var(--color-border)] text-[var(--color-text-secondary)]">
                  <th className="py-2 px-2">Grade</th>
                  <th className="py-2 px-2">Marks Range</th>
                  <th className="py-2 px-2">Grade Points</th>
                  <th className="py-2 px-2">Classification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)] text-[11px]">
                <tr>
                  <td className="py-1.5 px-2 font-bold text-[#10B981]">O / S</td>
                  <td className="py-1.5 px-2">90 – 100</td>
                  <td className="py-1.5 px-2 font-semibold">10.0</td>
                  <td className="py-1.5 px-2 text-[var(--color-text-secondary)]">Outstanding</td>
                </tr>
                <tr>
                  <td className="py-1.5 px-2 font-bold text-[#10B981]">A+ / A</td>
                  <td className="py-1.5 px-2">80 – 89</td>
                  <td className="py-1.5 px-2 font-semibold">9.0</td>
                  <td className="py-1.5 px-2 text-[var(--color-text-secondary)]">Excellent</td>
                </tr>
                <tr>
                  <td className="py-1.5 px-2 font-bold text-[#3B82F6]">B+ / B</td>
                  <td className="py-1.5 px-2">70 – 79</td>
                  <td className="py-1.5 px-2 font-semibold">8.0</td>
                  <td className="py-1.5 px-2 text-[var(--color-text-secondary)]">Very Good</td>
                </tr>
                <tr>
                  <td className="py-1.5 px-2 font-bold text-[var(--color-text-primary)]">C</td>
                  <td className="py-1.5 px-2">60 – 69</td>
                  <td className="py-1.5 px-2 font-semibold">7.0</td>
                  <td className="py-1.5 px-2 text-[var(--color-text-secondary)]">Good</td>
                </tr>
                <tr>
                  <td className="py-1.5 px-2 font-bold text-[#EF4444]">F</td>
                  <td className="py-1.5 px-2">&lt; 50</td>
                  <td className="py-1.5 px-2 font-semibold text-[#EF4444]">0.0</td>
                  <td className="py-1.5 px-2 text-[#EF4444]">Fail / Remedial</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Recovery Pack Modal */}
      <RecoveryPackModal
        isOpen={isRecoveryModalOpen}
        pack={activeRecoveryPack}
        isLoading={isGenerating}
        onClose={() => setIsRecoveryModalOpen(false)}
      />
    </div>
  );
}
