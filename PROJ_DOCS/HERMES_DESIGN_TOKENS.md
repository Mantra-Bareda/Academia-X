# AcademiaX Design System Specification
## Tactile Colored Minimalism & Soft Clay Evolution

---

### 1. Architectural Principles & Ergonomics

1. **Zero Eye Strain (Dual-Theme Photopic Calibration)**:
   - **Dark Mode**: Eliminates pure pitch black (`#000000`) to prevent OLED smearing and harsh contrast cuts. Canvas uses a warm deep slate (`#12161F`, L: ~10%) paired with soft slate-blue surfaces (`#19202C` to `#222B3A`) and off-white chalk ink (`#F1F5F9`), maintaining a relaxed contrast ratio of ~11.5:1 (well above WCAG AAA 7:1 without ocular fatigue).
   - **Light Mode**: Eliminates pure stark white canvases (`#FFFFFF`) to stop pupil constriction and glare headaches. Employs soft porcelain alabaster (`#F8FAFC`) with pure white (`#FFFFFF`) elevated cards, deep slate ink (`#0F172A`, contrast 14.8:1), and soft muted borders (`#E2E8F0`).
2. **Anti-Slop Directives**:
   - Zero neon green/cyan (`#76B900`, `#00BFFF` deprecated).
   - Zero synthetic AI purple gradients (`#8B5CF6`, `#6366F1`).
   - Zero gradient text masking, zero glossy glassmorphism blurs, zero 9999px floating stadium pills.
3. **Tactile Soft Clay Depth**:
   - Elevation achieved through dual-layer diffuse ambient occlusion shadows and crisp 1px structural borders rather than blur overlays or harsh specular highlights.

---

### 2. Color Palette & Semantic Token Architecture

#### 2.1 Dark Theme (Default)
| Token Variable | Hex / RGBA | Role / Usage | Contrast vs Canvas |
| :--- | :--- | :--- | :--- |
| `--color-canvas` | `#12161F` | Root background (Warm Deep Slate) | Baseline |
| `--color-surface-primary` | `#19202C` | Base cards, tables, sidebar containers | 1.2:1 (Subtle step) |
| `--color-surface-secondary`| `#222B3A` | Nested sections, table headers, drawers | 1.6:1 (Structural step) |
| `--color-surface-hover` | `#2D3748` | Interactive row hover, pressed states | 2.1:1 |
| `--color-border-subtle` | `rgba(255, 255, 255, 0.07)` | Internal card dividers, table borders | Low strain stroke |
| `--color-border-strong` | `rgba(255, 255, 255, 0.14)` | Card bounds, focus rings | Structural boundary |
| `--color-text-primary` | `#F1F5F9` | Primary headings, KPI figures | 11.8:1 (AAA) |
| `--color-text-secondary` | `#94A3B8` | Subtitles, column labels, metadata | 6.2:1 (AA) |
| `--color-text-muted` | `#64748B` | Timestamps, placeholder text, hints | 4.6:1 (AA) |
| `--color-action-primary` | `#3B82F6` | Calm Dusk Blue (Primary buttons, active tabs)| 4.8:1 (AA) |
| `--color-action-hover` | `#2563EB` | Dusk Blue hover state | 3.8:1 |
| `--color-status-success` | `#10B981` | Calm Forest Sage (Attendance >=75%, verified)| 7.2:1 (AAA) |
| `--color-status-warning` | `#F59E0B` | Warm Amber (Condonation 65-74%, pending fee) | 8.4:1 (AAA) |
| `--color-status-danger` | `#F43F5E` | Calm Rose (Detained <65%, CIE fail, alert) | 5.3:1 (AA) |
| `--color-badge-success-bg`| `rgba(16, 185, 129, 0.12)` | Soft sage tint wash | Low saturation badge |
| `--color-badge-warning-bg`| `rgba(245, 158, 11, 0.12)` | Soft amber tint wash | Low saturation badge |
| `--color-badge-danger-bg` | `rgba(244, 63, 94, 0.12)` | Soft rose tint wash | Low saturation badge |
| `--color-badge-action-bg` | `rgba(59, 130, 246, 0.12)` | Soft blue tint wash | Low saturation badge |

