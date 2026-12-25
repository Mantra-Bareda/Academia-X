# UI / UX Specification: AcademiaX AI

## 1. Visual Foundation & Philosophy: "Estilo Deep Learning High-Tech"
AcademiaX AI follows the **Estilo Deep Learning High-Tech** design system (`design(4).md`). The visual language is rooted in machine learning research: deep computational dark surfaces, crisp 1px borders, restrained vibrant accents (`#76B900` green and `#00BFFF` electric cyan), and monospace technical precision.

### 1.1 Anti-Slop Precision Craft Directives
- **No Marketing Slop**: No 3D WebGL bloat, no `scale(1.03)` card bouncy zooms, no neon outer glows, and no blurry glassmorphism gradients.
- **Strict Iconography**: 100% **Lucide React** icons. Zero generic emoji icons anywhere in the user interface.
- **Asymmetric Role Layouts**: Every one of the 4 role dashboards features a purpose-built, distinct layout (no repetitive 3-column equal card grids).
- **Tabular Data Alignment**: All numeric metrics, attendance scores, enrollment IDs, marks, timestamps, and currency amounts use `font-mono` (`Roboto Mono`) with `tabular-nums`.

## 2. Color Palette & Mandatory Dual-Theme Tokens

AcademiaX AI enforces **100% structural parity** between Dark and Light themes. Layouts, padding, fonts, and DOM trees are identical; only CSS variables shift via `[data-theme="light"]` persisted in `localStorage`.

### 2.1 Color Tokens Table

| Token Role | Dark Theme (Default) | Light Theme (`[data-theme="light"]`) | Purpose / Usage |
| :--- | :--- | :--- | :--- |
| **Canvas Background** | `#0B0D10` | `#F4F5F7` (Never pure white) | Root window background |
| **Primary Surface** | `#121417` | `#E9EBEF` | Main cards, sidebar, table containers |
| **Secondary Surface** | `#1A1D23` | `#DEE1E6` | Nested cards, table headers, drawer headers |
| **Subtle Hover Surface** | `#242831` | `#D3D7DF` | Row hover, active navigation tabs |
| **Border Stroke** | `rgba(255, 255, 255, 0.08)` (`#262A33`) | `rgba(0, 0, 0, 0.12)` (`#CBD0D9`) | Crisp 1px container dividers |
| **Accent Primary** | `#76B900` (NVIDIA Lime) | `#4D8000` (Contrast AA Emerald) | Primary CTAs, recovery badges, safe indicators |
| **Accent Secondary** | `#00BFFF` (Deep Electric Cyan) | `#0077A3` (Contrast AA Ocean Cyan) | Secondary actions, AI provenance tags, links |
| **Text Primary** | `#F1F3F5` | `#181B20` | Main headings, critical metrics, high contrast |
| **Text Secondary** | `#9BA3AF` | `#525866` | Labels, subtitles, table column headers |
| **Text Muted** | `#606877` | `#828A99` | Timestamps, empty state descriptions |
| **Semantic Danger** | `#EF4444` | `#DC2626` | Attendance <65% (Detained), failed CIE, error toast |
| **Semantic Warning** | `#F59E0B` | `#D97706` | Attendance 65-74% (Condonation), pending fee |
| **Semantic Success** | `#10B981` | `#059669` | Attendance >=75% (Safe), marks submitted, verified |

## 3. Typography Scale & Font Pairings
- **Primary Body Font**: `Plus Jakarta Sans` or `Inter`, `sans-serif` (400, 500, 600).
- **Technical & Metric Font**: `Roboto Mono`, `monospace` (400, 500, 700) with `tabular-nums` for numbers, IDs, and code.

| Typography Token | Font Family | Size / Line Height | Weight | Usage |
| :--- | :--- | :--- | :--- | :--- |
| `display-lg` | Sans-Serif | `1.875rem` / `2.25rem` | 700 | Role Dashboard main banner |
| `h1` | Sans-Serif | `1.5rem` / `2.0rem` | 600 | Page titles, major section headers |
| `h2` | Sans-Serif | `1.25rem` / `1.75rem` | 600 | Card titles, modal headers |
| `metric-hero` | Roboto Mono | `2.25rem` / `2.5rem` | 700 | CGPA, Attendance Gauge big digits |
| `body-md` | Sans-Serif | `0.9375rem` / `1.4rem` | 400 | Regular reading text, AI notes |
| `body-sm` | Sans-Serif | `0.8125rem` / `1.2rem` | 400 | Secondary descriptions, subtexts |
| `code-mono` | Roboto Mono | `0.8125rem` / `1.3rem` | 400 | Code snippets, formulas, provenance pills |
| `badge-label` | Roboto Mono | `0.6875rem` / `0.9rem` | 600 | Status chips (SAFE, CONDONATION, DETAINED) |

