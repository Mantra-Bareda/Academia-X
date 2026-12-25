# AcademiaX Master UI/UX Design System & Architectural Blueprint (DESIGN.md)

**Design Philosophy**: Tactile Colored Minimalism & Soft Clay Evolution  
**Engineering Standard**: 20-Point Anti-Slop Directive · 4-Point Grid · WCAG AA/AAA · Dual-Theme Eye Strain Neutralization  
**Typography**: Plus Jakarta Sans (Headings & UI) · Roboto Mono (Tabular Data & Telemetry)  
**Status**: ACTIVE PERMANENT PROJECT DESIGN GUIDE  

---

## 1. The 20 Anti-Patterns to Eliminate (Universal Rules)

1. **Remove Purple Gradient**: Strictly no multi-color purple-to-pink or blue-to-magenta gradients anywhere.
2. **Fix AI Glow / Bloom**: Eliminate neon bloom, radial blur halos, and high-spread glow shadows (`box-shadow: 0 0 25px`).
3. **No Glossy Blobs**: Remove organic SVG backdrop blur blobs, floating translucent spheres, and glassmorphism milkiness.
4. **No Gradient Text**: All text must be solid, high-contrast, accessible typography (`#F1F5F9` dark / `#0F172A` light).
5. **No Random Emojis**: Replace decorative emojis with functional Lucide SVG icons.
6. **No Pills Above Headlines**: Ban small capsule tags (`AICTE COMPLIANT`, `AI-CORE`, etc.) floating redundantly above `<h1>` and `<h2>`.
7. **Say What It Does**: Replace abstract marketing copy with explicit, clear functional headers ("Student Semester Academic Record", "Hostel Allocation Matrix").
8. **No Hype Words**: Strictly ban "cutting-edge", "revolutionary", "seamless", "next-gen", "ultra", "magic".
9. **Stop Centering Everything**: Use natural left-alignment for administrative data, forms, and control panels.
10. **1 Main Button, Not 3**: Establish strict visual hierarchy: exactly 1 primary CTA per viewport, secondary actions styled as outline/ghost, and destructive actions as subtle muted red.
11. **No Fake Reviews / Fake Stats**: Remove vanity metric chips (`300ms response SLA`, `99.9% uptime`) that don't provide operational value.
12. **4-Point Grid**: Enforce strict spatial spacing using multiples of 4px (`gap-2` [8px], `gap-4` [16px], `gap-6` [24px], `p-4` [16px], `p-6` [24px]).
13. **Not Every Corner Is a Pill**: Constrain border radius: `rounded-sm` (4px) for badges, `rounded-md` (8px) for buttons, `rounded-lg` (12px) for sub-cards, `rounded-xl` (16px) for cards. Reserve `rounded-full` strictly for circular avatars and status dots.
14. **No Inter Font**: Use `Plus Jakarta Sans` for body & headings, `Roboto Mono` for numbers, grades, IDs, and financial ledgers.
15. **Ditch Stat Banner**: Eliminate decorative oversized metric banners across page tops. Replace with contextual, dense, inline summary cards.
16. **No Tiny All-Caps Labels**: Replace uppercase micro-text (`text-[10px] uppercase tracking-wider`) with legible sentence-case 12px or 13px labels.
17. **No Icon Box in Every Card**: Don't stick a rounded pastel square with an icon at the top of every card. Use semantic typography, badges, and clean tabular data instead of icon-spam.
18. **Each Card Should Say Something Real**: Every card must display actionable, database-backed information, status indicators, and clear next steps.
19. **Give One Thing Worth Looking At**: Establish a single dominant focal point per screen (e.g. live timetable grid, attendance alert progress, grade ledger, or arbiter queue).
20. **Stop the Bouncing**: Eliminate jumpy spring hover effects and infinite bounce animations (`animate-bounce`, `animate-pulse`). Use subtle 150ms opacity/color transitions.

---

## 2. Color Palette & Eye-Strain Neutralization

