import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Bot,
  BookOpen,
  HelpCircle,
  Cpu,
  Layers,
  Send,
  Copy,
  Download,
  Check,
  RefreshCw,
  FileText,
  Bookmark,
  CheckCircle2,
  ChevronRight,
  Code,
  ArrowRight,
  ShieldCheck,
  BookMarked,
  Lightbulb,
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import {
  AIService,
  ProvenancePillData,
  TutorChatResponse,
  GeneratedNotesData,
  PracticeQuestionItem,
  GeneratedQuestionsData,
} from '../../services/aiService';
import { AIProvenancePill } from '../../components/ai/AIProvenancePill';
import { StudentService } from '../../services/studentService';
import { RecoveryPackModal } from '../../components/student/RecoveryPackModal';
import type { RecoveryStudyPack } from '../../types';

export type AIStudioTool = 'tutor' | 'notes' | 'questions' | 'catchup';

interface ChatMessage {
  id: string;
  sender: 'user' | 'tutor';
  text: string;
  markdown?: string;
  provenancePills?: ProvenancePillData[];
  practiceQuestions?: string[];
  timestamp: string;
}

const COURSES = [
  { id: 'course-cs501', code: 'CS501', title: 'Deep Learning & Neural Architectures' },
  { id: 'course-cs502', code: 'CS502', title: 'Design and Analysis of Algorithms' },
  { id: 'course-cs503', code: 'CS503', title: 'Database Engineering & Distributed Systems' },
  { id: 'course-cs504', code: 'CS504', title: 'Natural Language Processing & LLMs' },
  { id: 'course-cs505', code: 'CS505', title: 'Cloud Computing & MLOps' },
];

const COURSE_UNITS: Record<string, { unitNumber: number; title: string; approvedMaterials: number }[]> = {
  CS501: [
    { unitNumber: 1, title: 'Foundations & Optimization (ERM, Backprop, He Init)', approvedMaterials: 2 },
    { unitNumber: 2, title: 'ConvNets & Residual Architectures (ResNet, Skip Connections)', approvedMaterials: 3 },
    { unitNumber: 3, title: 'Sequence Modeling & Attention (LSTM, BPTT, Cell State)', approvedMaterials: 4 },
    { unitNumber: 4, title: 'Transformers & Scaling Laws (Self-Attention, FlashAttention)', approvedMaterials: 2 },
    { unitNumber: 5, title: 'Generative Models & Diffusion (VAEs, DDPM, CFG)', approvedMaterials: 1 },
  ],
  CS502: [
    { unitNumber: 1, title: 'Asymptotic Analysis & Recurrences (Master Theorem)', approvedMaterials: 2 },
    { unitNumber: 2, title: 'Divide and Conquer & Dynamic Programming', approvedMaterials: 3 },
    { unitNumber: 3, title: 'Greedy Algorithms & Amortized Analysis', approvedMaterials: 2 },
    { unitNumber: 4, title: 'Graph Algorithms & Max Flow (Ford-Fulkerson)', approvedMaterials: 3 },
    { unitNumber: 5, title: 'NP-Completeness & Approximation Algorithms', approvedMaterials: 2 },
  ],
  CS503: [
    { unitNumber: 1, title: 'Relational Model, Normalization & SQL Queries', approvedMaterials: 3 },
    { unitNumber: 2, title: 'B+ Tree Indexing & Query Execution Plans', approvedMaterials: 2 },
    { unitNumber: 3, title: 'ACID Transactions, 2PL & Concurrency Control', approvedMaterials: 4 },
    { unitNumber: 4, title: 'Distributed Databases & Consensus (Raft / Paxos)', approvedMaterials: 2 },
    { unitNumber: 5, title: 'NoSQL & Columnar Storage Engines', approvedMaterials: 2 },
  ],
  CS504: [
    { unitNumber: 1, title: 'Language Modeling & Word Vectors (Word2Vec, GloVe)', approvedMaterials: 2 },
    { unitNumber: 2, title: 'Sequence Labeling & NER (BiLSTM-CRF)', approvedMaterials: 2 },
    { unitNumber: 3, title: 'Encoder-Decoder & Transformers (BERT, T5)', approvedMaterials: 3 },
    { unitNumber: 4, title: 'Generative Pretrained Transformers (GPT-4, RoPE)', approvedMaterials: 3 },
    { unitNumber: 5, title: 'Prompt Engineering & RLHF Alignment', approvedMaterials: 2 },
  ],
  CS505: [
    { unitNumber: 1, title: 'Cloud Infrastructure & Virtualization (KVM, Containers)', approvedMaterials: 2 },
    { unitNumber: 2, title: 'Kubernetes Orchestration & Service Meshes', approvedMaterials: 3 },
    { unitNumber: 3, title: 'CI/CD Pipelines & Infrastructure as Code (Terraform)', approvedMaterials: 2 },
    { unitNumber: 4, title: 'Distributed Model Training & Distributed Data Parallel', approvedMaterials: 3 },
    { unitNumber: 5, title: 'Model Serving, Quantization (vLLM, TensorRT-LLM)', approvedMaterials: 2 },
  ],
};

const TUTOR_SUGGESTION_CHIPS = [
  'Explain backpropagation through time in LSTMs',
  'Why do ResNet skip connections prevent vanishing gradients?',
  'Derive Scaled Dot-Product Attention equation',
  'Explain FlashAttention GPU SRAM tiling',
];

