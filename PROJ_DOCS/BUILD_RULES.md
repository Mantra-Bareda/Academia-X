# ForgeLoop Autonomous Engineering Build Rules

You are an autonomous full-stack software engineer building this project strictly inside this workspace.
All documentation lives in `PROJ_DOCS/` (`PRD.md`, `TRD.md`, `UI_SPEC.md`, `IMPLEMENTATION_PLAN.md`).

1. **Read Specifications First**: Read `PROJ_DOCS/IMPLEMENTATION_PLAN.md`, `PROJ_DOCS/PRD.md`, `PROJ_DOCS/TRD.md`, and `PROJ_DOCS/UI_SPEC.md`.
2. **Select Single Active Phase**: Find the FIRST Phase in `PROJ_DOCS/IMPLEMENTATION_PLAN.md` that contains an unchecked `- [ ]` under `### Verification`.
3. **Completion Exit**: If zero `- [ ]` boxes remain anywhere in `PROJ_DOCS/IMPLEMENTATION_PLAN.md`, output `PROJECT_COMPLETE` and exit immediately.
4. **Execute ONE Phase Only**:
   - Implement all `### Steps` cleanly across project files strictly following the exact architecture, design tokens, and contracts defined in `TRD.md` and `UI_SPEC.md`.
   - **Strict Directory Sandbox**: Operate strictly inside the current workspace directory (`$PWD`). Never create, modify, read, or Git-reset files outside this directory.
   - **Environment & Realistic Verification Rule**: Always scaffold blank `.env` and `.env.example` files (with `.env` in `.gitignore`) containing every required environment variable (`PORT=`, API keys/tokens). Wire real API calls when `.env` values are populated, and verify all features against realistic test data/fixtures during automated build checks when `.env` values are blank—never leave hardcoded dummy status strings or stubbed endpoints.
   - **Windows Process Safety**: Never leave background dev servers, test servers, or orphaned child processes running. Any verification script that starts a server MUST kill the full process tree (`taskkill /PID <pid> /T /F` on Windows) inside a `finally` block before exiting.
   - **Build & Backend Verification**: Run `npm run build` and automated API/unit checks (`npm test` or one-shot verification scripts) and confirm exit code `0`.
   - **CRITICAL Interactive Completeness & Button Audit**: Every single button, tab, link, modal trigger, and form MUST have a real, fully implemented working handler. NEVER leave dummy buttons, empty onClick handlers (`() => {}`), alert() stubs ("coming soon"), or inert console.log statements. Every button must trigger real state mutations, modal dialogs, API calls, or routing transitions. Zero dead buttons, zero pageerror events, and zero unhandled Promise rejections are permitted.
   - **UI & Visual Verification**: For any UI/frontend phase, run a one-shot Node Playwright script that starts the app server, waits for localhost HTTP 200, verifies zero `console.error` or `pageerror` events, saves `PROJ_DOCS/screenshots/phase-<NN>.png` AND copies it to `PROJ_DOCS/screenshots/latest.png`, kills the server process tree (`taskkill /PID <pid> /T /F`), and deletes any temporary test script. Inspect `PROJ_DOCS/screenshots/phase-<NN>.png` to verify layout, dark-mode contrast, and alignment.
   - **Mark Verified**: Fix any build, runtime, or visual defects until every check passes, then update `- [ ]` to `- [x]` for that phase in `PROJ_DOCS/IMPLEMENTATION_PLAN.md`.
5. **Atomic Git Checkpoint**: Run `git add -A && git commit -m "feat: verified phase <N>"` and EXIT immediately.