### Dark Theme (`[data-theme="dark"]` / Default)
- **Root Canvas**: `#12161F` (Warm Deep Slate — avoids OLED black smearing and ocular fatigue).
- **Surface Primary**: `#19202C` (Base cards, tables, sidebar containers).
- **Surface Secondary**: `#222B3A` (Nested sections, table headers, drawers).
- **Surface Hover**: `#2D3748` (Interactive row hover, pressed states).
- **Border Subtle**: `rgba(255, 255, 255, 0.08)` (Internal card dividers, table borders).
- **Border Strong**: `rgba(255, 255, 255, 0.16)` (Card bounds, focus rings).
- **Text Primary**: `#F1F5F9` (Primary headings, data values — 11.8:1 AAA contrast).
- **Text Secondary**: `#94A3B8` (Subtitles, metadata — 6.2:1 AA contrast).
- **Text Muted**: `#64748B` (Timestamps, hints — 4.6:1 AA contrast).
- **Action Primary (CTA)**: `#3B82F6` (Calm Dusk Blue — professional, non-neon).
- **Action Hover**: `#2563EB` (Dusk Blue active hover).
- **Status Success**: `#10B981` (Calm Forest Sage — Attendance $\ge 75\%$, verified).
- **Status Warning**: `#F59E0B` (Warm Amber — Condonation, pending fee).
- **Status Danger**: `#F43F5E` (Calm Rose — Attendance $<65\%$, CIE fail, alert).

### Light Theme (`[data-theme="light"]`)
- **Root Canvas**: `#F8FAFC` (Soft Porcelain / Alabaster — prevents harsh blinding glare).
- **Surface Primary**: `#FFFFFF` (Main cards, modals, table bodies).
- **Surface Secondary**: `#F1F5F9` (Table headers, sidebars, nested panels).
- **Surface Hover**: `#E2E8F0` (Interactive row hover, active tabs).
- **Border Subtle**: `#E2E8F0` (Card borders, dividers).
- **Border Strong**: `#CBD5E1` (Input outlines, card boundary strokes).
- **Text Primary**: `#0F172A` (Deep Slate Ink — 14.8:1 AAA contrast).
- **Text Secondary**: `#475569` (Subtitles, column labels — 7.3:1 AAA contrast).
- **Text Muted**: `#94A3B8` (Timestamps, inactive labels — 4.5:1 AA contrast).
- **Action Primary (CTA)**: `#3B82F6` (Calm Dusk Blue).
- **Action Hover**: `#1D4ED8` (Dusk Blue active hover).
- **Status Success**: `#059669` (Calibrated Forest Sage).
- **Status Warning**: `#D97706` (Calibrated Warm Amber).
- **Status Danger**: `#E11D48` (Calibrated Calm Rose).

---

## 3. Elevation & Soft Clay Shadow Formulas

Tactile depth is achieved via two diffuse, soft ambient occlusion layers without glassmorphism or neon specular glare:

- **Dark Theme Soft Clay**:
  ```css
  --shadow-clay: 0 16px 36px -4px rgba(0, 0, 0, 0.45), 0 6px 16px -2px rgba(0, 0, 0, 0.30);
  --shadow-clay-hover: 0 20px 40px -4px rgba(0, 0, 0, 0.55), 0 8px 20px -2px rgba(0, 0, 0, 0.35);
  ```
- **Light Theme Soft Clay**:
  ```css
  --shadow-clay: 0 10px 25px -5px rgba(15, 23, 42, 0.05), 0 4px 10px -2px rgba(15, 23, 42, 0.02);
  --shadow-clay-hover: 0 14px 28px -4px rgba(15, 23, 42, 0.08), 0 6px 12px -2px rgba(15, 23, 42, 0.04);
  ```

---

## 4. Typography Scale & Fonts

- **Font Family**:
  - `font-sans`: `'Plus Jakarta Sans', system-ui, -apple-system, sans-serif`
  - `font-mono`: `'Roboto Mono', monospace`
- **Typographic Scale**:
  - `text-2xl` (24px, 32px line-height, bold, -0.025em tracking): Page Titles
  - `text-xl` (20px, 28px line-height, semibold, -0.02em tracking): Section Headers & Card Titles
  - `text-base` (16px, 24px line-height, medium): Primary Content Headings
  - `text-sm` (14px, 20px line-height, normal): Default Body Text, Table Cell Values
  - `text-xs` (12px, 16px line-height, normal/medium): Metadata, Badges, Table Column Headers

---

## 5. Master Component Blueprint

### A. Primary Action Button (Single Dominant CTA)
```html
<button className="h-10 px-4 rounded-md font-sans text-sm font-medium text-white bg-[var(--color-action-primary)] hover:bg-[var(--color-action-hover)] border border-[var(--color-action-hover)]/30 shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--color-action-primary)]/40 flex items-center space-x-2">
  <Icon className="h-4 w-4" />
  <span>Confirm & Proceed</span>
</button>
```

