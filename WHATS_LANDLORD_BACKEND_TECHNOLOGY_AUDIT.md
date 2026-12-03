# WHATS LANDLORD – BACKEND TECHNOLOGY VERIFICATION & ARCHITECTURE AUDIT

**Project:** WhatsLandlord (`whatslandlordapp`)  
**Date:** 2026-11-27  
**Mode:** STRICT READ-ONLY  TECHNOLOGY VERIFICATION (No code, packages, or folders created/modified)

---

## 1. Existing Project Technology Audit (Phases 0 & 1)

### 1.1 Git & Workspace Safety (Verified Facts)
- **Root Directory (`property-app/`):** Not a Git repository.
- **App Repository (`property-app/expo/`):** Local Git repository on branch `master`, single initial commit `9f97198` (`Divyansh Pal`, `Wed Oct 28 14:07:33 2026 +0530`), with **no remote (`origin`) configured**.
- **Conflict / Merge / Rebase State:** None (`MERGE_HEAD`, `REBASE_HEAD`, `CHERRY_PICK_HEAD` all `False`).
- **Working Tree:** `13` modified/deleted tracked files (`app.json`, `package.json`, `package-lock.json`, `tsconfig.json`, `src/app/_layout.tsx`, `src/app/index.tsx`, `src/components/themed-text.tsx`, `src/constants/theme.ts`, `src/global.css`, `src/hooks/use-color-scheme.web.ts`, deleted `explore.tsx`, `app-tabs.tsx`, `app-tabs.web.tsx`) plus untracked `src/`, `assets/`, and audit reports.

### 1.2 Verified Frontend Stack & Dependencies (`expo/package.json`, `app.json`, `tsconfig.json`)
- **Core Runtime:** `expo` `~58.0.20`, `expo-router` `~58.0.27`, `react` `19.3.0`, `react-dom` `19.3.0`, `react-native` `^0.88.1`, `react-native-web` `~0.21.4`, `typescript` `~6.0.3` (`"strict": true`).
- **Styling & UI:** `nativewind` `^4.1.23`, `tailwindcss` `^3.4.17`, `@expo/vector-icons` `^15.1.1`, `react-native-reanimated` `4.7.1`, `react-native-safe-area-context` `~5.10.1`.
- **Expo Config (`app.json`):** `web.output: "server"`, `experiments.typedRoutes: true`, `experiments.reactCompiler: true`, `android.package: "com.whatslandlord.app"`, `extra.eas.projectId: "c7a86351-41cc-4c5d-8379-4f1c7b8eecc3"`.
- **State & Local Persistence:** Custom pub/sub stores (`pmStore.ts`, `roleStore.ts`, `drawerStore.ts`, `invoicesStore.ts`, `ledgerStore.ts`, `paymentsStore.ts`) + `@react-native-async-storage/async-storage` `2.2.0` (5 keys: `@wll_pm_store_v1`, `@whatslandlord_payments_records_v1`, `@whatslandlord_collection_profile_v1`, `@whatslandlord_collection_auth_token_v1`, `whatslandlord_tenant_lang`).
- **Documents & PDF:** `expo-print` `~58.0.8` and `expo-sharing` `~58.0.21` (`src/utils/pdfGenerator.ts`). **No** `expo-document-picker` or `expo-image-picker` installed.
- **API / Env / Auth / Push / Payments (Verified Gaps):**
  - **Zero** `fetch(` calls, `axios`, or `EXPO_PUBLIC_*` environment variables in `expo/src/` (only `process.env.EXPO_OS` in `external-link.tsx:14`).
  - **Zero** `expo-secure-store`, `expo-notifications`, `@stripe/stripe-react-native`, or Plaid SDKs installed.
  - Auth is mocked (`login.tsx:131-168`), with hardcoded password backdoors in `collectionProfileService.ts:248-250` (`'password123'`, `'admin123'`, `'collection123'`) and a demo string `dbEngine: 'MySQL (Prisma)'` (`collectionProfileService.ts:36`).

---

## 2. Backend Framework Comparison (Phase 2)

All three run on Node.js + TypeScript, sharing the same language/types ecosystem as the Expo TypeScript frontend (`expo/src/types/index.ts`).

