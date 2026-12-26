# ApprenticeHub — Testing Guide

- Backend Typecheck, Vitest & Build:
  `cd backend && npm run lint && npm test -- --pool=vmThreads && npm run build` (`3 passed`)
- Frontend Build & E2E (against live NestJS `14505`, Nuxt 3 `13505`, PostgreSQL `15905`, Redis `16805`):
  `cd frontend && NUXT_TELEMETRY_DISABLED=1 npm run build && npx playwright test --reporter=list` (`1 passed`)
