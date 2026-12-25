import type {
  Course,
  User,
  StudyMaterial,
  DoubtItem,
  AssignmentSubmission,
  RubricCriterion,
  BloomMatrixCell,
  QuestionPaperOutput,
} from '../types';

export interface FacultyRosterStudent extends User {
  attendancePct: number;
  cieScore: number;
}

export interface AttendanceBatchRecord {
  studentId: string;
  status: 'PRESENT' | 'ABSENT' | 'EXCUSED';
}

export interface AttendanceBatchResponse {
  success: boolean;
  markedCount: number;
  newlyShortlistedCount: number;
  message: string;
  isUpdated?: boolean;
}

export interface CIEBatchRecord {
  studentId: string;
  unitTest1: number;
  unitTest2: number;
  assignmentScore: number;
}

export interface CIEBatchResponse {
  success: boolean;
  updatedCount: number;
  message: string;
}

export interface ResourceUploadPayload {
  courseId: string;
  unitNumber: number;
  title: string;
  fileType?: 'PDF' | 'DOCX' | 'TEXT';
  fileUrl?: string;
  fileSize?: string;
  isApprovedForAI?: boolean;
  contentSnippet?: string;
}

export interface ResourceUploadResponse {
  success: boolean;
  material: StudyMaterial;
  message: string;
}

