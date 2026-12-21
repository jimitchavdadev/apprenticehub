# Security Audit — ApprenticeHub (E05)

## 1. Verified Controls
- **Input & URL Scheme Validation:** `assessment.dto.ts` restricts `artifactUrl` to `https://`, `http://`, `minio://`, `s3://`, or `git://` (blocking `javascript:` / `data:` URI injection), enforces integer bounds (`0..100`) on `rubricScore`, and trims/bounds string lengths.
- **SQL Injection Prevention:** All queries use Prisma ORM parameterized queries.
- **CORS Hardening:** `main.ts` restricts origins via `CORS_ORIGINS` env configuration.
- **XSS Prevention:** Vue template interpolation escapes output; `v-html` is never used.

## 2. Unresolved Risks / Scope Limitations
- **No Authentication or RBAC (APP-009):** Write endpoints (`/submissions`, `/assess`, `/briefs`, `DELETE`) are unauthenticated. Production deployment requires JWT/session auth enforcing `apprentice` vs `mentor` roles.
