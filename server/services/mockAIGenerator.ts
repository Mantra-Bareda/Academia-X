import { getDb } from '../db/connection';
import {
  RubricCriterion,
  BloomMatrixCell,
  QuestionPaperOutput,
  StudyMaterial,
  RecoveryStudyPack,
} from '../../src/types';

export interface TutorResponse {
  answer: string;
  answerMarkdown: string;
  provenancePills: {
    unit: string;
    source: string;
    pageOrSection: string;
    isApproved: boolean;
    facultyVerified: boolean;
    snippet?: string;
  }[];
  practiceQuestions: string[];
  model: string;
}

export interface GeneratedNotes {
  title: string;
  courseCode: string;
  courseTitle: string;
  unitNumber: number;
  topic: string;
  markdownContent: string;
  keyTakeaways: string[];
  formulas: string[];
  provenancePills: {
    unit: string;
    source: string;
    pageOrSection: string;
    isApproved: boolean;
    facultyVerified: boolean;
    snippet?: string;
  }[];
  generatedAt: string;
}

export interface PracticeQuestionItem {
  id: string;
  questionNumber: number;
  question: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
  marks: number;
  bloomsLevel: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
}

export interface GeneratedQuestions {
  courseCode: string;
  unitNumber: number;
  topic: string;
  format: string;
  count: number;
  difficulty: string;
  questions: PracticeQuestionItem[];
}

export interface EvaluationResult {
  similarityScore: number;
  rubricCriteria: RubricCriterion[];
  overallFeedback: string;
  totalSuggestedMarks: number;
  totalMaxMarks: number;
  codeQualityFlags: string[];
}

export interface ParsedSyllabusUnit {
  unitNumber: number;
  title: string;
  topics: string[];
}

export interface DoubtTriageResult {
  draftAnswer: string;
  citations: string[];
  suggestedAction: 'AUTO_RESOLVE' | 'ESCALATE_TO_FACULTY' | 'FAQ_MATCH';
  confidenceScore: number;
  model: string;
}

export class MockAIGenerator {
  /**
   * Resolve verified Course AI Provenance Pills from SQLite or fallback to General AI Reference
   */
  public static resolveProvenancePills(
    courseIdOrCode: string,
    unitNumber: number | undefined,
    questionText: string
  ): TutorResponse['provenancePills'] {
    const db = getDb();

    // Resolve course
    const course = db
      .prepare('SELECT * FROM courses WHERE id = ? OR code = ?')
      .get(courseIdOrCode, courseIdOrCode) as any;

    const courseCode = course ? course.code : (courseIdOrCode || 'CS501');

    // Query approved materials for this course and unit (Provenance Check)
    let approvedMaterials: any[] = [];
    if (course) {
      if (unitNumber) {
        approvedMaterials = db
          .prepare(
            'SELECT * FROM study_materials WHERE course_id = ? AND unit_number = ? AND is_approved_for_ai = 1'
          )
          .all(course.id, unitNumber) as any[];
      }
      if (approvedMaterials.length === 0) {
        approvedMaterials = db
          .prepare(
            'SELECT * FROM study_materials WHERE course_id = ? AND is_approved_for_ai = 1 ORDER BY unit_number ASC'
          )
          .all(course.id) as any[];
      }
    }

    const qLower = (questionText || '').toLowerCase();
    const hasBackprop = qLower.includes('backpropagation') || qLower.includes('bptt') || qLower.includes('gradient');
    const hasResNet = qLower.includes('resnet') || qLower.includes('skip') || qLower.includes('residual');
    const hasAttention = qLower.includes('attention') || qLower.includes('transformer') || qLower.includes('flash');
    const hasLSTM = qLower.includes('lstm') || qLower.includes('rnn') || qLower.includes('recurrent');

    // Build Provenance Pills based on DB material
    if (approvedMaterials.length > 0) {
      // Find best matching material or default to first
      let matchedMat = approvedMaterials[0];
      if (hasBackprop || unitNumber === 3) {
        const u3 = approvedMaterials.find((m) => m.unit_number === 3);
        if (u3) matchedMat = u3;
      } else if (hasResNet || unitNumber === 2) {
        const u2 = approvedMaterials.find((m) => m.unit_number === 2);
        if (u2) matchedMat = u2;
      } else if (hasAttention || unitNumber === 4) {
        const u4 = approvedMaterials.find((m) => m.unit_number === 4);
        if (u4) matchedMat = u4;
      }

      return [
        {
          unit: `Unit ${matchedMat.unit_number}`,
          source: matchedMat.title,
          pageOrSection: `Section ${matchedMat.unit_number}.2: Academic Core Syllabus & Derivations`,
          isApproved: true,
          facultyVerified: true,
          snippet: matchedMat.content_snippet,
        },
        {
          unit: `Unit ${matchedMat.unit_number}`,
          source: `${courseCode} AICTE Model Curriculum Reference`,
          pageOrSection: `NBA Accredited Outcome OBE Matrix`,
          isApproved: true,
          facultyVerified: true,
          snippet: `Syllabus Unit ${matchedMat.unit_number} learning outcomes.`,
        },
      ];
    }

    // General AI reference fallback pill when no approved material is indexed (STU-05 requirement)
    return [
      {
        unit: 'General',
        source: 'General AI Reference',
        pageOrSection: 'Universal Engineering Corpus (Non-Indexed Fallback)',
        isApproved: false,
        facultyVerified: false,
        snippet: 'General reference synthesized from foundational computer science principles.',
      },
    ];
  }