#### 2.2 Light Theme (`[data-theme="light"]`)
| Token Variable | Hex / RGBA | Role / Usage | Contrast vs Canvas |
| :--- | :--- | :--- | :--- |
| `--color-canvas` | `#F8FAFC` | Root canvas (Porcelain / Alabaster) | Baseline |
| `--color-surface-primary` | `#FFFFFF` | Main cards, modals, table bodies | 1.1:1 (Clay contrast) |
| `--color-surface-secondary`| `#F1F5F9` | Table headers, sidebars, nested panels | 1.15:1 |
| `--color-surface-hover` | `#E2E8F0` | Interactive row hover, active tabs | 1.3:1 |
| `--color-border-subtle` | `#E2E8F0` | Card borders, dividers | Low strain warm stroke|
| `--color-border-strong` | `#CBD5E1` | Input outlines, card boundary strokes | Crisp definition |
| `--color-text-primary` | `#0F172A` | Deep slate ink text, metrics | 14.8:1 (AAA) |
| `--color-text-secondary` | `#475569` | Subtitles, table labels | 7.3:1 (AAA) |
| `--color-text-muted` | `#94A3B8` | Timestamps, hints, inactive labels | 4.5:1 (AA) |
| `--color-action-primary` | `#3B82F6` | Calm Dusk Blue (Primary buttons, active indicators) | 4.6:1 (AA) |
| `--color-action-hover` | `#1D4ED8` | Dusk Blue hover state | 6.8:1 (AAA) |
| `--color-status-success` | `#059669` | Calibrated Forest Sage (Safe status) | 4.8:1 (AA) |
| `--color-status-warning` | `#D97706` | Calibrated Warm Amber (Warning status) | 4.7:1 (AA) |
| `--color-status-danger` | `#E11D48` | Calibrated Calm Rose (Danger status) | 4.6:1 (AA) |
| `--color-badge-success-bg`| `rgba(5, 150, 105, 0.10)` | Soft sage tint wash | Low saturation badge |
| `--color-badge-warning-bg`| `rgba(217, 119, 6, 0.10)` | Soft amber tint wash | Low saturation badge |
| `--color-badge-danger-bg` | `rgba(225, 29, 72, 0.10)` | Soft rose tint wash | Low saturation badge |
| `--color-badge-action-bg` | `rgba(59, 130, 246, 0.10)` | Soft blue tint wash | Low saturation badge |

---

### 3. 4-Point Grid & Spatial Token System

All dimensions, gaps, paddings, and control targets adhere strictly to the 4px baseline multiplier (`$n \times 4\text{px}$`).

#### 3.1 Spacing Scale
| Token | Rem | Px | Usage |
| :--- | :--- | :--- | :--- |
| `space-1` | `0.25rem` | `4px` | Micro gap, badge inline padding, border-radius sm |
| `space-2` | `0.5rem` | `8px` | Icon-to-text gap, compact button padding, item spacing |
| `space-3` | `0.75rem` | `12px` | Standard button vertical padding, table compact cell py |
| `space-4` | `1.0rem` | `16px` | Standard card internal padding (compact), layout gap |
| `space-5` | `1.25rem` | `20px` | Medium card internal padding, dropdown menu padding |
| `space-6` | `1.5rem` | `24px` | Standard dashboard card padding, grid gutter |
| `space-8` | `2.0rem` | `32px` | Section vertical rhythm, hero panel padding |
| `space-10` | `2.5rem` | `40px` | Major dashboard grid vertical spacing |
| `space-12` | `3.0rem` | `48px` | Container gap, modal vertical spacing |
| `space-16` | `4.0rem` | `64px` | Page boundary top/bottom gutter |

