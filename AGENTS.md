# Repository Agent Guidelines

## Mandatory Documentation Maintenance Rule

> Whenever you add, modify, or remove any feature, route, dependency, environment variable, or deployment setting in this project, immediately update `PROJECT_DETAILS.md` (including the Changelog section and Last Updated date) in the same turn.

## Safety & Hygiene Rules

- Never commit or document real API keys, JWT secrets, passwords, demo credentials, Cloudflare account IDs, or personal emails in `PROJECT_DETAILS.md`, `README.md`, or any tracked file.
- Keep `LOGIN_DETAILS.txt`, `.env`, `node_modules/`, `database.sqlite`, `dist/`, `dist-server/`, `dist-worker/`, and `.wrangler/` excluded in `.gitignore`.
- Document only features, endpoints, tables, and environment variables verified directly in the repository source code.
