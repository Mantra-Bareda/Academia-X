# Page 05: Enrolled Courses & Coursework Assignments (`StudentCourses.tsx`, `StudentAssignments.tsx`)

## 1. What to Remove
- **Remove Decorative Pastel Icon Boxes**: No pastel rounded squares at the top of each course card.
- **Remove Vague Progress Meters**: Replace generic progress percentages with real counts (`3 of 5 Units Completed`).
- **Remove Unpaginated Long Lists**: Implement clean category tabs (`All`, `Pending Submission`, `Evaluated`).

## 2. Dominant Focal Point
- **The Active Coursework Priority Ledger**: Displays upcoming assignments ordered chronologically by due date with strict countdown timers (`Due in 36 hours`).

## 3. Course Catalog Cards (`StudentCourses.tsx`)
- **Card Structure**: 3-column grid (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6`):
  - *Header*: Course code badge (`CS501`) + Credits pill (`4 Credits`).
  - *Title*: Full course name (`Deep Learning & Neural Architectures`).
  - *Faculty*: Instructor name with avatar and office hours.
  - *Syllabus Progress*: Visual bar showing completed units.
  - *Primary Action*: `Download Official Syllabus (PDF)`.

## 4. Coursework Assignment Desk (`StudentAssignments.tsx`)
- **Table / Card List**:
  - Assignment Title & Brief.
  - Course Code & Max Marks (`25 Marks`).
  - Submission Status Badge: `PENDING` (Amber), `SUBMITTED` (Blue), `GRADED` (Sage `#10B981`).
  - Single Primary Action: `Submit Assignment (PDF)` opening the secure upload dropzone.
