import React from 'react';
import {
  Cpu,
  LayoutDashboard,
  ShieldCheck,
  BookOpen,
  Award,
  Receipt,
  HelpCircle,
  Sparkles,
  UserCheck,
  Sliders,
  FileCode,
  BookMarked,
  ShieldAlert,
  Layers,
  Users,
  FileText,
  UploadCloud,
  Settings,
  Bell,
  LogOut,
  X,
  ChevronRight,
  Calendar,
  Home,
  Building2,
  Briefcase,
  Compass,
  GraduationCap,
  Key,
  Activity,
  HeartHandshake,
  FileCheck,
  BarChart3,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import type { UserRole } from '../../types';

interface SidebarProps {
  activeSection: string;
  onSelectSection: (section: string) => void;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  badgeTone?: 'neutral' | 'accent' | 'warning' | 'danger';
}

interface NavGroup {
  title?: string;
  items: NavItem[];
}

export function Sidebar({
  activeSection,
  onSelectSection,
  isMobileOpen = false,
  onCloseMobile,
}: SidebarProps) {
  const { user, logout } = useAuth();
  const role: UserRole = user?.role || 'STUDENT';

  const roleNavGroups: Record<UserRole, NavGroup[]> = {
    STUDENT: [
      {
        title: 'Academics',
        items: [
          { id: 'overview', label: 'Academic overview', icon: LayoutDashboard },
          { id: 'tests', label: 'Tests & quizzes', icon: FileCheck },
          { id: 'study-hub', label: 'Study notes & practice', icon: BookMarked },
          { id: 'pathway', label: 'Degree pathway & ABC', icon: Compass },
          { id: 'timetable', label: 'Weekly timetable', icon: Calendar },
          { id: 'courses', label: 'Courses & syllabus', icon: BookOpen },
          { id: 'assignments', label: 'Assignments', icon: FileText },
          { id: 'exams', label: 'Exams & hall ticket', icon: Calendar },
          { id: 'results', label: 'Marks & transcripts', icon: Award },
          { id: 'attendance', label: 'Attendance telemetry', icon: ShieldCheck },
        ],
      },
      {
        title: 'Services & campus',
        items: [
          { id: 'welfare-wallet', label: 'Emergency relief & wallet', icon: HeartHandshake },
          { id: 'placement', label: 'Placements & alumni', icon: Briefcase },
          { id: 'campus-services', label: 'Campus services & living', icon: Home },
          { id: 'fees', label: 'Fee ledger', icon: Receipt },
          { id: 'certificates', label: 'Certificates & vault', icon: ShieldCheck },
          { id: 'doubts', label: 'Doubts & academic tutor', icon: HelpCircle },
        ],
      },
      {
        title: 'AI learning',
        items: [
          { id: 'ai-studio', label: 'AI learning studio', icon: Sparkles },
        ],
      },
    ],
    FACULTY: [
      {
        title: 'Core teaching',
        items: [
          { id: 'overview', label: 'Course orchestration', icon: LayoutDashboard },
          { id: 'test-manager', label: 'Test & quiz manager', icon: FileCheck },
          { id: 'study-hub', label: 'Unit notes & question bank', icon: BookMarked },
          { id: 'timetable', label: 'Faculty timetable', icon: Calendar },
          { id: 'attendance', label: 'Fast attendance', icon: UserCheck },
          { id: 'cie', label: 'CIE marks register', icon: Sliders },
        ],
      },
      {
        title: 'Evaluation & curriculum',
        items: [
          { id: 'sentinel-workload', label: 'Workload & PBAS dossier', icon: Activity },
          { id: 'exam-vault', label: 'Exam paper vault', icon: Key },
          { id: 'obe-ledger', label: 'OBE & NBA ledger', icon: GraduationCap },
          { id: 'evaluator', label: 'Rubric evaluator', icon: FileCode },
          { id: 'bloom', label: "Bloom's matrix builder", icon: Award },
          { id: 'resources', label: 'Resource & AI index', icon: BookMarked },
          { id: 'doubts', label: 'Doubt verification', icon: HelpCircle },
        ],
      },
    ],
    HOD: [
      {
        title: 'Department intelligence',
        items: [
          { id: 'overview', label: 'Department intelligence', icon: LayoutDashboard },
          { id: 'test-analytics', label: 'Test & notes analytics', icon: BarChart3 },
          { id: 'users', label: 'Faculty & staff accounts', icon: Users },
          { id: 'welfare-arbiter', label: 'Welfare & campus vouchers', icon: HeartHandshake },
          { id: 'sentinel-workload', label: 'Retention & workload', icon: Activity },
          { id: 'exam-vault', label: 'Exam paper vault', icon: Key },
          { id: 'obe-ledger', label: 'OBE & accreditation ledger', icon: GraduationCap },
          { id: 'placement', label: 'Placement & corporate', icon: Briefcase },
          { id: 'campus-services', label: 'Campus facilities & ops', icon: Building2 },
          { id: 'certificates', label: 'Certificate approvals', icon: Award },
          { id: 'finance', label: 'Department finance & dues', icon: Receipt },
          { id: 'timetable', label: 'Department timetable', icon: Calendar },
          { id: 'admissions', label: 'Admissions & vacancies', icon: UserCheck },
          { id: 'risk-radar', label: 'Predictive risk radar', icon: ShieldAlert },
          { id: 'syllabus', label: 'Syllabus coverage', icon: Layers },
          { id: 'cohorts', label: 'Cohort comparison', icon: Users },
          { id: 'interventions', label: 'Counseling logs', icon: FileText },
        ],
      },
    ],
    ADMINISTRATOR: [
      {
        title: 'Institutional control',
        items: [
          { id: 'overview', label: 'Institutional console', icon: LayoutDashboard },
          { id: 'test-analytics', label: 'Test & notes analytics', icon: BarChart3 },
          { id: 'welfare-arbiter', label: 'Welfare & voucher arbiter', icon: HeartHandshake },
          { id: 'sentinel-workload', label: 'Retention & workload', icon: Activity },
          { id: 'exam-vault', label: 'Exam paper vault', icon: Key },
          { id: 'obe-ledger', label: 'OBE & accreditation ledger', icon: GraduationCap },
          { id: 'placement', label: 'Placement operations', icon: Briefcase },
          { id: 'campus-services', label: 'Campus facilities command', icon: Building2 },
          { id: 'certificates', label: 'Certificate authority & vault', icon: ShieldCheck },
          { id: 'finance', label: 'Financial hub & ERP', icon: Receipt },
          { id: 'admissions', label: 'Admissions & enrollment', icon: UserCheck },
          { id: 'timetable', label: 'Master timetable & rooms', icon: Calendar },
          { id: 'users', label: 'User roster management', icon: Users },
          { id: 'csv-import', label: 'Bulk roster import', icon: UploadCloud },
          { id: 'curriculum', label: 'Curriculum & units', icon: BookOpen },
          { id: 'policies', label: 'Institutional policies', icon: Settings },
          { id: 'broadcasts', label: 'Campus broadcasts', icon: Bell },
        ],
      },
    ],
    STAFF: [
      {
        title: 'Assigned modules',
        items: [
          ...(user?.permissions?.includes('CAN_MANAGE_PLACEMENTS') ? [{ id: 'placement', label: 'Placement & drives desk', icon: Briefcase }] : []),
          ...(user?.permissions?.includes('CAN_MANAGE_FEES') ? [{ id: 'finance', label: 'Finance & accounts desk', icon: Receipt }] : []),
          ...(user?.permissions?.includes('CAN_MANAGE_HOSTEL_MESS') ? [{ id: 'campus-services', label: 'Hostel & campus living', icon: Building2 }] : []),
          ...(user?.permissions?.includes('CAN_MANAGE_ADMISSIONS') ? [{ id: 'admissions', label: 'Admissions desk', icon: UserCheck }] : []),
          ...(user?.permissions?.includes('CAN_MANAGE_CERTIFICATES') ? [{ id: 'certificates', label: 'Certificate issuing desk', icon: ShieldCheck }] : []),
        ],
      },
    ],
  };

  // If faculty has functional permissions, append special responsibilities group
  const facultySpecialGroup: NavGroup | null =
    role === 'FACULTY' && user?.permissions && user.permissions.length > 0
      ? {
          title: 'Special responsibilities',
          items: [
            ...(user.permissions.includes('CAN_MANAGE_PLACEMENTS') ? [{ id: 'placement', label: 'Placement & drives desk', icon: Briefcase }] : []),
            ...(user.permissions.includes('CAN_MANAGE_FEES') ? [{ id: 'finance', label: 'Finance & accounts desk', icon: Receipt }] : []),
            ...(user.permissions.includes('CAN_MANAGE_HOSTEL_MESS') ? [{ id: 'campus-services', label: 'Hostel & campus living', icon: Building2 }] : []),
            ...(user.permissions.includes('CAN_MANAGE_ADMISSIONS') ? [{ id: 'admissions', label: 'Admissions desk', icon: UserCheck }] : []),
            ...(user.permissions.includes('CAN_MANAGE_CERTIFICATES') ? [{ id: 'certificates', label: 'Certificate issuing desk', icon: ShieldCheck }] : []),
          ],
        }
      : null;

  const baseNavGroups = roleNavGroups[role] || roleNavGroups.STUDENT;
  const navGroups = facultySpecialGroup ? [...baseNavGroups, facultySpecialGroup] : baseNavGroups;

  const roleBadgeStyles: Record<UserRole, { label: string; style: string }> = {
    STUDENT: {
      label: 'Student',
      style: 'bg-[#10B981]/10 text-[#10B981] border-[#10B981]/25',
    },
    FACULTY: {
      label: 'Faculty',
      style: 'bg-[#3B82F6]/10 text-[#3B82F6] border-[#3B82F6]/25',
    },
    HOD: {
      label: 'HOD',
      style: 'bg-[#F59E0B]/10 text-[#F59E0B] border-[#F59E0B]/25',
    },
    ADMINISTRATOR: {
      label: 'Admin',
      style: 'bg-[#F43F5E]/10 text-[#F43F5E] border-[#F43F5E]/25',
    },
    STAFF: {
      label: user?.designation || 'Specialist Staff',
      style: 'bg-[#8B5CF6]/10 text-[#8B5CF6] border-[#8B5CF6]/25',
    },
  };

  const getBadgeClass = (tone?: string) => {
    switch (tone) {
      case 'danger':
        return 'bg-[#F43F5E]/10 text-[#F43F5E] border border-[#F43F5E]/25';
      case 'warning':
        return 'bg-[#F59E0B]/10 text-[#F59E0B] border border-[#F59E0B]/25';
      case 'accent':
        return 'bg-[#3B82F6]/10 text-[#3B82F6] border border-[#3B82F6]/25';
      default:
        return 'bg-[var(--color-surface-hover)] text-[var(--color-text-secondary)] border border-[var(--color-border)]';
    }
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-slate-950/60 bg-[var(--color-surface-primary)] lg:hidden transition-opacity duration-150"
        />
      )}

      {/* 256px Tactile Sidebar */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-[var(--color-surface-primary)] border-r border-[var(--color-border)] flex flex-col justify-between transition-transform duration-150 ease-out lg:translate-x-0 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Top Header & Navigation Container */}
        <div className="flex flex-col flex-1 min-h-0">
          {/* Header Branding */}
          <div className="h-16 px-4 border-b border-[var(--color-border)] flex items-center justify-between shrink-0">
            <div className="flex items-center space-x-3">
              <div className="h-8 w-8 rounded-[8px] bg-[#3B82F6]/10 border border-[#3B82F6]/20 flex items-center justify-center text-[#3B82F6] shadow-sm shrink-0">
                <Cpu className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center space-x-1.5">
                  <span className="font-semibold text-sm tracking-tight text-[var(--color-text-primary)]">
                    AcademiaX
                  </span>
                  <span className="rounded-[6px] px-1.5 py-0.2 text-[10px] font-mono font-medium bg-[#3B82F6]/10 border border-[#3B82F6]/20 text-[#3B82F6]">
                    Core
                  </span>
                </div>
                <p className="text-[11px] text-[var(--color-text-secondary)] leading-none mt-0.5">
                  Academic operations
                </p>
              </div>
            </div>

            {/* Mobile close button */}
            <button
              onClick={onCloseMobile}
              className="p-1.5 rounded-[8px] hover:bg-[var(--color-surface-hover)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors duration-150 lg:hidden"
              aria-label="Close navigation sidebar"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Current Workspace Strip */}
          <div className="px-4 py-2.5 border-b border-[var(--color-border)] bg-[var(--color-surface-secondary)]/30 flex items-center justify-between shrink-0">
            <span className="text-[12px] text-[var(--color-text-secondary)]">
              Workspace
            </span>
            <span
              className={`text-[11px] font-medium px-2 py-0.5 rounded-[6px] border ${
                roleBadgeStyles[role]?.style || ''
              }`}
            >
              {roleBadgeStyles[role]?.label || role}
            </span>
          </div>

          {/* Navigation Groups with 12px sentence-case headers */}
          <nav className="p-3 space-y-4 overflow-y-auto flex-1 min-h-0">
            {navGroups.map((group, groupIdx) => (
              <div key={groupIdx} className="space-y-1">
                {group.title && (
                  <div className="px-3 py-1 text-[12px] font-medium text-[var(--color-text-muted)]">
                    {group.title}
                  </div>
                )}
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeSection === item.id;

                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        onSelectSection(item.id);
                        if (onCloseMobile) onCloseMobile();
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-[8px] text-xs transition-all duration-150 text-left group ${
                        isActive
                          ? 'bg-[var(--color-surface-secondary)] text-[var(--color-text-primary)] font-medium shadow-sm border border-[var(--color-border)] border-l-[3px] border-l-[#3B82F6]'
                          : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-hover)] border border-transparent'
                      }`}
                    >
                      <div className="flex items-center space-x-2.5 truncate">
                        <Icon
                          className={`h-4 w-4 shrink-0 transition-colors duration-150 ${
                            isActive
                              ? 'text-[#3B82F6]'
                              : 'text-[var(--color-text-muted)] group-hover:text-[var(--color-text-secondary)]'
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </div>

                      {item.badge && (
                        <span
                          className={`text-[10px] font-mono px-1.5 py-0.5 rounded-[6px] shrink-0 ml-2 ${getBadgeClass(
                            item.badgeTone
                          )}`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        {/* Clean User Profile Pill with Avatar & Logout */}
        <div className="p-3 border-t border-[var(--color-border)] bg-[var(--color-surface-primary)] shrink-0">
          {user && (
            <div className="p-2 rounded-[12px] bg-[var(--color-surface-secondary)] border border-[var(--color-border)] flex items-center justify-between gap-2.5 shadow-sm">
              <div className="flex items-center space-x-2.5 min-w-0 flex-1">
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.fullName}
                    className="h-8 w-8 rounded-[8px] object-cover border border-[var(--color-border)] shrink-0"
                  />
                ) : (
                  <div className="h-8 w-8 rounded-[8px] bg-[#3B82F6]/10 text-[#3B82F6] border border-[#3B82F6]/20 flex items-center justify-center font-medium text-xs shrink-0">
                    {user.fullName.charAt(0)}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium truncate text-[var(--color-text-primary)]">
                    {user.fullName}
                  </p>
                  <p className="text-[11px] font-mono text-[var(--color-text-muted)] truncate">
                    {user.enrollmentId}
                  </p>
                </div>
              </div>

              <button
                onClick={logout}
                className="p-1.5 rounded-[8px] text-[var(--color-text-secondary)] hover:text-[#F43F5E] hover:bg-[#F43F5E]/10 border border-transparent hover:border-[#F43F5E]/20 transition-all duration-150 shrink-0"
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
