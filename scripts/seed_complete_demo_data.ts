import { getDb } from '../server/db/connection';

const db = getDb();

function seedMissingTables() {
  const courses = db.prepare('SELECT id, code, title, faculty_id FROM courses').all() as {
    id: string;
    code: string;
    title: string;
    faculty_id: string;
  }[];

  const students = db.prepare("SELECT id, full_name FROM users WHERE role = 'STUDENT'").all() as {
    id: string;
    full_name: string;
  }[];

  const enrollments = db.prepare('SELECT student_id, course_id FROM enrollments').all() as {
    student_id: string;
    course_id: string;
  }[];

  db.transaction(() => {
    // 1. Institutional Policies
    const upsertPolicy = db.prepare(
      'INSERT OR IGNORE INTO institutional_policies (key, value, description) VALUES (?, ?, ?)'
    );
    upsertPolicy.run('attendance_threshold', '75', 'Minimum AICTE statutory attendance percentage for End-Semester exams');
    upsertPolicy.run('condonation_floor', '65', 'Minimum attendance percentage eligible for medical/academic condonation');
    upsertPolicy.run('condonation_fee', '1000', 'Standard condonation processing fee in INR');
    upsertPolicy.run('current_academic_year', '2026-27', 'Active institutional academic session');

    // 2. Syllabus Units (5 units per course)
    const insertUnit = db.prepare(
      'INSERT OR IGNORE INTO syllabus_units (id, course_id, unit_number, title, topics_json) VALUES (?, ?, ?, ?, ?)'
    );
    const unitTemplates: Record<string, { title: string; topics: string[] }[]> = {
      CS101: [
        { title: 'Foundations of Programming & C Syntax', topics: ['Flowcharts & Pseudocode', 'Data Types & Operators', 'Control Flow Statements'] },
        { title: 'Functions, Recursion & Storage Classes', topics: ['Call by Value vs Reference', 'Recursive Algorithms', 'Scope & Lifetime'] },
        { title: 'Arrays, Strings & Pointer Arithmetic', topics: ['1D & 2D Matrices', 'Pointer Dereferencing', 'Dynamic Memory Allocation'] },
        { title: 'Structures, Unions & File Handling', topics: ['User-Defined Types', 'Binary vs Text File I/O', 'Command-Line Arguments'] },
        { title: 'Searching, Sorting & Complexity Basics', topics: ['Binary Search', 'Merge & Quick Sort', 'Asymptotic Big-O Notation'] },
      ],
      CS201: [
        { title: 'Asymptotic Analysis & Linear Lists', topics: ['Time & Space Complexity', 'Singly & Doubly Linked Lists', 'Circular Buffers'] },
        { title: 'Stacks, Queues & Expression Evaluation', topics: ['Infix to Postfix', 'Priority Queues', 'Monotonic Stacks'] },
        { title: 'Trees, BST & Balanced Search Trees', topics: ['Binary Tree Traversals', 'AVL Rotations', 'B-Trees & Red-Black Trees'] },
        { title: 'Graphs, Shortest Paths & MST', topics: ['BFS & DFS', 'Dijkstra & Bellman-Ford', 'Kruskal & Prim MST'] },
        { title: 'Hashing, Heaps & Dynamic Programming', topics: ['Collision Resolution', 'Binary Heaps', 'Memoization & Tabulation'] },
      ],
      CS301: [
        { title: 'Object-Oriented Paradigm & Java Basics', topics: ['Encapsulation & Abstraction', 'JVM Architecture', 'Constructors & Overloading'] },
        { title: 'Inheritance, Polymorphism & Interfaces', topics: ['Dynamic Method Dispatch', 'Abstract Classes', 'SOLID Design Principles'] },
        { title: 'Exception Handling & Multithreading', topics: ['Checked vs Unchecked Exceptions', 'Thread Lifecycle', 'Synchronization & Locks'] },
        { title: 'Collections Framework & Generics', topics: ['List, Set & Map Internals', 'Wildcard Generics', 'Streams & Lambdas'] },
        { title: 'Design Patterns & JDBC Persistence', topics: ['Singleton & Factory Patterns', 'Observer Pattern', 'Prepared Statements & Pools'] },
      ],
      CS401: [
        { title: 'ER Modeling & Relational Algebra', topics: ['Entity-Relationship Diagrams', 'Relational Calculus', 'Integrity Constraints'] },
        { title: 'SQL Query Optimization & Indexing', topics: ['Joins & Subqueries', 'B+ Tree Indexing', 'Query Execution Plans'] },
        { title: 'Normalization & Functional Dependencies', topics: ['1NF, 2NF, 3NF & BCNF', 'Lossless Join Decomposition', 'Canonical Cover'] },
        { title: 'Transaction Management & Concurrency', topics: ['ACID Properties', 'Two-Phase Locking (2PL)', 'Deadlock Prevention'] },
        { title: 'Recovery Systems & NoSQL Intro', topics: ['Write-Ahead Logging (WAL)', 'ARIES Recovery', 'CAP Theorem & Sharding'] },
      ],
      CS501: [
        { title: 'Perceptrons & Backpropagation Math', topics: ['Gradient Descent', 'Chain Rule & Jacobians', 'Activation Functions'] },
        { title: 'Regularization & Optimization Dynamics', topics: ['Batch Normalization', 'Adam & RMSProp', 'Dropout & Weight Decay'] },
        { title: 'Convolutional Neural Networks (CNNs)', topics: ['Convolution & Pooling', 'ResNet Skip Connections', 'Object Detection'] },
        { title: 'Sequence Modeling & Transformers', topics: ['LSTM & GRU Gates', 'Self-Attention Mechanism', 'Positional Encodings'] },
        { title: 'Generative Models & Deployment', topics: ['Variational Autoencoders', 'Diffusion Basics', 'Quantization & ONNX'] },
      ],
    };

    for (const c of courses) {
      const units = unitTemplates[c.code] || [
        { title: `Unit 1: Core Foundations of ${c.title}`, topics: ['Core Definitions', 'System Architecture', 'Formal Invariants'] },
        { title: `Unit 2: Intermediate Algorithms in ${c.title}`, topics: ['Optimization Techniques', 'Resource Bounds', 'State Transitions'] },
        { title: `Unit 3: Applied Engineering & Design`, topics: ['Design Patterns', 'Scalability Trade-offs', 'Error Handling'] },
        { title: `Unit 4: Security, Reliability & Auditing`, topics: ['Access Control', 'Data Integrity', 'Fault Tolerance'] },
        { title: `Unit 5: Modern Paradigms & Case Studies`, topics: ['Enterprise Systems', 'Benchmarking', 'Future Directions'] },
      ];
      units.forEach((u, idx) => {
        insertUnit.run(
          `unit-${c.id}-${idx + 1}`,
          c.id,
          idx + 1,
          u.title,
          JSON.stringify(u.topics)
        );
      });
    }

    // 3. Assignments (realistic pending + submitted assignments across Aryan's courses)
    const insertAssignment = db.prepare(`
      INSERT OR IGNORE INTO assignments (id, course_id, title, description, unit_number, due_date, max_marks, teacher_pdf_url, created_by, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const assignmentSeed = [
      {
        id: 'assign-cs501-01',
        courseCode: 'CS501',
        title: 'Neural Network Backpropagation Implementation',
        description: 'Implement a 2-layer MLP from scratch using NumPy with vectorized forward/backward pass and gradient checking.',
        unitNumber: 1,
        dueDate: '2026-12-22',
        maxMarks: 25,
      },
      {
        id: 'assign-cs401-01',
        courseCode: 'CS401',
        title: 'BCNF Normalization & Query Indexing Lab',
        description: 'Decompose the university ERP schema into BCNF and benchmark B+ Tree query execution plans.',
        unitNumber: 3,
        dueDate: '2026-12-25',
        maxMarks: 20,
      },
      {
        id: 'assign-cs201-01',
        courseCode: 'CS201',
        title: 'Dijkstra & Bellman-Ford Shortest Path Benchmark',
        description: 'Compare binary-heap Dijkstra against Bellman-Ford on sparse and dense weighted graphs.',
        unitNumber: 4,
        dueDate: '2026-12-28',
        maxMarks: 20,
      },
      {
        id: 'assign-cs301-01',
        courseCode: 'CS301',
        title: 'Multithreaded Producer-Consumer Pool in Java',
        description: 'Build a thread-safe bounded blocking queue using ReentrantLock and Condition variables.',
        unitNumber: 3,
        dueDate: '2026-12-10',
        maxMarks: 25,
      },
      {
        id: 'assign-cs101-01',
        courseCode: 'CS101',
        title: 'Dynamic Matrix Manipulation & Pointer Arithmetic',
        description: 'Write memory-leak-free C routines for sparse matrix transpose using double pointers.',
        unitNumber: 3,
        dueDate: '2026-12-08',
        maxMarks: 20,
      },
    ];

    for (const a of assignmentSeed) {
      const course = courses.find((c) => c.code === a.courseCode);
      if (course) {
        insertAssignment.run(
          a.id,
          course.id,
          a.title,
          a.description,
          a.unitNumber,
          a.dueDate,
          a.maxMarks,
          `/uploads/materials/assignment_${a.courseCode.toLowerCase()}.pdf`,
          course.faculty_id,
          '2026-11-15T09:00:00Z'
        );
      }
    }

    // 4. Assignment Submissions for Aryan Sharma (for 2 completed assignments, leaving 3 pending)
    const insertSub = db.prepare(`
      INSERT OR IGNORE INTO assignment_submissions (
        id, course_id, assignment_id, assignment_title, student_id, submitted_at,
        text_content, code_snippet, similarity_score, rubric_json, overall_feedback,
        faculty_review_status, total_marks_awarded, total_max_marks, student_pdf_url
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const cs301 = courses.find((c) => c.code === 'CS301');
    const cs101 = courses.find((c) => c.code === 'CS101');
    if (cs301) {
      insertSub.run(
        'sub-stu01-cs301',
        cs301.id,
        'assign-cs301-01',
        'Multithreaded Producer-Consumer Pool in Java',
        'user-stu-01',
        '2026-12-09T18:30:00Z',
        'Implemented bounded BlockingBuffer with ReentrantLock, notFull/notEmpty conditions, and graceful worker shutdown.',
        'public void put(T item) throws InterruptedException { lock.lock(); try { while (count == items.length) notFull.await(); ... } finally { lock.unlock(); } }',
        8.4,
        JSON.stringify([
          { criterion: 'Concurrency Safety', maxMarks: 10, awardedMarks: 9.5, feedback: 'Proper use of while-loop guard around Condition.await().' },
          { criterion: 'Code Structure', maxMarks: 15, awardedMarks: 13.5, feedback: 'Clean encapsulation and exception propagation.' },
        ]),
        'Strong multithreading implementation with zero race conditions.',
        'APPROVED',
        23,
        25,
        null
      );
    }
    if (cs101) {
      insertSub.run(
        'sub-stu01-cs101',
        cs101.id,
        'assign-cs101-01',
        'Dynamic Matrix Manipulation & Pointer Arithmetic',
        'user-stu-01',
        '2026-12-07T16:15:00Z',
        'Allocated 2D array dynamically with calloc, performed in-place transpose, and freed every row pointer cleanly.',
        'int** alloc_matrix(int r, int c) { int** m = malloc(r * sizeof(int*)); ... }',
        6.2,
        JSON.stringify([
          { criterion: 'Memory Management', maxMarks: 10, awardedMarks: 9.0, feedback: 'Zero memory leaks verified.' },
          { criterion: 'Algorithmic Accuracy', maxMarks: 10, awardedMarks: 9.0, feedback: 'Handles rectangular matrices cleanly.' },
        ]),
        'Clean C pointer handling and boundary checks.',
        'APPROVED',
        18,
        20,
        null
      );
    }

    // 5. Exam Schedules
    const insertExam = db.prepare(`
      INSERT OR IGNORE INTO exam_schedules (id, course_id, exam_type, exam_date, start_time, end_time, hall, max_marks)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const examSeed = [
      { id: 'exam-cs501-end', code: 'CS501', type: 'END_SEMESTER', date: '2026-12-24', start: '10:00', end: '13:00', hall: 'Hall 302', marks: 70 },
      { id: 'exam-cs401-end', code: 'CS401', type: 'END_SEMESTER', date: '2026-12-27', start: '10:00', end: '13:00', hall: 'Hall 304', marks: 70 },
      { id: 'exam-cs301-end', code: 'CS301', type: 'END_SEMESTER', date: '2026-12-30', start: '10:00', end: '13:00', hall: 'Hall 201', marks: 70 },
      { id: 'exam-cs201-end', code: 'CS201', type: 'END_SEMESTER', date: '2027-01-02', start: '14:00', end: '17:00', hall: 'Hall 105', marks: 70 },
      { id: 'exam-cs101-end', code: 'CS101', type: 'END_SEMESTER', date: '2027-01-05', start: '10:00', end: '13:00', hall: 'Lab Block A', marks: 70 },
    ];
    for (const ex of examSeed) {
      const course = courses.find((c) => c.code === ex.code);
      if (course) {
        insertExam.run(ex.id, course.id, ex.type, ex.date, ex.start, ex.end, ex.hall, ex.marks);
      }
    }

    // 6. CIE Marks for all enrollments
    const insertCie = db.prepare(`
      INSERT OR IGNORE INTO cie_marks (id, student_id, course_id, unit_test_1, unit_test_2, assignment_score, total_internal, max_internal)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (let idx = 0; idx < enrollments.length; idx++) {
      const enr = enrollments[idx];
      const ut1 = 15 + ((idx * 3) % 5); // 15..19 / 20
      const ut2 = 16 + ((idx * 2) % 4); // 16..19 / 20
      const asgn = 8 + (idx % 3);      // 8..10 / 10
      const total = ut1 + ut2 + asgn;
      insertCie.run(`cie-${enr.student_id}-${enr.course_id}`, enr.student_id, enr.course_id, ut1, ut2, asgn, total, 50);
    }

    // 7. Study Materials (Approved for AI)
    const insertMaterial = db.prepare(`
      INSERT OR IGNORE INTO study_materials (id, course_id, unit_number, title, file_type, file_url, file_size, uploaded_by, is_approved_for_ai, content_snippet, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const c of courses) {
      insertMaterial.run(
        `mat-${c.id}-u1`,
        c.id,
        1,
        `${c.code} Unit 1 Lecture Slides & Formula Sheet`,
        'PDF',
        `/uploads/materials/syllabus_${c.code.toLowerCase()}.pdf`,
        '1.4 MB',
        c.faculty_id,
        1,
        `Core theoretical foundations, asymptotic proofs, and worked examples for ${c.title} Unit 1.`,
        '2026-10-12T10:00:00Z'
      );
      insertMaterial.run(
        `mat-${c.id}-u2`,
        c.id,
        2,
        `${c.code} Unit 2 Problem Set & Solutions`,
        'PDF',
        `/uploads/materials/syllabus_${c.code.toLowerCase()}.pdf`,
        '2.1 MB',
        c.faculty_id,
        1,
        `Practice problem sets and algorithmic derivations for ${c.title} Unit 2.`,
        '2026-11-01T11:30:00Z'
      );
    }
  })();

  console.log('Successfully seeded all missing demo tables!');
}

seedMissingTables();
