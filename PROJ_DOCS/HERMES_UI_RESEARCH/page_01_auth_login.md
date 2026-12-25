# Page 01: Login & Authentication Gateway (`src/pages/auth/Login.tsx`)

## 1. What to Remove
- **Remove Floating Pill**: Eliminate `[ AICTE COMPLIANT ]` capsule badge floating above the title.
- **Remove Vanity Metric Banner**: Eliminate `AICTE Rule 75%`, `Bloom Matrix L1-L6`, and `<300ms SLA` stat tiles.
- **Remove Neon & Glowing Accents**: Deprecate all `#76B900` (neon lime) and `#00BFFF` (electric cyan) borders and texts.
- **Remove Marketing Hype**: Replace abstract slogans ("Institutional intelligence meets personalized learning") with explicit functional copy ("Department of Computer Science & Engineering - Institutional Gateway").

## 2. Dominant Focal Point ("One Thing Worth Looking At")
- **The Tactile Authentication Card**: A single, grounded soft-clay authentication container (`#19202C` dark / `#FFFFFF` light) on the right side of the split layout with clear visual affordances, high-contrast inputs, and a single primary CTA.

## 3. Layout & 4-Point Grid Structure
- **Container**: Max width `1152px` (`max-w-6xl`), centered with `space-6` (24px) padding.
- **Desktop Grid**: 12-column responsive layout (`gap-8` [32px]):
  - **Left Context Column** (5 columns): Department identity, accredited program list, and real-time system operational status badge.
  - **Right Form Column** (7 columns): The master login card (`p-6 sm:p-8` [24px-32px], `rounded-xl` [16px], `shadow-clay`).
- **Mobile Reflow**: Stacks vertically with the authentication form at the top, preserving rapid thumb access to inputs.

## 4. Single Primary CTA Button
- **Appearance**: Solid Dusk Blue (`#3B82F6`), height `44px` (`h-11`), border radius `8px` (`rounded-md`), font `Plus Jakarta Sans 14px font-medium text-white`.
- **Text**: `Sign In to Portal` (with right-arrow icon `ArrowRight 16px`).
- **Focus Ring**: `focus:ring-2 focus:ring-[#3B82F6]/40 focus:outline-none`.
- **State**: Disabled opacity 0.6 with spinner during API authentication request.

## 5. Secondary Actions & Controls
- **1-Click Demo Personas**: 4 subdued persona selection tiles (`STUDENT`, `FACULTY`, `HOD`, `ADMINISTRATOR`) styled with `h-10 px-3 rounded-md border border-border bg-surface-secondary/50 hover:bg-surface-secondary text-xs font-medium`.
- **Form Utilities**: "Remember Session" checkbox, "Forgot Password?" ghost link in muted text (`text-text-muted hover:text-text-primary text-xs`).

## 6. Card Architecture & Data Grounding
- **Left Column Cards**: 3 compact feature panels highlighting:
  1. *Academic Records & Attendance*: Biometric session logging and mandatory statutory threshold monitoring.
  2. *Continuous Internal Evaluation*: Internal test mark registers and semester hall tickets.
  3. *Institutional Governance*: Curriculum management, campus housing, and student emergency aid.
- **Status Indicator**: Live green dot (`#10B981` 8px circle) with text: "Institutional services operational • Unified single sign-on".

## 7. Dual-Theme Calibration
- **Dark Mode**: Canvas `#12161F`, Form Card `#19202C`, Borders `rgba(255,255,255,0.08)`, Primary text `#F1F5F9`.
- **Light Mode**: Canvas `#F8FAFC` (soft alabaster), Form Card `#FFFFFF`, Borders `#E2E8F0`, Primary text `#0F172A`. Zero eye strain under fluorescent or low light.
