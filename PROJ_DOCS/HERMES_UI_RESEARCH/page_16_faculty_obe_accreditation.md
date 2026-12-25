# Page 16: OBE & NBA/NAAC Accreditation Hub (`src/pages/faculty/OBEAccreditationPortal.tsx`)

## 1. What to Remove
- **Remove Manual Calculation Spreadsheets**: Automated attainment calculator replacing error-prone offline Excel templates.
- **Remove Cluttered Multi-Color Grids**: Clean monochrome grid with subtle green tints for met targets and amber for gaps.

## 2. Dominant Focal Point
- **The 12x6 Course Outcome to Program Outcome Attainment Matrix**:
  - Interactive grid mapping course outcomes (CO1 - CO6) to engineering program outcomes (PO1 - PO12).
  - Cell values represent correlation strength (1: Low, 2: Medium, 3: High).

## 3. Attainment Calculator Engine
- Calculates Direct Attainment (80% weight from Internal CIE and External SEE) + Indirect Attainment (20% weight from student course exit surveys).
- Program Target Threshold: `2.0 / 3.0` (66.7%).
- Single Primary CTA: `Run Attainment Computation`.

## 4. Continuous Improvement Action Plan
- Highlights underperforming program outcomes (e.g., PO-4 Research Investigations) and auto-generates pedagogical remediation recommendations for NBA accreditation self-assessment reports (SAR).
