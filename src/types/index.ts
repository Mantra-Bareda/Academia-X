// Shared Domain Models matching TRD.md

export type UserRole = 'STUDENT' | 'FACULTY' | 'HOD' | 'ADMINISTRATOR' | 'STAFF';

export type UserPermission =
  | 'CAN_MANAGE_PLACEMENTS'   // TPO / Corporate Placements
  | 'CAN_MANAGE_FEES'         // Accounts & Fee Ledger
  | 'CAN_MANAGE_HOSTEL_MESS'  // Campus Living & Housing
  | 'CAN_MANAGE_ADMISSIONS'   // Admissions & Enrollment Desk
  | 'CAN_MANAGE_CERTIFICATES';// Registrar & Verification Desk

export interface User {
  id: string;
  email: string;
  enrollmentId: string; // e.g. "25ENG3CAI1025" or "FAC-CSE-042"
  fullName: string;
  role: UserRole;
  department: string;   // e.g. "Computer Science & Engineering (AI)"
  semester?: number;    // 1 to 8 (for students)
  section?: string;     // e.g. "A", "B"
  avatarUrl?: string;
  designation?: string;
  permissions?: string[];
  isActive: boolean;
  createdAt: string;
}

export interface Course {
  id: string;
  code: string;         // e.g. "CS501"
  title: string;        // e.g. "Deep Learning & Neural Architectures"
  department: string;
  semester: number;
  credits: number;      // e.g. 4
  facultyId: string;
  facultyName: string;
  syllabusUnits: SyllabusUnit[];
  materials?: StudyMaterial[];
}

export interface SyllabusUnit {
  id?: string;
  unitNumber: number;   // 1 to 5
  title: string;        // e.g. "Unit 3: Recurrent Networks & Sequence Modeling"
  topics: string[];
  approvedMaterialsCount: number;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  courseId: string;
  date: string;         // YYYY-MM-DD
  status: 'PRESENT' | 'ABSENT' | 'EXCUSED';
  conductedBy: string;
}

export interface SubjectAttendanceSummary {
  courseId: string;
  courseCode: string;
  courseTitle: string;
  conductedLectures: number;
  attendedLectures: number;
  percentage: number;
  status: 'SAFE' | 'CONDONATION_ZONE' | 'DETAINED'; // >=75% safe, 65-74% condonable, <65% detained
  classesNeededFor75: number;
  safeToBunk: number;
}

export interface CIEMarksRecord {
  id: string;
  studentId: string;
  courseId: string;
  courseCode?: string;
  courseTitle?: string;
  unitTest1: number;    // Out of 20
  unitTest2: number;    // Out of 20
  assignmentScore: number; // Out of 10
  totalInternal: number;   // Out of 50
  maxInternal: number;
  isWeak: boolean;      // Trigger for Recovery Pack if < 25/50
}

export interface RecoveryStudyPack {
  id: string;
  studentId: string;
  courseId: string;
  courseCode: string;
  triggerReason: 'ATTENDANCE_SHORTAGE' | 'WEAK_INTERNAL_MARKS';
  generatedAt: string;
  summaryNotes: string;
  formulaSheet: string[];
  keyQuestions: {
    question: string;
    modelAnswer: string;
    difficulty: 'EASY' | 'MEDIUM' | 'HARD';
    bloomsLevel: string;
  }[];
  provenanceSources: {
    materialTitle: string;
    unitNumber: number;
    facultyVerified: boolean;
  }[];
}

export interface StudyMaterial {
  id: string;
  courseId: string;
  unitNumber: number;
  title: string;
  fileType: 'PDF' | 'DOCX' | 'TEXT';
  fileUrl: string;
  fileSize: string;
  uploadedBy: string;
  uploadedAt: string;
  isApprovedForAI: boolean; // Provenance Flag
  contentSnippet: string;
}

export type DoubtState = 'SUBMITTED' | 'AI_DRAFTED' | 'ESCALATED' | 'VERIFIED_PUBLISHED';

