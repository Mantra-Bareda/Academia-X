# Page 06: Exam Registration, Hall Tickets & CIE Results (`StudentExams.tsx`, `StudentResults.tsx`)

## 1. What to Remove
- **Remove Multiple Conflicting Download Buttons**: Exactly 1 primary CTA to download the verified Hall Ticket.
- **Remove Floating Status Pills**: Integrated status step indicator showing clearance requirements.

## 2. Dominant Focal Point: Hall Ticket Readiness Pipeline
- **Step Indicator**:
  1. *Fee Clearance*: Checked (No dues outstanding).
  2. *Attendance Eligibility*: Checked (Aggregate >= 75.0%).
  3. *Exam Form Registered*: Checked (All 5 courses enrolled).
  4. *Hall Ticket Generated*: Ready for download.

## 3. Single Primary CTA Button
- **Appearance**: Solid Dusk Blue (`#3B82F6`), height `44px`, font `Plus Jakarta Sans font-medium text-white`.
- **Text**: `Download Official Hall Ticket (PDF)`.
- **Prerequisite Validation**: If attendance <75% or fees overdue, the button is disabled with an explanatory tooltip and a link to the fee payment or medical condonation desk.

## 4. Examination Timetable Grid
- **Columns**: Date, Day, Time Window, Course Code, Subject Title, Seating Hall, Seat Number, Instructions.
- **Typography**: Dates and timings formatted in `Roboto Mono` for unambiguous reading.

## 5. Continuous Internal Evaluation (CIE) Ledger (`StudentResults.tsx`)
- **Summary Header**: Current Semester SGPA (`8.72`) and Cumulative CGPA (`8.65`).
- **Score Table**: Breakdown across CIE-1 (20), CIE-2 (20), Lab Practicals (25), Course Assignment (15), Total CIE (80).
- **Secondary Action**: `Download Official Grade Card (PDF)` compiled from database.
