# E2E Test Report — ApprenticeHub (E05)

## 1. Test Scope & Environment
- **Suite:** `frontend/e2e/apprenticehub.spec.ts` (Playwright Chromium headless shell)
- **Live Stack:** NestJS (`127.0.0.1:14505`), Nuxt 3 Nitro (`127.0.0.1:13505`), PostgreSQL 16 (`15905`), Redis 7 (`16805`)

## 2. Executed Scenarios
1. Loads dashboard at `1280x800` and verifies metrics & portfolio heading.
2. Submits `v1` and `v2` evidence for a unique apprentice; confirms version auto-increment (`v1` -> `v2`).
3. Attempts invalid `javascript:alert(1)` URL; verifies inline `role="alert"` rejection without network crash.
4. Assesses `v2` with failing score `65/80` and custom feedback; verifies `REVISION_NEEDED` status.
5. Re-assesses `v2` with passing score `94/80` and updated feedback; verifies `SIGNED_OFF` status.
6. Reloads page (`page.reload()`) and confirms `SIGNED_OFF`, `94/80`, and feedback persist in PostgreSQL.
7. Verifies zero horizontal overflow at `1280x800`, `768x1024`, and `390x844` with screenshots.
8. Deletes both E2E test submissions via UI `Delete` buttons; asserts zero console/page errors.

## 3. Execution Result (Post-Remediation)
- **Command:** `cd frontend && npx playwright test --reporter=list`
- **Result:** `1 passed (7.4s)` (test execution `4.2s`), `0` console errors, `0` page errors.
- **Evidence Artifacts:** `test-results/desktop-verified.png`, `test-results/tablet-verified.png`, `test-results/mobile-verified.png`.
