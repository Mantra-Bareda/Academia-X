import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  Cpu,
  Sparkles,
  BookOpen,
  User,
  ShieldCheck,
  Award,
  Layers,
  ArrowRight,
  X,
  Command,
  FileCode,
  Settings,
  HelpCircle,
} from 'lucide-react';

export interface CommandItem {
  id: string;
  category: 'Navigation' | 'Courses' | 'Students & Faculty' | 'AI Tools & Actions';
  title: string;
  subtitle: string;
  shortcut?: string;
  icon: React.ComponentType<{ className?: string }>;
  action: () => void;
}

interface AICommandBarProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateSection?: (section: string) => void;
  onTriggerAction?: (actionId: string) => void;
}

export function AICommandBar({
  isOpen,
  onClose,
  onNavigateSection,
  onTriggerAction,
}: AICommandBarProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Command items database
  const allCommands: CommandItem[] = [
    // AI Actions
    {
      id: 'action-provenance',
      category: 'AI Tools & Actions',
      title: 'Inspect Course AI Provenance Pills',
      subtitle: "Verify faculty-approved syllabus citations (Prof. Verma Unit 3)",
      shortcut: 'USP 2',
      icon: Sparkles,
      action: () => onTriggerAction?.('open-provenance'),
    },
    {
      id: 'action-bloom-exam',
      category: 'AI Tools & Actions',
      title: "Generate Balanced Bloom Matrix Exam",
      subtitle: '50-mark exam with 3 synced tabs (Paper, Scheme, Model Answers)',
      shortcut: 'USP 4',
      icon: Award,
      action: () => {
        onNavigateSection?.('bloom');
        onTriggerAction?.('generate-bloom');
      },
    },
    {
      id: 'action-recovery-pack',
      category: 'AI Tools & Actions',
      title: 'Launch Closed-Loop Recovery Study Pack',
      subtitle: 'Targeted notes & formulas for CS501 attendance shortage',
      shortcut: 'USP 1',
      icon: ShieldCheck,
      action: () => onTriggerAction?.('open-recovery'),
    },
    {
      id: 'action-rubric-evaluator',
      category: 'AI Tools & Actions',
      title: 'Open Split-Screen Rubric Evaluator',
      subtitle: 'Evaluate PyTorch ResNet-18 submission with AI suggestions & overrides',
      shortcut: 'USP 3',
      icon: FileCode,
      action: () => onNavigateSection?.('evaluator'),
    },
    {
      id: 'nav-ai-studio',
      category: 'AI Tools & Actions',
      title: 'Open Student AI Studio',
      subtitle: 'AI Tutor, Notes Generator & Practice Question Engine',
      shortcut: 'G S',
      icon: Sparkles,
      action: () => onNavigateSection?.('ai-studio'),
    },
    {
      id: 'nav-doubts',
      category: 'AI Tools & Actions',
      title: 'Go to Smart Doubt Pipeline & FAQ',
      subtitle: '4-stage lifecycle tracker, faculty escalation & class FAQ',
      shortcut: 'G D',
      icon: HelpCircle,
      action: () => onNavigateSection?.('doubts'),
    },
    // Navigation
    {
      id: 'nav-overview',
      category: 'Navigation',
      title: 'Go to Academic Overview Dashboard',
      subtitle: 'Main role dashboard & telemetry overview',
      shortcut: 'G O',
      icon: Layers,
      action: () => onNavigateSection?.('overview'),
    },
    {
      id: 'nav-attendance',
      category: 'Navigation',
      title: 'Go to Attendance Telemetry & Simulator',
      subtitle: 'Subject-wise 75% AICTE threshold tracker & bunks calculator',
      shortcut: 'G A',
      icon: ShieldCheck,
      action: () => onNavigateSection?.('attendance'),
    },
    {
      id: 'nav-risk-radar',
      category: 'Navigation',
      title: 'Go to Predictive At-Risk Student Radar',
      subtitle: 'HOD Composite risk score & 14-day velocity trajectory',
      shortcut: 'G R',
      icon: Layers,
      action: () => onNavigateSection?.('risk-radar'),
    },
    {
      id: 'nav-policies',
      category: 'Navigation',
      title: 'Go to Institutional Policies',
      subtitle: 'Configure 75% attendance threshold & 65% condonation floor',
      shortcut: 'G P',
      icon: Settings,
      action: () => onNavigateSection?.('policies'),
    },
    // Courses
    {
      id: 'course-cs501',
      category: 'Courses',
      title: 'CS501 - Deep Learning & Neural Architectures',
      subtitle: '4 Credits • Dr. Radhika Nair • Sem V • 5 Units Indexed',
      shortcut: 'CS501',
      icon: BookOpen,
      action: () => {
        onNavigateSection?.('courses');
        onTriggerAction?.('select-course-cs501');
      },
    },
    {
      id: 'course-cs502',
      category: 'Courses',
      title: 'CS502 - Design & Analysis of Algorithms',
      subtitle: '4 Credits • Dr. P. K. Sen • Sem V',
      shortcut: 'CS502',
      icon: BookOpen,
      action: () => onNavigateSection?.('courses'),
    },
    {
      id: 'course-cs503',
      category: 'Courses',
      title: 'CS503 - Database Engineering & Distributed Systems',
      subtitle: '4 Credits • Dr. A. V. Rao • Sem V',
      shortcut: 'CS503',
      icon: BookOpen,
      action: () => onNavigateSection?.('courses'),
    },
    // Students & Faculty
    {
      id: 'user-aryan',
      category: 'Students & Faculty',
      title: 'Aryan Sharma (25ENG3CAI1025)',
      subtitle: 'Student • Sem V CSE-AI • CS501 Shortage (72.41%)',
      shortcut: 'STUDENT',
      icon: User,
      action: () => {
        onNavigateSection?.('attendance');
      },
    },
    {
      id: 'user-radhika',
      category: 'Students & Faculty',
      title: 'Dr. Radhika Nair (FAC-CSE-042)',
      subtitle: 'Faculty • Associate Professor CSE • CS501 Lead',
      shortcut: 'FACULTY',
      icon: User,
      action: () => onNavigateSection?.('evaluator'),
    },
  ];

  // Filter commands
  const filteredCommands = allCommands.filter((cmd) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      cmd.title.toLowerCase().includes(q) ||
      cmd.subtitle.toLowerCase().includes(q) ||
      cmd.category.toLowerCase().includes(q) ||
      (cmd.shortcut && cmd.shortcut.toLowerCase().includes(q))
    );
  });

  // Reset selected index when query changes
  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  // Auto-focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    } else {
      setQuery('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  // Global Ctrl+K / Cmd+K and Esc listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) {
          onClose();
        } else {
          // Open handled by parent or state
        }
      } else if (e.key === 'Escape' && isOpen) {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Keyboard navigation within command bar
  const handleInputKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, filteredCommands.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) =>
        prev <= 0 ? Math.max(0, filteredCommands.length - 1) : prev - 1
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredCommands[selectedIndex]) {
        filteredCommands[selectedIndex].action();
        onClose();
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div
      id="command-bar-modal"
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/75 bg-[var(--color-surface-primary)] animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[75vh]">
        {/* Top Input Bar */}
        <div className="p-4 border-b border-[var(--color-border)] flex items-center space-x-3 bg-[var(--color-surface-primary)]">
          <Search className="h-5 w-5 text-[#3B82F6] shrink-0" />
          <input
            ref={inputRef}
            id="command-bar-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="Type a command or search students, courses, AI tools... (Esc to exit)"
            className="w-full bg-transparent text-sm font-mono text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] focus:outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 rounded text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <button
            onClick={onClose}
            className="px-2 py-1 rounded bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[10px] font-mono text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
          >
            ESC
          </button>
        </div>

        {/* Results List */}
        <div className="p-2 overflow-y-auto flex-1 space-y-1 font-mono text-xs">
          {filteredCommands.length === 0 ? (
            <div className="p-8 text-center text-[var(--color-text-muted)] space-y-2">
              <p>No commands or entities matched "{query}"</p>
              <p className="text-[11px]">Try searching for "CS501", "Aryan", "Bloom", or "Attendance"</p>
            </div>
          ) : (
            filteredCommands.map((item, index) => {
              const isSelected = index === selectedIndex;
              const Icon = item.icon;

              return (
                <div
                  key={item.id}
                  onClick={() => {
                    item.action();
                    onClose();
                  }}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={`px-3.5 py-2.5 rounded-xl flex items-center justify-between cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-[var(--color-surface-secondary)] border border-[#3B82F6]/40 text-[var(--color-text-primary)]'
                      : 'hover:bg-[var(--color-surface-secondary)]/50 text-[var(--color-text-secondary)] border border-transparent'
                  }`}
                >
                  <div className="flex items-center space-x-3 truncate">
                    <div
                      className={`p-2 rounded-lg shrink-0 ${
                        isSelected
                          ? 'bg-[#3B82F6]/20 text-[#3B82F6]'
                          : 'bg-[var(--color-canvas)] text-[var(--color-text-muted)]'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="truncate">
                      <div className="flex items-center space-x-2">
                        <span className="font-semibold text-[var(--color-text-primary)] font-sans text-xs">
                          {item.title}
                        </span>
                        <span className="text-[10px] font-mono text-[var(--color-text-muted)]">
                          [{item.category}]
                        </span>
                      </div>
                      <p className="text-[11px] text-[var(--color-text-secondary)] truncate">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>

                  {item.shortcut && (
                    <span className="px-2 py-0.5 rounded bg-[var(--color-canvas)] border border-[var(--color-border)] text-[10px] font-mono text-[#10B981] shrink-0 ml-3">
                      {item.shortcut}
                    </span>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Bottom Helper Bar */}
        <div className="p-3 border-t border-[var(--color-border)] bg-[var(--color-surface-secondary)]/30 flex items-center justify-between text-[11px] font-mono text-[var(--color-text-muted)]">
          <div className="flex items-center space-x-3">
            <span>↑↓ Navigate</span>
            <span>↵ Select</span>
            <span>Esc Close</span>
          </div>
          <span className="text-[#3B82F6]">Global AI Quick Dispatch</span>
        </div>
      </div>
    </div>
  );
}