export function AIStudio() {
  const { showToast } = useToast();

  // Active Tool Switcher
  const [activeTool, setActiveTool] = useState<AIStudioTool>('tutor');

  // Context Selection
  const [selectedCourseCode, setSelectedCourseCode] = useState<string>('CS501');
  const [selectedUnitNumber, setSelectedUnitNumber] = useState<number>(3);

  // Tool 1: AI Tutor State
  const [tutorQuery, setTutorQuery] = useState('');
  const [isTutorLoading, setIsTutorLoading] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-init-1',
      sender: 'tutor',
      text: 'Welcome to your Personal AI Tutor. I am grounded in your department syllabus and faculty-approved lecture notes.',
      markdown: `### Welcome to your Course AI Studio\n\nI am grounded in **${selectedCourseCode}: Deep Learning & Neural Architectures** syllabus and **Prof. Verma's** verified lecture notes.\n\nEvery response includes **Source Provenance Pills** citing the indexed textbook sections. What concept would you like to explore today?`,
      provenancePills: [
        {
          unit: 'Unit 3: Sequence Modeling & Attention',
          source: "Prof. Verma's Verified Notes - Unit 3 (Approved)",
          pageOrSection: 'Section 3.1 Overview',
          isApproved: true,
          facultyVerified: true,
          snippet: 'Course AI Knowledge Base initialized with 4 verified faculty documents and AICTE Model Curriculum CSE-501.',
        },
      ],
      practiceQuestions: [
        'Why does the residual connection prevent vanishing gradients?',
        'How does FlashAttention avoid the N x N attention matrix in HBM?',
      ],
      timestamp: 'Just now',
    },
  ]);

  // Tool 2: Notes Generator State
  const [notesTopic, setNotesTopic] = useState('Backpropagation Through Time & Gradient Flow');
  const [isNotesLoading, setIsNotesLoading] = useState(false);
  const [generatedNotes, setGeneratedNotes] = useState<GeneratedNotesData | null>(null);

  // Tool 3: Practice Question Generator State
  const [questionsTopic, setQuestionsTopic] = useState('Recurrent Neural Networks and LSTMs');
  const [questionsFormat, setQuestionsFormat] = useState('MCQ');
  const [questionsCount, setQuestionsCount] = useState(3);
  const [questionsDifficulty, setQuestionsDifficulty] = useState<'EASY' | 'MEDIUM' | 'HARD'>('MEDIUM');
  const [isQuestionsLoading, setIsQuestionsLoading] = useState(false);
  const [generatedQuestions, setGeneratedQuestions] = useState<GeneratedQuestionsData | null>(null);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [revealedSolutions, setRevealedSolutions] = useState<Record<string, boolean>>({});

  // Tool 4: Course Catch-Up Pack State
  const [catchUpPack, setCatchUpPack] = useState<RecoveryStudyPack | null>(null);
  const [isCatchUpLoading, setIsCatchUpLoading] = useState(false);
  const [isCatchUpModalOpen, setIsCatchUpModalOpen] = useState(false);
  const [expandedCatchUpQuestions, setExpandedCatchUpQuestions] = useState<Record<number, boolean>>({ 0: true });

  const handleLoadCatchUpPack = async (courseCode: string) => {
    const courseObj = COURSES.find((c) => c.code === courseCode) || COURSES[0];
    setIsCatchUpLoading(true);
    showToast(`Synthesizing Course Catch-Up Pack for ${courseObj.code}...`, 'info');
    try {
      const pack = await StudentService.generateRecoveryPack(courseObj.id, 'CURRICULUM_REMEDIATION');
      setCatchUpPack(pack);
      showToast(`Course Catch-Up Pack generated for ${courseObj.code}`, 'success');
    } catch {
      try {
        const fallbackPack = await StudentService.getRecoveryPack(courseObj.id);
        setCatchUpPack(fallbackPack);
      } catch {
        // Silently handled
      }
    } finally {
      setIsCatchUpLoading(false);
    }
  };

  const units = COURSE_UNITS[selectedCourseCode] || COURSE_UNITS.CS501;
  const currentUnitInfo = units.find((u) => u.unitNumber === selectedUnitNumber) || units[0];

  // Auto-generate initial notes & questions on mount for instant visual richness
  useEffect(() => {
    // Generate initial sample notes
    AIService.generateNotes(selectedCourseCode, selectedUnitNumber, notesTopic)
      .then((notes) => setGeneratedNotes(notes))
      .catch(() => {});

    // Generate initial practice questions
    AIService.generatePracticeQuestions(
      selectedCourseCode,
      selectedUnitNumber,
      questionsTopic,
      questionsFormat,
      questionsCount,
      questionsDifficulty
    )
      .then((res) => setGeneratedQuestions(res))
      .catch(() => {});
  }, []);

  // Send question to AI Tutor
  const handleSendTutorQuery = async (queryText?: string) => {
    const textToSend = queryText || tutorQuery;
    if (!textToSend.trim()) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: textToSend.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setChatMessages((prev) => [...prev, userMessage]);
    setTutorQuery('');
    setIsTutorLoading(true);

    try {
      const response = await AIService.chatWithTutor(
        selectedCourseCode,
        selectedUnitNumber,
        textToSend.trim()
      );

      const tutorMessage: ChatMessage = {
        id: `tutor-${Date.now()}`,
        sender: 'tutor',
        text: response.answer,
        markdown: response.answerMarkdown || response.answer,
        provenancePills: response.provenancePills || [],
        practiceQuestions: response.practiceQuestions || [],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setChatMessages((prev) => [...prev, tutorMessage]);
      showToast('AI Tutor response received with provenance grounding', 'success');
    } catch (err: any) {
      showToast(err.message || 'AI Tutor failed to respond', 'error');
    } finally {
      setIsTutorLoading(false);
    }
  };

  // Generate Notes Handler
  const handleGenerateNotes = async () => {
    if (!notesTopic.trim()) return;
    setIsNotesLoading(true);
    try {
      const notes = await AIService.generateNotes(
        selectedCourseCode,
        selectedUnitNumber,
        notesTopic.trim()
      );
      setGeneratedNotes(notes);
      showToast(`High-yield notes generated for "${notesTopic}"`, 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to generate notes', 'error');
    } finally {
      setIsNotesLoading(false);
    }
  };

  // Generate Questions Handler
  const handleGenerateQuestions = async () => {
    if (!questionsTopic.trim()) return;
    setIsQuestionsLoading(true);
    setSelectedAnswers({});
    setRevealedSolutions({});
    try {
      const questionsData = await AIService.generatePracticeQuestions(
        selectedCourseCode,
        selectedUnitNumber,
        questionsTopic.trim(),
        questionsFormat,
        questionsCount,
        questionsDifficulty
      );
      setGeneratedQuestions(questionsData);
      showToast(`Generated ${questionsData.questions.length} practice questions`, 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to generate practice questions', 'error');
    } finally {
      setIsQuestionsLoading(false);
    }
  };

  // Copy text helper
  const handleCopyText = (content: string, label: string) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(content).catch(() => {});
      }
    } catch {
      // Ignore headless permission restrictions
    }
    showToast(`${label} copied to clipboard`, 'success');
  };

  // Export file helper
  const handleExportFile = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Exported ${filename}`, 'success');
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12" data-testid="ai-studio-page">
      {/* 1. Header Banner & Context Controls */}
      <div className="p-6 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] relative overflow-hidden shadow-sm">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#3B82F6]/5 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 px-2.5 py-1 rounded-full bg-[#3B82F6]/10 border border-[#3B82F6]/30 text-xs font-mono text-[#3B82F6]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Student AI Studio &amp; Curriculum Intelligence</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)]">
              Personalized AI Learning Studio
            </h1>
            <p className="text-sm text-[var(--color-text-secondary)] max-w-2xl leading-relaxed">
              Curriculum-grounded LLM studio strictly verified against faculty lecture materials,
              AICTE model syllabi, and indexed class notes.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setActiveTool('catchup');
                handleLoadCatchUpPack(selectedCourseCode);
              }}
              data-testid="generate-catchup-pack-header-btn"
              className="px-3.5 py-2 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 border border-purple-500/30 text-purple-300 font-mono text-xs font-semibold transition-colors flex items-center space-x-1.5 shadow-sm"
            >
              <Layers className="h-3.5 w-3.5 text-purple-400" />
              <span>Course Catch-Up Pack</span>
            </button>
            <div className="px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] flex items-center space-x-2 text-xs font-mono">
              <span className="h-2 w-2 rounded-full bg-[#10B981] animate-pulse" />
              <span className="text-[var(--color-text-secondary)]">Dual-Mode:</span>
              <span className="text-[#10B981] font-bold">Grounded &amp; Active</span>
            </div>
          </div>
        </div>

        {/* Course & Unit Context Selector Bar */}
        <div className="mt-6 pt-5 border-t border-[var(--color-border)] grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Course Dropdown */}
          <div className="space-y-1.5">
            <label className="text-xs font-mono text-[var(--color-text-secondary)] uppercase tracking-wider block">
              1. Enrolled Course Context:
            </label>
            <select
              value={selectedCourseCode}
              onChange={(e) => {
                setSelectedCourseCode(e.target.value);
                setSelectedUnitNumber(1);
                showToast(`Switched context to ${e.target.value}`, 'info');
              }}
              data-testid="course-context-select"
              className="w-full p-2.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] focus:outline-none focus:border-[#3B82F6] cursor-pointer"
            >
              {COURSES.map((course) => (
                <option key={course.code} value={course.code}>
                  {course.code} - {course.title}
                </option>
              ))}
            </select>
          </div>

          {/* Unit Dropdown */}
          <div className="space-y-1.5">
            <label className="text-xs font-mono text-[var(--color-text-secondary)] uppercase tracking-wider block">
              2. Syllabus Unit Context:
            </label>
            <select
              value={selectedUnitNumber}
              onChange={(e) => {
                const newUnit = Number(e.target.value);
                setSelectedUnitNumber(newUnit);
                showToast(`Focused on Unit ${newUnit}`, 'info');
              }}
              data-testid="unit-context-select"
              className="w-full p-2.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] focus:outline-none focus:border-[#3B82F6] cursor-pointer"
            >
              {units.map((unit) => (
                <option key={unit.unitNumber} value={unit.unitNumber}>
                  Unit {unit.unitNumber}: {unit.title}
                </option>
              ))}
            </select>
          </div>

          {/* Approved Materials Grounding Badge */}
          <div className="space-y-1.5 flex flex-col justify-end">
            <div className="p-2.5 rounded-xl bg-[#10B981]/10 border border-[#10B981]/30 flex items-center justify-between text-xs font-mono text-[#10B981]">
              <div className="flex items-center space-x-2 truncate">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#10B981]" />
                <span className="truncate">
                  {currentUnitInfo.approvedMaterials} Faculty Materials Indexed
                </span>
              </div>
              <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-[#10B981]/20">
                Grounding Active
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Tool Switcher Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[var(--color-border)] pb-3">
        <button
          type="button"
          onClick={() => setActiveTool('tutor')}
          data-testid="tool-tab-tutor"
          className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-mono font-medium transition-all ${
            activeTool === 'tutor'
              ? 'bg-[#3B82F6]/15 text-[#3B82F6] border border-[#3B82F6]/40 shadow-sm'
              : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-hover)] border border-transparent'
          }`}
        >
          <Bot className="h-4 w-4" />
          <span>Personal AI Tutor</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#3B82F6]/20 text-[#3B82F6]">Chat</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTool('notes')}
          data-testid="tool-tab-notes"
          className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-mono font-medium transition-all ${
            activeTool === 'notes'
              ? 'bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/40 shadow-sm'
              : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-hover)] border border-transparent'
          }`}
        >
          <BookOpen className="h-4 w-4" />
          <span>AI Notes Generator</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#10B981]/20 text-[#10B981]">Formulas</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTool('questions')}
          data-testid="tool-tab-questions"
          className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-mono font-medium transition-all ${
            activeTool === 'questions'
              ? 'bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/40 shadow-sm'
              : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-hover)] border border-transparent'
          }`}
        >
          <HelpCircle className="h-4 w-4" />
          <span>AI Practice Questions</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#F59E0B]/20 text-[#F59E0B]">Bloom's</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTool('catchup');
            if (!catchUpPack || catchUpPack.courseCode !== selectedCourseCode) {
              handleLoadCatchUpPack(selectedCourseCode);
            }
          }}
          data-testid="tool-tab-catchup"
          className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-mono font-medium transition-all ${
            activeTool === 'catchup'
              ? 'bg-purple-500/15 text-purple-400 border border-purple-500/40 shadow-sm'
              : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-hover)] border border-transparent'
          }`}
        >
          <Layers className="h-4 w-4" />
          <span>Course Catch-Up Pack</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded bg-purple-500/20 text-purple-400">Study Guide</span>
        </button>
      </div>

      {/* 3. TOOL 1: Personal AI Tutor */}
      {activeTool === 'tutor' && (
        <div className="space-y-4" data-testid="tutor-tool-canvas">
          {/* Quick Suggestion Chips */}
          <div className="flex items-center space-x-2 overflow-x-auto pb-1 text-xs font-mono">
            <span className="text-[var(--color-text-secondary)] shrink-0 flex items-center space-x-1">
              <Lightbulb className="h-3.5 w-3.5 text-[#F59E0B]" />
              <span>Suggested Queries:</span>
            </span>
            {TUTOR_SUGGESTION_CHIPS.map((chip, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSendTutorQuery(chip)}
                className="px-3 py-1.5 rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border)] hover:border-[#3B82F6]/50 hover:text-[#3B82F6] text-[var(--color-text-secondary)] shrink-0 transition-colors"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Chat Stream Window */}
          <div className="p-4 sm:p-6 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] min-h-[460px] max-h-[640px] overflow-y-auto space-y-5 shadow-sm">
            {chatMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.sender === 'user' ? 'items-end' : 'items-start'
                } space-y-2`}
              >
                <div className="flex items-center space-x-2 text-[10px] font-mono text-[var(--color-text-secondary)]">
                  <span>{msg.sender === 'user' ? 'You (Aryan Sharma)' : 'Course AI Tutor'}</span>
                  <span>•</span>
                  <span>{msg.timestamp}</span>
                </div>

                <div
                  className={`max-w-3xl rounded-2xl p-4 sm:p-5 text-xs font-sans leading-relaxed shadow-sm ${
                    msg.sender === 'user'
                      ? 'bg-[#3B82F6]/15 border border-[#3B82F6]/30 text-[var(--color-text-primary)] rounded-tr-none'
                      : 'bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] rounded-tl-none'
                  }`}
                >
                  {/* Markdown or plain text content */}
                  <div className="whitespace-pre-wrap space-y-2 font-sans">
                    {msg.markdown ? (
                      <div className="space-y-2">
                        {msg.markdown.split('\n\n').map((para, i) => {
                          if (para.startsWith('### ')) {
                            return (
                              <h4 key={i} className="font-bold text-sm text-[var(--color-text-primary)] pt-1">
                                {para.replace('### ', '')}
                              </h4>
                            );
                          }
                          if (para.startsWith('$$') && para.endsWith('$$')) {
                            return (
                              <div
                                key={i}
                                className="p-2.5 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border)] font-mono text-[#3B82F6] text-center my-2 overflow-x-auto"
                              >
                                {para.replace(/\$\$/g, '')}
                              </div>
                            );
                          }
                          return (
                            <p key={i} className="text-[var(--color-text-primary)] leading-relaxed">
                              {para}
                            </p>
                          );
                        })}
                      </div>
                    ) : (
                      <p>{msg.text}</p>
                    )}
                  </div>

                  {/* Source Provenance Pills (USP 2) */}
                  {msg.provenancePills && msg.provenancePills.length > 0 && (
                    <div className="mt-4 pt-3 border-t border-[var(--color-border)] space-y-1.5">
                      <div className="flex items-center space-x-1.5 text-[10px] font-mono text-[var(--color-text-secondary)] uppercase tracking-wider">
                        <ShieldCheck className="h-3 w-3 text-[#10B981]" />
                        <span>Verified Course Provenance Citations (Click to preview excerpt):</span>
                      </div>
                      <div className="flex flex-wrap gap-2 pt-1">
                        {msg.provenancePills.map((pill, pIdx) => (
                          <AIProvenancePill
                            key={pIdx}
                            data={pill}
                            source={pill.source}
                            unit={pill.unit}
                            pageOrSection={pill.pageOrSection}
                            isApproved={pill.isApproved}
                            facultyVerified={pill.facultyVerified}
                            snippet={pill.snippet}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Follow-up practice questions */}
                  {msg.practiceQuestions && msg.practiceQuestions.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-[var(--color-border)] space-y-1.5">
                      <span className="text-[10px] font-mono text-[var(--color-text-secondary)] uppercase tracking-wider block">
                        Recommended Follow-up Inquiries:
                      </span>
                      <div className="space-y-1">
                        {msg.practiceQuestions.map((pq, qIdx) => (
                          <button
                            key={qIdx}
                            type="button"
                            onClick={() => handleSendTutorQuery(pq)}
                            className="w-full text-left text-[11px] font-mono text-[#3B82F6] hover:underline flex items-center space-x-1.5 py-0.5"
                          >
                            <ArrowRight className="h-3 w-3 shrink-0" />
                            <span className="truncate">{pq}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Message Action Toolbar */}
                  {msg.sender === 'tutor' && (
                    <div className="mt-3 pt-2 flex items-center justify-end space-x-2 text-[10px] font-mono border-t border-[var(--color-border)]">
                      <button
                        type="button"
                        onClick={() => handleCopyText(msg.markdown || msg.text, 'Tutor explanation')}
                        className="px-2 py-1 rounded bg-[var(--color-canvas)] border border-[var(--color-border)] hover:bg-[var(--color-surface-hover)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors flex items-center space-x-1"
                      >
                        <Copy className="h-3 w-3" />
                        <span>Copy</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleExportFile(`tutor-explanation-${Date.now()}.md`, msg.markdown || msg.text)
                        }
                        className="px-2 py-1 rounded bg-[var(--color-canvas)] border border-[var(--color-border)] hover:bg-[var(--color-surface-hover)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors flex items-center space-x-1"
                      >
                        <Download className="h-3 w-3" />
                        <span>Export</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isTutorLoading && (
              <div className="flex items-center space-x-3 text-xs font-mono text-[#3B82F6] p-3 rounded-xl bg-[#3B82F6]/10 border border-[#3B82F6]/20">
                <Cpu className="h-4 w-4 animate-spin" />
                <span>Grounded Course AI is synthesizing answer from verified syllabus...</span>
              </div>
            )}
          </div>

          {/* Tutor Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendTutorQuery();
            }}
            className="flex items-center space-x-2"
          >
            <input
              type="text"
              value={tutorQuery}
              onChange={(e) => setTutorQuery(e.target.value)}
              placeholder={`Ask a question regarding ${selectedCourseCode} Unit ${selectedUnitNumber}...`}
              disabled={isTutorLoading}
              data-testid="tutor-query-input"
              className="flex-1 p-3.5 rounded-xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] focus:outline-none focus:border-[#3B82F6] disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={isTutorLoading || !tutorQuery.trim()}
              data-testid="tutor-send-btn"
              className="px-5 py-3.5 rounded-xl bg-[#3B82F6] hover:bg-[#3B82F6]/90 text-black text-xs font-mono font-bold transition-all disabled:opacity-50 flex items-center space-x-1.5 shadow-sm shrink-0"
            >
              <Send className="h-4 w-4" />
              <span>Send Query</span>
            </button>
          </form>
        </div>
      )}

      {/* 4. TOOL 2: AI Notes Generator */}
      {activeTool === 'notes' && (
        <div className="space-y-6" data-testid="notes-tool-canvas">
          {/* Notes Input Bar */}
          <div className="p-5 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] space-y-4 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="text-xs font-mono text-[var(--color-text-secondary)] uppercase tracking-wider">
                Pedagogical High-Yield Notes Generator (AI-NET-01)
              </span>
              <span className="text-xs font-mono text-[#10B981]">
                Course: {selectedCourseCode} • Unit {selectedUnitNumber}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <input
                type="text"
                value={notesTopic}
                onChange={(e) => setNotesTopic(e.target.value)}
                placeholder="Enter topic name (e.g., Vanishing Gradients & LSTM Cell State)..."
                data-testid="notes-topic-input"
                className="flex-1 p-3 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] focus:outline-none focus:border-[#10B981]"
              />
              <button
                type="button"
                onClick={handleGenerateNotes}
                disabled={isNotesLoading || !notesTopic.trim()}
                data-testid="generate-notes-btn"
                className="px-5 py-3 rounded-xl bg-[#10B981] hover:bg-[#10B981]/90 text-black text-xs font-mono font-bold transition-colors disabled:opacity-50 flex items-center justify-center space-x-2 shadow-sm shrink-0"
              >
                {isNotesLoading ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    <span>Synthesizing...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>Generate Structured Notes</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Notes Output Canvas */}
          {generatedNotes && (
            <div className="p-6 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] space-y-6 shadow-sm">
              {/* Note Header & Actions */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--color-border)] pb-4">
                <div>
                  <h2 className="text-lg font-bold text-[var(--color-text-primary)]">
                    {generatedNotes.title}
                  </h2>
                  <p className="text-xs font-mono text-[var(--color-text-secondary)]">
                    {generatedNotes.courseCode} ({generatedNotes.courseTitle}) • Unit {generatedNotes.unitNumber} • Generated on {new Date(generatedNotes.generatedAt).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyText(
                        `${generatedNotes.title}\n\n${generatedNotes.markdownContent}\n\nKey Takeaways:\n${generatedNotes.keyTakeaways.join('\n')}`,
                        'Notes'
                      )
                    }
                    className="px-3 py-1.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] hover:bg-[var(--color-surface-hover)] text-xs font-mono text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors flex items-center space-x-1.5"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Notes</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleExportFile(
                        `${generatedNotes.topic.replace(/\s+/g, '-').toLowerCase()}-notes.md`,
                        `# ${generatedNotes.title}\n\n${generatedNotes.markdownContent}\n\n## Key Takeaways\n${generatedNotes.keyTakeaways.map((k) => `- ${k}`).join('\n')}\n\n## Mathematical Formulas\n${generatedNotes.formulas.map((f) => `- $$${f}$$`).join('\n')}`
                      )
                    }
                    className="px-3 py-1.5 rounded-xl bg-[#10B981] hover:bg-[#10B981]/90 text-black text-xs font-mono font-bold transition-colors flex items-center space-x-1.5 shadow-sm"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Export Markdown</span>
                  </button>
                </div>
              </div>

              {/* Provenance Banner */}
              {generatedNotes.provenancePills && generatedNotes.provenancePills.length > 0 && (
                <div className="p-3.5 rounded-xl bg-[#18222E]/80 border border-[#3B82F6]/30 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-[#3B82F6] flex items-center space-x-1">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#10B981]" />
                    <span>Course AI Grounding:</span>
                  </span>
                  {generatedNotes.provenancePills.map((pill, i) => (
                    <AIProvenancePill
                      key={i}
                      data={pill}
                      source={pill.source}
                      unit={pill.unit}
                      pageOrSection={pill.pageOrSection}
                      isApproved={pill.isApproved}
                      facultyVerified={pill.facultyVerified}
                      snippet={pill.snippet}
                    />
                  ))}
                </div>
              )}

              {/* Core Content */}
              <div className="space-y-4 text-xs font-sans text-[var(--color-text-primary)] leading-relaxed">
                {generatedNotes.markdownContent.split('\n\n').map((chunk, idx) => {
                  if (chunk.startsWith('## ')) {
                    return (
                      <h3 key={idx} className="text-base font-bold text-[var(--color-text-primary)] pt-2 border-b border-[var(--color-border)] pb-1">
                        {chunk.replace('## ', '')}
                      </h3>
                    );
                  }
                  if (chunk.startsWith('### ')) {
                    return (
                      <h4 key={idx} className="text-sm font-bold text-[#3B82F6] pt-2">
                        {chunk.replace('### ', '')}
                      </h4>
                    );
                  }
                  if (chunk.startsWith('$$') && chunk.endsWith('$$')) {
                    return (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-[var(--color-canvas)] border border-[var(--color-border)] font-mono text-[#3B82F6] text-center my-3 overflow-x-auto text-sm"
                      >
                        {chunk.replace(/\$\$/g, '')}
                      </div>
                    );
                  }
                  return <p key={idx}>{chunk}</p>;
                })}
              </div>

              {/* Formula Sheet Card */}
              {generatedNotes.formulas && generatedNotes.formulas.length > 0 && (
                <div className="p-5 rounded-2xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-3">
                  <div className="flex items-center space-x-2 text-xs font-mono font-bold text-[var(--color-text-primary)] uppercase tracking-wider">
                    <Code className="h-4 w-4 text-[#10B981]" />
                    <span>Unit Formula Reference Sheet</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {generatedNotes.formulas.map((formula, fIdx) => (
                      <div
                        key={fIdx}
                        className="p-3 rounded-xl bg-[var(--color-canvas)] border border-[var(--color-border)] font-mono text-xs text-[#10B981] flex items-center justify-between"
                      >
                        <span className="truncate">{formula}</span>
                        <button
                          type="button"
                          onClick={() => handleCopyText(formula, 'Formula')}
                          className="p-1 rounded hover:bg-[var(--color-surface-hover)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors ml-2 shrink-0"
                          title="Copy formula"
                        >
                          <Copy className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Key Takeaways */}
              {generatedNotes.keyTakeaways && generatedNotes.keyTakeaways.length > 0 && (
                <div className="p-5 rounded-2xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-3">
                  <span className="text-xs font-mono font-bold text-[var(--color-text-primary)] uppercase tracking-wider block">
                    High-Yield Exam Takeaways
                  </span>
                  <div className="space-y-2">
                    {generatedNotes.keyTakeaways.map((takeaway, tIdx) => (
                      <div key={tIdx} className="flex items-start space-x-2 text-xs font-sans text-[var(--color-text-secondary)]">
                        <Check className="h-4 w-4 text-[#10B981] shrink-0 mt-0.5" />
                        <span className="leading-relaxed">{takeaway}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* 5. TOOL 3: AI Practice Questions */}
      {activeTool === 'questions' && (
        <div className="space-y-6" data-testid="questions-tool-canvas">
          {/* Question Generator Parameter Bar */}
          <div className="p-5 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] space-y-4 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="text-xs font-mono text-[var(--color-text-secondary)] uppercase tracking-wider">
                Practice Questions with Bloom's Cognitive Mapping
              </span>
              <span className="text-xs font-mono text-[#F59E0B]">
                Context: {selectedCourseCode} • Unit {selectedUnitNumber}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {/* Topic Input */}
              <div className="lg:col-span-2 space-y-1">
                <label className="text-[10px] font-mono text-[var(--color-text-secondary)] uppercase">
                  Topic Focus:
                </label>
                <input
                  type="text"
                  value={questionsTopic}
                  onChange={(e) => setQuestionsTopic(e.target.value)}
                  placeholder="Enter topic..."
                  data-testid="questions-topic-input"
                  className="w-full p-2.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] focus:outline-none focus:border-[#F59E0B]"
                />
              </div>

              {/* Format Select */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-[var(--color-text-secondary)] uppercase">
                  Format:
                </label>
                <select
                  value={questionsFormat}
                  onChange={(e) => setQuestionsFormat(e.target.value)}
                  data-testid="questions-format-select"
                  className="w-full p-2.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] focus:outline-none focus:border-[#F59E0B]"
                >
                  <option value="MCQ">Multiple Choice (MCQ)</option>
                  <option value="SHORT_ANSWER">Short Analytical Answer</option>
                  <option value="PROOF">Mathematical Derivation</option>
                </select>
              </div>

              {/* Difficulty Select */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-[var(--color-text-secondary)] uppercase">
                  Cognitive Difficulty:
                </label>
                <select
                  value={questionsDifficulty}
                  onChange={(e) => setQuestionsDifficulty(e.target.value as any)}
                  data-testid="questions-difficulty-select"
                  className="w-full p-2.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] focus:outline-none focus:border-[#F59E0B]"
                >
                  <option value="EASY">Easy (L1-L2 Foundation)</option>
                  <option value="MEDIUM">Medium (L3-L4 Application)</option>
                  <option value="HARD">Hard (L5-L6 Evaluation)</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={handleGenerateQuestions}
                disabled={isQuestionsLoading || !questionsTopic.trim()}
                data-testid="generate-questions-btn"
                className="px-5 py-2.5 rounded-xl bg-[#F59E0B] hover:bg-[#F59E0B]/90 text-black text-xs font-mono font-bold transition-colors disabled:opacity-50 flex items-center space-x-2 shadow-sm"
              >
                {isQuestionsLoading ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    <span>Synthesizing Questions...</span>
                  </>
                ) : (
                  <>
                    <HelpCircle className="h-4 w-4" />
                    <span>Generate Practice Set</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Questions Output Canvas */}
          {generatedQuestions && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-[var(--color-text-primary)]">
                    Curriculum Practice Assessment ({generatedQuestions.questions.length} Items)
                  </h3>
                  <p className="text-xs font-mono text-[var(--color-text-secondary)]">
                    {generatedQuestions.courseCode} • Unit {generatedQuestions.unitNumber} • {generatedQuestions.topic}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    handleExportFile(
                      `practice-questions-${generatedQuestions.courseCode}-unit${generatedQuestions.unitNumber}.md`,
                      `# ${generatedQuestions.courseCode} Practice Questions\n\n${generatedQuestions.questions
                        .map(
                          (q) =>
                            `### Q${q.questionNumber} [${q.bloomsLevel}, ${q.marks} Marks]\n${q.question}\n\n${q.options ? q.options.join('\n') + '\n\n' : ''}**Correct Answer:** ${q.correctAnswer}\n\n**Explanation:** ${q.explanation}\n`
                        )
                        .join('\n---\n\n')}`
                    )
                  }
                  className="px-3 py-1.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] hover:bg-[var(--color-surface-hover)] text-xs font-mono text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors flex items-center space-x-1.5"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export Set</span>
                </button>
              </div>

              {/* List of Questions */}
              <div className="space-y-4">
                {generatedQuestions.questions.map((q) => {
                  const selected = selectedAnswers[q.id];
                  const isSolutionRevealed = revealedSolutions[q.id];

                  return (
                    <div
                      key={q.id}
                      className="p-5 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] space-y-4 shadow-sm"
                    >
                      {/* Question Header */}
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] pb-3">
                        <div className="flex items-center space-x-2">
                          <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)]">
                            Q{q.questionNumber}
                          </span>
                          <span className="text-xs font-mono text-[#3B82F6] font-semibold">
                            {q.marks} Marks
                          </span>
                        </div>

                        <div className="flex items-center space-x-2">
                          <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30 font-semibold">
                            {q.bloomsLevel}
                          </span>
                          <span
                            className={`font-mono text-[10px] px-2 py-0.5 rounded border font-semibold ${
                              q.difficulty === 'HARD'
                                ? 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30'
                                : q.difficulty === 'MEDIUM'
                                ? 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30'
                                : 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30'
                            }`}
                          >
                            {q.difficulty}
                          </span>
                        </div>
                      </div>

                      {/* Question Text */}
                      <p className="text-sm font-semibold text-[var(--color-text-primary)] leading-relaxed">
                        {q.question}
                      </p>

                      {/* Options if MCQ */}
                      {q.options && q.options.length > 0 && (
                        <div className="space-y-2 pt-1">
                          {q.options.map((opt, oIdx) => {
                            const optKey = opt.charAt(0);
                            const isChosen = selected === optKey;
                            const isCorrect = q.correctAnswer === optKey;

                            let optStyle =
                              'bg-[var(--color-surface-secondary)] border-[var(--color-border)] text-[var(--color-text-primary)] hover:border-[#3B82F6]/50';
                            if (selected) {
                              if (isCorrect) {
                                optStyle =
                                  'bg-[#10B981]/15 border-[#10B981] text-[#10B981] font-semibold';
                              } else if (isChosen && !isCorrect) {
                                optStyle =
                                  'bg-[#EF4444]/15 border-[#EF4444] text-[#EF4444] font-semibold';
                              } else {
                                optStyle =
                                  'bg-[var(--color-surface-secondary)]/50 border-[var(--color-border)] opacity-60';
                              }
                            }

                            return (
                              <button
                                key={oIdx}
                                type="button"
                                onClick={() => {
                                  setSelectedAnswers((prev) => ({ ...prev, [q.id]: optKey }));
                                  if (optKey === q.correctAnswer) {
                                    showToast(`Q${q.questionNumber}: Correct! Excellent work.`, 'success');
                                  } else {
                                    showToast(`Q${q.questionNumber}: Incorrect. See explanation below.`, 'warning');
                                  }
                                }}
                                className={`w-full p-3 rounded-xl border text-left text-xs font-mono transition-all flex items-center justify-between ${optStyle}`}
                              >
                                <span>{opt}</span>
                                {selected && isCorrect && (
                                  <Check className="h-4 w-4 text-[#10B981] shrink-0" />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {/* Toggle / Explanation Area */}
                      <div className="pt-2 border-t border-[var(--color-border)] flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() =>
                            setRevealedSolutions((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                          }
                          className="text-xs font-mono text-[#3B82F6] hover:underline flex items-center space-x-1"
                        >
                          <span>{isSolutionRevealed ? 'Hide Model Explanation' : 'View Model Explanation & Key'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopyText(`${q.question}\n\nAnswer: ${q.correctAnswer}\n\nExplanation: ${q.explanation}`, `Q${q.questionNumber}`)}
                          className="p-1 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] text-xs font-mono flex items-center space-x-1"
                        >
                          <Copy className="h-3 w-3" />
                          <span>Copy</span>
                        </button>
                      </div>

                      {(isSolutionRevealed || selected) && (
                        <div className="p-3.5 rounded-xl bg-[var(--color-canvas)] border border-[var(--color-border)] space-y-1.5 font-mono text-xs">
                          <div className="flex items-center space-x-2">
                            <span className="text-[#10B981] font-bold">
                              Correct Answer: Option {q.correctAnswer}
                            </span>
                          </div>
                          <p className="text-[var(--color-text-secondary)] text-[11px] leading-relaxed">
                            {q.explanation}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. TOOL 4: Course Catch-Up Pack */}
      {activeTool === 'catchup' && (
        <div className="space-y-6" data-testid="catchup-tool-canvas">
          {/* Header Card */}
          <div className="p-5 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center space-x-2">
                <span className="px-2.5 py-0.5 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-400 font-mono text-[11px] font-semibold">
                  {selectedCourseCode}
                </span>
                <h2 className="text-base font-bold text-[var(--color-text-primary)] font-mono">
                  Course Catch-Up Study Pack
                </h2>
              </div>
              <p className="text-xs text-[var(--color-text-secondary)] font-mono mt-1">
                Targeted revision notes, key mathematical formulas, and model exam questions generated for {selectedCourseCode}.
              </p>
            </div>

            <div className="flex items-center space-x-2.5 shrink-0">
              <button
                type="button"
                onClick={() => handleLoadCatchUpPack(selectedCourseCode)}
                disabled={isCatchUpLoading}
                className="px-3.5 py-2 rounded-xl bg-[var(--color-surface-secondary)] hover:bg-[var(--color-surface-hover)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] transition-colors flex items-center space-x-1.5"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isCatchUpLoading ? 'animate-spin text-purple-400' : ''}`} />
                <span>{isCatchUpLoading ? 'Synthesizing...' : 'Regenerate Pack'}</span>
              </button>
              {catchUpPack && (
                <button
                  type="button"
                  onClick={() => setIsCatchUpModalOpen(true)}
                  className="px-3.5 py-2 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/40 text-purple-300 font-mono text-xs font-semibold transition-colors flex items-center space-x-1.5"
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>Full View / Print</span>
                </button>
              )}
            </div>
          </div>

          {isCatchUpLoading ? (
            <div className="p-12 text-center rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] space-y-3">
              <Sparkles className="h-8 w-8 text-purple-400 animate-spin mx-auto" />
              <p className="text-xs font-mono text-[var(--color-text-secondary)]">
                Synthesizing targeted catch-up notes, derivations, and practice questions from official course materials...
              </p>
            </div>
          ) : catchUpPack ? (
            <div className="space-y-6">
              {/* Section 1: Summary Notes */}
              <div className="p-5 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] space-y-3">
                <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
                  <div className="flex items-center space-x-2 text-[var(--color-text-primary)]">
                    <FileText className="h-4 w-4 text-[#3B82F6]" />
                    <h3 className="text-xs font-bold font-mono uppercase tracking-wider">
                      1. High-Yield Summary Notes
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyText(catchUpPack.summaryNotes, 'Catch-up summary notes')}
                    className="p-1.5 text-xs font-mono text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] flex items-center space-x-1"
                  >
                    <Copy className="h-3 w-3" />
                    <span>Copy</span>
                  </button>
                </div>
                <div className="p-4 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)]">
                  <p className="text-xs font-sans leading-relaxed text-[var(--color-text-primary)] whitespace-pre-line">
                    {catchUpPack.summaryNotes}
                  </p>
                </div>
              </div>

              {/* Section 2: Core Formula Sheet */}
              <div className="p-5 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] space-y-3">
                <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
                  <div className="flex items-center space-x-2 text-[var(--color-text-primary)]">
                    <BookOpen className="h-4 w-4 text-[#10B981]" />
                    <h3 className="text-xs font-bold font-mono uppercase tracking-wider">
                      2. Core Mathematical Formula Sheet
                    </h3>
                  </div>
                  <span className="text-[10px] font-mono text-[var(--color-text-secondary)]">
                    {catchUpPack.formulaSheet.length} Formulas
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {catchUpPack.formulaSheet.map((formula, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] flex items-center justify-between group hover:border-[#10B981]/40 transition-colors"
                    >
                      <code className="text-[#3B82F6] font-mono text-xs">{formula}</code>
                      <button
                        type="button"
                        onClick={() => handleCopyText(formula, `Formula ${idx + 1}`)}
                        className="p-1 rounded-lg hover:bg-[var(--color-canvas)] text-[var(--color-text-secondary)] hover:text-[#10B981] transition-colors"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Section 3: Practice Questions */}
              <div className="p-5 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] space-y-3">
                <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
                  <div className="flex items-center space-x-2 text-[var(--color-text-primary)]">
                    <HelpCircle className="h-4 w-4 text-[#F59E0B]" />
                    <h3 className="text-xs font-bold font-mono uppercase tracking-wider">
                      3. Key Practice Questions &amp; Model Answers
                    </h3>
                  </div>
                  <span className="text-[10px] font-mono text-[var(--color-text-secondary)]">
                    {catchUpPack.keyQuestions.length} Questions
                  </span>
                </div>
                <div className="space-y-3">
                  {catchUpPack.keyQuestions.map((q, idx) => {
                    const isExpanded = Boolean(expandedCatchUpQuestions[idx]);
                    return (
                      <div
                        key={idx}
                        className="rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] overflow-hidden"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedCatchUpQuestions((prev) => ({ ...prev, [idx]: !prev[idx] }))
                          }
                          className="w-full p-3.5 text-left flex items-start justify-between gap-3 hover:bg-[var(--color-surface-hover)] transition-colors"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center space-x-2">
                              <span className="text-[10px] px-2 py-0.5 rounded bg-[#3B82F6]/15 text-[#3B82F6] font-mono font-semibold border border-[#3B82F6]/30">
                                {q.bloomsLevel}
                              </span>
                              <span
                                className={`text-[10px] font-mono px-1.5 py-0.5 rounded font-semibold ${
                                  q.difficulty === 'HARD'
                                    ? 'bg-[#EF4444]/15 text-[#EF4444]'
                                    : q.difficulty === 'MEDIUM'
                                    ? 'bg-[#F59E0B]/15 text-[#F59E0B]'
                                    : 'bg-[#10B981]/15 text-[#10B981]'
                                }`}
                              >
                                {q.difficulty}
                              </span>
                            </div>
                            <p className="text-xs font-semibold text-[var(--color-text-primary)] font-mono">
                              Q{idx + 1}: {q.question}
                            </p>
                          </div>
                          <span className="text-xs font-mono text-[#3B82F6] shrink-0 mt-1">
                            {isExpanded ? 'Hide Solution' : 'View Solution'}
                          </span>
                        </button>
                        {isExpanded && (
                          <div className="p-3.5 border-t border-[var(--color-border)] bg-[var(--color-canvas)]/50 space-y-1.5">
                            <span className="text-[10px] text-[#10B981] font-bold font-mono uppercase tracking-wider block">
                              Model Answer &amp; Proof:
                            </span>
                            <p className="text-xs text-[var(--color-text-primary)] font-sans leading-relaxed">
                              {q.modelAnswer}
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Section 4: Provenance Sources */}
              {catchUpPack.provenanceSources && catchUpPack.provenanceSources.length > 0 && (
                <div className="p-5 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] space-y-3">
                  <span className="text-xs font-medium text-[var(--color-text-secondary)] block font-semibold">
                    Faculty Grounding Sources &amp; Verified Course Materials
                  </span>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {catchUpPack.provenanceSources.map((src, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] flex items-center space-x-2.5 text-xs font-mono"
                      >
                        <ShieldCheck className="h-4 w-4 text-[#10B981] shrink-0" />
                        <div className="truncate">
                          <p className="font-semibold text-[var(--color-text-primary)] truncate">
                            {src.materialTitle}
                          </p>
                          <p className="text-[10px] text-[var(--color-text-secondary)]">
                            Unit {src.unitNumber} • {src.facultyVerified ? 'Faculty Approved' : 'Syllabus Aligned'}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="p-12 text-center rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] space-y-3">
              <p className="text-xs font-mono text-[var(--color-text-secondary)]">
                No Catch-Up Pack loaded for {selectedCourseCode} yet.
              </p>
              <button
                type="button"
                onClick={() => handleLoadCatchUpPack(selectedCourseCode)}
                className="px-4 py-2 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/40 text-purple-300 font-mono text-xs font-semibold transition-colors"
              >
                Synthesize Course Catch-Up Pack
              </button>
            </div>
          )}
        </div>
      )}

      {/* Recovery / Catch-Up Pack Modal */}
      <RecoveryPackModal
        isOpen={isCatchUpModalOpen}
        pack={catchUpPack}
        isLoading={isCatchUpLoading}
        onClose={() => setIsCatchUpModalOpen(false)}
      />
    </div>
  );
}
