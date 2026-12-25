import React, { useState, useEffect } from 'react';
import {
  Award,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  ChevronLeft,
  Printer,
  Copy,
  Download,
  BookOpen,
  FileText,
  Sliders,
  Check,
  Layers,
  ArrowRight,
  HelpCircle,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { FacultyService } from '../../services/facultyService';
import type { Course, BloomMatrixCell, QuestionPaperOutput } from '../../types';

interface BloomMatrixBuilderProps {
  onNavigateSection?: (section: string) => void;
}

const BLOOM_LEVELS = [
  { key: 'L1_REMEMBER', label: 'L1 Remember', desc: 'Recall facts & basic concepts' },
  { key: 'L2_UNDERSTAND', label: 'L2 Understand', desc: 'Explain ideas & interpret' },
  { key: 'L3_APPLY', label: 'L3 Apply', desc: 'Use info in new situations' },
  { key: 'L4_ANALYZE', label: 'L4 Analyze', desc: 'Draw connections & deconstruct' },
  { key: 'L5_EVALUATE', label: 'L5 Evaluate', desc: 'Justify a stance or decision' },
  { key: 'L6_CREATE', label: 'L6 Create', desc: 'Produce new or original work' },
] as const;

type BloomLevelKey = (typeof BLOOM_LEVELS)[number]['key'];

interface UnitRow {
  unitNumber: number;
  title: string;
}

const DEFAULT_UNITS: UnitRow[] = [
  { unitNumber: 1, title: 'Unit 1: Foundations of Deep Learning & ERM' },
  { unitNumber: 2, title: 'Unit 2: Convolutional Networks & ResNets' },
  { unitNumber: 3, title: 'Unit 3: Sequence Modeling & LSTMs' },
  { unitNumber: 4, title: 'Unit 4: Transformers & Attention Mechanisms' },
  { unitNumber: 5, title: 'Unit 5: Generative Models & LLMs' },
];

export function BloomMatrixBuilder({ onNavigateSection }: BloomMatrixBuilderProps) {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>('course-cs501');
  const [examTitle, setExamTitle] = useState<string>(
    'Continuous Internal Evaluation (CIE) Test II - B.Tech CSE (AI)'
  );
  const [durationMinutes, setDurationMinutes] = useState<number>(90);
  const [targetMarks, setTargetMarks] = useState<number>(50);

  // Matrix State: map of `${unitNumber}_${bloomLevel}` -> marks
  const [matrixState, setMatrixState] = useState<Record<string, number>>({
    '1_L1_REMEMBER': 5,
    '1_L2_UNDERSTAND': 5,
    '2_L3_APPLY': 10,
    '3_L3_APPLY': 10,
    '3_L4_ANALYZE': 10,
    '4_L5_EVALUATE': 10,
  });

  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generatedPaper, setGeneratedPaper] = useState<QuestionPaperOutput | null>(null);
  const [activeTab, setActiveTab] = useState<'paper' | 'scheme' | 'answers'>('paper');
  const [copiedSuccess, setCopiedSuccess] = useState<boolean>(false);

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      const list = await FacultyService.getCourses();
      setCourses(list);
      if (list.length > 0 && !list.some((c) => c.id === selectedCourseId)) {
        setSelectedCourseId(list[0].id);
      }
    } catch {
      // Fallback handled
    }
  };

  const selectedCourse =
    courses.find((c) => c.id === selectedCourseId) ||
    courses[0] || {
      id: 'course-cs501',
      code: 'CS501',
      title: 'Deep Learning & Neural Architectures',
      department: 'Computer Science & Engineering',
      semester: 5,
      credits: 4,
      facultyId: 'user-fac-01',
      facultyName: 'Dr. Radhika Nair',
      syllabusUnits: [],
    };

  // Units list derived from selected course or defaults
  const units: UnitRow[] =
    selectedCourse.syllabusUnits && selectedCourse.syllabusUnits.length > 0
      ? selectedCourse.syllabusUnits.map((u) => ({
          unitNumber: u.unitNumber,
          title: u.title,
        }))
      : DEFAULT_UNITS;

  // Calculate current total marks
  const currentTotalMarks = Object.values(matrixState).reduce((sum, val) => sum + (val || 0), 0);
  const isBalanced = currentTotalMarks === targetMarks;

  // Cell mark helpers
  const getCellMarks = (unit: number, level: BloomLevelKey): number => {
    return matrixState[`${unit}_${level}`] || 0;
  };

  const setCellMarks = (unit: number, level: BloomLevelKey, marks: number) => {
    const key = `${unit}_${level}`;
    const clamped = Math.max(0, marks);
    setMatrixState((prev) => ({
      ...prev,
      [key]: clamped,
    }));
  };

  const handleAdjustCell = (unit: number, level: BloomLevelKey, delta: number) => {
    const current = getCellMarks(unit, level);
    setCellMarks(unit, level, current + delta);
  };

  // Row totals
  const getRowTotal = (unit: number): number => {
    return BLOOM_LEVELS.reduce((sum, lvl) => sum + getCellMarks(unit, lvl.key), 0);
  };

  // Column totals
  const getColTotal = (level: BloomLevelKey): number => {
    return units.reduce((sum, u) => sum + getCellMarks(u.unitNumber, level), 0);
  };

  // Preset: Auto-balance standard 50-mark exam
  const handleAutoBalance = () => {
    setMatrixState({
      '1_L1_REMEMBER': 5,
      '1_L2_UNDERSTAND': 5,
      '2_L3_APPLY': 10,
      '3_L3_APPLY': 10,
      '3_L4_ANALYZE': 10,
      '4_L5_EVALUATE': 10,
    });
    setTargetMarks(50);
    showToast('Auto-balanced matrix to 50/50 marks distribution', 'success');
  };

  // Preset: Test 48-mark imbalance boundary
  const handleTestImbalance = () => {
    setMatrixState({
      '1_L1_REMEMBER': 3,
      '1_L2_UNDERSTAND': 5,
      '2_L3_APPLY': 10,
      '3_L3_APPLY': 10,
      '3_L4_ANALYZE': 10,
      '4_L5_EVALUATE': 10,
    });
    setTargetMarks(50);
    showToast('Applied test imbalance: 48/50 marks (2 marks needed)', 'warning');
  };

  // Preset: Reset all
  const handleResetMatrix = () => {
    setMatrixState({});
    showToast('Cleared Bloom matrix cells', 'info');
  };

  // Convert matrixState into BloomMatrixCell[] array
  const buildMatrixArray = (): BloomMatrixCell[] => {
    const cells: BloomMatrixCell[] = [];
    units.forEach((u) => {
      BLOOM_LEVELS.forEach((lvl) => {
        const marks = getCellMarks(u.unitNumber, lvl.key);
        if (marks > 0) {
          cells.push({
            unitNumber: u.unitNumber,
            bloomLevel: lvl.key,
            marksAssigned: marks,
            questionCount: marks >= 10 ? 1 : 1,
          });
        }
      });
    });
    return cells;
  };

  // Generate Exam Paper
  const handleGenerateExamPaper = async () => {
    if (!isBalanced) {
      showToast(
        `Mark sum (${currentTotalMarks}) does not match target total marks (${targetMarks}). Mark balance is required before generating.`,
        'error'
      );
      return;
    }

    setIsGenerating(true);

    try {
      const matrixArray = buildMatrixArray();
      const res = await FacultyService.generateBloomMatrix({
        courseId: selectedCourse.id || 'course-cs501',
        totalMarks: targetMarks,
        matrix: matrixArray,
        examTitle,
        durationMinutes,
      });

      setGeneratedPaper(res.paper);
      showToast(
        `Balanced ${targetMarks}-mark exam paper successfully generated across 3 synchronized tabs!`,
        'success'
      );

      // Smooth scroll to output section
      setTimeout(() => {
        const outEl = document.getElementById('bloom-output-section');
        if (outEl) {
          outEl.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    } catch (err: any) {
      showToast(err.message || 'Failed to generate Bloom matrix exam paper', 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  // Print handler
  const handlePrint = () => {
    window.print();
  };

  // Copy Markdown
  const handleCopyMarkdown = () => {
    if (!generatedPaper) return;
    const text = `# ${generatedPaper.examTitle}
**Course:** ${generatedPaper.courseCode} - ${generatedPaper.courseTitle}  
**Total Marks:** ${generatedPaper.totalMarks} | **Duration:** ${generatedPaper.durationMinutes} Minutes  

## Section I: Questions
${generatedPaper.questions
  .map(
    (q) => `### ${q.questionNumber} [Unit ${q.unitNumber}, ${q.bloomLevel}, ${q.marks} Marks]
${q.questionText}
`
  )
  .join('\n')}

## Section II: Step-by-Step Marking Scheme
${generatedPaper.markingScheme
  .map(
    (m) => `### ${m.questionNumber} (${m.splitUp})
${m.markingPoints.map((pt) => `- ${pt}`).join('\n')}
`
  )
  .join('\n')}

## Section III: Model Answers
${generatedPaper.modelAnswers
  .map(
    (a) => `### ${a.questionNumber} Solution
${a.modelSolution}
${a.keyDiagramOrEquation ? `*Key Formulation:* \`${a.keyDiagramOrEquation}\`` : ''}
`
  )
  .join('\n')}`;

    navigator.clipboard.writeText(text);
    setCopiedSuccess(true);
    showToast('Full Markdown copied to clipboard', 'info');
    setTimeout(() => setCopiedSuccess(false), 2000);
  };

  return (
    <div data-testid="bloom-matrix-page" className="space-y-6 animate-fade-in pb-16">
      {/* 1. Header & Configuration Ribbon */}
      <div className="p-6 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] relative overflow-hidden shadow-sm">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#10B981]/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 relative z-10">
          <div className="space-y-2">
            <div className="flex items-center space-x-2 flex-wrap gap-y-1">
              {onNavigateSection && (
                <button
                  onClick={() => onNavigateSection('overview')}
                  className="px-2.5 py-1 rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border)] hover:bg-[var(--color-surface-hover)] text-xs font-mono text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors flex items-center space-x-1"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>Back to Overview</span>
                </button>
              )}

              <span className="font-mono text-xs px-2.5 py-0.5 rounded-full bg-[#10B981]/15 border border-[#10B981]/30 text-[#10B981] font-bold">
                USP 4: Outcome-Based Bloom Exam Builder
              </span>
              <span className="font-mono text-xs px-2.5 py-0.5 rounded-full bg-[#3B82F6]/15 border border-[#3B82F6]/30 text-[#3B82F6] font-bold">
                AICTE / NBA Compliant
              </span>
              <span className="font-mono text-xs text-[var(--color-text-secondary)]">
                Unit × Cognitive Level L1–L6 Matrix
              </span>
            </div>

            <h1 className="text-xl font-bold tracking-tight text-[var(--color-text-primary)]">
              Bloom's Taxonomy Matrix Exam Builder (50 Marks)
            </h1>
            <p className="text-xs text-[var(--color-text-secondary)] font-mono leading-relaxed max-w-2xl">
              Configure question distributions across syllabus units and cognitive levels. Live balancing pill ensures
              strict 50-mark alignment before generating synchronized papers, marking schemes, and model keys.
            </p>
          </div>

          {/* Right: Live Balance Indicator & Quick Presets */}
          <div className="flex flex-col items-start lg:items-end space-y-3">
            {/* Real-time Indicator Pill */}
            <div
              data-testid="bloom-balance-pill"
              className={`px-4 py-2 rounded-xl border flex items-center space-x-2 shadow-sm font-mono text-xs font-bold transition-all ${
                isBalanced
                  ? 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/40 ring-1 ring-[#10B981]/30'
                  : 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/40 ring-1 ring-[#EF4444]/30'
              }`}
            >
              {isBalanced ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
                  <span>{targetMarks} / {targetMarks} marks balanced</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="h-4 w-4 text-[#EF4444]" />
                  <span>
                    {currentTotalMarks} / {targetMarks} marks (
                    {targetMarks - currentTotalMarks > 0
                      ? `${targetMarks - currentTotalMarks} marks needed`
                      : `${currentTotalMarks - targetMarks} marks over`}
                    )
                  </span>
                </>
              )}
            </div>

            {/* Quick Action Buttons */}
            <div className="flex items-center space-x-2 text-xs font-mono">
              <button
                data-testid="auto-balance-btn"
                onClick={handleAutoBalance}
                className="px-3 py-1.5 rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border)] hover:bg-[var(--color-surface-hover)] text-[#10B981] transition-colors font-semibold"
              >
                Auto-Balance (50m)
              </button>
              <button
                data-testid="test-imbalance-btn"
                onClick={handleTestImbalance}
                className="px-3 py-1.5 rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border)] hover:bg-[var(--color-surface-hover)] text-[#F59E0B] transition-colors font-semibold"
              >
                Test Imbalance (48m)
              </button>
              <button
                data-testid="reset-matrix-btn"
                onClick={handleResetMatrix}
                className="px-3 py-1.5 rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border)] hover:bg-[var(--color-surface-hover)] text-[var(--color-text-secondary)] transition-colors"
              >
                Clear
              </button>
            </div>
          </div>
        </div>

        {/* Configuration Bar */}
        <div className="mt-5 pt-4 border-t border-[var(--color-border)] grid grid-cols-1 md:grid-cols-4 gap-4 text-xs font-mono">
          {/* Exam Title */}
          <div className="md:col-span-2 space-y-1">
            <label className="text-[var(--color-text-secondary)] block">Exam Assessment Title:</label>
            <input
              type="text"
              value={examTitle}
              onChange={(e) => setExamTitle(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:outline-none focus:border-[#10B981]"
            />
          </div>

          {/* Course Selector */}
          <div className="space-y-1">
            <label className="text-[var(--color-text-secondary)] block">Target Course:</label>
            <select
              data-testid="bloom-course-select"
              value={selectedCourseId}
              onChange={(e) => setSelectedCourseId(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:outline-none focus:border-[#10B981]"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} - {c.title}
                </option>
              ))}
            </select>
          </div>

          {/* Duration & Target Marks */}
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-[var(--color-text-secondary)] block">Duration (min):</label>
              <input
                type="number"
                min="30"
                max="180"
                step="15"
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(parseInt(e.target.value, 10) || 90)}
                className="w-full p-2.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:outline-none focus:border-[#10B981] text-center"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[var(--color-text-secondary)] block">Target Marks:</label>
              <select
                value={targetMarks}
                onChange={(e) => setTargetMarks(parseInt(e.target.value, 10))}
                className="w-full p-2.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:outline-none focus:border-[#10B981] text-center font-bold"
              >
                <option value={50}>50 Marks</option>
                <option value={100}>100 Marks</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Interactive Unit × Bloom's Level (L1–L6) Matrix Grid */}
      <div className="p-6 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] space-y-4 shadow-sm">
        <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
          <div>
            <h2 className="text-base font-bold text-[var(--color-text-primary)] font-mono flex items-center space-x-2">
              <Layers className="h-4 w-4 text-[#10B981]" />
              <span>Interactive Cognitive Level × Syllabus Unit Grid</span>
            </h2>
            <p className="text-xs text-[var(--color-text-secondary)] font-mono mt-0.5">
              Click cells to increment marks in 5m steps or adjust with buttons
            </p>
          </div>

          <span className="text-xs font-mono text-[var(--color-text-secondary)]">
            Active Sum: <strong className={isBalanced ? 'text-[#10B981]' : 'text-[#EF4444]'}>{currentTotalMarks}m</strong> / {targetMarks}m
          </span>
        </div>

        {/* The Grid Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono border-collapse min-w-[850px]">
            <thead>
              <tr className="border-b border-[var(--color-border)] text-[var(--color-text-secondary)]">
                <th className="py-3 px-3 w-56">Syllabus Unit</th>
                {BLOOM_LEVELS.map((lvl) => (
                  <th key={lvl.key} className="py-3 px-2 text-center w-28">
                    <span className="text-[var(--color-text-primary)] font-bold block">{lvl.label}</span>
                    <span className="text-[10px] text-[var(--color-text-muted)] font-normal block truncate">
                      {lvl.desc}
                    </span>
                  </th>
                ))}
                <th className="py-3 px-3 text-right w-24 font-bold text-[var(--color-text-primary)]">Unit Total</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[var(--color-border)]">
              {units.map((unit) => {
                const rowTotal = getRowTotal(unit.unitNumber);

                return (
                  <tr key={unit.unitNumber} className="hover:bg-[var(--color-surface-secondary)]/30 transition-colors">
                    {/* Unit Title */}
                    <td className="py-3 px-3 font-semibold text-[#3B82F6] leading-snug">
                      {unit.title}
                    </td>

                    {/* Bloom Cells (L1 to L6) */}
                    {BLOOM_LEVELS.map((lvl) => {
                      const marks = getCellMarks(unit.unitNumber, lvl.key);
                      const hasMarks = marks > 0;

                      return (
                        <td key={lvl.key} className="py-2.5 px-2 text-center">
                          <div
                            data-testid={`cell-${unit.unitNumber}-${lvl.key}`}
                            className={`p-2 rounded-xl border transition-all flex flex-col items-center justify-center space-y-1 ${
                              hasMarks
                                ? 'bg-[#10B981]/15 border-[#10B981]/40 text-[#10B981]'
                                : 'bg-[var(--color-surface-secondary)]/60 border-[var(--color-border)] text-[var(--color-text-muted)] hover:border-[var(--color-border-hover)]'
                            }`}
                          >
                            <span className="font-bold text-xs tabular-nums">
                              {hasMarks ? `${marks}m` : '—'}
                            </span>

                            {/* Stepper controls */}
                            <div className="flex items-center space-x-1 opacity-80 hover:opacity-100">
                              <button
                                onClick={() => handleAdjustCell(unit.unitNumber, lvl.key, -5)}
                                disabled={marks === 0}
                                className="h-5 w-5 rounded bg-[var(--color-canvas)] border border-[var(--color-border)] hover:bg-[var(--color-surface-hover)] text-[10px] font-bold text-[var(--color-text-secondary)] disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center"
                              >
                                -
                              </button>
                              <button
                                onClick={() => handleAdjustCell(unit.unitNumber, lvl.key, 5)}
                                className="h-5 w-5 rounded bg-[var(--color-canvas)] border border-[var(--color-border)] hover:bg-[var(--color-surface-hover)] text-[10px] font-bold text-[var(--color-text-secondary)] flex items-center justify-center"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        </td>
                      );
                    })}

                    {/* Row Total */}
                    <td className="py-3 px-3 text-right font-bold tabular-nums">
                      <span className={rowTotal > 0 ? 'text-[#10B981]' : 'text-[var(--color-text-muted)]'}>
                        {rowTotal}m
                      </span>
                    </td>
                  </tr>
                );
              })}

              {/* Bottom Totals Row */}
              <tr className="border-t-2 border-[var(--color-border)] bg-[var(--color-surface-secondary)]/60 font-bold">
                <td className="py-3 px-3 text-[var(--color-text-secondary)]">Bloom Level Sums</td>
                {BLOOM_LEVELS.map((lvl) => {
                  const colTotal = getColTotal(lvl.key);
                  return (
                    <td key={lvl.key} className="py-3 px-2 text-center tabular-nums">
                      <span className={colTotal > 0 ? 'text-[#10B981]' : 'text-[var(--color-text-muted)]'}>
                        {colTotal}m
                      </span>
                    </td>
                  );
                })}
                <td className="py-3 px-3 text-right tabular-nums text-sm">
                  <span className={isBalanced ? 'text-[#10B981]' : 'text-[#EF4444]'}>
                    {currentTotalMarks} / {targetMarks}m
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Generate Action Bar */}
        <div className="pt-3 border-t border-[var(--color-border)] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs font-mono">
            {isBalanced ? (
              <span className="text-[#10B981] flex items-center space-x-1.5">
                <CheckCircle2 className="h-4 w-4" />
                <span>Mark distribution is balanced. Ready to synthesize 50-mark exam paper.</span>
              </span>
            ) : (
              <span className="text-[#EF4444] flex items-center space-x-1.5">
                <AlertTriangle className="h-4 w-4" />
                <span>
                  Mark imbalance: {currentTotalMarks} marks allocated ({targetMarks - currentTotalMarks > 0 ? `${targetMarks - currentTotalMarks} needed` : `${currentTotalMarks - targetMarks} over`}). Must equal {targetMarks}m.
                </span>
              </span>
            )}
          </div>

          <button
            data-testid="generate-bloom-btn"
            onClick={handleGenerateExamPaper}
            disabled={!isBalanced || isGenerating}
            className={`px-6 py-3 rounded-xl font-mono text-xs font-bold transition-all flex items-center space-x-2 shadow-sm ${
              isBalanced && !isGenerating
                ? 'bg-[#10B981] hover:bg-[#10B981]/90 text-black cursor-pointer shadow-md hover:scale-[1.01]'
                : 'bg-[var(--color-surface-secondary)] text-[var(--color-text-muted)] border border-[var(--color-border)] cursor-not-allowed opacity-60'
            }`}
          >
            {isGenerating ? (
              <>
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-black border-r-transparent" />
                <span>Synthesizing Exam with Course AI...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>Generate Balanced Exam Paper ({targetMarks}m)</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 3. Output View (3 Synchronized Tabs) */}
      <div id="bloom-output-section" className="space-y-4 pt-2">
        {/* Output Header & Action Toolbar */}
        <div className="p-5 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] space-y-4 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--color-border)] pb-3">
            <div>
              <h3 className="text-base font-bold text-[var(--color-text-primary)] font-mono flex items-center space-x-2">
                <BookOpen className="h-4 w-4 text-[#3B82F6]" />
                <span>Synchronized Exam Output Workbench</span>
              </h3>
              <p className="text-xs text-[var(--color-text-secondary)] font-mono mt-0.5">
                Outcome-Based Question Paper, Step-by-Step Marking Scheme, and Model Answer Key
              </p>
            </div>

            <div className="flex items-center space-x-2 font-mono text-xs">
              <button
                data-testid="print-paper-btn"
                onClick={handlePrint}
                className="px-3 py-1.5 rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border)] hover:bg-[var(--color-surface-hover)] text-[var(--color-text-primary)] transition-colors flex items-center space-x-1.5"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Print Paper</span>
              </button>

              <button
                data-testid="copy-markdown-btn"
                onClick={handleCopyMarkdown}
                className="px-3 py-1.5 rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border)] hover:bg-[var(--color-surface-hover)] text-[#3B82F6] transition-colors flex items-center space-x-1.5"
              >
                {copiedSuccess ? <Check className="h-3.5 w-3.5 text-[#10B981]" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedSuccess ? 'Copied!' : 'Copy Markdown'}</span>
              </button>
            </div>
          </div>

          {/* 3 Synchronized Output Tabs */}
          <div data-testid="bloom-output-tabs" className="flex border-b border-[var(--color-border)] space-x-2">
            <button
              data-testid="tab-question-paper"
              onClick={() => setActiveTab('paper')}
              className={`px-4 py-2.5 text-xs font-mono font-medium border-b-2 transition-colors flex items-center space-x-2 ${
                activeTab === 'paper'
                  ? 'border-[#10B981] text-[#10B981] font-bold'
                  : 'border-transparent text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Tab 1: Formatted Question Paper</span>
            </button>

            <button
              data-testid="tab-marking-scheme"
              onClick={() => setActiveTab('scheme')}
              className={`px-4 py-2.5 text-xs font-mono font-medium border-b-2 transition-colors flex items-center space-x-2 ${
                activeTab === 'scheme'
                  ? 'border-[#10B981] text-[#10B981] font-bold'
                  : 'border-transparent text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              <Sliders className="h-3.5 w-3.5" />
              <span>Tab 2: Step-by-Step Marking Scheme</span>
            </button>

            <button
              data-testid="tab-model-answers"
              onClick={() => setActiveTab('answers')}
              className={`px-4 py-2.5 text-xs font-mono font-medium border-b-2 transition-colors flex items-center space-x-2 ${
                activeTab === 'answers'
                  ? 'border-[#10B981] text-[#10B981] font-bold'
                  : 'border-transparent text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Tab 3: Model Answer Key &amp; Proofs</span>
            </button>
          </div>

          {/* TAB 1: Formatted Question Paper */}
          {activeTab === 'paper' && (
            <div data-testid="tab-content-question-paper" className="p-6 rounded-xl bg-[var(--color-canvas)] border border-[var(--color-border)] space-y-6 font-mono text-xs text-[var(--color-text-primary)] print:border-none print:p-0">
              {/* College Official Examination Header */}
              <div className="text-center border-b border-[var(--color-border)] pb-4 space-y-1">
                <p className="text-sm font-bold tracking-wider uppercase text-[var(--color-text-primary)]">
                  Academia Institute of Technology &amp; Science (Autonomous)
                </p>
                <p className="text-xs text-[var(--color-text-secondary)] uppercase">
                  Department of Computer Science &amp; Engineering (AI)
                </p>
                <h2 className="text-base font-bold text-[#10B981] pt-1">
                  {generatedPaper?.examTitle || examTitle}
                </h2>
                <div className="pt-2 flex items-center justify-center space-x-6 text-xs text-[var(--color-text-secondary)] flex-wrap">
                  <span>Course: <strong className="text-[var(--color-text-primary)]">{selectedCourse.code} - {selectedCourse.title}</strong></span>
                  <span>Semester: <strong className="text-[var(--color-text-primary)]">V</strong></span>
                  <span>Duration: <strong className="text-[var(--color-text-primary)]">{generatedPaper?.durationMinutes || durationMinutes} Mins</strong></span>
                  <span>Max Marks: <strong className="text-[#10B981]">{generatedPaper?.totalMarks || targetMarks} Marks</strong></span>
                </div>
              </div>

              {/* Instructions */}
              <div className="p-3 rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[11px] text-[var(--color-text-secondary)] space-y-1">
                <p className="font-bold text-[var(--color-text-primary)]">Instructions to Candidates:</p>
                <p>1. Answer all questions. All questions carry indicated marks mapped to NBA Bloom Cognitive Levels.</p>
                <p>2. Assume suitable data where necessary and state your assumptions explicitly.</p>
              </div>

              {/* Questions List */}
              <div className="space-y-4 pt-1">
                {(generatedPaper?.questions || [
                  { questionNumber: 'Q1(a)', unitNumber: 1, bloomLevel: 'L1 Remember', marks: 5, questionText: 'Define Empirical Risk Minimization (ERM) and state why surrogate loss functions are employed in neural network training.' },
                  { questionNumber: 'Q1(b)', unitNumber: 1, bloomLevel: 'L2 Understand', marks: 5, questionText: 'Explain the mathematical motivation behind He (Kaiming) weight initialization in ReLU networks.' },
                  { questionNumber: 'Q2', unitNumber: 2, bloomLevel: 'L3 Apply', marks: 10, questionText: 'Given an input volume of 224x224x3, compute output spatial dimensions and parameter count after applying a 7x7 conv filter with stride 2 and padding 3 followed by 2x2 max-pooling.' },
                  { questionNumber: 'Q3', unitNumber: 3, bloomLevel: 'L3 Apply', marks: 10, questionText: 'Formulate the mathematical forward pass of an LSTM cell, explicitly illustrating how the forget gate modulates the previous cell state.' },
                  { questionNumber: 'Q4', unitNumber: 3, bloomLevel: 'L4 Analyze', marks: 10, questionText: 'Analyze why standard RNN architectures fail to capture sequence dependencies exceeding 50 time steps via the spectral radius of recurrent Jacobian matrices.' },
                  { questionNumber: 'Q5', unitNumber: 4, bloomLevel: 'L5 Evaluate', marks: 10, questionText: 'Critically evaluate the computational and memory footprint of Scaled Dot-Product Attention vs. FlashAttention kernel fusion for sequence length N=4096.' },
                ]).map((q, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-2 hover:border-[#10B981]/40 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-sm text-[#3B82F6]">{q.questionNumber}</span>
                        <span className="px-2 py-0.5 rounded text-[10px] bg-[#3B82F6]/15 text-[#3B82F6] border border-[#3B82F6]/30">
                          Unit {q.unitNumber}
                        </span>
                        <span className="px-2 py-0.5 rounded text-[10px] bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30 font-semibold">
                          {q.bloomLevel}
                        </span>
                      </div>
                      <span className="font-bold text-[#10B981] text-xs px-2.5 py-0.5 rounded bg-[var(--color-canvas)] border border-[var(--color-border)] shrink-0">
                        [{q.marks} Marks]
                      </span>
                    </div>

                    <p className="text-xs text-[var(--color-text-primary)] leading-relaxed pl-1 font-sans">
                      {q.questionText}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: Step-by-Step Marking Scheme */}
          {activeTab === 'scheme' && (
            <div data-testid="tab-content-marking-scheme" className="p-6 rounded-xl bg-[var(--color-canvas)] border border-[var(--color-border)] space-y-4 font-mono text-xs text-[var(--color-text-primary)]">
              <div className="border-b border-[var(--color-border)] pb-2 flex items-center justify-between">
                <span className="font-bold text-sm text-[#3B82F6]">
                  Step-by-Step Evaluation Marking Scheme
                </span>
                <span className="text-[var(--color-text-secondary)]">Total Marks: {generatedPaper?.totalMarks || 50}</span>
              </div>

              <div className="space-y-3">
                {(generatedPaper?.markingScheme || [
                  { questionNumber: 'Q1(a)', splitUp: '2m + 3m', markingPoints: ['2 marks: Clear mathematical definition of Empirical Risk Minimization replacing expected loss with empirical average.', '3 marks: Justification of convex surrogate loss functions (Cross-Entropy vs NP-hard 0-1 loss).'] },
                  { questionNumber: 'Q1(b)', splitUp: '2m + 3m', markingPoints: ['2 marks: Variance derivation Var(W) = 2/n_in accounting for half-zeroing under ReLU.', '3 marks: Explanation of avoiding exponential gradient explosion or vanishing across deep layers.'] },
                  { questionNumber: 'Q2', splitUp: '4m + 3m + 3m', markingPoints: ['4 marks: Output dimension convolution formula ((224 - 7 + 6)/2 + 1 = 112x112).', '3 marks: Max-pooling spatial downsampling calculation (56x56).', '3 marks: Total parameter formula (7*7*3*C_out + C_out).'] },
                  { questionNumber: 'Q3', splitUp: '2m * 5 equations', markingPoints: ['2 marks each for equations: Forget gate f_t, Input gate i_t, Candidate cell state ~C_t, Cell state update C_t, and Hidden output h_t.'] },
                  { questionNumber: 'Q4', splitUp: '5m + 5m', markingPoints: ['5 marks: Recurrent Jacobian unfolding matrix product W_hh^T.', '5 marks: Eigenvalue spectral radius condition (rho(W) < 1 causing vanishing; rho(W) > 1 causing exploding gradients).'] },
                  { questionNumber: 'Q5', splitUp: '5m + 5m', markingPoints: ['5 marks: Standard Attention O(N^2) HBM read/write memory traffic analysis.', '5 marks: FlashAttention online softmax SRAM tiling algorithm and memory hierarchy optimization.'] },
                ]).map((scheme, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-[#3B82F6]">{scheme.questionNumber} Marking Breakdown</span>
                      <span className="px-2 py-0.5 rounded bg-[#10B981]/15 text-[#10B981] text-[11px] font-semibold">
                        Split: {scheme.splitUp}
                      </span>
                    </div>

                    <ul className="space-y-1 text-[11px] text-[var(--color-text-secondary)] pl-2">
                      {scheme.markingPoints.map((pt, pIdx) => (
                        <li key={pIdx} className="flex items-start space-x-2">
                          <span className="text-[#10B981] font-bold">•</span>
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: Model Answers */}
          {activeTab === 'answers' && (
            <div data-testid="tab-content-model-answers" className="p-6 rounded-xl bg-[var(--color-canvas)] border border-[var(--color-border)] space-y-4 font-mono text-xs text-[var(--color-text-primary)]">
              <div className="border-b border-[var(--color-border)] pb-2 flex items-center justify-between">
                <span className="font-bold text-sm text-[#3B82F6]">
                  Comprehensive Model Answer Key &amp; Mathematical Proofs
                </span>
                <span className="text-[#10B981] font-semibold">Faculty Verification Key</span>
              </div>

              <div className="space-y-4">
                {(generatedPaper?.modelAnswers || [
                  {
                    questionNumber: 'Q1(a)',
                    modelSolution: 'Empirical Risk Minimization (ERM) approximates true expected risk R(f) = E[L(f(x), y)] using the sample average over the dataset of N samples: R_emp(f) = 1/N * sum(L(f(x_i), y_i)). 0-1 classification error has zero gradient almost everywhere, making backpropagation impossible. Surrogate convex losses (like Cross-Entropy) provide informative gradients everywhere for gradient descent.',
                    keyDiagramOrEquation: 'R_{emp}(f) = \\frac{1}{N} \\sum_{i=1}^{N} \\mathcal{L}(f(x_i), y_i)',
                  },
                  {
                    questionNumber: 'Q1(b)',
                    modelSolution: 'For ReLU activations, neurons output 0 with probability 0.5 under symmetric initialization. Hence, the variance of activation decreases by a factor of 2 per layer if standard Xavier init is used. He initialization sets weight variance Var(W) = 2/n_in to cancel out this factor of 2, preserving activation and gradient variance across arbitrary depth.',
                    keyDiagramOrEquation: 'W \\sim \\mathcal{N}\\left(0, \\frac{2}{n_{in}}\\right)',
                  },
                  {
                    questionNumber: 'Q2',
                    modelSolution: 'Output width W_out = floor((W_in - K + 2P)/S) + 1 = floor((224 - 7 + 2*3)/2) + 1 = 112. With 2x2 max-pooling of stride 2, spatial size becomes 56x56. Parameter count for C_out filters: (7 * 7 * 3 + 1) * C_out.',
                    keyDiagramOrEquation: 'W_{out} = \\left\\lfloor \\frac{W - K + 2P}{S} \\right\\rfloor + 1 = 112',
                  },
                  {
                    questionNumber: 'Q3',
                    modelSolution: 'The LSTM gates are defined as: f_t = sigmoid(W_f [h_{t-1}, x_t] + b_f); i_t = sigmoid(W_i [h_{t-1}, x_t] + b_i); C~_t = tanh(W_c [h_{t-1}, x_t] + b_c); C_t = f_t * C_{t-1} + i_t * C~_t; o_t = sigmoid(W_o [h_{t-1}, x_t] + b_o); h_t = o_t * tanh(C_t). The additive cell update dC_t/dC_{t-1} contains f_t without multiplicative vanishing terms.',
                    keyDiagramOrEquation: 'C_t = f_t \\odot C_{t-1} + i_t \\odot \\tilde{C}_t',
                  },
                  {
                    questionNumber: 'Q4',
                    modelSolution: 'In standard RNNs, d h_T / d h_1 = prod_{t=2}^T (d h_t / d h_{t-1}) = prod W_hh^T diag(1 - h_t^2). If the largest eigenvalue of W_hh is lambda < 1, lambda^T exponentially approaches 0 as T > 50, destroying long-range temporal gradient propagation.',
                    keyDiagramOrEquation: '\\lim_{T \\to \\infty} \\prod_{t=1}^T \\frac{\\partial h_t}{\\partial h_{t-1}} = 0',
                  },
                  {
                    questionNumber: 'Q5',
                    modelSolution: 'Standard attention writes intermediate N x N matrices (16M entries for N=4096) to High Bandwidth Memory (HBM) twice (softmax and value multiplication). FlashAttention tiles Q, K, V into fast on-chip GPU SRAM blocks, computes softmax incrementally using online normalization, and eliminates O(N^2) memory IO traffic.',
                    keyDiagramOrEquation: 'IO: \\mathcal{O}(N^2) \\to \\mathcal{O}(N) \\text{ via SRAM Online Softmax Tiling}',
                  },
                ]).map((ans, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-2.5"
                  >
                    <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-1.5">
                      <span className="font-bold text-xs text-[#10B981]">{ans.questionNumber} Model Solution</span>
                      <span className="text-[10px] font-mono text-[var(--color-text-secondary)]">Verified Solution Key</span>
                    </div>

                    <p className="text-xs text-[var(--color-text-primary)] leading-relaxed font-sans">
                      {ans.modelSolution}
                    </p>

                    {ans.keyDiagramOrEquation && (
                      <div className="p-2.5 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border)] font-mono text-xs text-[#3B82F6] flex items-center justify-between">
                        <span>{ans.keyDiagramOrEquation}</span>
                        <span className="text-[10px] text-[var(--color-text-muted)]">Core Equation</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