| Criterion | NestJS + TypeScript | Node.js + Express + TypeScript | Fastify + TypeScript |
|---|---|---|---|
| **Expo Compatibility** | Excellent (REST JSON + OpenAPI/Swagger client generation) | Excellent (REST JSON) | Excellent (REST JSON) |
| **Dev Complexity** | Medium (opinionated modules, DI, decorators) | Low initially, High at scale (manual wiring) | Low–Medium (plugin architecture) |
| **Security & RBAC** | Built-in `Guards`, `Pipes`, `Interceptors` for JWT + RBAC + Company isolation | Manual middleware chaining (easy to miss route guards) | `onRequest` hooks + schema validation |
| **Scalability** | High (modular monolith → microservices-ready) | Medium (requires strict discipline across 22+ modules) | Very High (lowest HTTP overhead) |
| **DB Transactions** | Clean service/repository pattern (`@Transactional` / Prisma `$transaction`) | Manual transaction passing in handlers | Manual via Fastify decorators |
| **Financial Reliability** | High (DTO validation + Guarded endpoints + structured services) | Medium (higher risk of unvalidated routes) | High (JSON Schema validation built-in) |
| **Deployment & Cost** | Standard Node container (Railway/Render/ECS/VPS); ~150–250MB RAM | Standard Node container; ~80–150MB RAM | Standard Node container; ~60–120MB RAM |
| **Long-Term Maintainability** | **Best** for 22-module multi-role SaaS (enforced structure) | Weakens as team/modules grow | Good, smaller ecosystem than Express/Nest |

**Verdict:** **NestJS + TypeScript** is the best fit because WhatsLandlord has **22 distinct domain modules** and **7 user roles**, where enforced `Guards` (RBAC + `company_id` isolation) and `Pipes` (DTO validation) prevent accidental security or financial bugs.

---

## 3. Database Comparison (Phase 2 & Phase 4)

*(Note: `collectionProfileService.ts:36` displays `'MySQL (Prisma)'` as a mock UI label, not an existing database.)*

> **UPDATED:** Per client's final technology decision, **MySQL 8.0+ (InnoDB)** has been selected as the production database. The comparison below is retained for reference, with the verdict updated.

| Criterion | MySQL 8.0+ (InnoDB) — **SELECTED** | PostgreSQL 16 |
|---|---|---|
| **Relational Modeling & FKs** | Full `ON DELETE RESTRICT / CASCADE`; **no** partial unique indexes (use application-level enforcement or generated columns for soft-delete uniqueness) | Full FKs + partial unique indexes (`WHERE deleted_at IS NULL`) |
| **Financial & Concurrency** | Full ACID via InnoDB; `SERIALIZABLE` / `REPEATABLE READ` (default) / `READ COMMITTED` + `SELECT ... FOR UPDATE` row-level locking; `CHECK` constraints enforced in MySQL **8.0.16+** | `SERIALIZABLE` / `READ COMMITTED` + `SELECT ... FOR UPDATE` + `CHECK` constraints |
| **Audit Logs & Flexible Fields** | `JSON` type (MySQL 8.0+) with functional indexes (`CREATE INDEX idx ON t ((CAST(col->>'$.key' AS CHAR(50))))`) for indexed access; `VARCHAR(45)` for IP addresses (IPv4/IPv6) | Native `JSONB` (indexed) + native `INET` type |
| **Multi-Company Isolation** | Application-level `company_id` filtering via NestJS Guards + Prisma middleware (no RLS) | Supports Row-Level Security (RLS) as defense-in-depth |
| **UUID Primary Keys** | `VARCHAR(36)` or `CHAR(36)` (Prisma default: `@db.VarChar(191)` for `@id @default(uuid())`); alternatively `BINARY(16)` for performance | Native `UUID` type |
| **Hosting & Cost** | Identical managed cost (RDS, PlanetScale, Railway, Render, DigitalOcean) | Identical managed cost (RDS, Supabase, Neon, Railway, Render) |

**Verdict:** **MySQL 8.0+ (InnoDB)** — Selected per client's final technology decision. MySQL provides full ACID transactions, `CHECK` constraints (8.0.16+), `JSON` type for flexible fields, and `SELECT ... FOR UPDATE` row-level locking suitable for financial operations. Partial unique indexes (for soft-delete uniqueness) and RLS are not available; these are handled at the application layer via NestJS Guards, Prisma middleware, and composite unique constraints with generated columns where needed.