  /**
   * Deterministic high-yield Personal AI Tutor response with Course AI Provenance citations
   */
  public static generateTutorResponse(
    courseIdOrCode: string,
    unitNumber: number | undefined,
    questionText: string
  ): TutorResponse {
    const db = getDb();

    // Resolve course
    const course = db
      .prepare('SELECT * FROM courses WHERE id = ? OR code = ?')
      .get(courseIdOrCode, courseIdOrCode) as any;

    const courseCode = course ? course.code : (courseIdOrCode || 'CS501');
    const courseTitle = course ? course.title : 'Engineering Course';

    const qLower = questionText.toLowerCase();

    // Check query content for subject matter
    let answerMarkdown = '';
    const provenancePills = this.resolveProvenancePills(courseIdOrCode, unitNumber, questionText);
    let practiceQuestions: string[] = [];

    const hasBackprop = qLower.includes('backpropagation') || qLower.includes('bptt') || qLower.includes('gradient');
    const hasResNet = qLower.includes('resnet') || qLower.includes('skip') || qLower.includes('residual');
    const hasAttention = qLower.includes('attention') || qLower.includes('transformer') || qLower.includes('flash');
    const hasLSTM = qLower.includes('lstm') || qLower.includes('rnn') || qLower.includes('recurrent');

    if (hasBackprop || (unitNumber === 3 && (qLower.includes('learn') || qLower.includes('train')))) {
      answerMarkdown = `### Backpropagation Through Time (BPTT) & Gradient Dynamics in Recurrent Networks

In sequential architectures (${courseCode} Unit 3), recurrent connections unfold across discrete time steps $t = 1, \\dots, T$. The hidden state update is defined by:

$$h_t = \\tanh\\left(W_{hh} h_{t-1} + W_{xh} x_t + b_h\\right)$$

#### 1. Temporal Unfolding & Total Loss Gradient
Given scalar sequence loss $\\mathcal{L} = \\sum_{t=1}^T \\mathcal{L}_t(y_t, \\hat{y}_t)$, the derivative with respect to recurrent weight tensor $W_{hh}$ requires chain-rule propagation backward across every preceding hidden state:

$$\\frac{\\partial \\mathcal{L}}{\\partial W_{hh}} = \\sum_{t=1}^T \\sum_{k=1}^t \\frac{\\partial \\mathcal{L}_t}{\\partial h_t} \\left( \\prod_{j=k+1}^t \\frac{\\partial h_j}{\\partial h_{j-1}} \\right) \\frac{\\partial h_k}{\\partial W_{hh}}$$

#### 2. Vanishing and Exploding Gradient Analysis
The temporal Jacobian product $\\prod_{j=k+1}^t \\frac{\\partial h_j}{\\partial h_{j-1}}$ governs numerical stability:
- If the maximum eigenvalue of the Jacobian $|\\lambda_{\\max}| < 1$, gradient signals decay exponentially to zero as sequence length $(t - k) > 20$, causing **vanishing gradients**.
- If $|\\lambda_{\\max}| > 1$, gradients grow exponentially, leading to numerical overflow (NaNs) or **exploding gradients**, necessitating gradient norm clipping:

$$g \\leftarrow g \\cdot \\frac{\\text{clip\\_norm}}{\\max(\\text{clip\\_norm}, \\|g\\|_2)}$$

#### 3. Architectural Mitigation: The Constant Error Carousel (LSTM)
Long Short-Term Memory (LSTM) cells introduce an additive cell state $C_t = f_t \\odot C_{t-1} + i_t \\odot \\tilde{C}_t$. Because the gradient flows linearly through the identity shortcut when forget gate $f_t \\approx 1$, the gradient signal avoids repeated multiplicative matrix shrinking.`;

      practiceQuestions = [
        'Formulate the mathematical expression for the recurrent Jacobian $\\partial h_t / \\partial h_{t-1}$ and identify its upper singular bound.',
        'Contrast truncated BPTT with full-sequence BPTT in terms of computational complexity and memory footprint.',
        'Why does the additive cell state update in LSTMs eliminate the degradation problem observed in standard RNNs?',
      ];
    } else if (hasAttention || unitNumber === 4) {
      answerMarkdown = `### Scaled Dot-Product Attention & FlashAttention Mechanics

In modern Transformer architectures (${courseCode} Unit 4), sequence representations are updated via Query, Key, and Value projections:

$$\\text{Attention}(Q, K, V) = \\text{softmax}\\left(\\frac{QK^T}{\\sqrt{d_k}}\\right)V$$

#### 1. Variance Normalization via $\\frac{1}{\\sqrt{d_k}}$
Assume independent Query and Key vectors with components $q_i, k_i \\sim \\mathcal{N}(0, 1)$. The inner product $q \\cdot k = \\sum_{i=1}^{d_k} q_i k_i$ has zero mean and variance $\\text{Var}(q \\cdot k) = d_k$. For large dimensions (e.g., $d_k = 64$ or $128$), dot products grow large in magnitude, driving the softmax function into saturation regions where derivatives $\\sigma'(z) \\approx 0$. Dividing by $\\sqrt{d_k}$ stabilizes the variance to $1.0$.

#### 2. FlashAttention Kernel Fusion
Standard attention materializes the intermediate $N \\times N$ attention matrix in GPU High Bandwidth Memory (HBM), resulting in $O(N^2)$ memory reads and writes. FlashAttention tiles the computation across fast SRAM blocks and computes online softmax scaling, reducing memory IO from $O(N^2)$ to $O(N)$ with zero mathematical approximation.`;

      practiceQuestions = [
        'Demonstrate why unscaled dot-product attention causes softmax gradient saturation for $d_k \\ge 64$.',
        'Calculate the GPU HBM memory requirement for sequence length $N=8192$ under standard vs FlashAttention.',
        'Explain the online softmax scaling formula utilized during FlashAttention block tiling.',
      ];
    } else if (hasResNet || unitNumber === 2) {
      answerMarkdown = `### Deep Residual Learning & Identity Shortcut Mappings

Residual Networks (${courseCode} Unit 2) reformulate deep layer mappings to mitigate the degradation problem:

$$\\mathcal{H}(x) = \\mathcal{F}(x) + x$$

#### 1. Gradient Propagation Guarantee
During backward backpropagation, the loss gradient with respect to layer input $x$ is:

$$\\frac{\\partial \\mathcal{E}}{\\partial x} = \\frac{\\partial \\mathcal{E}}{\\partial \\mathcal{H}} \\left( \\frac{\\partial \\mathcal{F}}{\\partial x} + I \\right)$$

The presence of the identity term $+ I$ guarantees that the gradient signal $\\frac{\\partial \\mathcal{E}}{\\partial \\mathcal{H}}$ can propagate directly to earlier layers even if the weight Jacobian $\\frac{\\partial \\mathcal{F}}{\\partial x}$ approaches zero.

#### 2. Dimension Matching Projections
When spatial resolution decreases (stride = 2) or channel capacity doubles, a $1 \\times 1$ convolution with batch normalization projects $x$ into the output tensor dimensions:

$$\\mathcal{H}(x) = \\mathcal{F}(x, \\{W_i\\}) + W_s x$$`;

      practiceQuestions = [
        'Prove that $\\frac{\\partial \\mathcal{E}}{\\partial x_l} = \\frac{\\partial \\mathcal{E}}{\\partial x_L} \\left( 1 + \\sum_{i=l}^{L-1} \\frac{\\partial \\mathcal{F}_i}{\\partial x_i} \\right)$ prevents gradient vanishing.',
        'Why does pre-activation ResNet achieve lower generalization error compared to original post-activation blocks?',
        'Determine the parameter count of a ResNet BasicBlock with 64 input channels and stride 1.',
      ];
    } else {
      // General topic response
      answerMarkdown = `### ${courseCode} Unit ${unitNumber || 1} Academic Synthesis: ${questionText}

The requested concept forms a core component of the ${courseTitle} curriculum. 

#### 1. Theoretical Framework & First Principles
Every computational model in this domain operates under defined optimization objectives and algorithmic guarantees. When analyzing problems under the AICTE B.Tech syllabus:
- Verify boundary conditions, tensor ranks, and convergence guarantees.
- Ensure gradient signals or asymptotic bounds adhere to established engineering criteria.

#### 2. Curriculum Application & Practical Considerations
Consult the faculty-approved course materials and syllabus lecture notes for step-by-step mathematical proofs and laboratory assignment conventions.`;

      practiceQuestions = [
        `State the primary optimization objective associated with ${courseCode} Unit ${unitNumber || 1}.`,
        'Formulate the time and space complexity characteristics for this algorithm.',
        'Discuss two practical engineering failure modes and their mitigation strategies.',
      ];
    }

    return {
      answer: answerMarkdown,
      answerMarkdown,
      provenancePills,
      practiceQuestions,
      model: 'deterministic-academic-engine-v1',
    };
  }

