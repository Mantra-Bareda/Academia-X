import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  ShieldCheck,
  CheckCircle2,
  FileText,
  User,
  Sparkles,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Layers,
  Award,
  Search,
  BookMarked,
  Download,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { StudentService } from '../../services/studentService';
import { useToast } from '../../context/ToastContext';
import type { Course, SyllabusUnit, StudyMaterial } from '../../types';

interface StudentCoursesProps {
  onNavigateSection?: (section: string) => void;
}

export function StudentCourses({ onNavigateSection }: StudentCoursesProps) {
  const { showToast } = useToast();
  const [courses, setCourses] = useState<Course[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCourseId, setSelectedCourseId] = useState<string>('course-cs501');
  const [expandedUnits, setExpandedUnits] = useState<Record<string, boolean>>({
    'unit-1': true,
    'unit-2': true,
  });

  // Material inspection modal
  const [activeMaterial, setActiveMaterial] = useState<StudyMaterial | null>(null);
  const [isSnippetModalOpen, setIsSnippetModalOpen] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function loadCourses() {
      try {
        const res = await StudentService.getCourses();
        if (mounted && res.courses) {
          setCourses(res.courses);
          if (res.courses.length > 0) {
            setSelectedCourseId(res.courses[0].id);
          }
        }
      } catch (err) {
        console.error('Failed to load student courses:', err);
      }
    }
    loadCourses();
    return () => {
      mounted = false;
    };
  }, []);

  const filteredCourses = courses.filter(
    (c) =>
      c.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.facultyName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectedCourse = courses.find((c) => c.id === selectedCourseId) || courses[0];

  const toggleUnit = (unitKey: string) => {
    setExpandedUnits((prev) => ({
      ...prev,
      [unitKey]: !prev[unitKey],
    }));
  };

  const handleInspectMaterial = (material: StudyMaterial) => {
    setActiveMaterial(material);
    setIsSnippetModalOpen(true);
    showToast(`Inspecting Course AI grounding for ${material.title}`, 'info');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Banner */}
      <div className="p-6 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div>
          <div className="inline-flex items-center space-x-2 px-2.5 py-1 rounded-full bg-[#3B82F6]/15 border border-[#3B82F6]/30 text-xs font-mono text-[#3B82F6] mb-2">
            <BookMarked className="h-3.5 w-3.5" />
            <span>AICTE Syllabus &amp; Course AI Index</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-[var(--color-text-primary)]">
            Enrolled Academic Courses &amp; Grounding Hub
          </h1>
          <p className="text-xs text-[var(--color-text-secondary)] font-mono mt-1">
            B.Tech Computer Science &amp; Engineering (AI) • Semester V • 5 Core Subjects
          </p>
        </div>

        <div className="relative w-full md:w-64">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-[var(--color-text-secondary)]" />
          <input
            type="text"
            placeholder="Search course or code..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] placeholder-[var(--color-text-secondary)] focus:outline-none focus:border-[#3B82F6]"
          />
        </div>
      </div>

      {/* Two-Column Grid: Course Cards (Left) & Syllabus / AI Grounding Inspector (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Course Cards (5 cols) */}
        <div className="lg:col-span-5 space-y-3">
          <div className="text-xs font-mono text-[var(--color-text-secondary)] uppercase tracking-wider px-1">
            Semester V Roster ({filteredCourses.length} Courses)
          </div>

          {filteredCourses.map((course) => {
            const isSelected = selectedCourse?.id === course.id;

            return (
              <div
                key={course.id}
                onClick={() => setSelectedCourseId(course.id)}
                className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                  isSelected
                    ? 'bg-[var(--color-surface-primary)] border-[#3B82F6] shadow-md'
                    : 'bg-[var(--color-surface-primary)] border-[var(--color-border)] hover:border-[var(--color-border-hover)]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#3B82F6]/15 text-[#3B82F6] border border-[#3B82F6]/30">
                    {course.code}
                  </span>
                  <span className="text-[10px] font-mono text-[var(--color-text-secondary)]">
                    {course.credits} Credits • Sem {course.semester}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-[var(--color-text-primary)] mt-2">
                  {course.title}
                </h3>

                <div className="flex items-center justify-between text-xs font-mono text-[var(--color-text-secondary)] mt-3 pt-2 border-t border-[var(--color-border)]">
                  <div className="flex items-center space-x-1.5 truncate">
                    <User className="h-3.5 w-3.5 text-[#10B981]" />
                    <span className="truncate">{course.facultyName}</span>
                  </div>

                  <span className="inline-flex items-center space-x-1 text-[#10B981] text-[10px] font-semibold shrink-0">
                    <ShieldCheck className="h-3 w-3" />
                    <span>AI Indexed</span>
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Column: Syllabus Units & Approved for AI Materials (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {selectedCourse ? (
            <div className="p-6 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-6">
              {/* Course Detail Banner */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[var(--color-border)] gap-3">
                <div>
                  <div className="flex items-center space-x-2">
                    <h2 className="text-base font-bold text-[var(--color-text-primary)] font-mono">
                      {selectedCourse.code}: {selectedCourse.title}
                    </h2>
                  </div>
                  <p className="text-xs text-[var(--color-text-secondary)] font-mono mt-1">
                    Faculty in Charge: <strong className="text-[var(--color-text-primary)]">{selectedCourse.facultyName}</strong> • {selectedCourse.credits} Credits
                  </p>
                </div>

                <div className="flex items-center space-x-2 shrink-0">
                  <a
                    href={`/uploads/materials/syllabus_${selectedCourse.code.toLowerCase()}.pdf`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] hover:bg-[var(--color-surface-hover)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] transition-colors flex items-center space-x-1.5 shadow-sm"
                    title="Open official 5-unit curriculum PDF syllabus"
                  >
                    <Download className="h-3.5 w-3.5 text-[#3B82F6]" />
                    <span>Syllabus PDF</span>
                  </a>

                  <button
                    onClick={() => {
                      showToast(`Launching Course AI Tutor grounded in ${selectedCourse.code}`, 'info');
                      onNavigateSection?.('ai-studio');
                    }}
                    className="px-3.5 py-2 rounded-xl bg-[#3B82F6] hover:bg-[#3B82F6]/90 text-black font-mono text-xs font-bold transition-colors flex items-center space-x-1.5 shadow-sm"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Launch AI Tutor</span>
                  </button>
                </div>
              </div>

              {/* Verified AI Grounding Status Bar */}
              <div className="p-3.5 rounded-xl bg-[#10B981]/10 border border-[#10B981]/30 flex items-center justify-between font-mono text-xs">
                <div className="flex items-center space-x-2 text-[#10B981]">
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  <span className="font-semibold">
                    Faculty-Approved AI Grounding Active
                  </span>
                </div>
                <span className="text-[10px] text-[var(--color-text-secondary)]">
                  Syllabus Aligned
                </span>
              </div>

              {/* Syllabus Units Breakdown */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono uppercase tracking-wider text-[var(--color-text-secondary)] font-semibold">
                    Curriculum Units &amp; Topic Matrix (Units 1-5)
                  </span>
                  <span className="text-[10px] font-mono text-[var(--color-text-secondary)]">
                    AICTE Standard
                  </span>
                </div>

                {selectedCourse.syllabusUnits && selectedCourse.syllabusUnits.length > 0 ? (
                  selectedCourse.syllabusUnits.map((unit) => {
                    const unitKey = `unit-${unit.unitNumber}`;
                    const isExpanded = Boolean(expandedUnits[unitKey]);

                    return (
                      <div
                        key={unit.unitNumber}
                        className="rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] overflow-hidden"
                      >
                        <button
                          onClick={() => toggleUnit(unitKey)}
                          className="w-full p-3.5 text-left flex items-center justify-between hover:bg-[var(--color-surface-hover)] transition-colors"
                        >
                          <div className="flex items-center space-x-2.5 truncate">
                            <span className="font-mono text-xs font-bold text-[#3B82F6]">
                              U{unit.unitNumber}
                            </span>
                            <span className="text-xs font-semibold text-[var(--color-text-primary)] truncate">
                              {unit.title}
                            </span>
                          </div>

                          <div className="flex items-center space-x-2 shrink-0">
                            {/* Approved for AI Badge */}
                            <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-[#10B981]/15 text-[#10B981] text-[10px] font-mono font-semibold border border-[#10B981]/30">
                              <CheckCircle2 className="h-3 w-3" />
                              <span>Approved for AI</span>
                            </span>
                            {isExpanded ? (
                              <ChevronUp className="h-4 w-4 text-[var(--color-text-secondary)]" />
                            ) : (
                              <ChevronDown className="h-4 w-4 text-[var(--color-text-secondary)]" />
                            )}
                          </div>
                        </button>

                        {isExpanded && (
                          <div className="p-3.5 border-t border-[var(--color-border)] bg-[var(--color-canvas)]/40 space-y-3 font-mono text-xs animate-fade-in">
                            <div>
                              <span className="text-[10px] text-[var(--color-text-secondary)] uppercase tracking-wider block mb-1">
                                Prescribed Syllabus Topics:
                              </span>
                              <div className="flex flex-wrap gap-1.5">
                                {unit.topics.map((t, i) => (
                                  <span
                                    key={i}
                                    className="px-2 py-0.5 rounded-md bg-[var(--color-surface-primary)] border border-[var(--color-border)] text-[11px] text-[var(--color-text-primary)]"
                                  >
                                    {t}
                                  </span>
                                ))}
                              </div>
                            </div>

                            {/* Faculty Uploaded Notes & Provenance */}
                            <div className="pt-2 border-t border-[var(--color-border)]/60">
                              <span className="text-[10px] text-[var(--color-text-secondary)] uppercase tracking-wider block mb-1.5">
                                Verified Study Material Provenance:
                              </span>
                              {(() => {
                                const unitMaterials = (selectedCourse.materials || []).filter(
                                  (m) => m.unitNumber === unit.unitNumber
                                );
                                if (unitMaterials.length === 0) {
                                  return (
                                    <div className="p-2.5 rounded-lg bg-[var(--color-surface-primary)] border border-[var(--color-border)] text-[11px] text-[var(--color-text-secondary)]">
                                      Refer to official syllabus directive and course textbook.
                                    </div>
                                  );
                                }
                                return unitMaterials.map((mat) => (
                                  <div
                                    key={mat.id}
                                    className="p-2.5 rounded-lg bg-[var(--color-surface-primary)] border border-[var(--color-border)] flex items-center justify-between mb-1.5"
                                  >
                                    <div className="flex items-center space-x-2 truncate">
                                      <FileText className="h-4 w-4 text-[#3B82F6] shrink-0" />
                                      <a
                                        href={mat.fileUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="truncate font-medium text-[var(--color-text-primary)] hover:text-[#3B82F6] transition-colors"
                                        title="Open file in new tab"
                                      >
                                        {mat.title}
                                      </a>
                                    </div>
                                    <div className="flex items-center space-x-2 shrink-0">
                                      <a
                                        href={mat.fileUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="px-2 py-1 rounded bg-[var(--color-surface-secondary)] hover:bg-[var(--color-surface-hover)] border border-[var(--color-border)] text-[10px] text-[#10B981] transition-colors inline-flex items-center space-x-1"
                                      >
                                        <Download className="h-3 w-3" />
                                        <span>PDF</span>
                                      </a>
                                      <button
                                        onClick={() => handleInspectMaterial(mat)}
                                        className="px-2 py-1 rounded bg-[var(--color-surface-secondary)] hover:bg-[var(--color-surface-hover)] border border-[var(--color-border)] text-[10px] text-[#3B82F6] transition-colors shrink-0"
                                      >
                                        Inspect Snippet
                                      </button>
                                    </div>
                                  </div>
                                ));
                              })()}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <p className="text-xs text-[var(--color-text-secondary)] font-mono">
                    Loading syllabus units...
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="p-12 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] text-center text-xs font-mono text-[var(--color-text-secondary)]">
              Select a course to inspect its syllabus and Course AI grounding.
            </div>
          )}
        </div>
      </div>

      {/* Snippet / Provenance Inspector Modal */}
      {isSnippetModalOpen && activeMaterial && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 bg-[var(--color-surface-primary)] animate-fade-in">
          <div className="bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
              <div className="flex items-center space-x-2 text-[#3B82F6]">
                <BookMarked className="h-5 w-5" />
                <h2 className="text-sm font-bold text-[var(--color-text-primary)] font-mono">
                  Course AI Grounding Snippet
                </h2>
              </div>
              <button
                onClick={() => setIsSnippetModalOpen(false)}
                className="p-1 rounded-lg hover:bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-3 font-mono text-xs">
              <div className="flex justify-between">
                <span className="text-[var(--color-text-secondary)]">Material:</span>
                <span className="font-bold text-[var(--color-text-primary)]">{activeMaterial.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--color-text-secondary)]">Faculty Provenance:</span>
                <span className="text-[#10B981] font-semibold">Approved by {activeMaterial.uploadedBy}</span>
              </div>
              <div className="p-3 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border)] text-[var(--color-text-primary)] space-y-1">
                <span className="text-[#3B82F6] text-[10px] block font-semibold">Indexed Vector Snippet:</span>
                <p className="text-[11px] leading-relaxed font-sans">{activeMaterial.contentSnippet}</p>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setIsSnippetModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-[#10B981] text-black font-mono text-xs font-bold hover:bg-[#10B981]/90 transition-colors"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