function getAuthHeader(): Record<string, string> {
  const token = localStorage.getItem('academia_x_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export const FacultyService = {
  async getCourses(): Promise<Course[]> {
    try {
      const res = await fetch('/api/faculty/courses', {
        headers: getAuthHeader(),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.courses && data.courses.length > 0) {
          return data.courses;
        }
      }
    } catch {
      // Offline fallback
    }

    return [
      {
        id: 'course-cs501',
        code: 'CS501',
        title: 'Deep Learning & Neural Architectures',
        department: 'Computer Science & Engineering',
        semester: 5,
        credits: 4,
        facultyId: 'user-fac-01',
        facultyName: 'Dr. Radhika Nair',
        syllabusUnits: [
          { unitNumber: 1, title: 'Unit 1: Foundations of Deep Learning & ERM', topics: ['Linear Models', 'Loss Surfaces', 'Backpropagation'], approvedMaterialsCount: 1 },
          { unitNumber: 2, title: 'Unit 2: Convolutional Networks & ResNets', topics: ['Convolutions', 'Residual Connections', 'BatchNorm'], approvedMaterialsCount: 1 },
          { unitNumber: 3, title: 'Unit 3: Sequence Modeling & LSTMs', topics: ['RNNs', 'Vanishing Gradients', 'LSTM Cells'], approvedMaterialsCount: 1 },
          { unitNumber: 4, title: 'Unit 4: Transformers & Attention Mechanisms', topics: ['Scaled Dot-Product', 'FlashAttention', 'Multi-Head Attention'], approvedMaterialsCount: 1 },
          { unitNumber: 5, title: 'Unit 5: Generative Models & LLMs', topics: ['VAEs', 'Diffusion Models', 'RLHF'], approvedMaterialsCount: 0 },
        ],
      },
      {
        id: 'course-cs502',
        code: 'CS502',
        title: 'Design & Analysis of Algorithms',
        department: 'Computer Science & Engineering',
        semester: 5,
        credits: 4,
        facultyId: 'user-fac-01',
        facultyName: 'Dr. Radhika Nair',
        syllabusUnits: [],
      },
      {
        id: 'course-cs503',
        code: 'CS503',
        title: 'Database Engineering & Distributed Systems',
        department: 'Computer Science & Engineering',
        semester: 5,
        credits: 3,
        facultyId: 'user-fac-01',
        facultyName: 'Dr. Radhika Nair',
        syllabusUnits: [],
      },
      {
        id: 'course-cs504',
        code: 'CS504',
        title: 'Computer Networks & Protocols',
        department: 'Computer Science & Engineering',
        semester: 5,
        credits: 3,
        facultyId: 'user-fac-01',
        facultyName: 'Dr. Radhika Nair',
        syllabusUnits: [],
      },
      {
        id: 'course-cs505',
        code: 'CS505',
        title: 'Operating Systems & Kernel Design',
        department: 'Computer Science & Engineering',
        semester: 5,
        credits: 4,
        facultyId: 'user-fac-01',
        facultyName: 'Dr. Radhika Nair',
        syllabusUnits: [],
      },
    ];
  },

  async getRoster(courseId: string): Promise<FacultyRosterStudent[]> {
    try {
      const res = await fetch(`/api/faculty/roster/${courseId}`, {
        headers: getAuthHeader(),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.students && data.students.length > 0) {
          return data.students;
        }
      }
    } catch {
      // Offline fallback
    }

    return [
      {
        id: 'user-stu-01',
        email: 'aryan.sharma@college.ac.in',
        enrollmentId: '25ENG3CAI1025',
        fullName: 'Aryan Sharma',
        role: 'STUDENT',
        department: 'Computer Science & Engineering (AI)',
        semester: 5,
        section: 'A',
        isActive: true,
        createdAt: '2026-08-01',
        attendancePct: 72.41,
        cieScore: 22.5,
      },
      {
        id: 'user-stu-02',
        email: 'priya.patel@college.ac.in',
        enrollmentId: '25ENG3CAI1026',
        fullName: 'Priya Patel',
        role: 'STUDENT',
        department: 'Computer Science & Engineering (AI)',
        semester: 5,
        section: 'A',
        isActive: true,
        createdAt: '2026-08-01',
        attendancePct: 89.29,
        cieScore: 44.0,
      },
      {
        id: 'user-stu-03',
        email: 'rohit.verma@college.ac.in',
        enrollmentId: '25ENG3CAI1027',
        fullName: 'Rohit Verma',
        role: 'STUDENT',
        department: 'Computer Science & Engineering (AI)',
        semester: 5,
        section: 'A',
        isActive: true,
        createdAt: '2026-08-01',
        attendancePct: 93.10,
        cieScore: 47.5,
      },
    ];
  },

  async getSessionAttendance(
    courseId: string,
    date: string
  ): Promise<{ exists: boolean; records: Array<{ studentId: string; status: 'PRESENT' | 'ABSENT' | 'EXCUSED' }> }> {
    try {
      const res = await fetch(`/api/faculty/attendance/session?courseId=${encodeURIComponent(courseId)}&date=${encodeURIComponent(date)}`, {
        method: 'GET',
        headers: getAuthHeader(),
      });
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // Fallback
    }
    return { exists: false, records: [] };
  },

  async submitAttendanceBatch(
    courseId: string,
    date: string,
    records: AttendanceBatchRecord[],
    allowUpdate = false
  ): Promise<AttendanceBatchResponse> {
    const res = await fetch('/api/faculty/attendance/batch', {
      method: 'POST',
      headers: getAuthHeader(),
      body: JSON.stringify({
        courseId,
        date,
        records,
        allowUpdate,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      const errMessage = data?.error?.message || data?.message || 'Attendance submission failed';
      const error: any = new Error(errMessage);
      error.status = res.status;
      error.code = data?.error?.code;
      error.canEdit = data?.canEdit;
      throw error;
    }

    return data;
  },

  async submitCIEBatch(
    courseId: string,
    records: CIEBatchRecord[]
  ): Promise<CIEBatchResponse> {
    const res = await fetch('/api/faculty/cie/batch', {
      method: 'POST',
      headers: getAuthHeader(),
      body: JSON.stringify({
        courseId,
        records,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      const errMessage = data?.error?.message || data?.message || 'CIE marks update failed';
      const error: any = new Error(errMessage);
      error.status = res.status;
      error.code = data?.error?.code;
      throw error;
    }

    return data;
  },

  async uploadResource(payload: ResourceUploadPayload): Promise<ResourceUploadResponse> {
    const res = await fetch('/api/faculty/resources/upload', {
      method: 'POST',
      headers: getAuthHeader(),
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    if (!res.ok) {
      const errMessage = data?.error?.message || data?.message || 'Resource upload failed';
      const error: any = new Error(errMessage);
      error.status = res.status;
      error.code = data?.error?.code;
      throw error;
    }

    return data;
  },

  async getResources(courseId: string): Promise<StudyMaterial[]> {
    try {
      const res = await fetch(`/api/faculty/resources/${courseId}`, {
        headers: getAuthHeader(),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.materials) {
          return data.materials;
        }
      }
    } catch {
      // Fallback
    }

    return [
      {
        id: 'mat-001',
        courseId: 'course-cs501',
        unitNumber: 3,
        title: "Prof. Verma's Notes - Unit 3: Recurrent Networks & Sequence Modeling",
        fileType: 'PDF',
        fileUrl: '/uploads/materials/cs501-unit3-notes.pdf',
        fileSize: '3.4 MB',
        uploadedBy: 'user-fac-01',
        uploadedAt: '2026-10-15 10:30:00',
        isApprovedForAI: true,
        contentSnippet: 'Temporal unfolding and vanishing gradient mitigation using LSTM constant error carousels.',
      },
      {
        id: 'mat-002',
        courseId: 'course-cs501',
        unitNumber: 2,
        title: 'Deep Residual Learning for Image Recognition - Reading Notes',
        fileType: 'PDF',
        fileUrl: '/uploads/materials/cs501-unit2-resnet.pdf',
        fileSize: '4.1 MB',
        uploadedBy: 'user-fac-01',
        uploadedAt: '2026-10-02 14:15:00',
        isApprovedForAI: true,
        contentSnippet: 'Identity shortcut formulation H(x) = F(x) + x and 1x1 conv projection layers.',
      },
      {
        id: 'mat-003',
        courseId: 'course-cs501',
        unitNumber: 4,
        title: 'FlashAttention Kernel Optimization & GPU Memory Hierarchy',
        fileType: 'PDF',
        fileUrl: '/uploads/materials/cs501-unit4-flash.pdf',
        fileSize: '2.8 MB',
        uploadedBy: 'user-fac-01',
        uploadedAt: '2026-11-01 16:45:00',
        isApprovedForAI: true,
        contentSnippet: 'Tiling online softmax into SRAM blocks to eliminate O(N^2) HBM memory traffic.',
      },
    ];
  },

  async getEscalatedDoubts(courseId?: string): Promise<DoubtItem[]> {
    try {
      const url = new URL('/api/doubts', window.location.origin);
      url.searchParams.set('state', 'ESCALATED');
      if (courseId) url.searchParams.set('courseId', courseId);

      const res = await fetch(url.toString(), {
        headers: getAuthHeader(),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.doubts) {
          return data.doubts;
        }
      }
    } catch {
      // Fallback
    }

    return [
      {
        id: 'doubt-seed-03',
        studentId: 'user-stu-01',
        studentName: 'Aryan Sharma',
        enrollmentId: '25ENG3CAI1025',
        courseId: 'course-cs501',
        courseCode: 'CS501',
        unitNumber: 1,
        questionText: 'What is the role of He (Kaiming) weight initialization in deep networks with ReLU activations?',
        state: 'ESCALATED',
        aiDraftAnswer: 'He initialization sets weights from a zero-mean Gaussian with variance 2/n_in, keeping the variance of activations and gradients constant across layers when using ReLU.',
        isPublishedFAQ: false,
        createdAt: '2026-11-14 11:20:00',
        updatedAt: '2026-11-14 12:05:00',
        provenanceCitations: [
          'AICTE CSE-501 Unit 1 Syllabus: Weight Initialization & Optimization',
        ],
      },
    ];
  },

  async getPendingSubmissions(assignmentId: string = 'all'): Promise<AssignmentSubmission[]> {
    try {
      const res = await fetch(`/api/faculty/evaluator/submissions/${assignmentId}`, {
        headers: getAuthHeader(),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.submissions) {
          return data.submissions;
        }
      }
    } catch {
      // Fallback
    }

    return [
      {
        id: 'sub-001',
        assignmentId: 'assign-cs501-02',
        assignmentTitle: 'Assignment 2: Implementing ResNet-18 Skip Connections in PyTorch',
        courseCode: 'CS501',
        studentId: 'user-stu-01',
        studentName: 'Aryan Sharma',
        enrollmentId: '25ENG3CAI1025',
        submittedAt: '2026-11-12 18:45:00',
        textContent: 'ResNet-18 Implementation and Vanishing Gradient Mitigation with ResidualBlock and Identity Shortcuts.',
        codeSnippet: 'class ResidualBlock(nn.Module): ...',
        similarityScore: 4.2,
        rubricCriteria: [
          {
            id: 'crit-01',
            name: 'Technical Correctness & Architecture',
            maxMarks: 15,
            awardedMarks: 14,
            aiSuggestedMarks: 14,
            aiReasoning: 'Residual shortcut accurately implemented with 1x1 convolution downsampling for dimension mismatch.',
            status: 'ACCEPTED',
          },
          {
            id: 'crit-02',
            name: 'Gradient Flow & Identity Mathematics',
            maxMarks: 15,
            awardedMarks: 13,
            aiSuggestedMarks: 12,
            aiReasoning: 'Comprehensive explanation of dE/dx = dE/dH * (dF/dx + 1). Minor omission on pre-activation variant.',
            status: 'ADJUSTED',
          },
          {
            id: 'crit-03',
            name: 'Code Cleanliness & PyTorch Standards',
            maxMarks: 10,
            awardedMarks: 9,
            aiSuggestedMarks: 9,
            aiReasoning: 'Modular nn.Module inheritance, clean forward pass, and He normal weight initialization.',
            status: 'ACCEPTED',
          },
          {
            id: 'crit-04',
            name: 'Empirical Loss Curve & CIFAR-10',
            maxMarks: 10,
            awardedMarks: 10,
            aiSuggestedMarks: 7,
            aiReasoning: 'Validation accuracy reaches 91.2% over 30 epochs with cosine annealing schedule.',
            status: 'OVERRIDDEN',
          },
        ],
        overallFeedback: 'Final grade adjusted by Dr. Radhika Nair: CIFAR-10 validation curve demonstrates optimal convergence.',
        facultyReviewStatus: 'PENDING',
        totalMarksAwarded: 46,
        totalMaxMarks: 50,
      },
    ];
  },

  async gradeSubmission(
    submissionId: string,
    rubricCriteria: RubricCriterion[],
    feedback?: string
  ): Promise<{
    success: boolean;
    submission: AssignmentSubmission;
    facultyOverride: boolean;
    message: string;
  }> {
    const res = await fetch('/api/faculty/evaluator/grade', {
      method: 'POST',
      headers: getAuthHeader(),
      body: JSON.stringify({
        submissionId,
        rubricCriteria,
        feedback,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      const errMessage = data?.error?.message || data?.message || 'Grading submission failed';
      const error: any = new Error(errMessage);
      error.status = res.status;
      error.code = data?.error?.code;
      throw error;
    }

    return data;
  },

  async generateBloomMatrix(payload: {
    courseId: string;
    totalMarks: number;
    matrix: BloomMatrixCell[];
    examTitle?: string;
    durationMinutes?: number;
  }): Promise<{
    success: boolean;
    paper: QuestionPaperOutput;
  }> {
    const res = await fetch('/api/faculty/bloom-matrix/generate', {
      method: 'POST',
      headers: getAuthHeader(),
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    if (!res.ok) {
      const errMessage = data?.error?.message || data?.message || 'Bloom exam generation failed';
      const error: any = new Error(errMessage);
      error.status = res.status;
      error.code = data?.error?.code;
      throw error;
    }

    return {
      success: true,
      paper: data.paper || data,
    };
  },
};