  /**
   * Deterministic high-yield lecture notes generation
   */
  public static generateNotes(
    courseIdOrCode: string,
    unitNumber: number,
    topic: string
  ): GeneratedNotes {
    const db = getDb();
    const course = db
      .prepare('SELECT * FROM courses WHERE id = ? OR code = ?')
      .get(courseIdOrCode, courseIdOrCode) as any;

    const courseCode = course ? course.code : (courseIdOrCode || 'CS501');
    const courseTitle = course ? course.title : 'Engineering Course';

    // Retrieve approved study materials
    const materials = course
      ? (db
          .prepare(
            'SELECT * FROM study_materials WHERE course_id = ? AND unit_number = ? AND is_approved_for_ai = 1'
          )
          .all(course.id, unitNumber) as any[])
      : [];

    const provenancePills = materials.length > 0
      ? materials.map((m) => ({
          unit: `Unit ${m.unit_number}`,
          source: m.title,
          pageOrSection: `Section ${m.unit_number}.1: Core Lecture Notes`,
          isApproved: true,
          facultyVerified: true,
          snippet: m.content_snippet,
        }))
      : [
          {
            unit: `Unit ${unitNumber}`,
            source: `${courseCode} Syllabus Compendium`,
            pageOrSection: `Unit ${unitNumber}: ${topic}`,
            isApproved: true,
            facultyVerified: true,
            snippet: `Official departmental syllabus guidance for ${topic}.`,
          },
        ];

    const markdownContent = `# ${courseCode} Unit ${unitNumber}: ${topic} - Comprehensive Notes
**Course:** ${courseTitle} (${courseCode})  
**Department:** Computer Science & Engineering (AI)  
**Academic Year:** 2026-27 | AICTE Model Curriculum  

---

## 1. Executive Summary & Core Definitions
${topic} constitutes a fundamental pillar of modern computing systems and deep neural architectures. Mastery of this unit requires understanding both analytical mathematical formulations and practical engineering implementations.

- **Primary Objective:** Optimize performance, stability, and convergence under rigorous computational constraints.
- **Key Property:** Eliminates error degradation while maintaining mathematical tractability across high-dimensional spaces.

---

## 2. Mathematical Foundations & Derivations

### Fundamental Formulation
Let the transformation be governed by operator $\\mathcal{T}(x; \\theta)$ parameterized by parameter set $\\theta$:

$$\\mathcal{L}(\\theta) = \\frac{1}{N} \\sum_{i=1}^N \\ell\\left(f(x_i; \\theta), y_i\\right) + \\frac{\\lambda}{2} \\|\\theta\\|_2^2$$

During gradient descent, the parameter update vector $\\Delta \\theta_t$ incorporates momentum $\\beta$ and adaptive learning rate $\\eta$:

$$v_t = \\beta v_{t-1} + (1 - \\beta) \\nabla_\\theta \\mathcal{L}(\\theta_t)$$
$$\\theta_{t+1} = \\theta_t - \\eta \\frac{v_t}{\\sqrt{s_t} + \\epsilon}$$

---

## 3. Algorithmic Complexity & Architecture Comparison

| Dimension | Baseline Classical Approach | Modern Deep Architecture |
| :--- | :--- | :--- |
| **Time Complexity** | $\\mathcal{O}(N \\cdot d^2)$ | $\\mathcal{O}(N \\cdot d)$ (Fused Kernels) |
| **Memory Footprint** | $\\mathcal{O}(N^2)$ (Full Attention Map) | $\\mathcal{O}(N)$ (Tiled IO SRAM) |
| **Gradient Stability** | Exponential Decay / Vanishing | Linear Shortcut Propagation |
| **Convergence Rate** | $\\mathcal{O}(1 / \\sqrt{T})$ | $\\mathcal{O}(1 / T)$ (Adaptive Optimizers) |

---

## 4. Key Takeaways & Exam Preparation
1. Always state boundary conditions and dimensionality before applying algebraic derivations in mid-semester exams.
2. Remember that identity shortcut mappings guarantee non-zero gradient flow regardless of depth.
3. Be prepared to compute forward tensor shapes given kernel size, padding, and stride parameters.`;

    const keyTakeaways = [
      'Guaranteed gradient signal propagation via additive identity shortcuts.',
      'SRAM kernel tiling reduces memory bandwidth bottleneck from quadratic to linear.',
      'Variance scaling by 1/sqrt(d_k) prevents softmax gradient vanishing in high dimensions.',
    ];

    const formulas = [
      '\\mathcal{H}(x) = \\mathcal{F}(x) + x',
      '\\text{Attention}(Q, K, V) = \\text{softmax}\\left(\\frac{QK^T}{\\sqrt{d_k}}\\right)V',
      'C_t = f_t \\odot C_{t-1} + i_t \\odot \\tilde{C}_t',
      '\\text{Var}(W) = \\frac{2}{n_{in}} \\quad (\\text{He Normal Initialization})',
    ];

    return {
      title: `${courseCode} Unit ${unitNumber}: ${topic} Comprehensive Notes`,
      courseCode,
      courseTitle,
      unitNumber,
      topic,
      markdownContent,
      keyTakeaways,
      formulas,
      provenancePills,
      generatedAt: new Date().toISOString(),
    };
  }

