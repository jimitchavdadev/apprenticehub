# API and Integrations — ApprenticeHub: Practical Skill Verification (E05)

**Verification Status:** `VERIFIED (REMEDIATED)`

## 1. Endpoints
- `GET /api/health` — Returns service health and total submission count.
- `GET /api/apprentice/overview` — Returns summary metrics (`total_briefs`, `total_submissions`, `signed_off`, `pending_review`, `revision_needed`), briefs, and submissions.
- `POST /api/apprentice/briefs` — Creates a new `ProjectBrief` (`400` on invalid fields, `409` on duplicate `code`).
- `POST /api/apprentice/submissions` — Validates `briefId`, `apprenticeName`, and `artifactUrl` scheme, atomically increments `version` in a Prisma transaction, persists the submission, and enqueues a BullMQ `mentor-reviews` job. Returns `404` if `briefId` does not exist.
- `POST /api/apprentice/submissions/:id/assess` — Validates `rubricScore` (`0..100` integer) and `mentorFeedback` (2–500 chars), computes `signedOff = rubricScore >= brief.passScore`, updates submission, and returns `404` if missing.
- `DELETE /api/apprentice/submissions/:id` — Deletes a submission by ID (`404` if missing).
