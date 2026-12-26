# ApprenticeHub — Practical Skill Verification Platform

ApprenticeHub manages competency project briefs, versioned portfolio submissions, mentor rubric scoring, revision cycles, and competency sign-off backed by PostgreSQL and Redis/BullMQ.

![Nuxt 3](https://img.shields.io/badge/Nuxt-3.15-00DC82?logo=nuxt.js&logoColor=white)
![NestJS](https://img.shields.io/badge/NestJS-10.4-E0234E?logo=nestjs&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-5.22-2D3748?logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-7%20%2B%20BullMQ-DC382D?logo=redis&logoColor=white)

## Table of Contents

- [Problem & Value Proposition](#problem--value-proposition)
- [Implemented Capabilities](#implemented-capabilities)
- [Screenshots & E2E Evidence](#screenshots--e2e-evidence)
- [System Architecture](#system-architecture)
- [Data Model & API](#data-model--api)
- [Project Structure](#project-structure)
- [Local Setup & Running](#local-setup--running)
- [Testing & Verification](#testing--verification)
- [Limitations & Roadmap](#limitations--roadmap)
- [Documentation Index](#documentation-index)

## Problem & Value Proposition

Apprenticeship and bootcamp evaluations break down when learners overwrite submissions without version history or mentors grade informally without pass-score thresholds. ApprenticeHub enforces atomic per-brief submission versioning (`v1`, `v2`, ...), validates artifact URLs, processes review notifications via BullMQ, and distinguishes `PENDING_REVIEW`, `REVISION_NEEDED`, and `SIGNED_OFF` states.

## Implemented Capabilities

- **Project Brief Management**: View competency briefs and create new briefs with duplicate-code conflict checks (`409`).
- **Transactional Versioned Submissions**: Automatically increments `version` per `(briefId, apprenticeName)` inside a Prisma transaction backed by a composite unique constraint.
- **Mentor Rubric Assessment**: Enter custom scores (`0–100`) and feedback; scores below `passScore` mark `REVISION_NEEDED` and allow re-assessment, while scores `>= passScore` grant `SIGNED_OFF`.
- **BullMQ Review Queue & Worker**: `MentorReviewProcessor` consumes `mentor-reviews` jobs asynchronously and records `reviewQueued` status without rolling back DB commits if Redis is unreachable.
- **Search & Status Filtering**: Filter submissions by apprentice name, brief code, or assessment status.

## Screenshots & E2E Evidence

| Screenshot | What It Demonstrates | Verification |
|---|---|---|
| `portfolio-assessment.png` | Desktop metrics, versioned submissions (`v1`, `v2`), custom score/feedback controls, and `SIGNED_OFF` state | `frontend/e2e/apprenticehub.spec.ts` |
| `mobile-dashboard.png` | Responsive mobile layout (`390x844`, zero horizontal overflow) | `frontend/e2e/apprenticehub.spec.ts` |

### Desktop Portfolio & Mentor Assessment Console
![ApprenticeHub Portfolio and Assessment Console](docs/assets/screenshots/portfolio-assessment.png)

### Responsive Mobile View (`390x844`)
![ApprenticeHub Mobile View](docs/assets/screenshots/mobile-dashboard.png)

## System Architecture

```mermaid
flowchart LR
    U["Apprentice / Mentor Browser"] --> FE["Nuxt 3 + Vue 3 UI (13505)"]
    FE -->|REST / JSON| API["NestJS 10 API + BullMQ Worker (14505)"]
    API --> PG["PostgreSQL 16 via Prisma (15905)"]
    API --> RD["Redis 7 Queue (16805)"]
```

## Data Model & API

### Prisma Models (`backend/prisma/schema.prisma`)
- `ProjectBrief`: `id`, `code` (unique), `title`, `competency`, `passScore` (default `80`).
- `Submission`: `id`, `apprenticeName`, `version`, `artifactUrl`, `rubricScore`, `mentorFeedback`, `signedOff`, `reviewQueued`, `assessedAt`, `createdAt`, `briefId` (FK cascade), `@@unique([briefId, apprenticeName, version])`.

### REST Endpoints
| Method | Path | Purpose |
|---|---|---|
| `GET` | `/api/health` | Service health and submission count |
| `GET` | `/api/apprentice/overview` | Aggregate metrics, project briefs, and submissions |
| `POST` | `/api/apprentice/briefs` | Create project brief (`409` on duplicate code) |
| `POST` | `/api/apprentice/submissions` | Validate URL scheme, increment version, enqueue BullMQ job (`404` on missing brief) |
| `POST` | `/api/apprentice/submissions/:id/assess` | Score (`0..100`) + feedback, compute `signedOff` (`404` if missing) |
| `DELETE` | `/api/apprentice/submissions/:id` | Delete submission (`404` if missing) |

## Project Structure

```text
apprenticehub/
├── backend/
│   ├── prisma/             # schema.prisma & seed.ts
│   ├── src/                # app.module.ts, assessment.{controller,dto,service}.ts, mentor-review.processor.ts
│   └── test/assessment.spec.ts
├── frontend/
│   ├── assets/apprentice.css
│   ├── components/         # SubmissionCard.vue, SubmissionForms.vue
│   ├── e2e/apprenticehub.spec.ts
│   ├── types/apprentice.ts
│   └── app.vue
├── docs/                   # Audit, security, quality & verification reports
├── docker-compose.yml
└── docker-compose.host.yml
```

## Local Setup & Running

1. **Start PostgreSQL (`15905`) and Redis (`16805`)**:
   ```bash
   cp .env.example .env
   docker compose -f docker-compose.yml -f docker-compose.host.yml up -d
   ```
2. **Setup & Run NestJS Backend (`14505`)**:
   ```bash
   set -a && source .env && set +a
   cd backend && npm install && npx prisma generate && npx prisma db push && npm run prisma:seed && npm run build && npm start
   ```
3. **Build & Run Nuxt 3 Frontend (`13505`)**:
   ```bash
   cd frontend && NUXT_TELEMETRY_DISABLED=1 npm install && npm run build && NITRO_PORT=13505 NITRO_HOST=127.0.0.1 node .output/server/index.mjs
   ```

## Testing & Verification

| Suite | Command | Verified Result |
|---|---|---|
| Backend Typecheck & Vitest | `cd backend && npm run lint && npm test -- --pool=vmThreads` | **3/3 passed** |
| Backend & Frontend Builds | `cd backend && npm run build` / `cd frontend && NUXT_TELEMETRY_DISABLED=1 npm run build` | **Passed** |
| Playwright E2E (live stack) | `cd frontend && npx playwright test --reporter=list` | **1/1 passed** (`0` console/page errors) |

## Limitations & Roadmap

- **No Authentication / RBAC**: Endpoints are unauthenticated in this local demonstration build; JWT authentication distinguishing apprentice and mentor roles is planned for production.
- **Artifact Binary Storage**: Artifacts are referenced by validated URIs (`https://`, `http://`, `minio://`, `s3://`, `git://`) rather than direct file uploads.

## Documentation Index

- [AUDIT_REPORT.md](docs/AUDIT_REPORT.md) | [FEATURE_VERIFICATION_MATRIX.md](docs/FEATURE_VERIFICATION_MATRIX.md) | [DEFECT_REGISTER.md](docs/DEFECT_REGISTER.md)
- [E2E_TEST_REPORT.md](docs/E2E_TEST_REPORT.md) | [SECURITY_AUDIT.md](docs/SECURITY_AUDIT.md) | [CODE_QUALITY_REPORT.md](docs/CODE_QUALITY_REPORT.md)
- [REMEDIATION_REPORT.md](docs/REMEDIATION_REPORT.md) | [FINAL_QUALITY_REPORT.md](docs/FINAL_QUALITY_REPORT.md) | [TESTING.md](TESTING.md)

## License

Copyright 2026 Jimit Chavda. Licensed under the [Apache License, Version 2.0](LICENSE).