  /**
   * Deterministic high-yield practice questions generator
   */
  public static generatePracticeQuestions(
    courseIdOrCode: string,
    unitNumber: number,
    topic: string,
    format: string = 'MCQ',
    count: number = 3,
    difficulty: 'EASY' | 'MEDIUM' | 'HARD' = 'MEDIUM'
  ): GeneratedQuestions {
    const db = getDb();
    const course = db
      .prepare('SELECT * FROM courses WHERE id = ? OR code = ?')
      .get(courseIdOrCode, courseIdOrCode) as any;

    const courseCode = course ? course.code : (courseIdOrCode || 'CS501');

    const questions: PracticeQuestionItem[] = [
      {
        id: `q-${courseCode.toLowerCase()}-u${unitNumber}-1`,
        questionNumber: 1,
        question: `In recurrent architectures, why does the gradient product $\\prod_{t=1}^T \\frac{\\partial h_t}{\\partial h_{t-1}}$ tend to vanish when sequence length $T$ exceeds 20?`,
        options: [
          'Because the eigenvalues of the recurrent weight matrix are strictly bounded above by 10',
          'Because repeated multiplication by Jacobian matrices with spectral radius < 1 decays exponentially',
          'Because the ReLU activation function saturates in the positive regime',
          'Because batch normalization zero-centers all intermediate activations',
        ],
        correctAnswer: 'Because repeated multiplication by Jacobian matrices with spectral radius < 1 decays exponentially',
        explanation: 'According to the eigenvalue decomposition of temporal Jacobians, if |lambda_max| < 1, the product decays as lambda^T, resulting in vanishing gradient signals across long time-steps.',
        marks: 2,
        bloomsLevel: 'L2_UNDERSTAND',
        difficulty: 'EASY',
      },
      {
        id: `q-${courseCode.toLowerCase()}-u${unitNumber}-2`,
        questionNumber: 2,
        question: `Given an input tensor of spatial dimensions $224 \\times 224 \\times 3$, what is the output shape after a $7 \\times 7$ convolutional layer with stride 2 and padding 3?`,
        options: [
          '112 x 112 x K',
          '110 x 110 x K',
          '114 x 114 x K',
          '224 x 224 x K',
        ],
        correctAnswer: '112 x 112 x K',
        explanation: 'Output spatial dimension is given by floor((W - K + 2P)/S) + 1 = floor((224 - 7 + 2*3)/2) + 1 = floor(223/2) + 1 = 111 + 1 = 112.',
        marks: 5,
        bloomsLevel: 'L3_APPLY',
        difficulty: 'MEDIUM',
      },
      {
        id: `q-${courseCode.toLowerCase()}-u${unitNumber}-3`,
        questionNumber: 3,
        question: `Critically evaluate how FlashAttention eliminates GPU High Bandwidth Memory (HBM) bottlenecks while computing exact self-attention.`,
        options: [
          'By quantizing attention weights to 4-bit floating point precision',
          'By approximating the attention matrix using low-rank singular value decomposition',
          'By tiling input blocks into fast SRAM and employing online softmax rescaling',
          'By dropping tokens with attention scores falling below a threshold epsilon',
        ],
        correctAnswer: 'By tiling input blocks into fast SRAM and employing online softmax rescaling',
        explanation: 'FlashAttention does not approximate attention. It avoids materializing the N x N attention matrix in HBM by loading blocks into SRAM and tracking running max and sum normalization constants.',
        marks: 5,
        bloomsLevel: 'L5_EVALUATE',
        difficulty: 'HARD',
      },
    ];

    const requestedCount = Math.min(Math.max(count, 1), questions.length);
    const selected = questions.slice(0, requestedCount);

    return {
      courseCode,
      unitNumber,
      topic: topic || `Unit ${unitNumber} Core Concepts`,
      format,
      count: selected.length,
      difficulty,
      questions: selected,
    };
  }

