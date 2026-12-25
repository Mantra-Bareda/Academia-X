# Page 14: Faculty Workbench & Lecture Attendance (`src/pages/faculty/FacultyOverview.tsx`)

## 1. What to Remove
- **Remove Redundant Widgets**: Deprecate vanity counter cards that do not link to daily teaching workflows.
- **Remove Slow Individual Checkbox Toggles**: Rapid roll call entry drawer with keyboard shortcuts.

## 2. Dominant Focal Point
- **Today's Teaching Schedule**:
  - Displays today's lectures, slot timings, room allocations (`LH-302`), and batch partitions (`Batch A1`).
  - Single Primary CTA: `Log Lecture Attendance`.

## 3. Rapid Attendance Marker Drawer
- **Header**: Course Code, Section, Date, Conducted Lecture Count.
- **Bulk Action**: `Mark All Present` (1 click).
- **Student Roster**: Compact row list with student avatar, roll number, name, current percentage, and instant Present/Absent toggle button.
- **Commit CTA**: `Save & Commit Attendance Record` (instantly updates SQLite database and recalculates student eligibility margins).

## 4. Pending Evaluation Task Queue
- List of submitted student assignments and laboratory journals awaiting grading with deadline countdowns.
