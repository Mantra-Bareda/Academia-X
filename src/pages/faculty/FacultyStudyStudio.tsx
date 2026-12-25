import React, { useState, useEffect } from 'react';
import {
  BookMarked,
  Sparkles,
  Save,
  CheckCircle2,
  Eye,
  Users,
  AlertCircle,
  Clock,
  Layers,
  Send,
  Loader2,
  FileText,
  RotateCcw,
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { FacultyService } from '../../services/facultyService';
import { MarkdownMathRenderer } from '../../components/common/MarkdownMathRenderer';
import type { Course } from '../../types';

export function FacultyStudyStudio() {
  const { showToast } = useToast();
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [selectedUnit, setSelectedUnit] = useState<number>(1);
  const [unitDetails, setUnitDetails] = useState<any>(null);

  // Notes state
  const [facultyNotes, setFacultyNotes] = useState<any[]>([]);
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [isPublished, setIsPublished] = useState(false);
  const [topicFocus, setTopicFocus] = useState('');
  const [viewMode, setViewMode] = useState<'edit' | 'preview'>('edit');

  const [isLoading, setIsLoading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Readership modal / drawer
  const [readershipData, setReadershipData] = useState<any>(null);
  const [showReadership, setShowReadership] = useState(false);

  useEffect(() => {
    loadCourses();
  }, []);

  useEffect(() => {
    if (selectedCourseId) {
      loadUnitNotes(selectedCourseId, selectedUnit);
    }
  }, [selectedCourseId, selectedUnit]);

  const loadCourses = async () => {
    try {
      const data = await FacultyService.getCourses();
      setCourses(data);
      if (data.length > 0) {
        setSelectedCourseId(data[0].id);
      }
    } catch {
      showToast('Failed to load courses', 'error');
    }
  };

  const loadUnitNotes = async (courseId: string, unitNum: number) => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('academia_x_token');
      const res = await fetch(`/api/study/notes/unit?courseId=${courseId}&unitNumber=${unitNum}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setUnitDetails(data.unit);
        setFacultyNotes(data.facultyNotes || []);
        if (data.facultyNotes && data.facultyNotes.length > 0) {
          const first = data.facultyNotes[0];
          setActiveNoteId(first.id);
          setNoteTitle(first.title);
          setNoteContent(first.content);
          setIsPublished(first.isPublished);
        } else {
          setActiveNoteId(null);
          setNoteTitle(`Unit ${unitNum}: Study Notes`);
          setNoteContent('');
          setIsPublished(false);
        }
      }
    } catch {
      showToast('Failed to load unit notes', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateNotes = async (asDraft = false) => {
    setIsGenerating(true);
    try {
      const token = localStorage.getItem('academia_x_token');
      const res = await fetch('/api/study/notes/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          courseId: selectedCourseId,
          unitNumber: selectedUnit,
          topic: topicFocus.trim() || undefined,
          isDraft: asDraft,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success && data.note) {
        showToast(data.message || 'Notes generated successfully!', 'success');
        loadUnitNotes(selectedCourseId, selectedUnit);
      } else {
        showToast(data.message || 'Note generation failed', 'error');
      }
    } catch (err: any) {
      showToast(err.message || 'Error generating notes', 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveNote = async (publishedState?: boolean) => {
    if (!activeNoteId) return;
    setIsSaving(true);
    try {
      const token = localStorage.getItem('academia_x_token');
      const targetPublished = publishedState !== undefined ? publishedState : isPublished;

      const res = await fetch(`/api/study/notes/${activeNoteId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          title: noteTitle,
          content: noteContent,
          isPublished: targetPublished,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setIsPublished(targetPublished);
        showToast(targetPublished ? 'Note published to students!' : 'Draft saved successfully', 'success');
        loadUnitNotes(selectedCourseId, selectedUnit);
      } else {
        showToast(data.message || 'Failed to update note', 'error');
      }
    } catch (err: any) {
      showToast(err.message || 'Error saving note', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleLoadReadership = async () => {
    setShowReadership(true);
    try {
      const token = localStorage.getItem('academia_x_token');
      const res = await fetch(`/api/study/analytics/readership/${selectedCourseId}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setReadershipData(data);
      }
    } catch {
      showToast('Failed to load readership analytics', 'error');
    }
  };

  const selectedCourse = courses.find((c) => c.id === selectedCourseId);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 font-sans">
      {/* Top Banner Header */}
      <div className="p-6 rounded-xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2 text-xs font-medium text-[#10B981]">
              <BookMarked className="h-4 w-4" />
              <span>Unit Curriculum Studio</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-[var(--color-text-primary)]">
              AI Notes &amp; Question Bank Studio
            </h1>
            <p className="text-xs text-[var(--color-text-secondary)]">
              Generate syllabus-grounded unit study notes, edit drafts, publish official course guides to students, and inspect cohort readership.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleLoadReadership}
              className="h-9 px-3.5 rounded-md bg-[var(--color-surface-secondary)] hover:bg-[var(--color-surface-hover)] border border-[var(--color-border)] text-xs font-medium text-[var(--color-text-primary)] transition-colors flex items-center space-x-2"
            >
              <Eye className="w-4 h-4 text-[#3B82F6]" />
              <span>Cohort Readership Analytics</span>
            </button>
          </div>
        </div>

        {/* Course & Unit Selectors */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--color-border)]">
          <div className="flex items-center gap-2 overflow-x-auto">
            {courses.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelectedCourseId(c.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  selectedCourseId === c.id
                    ? 'bg-[var(--color-surface-secondary)] text-[var(--color-text-primary)] border border-[var(--color-border)] shadow-sm font-bold'
                    : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-hover)]'
                }`}
              >
                <span className="font-mono text-[#10B981] mr-1">{c.code}</span>
                <span className="truncate max-w-[120px]">{c.title}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center space-x-1.5 bg-[var(--color-surface-secondary)]/60 p-1 rounded-lg border border-[var(--color-border)] text-xs">
            <span className="text-[var(--color-text-muted)] text-[11px] px-2">Unit:</span>
            {[1, 2, 3, 4, 5].map((u) => (
              <button
                key={u}
                onClick={() => setSelectedUnit(u)}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-all ${
                  selectedUnit === u
                    ? 'bg-[#3B82F6] text-white shadow-sm'
                    : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                }`}
              >
                Unit {u}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Studio Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Syllabus Context & Generation Controls */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-4 rounded-xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-[var(--color-text-primary)] uppercase tracking-wider">
                Unit {selectedUnit} Syllabus Anchor
              </h3>
              <span className="text-[10px] font-mono text-[#3B82F6] bg-[#3B82F6]/10 px-2 py-0.5 rounded">
                {selectedCourse?.code}
              </span>
            </div>

            <p className="text-xs font-semibold text-[var(--color-text-primary)]">
              {unitDetails?.title || `Unit ${selectedUnit} Core Foundations`}
            </p>

            <div className="space-y-1.5 text-xs text-[var(--color-text-secondary)]">
              <span className="text-[11px] text-[var(--color-text-muted)] block">Topics Covered:</span>
              <div className="flex flex-wrap gap-1">
                {(unitDetails?.topics || ['Foundations', 'Core Concepts', 'Algorithmic Bounds']).map((t: string, i: number) => (
                  <span
                    key={i}
                    className="text-[10px] px-2 py-0.5 rounded bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] font-mono"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-[var(--color-border)]">
              <label className="text-xs font-medium text-[var(--color-text-secondary)] block">
                Custom Topic Focus (Optional)
              </label>
              <input
                type="text"
                value={topicFocus}
                onChange={(e) => setTopicFocus(e.target.value)}
                placeholder="e.g. Asymptotic bounds and recurrence proofs..."
                className="w-full px-3 py-2 rounded-md bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-[#3B82F6]"
              />

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  onClick={() => handleGenerateNotes(true)}
                  disabled={isGenerating}
                  className="py-2 px-3 rounded-md bg-[var(--color-surface-secondary)] hover:bg-[var(--color-surface-hover)] border border-[var(--color-border)] text-xs font-medium text-[var(--color-text-primary)] transition-colors flex items-center justify-center space-x-1.5 disabled:opacity-50"
                >
                  {isGenerating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" />}
                  <span>Save as Draft</span>
                </button>

                <button
                  onClick={() => handleGenerateNotes(false)}
                  disabled={isGenerating}
                  className="py-2 px-3 rounded-md bg-[#10B981] hover:bg-[#059669] text-white text-xs font-medium transition-colors flex items-center justify-center space-x-1.5 disabled:opacity-50 shadow-sm"
                >
                  {isGenerating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                  <span>Publish to Students</span>
                </button>
              </div>

              <span className="text-[10px] text-[var(--color-text-muted)] block text-center">
                Rate Limit: Max 3 AI generations per day for this unit
              </span>
            </div>
          </div>

          {/* Notes History in this Unit */}
          {facultyNotes.length > 0 && (
            <div className="p-4 rounded-xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] space-y-2.5 shadow-sm">
              <h4 className="text-xs font-bold text-[var(--color-text-primary)]">
                Saved Notes in Unit {selectedUnit} ({facultyNotes.length})
              </h4>
              <div className="space-y-1.5">
                {facultyNotes.map((n) => (
                  <button
                    key={n.id}
                    onClick={() => {
                      setActiveNoteId(n.id);
                      setNoteTitle(n.title);
                      setNoteContent(n.content);
                      setIsPublished(n.isPublished);
                    }}
                    className={`w-full p-2.5 rounded-lg border text-left transition-all text-xs flex items-center justify-between ${
                      activeNoteId === n.id
                        ? 'bg-[var(--color-surface-secondary)] border-[#3B82F6]'
                        : 'bg-[var(--color-surface-secondary)]/30 border-[var(--color-border)] hover:bg-[var(--color-surface-secondary)]'
                    }`}
                  >
                    <div className="truncate pr-2">
                      <p className="font-semibold text-[var(--color-text-primary)] truncate">{n.title}</p>
                      <span className="text-[10px] text-[var(--color-text-muted)] font-mono">{n.updatedAt?.split(' ')[0]}</span>
                    </div>
                    {n.isPublished ? (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30">
                        Published
                      </span>
                    ) : (
                      <span className="px-1.5 py-0.5 rounded text-[10px] bg-[var(--color-border)] text-[var(--color-text-secondary)]">
                        Draft
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Markdown Editor / Live Viewer */}
        <div className="lg:col-span-8 space-y-4">
          <div className="p-6 rounded-xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--color-border)] pb-3">
              <div className="flex-1">
                <input
                  type="text"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="Note Title..."
                  className="w-full text-base font-bold text-[var(--color-text-primary)] bg-transparent border-none focus:outline-none"
                />
                <span className="text-xs text-[var(--color-text-secondary)]">
                  {isPublished ? (
                    <span className="text-[#10B981] font-semibold">● Currently Published (Visible to enrolled students)</span>
                  ) : (
                    <span className="text-[#F59E0B]">○ Private Draft (Hidden from students)</span>
                  )}
                </span>
              </div>

              <div className="flex items-center space-x-2">
                <div className="flex items-center p-0.5 rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs font-mono mr-2">
                  <button
                    type="button"
                    onClick={() => setViewMode('edit')}
                    className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors ${
                      viewMode === 'edit'
                        ? 'bg-[var(--color-surface-primary)] text-[var(--color-text-primary)] shadow-sm font-bold'
                        : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                    }`}
                  >
                    Markdown Editor
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('preview')}
                    className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors ${
                      viewMode === 'preview'
                        ? 'bg-[#3B82F6] text-white shadow-sm font-bold'
                        : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                    }`}
                  >
                    Math &amp; KaTeX Preview
                  </button>
                </div>

                {activeNoteId && (
                  <>
                    <button
                      onClick={() => handleSaveNote(false)}
                      disabled={isSaving}
                      className="px-3 py-1.5 rounded-md bg-[var(--color-surface-secondary)] hover:bg-[var(--color-surface-hover)] border border-[var(--color-border)] text-xs font-medium text-[var(--color-text-primary)] transition-colors flex items-center space-x-1.5 disabled:opacity-50"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Save Draft</span>
                    </button>

                    <button
                      onClick={() => handleSaveNote(true)}
                      disabled={isSaving}
                      className="px-4 py-1.5 rounded-md bg-[#10B981] hover:bg-[#059669] text-white text-xs font-medium transition-colors flex items-center space-x-1.5 disabled:opacity-50 shadow-sm"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Publish Note</span>
                    </button>
                  </>
                )}
              </div>
            </div>

            {viewMode === 'edit' ? (
              <textarea
                rows={18}
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                placeholder="Study notes will appear here. You can also type or edit markdown directly..."
                className="w-full p-4 rounded-lg bg-[var(--color-surface-secondary)]/40 border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] focus:outline-none focus:border-[#3B82F6] leading-relaxed resize-y"
              />
            ) : (
              <div className="p-6 rounded-lg bg-[var(--color-surface-secondary)]/30 border border-[var(--color-border)] min-h-[350px]">
                <MarkdownMathRenderer content={noteContent || '*No content to preview*'} />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* READERSHIP ANALYTICS MODAL */}
      {showReadership && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 animate-fade-in">
          <div className="bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-xl max-w-3xl w-full p-6 space-y-5 max-h-[85vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
              <div>
                <h3 className="text-base font-bold text-[var(--color-text-primary)]">
                  Notes Readership &amp; Engagement Radar
                </h3>
                <p className="text-xs text-[var(--color-text-secondary)]">
                  {readershipData?.course?.code} - {readershipData?.course?.title} ({readershipData?.totalEnrolled} Enrolled)
                </p>
              </div>
              <button
                onClick={() => setShowReadership(false)}
                className="p-1 rounded text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
              >
                ✕
              </button>
            </div>

            {readershipData?.notes?.length === 0 ? (
              <div className="p-8 text-center text-xs text-[var(--color-text-secondary)]">
                No published notes found for this course. Publish a unit note to track student readership.
              </div>
            ) : (
              <div className="space-y-4">
                {readershipData?.notes?.map((n: any) => (
                  <div key={n.noteId} className="p-4 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[var(--color-text-primary)]">
                        Unit {n.unitNumber}: {n.title}
                      </span>
                      <span className="text-xs font-mono font-bold text-[#10B981]">
                        {n.viewCount} / {n.enrolledCount} ({n.readershipPct}%) Read
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="space-y-1">
                        <span className="text-[11px] font-semibold text-[#10B981]">
                          Read by ({n.viewedStudents?.length || 0}):
                        </span>
                        <div className="max-h-32 overflow-y-auto space-y-1 p-2 rounded bg-[var(--color-surface-primary)] border border-[var(--color-border)]">
                          {n.viewedStudents?.length === 0 ? (
                            <span className="text-[10px] text-[var(--color-text-muted)]">No student has viewed yet</span>
                          ) : (
                            n.viewedStudents?.map((v: any) => (
                              <div key={v.studentId} className="flex justify-between text-[11px]">
                                <span className="font-medium text-[var(--color-text-primary)]">{v.fullName}</span>
                                <span className="text-[var(--color-text-muted)] font-mono">{v.viewed_at?.split('T')[0] || 'Today'}</span>
                              </div>
                            ))
                          )}
                        </div>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[11px] font-semibold text-[#F59E0B]">
                          Not yet viewed ({n.unviewedStudents?.length || 0}):
                        </span>
                        <div className="max-h-32 overflow-y-auto space-y-1 p-2 rounded bg-[var(--color-surface-primary)] border border-[var(--color-border)]">
                          {n.unviewedStudents?.length === 0 ? (
                            <span className="text-[10px] text-[#10B981]">All enrolled students have read this note!</span>
                          ) : (
                            n.unviewedStudents?.map((u: any) => (
                              <div key={u.id} className="flex justify-between text-[11px]">
                                <span className="text-[var(--color-text-secondary)]">{u.fullName}</span>
                                <span className="text-[var(--color-text-muted)] font-mono">{u.enrollmentId}</span>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
