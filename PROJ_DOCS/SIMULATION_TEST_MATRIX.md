# Simulation Test Matrix & API Contract Specification: AcademiaX AI

## 1. Overview & Scope
This document specifies the end-to-end simulation test matrix and external API integration contracts for **AcademiaX AI** (Intelligent College Management & Personalized Learning Platform). It establishes exhaustive test cases spanning **Happy Path**, **Boundary / Edge Cases**, and **Network / API Failure Handling** across all 4 roles (**Student**, **Faculty**, **Head of Department (HOD)**, **Administrator**) and the **7 Core USPs**, paired with concrete external API contracts for detected third-party services.

---

## 2. External API Contracts

### 2.1 Telegram Bot API Contract (`TELEGRAM_BOT_TOKEN`)
Used for institutional notification broadcasts, student attendance shortage alerts (<75%), and faculty doubt escalation queues.

- **Base URL**: `https://api.telegram.org/bot<TELEGRAM_BOT_TOKEN>`
- **Endpoint**: `POST /sendMessage`
- **Headers**: `Content-Type: application/json`
- **Request Payload**:
  ```json
  {
    "chat_id": "@academiax_alerts",
    "text": "<b>[AcademiaX Alert] Shortage Warning:</b>\nStudent Aryan Sharma (25ENG3CAI1025) has dropped to <b>72.4%</b> in CS501. 2 consecutive classes required to reach 75%.",
    "parse_mode": "HTML",
    "disable_notification": false
  }
  ```
- **Rate Limits & Constraints**:
  - Max text length: `4,096` UTF-8 characters after entity parsing.
  - Rate ceiling: `1 msg/sec` per single chat; `20 msgs/min` per group; `30 msgs/sec` bulk across chats.
- **Success Response (`200 OK`)**:
  ```json
  {
    "ok": true,
    "result": {
      "message_id": 10482,
      "date": 1763376000,
      "chat": { "id": -100192837465, "title": "AcademiaX CSE Channel", "type": "channel" },
      "text": "[AcademiaX Alert] Shortage Warning: ..."
    }
  }
  ```
- **Error Handling & Failure Modes**:
  - `400 Bad Request`: "Bad Request: message is too long" (mitigated by text chunking at 4,000 chars); "Bad Request: chat not found".
  - `401 Unauthorized`: "Unauthorized" (invalid or missing `TELEGRAM_BOT_TOKEN`; system gracefully falls back to in-app noticeboard).
  - `429 Too Many Requests`: `{"ok": false, "error_code": 429, "description": "Too Many Requests: retry after 6", "parameters": {"retry_after": 6}}` (honor `retry_after` seconds with exponential backoff).

---

### 2.2 Stripe API Contract (`STRIPE_SECRET_KEY`)
Used for semester tuition, examination fee payments (`₹` INR), and condonation fee collection.

- **Base URL**: `https://api.stripe.com/v1`
- **Endpoint**: `POST /checkout/sessions`
- **Headers**:
  - `Authorization: Bearer <STRIPE_SECRET_KEY>`
  - `Content-Type: application/x-www-form-urlencoded`
  - `Idempotency-Key: <UUID>`
- **Request Parameters**:
  ```
  payment_method_types[0]=card
  mode=payment
  customer_email=aryan.sharma@college.ac.in
  client_reference_id=STU_25ENG3CAI1025_FEES_SEM5
  line_items[0][price_data][currency]=inr
  line_items[0][price_data][product_data][name]=B.Tech AI Semester V Tuition Fee
  line_items[0][price_data][unit_amount]=4500000
  line_items[0][quantity]=1
  success_url=http://localhost:3000/student/fees?session_id={CHECKOUT_SESSION_ID}&status=success
  cancel_url=http://localhost:3000/student/fees?status=cancelled
  ```
- **Webhook Endpoint**: `POST /api/webhooks/stripe`
  - Event: `checkout.session.completed`
  - Verification: `stripe.webhooks.constructEvent(payload, sig, endpointSecret)`
