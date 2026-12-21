# Feature Reference — ApprenticeHub: Practical Skill Verification (E05)

**Verification Status:** `VERIFIED (REMEDIATED)`

| Component | Count / Status | Reference |
|---|---|---|
| Backend Endpoints | 6 active (`health`, `overview`, `briefs`, `submissions`, `assess`, `delete`) | `API_AND_INTEGRATIONS.md` |
| Data Models / Tables | 2 (`ProjectBrief`, `Submission` with unique `(briefId, apprenticeName, version)`) | `DATABASE_AND_DATA_MODEL.md` |
| Frontend Entry / Components | 3 (`app.vue`, `SubmissionCard.vue`, `SubmissionForms.vue`) | `FRONTEND_AND_USER_EXPERIENCE.md` |
| Automated Test Files | 2 (`backend/test/assessment.spec.ts`, `frontend/e2e/apprenticehub.spec.ts`) | `TESTING_AND_QUALITY.md` |
| Overall Status | `DEMONSTRATION READY` | `FINAL_QUALITY_REPORT.md` |