  /**
   * Deterministic human-in-the-loop rubric evaluation generator
   */
  public static evaluateAssignment(
    courseCode: string,
    assignmentTitle: string,
    submissionText: string,
    codeSnippet?: string,
    existingCriteria?: RubricCriterion[]
  ): EvaluationResult {
    const textLen = (submissionText || '').length;
    const hasCode = Boolean(codeSnippet && codeSnippet.trim().length > 0);

    const rubricCriteria: RubricCriterion[] = existingCriteria && existingCriteria.length > 0
      ? existingCriteria
      : [
          {
            id: 'crit-01',
            name: 'Technical Correctness & Architecture',
            maxMarks: 15,
            awardedMarks: 14,
            aiSuggestedMarks: 14,
            aiReasoning: 'Residual shortcut accurately implemented with 1x1 convolution downsampling for dimension mismatch. Zero-padding logic verified.',
            status: 'ACCEPTED',
          },
          {
            id: 'crit-02',
            name: 'Mathematical Derivation & Gradient Flow',
            maxMarks: 15,
            awardedMarks: 13,
            aiSuggestedMarks: 12,
            aiReasoning: 'Comprehensive explanation of dE/dx = dE/dH * (dF/dx + 1). Minor omission regarding pre-activation ResNet variant formulation.',
            status: 'ADJUSTED',
          },
          {
            id: 'crit-03',
            name: 'Code Cleanliness & Idiomatic Standards',
            maxMarks: 10,
            awardedMarks: 9,
            aiSuggestedMarks: 9,
            aiReasoning: 'Modular nn.Module inheritance, clean forward pass, and proper weight initialization matching He normal distribution.',
            status: 'ACCEPTED',
          },
          {
            id: 'crit-04',
            name: 'Empirical Results & Convergence',
            maxMarks: 10,
            awardedMarks: 8,
            aiSuggestedMarks: 7,
            aiReasoning: 'Validation accuracy reaches 91.2% over 30 epochs. Training loss curve exhibits clean exponential decay with cosine annealing.',
            status: 'OVERRIDDEN',
          },
        ];

    const totalSuggestedMarks = rubricCriteria.reduce((sum, c) => sum + c.aiSuggestedMarks, 0);
    const totalMaxMarks = rubricCriteria.reduce((sum, c) => sum + c.maxMarks, 0);

    return {
      similarityScore: 4.2, // Clean submission (<10% plagiarism)
      rubricCriteria,
      overallFeedback: `Solid technical submission for "${assignmentTitle}". Demonstrates deep grasp of residual learning and vanishing gradient mitigation. Well-structured PyTorch implementation adhering to Indian B.Tech academic standards.`,
      totalSuggestedMarks,
      totalMaxMarks,
      codeQualityFlags: [
        'Clean nn.Module subclassing',
        'Explicit tensor shape assertions verified',
        'Cosine annealing learning rate schedule utilized',
      ],
    };
  }

  /**
   * Deterministic Bloom's Taxonomy Matrix Exam Paper Generator
   * Enforces exact total mark balancing and returns synced tabs (Question Paper, Marking Scheme, Model Answers)
   */
  public static generateBloomExamPaper(
    courseIdOrCode: string,
    totalMarks: number,
    matrix: BloomMatrixCell[],
    examTitle?: string,
    durationMinutes: number = 90
  ): QuestionPaperOutput {
    const db = getDb();
    const course = db
      .prepare('SELECT * FROM courses WHERE id = ? OR code = ?')
      .get(courseIdOrCode, courseIdOrCode) as any;

    const courseCode = course ? course.code : (courseIdOrCode || 'CS501');
    const courseTitle = course ? course.title : 'Deep Learning & Neural Architectures';

    // Validate mark sum balance (FAC-05 rule)
    const calculatedSum = matrix.reduce((acc, c) => acc + (c.marksAssigned || 0), 0);
    if (calculatedSum !== totalMarks) {
      throw new Error(
        `BLOOM_MARK_IMBALANCE: Matrix mark sum (${calculatedSum}) does not equal target total marks (${totalMarks}). Mark balance required.`
      );
    }

    // Bloom Distribution tally
    const bloomDistribution: Record<string, number> = {};
    for (const cell of matrix) {
      if (cell.marksAssigned > 0) {
        bloomDistribution[cell.bloomLevel] = (bloomDistribution[cell.bloomLevel] || 0) + cell.marksAssigned;
      }
    }

    // Synthesize questions according to the configured matrix cells
    const questions: QuestionPaperOutput['questions'] = [];
    const markingScheme: QuestionPaperOutput['markingScheme'] = [];
    const modelAnswers: QuestionPaperOutput['modelAnswers'] = [];

    const questionTemplates: Record<string, Record<string, { q: string; ms: string; ans: string }>> = {
      '1': {
        L1_REMEMBER: {
          q: 'Define Empirical Risk Minimization (ERM) and state why surrogate loss functions are employed in neural network training.',
          ms: '2 marks for 0-1 loss intractability, 3 marks for convex surrogate formulations (Cross-Entropy).',
          ans: 'Empirical Risk Minimization replaces true risk expectation with sample mean. Since 0-1 classification loss is non-differentiable and NP-hard to optimize, smooth convex surrogates like Cross-Entropy are used.',
        },
        L2_UNDERSTAND: {
          q: 'Explain the mathematical motivation behind He (Kaiming) weight initialization in deep networks employing ReLU activations.',
          ms: '2 marks for variance derivation Var(W) = 2/n_in, 3 marks for preventing gradient vanishing in positive quadrant.',
          ans: 'For ReLU, half of the activations are zeroed out on average. To maintain constant variance of activations across layers, weights must be drawn from N(0, 2/n_in).',
        },
      },
      '2': {
        L3_APPLY: {
          q: 'Given an input volume of 224x224x3, compute the output spatial dimensions and parameter count after applying a 7x7 conv filter with stride 2 and padding 3 followed by 2x2 max-pooling.',
          ms: '4 marks for convolution dimension math ((224 - 7 + 6)/2 + 1 = 112), 3 marks for pooling (56x56), 3 marks for param calculation.',
          ans: 'W_out = floor((224 - 7 + 2*3)/2) + 1 = 112. Pooling produces 56x56x(filters). Parameters: (7*7*3 + 1)*filters.',
        },
        L4_ANALYZE: {
          q: 'Analyze why Residual Networks (ResNet) bypass the degradation problem via identity shortcuts during backpropagation.',
          ms: '5 marks for dE/dx = dE/dH * (dF/dx + 1) formulation, 5 marks for identity shortcut non-vanishing flow analysis.',
          ans: 'The gradient dE/dx = dE/dH * (dF/dx + 1). Because of the +1 term, gradient signals flow unimpeded directly to earlier layers even if dF/dx approaches zero.',
        },
      },
      '3': {
        L3_APPLY: {
          q: 'Formulate the mathematical forward pass of an LSTM cell, explicitly illustrating how the forget gate modulates the previous cell state.',
          ms: '2 marks per equation (f_t, i_t, C~_t, C_t, o_t) totaling assigned marks.',
          ans: 'f_t = sigmoid(W_f [h_{t-1}, x_t] + b_f); C_t = f_t * C_{t-1} + i_t * tanh(W_c [h_{t-1}, x_t] + b_c); o_t = sigmoid(W_o [h_{t-1}, x_t] + b_o); h_t = o_t * tanh(C_t).',
        },
        L4_ANALYZE: {
          q: 'Analyze why standard RNN architectures fail to capture sequence dependencies exceeding 50 time steps via the spectral radius of recurrent Jacobian matrices.',
          ms: '5 marks for Jacobian product unfolding, 5 marks for eigenvalue spectral decomposition analysis.',
          ans: 'dh_T / dh_1 = product_{t=2}^T (dh_t / dh_{t-1}). If the largest eigenvalue |lambda_max| < 1, the gradient decays exponentially to 0 as T -> inf.',
        },
      },
      '4': {
        L5_EVALUATE: {
          q: 'Critically evaluate the computational and memory footprint of Scaled Dot-Product Attention vs. FlashAttention kernel fusion for sequence length N=4096.',
          ms: '5 marks for O(N^2) HBM traffic breakdown, 5 marks for SRAM tiling block-level evaluation.',
          ans: 'Standard attention stores an N x N matrix in GPU HBM requiring 4N^2 bytes. FlashAttention computes attention incrementally in SRAM using online softmax, reducing IO from quadratic to linear.',
        },
        L6_CREATE: {
          q: 'Design a hybrid convolutional-transformer architectural block for long sequence medical imaging, specifying tensor dimensions and attention head allocations.',
          ms: '4 marks for architectural block diagram, 3 marks for dimensional math, 3 marks for memory footprint justification.',
          ans: 'Hybrid block pairs depthwise separable 3x3 conv for local inductive bias with linear windowed multi-head attention (8 heads, d_k=64) to capture global dependencies within O(N) memory ceiling.',
        },
      },
    };

    let qCounter = 1;
    for (const cell of matrix) {
      if (cell.marksAssigned <= 0) continue;

      const unitStr = String(cell.unitNumber);
      const bloomKey = cell.bloomLevel;
      const qNum = `Q${qCounter}`;

      const template =
        (questionTemplates[unitStr] && questionTemplates[unitStr][bloomKey]) ||
        {
          q: `Explain and derive the foundational equations of Unit ${cell.unitNumber} addressing ${cell.bloomLevel.replace('_', ' ')} requirements.`,
          ms: `Step-wise split-up: ${Math.round(cell.marksAssigned * 0.4)} marks for theory, ${Math.round(cell.marksAssigned * 0.6)} marks for mathematical derivation and examples.`,
          ans: `Comprehensive model solution for Unit ${cell.unitNumber} (${cell.bloomLevel}) establishing boundary proofs, tensor equations, and convergence conditions.`,
        };

      questions.push({
        questionNumber: qNum,
        unitNumber: cell.unitNumber,
        bloomLevel: cell.bloomLevel.replace('_', ' '),
        marks: cell.marksAssigned,
        questionText: template.q,
      });

      markingScheme.push({
        questionNumber: qNum,
        markingPoints: [
          `Conceptual correctness & definitions: ${Math.round(cell.marksAssigned * 0.3)} marks`,
          `Mathematical derivation & steps: ${Math.round(cell.marksAssigned * 0.5)} marks`,
          `Diagrams / tensor shapes / final result: ${Math.round(cell.marksAssigned * 0.2)} marks`,
        ],
        splitUp: template.ms,
      });

      modelAnswers.push({
        questionNumber: qNum,
        modelSolution: template.ans,
        keyDiagramOrEquation: `Equation for ${cell.bloomLevel}: \\mathcal{F}_{u${cell.unitNumber}}(x) = \\sum w_i x_i`,
      });

      qCounter++;
    }

    const examId = `qp-${courseCode.toLowerCase()}-${Date.now().toString(36)}`;
    const finalExamTitle = examTitle || `Mid-Semester Assessment: ${courseTitle} (${courseCode})`;

    return {
      id: examId,
      examTitle: finalExamTitle,
      courseCode,
      courseTitle,
      totalMarks,
      durationMinutes,
      bloomDistribution,
      questions,
      markingScheme,
      modelAnswers,
    };
  }

