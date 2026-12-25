# Page 10: Campus Living, Mess Dining & Fleet Radar (`src/pages/student/CampusServicesPortal.tsx`)

## 1. What to Remove
- **Remove 4 Levels of Deep Tab Nesting**: Clean flat horizontal sub-navigation:
  1. `Hostel Residency & Grievances`
  2. `Mess Dining & Rebates`
  3. `Library ILS Catalog`
  4. `Campus Transit GPS Radar`
- **Remove Bouncing Bus Icons**: Calibrated route map with clean checkpoint nodes.

## 2. Dominant Focal Point per Tab
- **Mess Dining Tab**: Today's active meal card (Breakfast, Lunch, Snacks, Dinner) with calories, dietary tags, and single primary CTA `Apply for Mess Absence Rebate`.
- **Hostel Tab**: Room inventory status (`Block A, Room 304, Bed 2`) with grievance ticket submission button.
- **Library Tab**: OPAC book search with real-time shelf status (`Available on Shelf 4B`).
- **Transport Tab**: Bus Route timetable with live simulated stop checkpoints and estimated arrival time.

## 3. Mess Rebate Engine
- Form allowing resident students to log leaves >= 3 days in advance with automatic deduction from next month's dining fee challan.