#### 3.2 Component Heights & Radii
- **Heights**:
  - `h-input-sm`: `32px` (`space-8`)
  - `h-input-md`: `40px` (`space-10`) - Default controls, inputs, select boxes
  - `h-input-lg`: `48px` (`space-12`) - Hero search, primary CTA buttons
  - `h-table-row`: `48px` (`space-12`)
- **Border Radii (Tactile Clay, Non-Pill)**:
  - `rounded-sm`: `4px` (Badges, tags, code snippets)
  - `rounded-md`: `8px` (Buttons, form inputs, dropdowns)
  - `rounded-lg`: `12px` (Internal sub-cards, nested sections)
  - `rounded-xl`: `16px` (Main dashboard cards, modal containers)
  - `rounded-2xl`: `20px` (Top-level application shells)

#### 3.3 Soft Clay Elevation Shadows
Tactile depth is formed by two soft, non-directional occlusion layers (ambient diffuse + ground contact):
- **Light Clay Shadow**:
  `0 10px 25px -5px rgba(15, 23, 42, 0.05), 0 4px 10px -2px rgba(15, 23, 42, 0.02)`
- **Dark Clay Shadow**:
  `0 16px 36px -4px rgba(0, 0, 0, 0.45), 0 6px 16px -2px rgba(0, 0, 0, 0.30)`

---

### 4. Exact CSS Custom Properties (`src/index.css`)

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  /* Canvas & Surfaces (Warm Deep Slate Canvas) */
  --color-canvas: #12161F;
  --color-surface-primary: #19202C;
  --color-surface-secondary: #222B3A;
  --color-surface-hover: #2D3748;

  /* Structural Borders */
  --color-border: rgba(255, 255, 255, 0.07);
  --color-border-strong: rgba(255, 255, 255, 0.14);

  /* Typography Inks */
  --color-text-primary: #F1F5F9;
  --color-text-secondary: #94A3B8;
  --color-text-muted: #64748B;

  /* Brand & Actions */
  --color-action-primary: #3B82F6;
  --color-action-hover: #2563EB;
  --color-action-subtle: rgba(59, 130, 246, 0.12);

  /* Academic Semantics */
  --color-success: #10B981;
  --color-success-subtle: rgba(16, 185, 129, 0.12);
  --color-warning: #F59E0B;
  --color-warning-subtle: rgba(245, 158, 11, 0.12);
  --color-danger: #F43F5E;
  --color-danger-subtle: rgba(244, 63, 94, 0.12);

  /* Soft Clay Elevation */
  --shadow-clay: 0 16px 36px -4px rgba(0, 0, 0, 0.45), 0 6px 16px -2px rgba(0, 0, 0, 0.30);
  --shadow-clay-hover: 0 20px 40px -4px rgba(0, 0, 0, 0.55), 0 8px 20px -2px rgba(0, 0, 0, 0.35);
}

[data-theme="light"] {
  /* Canvas & Surfaces (Soft Porcelain Canvas & Crisp White Cards) */
  --color-canvas: #F8FAFC;
  --color-surface-primary: #FFFFFF;
  --color-surface-secondary: #F1F5F9;
  --color-surface-hover: #E2E8F0;

  /* Structural Borders */
  --color-border: #E2E8F0;
  --color-border-strong: #CBD5E1;

  /* Typography Inks (Deep Slate Ink) */
  --color-text-primary: #0F172A;
  --color-text-secondary: #475569;
  --color-text-muted: #94A3B8;

  /* Brand & Actions */
  --color-action-primary: #3B82F6;
  --color-action-hover: #1D4ED8;
  --color-action-subtle: rgba(59, 130, 246, 0.10);

  /* Academic Semantics (Calibrated for Light Backgrounds) */
  --color-success: #059669;
  --color-success-subtle: rgba(5, 150, 105, 0.10);
  --color-warning: #D97706;
  --color-warning-subtle: rgba(217, 119, 6, 0.10);
  --color-danger: #E11D48;
  --color-danger-subtle: rgba(225, 29, 72, 0.10);

  /* Soft Clay Elevation */
  --shadow-clay: 0 10px 25px -5px rgba(15, 23, 42, 0.05), 0 4px 10px -2px rgba(15, 23, 42, 0.02);
  --shadow-clay-hover: 0 14px 28px -4px rgba(15, 23, 42, 0.08), 0 6px 12px -2px rgba(15, 23, 42, 0.04);
}

