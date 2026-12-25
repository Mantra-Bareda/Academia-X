import { getDb, initDb } from '../server/db/connection';

export function seedStudyAndTests() {
  const db = initDb();
  console.log('[SEED] Seeding Tests, Notes, and Engagement Analytics...');

  // Ensure tables exist
  const existingTests = db.prepare('SELECT COUNT(*) as count FROM faculty_tests').get() as { count: number };
  if (existingTests && existingTests.count > 0) {
    console.log('[SEED] Tests already seeded. Skipping.');
    return;
  }

  // 1. Seed Faculty Test for CS501
  const cs501 = db.prepare("SELECT id, faculty_id FROM courses WHERE code = 'CS501'").get() as any;
  const facultyId = cs501?.faculty_id || 'user-fac-01';
  const courseId = cs501?.id || 'course-cs501';

  const test1Questions = [
    {
      id: 'q-1',
      questionText: 'What is the primary objective of empirical risk minimization (ERM) in supervised deep learning?',
      type: 'MCQ',
      options: [
        'A) Minimizing training loss over the observed dataset sample',
        'B) Maximizing the variance of the final layer activations',
        'C) Eliminating stochasticity in batch sampling',
        'D) Normalizing the weight tensors to uniform zero'
      ],
      correctAnswer: 'A',
      marks: 5,
      explanation: 'Empirical risk minimization seeks the parameter set that minimizes average loss on the empirical training distribution.',
    },
    {
      id: 'q-2',
      questionText: 'Explain the mathematical mechanism of the vanishing gradient problem in deep backpropagation, and state two architectural innovations used to mitigate it.',
      type: 'WRITTEN',
      options: [],
      correctAnswer: 'The vanishing gradient problem occurs when activation functions like Sigmoid or Tanh have derivatives bounded below 1 (e.g. max 0.25). Under repeated matrix chain-rule multiplication across many layers, gradients diminish exponentially toward zero, preventing earlier weights from updating. Two key remedies: (1) Non-saturating activations like ReLU/LeakyReLU whose derivative is 1 for positive inputs, and (2) Residual connections (skip connections in ResNets) that permit direct identity gradient flow back through the computational graph.',
      marks: 10,
      explanation: 'Evaluates theoretical chain-rule calculus and ResNet/ReLU architectural design.',
    },
    {
      id: 'q-3',
      questionText: 'Which optimization algorithm adapts learning rates per-parameter based on exponential moving averages of both first and second raw moments of gradients?',
      type: 'MCQ',
      options: [
        'A) Vanilla Stochastic Gradient Descent (SGD)',
        'B) Momentum SGD with constant dampening',
        'C) Adam (Adaptive Moment Estimation)',
        'D) Perceptron Delta Rule'
      ],
      correctAnswer: 'C',
      marks: 5,
      explanation: 'Adam tracks both m_t (first moment / mean) and v_t (second moment / uncentered variance) to scale individual coordinate update steps.',
    },
    {
      id: 'q-4',
      questionText: 'Analyze why Layer Normalization is generally preferred over Batch Normalization in recurrent and autoregressive transformer architectures.',
      type: 'WRITTEN',
      options: [],
      correctAnswer: 'Batch Normalization computes statistics across the mini-batch dimension, which introduces coupling across samples and fails when batch sizes are small or when sequence lengths vary dynamically. Layer Normalization normalizes across features/channels for each individual token position independently of the batch size, making it ideal for variable-length recurrent sequences and distributed parallel transformer training.',
      marks: 10,
      explanation: 'Focuses on batch-dimension variance vs feature-dimension normalization in variable sequence lengths.',
    },
  ];

  db.prepare(`
    INSERT INTO faculty_tests (
      id, course_id, faculty_id, title, unit_number, test_type,
      duration_minutes, total_marks, instructions, questions_json,
      is_published, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, datetime('now'))
  `).run(
    'test-cs501-midterm-01',
    courseId,
    facultyId,
    'Midterm Assessment: Deep Neural Architectures & Empirical Risk',
    1,
    'HYBRID',
    45,
    30,
    'Attempt all questions. For written questions, present clear mathematical and architectural justifications. Partial marks are awarded based on conceptual coverage.',
    JSON.stringify(test1Questions)
  );

  // 2. Seed an attempt by Sneha Patel (High Performer)
  const sneha = db.prepare("SELECT id FROM users WHERE email = 'sneha.patel@college.ac.in'").get() as any;
  if (sneha) {
    const snehaAnswers = {
      'q-1': 'A',
      'q-2': 'Vanishing gradients happen when continuous chain multiplication of small derivatives (like sigmoid <= 0.25) causes gradient tensors to decay exponentially to 0 in deep layers. This stops early layer weights from learning. Remedies include using ReLU activation functions which keep gradient at 1 for positive activations, and residual skip connections as in ResNets that allow gradients to bypass layers directly.',
      'q-3': 'C',
      'q-4': 'Batch Normalization normalizes across the batch which causes problems when sequence lengths vary or batch size is 1. Layer normalization computes mean and variance across feature dimensions for each sample independently, which works reliably for sequence models and transformers.',
    };

    const snehaEvaluation = {
      'q-1': { type: 'MCQ', score: 5, maxMarks: 5, isCorrect: true, correctAnswer: 'A' },
      'q-2': { type: 'WRITTEN', score: 9.5, maxMarks: 10, feedback: 'Accurate derivation of derivative decay and thorough explanation of ReLU and ResNet skip pathways.' },
      'q-3': { type: 'MCQ', score: 5, maxMarks: 5, isCorrect: true, correctAnswer: 'C' },
      'q-4': { type: 'WRITTEN', score: 9.5, maxMarks: 10, feedback: 'Clear distinction between batch-axis and feature-axis normalization in autoregressive workflows.' },
    };

    db.prepare(`
      INSERT INTO student_test_attempts (
        id, test_id, student_id, course_id, score, total_marks,
        answers_json, ai_evaluation_json, submitted_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now', '-2 hours'))
    `).run(
      'att-test-cs501-sneha',
      'test-cs501-midterm-01',
      sneha.id,
      courseId,
      29,
      30,
      JSON.stringify(snehaAnswers),
      JSON.stringify(snehaEvaluation)
    );
  }

  // 3. Seed Published Official Faculty Notes for Unit 1
  const unit1NotesMarkdown = `# Unit 1: Foundations of Deep Learning & Empirical Risk Minimization

## 1. Executive Overview
Deep learning formulates function approximation as optimization over high-dimensional parameterized hypothesis spaces. This unit addresses the mathematical mechanics of loss surfaces, gradient backpropagation, and generalization bounds.

### Core Theoretical Pillars:
- **Hypothesis Space:** Parameterized affine transformations interleaved with non-linear activation functions.
- **Empirical Risk Minimization (ERM):** Minimizing the expected sample loss surrogate:
  $$\\min_{\\theta} \\frac{1}{N} \\sum_{i=1}^N \\mathcal{L}(f(x_i; \\theta), y_i)$$
- **Convexity & Non-Convex Landscapes:** Deep network optimization operates over non-convex terrains populated by saddle points, plateaus, and local minima.

## 2. Gradient Backpropagation Mechanics
Backpropagation evaluates partial derivatives via the multivariate chain rule.
For a forward pipeline:
$$z^{[l]} = W^{[l]} a^{[l-1]} + b^{[l]}, \\quad a^{[l]} = g(z^{[l]})$$

The backward sensitivity vector is recursively computed:
$$\\delta^{[l]} = \\frac{\\partial \\mathcal{L}}{\\partial z^{[l]}} = (W^{[l+1]T} \\delta^{[l+1]}) \\odot g'(z^{[l]})$$

## 3. Vanishing Gradient Mitigation
When saturating activations ($g'(z) \\le 0.25$) are cascaded across depth $L$, the gradient product:
$$\\prod_{k=l}^L W^{[k]T} \\text{diag}(g'(z^{[k]}))$$
decays exponentially toward zero.

### Design Remedies:
1. **Rectified Linear Units (ReLU):** $g(z) = \\max(0, z)$ provides constant unity gradient for $z > 0$.
2. **Residual Identity Shortcuts:** $a^{[l]} = \\mathcal{F}(a^{[l-1]}) + a^{[l-1]}$ ensures uninterrupted gradient propagation:
   $$\\frac{\\partial \\mathcal{L}}{\\partial a^{[l-1]}} = \\frac{\\partial \\mathcal{L}}{\\partial a^{[l]}} \\left( \\frac{\\partial \\mathcal{F}}{\\partial a^{[l-1]}} + I \\right)$$

## 4. Key Takeaways & Exam Tips
- **Beware:** Never confuse zero training loss with zero generalization error (overfitting).
- **Weight Initialization:** Employ He / Kaiming normal initialization for ReLU networks to preserve activation variance across layers.
`;

  db.prepare(`
    INSERT INTO unit_study_notes (
      id, course_id, unit_number, author_id, author_role, title,
      topic, content_markdown, is_published, generation_count_today,
      last_generated_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, datetime('now'), datetime('now'))
  `).run(
    'note-cs501-u1-faculty',
    courseId,
    1,
    facultyId,
    'FACULTY',
    'Unit 1: Foundations of Deep Learning & ERM',
    'Foundations of Deep Learning, Loss Surfaces, Backpropagation',
    unit1NotesMarkdown,
    1 // Published to students!
  );

  // 4. Seed note view log for Sneha Patel
  if (sneha) {
    db.prepare(`
      INSERT INTO notes_view_logs (id, note_id, student_id, course_id, viewed_at)
      VALUES (?, ?, ?, ?, datetime('now', '-3 hours'))
    `).run('view-note-cs501-u1-sneha', 'note-cs501-u1-faculty', sneha.id, courseId);
  }

  console.log('[SEED] Tests, notes, and engagement records seeded successfully!');
}

seedStudyAndTests();