### B. Secondary Action Button (Outline / Ghost)
```html
<button className="h-10 px-4 rounded-md font-sans text-sm font-medium text-[var(--color-text-primary)] bg-[var(--color-surface-secondary)] hover:bg-[var(--color-surface-hover)] border border-[var(--color-border)] transition-colors flex items-center space-x-2">
  <Icon className="h-4 w-4 text-[var(--color-text-secondary)]" />
  <span>Download Record PDF</span>
</button>
```

### C. Standard Soft Clay Card
```html
<div className="bg-[var(--color-surface-primary)] border border-[var(--color-border)] rounded-xl p-5 shadow-[var(--shadow-clay)] transition-shadow hover:shadow-[var(--shadow-clay-hover)] space-y-4">
  <div className="flex items-center justify-between pb-3 border-b border-[var(--color-border)]">
    <h3 className="font-sans text-base font-semibold text-[var(--color-text-primary)]">Card Title</h3>
    <span className="px-2 py-0.5 rounded-sm text-xs font-mono font-medium bg-[var(--color-success-subtle)] text-[var(--color-success)] border border-[var(--color-success)]/20">
      Status Label
    </span>
  </div>
  <div className="text-sm text-[var(--color-text-secondary)]">
    Actionable real database information here.
  </div>
</div>
```

---

## 6. Page-by-Page Architectural Layout Specifications

### 1. Authentication (`Login.tsx`)
- **Focal Point**: Grounded university portal entry card.
- **Header**: Clean institution logo and subtle theme toggle.
- **Left Column**: Institutional overview ("Higher Education Operations & Academics"). No hype copy, no floating pills.
- **Right Column**: Single tactile authentication card with 6px radius input fields, 1 primary "Sign In" button, and 4 clean persona pills for evaluation.

### 2. Navigation Rail & Header (`Sidebar.tsx`, `Header.tsx`)
- **Sidebar**: 256px fixed rail with 12px sentence-case category labels ("Student Operations", "Academic Registry").
- **Active Navigation State**: Subtly elevated with `--color-surface-secondary`, 1px border, and calm indicator. No neon acid lime.
- **User Profile**: Bottom card with avatar, enrollment ID, and subtle red "Sign Out" button.
- **Header**: 64px bar with breadcrumbs, understated Ctrl+K search trigger, theme toggle, and role switcher.

### 3. Student Academic Cockpit (`StudentOverview.tsx`)
- **Focal Point**: Single Academic Health card combining overall attendance percentage against the AICTE 75% baseline and next exam milestone.
- **Primary CTA**: "View Class Timetable" or "Open Coursework".
- **Secondary Actions**: Understated "Result Grade Card (PDF)" and "Fee Receipt (PDF)".
- **Course List**: Clean tabular list with course code, title, credits, instructor, and syllabus PDF links.

### 4. Attendance & Margin Calculator (`StudentAttendance.tsx`)
- **Focal Point**: Statutory AICTE 75% telemetry bar showing exact margin ("Safe to miss 3 lectures" or "Must attend next 4 lectures").
- **Data Table**: Course, Conducted, Attended, Percentage, Status chip.
- **Primary CTA**: "Submit Medical Exemption".

### 5. Financial Ledger & Installments (`StudentFees.tsx`)
- **Focal Point**: Outstanding Balance & Milestone Installment Card.
- **Primary CTA**: "Pay Next Installment (₹X,XXX)".
- **Table**: Installment schedule with due dates, payment status, and late fee tracking.

### 6. Emergency Relief & Welfare Wallet (`StudentWelfarePortal.tsx`)
- **Focal Point**: Single-screen emergency micro-relief application with 4-hour SLA fast-track tag.
- **Voucher Wallet**: Tactile digital voucher cards (AX-MEAL, AX-BOOK) with live balances, category lock badges, and QR verification modal.
- **Primary CTA**: "Submit Emergency Request".

### 7. Governance, Admin & Faculty Portals
- **Faculty Overview**: Today's class schedule with single primary "Log Attendance" button.
- **HOD Intelligence**: Departmental Risk Radar with at-risk student triage queue and dual-custodian key release.
- **Administrator Hubs**: Conflict-free timetable grid, Admissions merit pipeline, Enterprise Tally/SAP export, and Merchant POS cashier terminal.