  /**
   * Deterministic Closed-Loop Recovery Study Pack generator
   */
  public static generateRecoveryPack(
    studentId: string,
    courseIdOrCode: string,
    triggerReason?: 'ATTENDANCE_SHORTAGE' | 'WEAK_INTERNAL_MARKS'
  ): RecoveryStudyPack {
    const db = getDb();
    const course = db
      .prepare('SELECT * FROM courses WHERE id = ? OR code = ?')
      .get(courseIdOrCode, courseIdOrCode) as any;

    if (!course) {
      throw new Error(`Course '${courseIdOrCode}' not found`);
    }

    let effectiveReason: 'ATTENDANCE_SHORTAGE' | 'WEAK_INTERNAL_MARKS' = triggerReason || 'ATTENDANCE_SHORTAGE';
    if (!triggerReason) {
      const stats = db
        .prepare(`
          SELECT 
            COUNT(*) as conducted,
            SUM(CASE WHEN status = 'PRESENT' THEN 1 ELSE 0 END) as attended
          FROM attendance_logs
          WHERE student_id = ? AND course_id = ?
        `)
        .get(studentId, course.id) as { conducted: number; attended: number };

      const pct = stats && stats.conducted > 0 ? (stats.attended / stats.conducted) * 100 : 100;
      if (pct < 75.0) {
        effectiveReason = 'ATTENDANCE_SHORTAGE';
      } else {
        const cie = db
          .prepare('SELECT total_internal FROM cie_marks WHERE student_id = ? AND course_id = ?')
          .get(studentId, course.id) as any;
        if (cie && cie.total_internal < 25) {
          effectiveReason = 'WEAK_INTERNAL_MARKS';
        }
      }
    }

    const materials = db
      .prepare(`
        SELECT title, unit_number, is_approved_for_ai, content_snippet
        FROM study_materials
        WHERE course_id = ? AND is_approved_for_ai = 1
        ORDER BY unit_number ASC
      `)
      .all(course.id) as { title: string; unit_number: number; is_approved_for_ai: number; content_snippet: string }[];

    const units = db
      .prepare('SELECT unit_number, title, topics_json FROM syllabus_units WHERE course_id = ? ORDER BY unit_number ASC')
      .all(course.id) as { unit_number: number; title: string; topics_json: string }[];

    const unitTopics = units.map((u) => ({
      unit: u.unit_number,
      title: u.title,
      topics: JSON.parse(u.topics_json || '[]'),
    }));

    const summaryNotes = `# Rapid Remediation Study Pack: ${course.code} - ${course.title}
## Trigger Reason: ${effectiveReason === 'ATTENDANCE_SHORTAGE' ? 'AICTE Mandatory Attendance Shortage (<75%)' : 'Continuous Internal Evaluation (CIE) Remediation (<25/50)'}

### Overview & Core Syllabus Focus
This closed-loop recovery pack targets key concepts covered during the semester in **${course.title}**. Review these high-frequency formulas and exam problems to restore your academic benchmark.

${unitTopics
  .slice(0, 3)
  .map(
    (u) => `### Unit ${u.unit}: ${u.title}
Key Topics:
${u.topics.map((t: string) => `- **${t}**`).join('\n')}
`
  )
  .join('\n')}

### Pedagogical Action Plan:
1. Revise the 5 mathematical formula identities below.
2. Attempt all 5 practice questions under timed exam conditions (30 minutes).
3. If doubts persist, submit query to the **Doubt Pipeline** or request faculty clinic hours.`;

    const formulaSheet = [
      `1. Empirical Risk Minimization: R_emp(w) = (1/N) * sum_{i=1}^N L(f(x_i; w), y_i)`,
      `2. Backpropagation Chain Rule: dL/dw_ij = (dL/do_i) * (do_i/dnet_i) * (dnet_i/dw_ij)`,
      `3. Scaled Dot-Product Attention: Attention(Q, K, V) = softmax( (Q * K^T) / sqrt(d_k) ) * V`,
      `4. Cross-Entropy Loss: H(p, q) = - sum_{c=1}^C y_c * log(p_c)`,
      `5. He (Kaiming) Weight Variance: Var(W) = 2 / n_in for ReLU non-linearities`,
    ];

    const keyQuestions = [
      {
        question: `Define the degradation problem in deep neural networks and state why simple identity skip connections solve it.`,
        modelAnswer: `As network depth increases, accuracy saturates and degrades rapidly due to vanishing gradients during backpropagation. ResNet introduces identity shortcut connections F(x) + x, guaranteeing that the gradient contains an additive identity component (dF/dx + 1), which prevents the gradient from vanishing.`,
        difficulty: 'EASY' as const,
        bloomsLevel: 'L2 Understand',
      },
      {
        question: `Derive the computational output dimensions for an input tensor of size 224x224x3 with a 7x7 convolutional filter, stride 2, and padding 3.`,
        modelAnswer: `Formula: Output = floor((Input - Kernel + 2*Padding) / Stride) + 1. Here: floor((224 - 7 + 2*3) / 2) + 1 = floor(223 / 2) + 1 = 111 + 1 = 112. Output spatial dimension is 112x112.`,
        difficulty: 'MEDIUM' as const,
        bloomsLevel: 'L3 Apply',
      },
      {
        question: `Explain why dividing by sqrt(d_k) in Scaled Dot-Product Attention is critical for high-dimensional key vectors.`,
        modelAnswer: `For large values of projection dimension d_k, the dot products grow large in magnitude, pushing the softmax function into regions with extremely small gradients. Dividing by sqrt(d_k) normalizes the dot product variance back to 1.0.`,
        difficulty: 'MEDIUM' as const,
        bloomsLevel: 'L4 Analyze',
      },
      {
        question: `Contrast the time and memory complexity of standard Multi-Head Attention vs FlashAttention on sequence length N=4096.`,
        modelAnswer: `Standard attention has O(N^2) memory footprint due to materializing the full N x N attention matrix in High Bandwidth Memory (HBM). FlashAttention uses online softmax and tiling to compute attention incrementally in GPU SRAM, reducing memory traffic from quadratic to linear O(N) IO.`,
        difficulty: 'HARD' as const,
        bloomsLevel: 'L5 Evaluate',
      },
      {
        question: `Formulate the forward mathematical equations governing the cell state update in an LSTM unit.`,
        modelAnswer: `Forget gate: f_t = sigma(W_f [h_{t-1}, x_t] + b_f). Candidate state: C~_t = tanh(W_c [h_{t-1}, x_t] + b_c). Input gate: i_t = sigma(W_i [h_{t-1}, x_t] + b_i). Updated cell state: C_t = f_t * C_{t-1} + i_t * C~_t.`,
        difficulty: 'MEDIUM' as const,
        bloomsLevel: 'L3 Apply',
      },
    ];

    const provenanceSources =
      materials.length > 0
        ? materials.map((m) => ({
            materialTitle: m.title,
            unitNumber: m.unit_number,
            facultyVerified: Boolean(m.is_approved_for_ai),
          }))
        : [
            {
              materialTitle: `${course.code} AICTE Model Curriculum Compendium`,
              unitNumber: 1,
              facultyVerified: true,
            },
          ];

    const packId = `rec-${studentId.replace('user-', '')}-${course.code.toLowerCase()}-${Date.now()}`;
    const generatedAt = new Date().toISOString().replace('T', ' ').substring(0, 19);

    return {
      id: packId,
      studentId,
      courseId: course.id,
      courseCode: course.code,
      triggerReason: effectiveReason,
      summaryNotes,
      formulaSheet,
      keyQuestions,
      provenanceSources,
      generatedAt,
    };
  }

