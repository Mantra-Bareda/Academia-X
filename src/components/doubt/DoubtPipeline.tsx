import React from 'react';
import {
  FileText,
  Sparkles,
  ArrowUpRight,
  CheckCircle2,
  Check,
  Clock,
  UserCheck,
} from 'lucide-react';
import type { DoubtState } from '../../types';

export interface DoubtPipelineProps {
  state: DoubtState;
  createdAt?: string;
  updatedAt?: string;
  verifiedBy?: string;
  compact?: boolean;
}

interface StepConfig {
  id: DoubtState;
  title: string;
  shortTitle: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  bgColor: string;
  borderColor: string;
  activeColor: string;
}

const STEPS: StepConfig[] = [
  {
    id: 'SUBMITTED',
    title: 'Submitted by Student',
    shortTitle: 'Submitted',
    icon: FileText,
    color: 'text-[var(--color-text-secondary)]',
    bgColor: 'bg-[var(--color-surface-secondary)]',
    borderColor: 'border-[var(--color-border)]',
    activeColor: 'bg-white text-black border-white',
  },
  {
    id: 'AI_DRAFTED',
    title: 'AI Drafted & Grounded',
    shortTitle: 'AI Drafted',
    icon: Sparkles,
    color: 'text-[#3B82F6]',
    bgColor: 'bg-[#3B82F6]/10',
    borderColor: 'border-[#3B82F6]/30',
    activeColor: 'bg-[#3B82F6] text-black border-[#3B82F6]',
  },
  {
    id: 'ESCALATED',
    title: 'Escalated to Faculty',
    shortTitle: 'Escalated',
    icon: ArrowUpRight,
    color: 'text-[#F59E0B]',
    bgColor: 'bg-[#F59E0B]/10',
    borderColor: 'border-[#F59E0B]/30',
    activeColor: 'bg-[#F59E0B] text-black border-[#F59E0B]',
  },
  {
    id: 'VERIFIED_PUBLISHED',
    title: 'Verified & Published to FAQ',
    shortTitle: 'Verified & Published',
    icon: CheckCircle2,
    color: 'text-[#10B981]',
    bgColor: 'bg-[#10B981]/10',
    borderColor: 'border-[#10B981]/30',
    activeColor: 'bg-[#10B981] text-black border-[#10B981]',
  },
];

const STATE_ORDER: Record<DoubtState, number> = {
  SUBMITTED: 0,
  AI_DRAFTED: 1,
  ESCALATED: 2,
  VERIFIED_PUBLISHED: 3,
};

