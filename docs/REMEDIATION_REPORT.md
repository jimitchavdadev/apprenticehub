# Remediation Report — ApprenticeHub (E05)

## 1. Summary of Changes
- **`backend/prisma/schema.prisma`**: Added `@@unique([briefId, apprenticeName, version])`, `@@index([briefId, signedOff])`, `onDelete: Cascade`, `reviewQueued`, `assessedAt`, and `createdAt`.
- **`backend/src/assessment.dto.ts`**: Added strict request parsers for submissions, assessments, and project briefs.
- **`backend/src/assessment.service.ts` & `assessment.controller.ts`**: Added transactional versioning, `404`/`409` handling, `POST /api/apprentice/briefs`, `DELETE /api/apprentice/submissions/:id`, and resilient BullMQ enqueueing.
- **`backend/src/mentor-review.processor.ts`**: Added BullMQ `@Processor('mentor-reviews')` worker.
- **`backend/test/assessment.spec.ts`**: Expanded unit/service tests from 1 to 3 comprehensive specs covering validation, versioning, revision vs sign-off, and `404`/`409` errors.
- **`frontend/`**: Decomposed `app.vue` into `SubmissionCard.vue`, `SubmissionForms.vue`, `types/apprentice.ts`, and `assets/apprentice.css`; replaced hardcoded `"Score 92"` with custom score/feedback inputs, `REVISION_NEEDED` state, search/status filters, brief creation, delete action, and responsive breakpoints.
- **`frontend/e2e/apprenticehub.spec.ts`**: Added full E2E verification across desktop, tablet, and mobile viewports.

## 2. Post-Remediation Verification
- `npm run lint` (`tsc --noEmit`): passed
- `npm test -- --pool=vmThreads`: `3 passed`
- `npm run build` (backend & Nuxt frontend): passed
- `npx playwright test --reporter=list`: `1 passed (7.4s)`