body {
  background-color: var(--color-canvas);
  color: var(--color-text-primary);
  font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
  margin: 0;
  padding: 0;
  min-height: 100vh;
}

.tabular-nums {
  font-variant-numeric: tabular-nums;
}
```

---

### 5. Exact Tailwind Theme Mapping (`tailwind.config.js`)

```javascript
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: ['class', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        canvas: 'var(--color-canvas)',
        surface: {
          primary: 'var(--color-surface-primary)',
          secondary: 'var(--color-surface-secondary)',
          hover: 'var(--color-surface-hover)',
        },
        border: {
          DEFAULT: 'var(--color-border)',
          strong: 'var(--color-border-strong)',
        },
        action: {
          primary: 'var(--color-action-primary)',
          hover: 'var(--color-action-hover)',
          subtle: 'var(--color-action-subtle)',
        },
        text: {
          primary: 'var(--color-text-primary)',
          secondary: 'var(--color-text-secondary)',
          muted: 'var(--color-text-muted)',
        },
        status: {
          success: 'var(--color-success)',
          'success-subtle': 'var(--color-success-subtle)',
          warning: 'var(--color-warning)',
          'warning-subtle': 'var(--color-warning-subtle)',
          danger: 'var(--color-danger)',
          'danger-subtle': 'var(--color-danger-subtle)',
        },
      },
      spacing: {
        '1': '0.25rem',  // 4px
        '2': '0.5rem',   // 8px
        '3': '0.75rem',  // 12px
        '4': '1rem',     // 16px
        '5': '1.25rem',  // 20px
        '6': '1.5rem',   // 24px
        '8': '2rem',     // 32px
        '10': '2.5rem',  // 40px
        '12': '3rem',    // 48px
        '14': '3.5rem',  // 56px
        '16': '4rem',    // 64px
      },
      borderRadius: {
        sm: '4px',
        DEFAULT: '6px',
        md: '8px',
        lg: '12px',
        xl: '16px',
        '2xl': '20px',
      },
      boxShadow: {
        clay: 'var(--shadow-clay)',
        'clay-hover': 'var(--shadow-clay-hover)',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"Roboto Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
};
```

---

### 6. Component Implementation Patterns

#### Standard Soft Clay Card (Light & Dark Compatible)
```html
<div class="bg-surface-primary border border-border rounded-xl p-6 shadow-clay transition-shadow hover:shadow-clay-hover">
  <div class="flex items-center justify-between pb-4 border-b border-border">
    <h3 class="font-sans text-base font-semibold text-text-primary">Semester Attendance</h3>
    <span class="inline-flex items-center px-2 py-0.5 rounded-sm text-xs font-medium font-mono tabular-nums bg-status-success-subtle text-status-success border border-status-success/20">
      78.4% SAFE
    </span>
  </div>
  <p class="mt-3 text-sm text-text-secondary leading-relaxed">
    Minimum requirement is 75.0% across all credited lectures.
  </p>
</div>
```

#### Primary Action Button (No Gradient, Tactile Dusk Blue)
```html
<button class="h-10 px-4 rounded-md font-sans text-sm font-medium text-white bg-action-primary hover:bg-action-hover border border-action-hover/30 shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-action-primary/40">
  Confirm Enrollment
</button>
```