- **Rate Limits & Constraints**:
  - Live global limit: `100 req/sec`; Sandbox: `25 req/sec`.
  - Amount in smallest currency unit (`4500000` paise = `₹45,000.00`).
- **Error Handling & Failure Modes**:
  - `400 Bad Request`: Invalid currency or missing parameter.
  - `401 Unauthorized`: Bad `STRIPE_SECRET_KEY` (system falls back to offline challan / mock receipt).
  - `429 Too Many Requests`: `Stripe-Rate-Limited-Reason` header (`global-rate`, `endpoint-rate`).

---

### 2.3 OpenAI API Contract (`OPENAI_API_KEY`)
Used for AI Assignment Evaluator Workbench (split-screen rubric scoring) and Bloom's Taxonomy Matrix generation.

- **Base URL**: `https://api.openai.com/v1`
- **Endpoint**: `POST /chat/completions`
- **Headers**:
  - `Authorization: Bearer <OPENAI_API_KEY>`
  - `Content-Type: application/json`
- **Request Payload (Structured Outputs)**:
  ```json
  {
    "model": "gpt-4o-mini",
    "temperature": 0.2,
    "response_format": {
      "type": "json_schema",
      "json_schema": {
        "name": "assignment_evaluation",
        "strict": true,
        "schema": {
          "type": "object",
          "properties": {
            "overallScore": { "type": "number" },
            "maxScore": { "type": "number" },
            "rubricBreakdown": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "criterion": { "type": "string" },
                  "suggestedMarks": { "type": "number" },
                  "maxMarks": { "type": "number" },
                  "evidence": { "type": "string" },
                  "feedback": { "type": "string" }
                },
                "required": ["criterion", "suggestedMarks", "maxMarks", "evidence", "feedback"],
                "additionalProperties": false
              }
            },
            "codeQualityFlags": { "type": "array", "items": { "type": "string" } },
            "plagiarismSimilarityScore": { "type": "number" }
          },
          "required": ["overallScore", "maxScore", "rubricBreakdown", "codeQualityFlags", "plagiarismSimilarityScore"],
          "additionalProperties": false
        }
      }
    },
    "messages": [
      { "role": "system", "content": "You are a university engineering evaluator..." },
      { "role": "user", "content": "Evaluate submission..." }
    ]
  }
  ```
- **Error Handling & Failure Modes**:
  - `401 Unauthorized`: Key missing or revoked -> Fallback to `mockAIGenerator.ts`.
  - `429 RateLimitError`: Insufficient quota or rate limit -> Fallback to `mockAIGenerator.ts`.
  - `500/503 Service Unavailable`: Seamless retry with exponential backoff, then deterministic fallback.

---

### 2.4 Google Gemini API Contract (`GEMINI_API_KEY`)
Used for Personal AI Tutor, Closed-Loop Recovery Study Packs, and Smart Doubt Resolution.

- **Base URL**: `https://generativelanguage.googleapis.com/v1beta`
- **Endpoint**: `POST /models/gemini-2.5-flash:generateContent?key=<GEMINI_API_KEY>`
- **Headers**: `Content-Type: application/json`
- **Request Payload**:
  ```json
  {
    "contents": [{
      "parts": [{
        "text": "Context: Syllabus Unit 3 Deep Learning. Question: Explain gradient descent."
      }]
    }],
    "generationConfig": {
      "responseMimeType": "application/json",
      "responseSchema": {
        "type": "OBJECT",
        "properties": {
          "answerMarkdown": { "type": "STRING" },
          "provenancePills": {
            "type": "ARRAY",
            "items": {
              "type": "OBJECT",
              "properties": {
                "unit": { "type": "STRING" },
                "source": { "type": "STRING" },
                "pageOrSection": { "type": "STRING" }
              },
              "required": ["unit", "source", "pageOrSection"]
            }
          },
          "practiceQuestions": {
            "type": "ARRAY",
            "items": { "type": "STRING" }
          }
        },
        "required": ["answerMarkdown", "provenancePills", "practiceQuestions"]
      }
    }
  }
  ```
