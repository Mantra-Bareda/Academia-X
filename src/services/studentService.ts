import type {
  SubjectAttendanceSummary,
  CIEMarksRecord,
  FeeTransaction,
  RecoveryStudyPack,
  Course,
  DoubtItem,
  AppNotification,
} from '../types';

export interface StudentOverviewData {
  student: {
    id: string;
    fullName: string;
    enrollmentId: string;
    email: string;
    department: string;
    semester: number;
    section: string;
  };
  cgpa: number;
  sgpa: number;
  overallAttendance: number;
  enrolledCourses: number;
  feeStatus: string;
  currentDue: number;
  shortageAlert: boolean;
  notifications: AppNotification[];
}

export interface AttendanceResponse {
  success: boolean;
  subjects: SubjectAttendanceSummary[];
  aggregate: number;
  condonationEligibility: boolean;
}

export interface ResultsResponse {
  success: boolean;
  results: CIEMarksRecord[];
  sgpaHistory: { semester: number; sgpa: number }[];
  weakUnits: string[];
}

export interface FeesResponse {
  success: boolean;
  fees: FeeTransaction[];
  currentDue: number;
  totalPaid: number;
  totalAssessed?: number;
  hasHostel?: boolean;
  hasTransport?: boolean;
  hostelFee?: number;
  transportFee?: number;
  hostelDetails?: any;
  transportDetails?: any;
  serviceCategory?: string;
  currency: string;
  currencySymbol: string;
}

export interface FeePaymentResponse {
  success: boolean;
  message: string;
  receipt: {
    receiptNumber: string;
    amount: number;
    formattedAmount: string;
    paymentDate: string;
    paymentMethod: string;
    studentId: string;
    status: string;
  };
}

