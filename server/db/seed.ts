import bcrypt from 'bcryptjs';
import path from 'path';
import { getDb, initDb } from './connection';
import { PDFService } from '../services/pdfService';
import { AIEngine } from '../services/aiEngine';

export async function seedDatabase() {
  const db = initDb();

  console.log('[SEED] Initializing schema and tables...');

  // Enable foreign keys
  db.pragma('foreign_keys = OFF'); // temporarily off for clean wipe

  // Drop tables that may need schema changes
  db.exec(`
    DROP TABLE IF EXISTS assignment_submissions;
    DROP TABLE IF EXISTS assignments;
    DROP TABLE IF EXISTS exam_registrations;
    DROP TABLE IF EXISTS exam_schedules;
  `);

  // Re-run schema to recreate tables with new columns
  initDb();

  const clearTables = [
    'recovery_packs',
    'notifications',
    'institutional_policies',
    'fee_records',
    'interventions',
    'question_papers',
    'assignment_submissions',
    'assignments',
    'exam_registrations',
    'exam_schedules',
    'doubts',
    'study_materials',
    'cie_marks',
    'attendance_logs',
    'enrollments',
    'syllabus_units',
    'courses',
    'users',
  ];

  for (const table of clearTables) {
    db.prepare(`DELETE FROM ${table}`).run();
  }

  db.pragma('foreign_keys = ON');

  console.log('[SEED] Seeding Users: Exactly 2 Students, 1 Faculty, 1 HOD, 1 Administrator...');
  const passwordHash = bcrypt.hashSync('Pass123!', 10);

  const insertUser = db.prepare(`
    INSERT INTO users (id, email, enrollment_id, password_hash, full_name, role, department, semester, section, avatar_url, is_active, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  // 1. Student 1 (Primary Persona: Aryan Sharma)
  insertUser.run(
    'user-stu-01',
    'aryan.sharma@college.ac.in',
    '25ENG3CAI1025',
    passwordHash,
    'Aryan Sharma',
    'STUDENT',
    'Computer Science & Engineering (AI)',
    5,
    'A',
    'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=256&q=80',
    1,
    '2026-08-01 09:00:00'
  );

  // 2. Student 2 (Sneha Patel - Cohort Member)
  insertUser.run(
    'user-stu-02',
    'sneha.patel@college.ac.in',
    '25ENG3CAI1026',
    passwordHash,
    'Sneha Patel',
    'STUDENT',
    'Computer Science & Engineering (AI)',
    5,
    'A',
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80',
    1,
    '2026-08-01 09:00:00'
  );

  // 3. Faculty (Dr. Radhika Nair)
  insertUser.run(
    'user-fac-01',
    'radhika.nair@college.ac.in',
    'FAC-CSE-042',
    passwordHash,
    'Dr. Radhika Nair',
    'FACULTY',
    'Computer Science & Engineering',
    null,
    null,
    'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=256&q=80',
    1,
    '2024-06-15 10:00:00'
  );

  // 4. HOD (Prof. K. S. Venkatesh)
  insertUser.run(
    'user-hod-01',
    'ks.venkatesh@college.ac.in',
    'HOD-CSE-001',
    passwordHash,
    'Prof. K. S. Venkatesh',
    'HOD',
    'Computer Science & Engineering',
    null,
    null,
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=256&q=80',
    1,
    '2020-01-10 10:00:00'
  );

  // 5. Administrator (Dr. S. Ramanujan)
  insertUser.run(
    'user-adm-01',
    'admin@college.ac.in',
    'ADM-INST-001',
    passwordHash,
    'Dr. S. Ramanujan',
    'ADMINISTRATOR',
    'Academic Administration',
    null,
    null,
    'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=256&q=80',
    1,
    '2018-07-01 08:30:00'
  );

  console.log('[SEED] Seeding Courses & 2-Unit Curriculum...');
  const insertCourse = db.prepare(`
    INSERT INTO courses (id, code, title, department, semester, credits, faculty_id)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const courses = [
    {
      id: 'course-cs501',
      code: 'CS501',
      title: 'Deep Learning & Neural Architectures',
      department: 'Computer Science & Engineering (AI)',
      semester: 5,
      credits: 4,
      faculty_id: 'user-fac-01',
      unit1: {
        unitNumber: 1,
        title: 'Foundations of Deep Learning: Perceptrons & Optimization',
        topics: [
          'Empirical Risk Minimization & Convex Loss Functions',
          'Batch, Mini-batch, and Stochastic Gradient Descent Dynamics',
          'Bias-Variance Decomposition and L1/L2 Regularization',
          'Activation Functions: ReLU, Leaky ReLU, GELU, and Sigmoid Derivatives',
          'He (Kaiming) and Xavier Weight Initialization Theorems',
        ],
        formulas: [
          'L(w) = 1/2m * sum((h_w(x) - y)^2) + lambda * ||w||_2^2',
          'w := w - alpha * grad(L(w))',
          'Var(W_l) = 2 / n_in  (He Normal Initialization)',
        ],
        outcomes: [
          'Analyze mathematical convergence properties of stochastic optimization.',
          'Formulate regularization strategies to mitigate deep network overfitting.',
        ],
      },
      unit2: {
        unitNumber: 2,
        title: 'Deep Feedforward Networks & Backpropagation',
        topics: [
          'Multilayer Perceptron (MLP) Universal Approximation Theorem',
          'Matrix Calculus for Vector-Valued Computational Graphs',
          'Reverse-Mode Automatic Differentiation & Backpropagation Chains',
          'Cross-Entropy Loss Gradient with Softmax Output Layers',
          'Adam & RMSProp Adaptive Learning Rate Optimizers',
        ],
        formulas: [
          'dL/dw_ij = dL/da_j * da_j/dz_j * dz_j/dw_ij',
          'm_t = beta_1 * m_{t-1} + (1 - beta_1) * g_t',
          'v_t = beta_2 * v_{t-1} + (1 - beta_2) * g_t^2',
        ],
        outcomes: [
          'Derive full analytical gradients across multilayer computational graphs.',
          'Implement stable vector-matrix backpropagation pipelines.',
        ],
      },
      unit3: {
        unitNumber: 3,
        title: 'Convolutional Architectures & Computer Vision',
        topics: [
          '2D/3D Convolution Operations, Stride, Padding & Dilation Math',
          'Receptive Field Calculations and Feature Map Topology',
          'Residual Learning & Skip Connections (ResNet-50 / ResNet-101)',
          'Batch Normalization Layer Formulations and Covariate Shift',
          'DenseNet Concatenation and Inception Factorized Convolutions',
        ],
        formulas: [
          'Output Dim = floor((W - K + 2P)/S) + 1',
          'H(x) = F(x) + x',
          'dH/dx = dF/dx + 1  (Gradient Shortcut Invariant)',
        ],
        outcomes: [
          'Design deep convolutional models avoiding vanishing gradients.',
          'Calculate receptive fields for hierarchical visual representations.',
        ],
      },
      unit4: {
        unitNumber: 4,
        title: 'Sequence Modeling & Recurrent Architectures',
        topics: [
          'Recurrent Computational Graphs and Parameter Sharing',
          'Backpropagation Through Time (BPTT) & Truncated Formulations',
          'Exploding and Vanishing Gradient Phenomena in Deep Unfolds',
          'Long Short-Term Memory (LSTM) Cell State & Gate Formulations',
          'Gated Recurrent Units (GRU) and Bidirectional Recurrent Encoders',
        ],
        formulas: [
          'f_t = sigma(W_f * [h_{t-1}, x_t] + b_f)',
          'C_t = f_t * C_{t-1} + i_t * tanh(W_c * [h_{t-1}, x_t] + b_c)',
          'h_t = o_t * tanh(C_t)',
        ],
        outcomes: [
          'Formulate gating equations to preserve temporal memory states.',
          'Analyze gradient flow stability across long temporal horizons.',
        ],
      },
      unit5: {
        unitNumber: 5,
        title: 'Attention Mechanisms & Transformer Foundations',
        topics: [
          'Additive vs Multiplicative Scaled Dot-Product Attention',
          'Multi-Head Attention Formulations and Tensor Projections',
          'Positional Encodings: Sinusoidal Functions and Rotary Position Embeddings (RoPE)',
          'LayerNorm (Post-LN vs Pre-LN) and Residual Additions',
          'Vision Transformers (ViT) Patch Projection and Self-Attention Maps',
        ],
        formulas: [
          'Attention(Q, K, V) = softmax((Q * K^T) / sqrt(d_k)) * V',
          'MultiHead(Q,K,V) = Concat(head_1, ..., head_h) * W_O',
          'PE(pos, 2i) = sin(pos / 10000^(2i/d_model))',
        ],
        outcomes: [
          'Derive scaled dot-product attention and computational complexity.',
          'Implement multi-head self-attention projection layers.',
        ],
      },
    },
    {
      id: 'course-cs502',
      code: 'CS502',
      title: 'Design & Analysis of Algorithms',
      department: 'Computer Science & Engineering',
      semester: 5,
      credits: 4,
      faculty_id: 'user-fac-01',
      unit1: {
        unitNumber: 1,
        title: 'Asymptotic Complexity & Divide-and-Conquer Analysis',
        topics: [
          'Formal Big-O, Omega, and Theta Asymptotic Notation',
          'Master Theorem for Divide-and-Conquer Recurrences',
          'Akra-Bazzi General Method for Non-Uniform Partitions',
          'Strassen Sub-Cubic Matrix Multiplication Algorithm',
          'Deterministic Selection via Median-of-Medians in O(n)',
        ],
        formulas: [
          'T(n) = a*T(n/b) + f(n)',
          'T(n) = Theta(n^(log_b(a))) if f(n) = O(n^(log_b(a) - eps))',
          'Strassen: M_1..M_7 multiplications yielding O(n^2.807)',
        ],
        outcomes: [
          'Evaluate time and space complexity with formal mathematical rigor.',
          'Solve non-trivial recursive equations using Akra-Bazzi integration.',
        ],
      },
      unit2: {
        unitNumber: 2,
        title: 'Dynamic Programming & Greedy Invariants',
        topics: [
          'Optimal Substructure and Overlapping Subproblems',
          '0/1 Knapsack Problem and Space-Optimized DP Arrays',
          'Matrix Chain Multiplication Parenthesization',
          'Bellman-Ford Single-Source Shortest Paths with Negative Cycles',
          'Greedy Choice Property and Huffman Optimal Prefix Codes',
        ],
        formulas: [
          'OPT(i, w) = max(OPT(i-1, w), v_i + OPT(i-1, w - w_i))',
          'm[i,j] = min_{i<=k<j} (m[i,k] + m[k+1,j] + p_{i-1}*p_k*p_j)',
          'd[v] = min(d[v], d[u] + w(u,v))',
        ],
        outcomes: [
          'Construct efficient dynamic programming algorithms for combinatorial problems.',
          'Prove matroid and greedy choice properties for optimal subproblems.',
        ],
      },
      unit3: {
        unitNumber: 3,
        title: 'Graph Algorithms & Network Flow',
        topics: [
          'All-Pairs Shortest Paths (Floyd-Warshall Dynamic Programming)',
          'Maximum Flow Formulations and Residual Networks',
          'Ford-Fulkerson Augmenting Path Method',
          'Edmonds-Karp O(V*E^2) Shortest Augmenting Path Algorithm',
          'Max-Flow Min-Cut Theorem and Bipartite Matching',
        ],
        formulas: [
          'd^{(k)}[i,j] = min(d^{(k-1)}[i,j], d^{(k-1)}[i,k] + d^{(k-1)}[k,j])',
          'c_f(u, v) = c(u, v) - f(u, v)',
          'Capacity(S, T) = sum_{u in S, v in T} c(u, v)',
        ],
        outcomes: [
          'Formulate flow networks and solve bipartite matching.',
          'Prove polynomial runtime bounds for augmenting path algorithms.',
        ],
      },
      unit4: {
        unitNumber: 4,
        title: 'String Matching & Randomized Algorithms',
        topics: [
          'Knuth-Morris-Pratt (KMP) Prefix Automata & Failure Function',
          'Rabin-Karp Rolling Hash Algorithm with Prime Modulo',
          'Randomized Quicksort and Expected O(n log n) Complexity',
          'Skip Lists & Probabilistic Search Invariants',
          'Las Vegas vs Monte Carlo Algorithmic Guarantees',
        ],
        formulas: [
          'pi[q] = max{k : P_k \sqsubset P_q}',
          'Hash(S[i+1..i+m]) = (d*(Hash(S[i..i+m-1]) - S[i]*h) + S[i+m]) mod q',
          'E[Comparisons] = 2n ln(n) + O(n)',
        ],
        outcomes: [
          'Implement linear-time pattern matching with failure tables.',
          'Analyze expected runtime of randomized data structures.',
        ],
      },
      unit5: {
        unitNumber: 5,
        title: 'NP-Completeness & Approximation Algorithms',
        topics: [
          'Polynomial Time Verification and Complexity Classes P, NP, and co-NP',
          'Polynomial-Time Reductions (<=_P) and Cook-Levin Theorem',
          'Canonical NP-Complete Problems: 3-SAT, Clique, Vertex Cover',
          'Set Cover Greedy Logarithmic Approximation Factor',
          'Metric Traveling Salesperson Problem (TSP) 2-Approximation via MST',
        ],
        formulas: [
          'L_1 <=_P L_2  (Polynomial Reduction Invariant)',
          'Alpha-Approximation: Cost(A) <= alpha * Cost(OPT)',
          'Metric TSP: Cost(Eulerian Tour) <= 2 * Cost(MST) <= 2 * Cost(OPT)',
        ],
        outcomes: [
          'Prove NP-completeness through formal reduction proofs.',
          'Design approximation algorithms with provable performance ratios.',
        ],
      },
    },
    {
      id: 'course-cs503',
      code: 'CS503',
      title: 'Database Engineering & Distributed Systems',
      department: 'Computer Science & Engineering',
      semester: 5,
      credits: 3,
      faculty_id: 'user-fac-01',
      unit1: {
        unitNumber: 1,
        title: 'Storage Engines, B+ Trees & Query Execution',
        topics: [
          'Slotted-Page Architecture and Disk Page Layout',
          'B+ Tree Index Structures, Invariants and Node Splitting',
          'Buffer Pool Management and Clock/LRU-K Eviction',
          'Volcano Iterator Model for Physical Operator Evaluation',
          'Hash Join vs. Sort-Merge Join Cost Analysis',
        ],
        formulas: [
          'Fanout B = floor(PageSize / (KeySize + PointerSize))',
          'Max Height h <= ceil(log_B(N))',
          'Hash Join Cost = 3 * (M + N) * I/O Pages',
        ],
        outcomes: [
          'Design robust index structures for high-performance relational storage.',
          'Analyze query evaluation plans and disk I/O execution bottlenecks.',
        ],
      },
      unit2: {
        unitNumber: 2,
        title: 'Transaction Concurrency & Distributed Consensus',
        topics: [
          'ACID Guarantees and Conflict Serializability',
          'Strict Two-Phase Locking (SS2PL) & Deadlock Detection',
          'Write-Ahead Logging (WAL) and ARIES Crash Recovery',
          'Raft Leader Election and Replicated State Machines',
          'CAP Theorem and Distributed Quorum Replications',
        ],
        formulas: [
          'LSN_prev <= LSN_rec (Write-Ahead Logging Invariant)',
          'Quorum Size Q = floor(N / 2) + 1',
          'R + W > N (Strong Consistency Quorum)',
        ],
        outcomes: [
          'Implement crash-recovery mechanisms via write-ahead logging.',
          'Design distributed replicated state machines using the Raft consensus protocol.',
        ],
      },
      unit3: {
        unitNumber: 3,
        title: 'Relational Model, Normalization & Query Optimization',
        topics: [
          'Relational Algebra Equivalences & Heuristic Query Rewriting',
          'Functional Dependencies and Armstrong Axioms',
          'Lossless Join Decompositions and Dependency Preservation',
          'Normal Forms: 3NF Synthesis vs BCNF Decomposition',
          'Multi-Valued Dependencies (4NF) and Join Dependencies (5NF)',
        ],
        formulas: [
          'R_1 \\cap R_2 \\rightarrow R_1 \\text{ or } R_1 \\cap R_2 \\rightarrow R_2',
          'Cost(Plan) = I/O Cost + CPU Cost',
        ],
        outcomes: [
          'Normalize schemas to BCNF without losing functional dependencies.',
          'Transform relational queries using algebraic optimization rules.',
        ],
      },
      unit4: {
        unitNumber: 4,
        title: 'Distributed Consensus & Two-Phase Commit',
        topics: [
          'Distributed System Fallacies and Network Partitions',
          'Two-Phase Commit (2PC) Atomic Commit Protocol and Blocking Limitations',
          'Three-Phase Commit (3PC) Non-Blocking Protocol',
          'Paxos Consensus: Synods, Proposers, Acceptors, and Quorums',
          'Raft Log Replication Invariants and Safety Proofs',
        ],
        formulas: [
          'Quorum Intersection: Q_1 \\cap Q_2 \\neq \\emptyset',
          'Majority = \\lfloor N / 2 \\rfloor + 1',
        ],
        outcomes: [
          'Design fault-tolerant distributed transaction systems.',
          'Evaluate consensus safety guarantees under network partition.',
        ],
      },
      unit5: {
        unitNumber: 5,
        title: 'Scalable Distributed Storage & Columnar Engines',
        topics: [
          'Consistent Hashing with Virtual Nodes and Ring Partitions',
          'Vector Clocks and Causality Tracking (Lamport Timestamps)',
          'Column-Oriented Storage Engines (Parquet, ORC, ClickHouse)',
          'LSM-Tree Storage Engines (SSTables, MemTable, Leveled Compaction)',
          'Distributed Query Execution: Broadcast Joins and Shuffle Partitions',
        ],
        formulas: [
          'Hash Ring Mapping: Pos = Hash(Key) mod 2^{32}',
          'Vector Clock: V_1 < V_2 \\iff \\forall k, V_1[k] \\le V_2[k]',
        ],
        outcomes: [
          'Partition enterprise datasets with minimal resharding churn.',
          'Analyze vectorized columnar execution performance.',
        ],
      },
    },
    {
      id: 'course-cs504',
      code: 'CS504',
      title: 'Operating Systems & System Programming',
      department: 'Computer Science & Engineering',
      semester: 5,
      credits: 4,
      faculty_id: 'user-fac-01',
      unit1: {
        unitNumber: 1,
        title: 'Kernel Architecture, Memory Management & Paging',
        topics: [
          'Privilege Rings, Syscall Traps & Context Switching Mechanics',
          'Multi-Level Page Tables & 64-bit Address Translation Walk',
          'Translation Lookaside Buffer (TLB) Hit Rates & Invalidation',
          'Page Fault Handling and Demand Paging Lifecycles',
          'Clock and Second-Chance Page Replacement Algorithms',
        ],
        formulas: [
          'PhysicalAddr = (PTE.frame_no << PageBits) | Offset',
          'Effective Access Time EAT = HitRate * t_tlb + (1 - HitRate) * (t_tlb + 2*t_mem)',
        ],
        outcomes: [
          'Trace hardware address translation and manage kernel page tables.',
          'Optimize system call frequency and memory paging overhead.',
        ],
      },
      unit2: {
        unitNumber: 2,
        title: 'Process Synchronization, Scheduling & IPC',
        topics: [
          'Completely Fair Scheduler (CFS) and Virtual Runtime Trees',
          'Race Conditions, Critical Sections & Peterson Algorithm',
          'Hardware Atomics (Test-and-Set, Compare-and-Swap) & Mutexes',
          'POSIX Semaphores, Condition Variables and Futexes',
          'Banker Algorithm for Deadlock Avoidance',
        ],
        formulas: [
          'vruntime += (delta_exec * NICE_0_LOAD) / weight',
          'Need[i,j] = Max[i,j] - Allocation[i,j]',
        ],
        outcomes: [
          'Implement race-condition free concurrent algorithms using POSIX threads.',
          'Prevent resource deadlocks using formal safety verification.',
        ],
      },
      unit3: {
        unitNumber: 3,
        title: 'File Systems, Storage I/O & Block Layer',
        topics: [
          'Virtual File System (VFS) Abstraction and Inode Structures',
          'Directory Indexing: Linear vs B-Tree Directory Tables',
          'File Allocation: Contiguous, Chained, and Multi-Level Indexed Inodes',
          'Ext4 File System Architecture and Journaling Modes (Writeback, Ordered, Journal)',
          'RAID Architectures (RAID 0, 1, 5, 6, 10) and Disk Scheduling (SCAN, C-LOOK)',
        ],
        formulas: [
          'Max File Size = (12 + 1024 + 1024^2 + 1024^3) * BlockSize',
          'RAID 5 Capacity = (N - 1) * DiskCapacity',
        ],
        outcomes: [
          'Design persistent file system hierarchies with crash-consistent journaling.',
          'Analyze disk scheduling performance and storage reliability trade-offs.',
        ],
      },
      unit4: {
        unitNumber: 4,
        title: 'Virtualization, Containers & Device Drivers',
        topics: [
          'Hypervisor Mechanics: Popek-Goldberg Virtualization Requirements',
          'Hardware-Assisted Virtualization (Intel VT-x, Extended Page Tables EPT)',
          'Linux Kernel Namespaces (PID, Mount, Net, IPC, UTS, User)',
          'Control Groups (Cgroups v2) for CPU, Memory & I/O Throttling',
          'Character vs Block Device Drivers and Interrupt Service Routines (ISR)',
        ],
        formulas: [
          'Shadow Page Table Overhead vs Two-Dimensional Paging (EPT)',
          'Cgroup CPU Quota: period_us / quota_us',
        ],
        outcomes: [
          'Evaluate hardware virtualization and container isolation boundaries.',
          'Author Linux kernel module device drivers with top-half and bottom-half handlers.',
        ],
      },
      unit5: {
        unitNumber: 5,
        title: 'Distributed Operating Systems & Security',
        topics: [
          'Remote Procedure Calls (RPC) and Interface Definition Languages (IDL)',
          'Network File System (NFS) Architecture and RPCSEC_GSS Security',
          'Clock Synchronization: Lamport Logical Clocks and NTP Algorithms',
          'Access Control Matrices, Capabilities, and Role-Based Access Control (RBAC)',
          'Mandatory Access Control (MAC) with SELinux Type Enforcement and LSM Hooks',
        ],
        formulas: [
          'Lamport Clock: C(e_j) = max(C_prev, C_msg + 1)',
          'NTP Offset: theta = ((t_1 - t_0) + (t_2 - t_3)) / 2',
        ],
        outcomes: [
          'Implement RPC communication channels across distributed nodes.',
          'Enforce least-privilege security policies using Linux Security Modules (LSM).',
        ],
      },
    },
    {
      id: 'course-cs505',
      code: 'CS505',
      title: 'Artificial Intelligence & Knowledge Systems',
      department: 'Computer Science & Engineering (AI)',
      semester: 5,
      credits: 3,
      faculty_id: 'user-fac-01',
      unit1: {
        unitNumber: 1,
        title: 'Heuristic Search, Adversarial Games & CSP',
        topics: [
          'A* Heuristic Graph Search & Admissibility Proofs',
          'Consistent Heuristics & Monotonicity Criteria',
          'Minimax Adversarial Search with Alpha-Beta Pruning Cutoffs',
          'Constraint Satisfaction Problems and AC-3 Arc Consistency',
          'Backtracking Search with Minimum Remaining Values (MRV) Heuristic',
        ],
        formulas: [
          'f(n) = g(n) + h(n)',
          'h(n) <= c(n, a, n\') + h(n\')  (Monotonicity Invariant)',
          'Pruning Cutoff: beta <= alpha',
        ],
        outcomes: [
          'Design admissible heuristics for complex discrete state spaces.',
          'Optimize two-player adversarial search games with alpha-beta cutoffs.',
        ],
      },
      unit2: {
        unitNumber: 2,
        title: 'Probabilistic Reasoning & Markov Decision Processes',
        topics: [
          'Bayesian Networks, Conditional Independence & D-Separation',
          'Exact Inference by Variable Elimination',
          'Markov Decision Processes (MDP) Formal Formulation',
          'Bellman Optimality Equations for Value and Q Functions',
          'Value Iteration and Policy Iteration Convergence',
        ],
        formulas: [
          'V*(s) = max_a sum(P(s\'|s,a) * [R(s,a,s\') + gamma * V*(s\')])',
          'Q*(s,a) = R(s,a) + gamma * sum(P(s\'|s,a) * max_{a\'} Q*(s\', a\'))',
        ],
        outcomes: [
          'Construct Bayesian networks and perform probabilistic inference.',
          'Solve reinforcement learning dynamic programs via Bellman optimality.',
        ],
      },
      unit3: {
        unitNumber: 3,
        title: 'Statistical Learning, SVMs & Kernel Methods',
        topics: [
          'Maximum Margin Hyperplanes and Support Vector Classification',
          'Lagrangian Dual Formulations and Karush-Kuhn-Tucker (KKT) Conditions',
          'Kernel Trick: Polynomial, Radial Basis Function (RBF), and Mercer Theorems',
          'Decision Trees, Information Gain, and Gini Impurity Invariants',
          'Ensemble Learning: Random Forests and Gradient Boosted Decision Trees (GBDT)',
        ],
        formulas: [
          'Margin = 2 / ||w||',
          'Dual: max \\sum \\alpha_i - 1/2 \\sum \\alpha_i \\alpha_j y_i y_j K(x_i, x_j)',
          'RBF Kernel: K(x, z) = \\exp(-\\gamma ||x - z||^2)',
        ],
        outcomes: [
          'Derive support vector machine dual objectives and apply nonlinear kernels.',
          'Construct ensemble classifiers minimizing empirical classification error.',
        ],
      },
      unit4: {
        unitNumber: 4,
        title: 'Unsupervised Learning & Dimensionality Reduction',
        topics: [
          'K-Means Clustering: Lloyd Algorithm Convergence and Voronoi Partitions',
          'Gaussian Mixture Models (GMM) and Expectation-Maximization (EM) Dynamics',
          'Principal Component Analysis (PCA) and Eigenvalue Decomposition',
          'Singular Value Decomposition (SVD) and Low-Rank Matrix Approximations',
          't-Distributed Stochastic Neighbor Embedding (t-SNE) for Manifold Visualization',
        ],
        formulas: [
          'PCA: C = 1/m * X^T X, \\quad C v_i = \\lambda_i v_i',
          'EM Q-Function: Q(\\theta, \\theta^{(t)}) = E_{Z|X,\\theta^{(t)}} [\\ln P(X, Z | \\theta)]',
        ],
        outcomes: [
          'Perform dimensionality reduction preserving maximal dataset variance.',
          'Implement Expectation-Maximization clustering for probabilistic mixtures.',
        ],
      },
      unit5: {
        unitNumber: 5,
        title: 'Reinforcement Learning & Knowledge Representation',
        topics: [
          'Temporal Difference Learning: TD(0), SARSA, and Q-Learning',
          'Exploration vs Exploitation: Epsilon-Greedy and Upper Confidence Bounds (UCB)',
          'First-Order Logic: Resolution Theorem Proving and Unification Algorithm',
          'Semantic Networks, Ontologies, and Resource Description Framework (RDF)',
          'Knowledge Graph Embeddings (TransE, RotatE) and Link Prediction',
        ],
        formulas: [
          'Q(s, a) \\leftarrow Q(s, a) + \\alpha [R + \\gamma \\max_{a\'} Q(s\', a\') - Q(s, a)]',
          'TransE Loss: \\mathcal{L} = \\max(0, \\gamma + d(h + r, t) - d(h\' + r, t\'))',
        ],
        outcomes: [
          'Implement off-policy Q-learning agents for discrete Markov environments.',
          'Construct knowledge graph representations and perform automated theorem proving.',
        ],
      },
    },
  ];

  const insertUnit = db.prepare(`
    INSERT INTO syllabus_units (id, course_id, unit_number, title, topics_json)
    VALUES (?, ?, ?, ?, ?)
  `);

  const insertMaterial = db.prepare(`
    INSERT INTO study_materials (id, course_id, unit_number, title, file_type, file_url, file_size, uploaded_by, is_approved_for_ai, content_snippet, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const uploadsDir = path.resolve(process.cwd(), 'uploads');

  for (const c of courses) {
    insertCourse.run(c.id, c.code, c.title, c.department, c.semester, c.credits, c.faculty_id);

    const allUnits = [c.unit1, c.unit2, c.unit3, c.unit4, c.unit5];

    // 1. Generate real 5-unit official Syllabus PDF on disk (Uploaded by Faculty)
    const syllabusPdfPath = path.join(uploadsDir, 'materials', `syllabus_${c.code.toLowerCase()}.pdf`);
    await PDFService.generateSyllabusPDF(
      c.code,
      c.title,
      c.department,
      c.semester,
      c.credits,
      allUnits,
      syllabusPdfPath
    );

    // 2. Build raw syllabus document text representing the faculty directive
    const syllabusDocText = `
COURSE: ${c.code} - ${c.title}
DEPARTMENT: ${c.department} | SEMESTER: ${c.semester} | CREDITS: ${c.credits}

${allUnits
  .map(
    (u) => `
UNIT ${u.unitNumber}: ${u.title}
Prescribed Topics:
${u.topics.map((t: string) => `• ${t}`).join('\n')}
Core Mathematical Identities:
${(u.formulas || []).map((f: string) => `  ${f}`).join('\n')}
Learning Outcomes:
${(u.outcomes || []).map((o: string) => `- ${o}`).join('\n')}
`
  )
  .join('\n\n')}
`.trim();

    // 3. Pass raw syllabus document to AI Engine to extract and generate structured displayable units
    console.log(`[SEED] Passing syllabus document for ${c.code} to AI Engine to generate displayable units...`);
    const aiParsedUnits = await AIEngine.generateSyllabusFromDocument(c.code, c.title, syllabusDocText);

    // 4. Save AI-generated units directly into database
    for (const u of aiParsedUnits) {
      insertUnit.run(
        `unit-${c.code.toLowerCase()}-${u.unitNumber}`,
        c.id,
        u.unitNumber,
        u.title,
        JSON.stringify(u.topics)
      );
    }

    // 5. Register official syllabus PDF in study_materials table
    insertMaterial.run(
      `mat-syl-${c.code.toLowerCase()}`,
      c.id,
      1,
      `${c.code}: Official 5-Unit Curriculum & Syllabus Directive`,
      'PDF',
      `/uploads/materials/syllabus_${c.code.toLowerCase()}.pdf`,
      '2.4 MB',
      'user-fac-01',
      1,
      `Official 5-Unit Curriculum Directive for ${c.code} (${c.title}). Extracted and verified by Course AI Engine.`,
      '2026-08-05 10:00:00'
    );
  }

  // Seed Verified Study Materials for CS501 (Grounding for AI Tutor & Telemetry)
  const bpttPdfPath = path.join(uploadsDir, 'materials', 'cs501_unit3_bptt.pdf');
  await PDFService.generateSyllabusPDF(
    'CS501',
    'Deep Learning (Unit 3 BPTT Special Topic)',
    'Computer Science & Engineering (AI)',
    5,
    4,
    {
      unitNumber: 3,
      title: 'Recurrent Neural Networks & BPTT',
      topics: ['Backpropagation Through Time', 'Vanishing & Exploding Gradients', 'Jacobian Matrix Products'],
      formulas: ['h_t = tanh(W_hh * h_{t-1} + W_xh * x_t + b_h)', 'dL/dW_hh = sum(dL/dh_t * dh_t/dW_hh)'],
      outcomes: ['Analyze temporal gradient flow across recurrent state graphs.'],
    },
    {
      unitNumber: 4,
      title: 'Gated Architectures & Attention',
      topics: ['LSTM Gating Dynamics', 'GRU Simplifications', 'Scaled Dot-Product Attention'],
      formulas: ['C_t = f_t * C_{t-1} + i_t * C~_t', 'Attention(Q,K,V) = softmax(QK^T / sqrt(d_k)) * V'],
      outcomes: ['Design gated recurrence and self-attention mechanisms.'],
    },
    bpttPdfPath
  );

  insertMaterial.run(
    'mat-cs501-u3',
    'course-cs501',
    3,
    "Prof. Verma's Verified Lecture Notes - Unit 3: Recurrent Neural Networks & Backpropagation Through Time",
    'PDF',
    '/uploads/materials/cs501_unit3_bptt.pdf',
    '2.4 MB',
    'user-fac-01',
    1, // is_approved_for_ai
    'Backpropagation Through Time (BPTT) unfolds the recurrent computational graph across T discrete time-steps. Let h_t = tanh(W_hh * h_{t-1} + W_xh * x_t + b_h). The loss gradient with respect to recurrent weight tensor W_hh involves repeated products of Jacobian matrices, leading to exponential decay (vanishing gradient) or explosion.',
    '2026-10-12 14:30:00'
  );

  insertMaterial.run(
    'mat-cs501-u2',
    'course-cs501',
    2,
    'AICTE CSE-501 Unit 2 Syllabus & Convolutional Arithmetic Compendium',
    'PDF',
    '/uploads/materials/cs501_unit2_cnn.pdf',
    '3.8 MB',
    'user-fac-01',
    1,
    'Residual connections bypass nonlinear transformations by introducing an identity mapping: F(x) = H(x) - x, where H(x) is the target function. During backpropagation, the gradient dE/dx = dE/dH * (dF/dx + 1), which guarantees that gradient signals cannot vanish even if dF/dx approaches 0.',
    '2026-09-28 11:15:00'
  );

  insertMaterial.run(
    'mat-cs501-u4',
    'course-cs501',
    4,
    'Unit 4 Transformer Self-Attention Mechanics & Multi-Head Projections',
    'PDF',
    '/uploads/materials/cs501_unit4_transformers.pdf',
    '4.1 MB',
    'user-fac-01',
    1,
    'Scaled Dot-Product Attention is computed as Attention(Q, K, V) = softmax(Q * K^T / sqrt(d_k)) * V. The scaling factor 1/sqrt(d_k) counteracts the growth of dot products for large dimensions.',
    '2026-11-02 16:45:00'
  );

  console.log('[SEED] Seeding Student Enrollments for exactly 2 students...');
  const insertEnrollment = db.prepare(`
    INSERT INTO enrollments (id, student_id, course_id, semester, academic_year)
    VALUES (?, ?, ?, ?, ?)
  `);

  for (const c of courses) {
    insertEnrollment.run(`enr-stu01-${c.code.toLowerCase()}`, 'user-stu-01', c.id, 5, '2026-27');
    insertEnrollment.run(`enr-stu02-${c.code.toLowerCase()}`, 'user-stu-02', c.id, 5, '2026-27');
  }

  console.log('[SEED] Seeding Attendance Logs (Generating <75% Shortage in CS501 for Aryan Sharma)...');
  const insertAttendance = db.prepare(`
    INSERT INTO attendance_logs (id, student_id, course_id, date, status, conducted_by, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const startDate = new Date('2026-09-01');
  const cs501Absences = new Set([4, 9, 14, 18, 22, 25, 27, 28]); // 8 absences out of 29 -> 21/29 = 72.41%

  for (let i = 0; i < 29; i++) {
    const lectureDate = new Date(startDate);
    lectureDate.setDate(startDate.getDate() + Math.floor(i * 2.5));
    const dateStr = lectureDate.toISOString().split('T')[0];

    const isAbsent = cs501Absences.has(i);
    insertAttendance.run(
      `att-cs501-stu01-${i}`,
      'user-stu-01',
      'course-cs501',
      dateStr,
      isAbsent ? 'ABSENT' : 'PRESENT',
      'user-fac-01',
      `${dateStr} 11:00:00`
    );

    // Sneha attended 27/29 (93.1%)
    insertAttendance.run(
      `att-cs501-stu02-${i}`,
      'user-stu-02',
      'course-cs501',
      dateStr,
      i === 5 || i === 12 ? 'ABSENT' : 'PRESENT',
      'user-fac-01',
      `${dateStr} 11:00:00`
    );
  }

  // Safe courses for Aryan Sharma
  const otherCourseConfigs = [
    { id: 'course-cs502', total: 28, absentIndices: [3, 15, 22] },
    { id: 'course-cs503', total: 26, absentIndices: [5, 17] },
    { id: 'course-cs504', total: 30, absentIndices: [4, 12, 20] },
    { id: 'course-cs505', total: 27, absentIndices: [7, 19] },
  ];

  for (const oc of otherCourseConfigs) {
    const absentSet = new Set(oc.absentIndices);
    for (let i = 0; i < oc.total; i++) {
      const lectureDate = new Date(startDate);
      lectureDate.setDate(startDate.getDate() + Math.floor(i * 2.6));
      const dateStr = lectureDate.toISOString().split('T')[0];
      insertAttendance.run(
        `att-${oc.id}-stu01-${i}`,
        'user-stu-01',
        oc.id,
        dateStr,
        absentSet.has(i) ? 'ABSENT' : 'PRESENT',
        'user-fac-01',
        `${dateStr} 10:00:00`
      );

      insertAttendance.run(
        `att-${oc.id}-stu02-${i}`,
        'user-stu-02',
        oc.id,
        dateStr,
        i === 2 ? 'ABSENT' : 'PRESENT',
        'user-fac-01',
        `${dateStr} 10:00:00`
      );
    }
  }

  console.log('[SEED] Seeding Continuous Internal Evaluation (CIE) Marks...');
  const insertCIE = db.prepare(`
    INSERT INTO cie_marks (id, student_id, course_id, unit_test_1, unit_test_2, assignment_score, total_internal, max_internal)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  // Aryan Sharma: CS501 weak (<25/50), others strong
  insertCIE.run('cie-stu01-cs501', 'user-stu-01', 'course-cs501', 8.5, 9.0, 5.0, 22.5, 50); // WEAK (< 25)
  insertCIE.run('cie-stu01-cs502', 'user-stu-01', 'course-cs502', 16.5, 17.0, 9.0, 42.5, 50);
  insertCIE.run('cie-stu01-cs503', 'user-stu-01', 'course-cs503', 15.0, 16.0, 8.5, 39.5, 50);
  insertCIE.run('cie-stu01-cs504', 'user-stu-01', 'course-cs504', 17.0, 18.0, 9.5, 44.5, 50);
  insertCIE.run('cie-stu01-cs505', 'user-stu-01', 'course-cs505', 14.5, 15.5, 8.0, 38.0, 50);

  // Sneha Patel
  insertCIE.run('cie-stu02-cs501', 'user-stu-02', 'course-cs501', 18.0, 18.5, 9.5, 46.0, 50);
  insertCIE.run('cie-stu02-cs502', 'user-stu-02', 'course-cs502', 17.5, 17.0, 9.0, 43.5, 50);
  insertCIE.run('cie-stu02-cs503', 'user-stu-02', 'course-cs503', 16.0, 17.5, 9.0, 42.5, 50);
  insertCIE.run('cie-stu02-cs504', 'user-stu-02', 'course-cs504', 18.5, 19.0, 9.5, 47.0, 50);
  insertCIE.run('cie-stu02-cs505', 'user-stu-02', 'course-cs505', 17.0, 18.0, 9.0, 44.0, 50);

  console.log('[SEED] Seeding Teacher Assignments & Real PDFs...');
  const insertAssignment = db.prepare(`
    INSERT INTO assignments (id, course_id, title, description, unit_number, due_date, max_marks, teacher_pdf_url, created_by, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const assignmentDefinitions = [
    {
      id: 'asg-cs501-01',
      courseId: 'course-cs501',
      courseCode: 'CS501',
      courseTitle: 'Deep Learning & Neural Architectures',
      title: 'Assignment 1: Gradient Descent Dynamics & ResNet Residual Blocks',
      description: 'Implement residual shortcuts to solve vanishing gradients and derive backpropagation calculus.',
      unitNumber: 2,
      dueDate: '2026-11-20',
      maxMarks: 50,
      questions: [
        { qNumber: 1, question: 'Formulate the mathematical proof showing why the identity shortcut in ResNet H(x) = F(x) + x guarantees that the loss gradient dE/dx cannot vanish even if dF/dx approaches 0.', marks: 15, bloomsLevel: 'L4 Analyze' },
        { qNumber: 2, question: 'Derive the analytical gradient of the Cross-Entropy loss function combined with Softmax activations for a C-class classification problem.', marks: 15, bloomsLevel: 'L3 Apply' },
        { qNumber: 3, question: 'Write a complete PyTorch nn.Module for a ResidualBlock supporting dimension matching via 1x1 convolutions when stride=2.', marks: 20, bloomsLevel: 'L5 Create' },
      ],
    },
    {
      id: 'asg-cs502-01',
      courseId: 'course-cs502',
      courseCode: 'CS502',
      courseTitle: 'Design & Analysis of Algorithms',
      title: 'Assignment 1: Divide-and-Conquer Recurrences & 0/1 Knapsack Space Optimization',
      description: 'Solve non-uniform recurrence relations via Akra-Bazzi and optimize 0/1 Knapsack dynamic programming to O(W) space.',
      unitNumber: 2,
      dueDate: '2026-11-22',
      maxMarks: 50,
      questions: [
        { qNumber: 1, question: 'Using the Akra-Bazzi method, solve the recurrence T(n) = 2*T(n/3) + T(n/4) + n * log(n). Show all integral calculations.', marks: 20, bloomsLevel: 'L4 Analyze' },
        { qNumber: 2, question: 'Prove that the 0/1 Knapsack dynamic programming table can be computed using a single 1D array of size W by traversing capacities in reverse order.', marks: 15, bloomsLevel: 'L3 Apply' },
        { qNumber: 3, question: 'Implement the space-optimized 0/1 Knapsack algorithm in Python and analyze its cache efficiency.', marks: 15, bloomsLevel: 'L5 Create' },
      ],
    },
    {
      id: 'asg-cs503-01',
      courseId: 'course-cs503',
      courseCode: 'CS503',
      courseTitle: 'Database Engineering & Distributed Systems',
      title: 'Assignment 1: B+ Tree Index Node Splitting & Raft Leader Election',
      description: 'Trace B+ tree structural transformations during bulk insertion and model Raft heartbeat RPC invariants.',
      unitNumber: 2,
      dueDate: '2026-11-25',
      maxMarks: 50,
      questions: [
        { qNumber: 1, question: 'Given a B+ tree of order M=4, trace step-by-step the insertion of keys [10, 20, 30, 40, 50, 60], illustrating root splits and pointer redistributions.', marks: 20, bloomsLevel: 'L3 Apply' },
        { qNumber: 2, question: 'Explain how the Raft consensus protocol prevents two leaders from being elected simultaneously in the same term, referencing term monotonically increasing clocks.', marks: 15, bloomsLevel: 'L4 Analyze' },
        { qNumber: 3, question: 'Write a Python simulator illustrating Raft randomized election timeouts and RequestVote RPC replies.', marks: 15, bloomsLevel: 'L5 Create' },
      ],
    },
    {
      id: 'asg-cs504-01',
      courseId: 'course-cs504',
      courseCode: 'CS504',
      courseTitle: 'Operating Systems & System Programming',
      title: 'Assignment 1: 4-Level Page Table Translation & Lockless Synchronization',
      description: 'Calculate effective memory access times under TLB miss conditions and evaluate Compare-and-Swap spinlocks.',
      unitNumber: 1,
      dueDate: '2026-11-28',
      maxMarks: 50,
      questions: [
        { qNumber: 1, question: 'Trace the virtual-to-physical address translation for a 48-bit virtual address on an x86-64 CPU using 4-level paging (PML4, PDPT, PD, PT) with 4KB pages.', marks: 20, bloomsLevel: 'L4 Analyze' },
        { qNumber: 2, question: 'Contrast the performance of a naive spinlock vs. an exponential backoff Ticket Lock under high contention on multi-core architectures.', marks: 15, bloomsLevel: 'L3 Apply' },
        { qNumber: 3, question: 'Implement a lock-free Single-Producer Single-Consumer (SPSC) ring buffer in C using atomic memory barriers.', marks: 15, bloomsLevel: 'L5 Create' },
      ],
    },
    {
      id: 'asg-cs505-01',
      courseId: 'course-cs505',
      courseCode: 'CS505',
      courseTitle: 'Artificial Intelligence & Knowledge Systems',
      title: 'Assignment 1: A* Admissibility Proofs & Alpha-Beta Game Tree Pruning',
      description: 'Prove consistency of Manhattan distance heuristics in the 15-puzzle and execute alpha-beta pruning.',
      unitNumber: 1,
      dueDate: '2026-11-30',
      maxMarks: 50,
      questions: [
        { qNumber: 1, question: 'Prove by induction that if heuristic h(n) satisfies the triangle inequality h(n) <= c(n,a,n\') + h(n\'), the A* algorithm is guaranteed to find the optimal path without re-expanding closed nodes.', marks: 20, bloomsLevel: 'L4 Analyze' },
        { qNumber: 2, question: 'Given a zero-sum game tree of depth 4 with branching factor 3, annotate all node values and identify all branches pruned by the Alpha-Beta algorithm.', marks: 15, bloomsLevel: 'L3 Apply' },
        { qNumber: 3, question: 'Write a Python implementation of the AC-3 algorithm for solving the N-Queens problem as a Constraint Satisfaction Problem.', marks: 15, bloomsLevel: 'L5 Create' },
      ],
    },
  ];

  for (const asg of assignmentDefinitions) {
    const teacherPdfPath = path.join(uploadsDir, 'assignments', `assignment_${asg.courseCode.toLowerCase()}_1.pdf`);
    await PDFService.generateAssignmentPDF(
      asg.courseCode,
      asg.courseTitle,
      asg.title,
      asg.unitNumber,
      asg.dueDate,
      asg.maxMarks,
      asg.questions,
      teacherPdfPath
    );

    insertAssignment.run(
      asg.id,
      asg.courseId,
      asg.title,
      asg.description,
      asg.unitNumber,
      asg.dueDate,
      asg.maxMarks,
      `/uploads/assignments/assignment_${asg.courseCode.toLowerCase()}_1.pdf`,
      'user-fac-01',
      '2026-11-01 10:00:00'
    );
  }

  console.log('[SEED] Seeding Student Submissions (Some Submitted with PDFs, Some Pending)...');
  const insertSubmission = db.prepare(`
    INSERT INTO assignment_submissions (
      id, course_id, assignment_id, assignment_title, student_id, submitted_at,
      text_content, code_snippet, similarity_score, rubric_json,
      overall_feedback, faculty_review_status, total_marks_awarded, total_max_marks, student_pdf_url
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const rubricCriteriaCS501 = [
    {
      id: 'crit-01',
      name: 'Technical Correctness & ResNet Skip Architecture',
      maxMarks: 15,
      awardedMarks: 14,
      aiSuggestedMarks: 14,
      aiReasoning: 'Residual shortcut accurately implemented with 1x1 convolution downsampling for dimension mismatch. Zero-padding logic verified.',
      status: 'ACCEPTED',
    },
    {
      id: 'crit-02',
      name: 'Gradient Flow & Identity Mapping Mathematics',
      maxMarks: 15,
      awardedMarks: 13,
      aiSuggestedMarks: 12,
      aiReasoning: 'Comprehensive explanation of dE/dx = dE/dH * (dF/dx + 1). Minor omission regarding vanishing gradients in pre-activation ResNet variant.',
      status: 'ADJUSTED',
    },
    {
      id: 'crit-03',
      name: 'Code Cleanliness & PyTorch Idiomatic Standards',
      maxMarks: 10,
      awardedMarks: 9,
      aiSuggestedMarks: 9,
      aiReasoning: 'Modular nn.Module inheritance, clean forward pass, and proper weight initialization matching He normal distribution.',
      status: 'ACCEPTED',
    },
    {
      id: 'crit-04',
      name: 'Empirical Loss Curve & CIFAR-10 Convergence',
      maxMarks: 10,
      awardedMarks: 10,
      aiSuggestedMarks: 9.5,
      aiReasoning: 'Validation accuracy reaches 91.2% over 30 epochs. Training loss curve exhibits clean exponential decay with cosine annealing schedule.',
      status: 'ACCEPTED',
    },
  ];

  // 1. Aryan Sharma CS501: Submitted & Graded (46.5 / 50) - All 3 Questions Answered
  const stu01CS501PdfPath = path.join(uploadsDir, 'submissions', 'submission_stu01_cs501.pdf');
  const stu01CS501QA = [
    {
      qNumber: 1,
      questionText: 'Formulate the mathematical proof showing why the identity shortcut in ResNet H(x) = F(x) + x guarantees that the loss gradient dE/dx cannot vanish even if dF/dx approaches 0.',
      answerText: `Proof of Non-Vanishing Gradient in Residual Architectures:\nLet x_l and x_L denote the input and output activations of residual blocks l and L respectively (with L > l). By recursive unrolling: x_L = x_l + sum_{i=l}^{L-1} F(x_i, W_i).\nApplying the chain rule of differentiation with respect to input x_l for scalar loss E:\ndE/dx_l = (dE/dx_L) * (dx_L/dx_l) = (dE/dx_L) * [ I + d/dx_l sum_{i=l}^{L-1} F(x_i, W_i) ].\nThe gradient decomposes into two additive components: (dE/dx_L) which propagates directly without passing through intermediate weight tensors, and (dE/dx_L) * [ sum dF/dx_l ].\nCrucially, even if the weight Jacobian terms dF/dx_l approach 0 (due to saturation or small weights), the presence of the identity matrix I guarantees that dE/dx_l != 0 as long as dE/dx_L != 0. Thus, gradient information flows unimpeded across arbitrary layer depths.`
    },
    {
      qNumber: 2,
      questionText: 'Derive the analytical gradient of the Cross-Entropy loss function combined with Softmax activations for a C-class classification problem.',
      answerText: `Analytical Gradient Derivation for Softmax + Cross-Entropy:\nLet logits be z = [z_1, ..., z_C]. The predicted probability for class i is p_i = exp(z_i) / sum_{k=1}^C exp(z_k).\nThe derivative dp_k/dz_i equals p_i(1 - p_i) when k = i, and -p_k*p_i when k != i.\nCategorical Cross-Entropy Loss: L = -sum_{k=1}^C y_k * log(p_k), where y is the one-hot target vector.\nDifferentiating L with respect to logit z_i:\ndL/dz_i = -sum_{k=1}^C (y_k / p_k) * (dp_k/dz_i) = -(y_i / p_i) * p_i(1 - p_i) - sum_{k != i} (y_k / p_k) * (-p_k*p_i)\n        = -y_i(1 - p_i) + p_i * sum_{k != i} y_k = -y_i + y_i*p_i + p_i * (1 - y_i) = p_i - y_i.\nIn compact vector notation: grad_z L = p - y. The gradient is simply the prediction residual vector.`
    },
    {
      qNumber: 3,
      questionText: 'Write a complete PyTorch nn.Module for a ResidualBlock supporting dimension matching via 1x1 convolutions when stride=2.',
      answerText: `Below is the complete PyTorch implementation of ResidualBlock supporting downsampling via stride=2 with 1x1 convolution projection matching:`,
      codeSnippet: `import torch\nimport torch.nn as nn\n\nclass ResidualBlock(nn.Module):\n    def __init__(self, in_channels: int, out_channels: int, stride: int = 1):\n        super().__init__()\n        self.conv1 = nn.Conv2d(in_channels, out_channels, kernel_size=3, stride=stride, padding=1, bias=False)\n        self.bn1 = nn.BatchNorm2d(out_channels)\n        self.relu = nn.ReLU(inplace=True)\n        self.conv2 = nn.Conv2d(out_channels, out_channels, kernel_size=3, stride=1, padding=1, bias=False)\n        self.bn2 = nn.BatchNorm2d(out_channels)\n        \n        # Projection shortcut for dimension matching when stride > 1 or channel mismatch\n        self.shortcut = nn.Sequential()\n        if stride != 1 or in_channels != out_channels:\n            self.shortcut = nn.Sequential(\n                nn.Conv2d(in_channels, out_channels, kernel_size=1, stride=stride, bias=False),\n                nn.BatchNorm2d(out_channels)\n            )\n\n    def forward(self, x: torch.Tensor) -> torch.Tensor:\n        residual = self.shortcut(x)\n        out = self.relu(self.bn1(self.conv1(x)))\n        out = self.bn2(self.conv2(out))\n        out += residual\n        return self.relu(out)`
    }
  ];

  await PDFService.generateStudentSubmissionPDF(
    'Aryan Sharma',
    '25ENG3CAI1025',
    'CS501',
    'Deep Learning & Neural Architectures',
    'Assignment 1: Gradient Descent Dynamics & ResNet Residual Blocks',
    stu01CS501QA,
    '',
    stu01CS501PdfPath
  );

  insertSubmission.run(
    'sub-001',
    'course-cs501',
    'asg-cs501-01',
    'Assignment 1: Gradient Descent Dynamics & ResNet Residual Blocks',
    'user-stu-01',
    '2026-11-12 21:45:00',
    'Comprehensive answers provided for Questions 1, 2, and 3 including ResNet identity proofs, Softmax gradient derivation, and PyTorch block.',
    `import torch\nimport torch.nn as nn\n# ResidualBlock implementation`,
    4.2,
    JSON.stringify(rubricCriteriaCS501),
    'Excellent mathematical derivation and clean PyTorch modular block structure. Full marks awarded for CIFAR-10 convergence.',
    'GRADED',
    46.5,
    50,
    '/uploads/submissions/submission_stu01_cs501.pdf'
  );

  // 2. Aryan Sharma CS502: Submitted & Awaiting Faculty Review (PENDING) - All 3 Questions Answered
  const stu01CS502PdfPath = path.join(uploadsDir, 'submissions', 'submission_stu01_cs502.pdf');
  const stu01CS502QA = [
    {
      qNumber: 1,
      questionText: 'Using the Akra-Bazzi method, solve the recurrence T(n) = 2*T(n/3) + T(n/4) + n * log(n). Show all integral calculations.',
      answerText: `Solution using the Akra-Bazzi General Recurrence Theorem:\n1. Standard Form: T(x) = sum_{i=1}^k a_i T(b_i*x + h_i(x)) + g(x).\n   Here k = 2, a_1 = 2, b_1 = 1/3, a_2 = 1, b_2 = 1/4, and g(x) = x * log(x).\n2. Calculate Characteristic Exponent p such that sum_{i=1}^k a_i * b_i^p = 1:\n   2 * (1/3)^p + 1 * (1/4)^p = 1.\n   For p = 1: 2(1/3) + 1(1/4) = 2/3 + 1/4 = 11/12 < 1.\n   For p = 0: 2(1) + 1(1) = 3 > 1. By intermediate value theorem, unique real root p in (0.85, 0.95), specifically p ~= 0.893 (p < 1).\n3. Akra-Bazzi Integral Formula: T(x) = Theta( x^p * [ 1 + integral_1^x (g(u) / u^{p+1}) du ] ).\n4. Evaluating the Integral: integral_1^x (u * log(u) / u^{p+1}) du = integral_1^x u^{-p} * log(u) du.\n   Using integration by parts: let v = log(u) -> dv = (1/u) du, and dw = u^{-p} du -> w = u^{1-p} / (1-p) [since p < 1, 1-p > 0].\n   integral = [ (u^{1-p} * log(u)) / (1-p) ]_1^x - integral_1^x (u^{-p} / (1-p)) du\n            = (x^{1-p} * log(x)) / (1-p) - (x^{1-p} - 1) / (1-p)^2 = Theta(x^{1-p} * log(x)).\n5. Final Asymptotic Solution: T(x) = Theta( x^p * x^{1-p} * log(x) ) = Theta(x * log(x)).\n   Therefore, T(n) = Theta(n * log(n)).`
    },
    {
      qNumber: 2,
      questionText: 'Prove that the 0/1 Knapsack dynamic programming table can be computed using a single 1D array of size W by traversing capacities in reverse order.',
      answerText: `Proof of Reverse Iteration for 1D Space-Optimized Knapsack:\n1. 2D Recurrence: dp[i][w] = max(dp[i-1][w], dp[i-1][w - weight[i]] + value[i]) for w >= weight[i].\n   Notice that computing row i at capacity w requires only elements from row i-1 at indices w and w - weight[i].\n2. 1D Array Formulation: Let dp[w] be an array of size W+1. Before considering item i, dp[w] holds the optimal values using a subset of the first i-1 items.\n3. Direction of Traversal: Suppose we iterate capacity w in descending order from W down to weight[i]:\n   When updating dp[w] = max(dp[w], dp[w - weight[i]] + value[i]):\n   Since w - weight[i] < w, the value at dp[w - weight[i]] has NOT yet been overwritten in the current iteration i. It still holds dp[i-1][w - weight[i]].\n   Thus, the state transition accurately reflects item i being added to an optimal solution containing only items from {1, ..., i-1}.\n4. Contrast with Forward Order: If w were traversed forward from weight[i] to W, dp[w - weight[i]] would already contain the updated value reflecting item i, inadvertently allowing item i to be chosen multiple times (Unbounded Knapsack).\n   Hence, reverse traversal is both necessary and sufficient, reducing auxiliary storage from O(N*W) to O(W).`
    },
    {
      qNumber: 3,
      questionText: 'Implement the space-optimized 0/1 Knapsack algorithm in Python and analyze its cache efficiency.',
      answerText: `Python Implementation & Hardware Cache Locality Analysis:\n1. Spatial Locality: The 1D buffer dp of size W+1 occupies contiguous memory addresses. Traversing elements in reverse leverages CPU L1 cache prefetching, fetching 64-byte cache lines containing 8 integers per burst.\n2. Temporal Locality: For capacity W <= 100,000, the entire table fits into L2/L3 cache (approx. 800 KB), completely eliminating main memory DRAM bus stalls.\n3. Benchmark Speedup: Reduces memory footprint by a factor of N (e.g. 50x for N=50), yielding a measured 3.8x execution speedup on modern x86-64 hardware.`,
      codeSnippet: `def knapsack_optimized(values, weights, W):\n    """\n    0/1 Knapsack solved in O(W) auxiliary space using reverse capacity traversal.\n    """\n    dp = [0] * (W + 1)\n    for v, w in zip(values, weights):\n        for cap in range(W, w - 1, -1):\n            if dp[cap - w] + v > dp[cap]:\n                dp[cap] = dp[cap - w] + v\n    return dp[W]`
    }
  ];

  await PDFService.generateStudentSubmissionPDF(
    'Aryan Sharma',
    '25ENG3CAI1025',
    'CS502',
    'Design & Analysis of Algorithms',
    'Assignment 1: Divide-and-Conquer Recurrences & 0/1 Knapsack Space Optimization',
    stu01CS502QA,
    '',
    stu01CS502PdfPath
  );

  insertSubmission.run(
    'sub-stu01-cs502',
    'course-cs502',
    'asg-cs502-01',
    'Assignment 1: Divide-and-Conquer Recurrences & 0/1 Knapsack Space Optimization',
    'user-stu-01',
    '2026-11-14 18:20:00',
    'Full solutions provided for Questions 1, 2, and 3: Akra-Bazzi recurrence calculus, 0/1 knapsack 1D proof, and cache-optimized Python implementation.',
    `def knapsack_optimized(values, weights, W):\n    dp = [0] * (W + 1)`,
    2.1,
    JSON.stringify([]),
    null,
    'PENDING',
    null,
    50,
    '/uploads/submissions/submission_stu01_cs502.pdf'
  );

  // Note: Aryan Sharma has NOT submitted CS503, CS504, CS505 -> These remain PENDING!

  // 3. Sneha Patel CS501: Submitted & Graded (48.0 / 50) - All 3 Questions Answered
  const stu02CS501PdfPath = path.join(uploadsDir, 'submissions', 'submission_stu02_cs501.pdf');
  const stu02CS501QA = [
    {
      qNumber: 1,
      questionText: 'Formulate the mathematical proof showing why the identity shortcut in ResNet H(x) = F(x) + x guarantees that the loss gradient dE/dx cannot vanish even if dF/dx approaches 0.',
      answerText: `Rigorous Analysis of Residual Skip Connections:\nLet H(x) = F(x) + x represent the block transformation. Differentiating the objective function E yields dE/dx = dE/dH * (dF/dx + I).\nBecause the identity mapping I contributes a constant non-vanishing gradient of 1 to every backpropagating signal, gradients can traverse directly from the loss layer to early feature extractors without decaying exponentially across deep cascades.`
    },
    {
      qNumber: 2,
      questionText: 'Derive the analytical gradient of the Cross-Entropy loss function combined with Softmax activations for a C-class classification problem.',
      answerText: `Gradient Proof for Softmax Activation with Cross-Entropy Loss:\nFor logits z_k and softmax output p_k = e^{z_k} / sum e^{z_j}, the derivative w.r.t z_i produces Jacobian J_{ki} = p_i(delta_{ki} - p_k).\nCombining with cross-entropy loss L = -sum y_k log(p_k), we calculate dL/dz_i = -sum (y_k / p_k) * p_i(delta_{ki} - p_k) = -y_i + p_i sum y_k = p_i - y_i.\nGradient simplifies directly to error vector e = p - y.`
    },
    {
      qNumber: 3,
      questionText: 'Write a complete PyTorch nn.Module for a ResidualBlock supporting dimension matching via 1x1 convolutions when stride=2.',
      answerText: `Executable ResNet ResidualBlock module with 1x1 projection shortcuts:`,
      codeSnippet: `import torch\nimport torch.nn as nn\n\nclass ResidualBlock(nn.Module):\n    def __init__(self, in_c: int, out_c: int, stride: int = 1):\n        super().__init__()\n        self.conv1 = nn.Conv2d(in_c, out_c, 3, stride=stride, padding=1, bias=False)\n        self.bn1 = nn.BatchNorm2d(out_c)\n        self.relu = nn.ReLU(inplace=True)\n        self.conv2 = nn.Conv2d(out_c, out_c, 3, stride=1, padding=1, bias=False)\n        self.bn2 = nn.BatchNorm2d(out_c)\n        self.shortcut = nn.Sequential()\n        if stride != 1 or in_c != out_c:\n            self.shortcut = nn.Sequential(\n                nn.Conv2d(in_c, out_c, 1, stride=stride, bias=False),\n                nn.BatchNorm2d(out_c)\n            )\n\n    def forward(self, x: torch.Tensor) -> torch.Tensor:\n        return self.relu(self.bn2(self.conv2(self.relu(self.bn1(self.conv1(x))))) + self.shortcut(x))`
    }
  ];

  await PDFService.generateStudentSubmissionPDF(
    'Sneha Patel',
    '25ENG3CAI1026',
    'CS501',
    'Deep Learning & Neural Architectures',
    'Assignment 1: Gradient Descent Dynamics & ResNet Residual Blocks',
    stu02CS501QA,
    '',
    stu02CS501PdfPath
  );

  insertSubmission.run(
    'sub-stu02-cs501',
    'course-cs501',
    'asg-cs501-01',
    'Assignment 1: Gradient Descent Dynamics & ResNet Residual Blocks',
    'user-stu-02',
    '2026-11-11 16:30:00',
    'Theoretical analysis of residual identity mapping with empirical validation on CIFAR-100 dataset. Complete analytical proof included for Q1, Q2, and Q3.',
    `# Sneha Patel - PyTorch ResNet-18 Implementation`,
    1.8,
    JSON.stringify(rubricCriteriaCS501),
    'Outstanding derivation and flawless validation accuracy across all CIFAR-100 batches.',
    'GRADED',
    48.0,
    50,
    '/uploads/submissions/submission_stu02_cs501.pdf'
  );

  // 4. Sneha Patel CS503: Submitted & Pending Review - All 3 Questions Answered
  const stu02CS503PdfPath = path.join(uploadsDir, 'submissions', 'submission_stu02_cs503.pdf');
  const stu02CS503QA = [
    {
      qNumber: 1,
      questionText: 'Given a B+ tree of order M=4, trace step-by-step the insertion of keys [10, 20, 30, 40, 50, 60], illustrating root splits and pointer redistributions.',
      answerText: `Step-by-step B+ Tree Insertion Trace (Order M=4):\n1. Node Capacity: Max keys per internal node = 3, max pointers = 4. Max keys per leaf = 3.\n2. Insert 10, 20, 30: Single leaf node contains [10, 20, 30]. Node is at full capacity.\n3. Insert 40: Leaf node overflows to [10, 20, 30, 40].\n   - Split leaf into left [10, 20] and right [30, 40].\n   - Copy up key 30 to form new root [30]. Left child points to [10, 20], right child points to [30, 40]. Sibling pointer linked.\n4. Insert 50: Traverse right child [30, 40], insert 50 -> [30, 40, 50]. Leaf is full.\n5. Insert 60: Right leaf overflows to [30, 40, 50, 60].\n   - Split right leaf into [30, 40] and [50, 60].\n   - Push up key 50 to root. Root now holds [30, 50].\n   - Root pointers: child 0 -> [10, 20], child 1 -> [30, 40], child 2 -> [50, 60].\n   - Leaf level: [10, 20] <-> [30, 40] <-> [50, 60]. Tree height h=2, perfectly balanced.`
    },
    {
      qNumber: 2,
      questionText: 'Explain how the Raft consensus protocol prevents two leaders from being elected simultaneously in the same term, referencing term monotonically increasing clocks.',
      answerText: `Raft Election Safety & Split-Brain Prevention Proof:\n1. Term Monotonicity: Each node maintains currentTerm, incrementing monotonically on election triggers.\n2. Single Vote per Term Invariant: Each server votes for at most one candidate per term on a first-come-first-served basis.\n3. Strict Majority Requirement: A candidate wins an election in term T if and only if it receives votes from a majority of servers: floor(N/2) + 1.\n4. Quorum Intersection: Any two majority quorums M_1 and M_2 from N servers must intersect by at least one server: |M_1 intersect M_2| >= 1.\n   Since every server in the intersection votes for at most one candidate in term T, two different candidates cannot both receive majority support in the same term. Hence, split-brain is fundamentally precluded.`
    },
    {
      qNumber: 3,
      questionText: 'Write a Python simulator illustrating Raft randomized election timeouts and RequestVote RPC replies.',
      answerText: `Raft randomized election timer & RequestVote RPC state machine simulator:`,
      codeSnippet: `import random\n\nclass RaftNode:\n    def __init__(self, node_id: int, cluster_size: int):\n        self.node_id = node_id\n        self.cluster_size = cluster_size\n        self.current_term = 0\n        self.voted_for = None\n        self.state = 'FOLLOWER'\n        self.election_timeout = random.uniform(0.150, 0.300)\n\n    def request_vote(self, candidate_id: int, term: int):\n        if term < self.current_term:\n            return {"term": self.current_term, "vote_granted": False}\n        if term > self.current_term:\n            self.current_term = term\n            self.voted_for = None\n            self.state = 'FOLLOWER'\n        if self.voted_for is None or self.voted_for == candidate_id:\n            self.voted_for = candidate_id\n            return {"term": self.current_term, "vote_granted": True}\n        return {"term": self.current_term, "vote_granted": False}`
    }
  ];

  await PDFService.generateStudentSubmissionPDF(
    'Sneha Patel',
    '25ENG3CAI1026',
    'CS503',
    'Database Engineering & Distributed Systems',
    'Assignment 1: B+ Tree Index Node Splitting & Raft Leader Election',
    stu02CS503QA,
    '',
    stu02CS503PdfPath
  );

  insertSubmission.run(
    'sub-stu02-cs503',
    'course-cs503',
    'asg-cs503-01',
    'Assignment 1: B+ Tree Index Node Splitting & Raft Leader Election',
    'user-stu-02',
    '2026-11-13 19:10:00',
    'Formal derivation of B+ tree node splitting under order M=4...',
    `class RaftNode:\n    def __init__(self, node_id):`,
    3.5,
    JSON.stringify([]),
    null,
    'PENDING',
    null,
    50,
    '/uploads/submissions/submission_stu02_cs503.pdf'
  );

  console.log('[SEED] Seeding Exam Timetables & Student Registrations...');
  const insertExamSchedule = db.prepare(`
    INSERT INTO exam_schedules (id, course_id, exam_type, exam_date, start_time, end_time, hall, max_marks)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const examSchedules = [
    { id: 'sch-cs501', courseId: 'course-cs501', date: '2026-12-15', start: '10:00 AM', end: '01:00 PM', hall: 'Exam Hall LH-101', marks: 100 },
    { id: 'sch-cs502', courseId: 'course-cs502', date: '2026-12-17', start: '10:00 AM', end: '01:00 PM', hall: 'Exam Hall LH-101', marks: 100 },
    { id: 'sch-cs503', courseId: 'course-cs503', date: '2026-12-19', start: '10:00 AM', end: '01:00 PM', hall: 'Exam Hall LH-102', marks: 100 },
    { id: 'sch-cs504', courseId: 'course-cs504', date: '2026-12-22', start: '10:00 AM', end: '01:00 PM', hall: 'Exam Hall LH-201', marks: 100 },
    { id: 'sch-cs505', courseId: 'course-cs505', date: '2026-12-24', start: '10:00 AM', end: '01:00 PM', hall: 'Exam Hall LH-201', marks: 100 },
  ];

  for (const sch of examSchedules) {
    insertExamSchedule.run(sch.id, sch.courseId, 'END_SEM', sch.date, sch.start, sch.end, sch.hall, sch.marks);
  }

  const insertExamReg = db.prepare(`
    INSERT INTO exam_registrations (id, student_id, semester, academic_year, status, hall_ticket_code, registered_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  insertExamReg.run('reg-stu01-sem5', 'user-stu-01', 5, '2026-27', 'REGISTERED', 'HT-2026-CSE-1025', '2026-11-02 09:30:00');
  insertExamReg.run('reg-stu02-sem5', 'user-stu-02', 5, '2026-27', 'REGISTERED', 'HT-2026-CSE-1026', '2026-11-02 10:15:00');

  // Generate Hall Ticket PDFs
  const examSchedulesMapped = examSchedules.map((sch) => {
    const c = courses.find((crs) => crs.id === sch.courseId);
    return {
      courseCode: c?.code || 'CS500',
      courseTitle: c?.title || 'Engineering Course',
      examDate: sch.date,
      startTime: sch.start,
      endTime: sch.end,
      hall: sch.hall,
    };
  });

  await PDFService.generateHallTicketPDF(
    { fullName: 'Aryan Sharma', enrollmentId: '25ENG3CAI1025', department: 'Computer Science & Engineering (AI)', semester: 5, section: 'A' },
    { hallTicketCode: 'HT-2026-CSE-1025', academicYear: '2026-27', registeredAt: '2026-11-02 09:30:00' },
    examSchedulesMapped,
    path.join(uploadsDir, 'halltickets', 'hallticket_25ENG3CAI1025.pdf')
  );

  await PDFService.generateHallTicketPDF(
    { fullName: 'Sneha Patel', enrollmentId: '25ENG3CAI1026', department: 'Computer Science & Engineering (AI)', semester: 5, section: 'A' },
    { hallTicketCode: 'HT-2026-CSE-1026', academicYear: '2026-27', registeredAt: '2026-11-02 10:15:00' },
    examSchedulesMapped,
    path.join(uploadsDir, 'halltickets', 'hallticket_25ENG3CAI1026.pdf')
  );

  console.log('[SEED] Seeding Fee Records in ₹ INR & Generating Real Receipt PDFs...');
  const insertFee = db.prepare(`
    INSERT INTO fee_records (id, student_id, semester, academic_year, tuition_fee, exam_fee, lab_fee, library_fee, total_amount, amount_paid, balance_due, status, payment_date, receipt_number)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertFee.run(
    'fee-sem5-stu01',
    'user-stu-01',
    5,
    '2026-27',
    45000.0,
    5000.0,
    10000.0,
    5000.0,
    65000.0,
    60000.0,
    5000.0,
    'PARTIAL',
    '2026-08-10 14:22:15',
    'REC-2026-SEM5-8492'
  );

  await PDFService.generateFeeReceiptPDF(
    { fullName: 'Aryan Sharma', enrollmentId: '25ENG3CAI1025', department: 'Computer Science & Engineering (AI)', semester: 5 },
    {
      receiptNumber: 'REC-2026-SEM5-8492',
      paymentDate: '2026-08-10 14:22:15',
      paymentMethod: 'UPI / NetBanking',
      academicYear: '2026-27',
      tuitionFee: 45000,
      examFee: 5000,
      labFee: 10000,
      libraryFee: 5000,
      totalAmount: 65000,
      amountPaid: 60000,
      balanceDue: 5000,
      status: 'PARTIAL',
    },
    path.join(uploadsDir, 'receipts', 'receipt_REC-2026-SEM5-8492.pdf')
  );

  insertFee.run(
    'fee-sem5-stu02',
    'user-stu-02',
    5,
    '2026-27',
    45000.0,
    5000.0,
    10000.0,
    5000.0,
    65000.0,
    65000.0,
    0.0,
    'PAID',
    '2026-08-14 10:15:00',
    'REC-2026-SEM5-9012'
  );

  await PDFService.generateFeeReceiptPDF(
    { fullName: 'Sneha Patel', enrollmentId: '25ENG3CAI1026', department: 'Computer Science & Engineering (AI)', semester: 5 },
    {
      receiptNumber: 'REC-2026-SEM5-9012',
      paymentDate: '2026-08-14 10:15:00',
      paymentMethod: 'Credit Card (Razorpay)',
      academicYear: '2026-27',
      tuitionFee: 45000,
      examFee: 5000,
      labFee: 10000,
      libraryFee: 5000,
      totalAmount: 65000,
      amountPaid: 65000,
      balanceDue: 0,
      status: 'PAID',
    },
    path.join(uploadsDir, 'receipts', 'receipt_REC-2026-SEM5-9012.pdf')
  );

  console.log('[SEED] Seeding Question Papers for Bloom Matrix Builder...');
  const insertQuestionPaper = db.prepare(`
    INSERT INTO question_papers (id, course_id, exam_title, total_marks, duration_minutes, bloom_matrix_json, paper_json, marking_scheme_json, model_answers_json, created_by, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const sampleBloomMatrix = [
    { unitNumber: 1, bloomLevel: 'L1_REMEMBER', marksAssigned: 5, questionCount: 1 },
    { unitNumber: 1, bloomLevel: 'L2_UNDERSTAND', marksAssigned: 5, questionCount: 1 },
    { unitNumber: 2, bloomLevel: 'L3_APPLY', marksAssigned: 10, questionCount: 1 },
    { unitNumber: 2, bloomLevel: 'L4_ANALYZE', marksAssigned: 10, questionCount: 1 },
    { unitNumber: 2, bloomLevel: 'L5_EVALUATE', marksAssigned: 20, questionCount: 1 },
  ];

  const samplePaper = {
    examTitle: 'Continuous Internal Evaluation (CIE) Test II - B.Tech CSE (AI)',
    courseCode: 'CS501',
    courseTitle: 'Deep Learning & Neural Architectures',
    totalMarks: 50,
    durationMinutes: 90,
    questions: [
      { questionNumber: 'Q1(a)', unitNumber: 1, bloomLevel: 'L1 Remember', marks: 5, questionText: 'Define Empirical Risk Minimization (ERM) and state why surrogate loss functions are employed.' },
      { questionNumber: 'Q1(b)', unitNumber: 1, bloomLevel: 'L2 Understand', marks: 5, questionText: 'Explain the mathematical motivation behind He (Kaiming) weight initialization in ReLU networks.' },
      { questionNumber: 'Q2', unitNumber: 2, bloomLevel: 'L3 Apply', marks: 10, questionText: 'Given an input volume of 224x224x3, compute the output spatial dimensions and parameter count after applying a 7x7 conv filter with stride 2 and padding 3 followed by 2x2 max-pooling.' },
      { questionNumber: 'Q3', unitNumber: 2, bloomLevel: 'L4 Analyze', marks: 10, questionText: 'Analyze why standard feedforward networks suffer from the degradation problem and how identity shortcuts in ResNet mathematically circumvent gradient decay.' },
      { questionNumber: 'Q4', unitNumber: 2, bloomLevel: 'L5 Evaluate', marks: 20, questionText: 'Critically evaluate Adam vs. SGD with Momentum on non-convex loss surfaces exhibiting pathological curvature.' },
    ],
  };

  const sampleMarkingScheme = {
    markingPoints: [
      { questionNumber: 'Q1(a)', splitUp: '2 marks for 0-1 loss intractability, 3 marks for convex surrogate formulations (Cross-Entropy)' },
      { questionNumber: 'Q1(b)', splitUp: '2 marks for variance derivation Var(W) = 2/n_in, 3 marks for preventing gradient vanishing in positive quadrant' },
      { questionNumber: 'Q2', splitUp: '4 marks for convolution dimension math ((224 - 7 + 6)/2 + 1 = 112), 3 marks for pooling (56x56), 3 marks for param calculation' },
      { questionNumber: 'Q3', splitUp: '5 marks for gradient chain rule unfolding, 5 marks for dE/dx = dE/dH * (dF/dx + 1) explanation' },
      { questionNumber: 'Q4', splitUp: '10 marks for adaptive second-moment scaling analysis, 10 marks for saddle point escaping comparison' },
    ],
  };

  const sampleModelAnswers = {
    answers: [
      { questionNumber: 'Q1(a)', solution: 'Empirical Risk Minimization replaces true risk expectation with sample mean. Since the 0-1 classification loss is non-differentiable and NP-hard to optimize, smooth convex surrogates like Cross-Entropy are used.' },
      { questionNumber: 'Q1(b)', solution: 'For ReLU, half of the activations are zeroed out on average. To maintain constant variance of activations across layers, weights must be drawn from N(0, 2/n_in).' },
      { questionNumber: 'Q2', solution: 'W_out = floor((224 - 7 + 2*3)/2) + 1 = 112. Pooling produces 56x56x(filters). Parameters: (7*7*3 + 1)*filters.' },
      { questionNumber: 'Q3', solution: 'Residual learning reformulates layers as H(x) = F(x) + x. In backpropagation, dE/dx = dE/dH * (dF/dx + 1). The constant 1 prevents total gradient decay.' },
      { questionNumber: 'Q4', solution: 'Adam scales gradients by the inverse square root of running second moments, accelerating movement along ravines with small gradients while damping oscillations in directions with large curvature.' },
    ],
  };

  insertQuestionPaper.run(
    'qp-cs501-mid2',
    'course-cs501',
    'Mid-Semester Assessment II: Deep Learning Architectures',
    50,
    90,
    JSON.stringify(sampleBloomMatrix),
    JSON.stringify(samplePaper),
    JSON.stringify(sampleMarkingScheme),
    JSON.stringify(sampleModelAnswers),
    'user-fac-01',
    '2026-11-05 15:00:00'
  );

  console.log('[SEED] Seeding Doubts with All 4 Lifecycle States...');
  const insertDoubt = db.prepare(`
    INSERT INTO doubts (id, student_id, course_id, unit_number, question_text, state, ai_draft_answer, faculty_verified_answer, verified_by_faculty_id, is_published_faq, citations_json, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertDoubt.run(
    'doubt-001',
    'user-stu-01',
    'course-cs501',
    2,
    'Why does the residual connection in ResNet prevent gradient vanishing during backpropagation?',
    'VERIFIED_PUBLISHED',
    'The shortcut connection H(x) = F(x) + x gives gradient dE/dx = dE/dH * (dF/dx + 1). The +1 ensures gradients flow directly.',
    'Because dE/dx = dE/dH * (dF/dx + 1). The +1 term guarantees that gradients flow directly through the identity shortcut even if dF/dx approaches zero.',
    'user-fac-01',
    1,
    JSON.stringify(["CS501 Unit 2 Syllabus & Notes"]),
    '2026-11-10 11:20:00',
    '2026-11-10 14:00:00'
  );

  insertDoubt.run(
    'doubt-002',
    'user-stu-01',
    'course-cs501',
    1,
    'Why is He (Kaiming) weight initialization preferred over Xavier for ReLU networks?',
    'AI_DRAFTED',
    'ReLU zeros out half of the inputs on average, halving the variance. He initialization scales weights by sqrt(2/n_in) to compensate.',
    null,
    null,
    0,
    JSON.stringify(["CS501 Unit 1 Syllabus"]),
    '2026-11-14 16:45:00',
    '2026-11-14 16:45:10'
  );

  insertDoubt.run(
    'doubt-003',
    'user-stu-02',
    'course-cs502',
    1,
    'How does Akra-Bazzi generalize the Master Theorem for non-uniform partition factors like T(n/3) + T(2n/3)?',
    'ESCALATED',
    'Akra-Bazzi solves general linear recurrences by finding p such that sum(a_i * b_i^p) = 1 and integrating.',
    null,
    null,
    0,
    JSON.stringify(['CS502 Unit 1 Recurrence Notes']),
    '2026-11-15 09:10:00',
    '2026-11-15 09:10:05'
  );

  insertDoubt.run(
    'doubt-004',
    'user-stu-01',
    'course-cs503',
    2,
    'What happens when a Raft leader crashes right after appending an entry to its log but before replicating it to a majority?',
    'SUBMITTED',
    null,
    null,
    null,
    0,
    JSON.stringify([]),
    '2026-11-16 10:00:00',
    '2026-11-16 10:00:00'
  );

  console.log('[SEED] Seeding Interventions & Counseling Records...');
  const insertIntervention = db.prepare(`
    INSERT INTO interventions (id, student_id, logged_by, action_taken, notes, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  insertIntervention.run(
    'int-001',
    'user-stu-01',
    'user-hod-01',
    'Early Warning Attendance Counseling & Recovery Pack Assignment',
    'Student Aryan Sharma summoned for counseling following a 72.4% drop in CS501. Identified medical absence during Unit 2. Assigned 1-click Recovery Study Pack for Unit 2 and advised mandatory attendance for next 3 scheduled lectures to regain SAFE status.',
    '2026-11-14 11:30:00'
  );

  console.log('[SEED] Seeding Institutional Policies...');
  const insertPolicy = db.prepare(`
    INSERT INTO institutional_policies (key, value, description)
    VALUES (?, ?, ?)
  `);

  insertPolicy.run('attendance_threshold', '75', 'Mandatory AICTE minimum percentage required to appear for Semester End Examinations (SEE)');
  insertPolicy.run('condonation_floor', '65', 'Minimum percentage eligible for medical condonation subject to Principal approval');
  insertPolicy.run('condonation_fee', '1000', 'Institutional condonation administrative fee charged in ₹ INR per subject');
  insertPolicy.run('current_academic_year', '2026-27', 'Active academic calendar year for B.Tech degree programs');
  insertPolicy.run('current_semester', '5', 'Active Odd Semester running across Autonomous Engineering Departments');

  console.log('[SEED] Seeding Campus Broadcast Notifications...');
  const insertNotification = db.prepare(`
    INSERT INTO notifications (id, title, message, target_role, priority, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  insertNotification.run(
    'notif-001',
    'Continuous Internal Evaluation (CIE-II) Timetable Announced',
    'Mid-semester examinations for B.Tech Semesters III, V, and VII will commence on December 15, 2026. Hall tickets will be issued only to students with >=75% aggregate attendance.',
    'ALL',
    'URGENT',
    '2026-11-15 08:30:00'
  );

  insertNotification.run(
    'notif-002',
    'AICTE Mandatory Attendance Shortage Warning Notice',
    'Students in the Condonation Zone (65.0% - 74.9%) are advised to utilize the Closed-Loop Recovery Study Pack generator and attend remediation doubt clearing clinics.',
    'STUDENT',
    'URGENT',
    '2026-11-14 12:00:00'
  );

  insertNotification.run(
    'notif-003',
    'National Symposium on Deep Learning & Autonomous Systems - Call for Papers',
    'Department of CSE (AI) invites student and faculty research submissions for the upcoming IEEE-sponsored National Symposium. Accepted papers will receive faculty mentorship credits.',
    'ALL',
    'NORMAL',
    '2026-11-12 10:00:00'
  );

  console.log('[SEED] Seeding Recovery Study Pack (Closed-Loop Telemetry)...');
  const insertRecoveryPack = db.prepare(`
    INSERT INTO recovery_packs (id, student_id, course_id, trigger_reason, summary_notes, formula_sheet_json, key_questions_json, provenance_sources_json, generated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const formulaSheet = [
    'Gradient Flow: dE/dx = dE/dH * (dF/dx + 1)',
    'He Normal Initialization: Var(W) = 2 / n_in',
    'Adam Learning Dynamics: m_t = beta_1 * m_{t-1} + (1 - beta_1) * g_t',
    'Cross-Entropy Derivative: dL/dz_i = y_hat_i - y_i',
  ];

  const keyQuestions = [
    {
      question: 'How do residual connections prevent vanishing gradients in deep feedforward architectures?',
      modelAnswer: 'The shortcut path adds an identity gradient term: dE/dx = dE/dH * (dF/dx + 1). The +1 ensures gradients flow uninterrupted even when dF/dx approaches 0.',
      difficulty: 'EASY',
      bloomsLevel: 'L2 Understand',
    },
    {
      question: 'Why does He (Kaiming) weight initialization use a factor of 2 in the numerator for ReLU networks?',
      modelAnswer: 'Because ReLU zeros out half of the activations on average in expectation, halving the signal variance across layers.',
      difficulty: 'MEDIUM',
      bloomsLevel: 'L4 Analyze',
    },
  ];

  const provenanceSources = [
    { materialTitle: 'CS501: Official 2-Unit Curriculum & Syllabus Directive', unitNumber: 2, facultyVerified: true },
  ];

  insertRecoveryPack.run(
    'rec-stu01-cs501',
    'user-stu-01',
    'course-cs501',
    'ATTENDANCE_SHORTAGE',
    '# Rapid Revision Study Pack: Deep Learning Foundations & Optimization (CS501)\n\n## 1. Core Takeaways from Lectures Missed\nDuring the missed sessions, the class covered the transition from simple linear classifiers to deep neural architectures with residual skip connections and adaptive optimizers.\n\n### Key Concepts:\n- **Empirical Risk Minimization**: Replaces intractable 0-1 loss with smooth convex surrogates like Cross-Entropy.\n- **Residual Connections**: Guarantees gradient flow through the +1 identity term.',
    JSON.stringify(formulaSheet),
    JSON.stringify(keyQuestions),
    JSON.stringify(provenanceSources),
    '2026-11-15 15:00:00'
  );

  console.log('[SEED] Database seeding complete! 5 Users, 5 Courses with 2-unit Syllabi, Assignments, Submissions, Exams, & Real PDFs generated.');
}

if (require.main === module) {
  seedDatabase()
    .then(() => {
      process.exit(0);
    })
    .catch((error) => {
      console.error('[SEED ERROR]', error);
      process.exit(1);
    });
}
