# Page 03: Student Academic Cockpit (`src/pages/student/StudentOverview.tsx`)

## 1. What to Remove
- **Remove Vanity Counters**: No "AI Learning Velocity" or "Response SLA <300ms" chips.
- **Remove Cluttered Action Rows**: Reduce multiple competing green/cyan buttons down to 1 primary CTA and 2 secondary actions.
- **Remove Floating Stat Banners**: Replace full-width top banners with an integrated Academic Health hero card.

## 2. Dominant Focal Point
- **The Academic Health & Attendance Hero Card**: A prominent, single card at the top displaying current aggregate attendance (e.g. `78.4%`), status relative to the AICTE 75.0% statutory threshold, and exact lecture margin readout.

## 3. Single Primary CTA Button
- **Appearance**: Solid Dusk Blue (`#3B82F6`), height `40px` (`h-10`), font `Plus Jakarta Sans text-sm font-medium text-white`.
- **Text**: `View Timetable & Lectures` (or `Open Current Assignment`).
- **Location**: Hero card right-hand action column.

## 4. Subdued Secondary Actions
- **Download Result Grade Card**: Subdued outline button (`border border-border bg-transparent hover:bg-surface-secondary text-xs font-mono`).
- **Download Fee Receipt**: Subdued outline button (`border border-border bg-transparent hover:bg-surface-secondary text-xs font-mono`).

## 5. Content Layout (4-Point Grid)
- **Grid Layout**: 12-column responsive layout:
  - **Left Academic Overview** (8 columns):
    1. *Attendance Telemetry Bar*: Shows current % with statutory 75.0% marker notch.
    2. *Enrolled Course Ledger*: Clean table showing course code (`CS501`), course title, credits (`4`), instructor name, and direct syllabus PDF link.
  - **Right Alerts & Milestones** (4 columns):
    1. *Next Scheduled Examination*: Date, time, seating hall (`Hall 302`), and hall ticket readiness indicator.
    2. *Pending Coursework*: Due date countdown badges (`Due in 2 days`) with submit button.

## 6. Dual-Theme Styling
- **Dark Mode**: Cards in `#19202C`, table borders `rgba(255,255,255,0.08)`, text `#F1F5F9`.
- **Light Mode**: Cards in `#FFFFFF`, table borders `#E2E8F0`, text `#0F172A`, shadows `var(--shadow-clay)`.
