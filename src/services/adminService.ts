import type { User, UserRole, Course, SyllabusUnit, AppNotification, InstitutionalPolicy } from '../types';

export interface AdminUsersResponse {
  success: boolean;
  total: number;
  page: number;
  limit: number;
  users: User[];
}

export interface AdminPolicyResponse {
  success: boolean;
  attendanceThreshold: number;
  condonationFloor: number;
  condonationFee: number;
  currentAcademicYear: string;
  policies?: InstitutionalPolicy[];
}

export interface AdminImportCsvResponse {
  success: boolean;
  importedCount: number;
  errors: string[];
  message: string;
}

export interface AdminBroadcastResponse {
  success: boolean;
  broadcastedCount: number;
  inAppNoticeboardUpdated: boolean;
  telegramDispatched: boolean;
  telegramError: string | null;
  notification: AppNotification;
  message: string;
}

export interface AdminCurriculumResponse {
  success: boolean;
  courses: (Course & { facultyEmail?: string })[];
}

function getAuthHeader(): Record<string, string> {
  const token = localStorage.getItem('academia_x_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export class AdminService {
  /**
   * Fetch paginated & searchable users with department & year filters
   */
  static async getUsers(params: {
    role?: string;
    department?: string;
    year?: string;
    search?: string;
    page?: number;
    limit?: number;
  } = {}): Promise<AdminUsersResponse> {
    const searchParams = new URLSearchParams();
    if (params.role && params.role !== 'ALL') searchParams.set('role', params.role);
    if (params.department && params.department !== 'ALL') searchParams.set('department', params.department);
    if (params.year && params.year !== 'ALL') searchParams.set('year', params.year);
    if (params.search) searchParams.set('search', params.search);
    if (params.page) searchParams.set('page', String(params.page));
    if (params.limit) searchParams.set('limit', String(params.limit));

    const res = await fetch(`/api/admin/users?${searchParams.toString()}`, {
      headers: { ...getAuthHeader() },
    });

    if (!res.ok) {
      throw new Error(`Failed to fetch users: HTTP ${res.status}`);
    }

    return res.json();
  }

  /**
   * Fetch multidimensional institutional performance analytics
   */
  static async getPerformanceAnalytics(params: {
    department?: string;
    year?: string;
    courseId?: string;
  } = {}): Promise<any> {
    const searchParams = new URLSearchParams();
    if (params.department && params.department !== 'ALL') searchParams.set('department', params.department);
    if (params.year && params.year !== 'ALL') searchParams.set('year', params.year);
    if (params.courseId && params.courseId !== 'ALL') searchParams.set('courseId', params.courseId);

    const res = await fetch(`/api/admin/analytics/performance?${searchParams.toString()}`, {
      headers: { ...getAuthHeader() },
    });

    if (!res.ok) {
      throw new Error(`Failed to fetch performance analytics: HTTP ${res.status}`);
    }

    return res.json();
  }

  /**
   * Create a new user (Student, Faculty, HOD, Administrator, Staff)
   */
  static async createUser(userData: {
    fullName: string;
    email: string;
    enrollmentId: string;
    role: UserRole;
    department: string;
    semester?: number;
    section?: string;
    password?: string;
    designation?: string;
    permissions?: string[];
  }): Promise<{ success: boolean; user: User; message: string }> {
    const res = await fetch('/api/admin/users', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(userData),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error?.message || data.message || `Failed to create user (HTTP ${res.status})`);
    }

    return data;
  }

  /**
   * Update existing user
   */
  static async updateUser(
    id: string,
    updates: Partial<User> & { password?: string }
  ): Promise<{ success: boolean; user: User; message: string }> {
    const res = await fetch(`/api/admin/users/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(updates),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error?.message || data.message || `Failed to update user (HTTP ${res.status})`);
    }

    return data;
  }

  /**
   * Delete a user
   */
  static async deleteUser(id: string): Promise<{ success: boolean; message: string }> {
    const res = await fetch(`/api/admin/users/${id}`, {
      method: 'DELETE',
      headers: { ...getAuthHeader() },
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error?.message || data.message || `Failed to delete user (HTTP ${res.status})`);
    }

    return data;
  }

  /**
   * Import CSV Student Roster
   */
  static async importCsv(csvContent: string): Promise<AdminImportCsvResponse> {
    const res = await fetch('/api/admin/users/csv-import', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify({ csvContent }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error?.message || data.message || `CSV import failed (HTTP ${res.status})`);
    }

    return data;
  }

  /**
   * Get institutional policies
   */
  static async getPolicies(): Promise<AdminPolicyResponse> {
    const res = await fetch('/api/admin/policies', {
      headers: { ...getAuthHeader() },
    });

    if (!res.ok) {
      throw new Error(`Failed to fetch policies: HTTP ${res.status}`);
    }

    return res.json();
  }

  /**
   * Update institutional policies
   */
  static async updatePolicies(policies: {
    attendanceThreshold: number;
    condonationFloor: number;
    condonationFee: number;
    currentAcademicYear?: string;
  }): Promise<{ success: boolean; message: string; effectiveThreshold: number; effectiveFloor: number }> {
    const res = await fetch('/api/admin/policies', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(policies),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error?.message || data.message || `Policy update failed (HTTP ${res.status})`);
    }

    return data;
  }

  /**
   * Get campus broadcast notices
   */
  static async getNotifications(): Promise<{ success: boolean; notifications: AppNotification[] }> {
    const res = await fetch('/api/admin/notifications', {
      headers: { ...getAuthHeader() },
    });

    if (!res.ok) {
      throw new Error(`Failed to fetch notifications: HTTP ${res.status}`);
    }

    return res.json();
  }

  /**
   * Dispatch campus broadcast notice
   */
  static async broadcastNotification(payload: {
    title: string;
    message: string;
    targetRole: string;
    priority: 'NORMAL' | 'URGENT';
  }): Promise<AdminBroadcastResponse> {
    const res = await fetch('/api/admin/notifications/broadcast', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error?.message || data.message || `Broadcast failed (HTTP ${res.status})`);
    }

    return data;
  }

  /**
   * Get curriculum and syllabus units
   */
  static async getCurriculum(): Promise<AdminCurriculumResponse> {
    const res = await fetch('/api/admin/curriculum', {
      headers: { ...getAuthHeader() },
    });

    if (!res.ok) {
      throw new Error(`Failed to fetch curriculum: HTTP ${res.status}`);
    }

    return res.json();
  }

  /**
   * Create course
   */
  static async createCourse(course: {
    code: string;
    title: string;
    department: string;
    semester: number;
    credits: number;
    facultyId: string;
  }): Promise<{ success: boolean; course: Course; message: string }> {
    const res = await fetch('/api/admin/courses', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(course),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error?.message || data.message || `Failed to create course (HTTP ${res.status})`);
    }

    return data;
  }

  /**
   * Add syllabus unit to course
   */
  static async addSyllabusUnit(
    courseId: string,
    unit: { unitNumber: number; title: string; topics: string[] }
  ): Promise<{ success: boolean; unit: SyllabusUnit; message: string }> {
    const res = await fetch(`/api/admin/courses/${courseId}/units`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(unit),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error?.message || data.message || `Failed to add syllabus unit (HTTP ${res.status})`);
    }

    return data;
  }

  /**
   * Delete course
   */
  static async deleteCourse(courseId: string): Promise<{ success: boolean; message: string }> {
    const res = await fetch(`/api/admin/courses/${courseId}`, {
      method: 'DELETE',
      headers: { ...getAuthHeader() },
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error?.message || data.message || `Failed to delete course (HTTP ${res.status})`);
    }

    return data;
  }
}
