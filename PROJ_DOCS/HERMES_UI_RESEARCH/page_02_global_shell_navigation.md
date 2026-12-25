# Page 02: Global Shell & Navigation (`Sidebar.tsx`, `Header.tsx`, `AppShell.tsx`, `AICommandBar.tsx`)

## 1. What to Remove
- **Remove Tiny All-Caps Labels**: Replace `text-[10px] font-mono uppercase tracking-wider` with sentence-case `text-xs font-medium`.
- **Remove Acid Lime Active Highlights**: Deprecate `#76B900` borders and text across active menu items.
- **Remove Icon Box Wrappers**: Clean, semantic inline icons without colored square backgrounds.
- **Remove Bouncing Transitions**: Instant 150ms calm color transitions for hover and active states.

## 2. Dominant Focal Point
- **The Active Section Pillar**: The selected sidebar navigation item features a tactile pressed surface (`bg-surface-secondary`), high-contrast text (`text-text-primary`), and a distinct left indicator stroke (`border-l-[3px] border-l-[#3B82F6]`).

## 3. Layout & Dimensions
- **Sidebar**: Fixed width `256px` (`w-64`), height `100vh`, border-right `1px solid var(--color-border)`.
- **Header**: Fixed height `64px` (`h-16`), sticky `top-0`, z-index `30`, border-bottom `1px solid var(--color-border)`.
- **Main Viewport**: Desktop offset `lg:pl-64`, content maximum width `1280px` (`max-w-7xl`), horizontal padding `space-6` (24px).

## 4. Header Controls & Hierarchy
- **Left**: Mobile drawer toggle button (hidden on desktop) + hierarchical breadcrumb path (`AcademiaX / Portal / Section`).
- **Right**:
  1. *Global Search Trigger*: Subtle input button displaying `Ctrl+K` command shortcut badge.
  2. *Theme Toggle*: Tactile button with Sun/Moon icon (150ms smooth rotation transition).
  3. *Notification Bell*: Icon with subdued counter badge (`#F43F5E` 6px dot).
  4. *Role Switcher Dropdown*: Clean institutional role indicator (`STUDENT`, `FACULTY`, `HOD`, `ADMINISTRATOR`) with calm status tint.

## 5. Sidebar Navigation Structure
- **Header**: Institutional crest + AcademiaX logotype + current academic session chip.
- **Workspace Ribbon**: Displays active persona workspace with colored border.
- **Categorized Sections**: Grouped by operational workflow:
  - *Core Operations* (Overview, Attendance, Courses, Assignments, Exams, Results, Fees)
  - *Campus Living & Services* (Hostel & Mess, Document Vault, Placement Hub, Welfare Wallet)
- **User Profile Footer**: Bottom container displaying student/faculty avatar, full name, enrollment ID, and a clean "Sign Out" button.

## 6. AI Command Bar (`Ctrl+K`)
- **Backdrop**: Subtle darkened scrim (`rgba(0,0,0,0.5)`) without blur distortion.
- **Modal**: Centered `640px` (`max-w-2xl`) soft-clay card (`rounded-xl` [16px], `border border-border`).
- **Search Input**: Clean 48px input with left search icon, placeholder "Search courses, grades, forms, or actions...".
- **Keyboard Navigation**: Up/Down arrows to navigate, Enter to select, Esc to close.
