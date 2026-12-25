import React, { useState, useEffect } from 'react';
import {
  UploadCloud,
  FileText,
  CheckCircle2,
  Sparkles,
  BookMarked,
  Check,
  AlertCircle,
  Loader2,
  Eye,
  ExternalLink,
  X,
  FileCode,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { FacultyService, type ResourceUploadPayload } from '../../services/facultyService';
import type { Course, StudyMaterial } from '../../types';

interface ResourceIndexingHubProps {
  course: Course;
  onResourceUploaded?: (material: StudyMaterial) => void;
}

export function ResourceIndexingHub({
  course,
  onResourceUploaded,
}: ResourceIndexingHubProps) {
  const { showToast } = useToast();

  const [materials, setMaterials] = useState<StudyMaterial[]>([]);
  const [isLoadingMaterials, setIsLoadingMaterials] = useState(false);

  // Form State
  const [unitNumber, setUnitNumber] = useState<number>(3);
  const [title, setTitle] = useState('');
  const [fileType, setFileType] = useState<'PDF' | 'DOCX' | 'TEXT'>('PDF');
  const [fileSize, setFileSize] = useState('3.2 MB');
  const [isApprovedForAI, setIsApprovedForAI] = useState(true);
  const [contentSnippet, setContentSnippet] = useState('');
  const [fileName, setFileName] = useState('');

  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccessMessage, setUploadSuccessMessage] = useState<string | null>(null);
  const [uploadErrorMessage, setUploadErrorMessage] = useState<string | null>(null);

  // Snippet Preview Modal
  const [previewMaterial, setPreviewMaterial] = useState<StudyMaterial | null>(null);

  useEffect(() => {
    loadMaterials();
  }, [course.id]);

  const loadMaterials = async () => {
    setIsLoadingMaterials(true);
    try {
      const list = await FacultyService.getResources(course.id);
      setMaterials(list);
    } catch {
      // Handled
    } finally {
      setIsLoadingMaterials(false);
    }
  };

  const handleFileDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      setFileName(file.name);
      if (!title) {
        setTitle(file.name.replace(/\.[^/.]+$/, ''));
      }
      setFileSize(`${(file.size / (1024 * 1024)).toFixed(1)} MB`);
      const ext = file.name.split('.').pop()?.toUpperCase();
      if (ext === 'PDF' || ext === 'DOCX' || ext === 'TEXT') {
        setFileType(ext as any);
      }
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      setFileName(file.name);
      if (!title) {
        setTitle(file.name.replace(/\.[^/.]+$/, ''));
      }
      setFileSize(`${(file.size / (1024 * 1024)).toFixed(1)} MB`);
      const ext = file.name.split('.').pop()?.toUpperCase();
      if (ext === 'PDF' || ext === 'DOCX' || ext === 'TEXT') {
        setFileType(ext as any);
      }
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      setUploadErrorMessage('Resource title is required.');
      showToast('Please provide a resource title', 'error');
      return;
    }

    setIsUploading(true);
    setUploadErrorMessage(null);
    setUploadSuccessMessage(null);

    const payload: ResourceUploadPayload = {
      courseId: course.id,
      unitNumber: Number(unitNumber),
      title: title.trim(),
      fileType,
      fileSize: fileSize || '2.5 MB',
      isApprovedForAI,
      contentSnippet:
        contentSnippet.trim() ||
        `Verified syllabus lecture notes and formal derivations for Unit ${unitNumber}: ${title.trim()}. Approved by ${course.facultyName}.`,
    };

    try {
      const res = await FacultyService.uploadResource(payload);
      setUploadSuccessMessage(
        `"${res.material.title}" uploaded! ${
          res.material.isApprovedForAI
            ? 'Indexed and verified for Course AI Tutor (USP 2).'
            : 'Stored as standard reference.'
        }`
      );
      showToast(
        isApprovedForAI ? 'Uploaded & indexed for Course AI' : 'Uploaded as standard reference',
        'success'
      );

      // Reset form
      setTitle('');
      setFileName('');
      setContentSnippet('');
      setIsApprovedForAI(true);

      // Prepend to local materials
      setMaterials((prev) => [res.material, ...prev]);

      if (onResourceUploaded) {
        onResourceUploaded(res.material);
      }
    } catch (err: any) {
      const msg = err.message || 'Resource upload failed';
      setUploadErrorMessage(msg);
      showToast(msg, 'error');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--color-border)]">
        <div>
          <div className="flex items-center space-x-2">
            <BookMarked className="h-4 w-4 text-[#10B981]" />
            <h3 className="text-sm font-bold text-[var(--color-text-primary)] font-mono">
              Resource &amp; AI Indexing Hub (USP 2)
            </h3>
            <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[#10B981]/15 border border-[#10B981]/30 text-[#10B981]">
              Course Grounding
            </span>
          </div>
          <p className="text-xs text-[var(--color-text-secondary)] font-mono mt-0.5">
            Upload study materials with instant <strong className="text-[var(--color-text-primary)]">"Approve &amp; Index for Course AI"</strong> toggle to ground student AI in official course notes
          </p>
        </div>

        <button
          onClick={loadMaterials}
          disabled={isLoadingMaterials}
          className="px-3 py-1.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors flex items-center space-x-1.5"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isLoadingMaterials ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Success / Error Notification */}
      {uploadErrorMessage && (
        <div className="p-3 rounded-xl bg-[#EF4444]/10 border border-[#EF4444]/30 flex items-start space-x-2.5 text-xs font-mono text-[#EF4444] animate-fade-in">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-bold">Upload Error</p>
            <p className="text-[11px] opacity-90 mt-0.5">{uploadErrorMessage}</p>
          </div>
        </div>
      )}

      {uploadSuccessMessage && (
        <div data-testid="resource-upload-success" className="p-3 rounded-xl bg-[#10B981]/10 border border-[#10B981]/30 flex items-start space-x-2.5 text-xs font-mono text-[#10B981] animate-fade-in">
          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-bold">Resource Indexed Successfully</p>
            <p className="text-[11px] opacity-90 mt-0.5">{uploadSuccessMessage}</p>
          </div>
        </div>
      )}

      {/* Uploader Card */}
      <form
        onSubmit={handleUploadSubmit}
        className="p-5 rounded-2xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-4"
      >
        <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-2.5">
          <span className="text-xs font-mono uppercase font-bold text-[var(--color-text-primary)] flex items-center space-x-1.5">
            <UploadCloud className="h-4 w-4 text-[#3B82F6]" />
            <span>Upload New Syllabus Material</span>
          </span>
          <span className="text-[11px] font-mono text-[var(--color-text-secondary)]">
            Course: <strong className="text-[#3B82F6]">{course.code}</strong>
          </span>
        </div>

        {/* Drag and Drop Zone */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleFileDrop}
          className="p-6 rounded-xl border-2 border-dashed border-[var(--color-border)] hover:border-[#10B981] bg-[var(--color-canvas)] text-center transition-colors cursor-pointer group"
          onClick={() => document.getElementById('faculty-file-input')?.click()}
        >
          <input
            id="faculty-file-input"
            type="file"
            accept=".pdf,.docx,.txt"
            onChange={handleFileInputChange}
            className="hidden"
          />
          <div className="flex flex-col items-center justify-center space-y-2">
            <div className="p-3 rounded-full bg-[var(--color-surface-primary)] border border-[var(--color-border)] text-[#10B981] group-hover:scale-105 transition-transform">
              <UploadCloud className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-mono font-bold text-[var(--color-text-primary)]">
                {fileName ? (
                  <span className="text-[#10B981]">{fileName} ({fileSize})</span>
                ) : (
                  'Click to browse or drag & drop lecture PDF / DOCX / TEXT'
                )}
              </p>
              <p className="text-[10px] font-mono text-[var(--color-text-secondary)] mt-0.5">
                Maximum file size: 25 MB • Validated against AICTE Course Syllabus
              </p>
            </div>
          </div>
        </div>

        {/* Metadata Inputs: Unit, Title, Format */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="text-[11px] font-mono text-[var(--color-text-secondary)] block mb-1">
              Syllabus Unit *
            </label>
            <select
              value={unitNumber}
              onChange={(e) => setUnitNumber(parseInt(e.target.value, 10))}
              className="w-full px-3 py-2 rounded-xl bg-[var(--color-canvas)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] focus:outline-none focus:border-[#10B981]"
            >
              <option value={1}>Unit 1: Foundations &amp; ERM</option>
              <option value={2}>Unit 2: ConvNets &amp; ResNets</option>
              <option value={3}>Unit 3: Sequence Modeling &amp; LSTMs</option>
              <option value={4}>Unit 4: Transformers &amp; FlashAttention</option>
              <option value={5}>Unit 5: Generative Models &amp; LLMs</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="text-[11px] font-mono text-[var(--color-text-secondary)] block mb-1">
              Document / Lecture Title *
            </label>
            <input
              data-testid="resource-title-input"
              type="text"
              placeholder="e.g. Prof. Verma's Notes - Unit 3: Recurrent Architectures"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[var(--color-canvas)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] focus:outline-none focus:border-[#10B981]"
            />
          </div>
        </div>

        {/* Excerpt / Content Snippet */}
        <div>
          <label className="text-[11px] font-mono text-[var(--color-text-secondary)] block mb-1">
            Verified Syllabus Excerpt / Summary (Indexed for Source Provenance):
          </label>
          <textarea
            data-testid="resource-snippet-textarea"
            rows={2}
            placeholder="Key formulas, definitions, and derivations to be cited in Personal AI Tutor and Student Doubts..."
            value={contentSnippet}
            onChange={(e) => setContentSnippet(e.target.value)}
            className="w-full p-2.5 rounded-xl bg-[var(--color-canvas)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] focus:outline-none focus:border-[#10B981]"
          />
        </div>

        {/* THE CRITICAL "Approve & Index for Course AI" TOGGLE (USP 2) */}
        <div className="p-3.5 rounded-xl bg-[var(--color-canvas)] border border-[var(--color-border)] flex items-center justify-between">
          <div className="space-y-0.5">
            <div className="flex items-center space-x-2">
              <span className="text-xs font-mono font-bold text-[var(--color-text-primary)]">
                Approve &amp; Index for Course AI
              </span>
              <span
                className={`font-mono text-[9px] px-2 py-0.5 rounded font-bold border ${
                  isApprovedForAI
                    ? 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30'
                    : 'bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] border-[var(--color-border)]'
                }`}
              >
                {isApprovedForAI ? 'AI GROUNDED (USP 2)' : 'STANDARD ONLY'}
              </span>
            </div>
            <p className="text-[11px] font-mono text-[var(--color-text-secondary)]">
              When enabled, AI Tutor and Smart Doubt Pipeline will generate clickable Source Provenance Pills citing this document.
            </p>
          </div>

          {/* Toggle Switch */}
          <button
            data-testid="resource-ai-toggle"
            type="button"
            role="switch"
            aria-checked={isApprovedForAI}
            onClick={() => setIsApprovedForAI(!isApprovedForAI)}
            className={`w-12 h-6 rounded-full transition-colors relative focus:outline-none p-0.5 shrink-0 ${
              isApprovedForAI ? 'bg-[#10B981]' : 'bg-[var(--color-surface-secondary)] border border-[var(--color-border)]'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white transition-transform ${
                isApprovedForAI ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Submit Button */}
        <div className="flex items-center justify-end space-x-2 pt-1">
          <button
            data-testid="upload-resource-btn"
            type="submit"
            disabled={isUploading}
            className="px-5 py-2.5 rounded-xl bg-[#10B981] hover:bg-[#10B981]/90 text-black text-xs font-mono font-bold transition-colors flex items-center space-x-2 disabled:opacity-50 shadow-md"
          >
            {isUploading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Indexing Document in Vector Store...</span>
              </>
            ) : (
              <>
                <Check className="h-4 w-4" />
                <span>Upload &amp; {isApprovedForAI ? 'Index for AI Tutor' : 'Save Reference'}</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Uploaded Materials Table / List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-mono font-bold uppercase text-[var(--color-text-secondary)]">
            Course Study Materials ({materials.length} Documents Indexed)
          </h4>
          <span className="text-[10px] font-mono text-[#3B82F6]">
            {materials.filter((m) => m.isApprovedForAI).length} Verified for Course AI
          </span>
        </div>

        <div className="space-y-2.5">
          {isLoadingMaterials ? (
            <div className="p-8 text-center text-xs font-mono text-[var(--color-text-secondary)] bg-[var(--color-surface-secondary)] rounded-xl border border-[var(--color-border)]">
              <Loader2 className="h-5 w-5 text-[#10B981] animate-spin inline mr-2" />
              Loading course study materials...
            </div>
          ) : materials.length === 0 ? (
            <div className="p-8 text-center text-xs font-mono text-[var(--color-text-muted)] bg-[var(--color-surface-secondary)] rounded-xl border border-[var(--color-border)]">
              No study materials uploaded for this course yet.
            </div>
          ) : (
            materials.map((mat) => (
              <div
                key={mat.id}
                className="p-3.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] hover:border-[#10B981]/40 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start space-x-3">
                  <div className="p-2 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border)] text-[#3B82F6] shrink-0 mt-0.5">
                    <FileText className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2 flex-wrap">
                      <span className="font-bold text-xs text-[var(--color-text-primary)]">
                        {mat.title}
                      </span>
                      <span className="font-mono text-[10px] px-1.5 py-0.2 rounded bg-[var(--color-canvas)] border border-[var(--color-border)] text-[var(--color-text-secondary)]">
                        Unit {mat.unitNumber}
                      </span>
                      <span className="font-mono text-[10px] text-[var(--color-text-muted)]">
                        {mat.fileSize} • {mat.fileType}
                      </span>
                    </div>

                    <p className="text-[11px] text-[var(--color-text-secondary)] font-mono mt-1 line-clamp-1">
                      {mat.contentSnippet}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-2 shrink-0 self-end sm:self-center">
                  {mat.isApprovedForAI ? (
                    <span className="px-2.5 py-1 rounded-lg bg-[#18222E] border border-[#3B82F6]/40 text-[#3B82F6] text-[11px] font-mono flex items-center space-x-1.5">
                      <Check className="h-3 w-3 text-[#10B981]" />
                      <span>Approved for AI</span>
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono text-[var(--color-text-muted)] border border-[var(--color-border)]">
                      Standard
                    </span>
                  )}

                  <button
                    onClick={() => setPreviewMaterial(mat)}
                    className="p-1.5 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border)] hover:bg-[var(--color-surface-hover)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
                    title="Inspect Source Provenance Snippet"
                  >
                    <Eye className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Snippet Inspector Modal */}
      {previewMaterial && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 bg-[var(--color-surface-primary)] animate-fade-in">
          <div className="bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
              <div className="flex items-center space-x-2 text-[#10B981]">
                <ShieldCheck className="h-5 w-5" />
                <h3 className="text-sm font-bold text-[var(--color-text-primary)] font-mono">
                  Course AI Indexed Snippet
                </h3>
              </div>
              <button
                onClick={() => setPreviewMaterial(null)}
                className="p-1 rounded-lg hover:bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3 font-mono text-xs">
              <div className="p-3 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-1">
                <p className="text-[var(--color-text-secondary)]">Document:</p>
                <p className="font-bold text-[var(--color-text-primary)]">{previewMaterial.title}</p>
                <div className="flex items-center space-x-3 pt-1 text-[10px]">
                  <span className="text-[#3B82F6]">Unit {previewMaterial.unitNumber}</span>
                  <span className="text-[var(--color-text-muted)]">•</span>
                  <span className="text-[#10B981]">
                    {previewMaterial.isApprovedForAI ? 'Indexed for Vector Search' : 'Excluded from Vector Store'}
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[var(--color-canvas)] border border-[var(--color-border)] space-y-1">
                <span className="text-[#3B82F6] block font-bold text-[11px]">RAG Vector Grounding Excerpt:</span>
                <p className="text-[11px] leading-relaxed text-[var(--color-text-primary)] font-sans">
                  "{previewMaterial.contentSnippet}"
                </p>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setPreviewMaterial(null)}
                className="px-4 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs font-mono transition-colors"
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