### 3.1 MySQL-Specific Adaptations Required

| PostgreSQL Feature | MySQL 8.0+ Alternative | Impact |
|---|---|---|
| `JSONB` (binary, indexed) | `JSON` + functional indexes (MySQL 8.0.17+) | Slightly less performant for complex JSON queries; adequate for audit diffs and checklists |
| Partial unique indexes (`WHERE deleted_at IS NULL`) | Composite unique index on `(field, COALESCE(deleted_at, '9999-12-31'))` via generated column, or application-level enforcement in Prisma middleware | Requires extra generated column per soft-deleted unique constraint |
| `INET` type | `VARCHAR(45)` | No type-level validation; validate in application layer |
| Row-Level Security (RLS) | NestJS `CompanyScopeGuard` + Prisma `$extends` middleware filtering by `company_id` | Single layer of defense (application only); mitigated by comprehensive test coverage |
| `UUID` native type | `VARCHAR(36)` with `@default(uuid())` in Prisma | Slightly larger storage than binary; no functional difference |
| `CHECK(amount > 0)` | `CHECK(amount > 0)` — **supported and enforced** in MySQL 8.0.16+ | No change needed |

---

## 4. ORM Comparison (Phase 2 & Phase 4)

| Criterion | Prisma ORM | TypeORM | Drizzle ORM |
|---|---|---|---|
| **Type Safety** | **Best** generated client types from `schema.prisma` | Decorator-based; weaker query return typing | Excellent SQL-like TypeScript inference |
| **Transactions (`$transaction`)** | Interactive `$transaction(async (tx) => ...)` with isolation levels | `QueryRunner` / `EntityManager` (more boilerplate) | `db.transaction(async (tx) => ...)` |
| **Migrations** | `prisma migrate` (deterministic, safe production deploy) | Migration generation can drift with decorators | `drizzle-kit` (lightweight, SQL-first) |
| **NestJS Integration** | First-class (`PrismaService` extending `PrismaClient`) | Official `@nestjs/typeorm` | Manual provider setup |
| **Financial Safety** | Strong typed `Decimal` (`prisma.Decimal`), easy `tx` passing | Easy to accidentally bypass `QueryRunner` | Great SQL control, less batteries-included |

**Verdict:** **Prisma ORM** with `provider = "mysql"` pairs cleanly with NestJS + MySQL 8.0+, eliminates schema-to-TS drift, and makes interactive ACID transactions (`$transaction`) straightforward. Prisma fully supports MySQL: `@db.Json` maps to MySQL `JSON`, `@id @default(uuid())` works (stored as `VARCHAR(191)`), and interactive transactions with isolation levels are supported.

---

## 5. Authentication & Security Recommendation (Phase 2)

- **Password Hashing:** `argon2` (`argon2id`) — memory-hard, resistant to GPU cracking; replaces client-side SHA-256 and hardcoded backdoors in `collectionProfileService.ts`.
- **Tokens:** Short-lived **JWT Access Token (`15m`)** + opaque **Refresh Token (`30d`, rotated on use, hashed in DB)**.
- **Expo Compatibility:**
  - **iOS / Android:** Store tokens in **`expo-secure-store`** (not `AsyncStorage`, which is unencrypted).
  - **Web (`app.json` `output: "server"`):** Store refresh token in `HttpOnly; Secure; SameSite=Strict` cookie; keep access token in memory.
- **Authorization:** Server-side NestJS `JwtAuthGuard` + `RolesGuard` + `CompanyScopeGuard` (never trust client `roleStore`).

---

## 6. Third-Party Services Evaluation (Phase 2)