export interface DoubtItem {
  id: string;
  studentId: string;
  studentName: string;
  enrollmentId: string;
  courseId: string;
  courseCode: string;
  unitNumber: number;
  questionText: string;
  state: DoubtState;
  aiDraftAnswer?: string;
  facultyVerifiedAnswer?: string;
  verifiedByFacultyName?: string;
  isPublishedFAQ: boolean;
  createdAt: string;
  updatedAt: string;
  provenanceCitations: string[];
}

export interface RubricCriterion {
  id: string;
  name: string;        // e.g. "Technical Correctness & Architecture"
  maxMarks: number;     // e.g. 10
  awardedMarks: number; // Faculty finalized mark
  aiSuggestedMarks: number;
  aiReasoning: string;
  status: 'ACCEPTED' | 'ADJUSTED' | 'OVERRIDDEN';
}

export interface AssignmentSubmission {
  id: string;
  assignmentId: string;
  assignmentTitle: string;
  courseCode: string;
  studentId: string;
  studentName: string;
  enrollmentId: string;
  submittedAt: string;
  textContent: string;
  codeSnippet?: string;
  similarityScore: number; // 0-100%
  rubricCriteria: RubricCriterion[];
  overallFeedback: string;
  facultyReviewStatus: 'PENDING' | 'GRADED';
  totalMarksAwarded?: number;
  totalMaxMarks: number;
  facultyOverride?: boolean;
}

export interface BloomMatrixCell {
  unitNumber: number;
  bloomLevel: 'L1_REMEMBER' | 'L2_UNDERSTAND' | 'L3_APPLY' | 'L4_ANALYZE' | 'L5_EVALUATE' | 'L6_CREATE';
  marksAssigned: number;
  questionCount: number;
}

export interface QuestionPaperOutput {
  id: string;
  examTitle: string;     // e.g. "Mid-Semester Assessment III"
  courseCode: string;
  courseTitle: string;
  totalMarks: number;
  durationMinutes: number;
  bloomDistribution: Record<string, number>;
  questions: {
    questionNumber: string; // e.g. "Q1(a)"
    unitNumber: number;
    bloomLevel: string;
    marks: number;
    questionText: string;
  }[];
  markingScheme: {
    questionNumber: string;
    markingPoints: string[];
    splitUp: string;
  }[];
  modelAnswers: {
    questionNumber: string;
    modelSolution: string;
    keyDiagramOrEquation?: string;
  }[];
}

export interface StudentRiskProfile {
  studentId: string;
  fullName: string;
  enrollmentId: string;
  department: string;
  semester: number;
  section: string;
  aggregateAttendance: number;
  attendanceVelocity: number; // % change over past 14 days
  averageCIEPercentage: number;
  unresolvedDoubtsCount: number;
  compositeRiskScore: number; // 0-100 scale
  riskTier: 'HIGH' | 'MEDIUM' | 'LOW';
  interventions: {
    id: string;
    loggedBy: string;
    date: string;
    actionTaken: string;
    notes: string;
  }[];
}

export interface FeeTransaction {
  id: string;
  studentId: string;
  enrollmentId: string;
  semester: number;
  academicYear: string;
  tuitionFee: number;
  examFee: number;
  labFee: number;
  libraryFee: number;
  hostelFee?: number;
  hostelDetails?: {
    blockName: string;
    roomNumber: string;
    roomType?: string;
    feePerSemester?: number;
  } | null;
  hasHostel?: boolean;
  transportFee?: number;
  transportDetails?: {
    routeNumber: string;
    routeName: string;
    passNumber?: string;
    feeAmount?: number;
  } | null;
  hasTransport?: boolean;
  serviceCategory?: 'HOSTEL_AND_TRANSPORT' | 'HOSTELLER' | 'DAY_SCHOLAR_TRANSPORT' | 'DAY_SCHOLAR_DIRECT';
  totalAmount: number;
  amountPaid: number;
  balanceDue: number;
  status: 'PAID' | 'PENDING' | 'PARTIAL';
  paymentDate?: string;
  receiptNumber?: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  targetRole: string;
  priority: 'NORMAL' | 'URGENT';
  createdAt: string;
}

export interface InstitutionalPolicy {
  key: string;
  value: string;
  description?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}
