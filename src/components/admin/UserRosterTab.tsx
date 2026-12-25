import React, { useState } from 'react';
import {
  Users,
  Search,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  XCircle,
  Filter,
  Shield,
  UserCheck,
  UserX,
  RefreshCw,
  X,
  Save,
  AlertCircle,
  GraduationCap,
  Briefcase,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { AdminService } from '../../services/adminService';
import { useToast } from '../../context/ToastContext';
import type { User, UserRole } from '../../types';

interface UserRosterTabProps {
  users: User[];
  totalUsers: number;
  currentPage: number;
  limit: number;
  selectedRole: string;
  selectedDepartment?: string;
  selectedYear?: string;
  searchQuery: string;
  isLoading: boolean;
  onPageChange: (page: number) => void;
  onRoleFilterChange: (role: string) => void;
  onDepartmentFilterChange?: (dept: string) => void;
  onYearFilterChange?: (year: string) => void;
  onSearchChange: (search: string) => void;
  onRefresh: () => void;
}

export function UserRosterTab({
  users,
  totalUsers,
  currentPage,
  limit,
  selectedRole,
  selectedDepartment = 'ALL',
  selectedYear = 'ALL',
  searchQuery,
  isLoading,
  onPageChange,
  onRoleFilterChange,
  onDepartmentFilterChange,
  onYearFilterChange,
  onSearchChange,
  onRefresh,
}: UserRosterTabProps) {
  const { showToast } = useToast();

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [deletingUser, setDeletingUser] = useState<User | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // New user form state
  const [newUserForm, setNewUserForm] = useState({
    fullName: '',
    email: '',
    enrollmentId: '',
    role: 'STUDENT' as UserRole,
    department: 'Computer Science & Engineering (AI)',
    semester: 5,
    section: 'A',
    password: 'Pass123!',
    designation: '',
    permissions: [] as string[],
  });

  // Edit user form state
  const [editForm, setEditForm] = useState({
    fullName: '',
    role: 'STUDENT' as UserRole,
    department: '',
    semester: 5,
    section: '',
    isActive: true,
    designation: '',
    permissions: [] as string[],
  });

  // Institutional functional permissions
  const availablePermissions = [
    { id: 'CAN_MANAGE_PLACEMENTS', label: 'Training & Placement Desk (TPO)', desc: 'Create drives, shortlist & advance applicants' },
    { id: 'CAN_MANAGE_FEES', label: 'Accounts & Fee Section', desc: 'Manage institutional invoices, challans & fee waivers' },
    { id: 'CAN_MANAGE_HOSTEL_MESS', label: 'Campus Living & Hostel Warden', desc: 'Room allotment, mess rebate & curfew passes' },
    { id: 'CAN_MANAGE_ADMISSIONS', label: 'Admissions Desk Officer', desc: 'Process seat allocations & document verifications' },
    { id: 'CAN_MANAGE_CERTIFICATES', label: 'Registrar & Certificate Officer', desc: 'Issue grade cards, provisional degrees & NOCs' },
  ];

  // Open Edit Modal
  const handleOpenEdit = (user: User) => {
    setEditingUser(user);
    setEditForm({
      fullName: user.fullName,
      role: user.role,
      department: user.department,
      semester: user.semester || 5,
      section: user.section || 'A',
      isActive: user.isActive,
      designation: user.designation || '',
      permissions: user.permissions || [],
    });
  };

  // Toggle active status directly from table row
  const handleToggleStatus = async (user: User) => {
    try {
      const newStatus = !user.isActive;
      await AdminService.updateUser(user.id, { isActive: newStatus });
      showToast(
        `${user.fullName} is now ${newStatus ? 'ACTIVE' : 'DEACTIVATED'}`,
        'success'
      );
      onRefresh();
    } catch (err: any) {
      showToast(err.message || 'Failed to update user status', 'error');
    }
  };

  // Submit Add User
  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserForm.fullName.trim() || !newUserForm.email.trim() || !newUserForm.enrollmentId.trim()) {
      showToast('Please fill out all required fields', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      await AdminService.createUser({
        fullName: newUserForm.fullName.trim(),
        email: newUserForm.email.trim(),
        enrollmentId: newUserForm.enrollmentId.trim().toUpperCase(),
        role: newUserForm.role,
        department: newUserForm.department,
        semester: newUserForm.role === 'STUDENT' ? Number(newUserForm.semester) : undefined,
        section: newUserForm.role === 'STUDENT' ? newUserForm.section : undefined,
        password: newUserForm.password,
        designation: newUserForm.designation.trim() || undefined,
        permissions: newUserForm.permissions.length > 0 ? newUserForm.permissions : undefined,
      });

      showToast(`User ${newUserForm.fullName} created successfully`, 'success');
      setIsAddModalOpen(false);
      setNewUserForm({
        fullName: '',
        email: '',
        enrollmentId: '',
        role: 'STUDENT',
        department: 'Computer Science & Engineering (AI)',
        semester: 5,
        section: 'A',
        password: 'Pass123!',
        designation: '',
        permissions: [],
      });
      onRefresh();
    } catch (err: any) {
      showToast(err.message || 'Failed to create user', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Submit Edit User
  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    setIsSubmitting(true);
    try {
      await AdminService.updateUser(editingUser.id, {
        fullName: editForm.fullName.trim(),
        role: editForm.role,
        department: editForm.department,
        semester: editForm.role === 'STUDENT' ? Number(editForm.semester) : undefined,
        section: editForm.role === 'STUDENT' ? editForm.section : undefined,
        isActive: editForm.isActive,
        designation: editForm.designation.trim(),
        permissions: editForm.permissions,
      });

      showToast(`Updated user ${editForm.fullName}`, 'success');
      setEditingUser(null);
      onRefresh();
    } catch (err: any) {
      showToast(err.message || 'Failed to update user', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Confirm Delete User
  const handleDeleteUser = async () => {
    if (!deletingUser) return;
    setIsSubmitting(true);
    try {
      await AdminService.deleteUser(deletingUser.id);
      showToast(`User ${deletingUser.fullName} deleted`, 'success');
      setDeletingUser(null);
      onRefresh();
    } catch (err: any) {
      showToast(err.message || 'Failed to delete user', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const roleBadges: Record<UserRole, { label: string; style: string }> = {
    STUDENT: {
      label: 'STUDENT',
      style: 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30',
    },
    FACULTY: {
      label: 'FACULTY',
      style: 'bg-[#3B82F6]/15 text-[#3B82F6] border-[#3B82F6]/30',
    },
    HOD: {
      label: 'HOD',
      style: 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30',
    },
    ADMINISTRATOR: {
      label: 'ADMIN',
      style: 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30',
    },
    STAFF: {
      label: 'STAFF',
      style: 'bg-[#8B5CF6]/15 text-[#8B5CF6] border-[#8B5CF6]/30',
    },
  };

  const totalPages = Math.max(1, Math.ceil(totalUsers / limit));

  return (
    <div data-testid="user-roster-module" className="space-y-5">
      {/* Search, Filter & Actions Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] shadow-sm">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--color-text-muted)]" />
          <input
            type="text"
            data-testid="user-search-input"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by name, email, or enrollment ID..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs font-mono placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-[#3B82F6] transition-all"
          />
        </div>

        {/* Role Filters & Add Button */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Department Filter Dropdown */}
          {onDepartmentFilterChange && (
            <select
              value={selectedDepartment}
              onChange={(e) => onDepartmentFilterChange(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] focus:outline-none focus:border-[#3B82F6]"
            >
              <option value="ALL">All Departments</option>
              <option value="Computer Science & Engineering">CSE</option>
              <option value="Computer Science & Engineering (AI)">CSE (AI)</option>
              <option value="Electronics & Communication Engineering">ECE</option>
              <option value="Information Technology">IT</option>
              <option value="Mechanical Engineering">Mechanical</option>
            </select>
          )}

          {/* Year Filter Dropdown */}
          {onYearFilterChange && (
            <select
              value={selectedYear}
              onChange={(e) => onYearFilterChange(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] focus:outline-none focus:border-[#3B82F6]"
            >
              <option value="ALL">All Years</option>
              <option value="1">1st Year (Sem 1-2)</option>
              <option value="2">2nd Year (Sem 3-4)</option>
              <option value="3">3rd Year (Sem 5-6)</option>
              <option value="4">4th Year (Sem 7-8)</option>
            </select>
          )}

          {/* Role Pills */}
          <div className="flex items-center space-x-1 p-1 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-xs font-mono">
            {['ALL', 'STUDENT', 'FACULTY', 'HOD', 'ADMINISTRATOR', 'STAFF'].map((r) => (
              <button
                key={r}
                data-testid={`filter-role-${r.toLowerCase()}`}
                onClick={() => onRoleFilterChange(r)}
                className={`px-2.5 py-1 rounded-lg transition-all text-[11px] ${
                  selectedRole === r
                    ? 'bg-[#3B82F6]/20 text-[#3B82F6] border border-[#3B82F6]/40 font-bold'
                    : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                }`}
              >
                {r === 'ADMINISTRATOR' ? 'ADMIN' : r}
              </button>
            ))}
          </div>

          {/* Refresh */}
          <button
            onClick={onRefresh}
            title="Refresh user list"
            className="p-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:border-[#10B981]/40 transition-colors"
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin text-[#10B981]' : ''}`} />
          </button>

          {/* Add User Button */}
          <button
            data-testid="add-user-modal-btn"
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-[#10B981] text-black font-semibold text-xs font-mono hover:bg-[#10B981]/90 transition-all shadow-sm"
          >
            <Plus className="h-4 w-4" />
            <span>Add User</span>
          </button>
        </div>
      </div>

      {/* Users Data Table */}
      <div className="rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono" data-testid="user-roster-table">
            <thead>
              <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface-secondary)]/50 text-[var(--color-text-secondary)] uppercase text-[10px] tracking-wider">
                <th className="py-3 px-4">User Details</th>
                <th className="py-3 px-4">Enrollment / ID</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Department &amp; Section</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[var(--color-text-secondary)]">
                    <Users className="h-8 w-8 mx-auto mb-2 text-[var(--color-text-muted)]" />
                    <span>No institutional accounts found matching filter</span>
                  </td>
                </tr>
              ) : (
                users.map((u) => {
                  const roleBadge = roleBadges[u.role] || roleBadges.STUDENT;

                  return (
                    <tr
                      key={u.id}
                      data-testid={`user-row-${u.id}`}
                      className="hover:bg-[var(--color-surface-secondary)]/40 transition-colors group"
                    >
                      {/* Name & Email */}
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-3">
                          <div className="h-8 w-8 rounded-full bg-[var(--color-surface-secondary)] border border-[var(--color-border)] flex items-center justify-center font-bold text-xs text-[var(--color-text-primary)]">
                            {u.fullName.charAt(0)}
                          </div>
                          <div>
                            <span className="font-semibold text-[var(--color-text-primary)] block">
                              {u.fullName}
                            </span>
                            <span className="text-[11px] text-[var(--color-text-secondary)]">
                              {u.email}
                            </span>
                            {u.designation && (
                              <span className="inline-block mt-0.5 px-1.5 py-0.2 rounded text-[10px] font-mono bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                                {u.designation}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Enrollment ID */}
                      <td className="py-3 px-4 font-bold text-[var(--color-text-primary)]">
                        {u.enrollmentId}
                      </td>

                      {/* Role Badge & Functional Permissions */}
                      <td className="py-3 px-4">
                        <div className="space-y-1">
                          <span
                            className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border ${roleBadge.style}`}
                          >
                            {roleBadge.label}
                          </span>
                          {u.permissions && u.permissions.length > 0 && (
                            <div className="flex flex-wrap gap-1 max-w-[180px]">
                              {u.permissions.map((p) => {
                                const permLabel =
                                  p === 'CAN_MANAGE_PLACEMENTS' ? 'TPO' :
                                  p === 'CAN_MANAGE_FEES' ? 'FEES' :
                                  p === 'CAN_MANAGE_HOSTEL_MESS' ? 'HOSTEL' :
                                  p === 'CAN_MANAGE_ADMISSIONS' ? 'ADMISSION' :
                                  p === 'CAN_MANAGE_CERTIFICATES' ? 'REGISTRAR' : p;
                                return (
                                  <span
                                    key={p}
                                    title={p}
                                    className="px-1.5 py-0.2 rounded text-[9px] font-mono bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 font-bold"
                                  >
                                    {permLabel}
                                  </span>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Dept & Semester/Section */}
                      <td className="py-3 px-4">
                        <span className="text-[var(--color-text-primary)] block truncate max-w-[200px]">
                          {u.department}
                        </span>
                        {u.role === 'STUDENT' && (
                          <span className="text-[11px] text-[var(--color-text-secondary)]">
                            Sem {u.semester || 5} • Sec {u.section || 'A'}
                          </span>
                        )}
                      </td>

                      {/* Status Toggle Switch */}
                      <td className="py-3 px-4 text-center">
                        <button
                          data-testid={`toggle-status-btn-${u.id}`}
                          onClick={() => handleToggleStatus(u)}
                          className={`inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border transition-all ${
                            u.isActive
                              ? 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/40 hover:bg-[#10B981]/25'
                              : 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/40 hover:bg-[#EF4444]/25'
                          }`}
                          title={`Click to ${u.isActive ? 'Deactivate' : 'Activate'}`}
                        >
                          {u.isActive ? (
                            <>
                              <UserCheck className="h-3 w-3" />
                              <span>ACTIVE</span>
                            </>
                          ) : (
                            <>
                              <UserX className="h-3 w-3" />
                              <span>INACTIVE</span>
                            </>
                          )}
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end space-x-1.5">
                          <button
                            data-testid={`edit-user-btn-${u.id}`}
                            onClick={() => handleOpenEdit(u)}
                            className="p-1.5 rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border)] hover:border-[#3B82F6]/50 text-[var(--color-text-secondary)] hover:text-[#3B82F6] transition-colors"
                            title="Edit User"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          {u.id !== 'user-admin-01' && (
                            <button
                              data-testid={`delete-user-btn-${u.id}`}
                              onClick={() => setDeletingUser(u)}
                              className="p-1.5 rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border)] hover:border-[#EF4444]/50 text-[var(--color-text-secondary)] hover:text-[#EF4444] transition-colors"
                              title="Delete User"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="p-4 border-t border-[var(--color-border)] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono text-[var(--color-text-secondary)]">
          <div>
            Showing {(currentPage - 1) * limit + 1} to{' '}
            {Math.min(currentPage * limit, totalUsers)} of {totalUsers} registered accounts
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => onPageChange(currentPage - 1)}
              disabled={currentPage <= 1}
              className="p-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-secondary)] text-[var(--color-text-primary)] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[var(--color-surface-hover)] transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="font-bold text-[var(--color-text-primary)]">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => onPageChange(currentPage + 1)}
              disabled={currentPage >= totalPages}
              className="p-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-secondary)] text-[var(--color-text-primary)] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[var(--color-surface-hover)] transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* MODAL 1: ADD NEW USER */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 bg-[var(--color-surface-primary)] animate-fade-in">
          <div className="bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
              <div className="flex items-center space-x-2 text-[#10B981]">
                <Plus className="h-5 w-5" />
                <h3 className="text-sm font-bold text-[var(--color-text-primary)] font-mono">
                  Register New Institutional User
                </h3>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-lg hover:bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-4 font-mono text-xs">
              <div className="space-y-1">
                <label className="text-[var(--color-text-secondary)]">Full Legal Name *</label>
                <input
                  type="text"
                  required
                  data-testid="add-user-name"
                  value={newUserForm.fullName}
                  onChange={(e) => setNewUserForm({ ...newUserForm, fullName: e.target.value })}
                  placeholder="e.g. Priyanshu Bhattacharya"
                  className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:border-[#10B981] outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[var(--color-text-secondary)]">Official Email *</label>
                  <input
                    type="email"
                    required
                    data-testid="add-user-email"
                    value={newUserForm.email}
                    onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
                    placeholder="student@college.ac.in"
                    className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:border-[#10B981] outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[var(--color-text-secondary)]">Enrollment / Employee ID *</label>
                  <input
                    type="text"
                    required
                    data-testid="add-user-enrollment"
                    value={newUserForm.enrollmentId}
                    onChange={(e) => setNewUserForm({ ...newUserForm, enrollmentId: e.target.value })}
                    placeholder="25ENG3CAI1088"
                    className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:border-[#10B981] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[var(--color-text-secondary)]">System Role *</label>
                  <select
                    data-testid="add-user-role"
                    value={newUserForm.role}
                    onChange={(e) =>
                      setNewUserForm({ ...newUserForm, role: e.target.value as UserRole })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:border-[#10B981] outline-none"
                  >
                    <option value="STUDENT">Student</option>
                    <option value="FACULTY">Faculty Member</option>
                    <option value="HOD">Head of Department (HOD)</option>
                    <option value="ADMINISTRATOR">Administrator</option>
                    <option value="STAFF">Operational Staff / Specialist</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[var(--color-text-secondary)]">Initial Password</label>
                  <input
                    type="password"
                    value={newUserForm.password}
                    onChange={(e) => setNewUserForm({ ...newUserForm, password: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:border-[#10B981] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[var(--color-text-secondary)]">Department</label>
                  <input
                    type="text"
                    value={newUserForm.department}
                    onChange={(e) => setNewUserForm({ ...newUserForm, department: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:border-[#10B981] outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[var(--color-text-secondary)]">Designation / Official Title</label>
                  <input
                    type="text"
                    placeholder="e.g. Training & Placement Officer"
                    value={newUserForm.designation}
                    onChange={(e) => setNewUserForm({ ...newUserForm, designation: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:border-[#10B981] outline-none"
                  />
                </div>
              </div>

              {newUserForm.role !== 'STUDENT' && (
                <div className="space-y-2 p-3 rounded-xl bg-[var(--color-surface-secondary)]/50 border border-[var(--color-border)]">
                  <span className="text-[11px] font-bold text-[var(--color-text-primary)] block">
                    Institutional Functional Privileges
                  </span>
                  <div className="space-y-1.5">
                    {availablePermissions.map((perm) => {
                      const isChecked = newUserForm.permissions.includes(perm.id);
                      return (
                        <label key={perm.id} className="flex items-start space-x-2 text-[11px] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setNewUserForm({ ...newUserForm, permissions: [...newUserForm.permissions, perm.id] });
                              } else {
                                setNewUserForm({ ...newUserForm, permissions: newUserForm.permissions.filter((p) => p !== perm.id) });
                              }
                            }}
                            className="mt-0.5 rounded border-[var(--color-border)] text-[#10B981] focus:ring-0"
                          />
                          <div>
                            <span className="text-[var(--color-text-primary)] font-medium">{perm.label}</span>
                            <span className="text-[var(--color-text-muted)] block text-[10px]">{perm.desc}</span>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              {newUserForm.role === 'STUDENT' && (
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[var(--color-text-secondary)]">Semester (1–8)</label>
                    <select
                      value={newUserForm.semester}
                      onChange={(e) =>
                        setNewUserForm({ ...newUserForm, semester: parseInt(e.target.value, 10) })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:border-[#10B981] outline-none"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                        <option key={s} value={s}>
                          Semester {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[var(--color-text-secondary)]">Section</label>
                    <select
                      value={newUserForm.section}
                      onChange={(e) => setNewUserForm({ ...newUserForm, section: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:border-[#10B981] outline-none"
                    >
                      {['A', 'B', 'C', 'D'].map((sec) => (
                        <option key={sec} value={sec}>
                          Section {sec}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <div className="flex justify-end space-x-2 pt-3 border-t border-[var(--color-border)]">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  data-testid="submit-new-user-btn"
                  className="px-5 py-2 rounded-xl bg-[#10B981] text-black font-bold hover:bg-[#10B981]/90 transition-all flex items-center space-x-1.5"
                >
                  <Save className="h-4 w-4" />
                  <span>{isSubmitting ? 'Registering...' : 'Register User'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: EDIT USER */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 bg-[var(--color-surface-primary)] animate-fade-in">
          <div className="bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
              <div className="flex items-center space-x-2 text-[#3B82F6]">
                <Edit2 className="h-5 w-5" />
                <h3 className="text-sm font-bold text-[var(--color-text-primary)] font-mono">
                  Modify Account: {editingUser.enrollmentId}
                </h3>
              </div>
              <button
                onClick={() => setEditingUser(null)}
                className="p-1 rounded-lg hover:bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateUser} className="space-y-4 font-mono text-xs">
              <div className="space-y-1">
                <label className="text-[var(--color-text-secondary)]">Full Legal Name</label>
                <input
                  type="text"
                  required
                  data-testid="edit-user-name"
                  value={editForm.fullName}
                  onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:border-[#3B82F6] outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[var(--color-text-secondary)]">Assigned Role</label>
                  <select
                    data-testid="edit-user-role"
                    value={editForm.role}
                    onChange={(e) =>
                      setEditForm({ ...editForm, role: e.target.value as UserRole })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:border-[#3B82F6] outline-none"
                  >
                    <option value="STUDENT">Student</option>
                    <option value="FACULTY">Faculty Member</option>
                    <option value="HOD">Head of Department (HOD)</option>
                    <option value="ADMINISTRATOR">Administrator</option>
                    <option value="STAFF">Operational Staff / Specialist</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[var(--color-text-secondary)]">Account Status</label>
                  <select
                    value={editForm.isActive ? 'true' : 'false'}
                    onChange={(e) =>
                      setEditForm({ ...editForm, isActive: e.target.value === 'true' })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:border-[#3B82F6] outline-none"
                  >
                    <option value="true">Active Account</option>
                    <option value="false">Deactivated / Suspended</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[var(--color-text-secondary)]">Department</label>
                  <input
                    type="text"
                    value={editForm.department}
                    onChange={(e) => setEditForm({ ...editForm, department: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:border-[#3B82F6] outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[var(--color-text-secondary)]">Designation / Official Title</label>
                  <input
                    type="text"
                    placeholder="e.g. Training & Placement Officer"
                    value={editForm.designation}
                    onChange={(e) => setEditForm({ ...editForm, designation: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:border-[#3B82F6] outline-none"
                  />
                </div>
              </div>

              {editForm.role !== 'STUDENT' && (
                <div className="space-y-2 p-3 rounded-xl bg-[var(--color-surface-secondary)]/50 border border-[var(--color-border)]">
                  <span className="text-[11px] font-bold text-[var(--color-text-primary)] block">
                    Institutional Functional Privileges
                  </span>
                  <div className="space-y-1.5">
                    {availablePermissions.map((perm) => {
                      const isChecked = editForm.permissions.includes(perm.id);
                      return (
                        <label key={perm.id} className="flex items-start space-x-2 text-[11px] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setEditForm({ ...editForm, permissions: [...editForm.permissions, perm.id] });
                              } else {
                                setEditForm({ ...editForm, permissions: editForm.permissions.filter((p) => p !== perm.id) });
                              }
                            }}
                            className="mt-0.5 rounded border-[var(--color-border)] text-[#3B82F6] focus:ring-0"
                          />
                          <div>
                            <span className="text-[var(--color-text-primary)] font-medium">{perm.label}</span>
                            <span className="text-[var(--color-text-muted)] block text-[10px]">{perm.desc}</span>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              {editForm.role === 'STUDENT' && (
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[var(--color-text-secondary)]">Semester</label>
                    <select
                      value={editForm.semester}
                      onChange={(e) =>
                        setEditForm({ ...editForm, semester: parseInt(e.target.value, 10) })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:border-[#3B82F6] outline-none"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                        <option key={s} value={s}>
                          Semester {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[var(--color-text-secondary)]">Section</label>
                    <input
                      type="text"
                      value={editForm.section}
                      onChange={(e) => setEditForm({ ...editForm, section: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:border-[#3B82F6] outline-none"
                    />
                  </div>
                </div>
              )}

              <div className="flex justify-end space-x-2 pt-3 border-t border-[var(--color-border)]">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  data-testid="save-edit-user-btn"
                  className="px-5 py-2 rounded-xl bg-[#3B82F6] text-black font-bold hover:bg-[#3B82F6]/90 transition-all flex items-center space-x-1.5"
                >
                  <Save className="h-4 w-4" />
                  <span>{isSubmitting ? 'Saving...' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: DELETE CONFIRMATION */}
      {deletingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 bg-[var(--color-surface-primary)] animate-fade-in">
          <div className="bg-[var(--color-surface-primary)] border border-[#EF4444]/40 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center space-x-3 text-[#EF4444]">
              <AlertCircle className="h-6 w-6" />
              <h3 className="text-sm font-bold text-[var(--color-text-primary)] font-mono">
                Confirm Account Deletion
              </h3>
            </div>

            <p className="text-xs font-mono text-[var(--color-text-secondary)] leading-relaxed">
              Are you sure you want to delete <strong className="text-[var(--color-text-primary)]">{deletingUser.fullName}</strong> ({deletingUser.email})?
              This will remove all associated user credentials and system session tokens.
            </p>

            <div className="flex justify-end space-x-2 pt-2 border-t border-[var(--color-border)] font-mono text-xs">
              <button
                type="button"
                onClick={() => setDeletingUser(null)}
                className="px-4 py-2 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
              >
                Cancel
              </button>
              <button
                type="button"
                data-testid="confirm-delete-user-btn"
                disabled={isSubmitting}
                onClick={handleDeleteUser}
                className="px-5 py-2 rounded-xl bg-[#EF4444] text-white font-bold hover:bg-[#EF4444]/90 transition-all"
              >
                {isSubmitting ? 'Deleting...' : 'Delete Account'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