## 4. Distinct Role Dashboard Layouts

### 4.1 Student Dashboard Layout (Remediation & Academic Progress Focus)
- **Top Bar**: Student name, Enrollment ID chip (`25ENG3CAI1025`), Semester V badge, ₹ fee balance indicator, Dual-Theme toggle.
- **Hero Alert Banner (Closed-Loop Telemetry)**: If any enrolled course is <75%, renders a persistent high-priority strip:
  *"Shortage Alert in CS501 (72.4%). 2 lectures needed for 75%. [Generate Recovery Study Pack] [View Lectures]"*.
- **Asymmetric Grid**:
  - **Left Column (40%)**:
    - **Academic Gauge Widget**: Large circular gauge showing aggregate attendance (e.g. 78.4%) with dynamic color ring (Green/Amber/Red).
    - **CGPA / SGPA Card**: Current CGPA `8.42`, SGPA `8.65`, earned credits `84/160`.
    - **Fee Schedule Mini-Card**: Total ₹47,500, Paid ₹47,500, Balance ₹0, [Receipt] button.
  - **Right Column (60%)**:
    - **Subject Attendance & Remediation Table**: Enrolled courses, conducted vs. attended, AICTE status badge, and 1-click [Recovery Pack] trigger.
    - **Active Doubts & FAQ Carousel**: Student's pending queries with live lifecycle pill (`AI_DRAFTED`, `ESCALATED`).
    - **Quick Launch AI Studio**: Quick buttons for Personal AI Tutor, Notes Generator, and Practice Quiz.

### 4.2 Faculty Dashboard Layout (Speed Grading & Course Orchestration)
- **Top Bar**: Faculty Name, Faculty ID (`FAC-CSE-042`), Assigned Courses count, Dual-Theme toggle.
- **Top Section**: Course Selector Dropdown (e.g., *CS501 - Deep Learning (Sec A)*).
- **Asymmetric Workflows**:
  - **Left Column (65%)**:
    - **Fast Attendance & CIE Register**: Interactive student roster table. 1-click "Mark All Present", quick toggles for absentees, inline unit-test marks entry.
    - **Resource & AI Indexing Hub**: Drag-and-drop study material uploader with instant **"Approve & Index for Course AI"** switch.
  - **Right Column (35%)**:
    - **Pending Action Queues**:
      - *Assignment Evaluator Queue*: Submissions needing human review.
      - *Escalated Doubts Queue*: Student questions awaiting faculty answer verification before FAQ publishing.
    - **AI Faculty Workbench Launcher**: Large action buttons for *Question Paper Matrix Builder* and *Lecture Notes Generator*.

### 4.3 HOD Dashboard Layout (Strategic Telemetry & Risk Radar)
- **Top Bar**: Department Name (*Computer Science & Engineering*), Total Students (340), Total Faculty (18), Dual-Theme toggle.
- **Department KPI Ribbon (5 Metrics)**:
  - Avg Attendance: `79.1%` (↑ 1.2% this week)
  - Avg CIE Score: `34.2 / 50`
  - Syllabus Coverage: `74%`
  - At-Risk Students: `14` (Urgent)
  - Pending Escalated Doubts: `6`
- **Two-Column Analytics Grid**:
  - **Left (55%)**: **Predictive At-Risk Student Radar**: Prioritized table sorted by composite risk score. Shows student name, section, attendance %, CIE %, velocity arrow, and [Open Trajectory Drawer] button.
  - **Right (45%)**: **Syllabus Progress & Faculty Load**: Interactive horizontal progress bars showing Unit 1-5 completion pacing per course against the academic calendar deadline.
- **Slide-Over Student Trajectory Drawer**: Opens on the right showing 14-day attendance slope, test history, and an intervention logging form with [Log Counseling Session].

