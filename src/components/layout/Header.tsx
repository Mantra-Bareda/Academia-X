import React, { useState } from 'react';
import {
  Menu,
  Sun,
  Moon,
  Search,
  Bell,
  ChevronDown,
  Check,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import type { UserRole } from '../../types';

interface HeaderProps {
  breadcrumbs: string[];
  onOpenMobileMenu: () => void;
  onOpenCommandBar: () => void;
  onOpenNotifications: () => void;
  unreadNotificationsCount?: number;
}

interface RoleConfig {
  label: string;
  dotColor: string;
}

export function Header({
  breadcrumbs,
  onOpenMobileMenu,
  onOpenCommandBar,
  onOpenNotifications,
  unreadNotificationsCount = 3,
}: HeaderProps) {
  const { user, switchRole } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);

  const role: UserRole = user?.role || 'STUDENT';

  const roleConfig: Record<UserRole, RoleConfig> = {
    STUDENT: {
      label: 'Student',
      dotColor: 'bg-[#10B981]',
    },
    FACULTY: {
      label: 'Faculty',
      dotColor: 'bg-[#3B82F6]',
    },
    HOD: {
      label: 'HOD',
      dotColor: 'bg-[#F59E0B]',
    },
    ADMINISTRATOR: {
      label: 'Administrator',
      dotColor: 'bg-[#F43F5E]',
    },
    STAFF: {
      label: 'Staff Member',
      dotColor: 'bg-[#8B5CF6]',
    },
  };

  const allRoles: UserRole[] = ['STUDENT', 'FACULTY', 'HOD', 'ADMINISTRATOR', 'STAFF'];

  return (
    <header className="h-16 px-4 sm:px-6 bg-[var(--color-surface-primary)] border-b border-[var(--color-border)] sticky top-0 z-30 flex items-center justify-between transition-colors duration-150">
      {/* Left: Mobile Toggle & Breadcrumbs */}
      <div className="flex items-center space-x-3 min-w-0">
        <button
          onClick={onOpenMobileMenu}
          className="p-2 rounded-[8px] bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-hover)] lg:hidden transition-colors duration-150 shrink-0"
          aria-label="Open navigation menu"
        >
          <Menu className="h-4 w-4" />
        </button>

        {/* Clean Breadcrumbs */}
        <nav
          aria-label="Breadcrumbs"
          className="flex items-center space-x-2 text-xs text-[var(--color-text-secondary)] overflow-x-auto whitespace-nowrap min-w-0"
        >
          {breadcrumbs.map((crumb, idx) => {
            const isLast = idx === breadcrumbs.length - 1;
            return (
              <React.Fragment key={`${crumb}-${idx}`}>
                {idx > 0 && (
                  <span className="text-[var(--color-text-muted)] select-none">
                    /
                  </span>
                )}
                <span
                  className={
                    isLast
                      ? 'text-[var(--color-text-primary)] font-medium truncate'
                      : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors duration-150 truncate'
                  }
                >
                  {crumb}
                </span>
              </React.Fragment>
            );
          })}
        </nav>
      </div>

      {/* Right: Understated Command Bar trigger, Theme Toggle, Notifications, Role Switcher */}
      <div className="flex items-center space-x-2 sm:space-x-3 shrink-0">
        {/* Understated Ctrl+K Command Palette Trigger Button */}
        <button
          id="command-bar-trigger-btn"
          onClick={onOpenCommandBar}
          className="flex items-center space-x-2.5 px-3 py-1.5 rounded-[8px] bg-[var(--color-surface-secondary)] border border-[var(--color-border)] hover:border-slate-400/40 dark:hover:border-slate-600/50 text-xs text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-all duration-150 shadow-sm"
          title="Search or jump to (Ctrl+K)"
        >
          <Search className="h-3.5 w-3.5 text-[var(--color-text-muted)] shrink-0" />
          <span className="hidden md:inline font-normal">Search or command...</span>
          <kbd className="px-1.5 py-0.5 rounded-[6px] bg-[var(--color-surface-primary)] border border-[var(--color-border)] text-[10px] font-mono text-[var(--color-text-muted)] shadow-[0_1px_1px_rgba(0,0,0,0.04)]">
            Ctrl+K
          </kbd>
        </button>

        {/* Smooth Theme Toggle Button */}
        <button
          id="theme-toggle-btn"
          onClick={toggleTheme}
          className="p-2 rounded-[8px] bg-[var(--color-surface-secondary)] border border-[var(--color-border)] hover:bg-[var(--color-surface-hover)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-all duration-150 shadow-sm"
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4 text-[#F59E0B] transition-transform duration-150 hover:rotate-12" />
          ) : (
            <Moon className="h-4 w-4 text-[#3B82F6] transition-transform duration-150 hover:-rotate-12" />
          )}
        </button>

        {/* Notifications Trigger */}
        <button
          id="notifications-trigger-btn"
          onClick={onOpenNotifications}
          className="relative p-2 rounded-[8px] bg-[var(--color-surface-secondary)] border border-[var(--color-border)] hover:bg-[var(--color-surface-hover)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-all duration-150 shadow-sm"
          title="Notifications and alerts"
          aria-label="Notifications and alerts"
        >
          <Bell className="h-4 w-4 text-[var(--color-text-secondary)]" />
          {unreadNotificationsCount > 0 && (
            <span className="absolute -top-1 -right-1 h-4 min-w-[16px] px-1 rounded-full bg-[#F43F5E] text-[10px] font-mono font-medium text-white flex items-center justify-center border-2 border-[var(--color-surface-primary)]">
              {unreadNotificationsCount}
            </span>
          )}
        </button>

        {/* Clean Role Switcher Dropdown */}
        <div className="relative">
          <button
            onClick={() => setRoleMenuOpen(!roleMenuOpen)}
            className="flex items-center space-x-2 px-2.5 py-1.5 rounded-[8px] bg-[var(--color-surface-secondary)] border border-[var(--color-border)] hover:border-slate-400/40 dark:hover:border-slate-600/50 text-xs font-medium text-[var(--color-text-primary)] transition-all duration-150 shadow-sm"
            title="Switch simulated role persona"
          >
            <span
              className={`h-2 w-2 rounded-full shrink-0 ${
                roleConfig[role]?.dotColor || 'bg-[#3B82F6]'
              }`}
            />
            <span>{roleConfig[role]?.label || role}</span>
            <ChevronDown
              className={`h-3 w-3 text-[var(--color-text-muted)] transition-transform duration-150 ${
                roleMenuOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {roleMenuOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setRoleMenuOpen(false)}
              />
              <div className="absolute right-0 mt-2 w-52 rounded-[12px] bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-xl z-50 p-1.5 space-y-1">
                <div className="px-2.5 py-1.5 text-[12px] font-medium text-[var(--color-text-muted)] border-b border-[var(--color-border)]/60 mb-1">
                  Switch role persona
                </div>
                {allRoles.map((r) => {
                  const isSelected = r === role;
                  return (
                    <button
                      key={r}
                      onClick={() => {
                        switchRole(r);
                        setRoleMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-[8px] text-xs transition-colors duration-150 text-left ${
                        isSelected
                          ? 'bg-[var(--color-surface-secondary)] font-medium text-[var(--color-text-primary)] shadow-sm'
                          : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-hover)]'
                      }`}
                    >
                      <div className="flex items-center space-x-2">
                        <span
                          className={`h-1.5 w-1.5 rounded-full shrink-0 ${
                            roleConfig[r]?.dotColor || 'bg-[#3B82F6]'
                          }`}
                        />
                        <span>{roleConfig[r]?.label || r}</span>
                      </div>
                      {isSelected && (
                        <Check className="h-3.5 w-3.5 text-[#3B82F6] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
