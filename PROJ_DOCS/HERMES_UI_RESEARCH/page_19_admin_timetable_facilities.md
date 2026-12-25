# Page 19: Master Timetable & Conflict-Free Facilities (`src/pages/admin/TimetablePortal.tsx`)

## 1. What to Remove
- **Remove Static Image Schedules**: Fully interactive weekly scheduling matrix.
- **Remove Manual Conflict Checking**: Automated collision engine alerting in real-time.

## 2. Dominant Focal Point
- **The Weekly Master Timetable Matrix**:
  - Horizontal axis: Days of week (Monday through Saturday).
  - Vertical axis: Time periods (09:00 to 17:00).
  - Slots display Course Code, Faculty Name, Classroom/Lab ID, and Batch.

## 3. Conflict Guard System
- Real-time detection of:
  - Faculty double-booking (Same professor assigned to two classes simultaneously).
  - Room double-booking (Two courses assigned to the same hall).
  - Capacity violations (Class size > Room seating capacity).

## 4. Primary Actions
- `Resolve Room Conflict` (Side-by-side room swapper modal).
- `Export Master iCalendar (.ics)` for Outlook / Google Calendar synchronization.
