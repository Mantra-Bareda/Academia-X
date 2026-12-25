# Page 11: Career Placement Drives & ATS Resume Builder (`src/pages/student/PlacementPortal.tsx`)

## 1. What to Remove
- **Remove Cluttered Multi-Column Lists**: Split screen interface: Left active drives, Right interactive ATS resume builder.
- **Remove Flashing Round Badges**: Clean step pipeline (`Registered -> Assessment -> Technical -> HR -> Offer`).

## 2. Dominant Focal Point
- **Active Corporate Recruitment Drives**:
  - Cards showing Company Name, Role, CTC Package (`18.5 LPA`), Minimum CGPA (`7.50`), and Current Application Status.
  - Primary CTA: `Apply for Drive` (validated against student's SQLite CGPA and backlog count).

## 3. Interactive ATS Resume Builder
- Form fields for Summary, Skills, Projects, Experience, and Education.
- Real-time ATS Compatibility Gauge (`Score: 92/100`) analyzing technical keyword density.
- Primary Action: `Download ATS-Compliant PDF`.

## 4. Alumni Mentorship Directory
- Roster of verified engineering alumni working at leading technology companies.
- 1-on-1 scheduling calendar modal with date and topic selection.
