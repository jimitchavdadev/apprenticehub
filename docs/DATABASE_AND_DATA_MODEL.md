# Database and Data Model — ApprenticeHub: Practical Skill Verification (E05)

**Verification Status:** `IMPLEMENTED AND VERIFIED`

## 1. Database Technology
- Infrastructure images: postgres:16-alpine, redis:7-alpine

## 2. Detected Entities / Tables
- `ProjectBrief`
- `Submission`

## 3. Entity Relationship Diagram
```mermaid
erDiagram
    ProjectBrief {
        int id PK
    }
    Submission {
        int id PK
    }
```

## 4. Migrations & Seed Data
- Schema creation and seed data are executed during service startup or via project migration commands documented in `DEVELOPMENT_AND_SETUP.md`.