export function DoubtPipeline({
  state,
  createdAt,
  updatedAt,
  verifiedBy,
  compact = false,
}: DoubtPipelineProps) {
  const currentStepIndex = STATE_ORDER[state] ?? 0;

  if (compact) {
    return (
      <div className="flex items-center space-x-1.5" data-testid="doubt-pipeline-compact">
        {STEPS.map((step, index) => {
          const isCompleted = index < currentStepIndex;
          const isCurrent = index === currentStepIndex;

          return (
            <React.Fragment key={step.id}>
              <div
                className={`h-2.5 w-2.5 rounded-full border transition-all ${
                  isCurrent
                    ? step.id === 'SUBMITTED'
                      ? 'bg-white border-white scale-125'
                      : step.id === 'AI_DRAFTED'
                      ? 'bg-[#3B82F6] border-[#3B82F6] scale-125 shadow-sm shadow-[#3B82F6]/50'
                      : step.id === 'ESCALATED'
                      ? 'bg-[#F59E0B] border-[#F59E0B] scale-125 shadow-sm shadow-[#F59E0B]/50'
                      : 'bg-[#10B981] border-[#10B981] scale-125 shadow-sm shadow-[#10B981]/50'
                    : isCompleted
                    ? 'bg-[#10B981] border-[#10B981]'
                    : 'bg-[var(--color-surface-secondary)] border-[var(--color-border)] opacity-40'
                }`}
                title={`${step.shortTitle} ${isCurrent ? '(Current Stage)' : isCompleted ? '(Completed)' : '(Pending)'}`}
              />
              {index < STEPS.length - 1 && (
                <div
                  className={`h-0.5 w-3 sm:w-4 transition-all ${
                    index < currentStepIndex ? 'bg-[#10B981]' : 'bg-[var(--color-border)]'
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
        <span
          className={`ml-2 text-[10px] font-mono font-semibold px-2 py-0.5 rounded border ${
            state === 'VERIFIED_PUBLISHED'
              ? 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30'
              : state === 'ESCALATED'
              ? 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30'
              : state === 'AI_DRAFTED'
              ? 'bg-[#3B82F6]/15 text-[#3B82F6] border-[#3B82F6]/30'
              : 'bg-white/10 text-white border-white/20'
          }`}
        >
          {STEPS[currentStepIndex]?.shortTitle || state}
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-3 p-4 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)]" data-testid="doubt-pipeline">
      <div className="flex items-center justify-between text-xs font-mono">
        <span className="text-[var(--color-text-secondary)] uppercase tracking-wider">
          Smart Doubt Lifecycle Pipeline (USP 5)
        </span>
        <span
          className={`px-2 py-0.5 rounded font-bold border text-[10px] ${
            state === 'VERIFIED_PUBLISHED'
              ? 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30'
              : state === 'ESCALATED'
              ? 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30'
              : state === 'AI_DRAFTED'
              ? 'bg-[#3B82F6]/15 text-[#3B82F6] border-[#3B82F6]/30'
              : 'bg-white/15 text-white border-white/30'
          }`}
        >
          Stage {currentStepIndex + 1} of 4: {STEPS[currentStepIndex]?.shortTitle}
        </span>
      </div>

      {/* 4 sequential status dots connected by a progress track */}
      <div className="relative pt-2 pb-2">
        <div className="grid grid-cols-4 relative z-10">
          {STEPS.map((step, idx) => {
            const isCompleted = idx < currentStepIndex;
            const isCurrent = idx === currentStepIndex;
            const Icon = step.icon;

            return (
              <div key={step.id} className="flex flex-col items-center text-center px-1">
                {/* Dot */}
                <div
                  className={`h-8 w-8 rounded-full border-2 flex items-center justify-center transition-all ${
                    isCurrent
                      ? step.id === 'SUBMITTED'
                        ? 'bg-white text-black border-white ring-4 ring-white/20'
                        : step.id === 'AI_DRAFTED'
                        ? 'bg-[#3B82F6] text-black border-[#3B82F6] ring-4 ring-[#3B82F6]/20'
                        : step.id === 'ESCALATED'
                        ? 'bg-[#F59E0B] text-black border-[#F59E0B] ring-4 ring-[#F59E0B]/20'
                        : 'bg-[#10B981] text-black border-[#10B981] ring-4 ring-[#10B981]/20'
                      : isCompleted
                      ? 'bg-[#10B981] text-black border-[#10B981]'
                      : 'bg-[var(--color-surface-primary)] text-[var(--color-text-secondary)] border-[var(--color-border)] opacity-60'
                  }`}
                >
                  {isCompleted ? (
                    <Check className="h-4 w-4 stroke-[3]" />
                  ) : (
                    <Icon className="h-3.5 w-3.5" />
                  )}
                </div>

                {/* Step Labels */}
                <span
                  className={`mt-2 font-mono text-[11px] font-semibold leading-tight ${
                    isCurrent
                      ? step.id === 'SUBMITTED'
                        ? 'text-white'
                        : step.id === 'AI_DRAFTED'
                        ? 'text-[#3B82F6]'
                        : step.id === 'ESCALATED'
                        ? 'text-[#F59E0B]'
                        : 'text-[#10B981]'
                      : isCompleted
                      ? 'text-[#10B981]'
                      : 'text-[var(--color-text-secondary)] opacity-60'
                  }`}
                >
                  {step.shortTitle}
                </span>

                <span className="text-[9px] text-[var(--color-text-secondary)] font-mono mt-0.5 hidden sm:block">
                  {idx === 0
                    ? 'Instant Log'
                    : idx === 1
                    ? 'Course AI'
                    : idx === 2
                    ? 'Faculty Queue'
                    : 'Class FAQ'}
                </span>
              </div>
            );
          })}
        </div>

        {/* Progress Track Behind Dots */}
        <div className="absolute top-6 left-[12.5%] right-[12.5%] h-0.5 bg-[var(--color-border)] -z-0">
          <div
            className="h-full bg-[#10B981] transition-all duration-300"
            style={{
              width: `${(currentStepIndex / (STEPS.length - 1)) * 100}%`,
            }}
          />
        </div>
      </div>

      {/* Meta footnote */}
      {(createdAt || verifiedBy) && (
        <div className="pt-2 border-t border-[var(--color-border)] flex items-center justify-between text-[10px] font-mono text-[var(--color-text-secondary)]">
          {createdAt && <span>Created: {createdAt}</span>}
          {verifiedBy && state === 'VERIFIED_PUBLISHED' && (
            <span className="text-[#10B981] font-semibold">
              Verified by {verifiedBy}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