function getAuthHeader(): Record<string, string> {
  const token = localStorage.getItem('academia_x_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export const StudentService = {
  async getOverview(): Promise<StudentOverviewData> {
    try {
      const res = await fetch('/api/students/overview', {
        headers: getAuthHeader(),
      });
      if (res.ok) {
        const data = await res.json();
        return data;
      }
    } catch {
      // Offline fallback
    }

    return {
      student: {
        id: 'user-stu-01',
        fullName: 'Aryan Sharma',
        enrollmentId: '25ENG3CAI1025',
        email: 'aryan.sharma@college.ac.in',
        department: 'Computer Science & Engineering (AI)',
        semester: 5,
        section: 'A',
      },
      cgpa: 8.42,
      sgpa: 8.65,
      overallAttendance: 78.4,
      enrolledCourses: 5,
      feeStatus: 'PAID',
      currentDue: 0,
      shortageAlert: true,
      notifications: [
        {
          id: 'notif-01',
          title: 'CIE Test II Schedule Released',
          message: 'Continuous Internal Evaluation II for Semester V begins Monday.',
          targetRole: 'STUDENT',
          priority: 'NORMAL',
          createdAt: new Date().toISOString(),
        },
      ],
    };
  },

  async getAttendance(): Promise<AttendanceResponse> {
    try {
      const res = await fetch('/api/students/attendance', {
        headers: getAuthHeader(),
      });
      if (res.ok) {
        const data = await res.json();
        return data;
      }
    } catch {
      // Offline fallback
    }

    return {
      success: true,
      aggregate: 78.4,
      condonationEligibility: true,
      subjects: [
        {
          courseId: 'course-cs501',
          courseCode: 'CS501',
          courseTitle: 'Deep Learning & Neural Architectures',
          conductedLectures: 29,
          attendedLectures: 21,
          percentage: 72.41,
          status: 'CONDONATION_ZONE',
          classesNeededFor75: 3,
          safeToBunk: 0,
        },
        {
          courseId: 'course-cs502',
          courseCode: 'CS502',
          courseTitle: 'Design and Analysis of Algorithms',
          conductedLectures: 28,
          attendedLectures: 25,
          percentage: 89.29,
          status: 'SAFE',
          classesNeededFor75: 0,
          safeToBunk: 5,
        },
        {
          courseId: 'course-cs503',
          courseCode: 'CS503',
          courseTitle: 'Database Engineering & Distributed Systems',
          conductedLectures: 26,
          attendedLectures: 24,
          percentage: 92.31,
          status: 'SAFE',
          classesNeededFor75: 0,
          safeToBunk: 6,
        },
        {
          courseId: 'course-cs504',
          courseCode: 'CS504',
          courseTitle: 'Natural Language Processing & LLMs',
          conductedLectures: 25,
          attendedLectures: 20,
          percentage: 80.0,
          status: 'SAFE',
          classesNeededFor75: 0,
          safeToBunk: 1,
        },
        {
          courseId: 'course-cs505',
          courseCode: 'CS505',
          courseTitle: 'Cloud Computing & MLOps',
          conductedLectures: 24,
          attendedLectures: 19,
          percentage: 79.17,
          status: 'SAFE',
          classesNeededFor75: 0,
          safeToBunk: 1,
        },
      ],
    };
  },

  async getCourses(): Promise<{ success: boolean; courses: Course[] }> {
    try {
      const res = await fetch('/api/students/courses', {
        headers: getAuthHeader(),
      });
      if (res.ok) {
        const data = await res.json();
        return data;
      }
    } catch {
      // Offline fallback
    }

    return {
      success: true,
      courses: [
        {
          id: 'course-cs501',
          code: 'CS501',
          title: 'Deep Learning & Neural Architectures',
          department: 'Computer Science & Engineering (AI)',
          semester: 5,
          credits: 4,
          facultyId: 'user-fac-01',
          facultyName: 'Dr. Radhika Nair',
          syllabusUnits: [
            {
              unitNumber: 1,
              title: 'Unit 1: Foundations & Optimization',
              topics: ['Empirical Risk Minimization', 'Backpropagation', 'He Initialization'],
              approvedMaterialsCount: 2,
            },
            {
              unitNumber: 2,
              title: 'Unit 2: ConvNets & Residual Architectures',
              topics: ['2D Convolutions', 'ResNet Skip Connections', 'BatchNorm'],
              approvedMaterialsCount: 3,
            },
            {
              unitNumber: 3,
              title: 'Unit 3: Sequence Modeling & Attention',
              topics: ['LSTM Cells', 'Vanishing Gradients', 'Attention Mechanism'],
              approvedMaterialsCount: 4,
            },
            {
              unitNumber: 4,
              title: 'Unit 4: Transformers & Scaling Laws',
              topics: ['Self-Attention', 'FlashAttention', 'Positional Encoding'],
              approvedMaterialsCount: 2,
            },
            {
              unitNumber: 5,
              title: 'Unit 5: Generative Models & Diffusion',
              topics: ['VAEs', 'Denoising Diffusion', 'Classifier-Free Guidance'],
              approvedMaterialsCount: 1,
            },
          ],
        },
      ],
    };
  },

  async getResults(): Promise<ResultsResponse> {
    try {
      const res = await fetch('/api/students/results', {
        headers: getAuthHeader(),
      });
      if (res.ok) {
        const data = await res.json();
        return data;
      }
    } catch {
      // Offline fallback
    }

    return {
      success: true,
      results: [
        {
          id: 'cie-01',
          studentId: 'user-stu-01',
          courseId: 'course-cs501',
          courseCode: 'CS501',
          courseTitle: 'Deep Learning & Neural Architectures',
          unitTest1: 8.5,
          unitTest2: 9.0,
          assignmentScore: 5.0,
          totalInternal: 22.5,
          maxInternal: 50.0,
          isWeak: true,
        },
        {
          id: 'cie-02',
          studentId: 'user-stu-01',
          courseId: 'course-cs502',
          courseCode: 'CS502',
          courseTitle: 'Design and Analysis of Algorithms',
          unitTest1: 17.5,
          unitTest2: 18.0,
          assignmentScore: 9.0,
          totalInternal: 44.5,
          maxInternal: 50.0,
          isWeak: false,
        },
        {
          id: 'cie-03',
          studentId: 'user-stu-01',
          courseId: 'course-cs503',
          courseCode: 'CS503',
          courseTitle: 'Database Engineering & Distributed Systems',
          unitTest1: 16.0,
          unitTest2: 17.0,
          assignmentScore: 8.5,
          totalInternal: 41.5,
          maxInternal: 50.0,
          isWeak: false,
        },
        {
          id: 'cie-04',
          studentId: 'user-stu-01',
          courseId: 'course-cs504',
          courseCode: 'CS504',
          courseTitle: 'Natural Language Processing & LLMs',
          unitTest1: 15.0,
          unitTest2: 15.5,
          assignmentScore: 8.0,
          totalInternal: 38.5,
          maxInternal: 50.0,
          isWeak: false,
        },
        {
          id: 'cie-05',
          studentId: 'user-stu-01',
          courseId: 'course-cs505',
          courseCode: 'CS505',
          courseTitle: 'Cloud Computing & MLOps',
          unitTest1: 16.5,
          unitTest2: 16.0,
          assignmentScore: 8.5,
          totalInternal: 41.0,
          maxInternal: 50.0,
          isWeak: false,
        },
      ],
      sgpaHistory: [
        { semester: 1, sgpa: 8.2 },
        { semester: 2, sgpa: 8.35 },
        { semester: 3, sgpa: 8.5 },
        { semester: 4, sgpa: 8.68 },
        { semester: 5, sgpa: 8.42 },
      ],
      weakUnits: ['CS501: Unit Test 1 & 2 Remediation Required (<25/50)'],
    };
  },

  async getFees(): Promise<FeesResponse> {
    try {
      const res = await fetch('/api/students/fees', {
        headers: getAuthHeader(),
      });
      if (res.ok) {
        const data = await res.json();
        return data;
      }
    } catch {
      // Offline fallback
    }

    return {
      success: true,
      currency: 'INR',
      currencySymbol: '₹',
      currentDue: 0,
      totalPaid: 52000,
      fees: [
        {
          id: 'fee-01',
          studentId: 'user-stu-01',
          enrollmentId: '25ENG3CAI1025',
          semester: 5,
          academicYear: '2026-27',
          tuitionFee: 42000,
          examFee: 3500,
          labFee: 4500,
          libraryFee: 2000,
          totalAmount: 52000,
          amountPaid: 52000,
          balanceDue: 0,
          status: 'PAID',
          paymentDate: '2026-07-15 10:30:00',
          receiptNumber: 'REC-2026-SEM5-8492',
        },
      ],
    };
  },

  async payFee(amount: number, feeId?: string): Promise<FeePaymentResponse> {
    const res = await fetch('/api/students/fees/pay', {
      method: 'POST',
      headers: getAuthHeader(),
      body: JSON.stringify({ amount, feeId, paymentMethod: 'ONLINE_NETBANKING' }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || 'Payment processing failed');
    }
    return res.json();
  },

  async getRecoveryPack(courseId: string): Promise<RecoveryStudyPack> {
    try {
      const res = await fetch(`/api/students/recovery-pack/${courseId}`, {
        headers: getAuthHeader(),
      });
      if (res.ok) {
        const data = await res.json();
        return data.recoveryPack || data;
      }
    } catch {
      // Fallback
    }

    return {
      id: `rec-fallback-${courseId}`,
      studentId: 'user-stu-01',
      courseId,
      courseCode: courseId.toUpperCase(),
      triggerReason: 'ATTENDANCE_SHORTAGE',
      generatedAt: new Date().toISOString(),
      summaryNotes:
        'Targeted remediation on Backpropagation Through Time and Recurrent Neural Architectures.',
      formulaSheet: [
        'Attention(Q, K, V) = softmax(Q * K^T / sqrt(d_k)) * V',
        'C_t = f_t * C_{t-1} + i_t * C~_t',
        'f_t = sigmoid(W_f [h_{t-1}, x_t] + b_f)',
      ],
      keyQuestions: [
        {
          question: 'Derive the computational output dimensions for 224x224x3 with 7x7 conv, stride 2, pad 3.',
          modelAnswer: 'Output = floor((224 - 7 + 2*3)/2) + 1 = 112x112.',
          difficulty: 'MEDIUM',
          bloomsLevel: 'L3 Apply',
        },
      ],
      provenanceSources: [
        {
          materialTitle: "Prof. Verma's Notes - Unit 3 (Approved)",
          unitNumber: 3,
          facultyVerified: true,
        },
      ],
    };
  },

  async generateRecoveryPack(
    courseId: string,
    triggerReason: 'ATTENDANCE_SHORTAGE' | 'WEAK_INTERNAL_MARKS' | 'CURRICULUM_REMEDIATION' = 'ATTENDANCE_SHORTAGE'
  ): Promise<RecoveryStudyPack> {
    const res = await fetch('/api/students/recovery-pack/generate', {
      method: 'POST',
      headers: getAuthHeader(),
      body: JSON.stringify({ courseId, triggerReason }),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || 'Failed to synthesize recovery pack');
    }
    const data = await res.json();
    return data.recoveryPack || data;
  },

  async getDoubts(): Promise<DoubtItem[]> {
    try {
      const res = await fetch('/api/doubts', {
        headers: getAuthHeader(),
      });
      if (res.ok) {
        const data = await res.json();
        return data.doubts || data;
      }
    } catch {
      // Fallback
    }

    return [
      {
        id: 'doubt-01',
        studentId: 'user-stu-01',
        studentName: 'Aryan Sharma',
        enrollmentId: '25ENG3CAI1025',
        courseId: 'course-cs501',
        courseCode: 'CS501',
        unitNumber: 3,
        questionText: 'Why does the residual connection in ResNet prevent gradient vanishing during backpropagation?',
        state: 'VERIFIED_PUBLISHED',
        facultyVerifiedAnswer: 'Because dE/dx = dE/dH * (dF/dx + 1). The +1 term guarantees that gradients flow directly through the identity shortcut even if dF/dx approaches zero.',
        verifiedByFacultyName: 'Dr. Radhika Nair',
        isPublishedFAQ: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        provenanceCitations: ["Prof. Verma's Notes - Unit 3"],
      },
      {
        id: 'doubt-02',
        studentId: 'user-stu-01',
        studentName: 'Aryan Sharma',
        enrollmentId: '25ENG3CAI1025',
        courseId: 'course-cs501',
        courseCode: 'CS501',
        unitNumber: 4,
        questionText: 'How does FlashAttention avoid materializing the full N x N attention matrix in High Bandwidth Memory (HBM)?',
        state: 'AI_DRAFTED',
        aiDraftAnswer: 'FlashAttention uses online softmax tiling inside fast GPU SRAM. It computes softmax incrementally in blocks without writing the N x N attention matrix to slow HBM.',
        isPublishedFAQ: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        provenanceCitations: ['Unit 4 Lecture Transcripts'],
      },
    ];
  },
};