- **Error Handling & Fallback**:
  - When `GEMINI_API_KEY` is blank or invalid, `mockAIGenerator.ts` generates structured academic output instantly.

---

## 3. Comprehensive Simulation Test Matrix

| Test ID | Module / USP | Scenario Type | Input / Precondition | Execution Step | Expected Output / Behavior | Edge Case / Failure Mode | Verification Method |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **AUTH-01** | RBAC Auth | Happy Path | Valid Student credentials (`aryan@college.ac.in`, `Pass123!`) | `POST /api/auth/login` | HTTP 200, JWT returned, redirects to `/student/overview` | Expired token | Automated API test + UI redirect check |
| **AUTH-02** | RBAC Auth | Boundary | Role privilege escalation attempt | Student token calling `POST /api/admin/policies` | HTTP 403 Forbidden with `{ "error": "FORBIDDEN_ROLE" }` | Tampered JWT payload | Verify HTTP 403 status code |
| **AUTH-03** | RBAC Auth | Error Handling | Invalid credentials (wrong password) | `POST /api/auth/login` with bad password | HTTP 401 Unauthorized with descriptive error | Brute-force requests | Verify rate limit lock after 5 attempts |
| **STU-01** | Telemetry (USP 1) | Happy Path | Attendance drops below 75% (`72.4%` in CS501) | Student opens `/student/attendance` | Persistent shortage banner renders; "Generate Recovery Pack" active | Attendance exactly 75.0% | UI renders `CONDONATION` status badge |
| **STU-02** | Telemetry (USP 1) | Boundary | Attendance exactly 75.0% (threshold boundary) | 15 attended out of 20 lectures | Status marked `SAFE`; no detention warning triggered | Floating point precision issues | Ensure `15/20 = 75.0%` is treated as SAFE |
| **STU-03** | Telemetry (USP 1) | Happy Path | Click "Generate Recovery Study Pack" | Student triggers button for CS501 Unit 2 | Synthesizes 5-min notes, formulas, and 5 revision questions | AI API key absent | Returns structured mock pack in <300ms |
| **STU-04** | Fees & INR | Happy Path | Student pays semester fee | `POST /api/students/fees/pay` (`₹45,000`) | Stripe session created / receipt generated with `₹` format | Zero or negative fee value | Validation rejection (400 Bad Request) |
| **STU-05** | Provenance (USP 2) | Happy Path | Student asks AI Tutor a syllabus question | Query on "Backpropagation in Unit 3" | AI answer displays clickable Provenance Pill citing Prof. Verma notes | Material not indexed | Shows "General AI Knowledge" fallback pill |
| **FAC-01** | Fast Attendance | Happy Path | Faculty marks 40 students in CS501 | Click "Mark All Present", toggle 3 absent, Submit | Attendance logs inserted; shortage counters update live | Double submit on same date | Returns HTTP 409 ATTENDANCE_EXISTS |
| **FAC-02** | Provenance (USP 2) | Happy Path | Faculty uploads Unit 4 PDF with Index toggle | Upload file with toggle `approve_for_ai = true` | DB sets `is_indexed_for_ai = 1`; available to AI Tutor | Corrupt or empty PDF | Rejects with 400 "Invalid file format" |
| **FAC-03** | Evaluator (USP 3) | Happy Path | Faculty reviews assignment submission | Open Split-Screen Rubric Workbench for Aryan | Left: submission highlights; Right: criteria AI scores + Accept/Override | Extreme length submission | Splits text into chunks; preserves rubric card |
| **FAC-04** | Evaluator (USP 3) | Boundary | Faculty overrides AI mark from 8/10 to 10/10 | Change criterion mark and click Save | Final marks recorded with `faculty_override = true` | Mark > maxMarks | Validation rejects mark exceeding ceiling |
| **FAC-05** | Bloom Matrix (USP 4)| Happy Path | Faculty configures 50-mark exam matrix | Set Unit 1-4 marks across L1-L4 totaling 50 | Syncs 3 tabs: Question Paper, Marking Scheme, Model Answer | Mark sum = 48/50 (Imbalance) | Builder disables Generate until sum = 50 |
| **HOD-01** | Risk Radar (USP 6) | Happy Path | HOD views department analytics | Open `/hod/overview` | Renders Radar sorted by composite risk score; 14 at-risk students | Division by zero on 0 tests | Defaults to 100% attendance if lectures = 0 |
| **HOD-02** | Risk Radar (USP 6) | Happy Path | HOD opens Student Trajectory Drawer | Click student row on Risk Radar | Slide-over opens with attendance velocity (-8%) and intervention form | No prior logs | Displays empty state with "Log First Session" |
| **DOUBT-01**| Doubt Pipe (USP 5) | Happy Path | Student posts doubt in CS501 | `POST /api/doubts` | Doubt created in `AI_DRAFTED` state with instant grounded draft | Duplicate doubt exists | Suggests related Class FAQ solution |
| **DOUBT-02**| Doubt Pipe (USP 5) | Happy Path | Student escalates doubt to faculty | Click "Escalate to Faculty" | State transitions to `ESCALATED`; appears in faculty queue | Student escalates twice | Button disabled; state remains ESCALATED |
| **DOUBT-03**| Doubt Pipe (USP 5) | Happy Path | Faculty verifies & publishes to FAQ | Faculty edits draft, clicks "Verify & Publish" | State becomes `VERIFIED`; appended to public Class FAQ tab | Empty answer field | Rejects empty verification submission |
| **ADM-01** | Admin Console | Happy Path | Admin uploads student CSV roster | Drag-and-drop 50-row CSV file | Schema parsed, preview shown, 50 student records inserted | Malformed CSV columns | Highlights invalid rows with line numbers |
| **ADM-02** | Policy Rules | Boundary | Admin adjusts condonation threshold | Change condonation floor to 60% | Policies updated; student status recalculations reflect 60% | Condonation floor > threshold | Rejects with "Floor cannot exceed threshold" |
| **ADM-03** | Broadcast | Happy Path | Admin sends Telegram alert broadcast | Create notification with `priority = URGENT` | In-app noticeboard updated + Telegram bot dispatches broadcast | Telegram API 429 rate limit | Queue delays with `retry_after` backoff |
| **AI-NET-01**| Resilient AI | Error Handling | Network down / API key quota exhausted | Trigger AI Notes Generator | System catches error, serves structured deterministic fallback | Live key configured | Uses live API with 3-retry backoff |
| **UI-THEME-01**| Dual Theme | Happy Path | Toggle Dark to Light mode in header | Click theme toggle button | `[data-theme="light"]` applied; `#F4F5F7` background; preserved | Browser refresh | Theme restored from `localStorage` |
| **UI-CTRL-K** | Command Bar (USP 7)| Happy Path | Press `Ctrl+K` from any screen | Press `Ctrl+K` | Command palette opens; typing filters students, courses, AI tools | Esc key pressed | Command palette closes smoothly |

---

## 4. Automation & Verification Commands
- **Unit & Contract Tests**: `npm run test` (verifies all Express routes, Zod validations, and mock fallback structures).
- **TypeScript Typecheck**: `npx tsc --noEmit` (ensures zero typing mismatches across backend and frontend).
- **Playwright Visual Verification**: `node scripts/verify-ui.js` (starts dev server, navigates all 4 dashboards, captures `PROJ_DOCS/screenshots/phase-<NN>.png` and `latest.png`, ensures 0 console errors, cleanly executes Windows process cleanup).
