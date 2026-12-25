# Page 07: Fee Ledger, Installments & Scholarships (`src/pages/student/StudentFees.tsx`)

## 1. What to Remove
- **Remove Generic SaaS Invoice Tropes**: No vague subscription copy ("Pro Plan", "Annual Billing").
- **Remove Multiple Pay Buttons**: Exactly 1 primary CTA to settle the next upcoming installment.
- **Remove Hidden Fines**: Explicit display of automated late fee calculations and due dates.

## 2. Dominant Focal Point
- **The Outstanding Balance & Milestone Installment Card**:
  - Displays total semester fee (`₹95,000`), total paid (`₹47,500`), and next milestone due (`₹23,750 Due Dec 15, 2026`).
  - Visual installment progress tracker showing installments 1, 2, and 3.

## 3. Single Primary CTA Button
- **Appearance**: Solid Dusk Blue (`#3B82F6`), height `44px`, border radius `8px`.
- **Text**: `Pay Installment 2 (₹23,750)` with lock icon.
- **Location**: Prominently pinned to the top-right of the fee summary card.

## 4. Installment Milestones Table
- **Columns**: Installment #, Due Date, Principal Amount, Concession / Scholarship, Late Fee Surcharge, Total Payable, Status (`PAID`, `UPCOMING`, `OVERDUE`).
- **Typography**: All financial numbers rendered in `Roboto Mono font-medium` with Indian Rupee (`₹`) symbol.

## 5. Secondary Actions
- **Apply for Scholarship Waiver**: Subdued button opening the concession application modal (Merit, Sports, Socio-economic).
- **Download Fee Receipts**: Subdued table row actions downloading official digitally signed PDF receipts.