| Service | Purpose in WhatsLandlord | Required Day 1? | Compatibility & Cost Notes |
|---|---|---|---|
| **Redis + BullMQ** | Daily late-fee cron, monthly rent invoice generation, async email/SMS/report jobs | **No (Phase 2 of Backend)** | Needed once billing automation & async notifications start; low cost (~$10–$15/mo managed or Docker). |
| **AWS S3 / Cloudflare R2** | Lease PDFs, KYC IDs, maintenance photos, owner statements | **Yes (for Documents/Maintenance)** | Use presigned `PUT`/`GET` URLs so mobile uploads directly without proxying through Node. R2 has $0 egress fees. |
| **Stripe (Cards + ACH/Plaid)** | Tenant rent payments, autopay, convenience fee handling, webhooks | **No (Phase 2 of Backend)** | Requires client confirmation on fee rules first; `2.9% + 30¢` card / `0.8%` capped ACH standard fees. |
| **SendGrid / AWS SES + Twilio** | Password reset emails, AI rent notices, broadcasts | **Email: Yes (Auth Reset); SMS: Later** | Free/low-tier to start; Twilio per-SMS cost. |
| **Expo Push (`expo-server-sdk`)** | Real-time alerts for maintenance, rent due, messages | **Later (after core APIs)** | Requires adding `expo-notifications` to `expo/package.json` later; free via Expo Push service. |

---

## 7. Financial Transaction Architecture (Phase 4)

