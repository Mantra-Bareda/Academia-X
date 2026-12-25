import React, { createContext, useContext, useEffect, useState } from 'react';
import type { User, UserRole } from '../types';

export interface SeedPersona {
  role: UserRole;
  name: string;
  id: string;
  email: string;
  department: string;
  detail: string;
  avatar: string;
  semester?: number;
  section?: string;
}

export const SEED_PERSONAS: SeedPersona[] = [
  {
    role: 'STUDENT',
    name: 'Aryan Sharma',
    id: '25ENG3CAI1025',
    email: 'aryan.sharma@college.ac.in',
    department: 'Computer Science & Engineering (AI)',
    detail: 'B.Tech Sem V (Sec A) • CS501 Attendance Shortage (72.4%) • Recovery Pack Target',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=128&q=80',
    semester: 5,
    section: 'A',
  },
  {
    role: 'STUDENT',
    name: 'Sneha Patel',
    id: '25ENG3CAI1026',
    email: 'sneha.patel@college.ac.in',
    department: 'Computer Science & Engineering (AI)',
    detail: 'B.Tech Sem V (Sec A) • High Performer (93.1% Attendance, 46+ CIE) • Fee Cleared',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=128&q=80',
    semester: 5,
    section: 'A',
  },
  {
    role: 'FACULTY',
    name: 'Dr. Radhika Nair',
    id: 'FAC-CSE-042',
    email: 'radhika.nair@college.ac.in',
    department: 'Computer Science & Engineering',
    detail: 'Associate Professor • 5 Courses Assigned • Bloom Matrix & Fast Attendance Ready',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=128&q=80',
  },
  {
    role: 'HOD',
    name: 'Prof. K. S. Venkatesh',
    id: 'HOD-CSE-001',
    email: 'ks.venkatesh@college.ac.in',
    department: 'Computer Science & Engineering',
    detail: 'Head of Department • Predictive Risk Radar • Counseling Interventions Active',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=128&q=80',
  },
  {
    role: 'ADMINISTRATOR',
    name: 'Dr. S. Ramanujan',
    id: 'ADM-INST-001',
    email: 'admin@college.ac.in',
    department: 'Academic Administration',
    detail: 'Chief Administrator • AICTE 75% Rules Configured • ₹ Fee Schedules Verified',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=128&q=80',
  },
];

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (loginId: string, password: string) => Promise<{ success: boolean; error?: string; redirectUrl?: string }>;
  quickLogin: (role: UserRole) => Promise<string>;
  logout: () => void;
  activateAccount: (
    enrollmentId: string,
    activationCode: string,
    newPassword: string
  ) => Promise<{ success: boolean; message: string }>;
  switchRole: (role: UserRole) => void;
}

