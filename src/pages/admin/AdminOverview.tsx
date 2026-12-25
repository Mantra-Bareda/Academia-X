import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Users,
  UploadCloud,
  BookOpen,
  Settings,
  Bell,
  RefreshCw,
  Loader2,
  Cpu,
  Layers,
  Sparkles,
  Calendar,
  Building2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { AdminService } from '../../services/adminService';
import { AdminKPIRibbon } from '../../components/admin/AdminKPIRibbon';
import { UserRosterTab } from '../../components/admin/UserRosterTab';
import { CsvBulkImportTab } from '../../components/admin/CsvBulkImportTab';
import { CurriculumManagerTab } from '../../components/admin/CurriculumManagerTab';
import { InstitutionalPoliciesTab } from '../../components/admin/InstitutionalPoliciesTab';
import { BroadcastNoticeboardTab } from '../../components/admin/BroadcastNoticeboardTab';
import { AdminAnalyticsTab } from '../../components/admin/AdminAnalyticsTab';
import { BarChart3 } from 'lucide-react';
import type { User, Course, AppNotification } from '../../types';

interface AdminOverviewProps {
  onNavigateSection?: (section: string) => void;
  activeSection?: string;
}

export function AdminOverview({
  onNavigateSection,
  activeSection = 'overview',
}: AdminOverviewProps) {
  const { user } = useAuth();
  const { showToast } = useToast();

  // Tab mapping between sidebar IDs and internal tabs
  const tabMapping: Record<string, string> = {
    overview: 'analytics',
    analytics: 'analytics',
    users: 'users',
    'csv-import': 'csv-import',
    curriculum: 'curriculum',
    policies: 'policies',
    broadcasts: 'broadcasts',
  };

  const [currentTab, setCurrentTab] = useState<string>(
    tabMapping[activeSection] || 'analytics'
  );

  useEffect(() => {
    if (activeSection && tabMapping[activeSection]) {
      setCurrentTab(tabMapping[activeSection]);
    }
  }, [activeSection]);

  // Primary state
  const [users, setUsers] = useState<User[]>([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [userPage, setUserPage] = useState(1);
  const [userLimit] = useState(15);
  const [userRoleFilter, setUserRoleFilter] = useState('ALL');
  const [userDeptFilter, setUserDeptFilter] = useState('ALL');
  const [userYearFilter, setUserYearFilter] = useState('ALL');
  const [userSearchQuery, setUserSearchQuery] = useState('');

  const [courses, setCourses] = useState<(Course & { facultyEmail?: string })[]>([]);
  const [facultyList, setFacultyList] = useState<User[]>([]);

  const [policies, setPolicies] = useState({
    attendanceThreshold: 75.0,
    condonationFloor: 65.0,
    condonationFee: 1000.0,
    currentAcademicYear: '2026-27',
  });

  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Load all initial admin data
  useEffect(() => {
    loadAllAdminData();
  }, [userPage, userRoleFilter, userDeptFilter, userYearFilter, userSearchQuery]);

  const loadAllAdminData = async () => {
    try {
      const [usersRes, curriculumRes, policiesRes, notifsRes] = await Promise.all([
        AdminService.getUsers({
          page: userPage,
          limit: userLimit,
          role: userRoleFilter,
          department: userDeptFilter,
          year: userYearFilter,
          search: userSearchQuery,
        }),
        AdminService.getCurriculum().catch(() => ({ success: true, courses: [] })),
        AdminService.getPolicies().catch(() => ({
          success: true,
          attendanceThreshold: 75.0,
          condonationFloor: 65.0,
          condonationFee: 1000.0,
          currentAcademicYear: '2026-27',
        })),
        AdminService.getNotifications().catch(() => ({ success: true, notifications: [] })),
      ]);

      setUsers(usersRes.users || []);
      setTotalUsers(usersRes.total || 0);

      // Extract faculty list for assignment dropdowns
      if (usersRes.users) {
        const facs = usersRes.users.filter(
          (u) => u.role === 'FACULTY' || u.role === 'HOD'
        );
        setFacultyList(facs);
      }

      setCourses(curriculumRes.courses || []);
      setPolicies({
        attendanceThreshold: policiesRes.attendanceThreshold ?? 75.0,
        condonationFloor: policiesRes.condonationFloor ?? 65.0,
        condonationFee: policiesRes.condonationFee ?? 1000.0,
        currentAcademicYear: policiesRes.currentAcademicYear || '2026-27',
      });
      setNotifications(notifsRes.notifications || []);
    } catch (err: any) {
      console.error('Failed to load admin data:', err);
      showToast(err.message || 'Error loading institutional records', 'error');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    await loadAllAdminData();
    showToast('Refreshed institutional records from SQLite database', 'info');
  };

  const handleSelectTab = (tabId: string) => {
    setCurrentTab(tabId);
    if (onNavigateSection) {
      // Sync sidebar section
      const sidebarMap: Record<string, string> = {
        users: 'users',
        'csv-import': 'csv-import',
        curriculum: 'curriculum',
        policies: 'policies',
        broadcasts: 'broadcasts',
      };
      onNavigateSection(sidebarMap[tabId] || tabId);
    }
  };

  // Metric counts
  const studentCount = users.filter((u) => u.role === 'STUDENT').length;
  const facultyCount = users.filter((u) => u.role === 'FACULTY' || u.role === 'HOD').length;
  const totalUnits = courses.reduce((acc, c) => acc + (c.syllabusUnits?.length || 0), 0);

  const tabs = [
    { id: 'analytics', label: 'Performance Analytics', icon: BarChart3 },
    { id: 'users', label: 'User Roster', icon: Users, count: totalUsers },
    { id: 'csv-import', label: 'CSV Bulk Import', icon: UploadCloud },
    { id: 'curriculum', label: 'Curriculum & Semesters', icon: BookOpen, count: courses.length },
    { id: 'policies', label: 'Institutional Policies', icon: Settings },
    { id: 'broadcasts', label: 'Broadcast Noticeboard', icon: Bell, count: notifications.length },
  ];

  return (
    <div
      data-testid="admin-overview-page"
      className="space-y-6 pb-12 animate-fade-in"
    >
      {/* 1. Header Banner & Top Bar */}
      <div className="p-6 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] relative overflow-hidden shadow-sm">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#10B981]/5 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#10B981]/10 border border-[#10B981]/30 text-xs font-mono text-[#10B981]">
              <Building2 className="h-3.5 w-3.5" />
              <span>College Administration • Institutional Control Matrix</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)]">
              Institutional Operations &amp; Academic Governance
            </h1>
            <p className="text-sm text-[var(--color-text-secondary)] max-w-3xl leading-relaxed">
              Central administration console for B.Tech user enrollment lifecycle, batch CSV operations,
              AICTE attendance compliance floor, curriculum indexing, and Telegram notification broadcasts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
            {/* Academic Year Badge */}
            <div className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)]">
              <Calendar className="h-4 w-4 text-[#3B82F6]" />
              <span>AY {policies.currentAcademicYear}</span>
            </div>

            {/* Refresh Button */}
            <button
              data-testid="admin-refresh-btn"
              onClick={handleManualRefresh}
              className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:border-[#10B981]/40 transition-colors"
            >
              <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin text-[#10B981]' : ''}`} />
              <span>Sync</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Top Metric KPI Ribbon */}
      <AdminKPIRibbon
        totalUsers={totalUsers}
        studentCount={studentCount}
        facultyCount={facultyCount}
        courseCount={courses.length}
        unitCount={totalUnits}
        attendanceThreshold={policies.attendanceThreshold}
        condonationFloor={policies.condonationFloor}
        condonationFee={policies.condonationFee}
        broadcastCount={notifications.length}
      />

      {/* 3. Five-Tab Module Navigation Bar */}
      <div className="flex items-center space-x-2 overflow-x-auto border-b border-[var(--color-border)] pb-2 font-mono text-xs">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentTab === tab.id;

          return (
            <button
              key={tab.id}
              data-testid={`admin-tab-${tab.id}`}
              onClick={() => handleSelectTab(tab.id)}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl transition-all whitespace-nowrap ${
                isActive
                  ? 'bg-[var(--color-surface-secondary)] text-[var(--color-text-primary)] border border-[#10B981]/50 font-bold shadow-sm'
                  : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-secondary)]/50 border border-transparent'
              }`}
            >
              <Icon
                className={`h-4 w-4 ${
                  isActive ? 'text-[#10B981]' : 'text-[var(--color-text-muted)]'
                }`}
              />
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  className={`px-1.5 py-0.2 rounded-md text-[10px] ${
                    isActive
                      ? 'bg-[#10B981]/20 text-[#10B981]'
                      : 'bg-[var(--color-surface-secondary)] text-[var(--color-text-muted)]'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* 4. Active Tab Content Rendering */}
      {isLoading ? (
        <div className="p-16 flex flex-col items-center justify-center space-y-3 font-mono text-xs text-[var(--color-text-secondary)]">
          <Loader2 className="h-6 w-6 animate-spin text-[#10B981]" />
          <span>Synchronizing Institutional Console with SQLite Records...</span>
        </div>
      ) : (
        <>
          {/* TAB 0: MULTIDIMENSIONAL ANALYTICS */}
          {currentTab === 'analytics' && (
            <AdminAnalyticsTab />
          )}

          {/* TAB 1: USER ROSTER */}
          {currentTab === 'users' && (
            <UserRosterTab
              users={users}
              totalUsers={totalUsers}
              currentPage={userPage}
              limit={userLimit}
              selectedRole={userRoleFilter}
              selectedDepartment={userDeptFilter}
              selectedYear={userYearFilter}
              searchQuery={userSearchQuery}
              isLoading={isLoading}
              onPageChange={setUserPage}
              onRoleFilterChange={(r) => {
                setUserRoleFilter(r);
                setUserPage(1);
              }}
              onDepartmentFilterChange={(d) => {
                setUserDeptFilter(d);
                setUserPage(1);
              }}
              onYearFilterChange={(y) => {
                setUserYearFilter(y);
                setUserPage(1);
              }}
              onSearchChange={(s) => {
                setUserSearchQuery(s);
                setUserPage(1);
              }}
              onRefresh={loadAllAdminData}
            />
          )}

          {/* TAB 2: CSV BULK IMPORT */}
          {currentTab === 'csv-import' && (
            <CsvBulkImportTab onImportSuccess={loadAllAdminData} />
          )}

          {/* TAB 3: CURRICULUM & SEMESTERS */}
          {currentTab === 'curriculum' && (
            <CurriculumManagerTab
              courses={courses}
              facultyList={facultyList}
              isLoading={isLoading}
              onRefresh={loadAllAdminData}
            />
          )}

          {/* TAB 4: INSTITUTIONAL POLICIES */}
          {currentTab === 'policies' && (
            <InstitutionalPoliciesTab
              currentThreshold={policies.attendanceThreshold}
              currentFloor={policies.condonationFloor}
              currentFee={policies.condonationFee}
              academicYear={policies.currentAcademicYear}
              onPoliciesUpdated={loadAllAdminData}
            />
          )}

          {/* TAB 5: BROADCAST NOTICEBOARD */}
          {currentTab === 'broadcasts' && (
            <BroadcastNoticeboardTab
              notifications={notifications}
              isLoading={isLoading}
              onBroadcastSuccess={loadAllAdminData}
            />
          )}
        </>
      )}
    </div>
  );
}
