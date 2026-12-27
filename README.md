# AcademiaX — Intelligent Institutional ERP & AI Learning Platform

**AcademiaX** is a full-stack College Management and AI-Powered Learning Platform designed for Indian engineering institutions. It unifies institutional administration (AICTE attendance tracking, continuous internal evaluation, dynamic fee ledgers, placements, and NBA/NAAC Outcome-Based Education) with syllabus-grounded AI study tools, automated grading, and predictive student retention alerts.

### Live Deployment (Cloudflare)
- **Frontend (Cloudflare Pages):** `https://academia-x.pages.dev` *(auto-deployed from `main`)*
- **Backend API (Cloudflare Workers + Durable Objects SQLite):** `https://academia-x-api.academiax.workers.dev` ([Health Check](https://academia-x-api.academiax.workers.dev/api/health))

---

## Key Features & USPs

- **Multi-Role RBAC Portals:** Dedicated dashboards and permissions for **Students**, **Faculty**, **Heads of Department (HOD)**, **Administrators**, **Training & Placement Officers (TPO)**, and **Finance/Welfare Staff**.
- **Multi-Provider AI Engine with Dynamic Model Fallback:** Supports `OPENAI_API_KEY` and `GROQ_API` (Groq fallback), dynamically discovers available chat models via `/models`, automatically falls back across models/providers on rate limits (`429`) or errors, and surfaces clear errors in the UI if all providers fail.
- **AI Study Hub & Governance:**
  - **Syllabus-Locked Doubt Solving:** Bound strictly to course syllabus via system prompts, enforcing a **3 doubts/minute** rate limit.
  - **Topic-Wise AI Notes:** Students can generate structured notes once per unit (saved permanently in SQLite for editing); faculty can generate up to **3 times/unit/day** with **Draft / Publish** version control.
  - **Daily Practice Quizzes:** 10 hard MCQs per unit per day with persisted attempts and explanations.
  - **KaTeX & Markdown Rendering:** Full LaTeX math and code block support across notes, doubts, and tests.
- **Assessments & Subject-Aware AI Grading:** Faculty can create MCQ and Written Q&A tests; MCQs auto-grade immediately while written responses are evaluated against faculty model answers (strict on spelling for language courses, focused on logic for technical courses).
- **Attendance & In-Place Editing:** Faculty batch attendance register with duplicate-submission protection and atomic **Edit Attendance** mode, paired with AICTE 75% / 65% condonation tracking and AI Recovery Study Packs.
- **Dynamic Multi-Head Fee Ledger:** Automatically calculates tuition, lab, transport route, and hostel/mess fees based on each student's opted services, with downloadable PDF receipts.
- **TPO & Dual-Pillar Resume Audit:** Placement drive management with CGPA/backlog filtering and a **1/day** student resume audit scoring both design and technical content.
- **Shamir's (3, 5) Exam Paper Vault, OBE Attainment & Retention Radar:** Multi-official quorum exam decryption, automated CO-PO attainment calculation, predictive dropout risk scoring, and closed-loop QR emergency relief vouchers.

---

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons, KaTeX
- **Backend:** Node.js, Express, TypeScript, Zod, JWT (`jsonwebtoken`), `bcryptjs`, PDFKit, `qrcode`
- **Database:** SQLite (`better-sqlite3` with WAL mode locally; Cloudflare Durable Objects `ctx.storage.sql` in production)
- **AI Integration:** OpenAI-compatible & Groq REST APIs with dynamic `/models` discovery and fallback
- **Deployment:** Cloudflare Pages (frontend SPA) & Cloudflare Workers + Wrangler (backend API)
- **Testing:** Playwright headless browser E2E & API integration suites

---

## Setup & Running Locally

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and add your keys:
```env
PORT=3000
JWT_SECRET=your-secret-key-min-32-chars
OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxxxxxxxxxxxxx
OPENAI_BASE_URL=https://api.openai.com/v1
GROQ_API=gsk_xxxxxxxxxxxxxxxxxxxxxxxx
GROQ_BASE_URL=https://api.groq.com/openai/v1
DATABASE_URL=sqlite:./data/academia_x.db
```
*(No model name is needed in `.env` — the AI engine automatically discovers and routes across available chat models.)*

### 3. Seed Demo Data & Build
```bash
npm run db:seed
npm run build
```

### 4. Start the Application
- **Production Mode (Recommended for Demo):**
  ```bash
  npm start
  ```
  Open `http://localhost:3000` in your browser.
- **Development Mode (Hot Reload):**
  ```bash
  npm run dev
  ```
  Open `http://localhost:5173`.

---

## Verification & Testing

- **Full Integration Master Suite (All 12 Phases):**
  ```bash
  npx tsx scripts/run_all_phases_master_test.ts
  ```
- **AI Multi-Provider & Model Fallback Test:**
  ```bash
  npx tsx scripts/test_ai_fallback.ts
  ```
- **Live Playwright UI Verification:**
  ```bash
  npx tsx scripts/verify_all_pages_live.ts
  ```

---

## Documentation & Cloudflare Architecture

For the full verified API/feature inventory, Cloudflare Workers + Durable Objects SQLite backend details, Cloudflare Pages deployment configuration, RBAC permission matrix, environment variable table, and changelog, see [`PROJECT_DETAILS.md`](./PROJECT_DETAILS.md).