To prevent duplicate charges, lost overpayments, or ledger drift:
1. **Single Source of Truth:** Backend computes all totals, late fees, convenience fees, management fees, and running balances inside `prisma.$transaction(..., { isolationLevel: 'Serializable' })` (InnoDB supports all standard isolation levels) or row-level locks (`SELECT ... FOR UPDATE` with InnoDB's next-key locking).
2. **Idempotency:** Every `POST /payments` requires a client-generated `idempotency_key` (UUID) with a `UNIQUE` DB constraint so network retries never double-charge.
3. **Append-Only Ledger:** `financial_ledger_entries` never updates/deletes past rows; voids/refunds insert `REVERSAL` rows.
4. **Strict Foreign Keys:** Financial tables use `ON DELETE RESTRICT` (`company`, `property`, `unit`, `tenant`, `lease`) + `audit_logs` on every mutation.

---

## 8. Proposed Backend Folder Structure (Phase 5 — Proposal Only)

```text
backend/                         # Separate sibling folder to expo/ (NOT created yet)
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── src/
│   ├── main.ts                  # Global ValidationPipe, Helmet, Swagger, CORS
│   ├── app.module.ts
│   ├── common/                  # Guards (JwtAuth, Roles, CompanyScope), Filters, AuditInterceptor
│   ├── prisma/                  # PrismaModule & PrismaService
│   ├── modules/
│   │   ├── auth/                # Login, signup, refresh, logout, forgot/reset password
│   │   ├── users/               # Profile, 2FA, staff provisioning
│   │   ├── roles/               # Role-permission matrix
│   │   ├── companies/           # SuperAdmin SaaS CRUD & company settings
│   │   ├── properties/          # Properties CRUD & drafts
│   │   ├── units/               # Units CRUD & status
│   │   ├── owners/              # Owner profiles, ACH bank details, disbursements
│   │   ├── tenants/             # Tenant KYC directory
│   │   ├── leases/              # Leases, renewals, move-in/move-out, inspections
│   │   ├── invoices/            # Rent invoices & line items
│   │   ├── payments/            # Atomic payment + FIFO/invoice allocation + Stripe webhooks
│   │   ├── ledger/              # Append-only double-entry ledger & late-fee engine
│   │   ├── maintenance/         # Maintenance requests & staff work orders
│   │   ├── documents/           # S3/R2 presigned URLs & metadata
│   │   ├── notifications/       # In-app feed + Expo Push / Email / SMS
│   │   └── reports/             # Rent roll, occupancy, delinquency, P&L, exports
│   └── jobs/                    # BullMQ workers (late fees, monthly invoices, exports)
└── test/                        # Unit & E2E financial transaction tests
```

---

## 9. Previous Blueprint Verification (Phase 6)

Verified `WHATS_LANDLORD_BACKEND_READINESS_BLUEPRINT.md` against the actual codebase:

| Blueprint Recommendation | Classification | Verification Notes |
|---|---|---|
| **NestJS + TypeScript** | **CONFIRMED** | Best fit for 22 modules, 7 roles, and strict TS alignment with `expo/src/types`. |
| **MySQL 8.0+ (InnoDB)** | **UPDATED — CLIENT DECISION** | Selected per client's final technology direction. Replaces original PostgreSQL 16 recommendation. MySQL 8.0+ provides ACID transactions, `CHECK` constraints (8.0.16+), `JSON` type, and `SELECT ... FOR UPDATE` row locking. Partial unique indexes and RLS handled at application layer. (Mock label `'MySQL (Prisma)'` in `collectionProfileService.ts:36` coincidentally aligns.) |
| **Prisma ORM** | **CONFIRMED** | Strong type safety and clean `$transaction` support. |
| **JWT + Argon2** | **CONFIRMED** | Essential to replace mock login and `collectionProfileService.ts` backdoors; pair with `expo-secure-store` on native. |
| **AWS S3 / Cloudflare R2** | **SUITABLE WITH CONDITIONS** | Required for documents/photos, but frontend currently lacks `expo-document-picker` / `expo-image-picker`. |
| **Stripe** | **SUITABLE WITH CONDITIONS** | Blocked until client confirms convenience fee rules (`2.9%` / `$4.99` / who pays) and ACH flow. |
| **BullMQ + Redis** | **NOT REQUIRED YET** | Needed for Phase 2 automation (late-fee cron, scheduled exports), not Day-1 foundation. |
| **SendGrid / Twilio / Expo Push** | **SUITABLE WITH CONDITIONS** | Email needed Day-1 for password reset; Twilio SMS & Expo Push (`expo-notifications` not installed yet) can follow in Phase 2. |

---

## 10. Final Recommended Technology Stack (Phase 7)

### Core Day-1 Stack
| Layer | Technology | Why Selected & Problem Solved | Limitations / Cost |
|---|---|---|---|
| **Framework** | **NestJS + TypeScript** | Modular structure, built-in RBAC Guards, DTO validation | Steeper initial learning curve than Express |
| **Database** | **MySQL 8.0+ (InnoDB)** | Full ACID transactions, `CHECK` constraints (8.0.16+), `JSON` type, `SELECT ... FOR UPDATE` row locking | Managed DB ~\$15–\$30/mo (RDS, PlanetScale, Railway) |
| **ORM** | **Prisma** | Type-safe queries, deterministic migrations, `$transaction` | Extra build step (`prisma generate`) |
| **Auth** | **JWT + Refresh Rotation + Argon2id** | Stateless API auth + revocable sessions + secure hashing | Requires `expo-secure-store` on native |
| **Validation** | **class-validator + class-transformer** | Rejects malformed financial/form payloads at API boundary | Standard NestJS boilerplate |
| **Storage** | **Cloudflare R2 (or AWS S3)** | Presigned URLs for leases, KYC docs, repair photos | R2 free tier / $0.015/GB, $0 egress |
| **Email** | **SendGrid / AWS SES** | Password reset & invoice notices | Free/low-tier (~$0–$15/mo) |
| **Logging** | **Pino + Sentry** | Structured request/financial error tracing | Sentry free tier available |

### Deferred / Optional (Do NOT Introduce on Day 1)
- **BullMQ + Redis** (add when automating late-fee/invoice crons).
- **Stripe / Plaid SDKs** (add after client confirms payment/fee rules).
- **Twilio SMS & `expo-notifications`** (add in Communications/Notifications phase).
- **GraphQL, Microservices, Kubernetes, Elasticsearch** (unnecessary over-engineering for current scale).

---

## 11. Implementation Prerequisites & Risks (Sections 11 & 12)

### Prerequisites Before Backend Coding
1. **Client Sign-Off on Financial Rules:** Confirm the 15 financial rules in `WHATS_LANDLORD_BACKEND_READINESS_BLUEPRINT.md` (late fees, grace period, FIFO vs invoice-specific, overpayments, convenience fees, 12% vs actual owner expenses, 8% mgmt fee, work-order ledger posting).
2. **Git Coordination:** Confirm with `Divyansh Pal` on the `13` uncommitted modified/deleted files in `expo/`.
3. **API Contract Lock:** Standardize canonical DTOs to reconcile the 6 disconnected frontend stores.

### Key Risks & Limitations
- **Frontend Dependencies Missing:** `expo-secure-store`, `expo-document-picker`, `expo-image-picker`, `expo-notifications`, and `@tanstack/react-query` are not yet in `expo/package.json` (must be approved and installed only when frontend integration begins).
- **Financial Misalignment:** Building billing/ledger tables before client rule confirmation risks costly schema/data rewrites.

---

**STOPPED — No code, packages, schemas, or folders were modified or created.** Waiting for your explicit approval before starting backend development.
