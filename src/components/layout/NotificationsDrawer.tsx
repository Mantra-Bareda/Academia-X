import React, { useState } from 'react';
import { X, Bell, AlertTriangle, CheckCircle2, Info, CheckCheck } from 'lucide-react';
import type { AppNotification } from '../../types';

interface NotificationsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-001',
    title: 'AICTE Attendance Shortage Alert',
    message: 'Attendance shortage detected in CS501 (72.41%). 3 consecutive lectures required to avoid detention.',
    targetRole: 'STUDENT',
    priority: 'URGENT',
    createdAt: '10 mins ago',
  },
  {
    id: 'notif-002',
    title: 'Continuous Internal Evaluation (CIE) II',
    message: 'Mid-term assessment dates posted for B.Tech Semester V. Bloom L1-L6 structured papers finalized.',
    targetRole: 'ALL',
    priority: 'NORMAL',
    createdAt: '2 hours ago',
  },
  {
    id: 'notif-003',
    title: 'Tuition Fee Payment Reminder',
    message: 'Semester V fee payment window is open. Total due: ₹52,000 INR with online challan generation.',
    targetRole: 'STUDENT',
    priority: 'URGENT',
    createdAt: 'Yesterday',
  },
  {
    id: 'notif-004',
    title: 'Course AI Materials Indexed',
    message: "Prof. Verma uploaded Unit 3 Sequence Modeling lecture notes with 'Approved for AI' provenance flag.",
    targetRole: 'ALL',
    priority: 'NORMAL',
    createdAt: '2 days ago',
  },
];

export function NotificationsDrawer({ isOpen, onClose }: NotificationsDrawerProps) {
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);
  const [readIds, setReadIds] = useState<Set<string>>(new Set());

  if (!isOpen) return null;

  const markAllRead = () => {
    setReadIds(new Set(notifications.map((n) => n.id)));
  };

  const toggleRead = (id: string) => {
    setReadIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 bg-[var(--color-surface-primary)] transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[var(--color-surface-primary)] border-l border-[var(--color-border)] shadow-2xl flex flex-col justify-between">
          {/* Drawer Header */}
          <div className="p-5 border-b border-[var(--color-border)] flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="p-2 rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[#3B82F6]">
                <Bell className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[var(--color-text-primary)] font-mono">
                  Campus Notifications
                </h2>
                <p className="text-[10px] text-[var(--color-text-secondary)] font-mono">
                  {notifications.length - readIds.size} Unread Alerts
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={markAllRead}
                className="p-1.5 rounded-lg text-xs font-mono text-[var(--color-text-secondary)] hover:text-[#10B981] transition-colors"
                title="Mark all as read"
              >
                <CheckCheck className="h-4 w-4" />
              </button>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
                aria-label="Close Notifications"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Notifications List */}
          <div className="p-4 overflow-y-auto space-y-3 flex-1 font-mono text-xs">
            {notifications.map((notif) => {
              const isRead = readIds.has(notif.id);
              const isUrgent = notif.priority === 'URGENT';

              return (
                <div
                  key={notif.id}
                  onClick={() => toggleRead(notif.id)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                    isRead
                      ? 'bg-[var(--color-surface-secondary)]/40 border-[var(--color-border)] opacity-60'
                      : isUrgent
                      ? 'bg-[#EF4444]/10 border-[#EF4444]/30 shadow-sm'
                      : 'bg-[var(--color-surface-secondary)] border-[var(--color-border)] shadow-sm'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                        isUrgent
                          ? 'bg-[#EF4444]/20 text-[#EF4444]'
                          : 'bg-[#3B82F6]/20 text-[#3B82F6]'
                      }`}
                    >
                      {notif.priority}
                    </span>
                    <span className="text-[10px] text-[var(--color-text-muted)]">
                      {notif.createdAt}
                    </span>
                  </div>

                  <h3 className="font-bold text-[var(--color-text-primary)] font-sans text-xs">
                    {notif.title}
                  </h3>
                  <p className="text-[11px] text-[var(--color-text-secondary)] font-sans mt-1 leading-relaxed">
                    {notif.message}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Drawer Footer */}
          <div className="p-4 border-t border-[var(--color-border)] bg-[var(--color-surface-secondary)]/30 flex items-center justify-between text-xs font-mono text-[var(--color-text-muted)]">
            <span>Dispatched via Telegram Bot &amp; App</span>
            <button
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border)] hover:bg-[var(--color-surface-hover)] text-[var(--color-text-primary)] transition-colors"
            >
              Dismiss
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