### 4.4 Administrator Dashboard Layout (Operations & Institutional Controls)
- **Top Bar**: Institution Title (*College Administration*), Current Academic Year (2026-27), Dual-Theme toggle.
- **Tabs Navigation**: `[User Roster]` | `[CSV Bulk Import]` | `[Curriculum & Semesters]` | `[Institutional Policies]` | `[Broadcast Noticeboard]`.
- **User Roster Tab**: Searchable, filterable student and faculty table with role badges, status toggle, and edit modal.
- **CSV Import Tab**: Clean dropzone accepting CSV files with preview table and column mapping verification.
- **Policies Tab**: Form sliders and inputs for Attendance Threshold (default 75%), Condonation Floor (65%), Condonation Fee (`₹1,000`).
- **Broadcast Noticeboard**: Composer to dispatch campus announcements with priority level (`NORMAL` vs `URGENT`).

## 5. Key Interactive Components

### 5.1 Source Provenance Pill (`AIProvenancePill.tsx`)
- Displays beneath AI-generated responses in AI Tutor, Notes, and Doubts.
- Pill styling: Dark `#18222E`, border `#00BFFF44`, text `#00BFFF`, font-mono `0.75rem`.
- States:
  - *Faculty-Approved*: Green checkmark icon + `Prof. Verma's Notes - Unit 3 (Approved)`.
  - *Syllabus-Aligned*: Blue book icon + `AICTE CSE-501 Unit 2 Syllabus`.
  - *General AI*: Muted gray icon + `General AI Reference`.
- Clicking opens a preview modal with the exact snippet indexed from the document.

### 5.2 Human-in-the-Loop Rubric Workbench (`AssignmentEvaluator.tsx`)
- **Split-Screen Layout**:
  - **Left Pane (50%)**: Student submission text, uploaded PDF preview, or code block with syntax highlighting. Includes similarity score badge (e.g. `Similarity: 4% (Clean)`).
  - **Right Pane (50%)**: Rubric Criteria Card. For each criterion (e.g., *Technical Accuracy (10 marks)*):
    - AI Suggested Score: `9.0 / 10`
    - AI Explanation snippet explaining why 1 mark was deducted.
    - Three-button control group: `[Accept (9.0)]` | `[Adjust (+/-)]` | `[Override]`.
- Bottom sticky bar: Total Calculated Score, Overall Feedback textarea, and `[Finalize & Post Grade]` button.

### 5.3 Bloom's Taxonomy Matrix Builder (`BloomMatrixBuilder.tsx`)
- **Header**: Exam Title, Course Selection, Total Target Marks (`50 Marks`), Current Summed Marks counter.
- **Interactive Grid**:
  - Rows: Syllabus Units 1 to 5.
  - Columns: L1 Remember, L2 Understand, L3 Apply, L4 Analyze, L5 Evaluate, L6 Create.
  - Cells: Clickable counter inputting questions and marks assigned to that cell.
  - Real-time indicator: If Total ≠ Target, marks pill turns red (`42 / 50 marks - 8 marks needed`). Turns NVIDIA green when balanced (`50 / 50 marks balanced`).
- **Action**: `[Generate Balanced Exam Paper]` launches generation.
- **Output View (3 Synchronized Tabs)**:
  - Tab 1: **Question Paper** (printable header, section breakdown, instructions).
  - Tab 2: **Marking Scheme** (step-by-step mark distribution).
  - Tab 3: **Model Answers** (complete solutions and diagrams).

### 5.4 Smart Doubt Lifecycle Pipeline (`DoubtPipeline.tsx`)
- Four sequential status dots connected by a progress track:
  1. `Submitted` (White)
  2. `AI Drafted` (Electric Cyan)
  3. `Escalated` (Amber)
  4. `Verified & Published` (NVIDIA Lime)
- Action buttons adapt based on role:
  - Student: `[Ask Question]` → `[Escalate to Faculty if unsatisfied]`.
  - Faculty: `[Review AI Draft]` → `[Edit Answer]` → `[Approve & Publish to Class FAQ]`.

### 5.5 Global AI Command Bar (`Ctrl+K`)
- Triggered by keyboard shortcut `Ctrl+K` or `Cmd+K` anywhere in the app.
- Sleek modal input with search-as-you-type:
  - Jump to student by Enrollment ID or name.
  - Jump to course or unit syllabus.
  - Quick action: "Generate Notes for Backpropagation", "Check Attendance Shortages".
