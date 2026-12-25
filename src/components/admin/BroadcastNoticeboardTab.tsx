import React, { useState } from 'react';
import {
  Bell,
  Send,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Users,
  Search,
  MessageSquare,
  Clock,
  Radio,
  FileText,
  RotateCcw,
} from 'lucide-react';
import { AdminService } from '../../services/adminService';
import { useToast } from '../../context/ToastContext';
import type { AppNotification } from '../../types';

interface BroadcastNoticeboardTabProps {
  notifications: AppNotification[];
  isLoading: boolean;
  onBroadcastSuccess: () => void;
}

export function BroadcastNoticeboardTab({
  notifications,
  isLoading,
  onBroadcastSuccess,
}: BroadcastNoticeboardTabProps) {
  const { showToast } = useToast();

  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [targetRole, setTargetRole] = useState<'ALL' | 'STUDENT' | 'FACULTY' | 'HOD'>('ALL');
  const [priority, setPriority] = useState<'NORMAL' | 'URGENT'>('NORMAL');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [lastDispatchedBanner, setLastDispatchedBanner] = useState<{
    title: string;
    priority: string;
    telegramDispatched: boolean;
    telegramError: string | null;
  } | null>(null);

  // Quick Preset Announcements
  const presets = [
    {
      title: 'AICTE Mid-Semester Examination Schedule Announced',
      targetRole: 'STUDENT' as const,
      priority: 'URGENT' as const,
      message:
        'Continuous Internal Evaluation (CIE) Assessment III commences on Monday. Students must verify their hall tickets in the student portal.',
    },
    {
      title: 'Attendance Shortage Advisory (<75% AICTE Threshold)',
      targetRole: 'STUDENT' as const,
      priority: 'URGENT' as const,
      message:
        'Students currently in the condonation or detention zone must generate Closed-Loop Recovery Study Packs and attend makeup lectures immediately.',
    },
    {
      title: 'Faculty Grade Submission Deadline: CIE Marks Register',
      targetRole: 'FACULTY' as const,
      priority: 'NORMAL' as const,
      message:
        'All course coordinators are requested to finalize assignment evaluations and CIE registers before the institutional portal lock.',
    },
    {
      title: 'Institutional Holiday Notice: National Republic Day',
      targetRole: 'ALL' as const,
      priority: 'NORMAL' as const,
      message:
        'The college campus and academic departments will remain closed tomorrow in observance of the national holiday. Normal classes resume the following day.',
    },
  ];

  const applyPreset = (p: typeof presets[0]) => {
    setTitle(p.title);
    setTargetRole(p.targetRole);
    setPriority(p.priority);
    setMessage(p.message);
    showToast(`Loaded announcement template: "${p.title}"`, 'info');
  };

  // Dispatch Broadcast
  const handleDispatchBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) {
      showToast('Please provide both announcement title and message', 'error');
      return;
    }

    setIsSubmitting(true);
    setLastDispatchedBanner(null);

    try {
      const res = await AdminService.broadcastNotification({
        title: title.trim(),
        message: message.trim(),
        targetRole,
        priority,
      });

      setLastDispatchedBanner({
        title: res.notification.title,
        priority: res.notification.priority,
        telegramDispatched: res.telegramDispatched,
        telegramError: res.telegramError,
      });

      showToast(
        `Campus broadcast dispatched (${priority}) ${
          res.telegramDispatched ? 'via Telegram Bot & In-App' : 'to In-App Noticeboard'
        }`,
        'success'
      );

      // Reset form
      setTitle('');
      setMessage('');
      setPriority('NORMAL');
      onBroadcastSuccess();
    } catch (err: any) {
      showToast(err.message || 'Failed to dispatch campus announcement', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Filter past notifications
  const filteredNotifications = notifications.filter((n) => {
    const q = searchQuery.toLowerCase();
    return (
      n.title.toLowerCase().includes(q) ||
      n.message.toLowerCase().includes(q) ||
      n.targetRole.toLowerCase().includes(q)
    );
  });

  return (
    <div data-testid="broadcast-noticeboard-module" className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (7 cols): Broadcast Composer */}
        <div className="lg:col-span-7 space-y-5">
          <div className="p-6 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] space-y-5 shadow-sm">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
              <div className="flex items-center space-x-2 text-[#3B82F6]">
                <Radio className="h-5 w-5 animate-pulse" />
                <h3 className="text-sm font-bold text-[var(--color-text-primary)] font-mono">
                  Campus Announcement &amp; Telegram Dispatch Composer
                </h3>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#3B82F6]/10 border border-[#3B82F6]/20 text-[#3B82F6]">
                @academiax_alerts
              </span>
            </div>

            {/* Success / Status Banner */}
            {lastDispatchedBanner && (
              <div
                data-testid="broadcast-success-banner"
                className="p-3.5 rounded-xl bg-[#10B981]/10 border border-[#10B981]/30 font-mono text-xs space-y-1 animate-fade-in"
              >
                <div className="flex items-center space-x-2 text-[#10B981] font-bold">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Broadcast Dispatched: "{lastDispatchedBanner.title}"</span>
                </div>
                <div className="flex items-center space-x-3 text-[11px] text-[var(--color-text-secondary)]">
                  <span>Priority: <strong className="text-[var(--color-text-primary)]">{lastDispatchedBanner.priority}</strong></span>
                  <span>•</span>
                  <span>
                    Telegram Status:{' '}
                    <strong className={lastDispatchedBanner.telegramDispatched ? 'text-[#10B981]' : 'text-[var(--color-text-secondary)]'}>
                      {lastDispatchedBanner.telegramDispatched ? 'Delivered to Channel' : 'In-App Synchronized'}
                    </strong>
                  </span>
                </div>
              </div>
            )}

            {/* Quick Templates Bar */}
            <div className="space-y-1.5 font-mono text-xs">
              <span className="text-[11px] text-[var(--color-text-secondary)] flex items-center gap-1 font-semibold">
                <Sparkles className="h-3.5 w-3.5 text-[#F59E0B]" />
                Institutional Announcement Presets:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {presets.map((p, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => applyPreset(p)}
                    className="px-2.5 py-1 rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border)] hover:border-[#3B82F6]/40 text-[11px] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-all truncate max-w-[260px]"
                  >
                    {p.title}
                  </button>
                ))}
              </div>
            </div>

            {/* Composer Form */}
            <form onSubmit={handleDispatchBroadcast} className="space-y-4 font-mono text-xs">
              <div className="space-y-1">
                <label className="text-[var(--color-text-secondary)]">
                  Announcement Title *
                </label>
                <input
                  type="text"
                  required
                  data-testid="broadcast-title-input"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. AICTE Odd Semester CIE Assessment Schedule"
                  className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:border-[#3B82F6] outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                {/* Target Audience */}
                <div className="space-y-1">
                  <label className="text-[var(--color-text-secondary)]">Target Audience</label>
                  <select
                    data-testid="broadcast-target-role-select"
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:border-[#3B82F6] outline-none"
                  >
                    <option value="ALL">Entire Campus (All Users)</option>
                    <option value="STUDENT">Students Only</option>
                    <option value="FACULTY">Faculty Members Only</option>
                    <option value="HOD">Department Heads (HOD)</option>
                  </select>
                </div>

                {/* Priority Selector */}
                <div className="space-y-1">
                  <label className="text-[var(--color-text-secondary)]">Urgency Level</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      data-testid="broadcast-priority-normal"
                      onClick={() => setPriority('NORMAL')}
                      className={`py-2 rounded-xl border text-center font-bold text-xs transition-all ${
                        priority === 'NORMAL'
                          ? 'bg-[#3B82F6]/20 border-[#3B82F6] text-[#3B82F6]'
                          : 'bg-[var(--color-surface-secondary)] border-[var(--color-border)] text-[var(--color-text-secondary)]'
                      }`}
                    >
                      NORMAL
                    </button>
                    <button
                      type="button"
                      data-testid="broadcast-priority-urgent"
                      onClick={() => setPriority('URGENT')}
                      className={`py-2 rounded-xl border text-center font-bold text-xs transition-all ${
                        priority === 'URGENT'
                          ? 'bg-[#EF4444]/20 border-[#EF4444] text-[#EF4444] shadow-sm'
                          : 'bg-[var(--color-surface-secondary)] border-[var(--color-border)] text-[var(--color-text-secondary)]'
                      }`}
                    >
                      URGENT ⚡
                    </button>
                  </div>
                </div>
              </div>

              {/* Message Content */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-[var(--color-text-secondary)]">
                    Notification Message Body (Markdown Supported) *
                  </label>
                  <span className={`text-[10px] ${message.length > 3900 ? 'text-[#EF4444]' : 'text-[var(--color-text-muted)]'}`}>
                    {message.length} / 4000 characters
                  </span>
                </div>
                <textarea
                  required
                  rows={5}
                  data-testid="broadcast-message-input"
                  value={message}
                  onChange={(e) => setMessage(e.target.value.slice(0, 4000))}
                  placeholder="Compose official institutional message to dispatch across in-app notification centers and college Telegram alert groups..."
                  className="w-full p-3 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] focus:border-[#3B82F6] outline-none leading-relaxed"
                />
              </div>

              {/* Submit Dispatch */}
              <div className="flex items-center justify-between pt-2 border-t border-[var(--color-border)]">
                <span className="text-[11px] text-[var(--color-text-muted)]">
                  Instant real-time dispatch across all connected sessions
                </span>
                <button
                  type="submit"
                  disabled={isSubmitting || !title.trim() || !message.trim()}
                  data-testid="dispatch-broadcast-btn"
                  className="flex items-center space-x-2 px-6 py-2.5 rounded-xl bg-[#3B82F6] text-black font-bold text-xs font-mono hover:bg-[#3B82F6]/90 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm"
                >
                  <Send className="h-4 w-4" />
                  <span>{isSubmitting ? 'Dispatching...' : 'Dispatch Campus Broadcast'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right Column (5 cols): Past Broadcasts Stream */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-4 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] flex items-center justify-between gap-3 shadow-sm">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[var(--color-text-muted)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search broadcast stream..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] outline-none"
              />
            </div>
            <span className="text-[11px] font-mono text-[var(--color-text-secondary)] whitespace-nowrap">
              {filteredNotifications.length} notices
            </span>
          </div>

          <div
            data-testid="broadcast-history-stream"
            className="space-y-3 max-h-[620px] overflow-y-auto pr-1"
          >
            {filteredNotifications.length === 0 ? (
              <div className="p-8 text-center rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] text-[var(--color-text-secondary)] font-mono text-xs">
                <Bell className="h-6 w-6 mx-auto mb-2 text-[var(--color-text-muted)]" />
                <span>No campus broadcast notifications found</span>
              </div>
            ) : (
              filteredNotifications.map((notif) => (
                <div
                  key={notif.id}
                  data-testid={`broadcast-card-${notif.id}`}
                  className="p-4 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] space-y-2.5 shadow-sm hover:border-[var(--color-border-hover)] transition-all font-mono text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        notif.priority === 'URGENT'
                          ? 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30'
                          : 'bg-[#3B82F6]/15 text-[#3B82F6] border-[#3B82F6]/30'
                      }`}
                    >
                      {notif.priority}
                    </span>
                    <span className="text-[10px] text-[var(--color-text-muted)] flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {notif.createdAt}
                    </span>
                  </div>

                  <h5 className="font-bold text-sm text-[var(--color-text-primary)] leading-tight">
                    {notif.title}
                  </h5>

                  <p className="text-[11px] text-[var(--color-text-secondary)] leading-relaxed">
                    {notif.message}
                  </p>

                  <div className="flex items-center justify-between pt-2 border-t border-[var(--color-border)]/60 text-[10px] text-[var(--color-text-muted)]">
                    <span className="flex items-center gap-1">
                      <Users className="h-3 w-3 text-[#10B981]" />
                      Audience: <strong className="text-[var(--color-text-primary)]">{notif.targetRole}</strong>
                    </span>
                    <span className="text-[#3B82F6]">In-App + Telegram</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
