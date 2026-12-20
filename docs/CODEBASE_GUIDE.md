# Codebase Guide — ApprenticeHub: Practical Skill Verification (E05)

**Verification Status:** `IMPLEMENTED AND VERIFIED`

## 1. Directory & File Inventory
Total tracked source/config files (excluding `node_modules`, `.next`, `.git`, build caches): **28**

```text
.env
.env.example
.gitignore
CHANGELOG.md
PROJECT_STATUS.md
README.md
TESTING.md
docker-compose.host.yml
docker-compose.yml
backend/nest-cli.json
backend/package-lock.json
backend/package.json
backend/tsconfig.build.json
backend/tsconfig.json
backend/prisma/schema.prisma
backend/prisma/seed.ts
backend/src/app.module.ts
backend/src/assessment.controller.ts
backend/src/assessment.service.ts
backend/src/main.ts
backend/src/prisma.module.ts
backend/test/assessment.spec.ts
frontend/app.vue
frontend/nuxt.config.ts
frontend/package-lock.json
frontend/package.json
frontend/playwright.config.ts
frontend/e2e/apprenticehub.spec.ts
```

## 2. Entry Points & Key Files
- **Frontend entry/pages:**
- None detected in static file scan.
- **Test suites:**
- `backend/test/assessment.spec.ts`
- `frontend/e2e/apprenticehub.spec.ts`

## 3. Dependency Management
- **Backend packages:** @nestjs/bullmq, @nestjs/cli, @nestjs/common, @nestjs/core, @nestjs/platform-express, @prisma/client, @types/node, bullmq, prisma, reflect-metadata, rxjs, tsx, typescript, vitest
- **Frontend packages:** @playwright/test, nuxt, typescript, vue
