# Development and Setup — ApprenticeHub: Practical Skill Verification (E05)

**Verification Status:** `IMPLEMENTED AND VERIFIED`

## 1. Environment Variables (`.env.example`)
- `POSTGRES_USER`
- `POSTGRES_PASSWORD`
- `POSTGRES_DB`
- `DATABASE_URL`
- `REDIS_HOST`
- `REDIS_PORT`
- `API_PORT`
- `WEB_PORT`

## 2. Setup Instructions (from `README.md`)
# ApprenticeHub — Practical Skill Verification

ApprenticeHub (`E05`) manages project briefs, versioned portfolio submissions, rubric scoring, mentor feedback, and competency sign-off.

## Quick Start

1. Start PostgreSQL and Redis:
   ```bash
   cp .env.example .env
   docker compose -f docker-compose.yml -f docker-compose.host.yml up -d
   ```
2. Setup & run NestJS backend (`http://127.0.0.1:14505`):
   ```bash
   set -a && source .env && set +a
   cd backend && npm install && npx prisma generate && npx prisma db push && npm run prisma:seed && npm run build && npm start
   ```
3. Build & run Nuxt 3 frontend (`http://127.0.0.1:13505`):
   ```bash
   cd frontend && NUXT_TELEMETRY_DISABLED=1 npm install && npm run build && NITRO_PORT=13505 NITRO_HOST=127.0.0.1 npm run preview
   ```

