import React, { useState, useEffect } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { NotificationsDrawer } from './NotificationsDrawer';
import { AICommandBar } from '../ai/AICommandBar';
import { useAuth } from '../../context/AuthContext';
import type { UserRole } from '../../types';

interface AppShellProps {
  activeSection: string;
  onSelectSection: (section: string) => void;
  onTriggerAction?: (actionId: string) => void;
  children: React.ReactNode;
}

export function AppShell({
  activeSection,
  onSelectSection,
  onTriggerAction,
  children,
}: AppShellProps) {
  const { user } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCommandBarOpen, setIsCommandBarOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  const role: UserRole = user?.role || 'STUDENT';

  // Global Ctrl+K listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandBarOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const sectionTitles: Record<string, string> = {
    overview: 'Academic Overview',
    attendance: 'Attendance Telemetry',
    courses: 'Enrolled Courses',
    assignments: 'Course Assignments',
    exams: 'Exam Form & Hall Ticket',
    results: 'CIE Internal Marks',
    fees: '₹ Fee Ledger',
    doubts: 'Doubts & FAQ',
    'ai-studio': 'AI Learning Studio',
    cie: 'CIE Marks Register',
    evaluator: 'AI Rubric Evaluator',
    bloom: "Bloom's Matrix Builder",
    resources: 'Resource & AI Index',
    'risk-radar': 'Predictive Risk Radar',
    syllabus: 'Syllabus Progress',
    cohorts: 'Cohort Comparison',
    interventions: 'Counseling Interventions',
    users: 'User Roster',
    'csv-import': 'CSV Bulk Import',
    curriculum: 'Curriculum & Units',
    policies: 'Institutional Policies',
    broadcasts: 'Campus Broadcasts',
    admissions: 'Admissions & CRM Pipeline',
    timetable: 'Master Timetable & Smart Facilities',
    finance: 'Financial Hub & Tally/SAP ERP',
    certificates: 'Document Vault & Online Certificates',
    'campus-services': 'Campus Services & Facilities Hub',
    placement: 'Career Placement & Alumni Matrix',
  };

  const roleNames: Record<UserRole, string> = {
    STUDENT: 'Student Portal',
    FACULTY: 'Faculty Orchestration',
    HOD: 'HOD Intelligence Hub',
    ADMINISTRATOR: 'Administrator Console',
    STAFF: 'Institutional Staff Portal',
  };

  const breadcrumbs = [
    'AcademiaX',
    roleNames[role] || 'Portal',
    sectionTitles[activeSection] || activeSection,
  ];

  return (
    <div className="min-h-screen bg-[var(--color-canvas)] text-[var(--color-text-primary)] font-sans transition-colors duration-200">
      {/* Persistent Sidebar */}
      <Sidebar
        activeSection={activeSection}
        onSelectSection={onSelectSection}
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />

      {/* Main Content Area (offset by sidebar on desktop) */}
      <div className="lg:pl-64 flex flex-col min-h-screen">
        {/* Sticky Header */}
        <Header
          breadcrumbs={breadcrumbs}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          onOpenCommandBar={() => setIsCommandBarOpen(true)}
          onOpenNotifications={() => setIsNotificationsOpen(true)}
          unreadNotificationsCount={3}
        />

        {/* Content Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {children}
        </main>
      </div>

      {/* Slide-Over Notifications Drawer */}
      <NotificationsDrawer
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
      />

      {/* Global AI Command Bar (Ctrl+K) */}
      <AICommandBar
        isOpen={isCommandBarOpen}
        onClose={() => setIsCommandBarOpen(false)}
        onNavigateSection={(section) => {
          onSelectSection(section);
        }}
        onTriggerAction={onTriggerAction}
      />
    </div>
  );
}
