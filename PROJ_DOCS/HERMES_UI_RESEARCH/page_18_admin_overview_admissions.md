# Page 18: Administrator Overview & Admissions CRM (`AdminOverview.tsx`, `AdmissionsPortal.tsx`)

## 1. What to Remove
- **Remove Disconnected Funnel Charts**: Clean, unified applicant pipeline stage view.
- **Remove Unnormalized Raw Scores**: Automated multi-board normalization engine.

## 2. Dominant Focal Point: The Admissions Pipeline
- **Pipeline Stages**:
  `Inquiry Received (240) -> Application Submitted (180) -> Merit Ranked (150) -> Provisional Seat Offered (90) -> Enrolled PRN (78)`

## 3. Dynamic Merit List & Ranking Table
- **Columns**: Merit Rank, Applicant Name, Application ID, Category (General, OBC, SC, ST, EWS), Normalization Score (10th/12th + Entrance Percentile), Composite Rank, Seat Status.
- **Single Primary CTA per row**: `Allot Provisional Seat`.

## 4. Verification & Enrollment Desk
- KYC and affidavit review drawer with one-click `Verify & Generate Permanent Registration Number (PRN)`.