const TOKEN_KEY = 'academia_x_token';
const USER_KEY = 'academia_x_user';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    try {
      const storedToken = localStorage.getItem(TOKEN_KEY);
      const storedUser = localStorage.getItem(USER_KEY);
      if (storedToken && storedUser) {
        setUser(JSON.parse(storedUser));
        setToken(storedToken);
      }
    } catch {
      // Ignore parse errors
    } finally {
      setIsLoading(false);
    }
  }, []);

  const saveAuthSession = (authToken: string, authUser: User) => {
    setToken(authToken);
    setUser(authUser);
    try {
      localStorage.setItem(TOKEN_KEY, authToken);
      localStorage.setItem(USER_KEY, JSON.stringify(authUser));
    } catch {
      // Storage unavailable
    }
  };

  const getRedirectForRole = (role: UserRole): string => {
    switch (role) {
      case 'STUDENT':
        return '/student/overview';
      case 'FACULTY':
        return '/faculty/overview';
      case 'HOD':
        return '/hod/overview';
      case 'ADMINISTRATOR':
        return '/admin/overview';
      case 'STAFF':
        return '/admin/overview';
      default:
        return '/student/overview';
    }
  };

  const login = async (
    loginId: string,
    password: string
  ): Promise<{ success: boolean; error?: string; redirectUrl?: string }> => {
    setIsLoading(true);
    try {
      // Try hitting the real server API
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ loginId, password }),
      });

      const data = await response.json();
      if (response.ok && data.success) {
        saveAuthSession(data.token, data.user);
        setIsLoading(false);
        return {
          success: true,
          redirectUrl: data.redirectUrl || getRedirectForRole(data.user.role),
        };
      }

      if (!response.ok) {
        setIsLoading(false);
        return {
          success: false,
          error: data.message || data.error || 'Authentication failed',
        };
      }
    } catch {
      // Fallback for offline dev / client preview mode
      const trimmed = loginId.trim().toLowerCase();
      const persona = SEED_PERSONAS.find(
        (p) =>
          p.email.toLowerCase() === trimmed ||
          p.id.toLowerCase() === trimmed ||
          (trimmed === 'aryan@college.ac.in' && p.role === 'STUDENT')
      );

      if (persona) {
        if (password === 'Pass123!' || password.length >= 6) {
          const fallbackUser: User = {
            id: `usr-${persona.role.toLowerCase()}-001`,
            email: persona.email,
            enrollmentId: persona.id,
            fullName: persona.name,
            role: persona.role,
            department: persona.department,
            semester: persona.semester,
            section: persona.section,
            avatarUrl: persona.avatar,
            isActive: true,
            createdAt: new Date().toISOString(),
          };
          const mockToken = `mock-jwt-${persona.role.toLowerCase()}-${Date.now()}`;
          saveAuthSession(mockToken, fallbackUser);
          setIsLoading(false);
          return {
            success: true,
            redirectUrl: getRedirectForRole(persona.role),
          };
        } else {
          setIsLoading(false);
          return {
            success: false,
            error: 'Invalid password provided. (Default demo password is Pass123!)',
          };
        }
      }
    }

    setIsLoading(false);
    return {
      success: false,
      error: 'Invalid email or enrollment ID provided.',
    };
  };

  const quickLogin = async (role: UserRole): Promise<string> => {
    const persona = SEED_PERSONAS.find((p) => p.role === role) || SEED_PERSONAS[0];
    const result = await login(persona.email, 'Pass123!');
    return result.redirectUrl || getRedirectForRole(role);
  };

  const switchRole = async (role: UserRole) => {
    const persona = SEED_PERSONAS.find((p) => p.role === role) || SEED_PERSONAS[0];
    try {
      const res = await fetch('/api/auth/demo-switch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      });
      const data = await res.json();
      if (res.ok && data.success && data.token && data.user) {
        saveAuthSession(data.token, data.user);
        return;
      }
    } catch {
      // Fallback below
    }

    const newUser: User = {
      id: `usr-${persona.role.toLowerCase()}-001`,
      email: persona.email,
      enrollmentId: persona.id,
      fullName: persona.name,
      role: persona.role,
      department: persona.department,
      semester: persona.semester,
      section: persona.section,
      avatarUrl: persona.avatar,
      isActive: true,
      createdAt: new Date().toISOString(),
    };
    saveAuthSession(`mock-jwt-${role.toLowerCase()}-${Date.now()}`, newUser);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    } catch {
      // Storage unavailable
    }
  };

  const activateAccount = async (
    enrollmentId: string,
    activationCode: string,
    newPassword: string
  ): Promise<{ success: boolean; message: string }> => {
    try {
      const response = await fetch('/api/auth/activate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enrollmentId, activationCode, newPassword }),
      });
      const data = await response.json();
      if (response.ok && data.success) {
        return { success: true, message: data.message };
      }
      return {
        success: false,
        message: data.message || data.error || 'Activation failed',
      };
    } catch {
      // Fallback
      if (enrollmentId && newPassword.length >= 6) {
        return {
          success: true,
          message: 'Account activated successfully. Please sign in with your new password.',
        };
      }
      return {
        success: false,
        message: 'Invalid enrollment ID or password must be at least 6 characters.',
      };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user && token),
        isLoading,
        login,
        quickLogin,
        logout,
        activateAccount,
        switchRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
