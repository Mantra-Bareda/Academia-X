# Page 04: Attendance Telemetry & Margin Calculator (`src/pages/student/StudentAttendance.tsx`)

## 1. What to Remove
- **Remove Neon Gauge Rings**: Replace radioactive green circles with a clean, calibrated circular or horizontal progress bar.
- **Remove Pulsing Danger Alerts**: Replace flashing red animations with stable, high-contrast status tags.
- **Remove Tiny Micro Labels**: Standardize table column headers on `text-xs font-medium text-text-secondary`.

## 2. Dominant Focal Point
- **The AICTE 75.0% Statutory Margin Telemetry Card**:
  - Displays aggregate attendance with high-contrast numerical readout (`78.4%`).
  - Displays mathematical margin: "+4 lectures above 75% threshold (You can safely miss 2 classes without penalty)" or "-3 lectures below threshold (Must attend next 6 consecutive classes to restore eligibility)".

## 3. Single Primary CTA Button
- **Appearance**: Solid Dusk Blue (`#3B82F6`), height `40px`, border radius `8px`.
- **Text**: `Submit Medical Leave / Exemption Request`.
- **Location**: Top-right header of the attendance panel.

## 4. Subject Attendance Data Table
- **Columns**:
  1. *Course Code & Title*: `CS501 - Deep Learning & Neural Architectures`
  2. *Faculty Instructor*: `Dr. Radhika Nair`
  3. *Lectures Attended / Conducted*: `36 / 42` (set in `Roboto Mono`)
  4. *Current Attendance %*: `85.7%` (set in `Roboto Mono font-bold`)
  5. *Eligibility Status*: Status chip (`Good Standing` in Forest Sage `#10B981`, `Caution` in Amber `#F59E0B`, `Critical` in Rose `#F43F5E`)
  6. *Action*: Inline link `View Session Logs`.

## 5. Absence Simulation Drawer
- Modal/drawer enabling students to project future attendance by selecting projected absences across specific courses to verify that they remain safely above the 75% floor.