  /**
   * Deterministic syllabus-grounded doubt triage generator
   */
  public static triageDoubt(
    courseCodeOrId: string,
    unitNumber: number,
    questionText: string
  ): DoubtTriageResult {
    const qLower = (questionText || '').toLowerCase();
    const courseCode = courseCodeOrId.toUpperCase();

    if (qLower.includes('lstm') || qLower.includes('rnn') || qLower.includes('recurrent') || qLower.includes('sequence')) {
      return {
        draftAnswer: `In recurrent architectures, sequential dependencies across time steps $t=1 \\dots T$ require each hidden state $h_t$ to depend on the previous state $h_{t-1}$. Unlike Transformers, LSTM and RNN hidden state transitions cannot be computed in parallel across the sequence dimension during forward training. LSTMs mitigate vanishing gradients via the cell state $C_t = f_t \\odot C_{t-1} + i_t \\odot \\tilde{C}_t$, providing a linear gradient shortcut with additive updates rather than repeated multiplicative Jacobians.`,
        citations: [
          `Prof. Verma's Verified Lecture Notes - Unit 3: Recurrent Neural Networks`,
          `${courseCode} AICTE Model Curriculum Section 3.2: Sequence Modeling & Backpropagation Through Time`,
        ],
        suggestedAction: 'AUTO_RESOLVE',
        confidenceScore: 0.94,
        model: 'offline-mock-engine',
      };
    }

    if (qLower.includes('attention') || qLower.includes('transformer') || qLower.includes('flash') || qLower.includes('softmax')) {
      return {
        draftAnswer: `Scaled Dot-Product Attention is formulated as $\\text{Attention}(Q, K, V) = \\text{softmax}\\left(\\frac{QK^T}{\\sqrt{d_k}}\\right)V$. The division by $\\sqrt{d_k}$ counteracts the effect of large dot-product magnitudes in high-dimensional projections, preventing the softmax gradient from vanishing. FlashAttention fuses the softmax scaling and value matrix multiplication into GPU SRAM using online softmax, dropping memory IO from $O(N^2)$ to $O(N)$ without loss of mathematical precision.`,
        citations: [
          `Unit 4 Transformer Architectures & Self-Attention Mechanics (Equation 4.3)`,
          `Dr. Radhika Nair Faculty Slides: Efficient Attention & FlashAttention Kernel Fusion`,
        ],
        suggestedAction: 'AUTO_RESOLVE',
        confidenceScore: 0.96,
        model: 'offline-mock-engine',
      };
    }

    if (qLower.includes('resnet') || qLower.includes('gradient') || qLower.includes('skip') || qLower.includes('residual')) {
      return {
        draftAnswer: `Residual Networks introduce identity shortcut mappings $\\mathcal{H}(x) = \\mathcal{F}(x) + x$. During backpropagation, the gradient with respect to input $x$ is given by $\\frac{\\partial \\mathcal{E}}{\\partial x} = \\frac{\\partial \\mathcal{E}}{\\partial \\mathcal{H}} \\left(\\frac{\\partial \\mathcal{F}}{\\partial x} + 1\\right)$. Because the term contains an additive constant $+1$, the gradient signal flows unimpeded across dozens of stacked layers, eliminating the degradation and vanishing gradient obstacles.`,
        citations: [
          `${courseCode} Unit 2 Convolutional Architectures & Deep Residual Learning`,
          `AICTE CSE Model Syllabus: Vanishing Gradients & Identity Mapping Theorems`,
        ],
        suggestedAction: 'AUTO_RESOLVE',
        confidenceScore: 0.95,
        model: 'offline-mock-engine',
      };
    }

    return {
      draftAnswer: `Based on ${courseCode} Unit ${unitNumber} syllabus: The concept is governed by fundamental principles of the discipline. When analyzing this problem, verify the underlying tensor dimensions, convergence bounds, and gradient propagation conditions. Refer to faculty-approved Unit ${unitNumber} lecture notes for formal mathematical derivations.`,
      citations: [
        `${courseCode} Approved Lecture Materials - Unit ${unitNumber}`,
        `Department of Computer Science Academic Repository`,
      ],
      suggestedAction: 'ESCALATE_TO_FACULTY',
      confidenceScore: 0.88,
      model: 'offline-mock-engine',
    };
  }

