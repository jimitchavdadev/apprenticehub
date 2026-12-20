# Technical Decisions — ApprenticeHub: Practical Skill Verification (E05)

**Verification Status:** `IMPLEMENTED AND VERIFIED`

## Recorded Architectural & Implementation Decisions
- Selected 7. Education & Knowledge Infrastructure stack (Verified: NestJS+Prisma+BullMQ+Nuxt 3, Vitest 1/1, Playwright 1/1, <1GB) for clean separation of concerns, reproducible local container setup, and automated verification.
- Local Docker networking uses `docker-compose.host.yml` alongside `docker-compose.yml` on hosts where bridge `veth` creation is restricted.
