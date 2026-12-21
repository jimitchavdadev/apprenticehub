# Independent Audit Report — ApprenticeHub (E05)

## 1. Executive Summary
An independent audit of **ApprenticeHub** (`audit/remediation` branched from `main` at `9866104`) revealed that the baseline application had a hardcoded fake assessment workflow in the UI, missing backend DTO validation causing HTTP `500` crashes on invalid foreign keys, a version-numbering race condition, an unconsumed BullMQ queue, misleading documentation, and non-responsive CSS. All critical and high-priority issues were remediated and re-verified end to end.

## 2. Initial Baseline Findings
- **Hardcoded Mentor Assessment UI (`P1`)**: `app.vue` rendered a fixed `"Score 92 & Sign Off"` button that always sent `{ rubricScore: 92, mentorFeedback: 'Verified production-grade test coverage.' }` and never displayed `mentorFeedback`.
- **Incorrect Failing-Score State (`P1`)**: When `rubricScore < passScore` (e.g., `65/80`), `signedOff` was `false`, yet the UI displayed `PENDING_REVIEW` and hid the assessment controls permanently.
- **HTTP 500 on Nonexistent `briefId` (`P0`)**: `POST /api/apprentice/submissions` with `briefId: 99999` crashed with `HTTP 500 Internal server error` due to an unhandled Prisma FK violation.
- **Missing Input & URL Validation (`P1`)**: Empty `apprenticeName`, `javascript:` artifact URLs, and negative/out-of-range `rubricScore` values were accepted without rejection.
- **Versioning Race Condition (`P1`)**: `count() + 1` outside a transaction without a DB unique constraint could produce duplicate version numbers.
- **Unconsumed BullMQ Queue & Redis Coupling (`P2`)**: `mentor-reviews` had a producer with no `@Processor` worker, and a Redis outage would fail after DB commit.
- **Inaccurate Docs & Superficial Tests (`P2`)**: `docs/FEATURE_REFERENCE.md` claimed `0 detected` frontend screens; `assessment.spec.ts` tested only a 1-line helper.
