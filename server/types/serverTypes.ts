import { Request } from 'express';
import { UserRole } from '../../src/types';

export interface JwtPayload {
  id: string;
  email: string;
  enrollmentId: string;
  role: UserRole;
  fullName: string;
  department: string;
  semester?: number;
  section?: string;
  designation?: string;
  permissions?: string[];
}

export interface AuthenticatedRequest extends Request {
  user?: JwtPayload;
}
