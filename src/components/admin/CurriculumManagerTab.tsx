import React, { useState } from 'react';
import {
  BookOpen,
  Plus,
  Trash2,
  ChevronDown,
  ChevronRight,
  Layers,
  GraduationCap,
  Sparkles,
  CheckCircle2,
  X,
  Save,
  Tag,
  UserCheck,
  Award,
} from 'lucide-react';
import { AdminService } from '../../services/adminService';
import { useToast } from '../../context/ToastContext';
import type { Course, SyllabusUnit, User } from '../../types';

interface CurriculumManagerTabProps {
  courses: (Course & { facultyEmail?: string })[];
  facultyList: User[];
  isLoading: boolean;
  onRefresh: () => void;
}

export function CurriculumManagerTab({
  courses,
  facultyList,
  isLoading,
  onRefresh,
}: CurriculumManagerTabProps) {
  const { showToast } = useToast();

  const [selectedSemester, setSelectedSemester] = useState<number>(5);
  const [selectedDepartment, setSelectedDepartment] = useState<string>('ALL');
  const [expandedCourseId, setExpandedCourseId] = useState<string | null>('course-cs501');

  // Modals state
  const [isAddCourseModalOpen, setIsAddCourseModalOpen] = useState(false);
  const [isAddUnitModalOpen, setIsAddUnitModalOpen] = useState(false);
  const [targetCourseForUnit, setTargetCourseForUnit] = useState<Course | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // New Course Form
  const [newCourseForm, setNewCourseForm] = useState({
    code: '',
    title: '',
    department: 'Computer Science & Engineering (AI)',
    semester: 5,
    credits: 4,
    facultyId: '',
  });

  // New Unit Form
  const [newUnitForm, setNewUnitForm] = useState({
    unitNumber: 1,
    title: '',
    topicsInput: '',
  });

  // Filtered courses
  const filteredCourses = courses.filter((c) => {
    const matchesSem = selectedSemester === 0 || c.semester === selectedSemester;
    const matchesDept = selectedDepartment === 'ALL' || c.department.includes(selectedDepartment);
    return matchesSem && matchesDept;
  });

  // Handle Add Course
  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseForm.code.trim() || !newCourseForm.title.trim()) {
      showToast('Please provide course code and title', 'error');
      return;
    }

    const facId = newCourseForm.facultyId || facultyList[0]?.id || 'user-fac-01';

    setIsSubmitting(true);
    try {
      await AdminService.createCourse({
        code: newCourseForm.code.trim().toUpperCase(),
        title: newCourseForm.title.trim(),
        department: newCourseForm.department,
        semester: Number(newCourseForm.semester),
        credits: Number(newCourseForm.credits),
        facultyId: facId,
      });

      showToast(`Course ${newCourseForm.code} added to curriculum`, 'success');
      setIsAddCourseModalOpen(false);
      setNewCourseForm({
        code: '',
        title: '',
        department: 'Computer Science & Engineering (AI)',
        semester: 5,
        credits: 4,
        facultyId: '',
      });
      onRefresh();
    } catch (err: any) {
      showToast(err.message || 'Failed to create course', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Open Add Unit Modal
  const handleOpenAddUnit = (course: Course) => {
    setTargetCourseForUnit(course);
    const nextUnitNum = (course.syllabusUnits?.length || 0) + 1;
    setNewUnitForm({
      unitNumber: nextUnitNum,
      title: '',
      topicsInput: '',
    });
    setIsAddUnitModalOpen(true);
  };

  // Handle Add Unit
  const handleAddUnit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetCourseForUnit || !newUnitForm.title.trim()) {
      showToast('Please provide unit title', 'error');
      return;
    }

    const topics = newUnitForm.topicsInput
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    setIsSubmitting(true);
    try {
      await AdminService.addSyllabusUnit(targetCourseForUnit.id, {
        unitNumber: Number(newUnitForm.unitNumber),
        title: newUnitForm.title.trim(),
        topics: topics.length > 0 ? topics : ['Core Foundations & Concepts'],
      });

      showToast(`Unit ${newUnitForm.unitNumber} added to ${targetCourseForUnit.code}`, 'success');
      setIsAddUnitModalOpen(false);
      onRefresh();
    } catch (err: any) {
      showToast(err.message || 'Failed to add syllabus unit', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Delete Course
  const handleDeleteCourse = async (course: Course) => {
    if (!confirm(`Are you sure you want to delete course ${course.code} - ${course.title}?`)) {
      return;
    }

    try {
      await AdminService.deleteCourse(course.id);
      showToast(`Course ${course.code} deleted`, 'success');
      onRefresh();
    } catch (err: any) {
      showToast(err.message || 'Failed to delete course', 'error');
    }
  };

  return (
    <div data-testid="curriculum-manager-module" className="space-y-6">
      {/* Controls Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm">
        {/* Semester Selection Pills */}
        <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 sm:pb-0 text-xs font-mono">
          <span className="text-[var(--color-text-secondary)] font-semibold mr-1">Semester:</span>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
            <button
              key={sem}
              data-testid={`sem-filter-${sem}`}
              onClick={() => setSelectedSemester(sem)}
              className={`px-3 py-1.5 rounded-xl transition-all font-semibold ${
                selectedSemester === sem
                  ? 'bg-[#3B82F6] text-black shadow-sm'
                  : 'bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] border border-[var(--color-border)]'
              }`}
            >
              Sem {sem}
            </button>
          ))}
          <button
            onClick={() => setSelectedSemester(0)}
            className={`px-3 py-1.5 rounded-xl transition-all font-semibold ${
              selectedSemester === 0
                ? 'bg-[#3B82F6] text-black shadow-sm'
                : 'bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] border border-[var(--color-border)]'
            }`}
          >
            All Semesters
          </button>
        </div>

        {/* Add Course Button */}
        <button
          data-testid="add-course-modal-btn"
          onClick={() => setIsAddCourseModalOpen(true)}
          className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-[#10B981] text-black font-semibold text-xs font-mono hover:bg-[#10B981]/90 transition-all shadow-sm"
        >
          <Plus className="h-4 w-4" />
          <span>New Course</span>
        </button>
      </div>

      {/* Courses List */}
      <div className="space-y-4">
        {filteredCourses.length === 0 ? (
          <div className="p-12 text-center rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] text-[var(--color-text-secondary)] font-mono text-xs">
            <BookOpen className="h-8 w-8 mx-auto mb-2 text-[var(--color-text-muted)]" />
            <span>No courses registered for Semester {selectedSemester || 'All'}</span>
          </div>
        ) : (
          filteredCourses.map((course) => {
            const isExpanded = expandedCourseId === course.id;
            const units = course.syllabusUnits || [];

            return (
              <div
                key={course.id}
                data-testid={`course-card-${course.code.toLowerCase()}`}
                className="rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] overflow-hidden shadow-sm transition-all"
              >
                {/* Course Header Bar */}
                <div
                  onClick={() => setExpandedCourseId(isExpanded ? null : course.id)}
                  className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 cursor-pointer hover:bg-[var(--color-surface-secondary)]/40 transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <button
                      className="p-1 rounded-lg text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
                      onClick={(e) => {
                        e.stopPropagation();
                        setExpandedCourseId(isExpanded ? null : course.id);
                      }}
                    >
                      {isExpanded ? (
                        <ChevronDown className="h-4 w-4" />
                      ) : (
                        <ChevronRight className="h-4 w-4" />
                      )}
                    </button>

                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-mono text-xs font-bold text-[#3B82F6] px-2 py-0.5 rounded-md bg-[#3B82F6]/10 border border-[#3B82F6]/20">
                          {course.code}
                        </span>
                        <h4 className="font-bold text-sm text-[var(--color-text-primary)] font-mono">
                          {course.title}
                        </h4>
                      </div>
                      <p className="text-[11px] font-mono text-[var(--color-text-secondary)] mt-0.5">
                        {course.department} • Semester {course.semester} • {course.credits} Credits
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 font-mono text-xs">
                    {/* Faculty Tag */}
                    <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] text-[11px]">
                      <UserCheck className="h-3.5 w-3.5 text-[#10B981]" />
                      <span>{course.facultyName || 'Dr. Radhika Nair'}</span>
                    </div>

                    {/* Unit Counter */}
                    <span className="px-2.5 py-1 rounded-xl bg-[#10B981]/15 border border-[#10B981]/30 text-[#10B981] text-[11px] font-bold">
                      {units.length} Units
                    </span>

                    {/* Delete Course */}
                    <button
                      data-testid={`delete-course-btn-${course.code.toLowerCase()}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteCourse(course);
                      }}
                      className="p-1.5 rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border)] hover:border-[#EF4444]/40 text-[var(--color-text-secondary)] hover:text-[#EF4444] transition-colors"
                      title="Delete Course"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Expanded Syllabus Units Accordion */}
                {isExpanded && (
                  <div className="p-4 border-t border-[var(--color-border)] bg-[var(--color-surface-secondary)]/20 space-y-3 font-mono text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[var(--color-text-primary)] flex items-center gap-2">
                        <Layers className="h-4 w-4 text-[#10B981]" />
                        Syllabus Units &amp; Course AI Indexing
                      </span>
                      <button
                        data-testid={`add-unit-btn-${course.code.toLowerCase()}`}
                        onClick={() => handleOpenAddUnit(course)}
                        className="flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-[#10B981]/20 border border-[#10B981]/40 text-[#10B981] hover:bg-[#10B981]/30 text-[11px] font-bold transition-all"
                      >
                        <Plus className="h-3 w-3" />
                        <span>Add Syllabus Unit</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {units.map((unit) => (
                        <div
                          key={unit.unitNumber}
                          className="p-3 rounded-xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] space-y-2 flex flex-col justify-between"
                        >
                          <div>
                            <div className="flex items-center justify-between mb-1">
                              <span className="font-bold text-[#10B981] text-[11px]">
                                Unit {unit.unitNumber}
                              </span>
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#3B82F6]/10 border border-[#3B82F6]/20 text-[#3B82F6]">
                                {unit.approvedMaterialsCount || 0} Materials
                              </span>
                            </div>
                            <h5 className="font-bold text-[var(--color-text-primary)] text-xs line-clamp-1">
                              {unit.title}
                            </h5>
                          </div>

                          <div className="space-y-1 pt-2 border-t border-[var(--color-border)]/60">
                            <span className="text-[10px] text-[var(--color-text-muted)] uppercase block">
                              Syllabus Topics:
                            </span>
                            <div className="flex flex-wrap gap-1">
                              {(unit.topics || []).slice(0, 3).map((topic, i) => (
                                <span
                                  key={i}
                                  className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-secondary)] truncate max-w-[140px]"
                                >
                                  {topic}
                                </span>
                              ))}
                              {(unit.topics || []).length > 3 && (
                                <span className="text-[10px] text-[var(--color-text-muted)] self-center">
                                  +{(unit.topics || []).length - 3} more
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* MODAL: ADD COURSE */}
      {isAddCourseModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 bg-[var(--color-surface-primary)] animate-fade-in">
          <div className="bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
              <div className="flex items-center space-x-2 text-[#10B981]">
                <Plus className="h-5 w-5" />
                <h3 className="text-sm font-bold text-[var(--color-text-primary)] font-mono">
                  Register Curriculum Course
                </h3>
              </div>
              <button
                onClick={() => setIsAddCourseModalOpen(false)}
                className="p-1 rounded-lg hover:bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCourse} className="space-y-4 font-mono text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[var(--color-text-secondary)]">Course Code *</label>
                  <input
                    type="text"
                    required
                    data-testid="new-course-code-input"
                    value={newCourseForm.code}
                    onChange={(e) =>
                      setNewCourseForm({ ...newCourseForm, code: e.target.value.toUpperCase() })
                    }
                    placeholder="e.g. CS506"
                    className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:border-[#10B981] outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[var(--color-text-secondary)]">Credits (1–5)</label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    value={newCourseForm.credits}
                    onChange={(e) =>
                      setNewCourseForm({ ...newCourseForm, credits: parseInt(e.target.value, 10) })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:border-[#10B981] outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[var(--color-text-secondary)]">Course Title *</label>
                <input
                  type="text"
                  required
                  data-testid="new-course-title-input"
                  value={newCourseForm.title}
                  onChange={(e) => setNewCourseForm({ ...newCourseForm, title: e.target.value })}
                  placeholder="e.g. Cloud Native Microservices Architecture"
                  className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:border-[#10B981] outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[var(--color-text-secondary)]">Semester (1–8)</label>
                  <select
                    value={newCourseForm.semester}
                    onChange={(e) =>
                      setNewCourseForm({ ...newCourseForm, semester: parseInt(e.target.value, 10) })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:border-[#10B981] outline-none"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                      <option key={s} value={s}>
                        Semester {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[var(--color-text-secondary)]">Assigned Faculty Member</label>
                  <select
                    data-testid="new-course-faculty-select"
                    value={newCourseForm.facultyId}
                    onChange={(e) =>
                      setNewCourseForm({ ...newCourseForm, facultyId: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:border-[#10B981] outline-none"
                  >
                    {facultyList.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.fullName} ({f.enrollmentId})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[var(--color-text-secondary)]">Department</label>
                <input
                  type="text"
                  value={newCourseForm.department}
                  onChange={(e) =>
                    setNewCourseForm({ ...newCourseForm, department: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:border-[#10B981] outline-none"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-[var(--color-border)]">
                <button
                  type="button"
                  onClick={() => setIsAddCourseModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  data-testid="submit-new-course-btn"
                  className="px-5 py-2 rounded-xl bg-[#10B981] text-black font-bold hover:bg-[#10B981]/90 transition-all flex items-center space-x-1.5"
                >
                  <Save className="h-4 w-4" />
                  <span>{isSubmitting ? 'Registering...' : 'Register Course'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD SYLLABUS UNIT */}
      {isAddUnitModalOpen && targetCourseForUnit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 bg-[var(--color-surface-primary)] animate-fade-in">
          <div className="bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
              <div className="flex items-center space-x-2 text-[#3B82F6]">
                <Plus className="h-5 w-5" />
                <h3 className="text-sm font-bold text-[var(--color-text-primary)] font-mono">
                  Add Syllabus Unit: {targetCourseForUnit.code}
                </h3>
              </div>
              <button
                onClick={() => setIsAddUnitModalOpen(false)}
                className="p-1 rounded-lg hover:bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddUnit} className="space-y-4 font-mono text-xs">
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-[var(--color-text-secondary)]">Unit Number</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={newUnitForm.unitNumber}
                    onChange={(e) =>
                      setNewUnitForm({ ...newUnitForm, unitNumber: parseInt(e.target.value, 10) })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:border-[#3B82F6] outline-none"
                  />
                </div>
                <div className="col-span-2 space-y-1">
                  <label className="text-[var(--color-text-secondary)]">Unit Title *</label>
                  <input
                    type="text"
                    required
                    data-testid="new-unit-title-input"
                    value={newUnitForm.title}
                    onChange={(e) => setNewUnitForm({ ...newUnitForm, title: e.target.value })}
                    placeholder="e.g. Unit 6: Reinforcement Learning & Policy Gradients"
                    className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:border-[#3B82F6] outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[var(--color-text-secondary)]">
                  Topics (Comma-separated)
                </label>
                <textarea
                  rows={3}
                  value={newUnitForm.topicsInput}
                  onChange={(e) => setNewUnitForm({ ...newUnitForm, topicsInput: e.target.value })}
                  placeholder="Markov Decision Processes, Bellman Equation, Q-Learning, Deep Q-Networks"
                  className="w-full p-3 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:border-[#3B82F6] outline-none"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-[var(--color-border)]">
                <button
                  type="button"
                  onClick={() => setIsAddUnitModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  data-testid="submit-new-unit-btn"
                  className="px-5 py-2 rounded-xl bg-[#3B82F6] text-black font-bold hover:bg-[#3B82F6]/90 transition-all flex items-center space-x-1.5"
                >
                  <Save className="h-4 w-4" />
                  <span>{isSubmitting ? 'Adding...' : 'Add Unit'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