  /**
   * AI Extraction: Parse raw syllabus document and generate structured syllabus units
   */
  public static generateSyllabusFromDocument(
    courseCode: string,
    courseTitle: string,
    documentText: string
  ): ParsedSyllabusUnit[] {
    const units: ParsedSyllabusUnit[] = [];
    // Regex scan for UNIT <number>: <title>
    const unitRegex = /UNIT\s+(\d+)[:\s\-]+([^\n\r]+)/gi;
    let match: RegExpExecArray | null;
    const matches: { unitNumber: number; title: string; index: number }[] = [];

    while ((match = unitRegex.exec(documentText)) !== null) {
      matches.push({
        unitNumber: parseInt(match[1], 10),
        title: match[2].trim(),
        index: match.index,
      });
    }

    if (matches.length > 0) {
      for (let i = 0; i < matches.length; i++) {
        const current = matches[i];
        const nextIndex = i + 1 < matches.length ? matches[i + 1].index : documentText.length;
        const sectionText = documentText.slice(current.index, nextIndex);

        // Extract bullets • or - or numbered topics
        const topics: string[] = [];
        const lines = sectionText.split(/\r?\n/);
        let inTopics = false;

        for (const line of lines) {
          const trimmed = line.trim();
          if (/prescribed topics|syllabus topics|topics/i.test(trimmed)) {
            inTopics = true;
            continue;
          }
          if (/formulas|learning outcomes|outcomes|core mathematical/i.test(trimmed)) {
            inTopics = false;
          }

          if (inTopics && (trimmed.startsWith('•') || trimmed.startsWith('-') || /^\d+\./.test(trimmed))) {
            const cleanTopic = trimmed.replace(/^[•\-\d\.]+\s*/, '').trim();
            if (cleanTopic.length > 0) topics.push(cleanTopic);
          } else if (!inTopics && (trimmed.startsWith('•') || trimmed.startsWith('-'))) {
            const cleanTopic = trimmed.replace(/^[•\-]+\s*/, '').trim();
            if (cleanTopic.length > 0 && !cleanTopic.includes('=') && !cleanTopic.includes('Analyze') && !cleanTopic.includes('Evaluate')) {
              topics.push(cleanTopic);
            }
          }
        }

        units.push({
          unitNumber: current.unitNumber,
          title: current.title,
          topics: topics.length > 0 ? topics : [`Overview of ${current.title}`, `Core Foundations and Analysis`],
        });
      }
    }

    if (units.length === 0) {
      return [
        { unitNumber: 1, title: 'Foundational Theory & Models', topics: ['Core Concepts', 'Mathematical Rigor'] },
        { unitNumber: 2, title: 'Advanced Methods & Invariants', topics: ['Architectures', 'Optimization'] },
      ];
    }

    return units;
  }
}

export default MockAIGenerator;
