# WHATS LANDLORD – COMPLETE BACKEND READINESS & ARCHITECTURE BLUEPRINT

**Project:** WhatsLandlord (`whatslandlordapp` — Expo / React Native / Web)  
**Date:** 2026-11-27  
**Mode:** STRICT READ-ONLY ANALYSIS & ARCHITECTURE PLANNING  
**Verdict:** **READY FOR LIMITED BACKEND FOUNDATION ONLY** *(Blocked for financial/production rollout pending client business-rule sign-off and pre-integration frontend fixes)*

---

## 1. Executive Summary

WhatsLandlord is a multi-role property management application built with **Expo `~58.0.20`**, **Expo Router `~58.0.27`**, **React `19.3.0`**, **React Native `^0.88.1`**, and **NativeWind `^4.1.23`**. It currently has **35 route files**, **17 domain components** (`expo/src/components/wll/`), **3 state stores**, **4 data modules**, and **1 profile service**, with **no backend folder, no database, and no API client**.

### Separation of Fact, Recommendation, Assumption, and Pending Decisions
- **Verified Facts:** All code references, file paths, line numbers, store schemas, `AsyncStorage` keys, and existing calculations cited below were directly verified in `expo/src/`.
- **Recommendations:** Proposed MySQL 8.0+ (InnoDB) + Prisma + NestJS (TypeScript) backend architecture, `/api/v1` REST contracts, JWT + server-side RBAC, double-entry ledger, and phased migration plan.
- **Assumptions:** Multi-tenant SaaS isolation is scoped by `companyId` (`Company` entity), and all monetary values are stored in integer cents (`BIGINT`) or `DECIMAL(12,2)` in USD unless multi-currency is requested.
- **Client Decisions Pending:** 13 of 15 financial/business rules (Section 7) and duplicate-screen consolidation decisions require explicit client approval before implementing billing, ledger, or payout logic.

---

## 2. Verified Frontend Audit (Phases 0 & 1)

### 2.1 Git & Project Safety Status (Verified)
- **Repository Root:** `expo/` (`master` branch, single initial commit `9f97198` by `Divyansh Pal` on `Wed Oct 28 2026`).
- **Active Merge / Rebase / Cherry-Pick / Conflict:** `False` (`.git/MERGE_HEAD`, `.git/REBASE_HEAD`, `.git/CHERRY_PICK_HEAD` absent).
- **Working Tree:** Dirty with **13** modified/deleted tracked files (`app.json`, `package.json`, `package-lock.json`, `tsconfig.json`, `src/app/_layout.tsx`, `src/app/index.tsx`, `src/components/themed-text.tsx`, `src/constants/theme.ts`, `src/global.css`, `src/hooks/use-color-scheme.web.ts`, plus deleted `explore.tsx`, `app-tabs.tsx`, `app-tabs.web.tsx`) and untracked `src/`, `assets/`, capture scripts, and prior audit `.md` files. No backend directory exists.

### 2.2 Module-Wise Audit & Readiness Classification

| Module / Files | Existing UI & State | Mock / Hardcoded Data | Missing / Broken Frontend Behavior | Classification |
|---|---|---|---|---|
| **Auth (`(auth)/login.tsx`, `signup.tsx`, `forgot-password.tsx`)** | 6-role demo selector (`login.tsx:45-112`), local state | `DEMO_ROLES` hardcoded emails, `123456` password, `admin@gmail.com` (`forgot-password.tsx:22`) | No real auth/JWT; `signup.tsx:24-37` omits `staff`/`collection`; `login.tsx:155-162` routes all non-collection roles to `/(tabs)/dashboard` | **SECURITY DESIGN REQUIRED** |
| **Navigation & Chrome (`_layout.tsx`, `(tabs)/_layout.tsx`, `GlobalNavigationDrawer.tsx`, `BrandHeader.tsx`, `FooterSection.tsx`)** | Root `Stack`, 4+1 bottom tabs, global slide-over drawer | Drawer hardcodes `"Amalfi Arvelo castillo"` (`L485`); `BrandHeader.tsx:26` reads static `NOTIFICATIONS_DATA` | Drawer mutates `roleStore.setRole` without auth (`L73, 181, 302`); `(tabs)/_layout.tsx:172` hides `tenants` for Owner while `OwnerPortal` pushes `/(tabs)/tenants` for Statements; `FooterSection.tsx` is orphaned | **SECURITY DESIGN REQUIRED** |
| **Admin (`admin.tsx`)** | Redirects to `/(tabs)/dashboard?role=super_admin` | None | No auth/role guard | **READY FOR BACKEND** |
| **PM & SuperAdmin Dashboard (`(tabs)/dashboard.tsx`)** | SuperAdmin SaaS view + PM Operational view + 2 modals | `INITIAL_SAAS_COMPANIES`, hardcoded `$4,000` rev, `$1,250` exp, `100%` occ, `$14,850` MRR | Rent/Renewal buttons (`L1387, 1416`) are Alert-only; no loading/error states | **BUSINESS RULES REQUIRED** |
| **Properties & Units (`(tabs)/properties.tsx`, `property/[id].tsx`)** | `Properties`, `Units`, `Drafts` + 4 modals | `draftsList`/`ownerOptionsList` local; `property/[id].tsx` reads `mockData.ts`; new props hardcode `100%` occ / `$4,000` | Filter button (`L1626`) Alert-only; property cards don't link to `/property/[id]` | **READY AFTER MINOR FRONTEND FIXES** |
| **Tenants (`(tabs)/tenants.tsx`)** | Directory, Docs, embedded Resident Portal + DOB modal | `residentTickets`, `aiMessages`, `visitorPasses` local | `setTenantsList` (`L179-188`) only calls `addTenant(updated[0])`, breaking edits; duplicate Resident Portal (`L2400-2770`) | **FRONTEND REWORK REQUIRED** |
| **Rent & Payments (`(tabs)/rent.tsx`)** | Dashboard, Payments, Invoices, Rent Ledger + 2 modals | `paymentsList` local; `PAYMENT PLANS` hardcoded `0` (`L1686`) | `setInvoicesList` (`L114-123`) only forwards `updated[0]`; `setLedgerList` (`L125-129`) is a no-op; `collectedTodayTotal` sums all dates (`L766`) | **FRONTEND REWORK REQUIRED** |
| **More Hub (`(tabs)/more.tsx`)** | Role-specific menu lists + 4 modals | Hardcoded badges (`4 Active`, `148 Tenants`, `98.5%`) | 14 modules open generic placeholder modal (`L1718`); "+ Save New Unit" (`L1536`) doesn't save to `pmStore`; no SuperAdmin/Collection menus | **READY AFTER MINOR FRONTEND FIXES** |
| **Owner Portal (`owner.tsx`, `OwnerPortal.tsx`)** | 10 menus + 14+ modals; reads `pmStore` | `financialsList`, `statementsList`, `distributionsList`, `maintenanceList`, `documentsList`, `reportsDataByYear` all local | Adding/deleting properties doesn't write to `pmStore`; `profile` menu pushes duplicate `/profile`; mobile hides 6 menus (`L1452`); `12%` expense & `8%` mgmt fee hardcoded | **BUSINESS RULES REQUIRED** |
| **Tenant Portal (`tenant.tsx`, `TenantPortal.tsx`, `TenantDashboard.tsx`)** | 8 menus + 16 modals; reads `pmStore` | Hardcodes `Unit 202`, `$1,850`, `dsd dsfsd` (`L4669`), `68% Elapsed`, `Chase XXXX-9822` | Doesn't write back to `pmStore`; late-fee contradiction (`$50` L1608 vs `5%` L4392); `TenantDashboard.tsx` is an unused duplicate | **FRONTEND REWORK REQUIRED** |
| **Staff Portal (`staff.tsx`, `staff/*.tsx`, `StaffPortal.tsx`)** | 4 menus + Task Details + 5 modals | 100% local `INITIAL_STAFF_TASKS`, `techProfile` | No shift clock-out or live `startedAt` timer; fake PDF download (`L2849`); `staff/*.tsx` are redirect stubs | **READY AFTER MINOR FRONTEND FIXES** |
| **Collection Portal (`collection-dashboard.tsx`, `CollectionPortal.tsx`, `invoices.tsx`, `TenantInvoicesModule.tsx`, `payments.tsx`, `CollectionPaymentsModule.tsx`, `rent-ledger.tsx`, `RentLedgerModule.tsx`, `CollectionProfileModule.tsx`, `CollectionMoreDrawer.tsx`)** | 7 tabs + custom bottom nav + modals | `INITIAL_OVERDUE_ACCOUNTS`, `INITIAL_TRANSACTIONS`, static SVG chart, hardcoded reports (`$7,200/$4,800/$2,250`, `94.2%` SLA) | Unreachable `reports` tab (`L1052`); `invoices`/`payments`/`ledger` stores disconnected; `RentLedgerModule` Columns modal is no-op (`L60-67`); `collectionProfileService.ts` has password backdoors | **FRONTEND REWORK REQUIRED** |
| **Leasing (`leasing.tsx`, `LeasingModule.tsx`)** | 8 tabs + 11 modals; reads `pmStore` in pickers | All 8 lists local | Missing modals for `selectedApp` (`L1064`) & `selectedMoveOut` (`L1709`); Alert-only workflow actions; dark-theme modals on light screen | **FRONTEND REWORK REQUIRED** |
| **Maintenance (`maintenance.tsx`)** | 5 tabs + 6 modals (`tenant` delegates to `TenantPortal`) | 100% local `useState` | Missing modals for `showCreateWorkOrderModal` & `showScheduleInspectionModal` (`L410-411`); fake donut chart (`L809`); disconnected from `StaffPortal` | **FRONTEND REWORK REQUIRED** |
| **Reports (`reports.tsx`)** | 6 report types + Export History modal | `REPORTS_CATALOG` hardcoded (`$8,000` / `$400` / `$7,600`), `ON-TIME RATE: 100%` | Date filters (`startDate`/`endDate`) never applied; fake export logs (`440 KB`, `2026-10-28 16:55`) | **BUSINESS RULES REQUIRED** |
| **Company Settings (`settings.tsx`, `CompanySettings.tsx`)** | 9 tabs + 2 modals | 100% local state | Duplicate Late Fee Policy (Tab 3 vs Tab 6); Tab 6 hardcodes `$` for `%`; Enterprise tier hardcoded in active plan banner (`L833`) | **READY AFTER MINOR FRONTEND FIXES** |
| **Comms, Docs, Notifs, Profile, AI (`communications.tsx`, `documents.tsx`, `notifications.tsx`, `profile.tsx`, `ai-assistant.tsx`, `AIAssistant.tsx`)** | Standalone screens with local state | All local `useState` (`notifications.tsx` `1` item vs `BrandHeader` `5` items) | `documents.tsx` fake file picker; `profile.tsx` has dev role switcher (`L165-189`); `AIAssistant.tsx` `model`/`temp` chips unused (`L77-78`) | **READY AFTER MINOR FRONTEND FIXES** |

---

## 3. Database Schema Proposal (Phase 2)

### 3.1 Multi-Company Isolation & Financial Consistency Principles
- **Multi-Tenancy:** Every tenant-scoped table includes `company_id` (FK → `companies.id`), indexed as `(company_id, ...)` and enforced in API middleware/Prisma extensions.
- **Financial Precision:** Store all money in `DECIMAL(12, 2)` (or integer cents `BIGINT` — recommended for zero rounding drift) with explicit `currency CHAR(3) DEFAULT 'USD'`.
- **Immutable Ledger:** `financial_ledger_entries` is append-only; corrections use reversing entries (`REVERSAL`) rather than `UPDATE`/`DELETE`.
- **Soft Deletes:** `users`, `companies`, `properties`, `units`, `tenants`, `leases`, `documents` use `deleted_at TIMESTAMP NULL` to preserve historical financial auditability. Financial records (`invoices`, `payments`, `financial_ledger_entries`, `audit_logs`) are **never** hard-deleted.

### 3.2 Entity Relationship Diagram

```mermaid
erDiagram
    companies ||--o{ users : "has"
    companies ||--o{ properties : "manages"
    companies ||--o| company_settings : "configures"
    users ||--o{ owners : "profile"
    users ||--o{ tenants : "profile"
    users ||--o{ staff_profiles : "profile"
    owners ||--o{ properties : "owns"
    properties ||--o{ units : "contains"
    units ||--o{ leases : "leased_via"
    tenants ||--o{ leases : "signs"
    leases ||--o{ lease_documents : "attaches"
    leases ||--o{ rent_invoices : "bills"
    rent_invoices ||--o{ invoice_line_items : "details"
    rent_invoices ||--o{ late_fees : "incurs"
    tenants ||--o{ payments : "makes"
    payments ||--o{ payment_transactions : "gateway_attempts"
    payments ||--o{ payment_allocations : "splits"
    rent_invoices ||--o{ payment_allocations : "settled_by"
    tenants ||--o{ tenant_credits : "holds"
    leases ||--o{ financial_ledger_entries : "records"
    owners ||--o{ owner_expenses : "incurs"
    owners ||--o{ owner_disbursements : "receives"
    units ||--o{ maintenance_requests : "reports"
    maintenance_requests ||--o| work_orders : "dispatches"
    staff_profiles ||--o{ work_orders : "assigned"
    units ||--o{ inspections : "inspected"
```

### 3.3 Core Tables Specification

| Table Name | Primary Key | Key Columns & Types | Foreign Keys | Unique / Indexes | Status Enums |
|---|---|---|---|---|---|
| `companies` | `id UUID` | `name VARCHAR(150)`, `plan ENUM`, `status ENUM`, `nyc_bin VARCHAR(30)?`, `created_at`, `updated_at`, `deleted_at?` | — | `IDX(status)` | `plan`: `STARTER, PRO, ENTERPRISE`; `status`: `ACTIVE, SUSPENDED, TRIAL` |
| `users` | `id UUID` | `company_id UUID?`, `email VARCHAR(255)`, `password_hash TEXT`, `full_name VARCHAR(150)`, `phone VARCHAR(30)?`, `role ENUM`, `two_factor_enabled BOOL`, `is_verified BOOL`, `last_active_at TIMESTAMP?`, `created_at`, `updated_at`, `deleted_at?` | `company_id → companies.id` | `UQ(email)`, `IDX(company_id, role)` | `role`: `SUPER_ADMIN, COMPANY_ADMIN, PROPERTY_MANAGER, OWNER, TENANT, STAFF, COLLECTION_MANAGER` |
| `roles` / `permissions` / `role_permissions` | `id UUID` | `roles(name, company_id?)`, `permissions(code, module)`, `role_permissions(role_id, permission_id, granted BOOL)` | `role_id → roles.id`, `permission_id → permissions.id` | `UQ(role_id, permission_id)` | — |
| `company_settings` | `id UUID` | `company_id UUID`, `late_fee_type ENUM`, `late_fee_amount DECIMAL(10,2)`, `grace_period_days INT`, `auto_late_fee BOOL`, `mgmt_fee_pct DECIMAL(5,2)`, `gateway_mode ENUM`, `gateway_merchant_id TEXT?`, `gateway_secret_enc TEXT?`, `quickbooks_token_enc TEXT?`, `created_at`, `updated_at` | `company_id → companies.id` | `UQ(company_id)` | `late_fee_type`: `FLAT, PERCENTAGE`; `gateway_mode`: `SANDBOX, PRODUCTION` |
| `properties` | `id UUID` | `company_id UUID`, `owner_id UUID?`, `name VARCHAR(150)`, `type ENUM`, `address TEXT`, `city VARCHAR(80)`, `state VARCHAR(40)`, `zip VARCHAR(20)`, `year_built INT?`, `total_units INT`, `is_draft BOOL`, `status ENUM`, `created_at`, `updated_at`, `deleted_at?` | `company_id → companies.id`, `owner_id → owners.id` | `IDX(company_id, status)` | `status`: `ACTIVE, OCCUPIED, PARTIALLY_OCCUPIED, VACANT, MAINTENANCE, DRAFT` |
| `units` | `id UUID` | `company_id UUID`, `property_id UUID`, `unit_number VARCHAR(40)`, `floor VARCHAR(20)?`, `bedrooms INT`, `bathrooms DECIMAL(3,1)`, `sqft INT?`, `market_rent DECIMAL(12,2)`, `rent_due_day INT`, `status ENUM`, `created_at`, `updated_at`, `deleted_at?` | `company_id → companies.id`, `property_id → properties.id` | `UQ(property_id, unit_number)`, `IDX(company_id, status)` | `status`: `OCCUPIED, VACANT, MAINTENANCE` |
| `owners` | `id UUID` | `company_id UUID`, `user_id UUID`, `ownership_pct DECIMAL(5,2)`, `bank_name VARCHAR(100)?`, `routing_enc TEXT?`, `account_last4 CHAR(4)?`, `account_enc TEXT?`, `created_at`, `updated_at`, `deleted_at?` | `company_id → companies.id`, `user_id → users.id` | `UQ(user_id)` | — |
| `tenants` | `id UUID` | `company_id UUID`, `user_id UUID?`, `first_name VARCHAR(80)`, `last_name VARCHAR(80)`, `dob DATE?`, `id_type VARCHAR(40)?`, `id_number_enc TEXT?`, `emergency_name VARCHAR(100)?`, `emergency_phone VARCHAR(30)?`, `employer_name VARCHAR(120)?`, `monthly_income DECIMAL(12,2)?`, `pets JSON?`, `vehicles JSON?`, `status ENUM`, `created_at`, `updated_at`, `deleted_at?` | `company_id → companies.id`, `user_id → users.id` | `IDX(company_id, status)` | `status`: `ACTIVE, PENDING, PAST, EVICTED` |
| `staff_profiles` | `id UUID` | `company_id UUID`, `user_id UUID`, `specialty VARCHAR(80)`, `on_duty BOOL`, `clock_in_at TIMESTAMP?`, `rating DECIMAL(3,2)`, `created_at`, `updated_at` | `company_id → companies.id`, `user_id → users.id` | `UQ(user_id)` | — |
| `leases` | `id UUID` | `company_id UUID`, `unit_id UUID`, `tenant_id UUID`, `start_date DATE`, `end_date DATE`, `monthly_rent DECIMAL(12,2)`, `security_deposit DECIMAL(12,2)`, `rent_due_day INT`, `grace_days_override INT?`, `late_fee_override DECIMAL(10,2)?`, `status ENUM`, `created_at`, `updated_at`, `deleted_at?` | `company_id → companies.id`, `unit_id → units.id`, `tenant_id → tenants.id` | `IDX(company_id, status)`, `IDX(unit_id, status)` | `status`: `DRAFT, ACTIVE, EXPIRING_SOON, RENEWAL_SENT, TERMINATED, EXPIRED` |
| `lease_documents` | `id UUID` | `lease_id UUID`, `document_id UUID`, `doc_type ENUM`, `signed_at TIMESTAMP?` | `lease_id → leases.id`, `document_id → documents.id` | `UQ(lease_id, document_id)` | `doc_type`: `PRIMARY_LEASE, ADDENDUM, RENEWAL, MOVE_IN_CHECKLIST` |
| `rent_invoices` | `id UUID` | `company_id UUID`, `lease_id UUID`, `tenant_id UUID`, `invoice_number VARCHAR(30)`, `due_date DATE`, `subtotal DECIMAL(12,2)`, `tax DECIMAL(12,2)`, `total_amount DECIMAL(12,2)`, `paid_amount DECIMAL(12,2)`, `balance_amount DECIMAL(12,2)`, `is_opening_balance BOOL`, `notices_sent_count INT`, `last_notice_sent_at TIMESTAMP?`, `status ENUM`, `notes TEXT?`, `created_at`, `updated_at` | `company_id → companies.id`, `lease_id → leases.id`, `tenant_id → tenants.id` | `UQ(company_id, invoice_number)`, `IDX(tenant_id, status, due_date)` | `status`: `DRAFT, SENT, PARTIALLY_PAID, PAID, OVERDUE, VOID` |
| `invoice_line_items` | `id UUID` | `invoice_id UUID`, `description VARCHAR(200)`, `category ENUM`, `amount DECIMAL(12,2)` | `invoice_id → rent_invoices.id` | `IDX(invoice_id)` | `category`: `RENT, UTILITY, LATE_FEE, PARKING, REPAIR_CHARGEBACK, OTHER` |
| `payment_methods` | `id UUID` | `company_id UUID`, `user_id UUID`, `type ENUM`, `provider_token TEXT`, `last4 CHAR(4)`, `brand VARCHAR(30)?`, `is_default BOOL`, `autopay_enabled BOOL`, `created_at` | `company_id → companies.id`, `user_id → users.id` | `IDX(user_id)` | `type`: `ACH, CREDIT_CARD, DEBIT_CARD` |
| `payments` | `id UUID` | `company_id UUID`, `tenant_id UUID`, `receipt_number VARCHAR(40)`, `idempotency_key VARCHAR(100)`, `amount DECIMAL(12,2)`, `convenience_fee DECIMAL(10,2)`, `method ENUM`, `payment_date DATE`, `is_manual BOOL`, `recorded_by UUID?`, `status ENUM`, `notes TEXT?`, `created_at`, `updated_at` | `company_id → companies.id`, `tenant_id → tenants.id`, `recorded_by → users.id` | `UQ(company_id, receipt_number)`, `UQ(idempotency_key)`, `IDX(tenant_id, payment_date)` | `method`: `ACH, CREDIT_CARD, DEBIT_CARD, CASH, CHECK, WIRE`; `status`: `PENDING, COMPLETED, FAILED, REFUNDED` |
| `payment_transactions` | `id UUID` | `payment_id UUID`, `gateway ENUM`, `gateway_tx_id VARCHAR(120)`, `raw_status VARCHAR(60)`, `raw_payload JSON`, `created_at` | `payment_id → payments.id` | `IDX(payment_id)`, `UQ(gateway, gateway_tx_id)` | `gateway`: `STRIPE, PLAID_ACH, AUTHORIZE_NET, MANUAL` |
| `payment_allocations` | `id UUID` | `payment_id UUID`, `invoice_id UUID`, `allocated_amount DECIMAL(12,2)`, `created_at` | `payment_id → payments.id`, `invoice_id → rent_invoices.id` | `IDX(payment_id)`, `IDX(invoice_id)` | — |
| `tenant_credits` | `id UUID` | `company_id UUID`, `tenant_id UUID`, `payment_id UUID?`, `amount DECIMAL(12,2)`, `remaining_amount DECIMAL(12,2)`, `reason TEXT`, `created_at` | `company_id → companies.id`, `tenant_id → tenants.id`, `payment_id → payments.id` | `IDX(tenant_id)` | — |
| `financial_ledger_entries` | `id UUID` | `company_id UUID`, `lease_id UUID?`, `tenant_id UUID?`, `owner_id UUID?`, `entry_date DATE`, `entry_type ENUM`, `description TEXT`, `debit DECIMAL(12,2)`, `credit DECIMAL(12,2)`, `running_balance DECIMAL(12,2)`, `ref_type VARCHAR(30)`, `ref_id UUID`, `created_at` | `company_id → companies.id`, `lease_id → leases.id` | `IDX(company_id, tenant_id, entry_date)`, `IDX(owner_id, entry_date)` | `entry_type`: `RENT_CHARGE, LATE_FEE, PAYMENT, WORK_ORDER_EXPENSE, MGMT_FEE, DISBURSEMENT, REVERSAL` |
| `late_fees` | `id UUID` | `company_id UUID`, `invoice_id UUID`, `fee_amount DECIMAL(12,2)`, `applied_date DATE`, `waived BOOL`, `waived_by UUID?`, `created_at` | `company_id → companies.id`, `invoice_id → rent_invoices.id` | `UQ(invoice_id, applied_date)` | — |
| `management_fees` | `id UUID` | `company_id UUID`, `owner_id UUID`, `property_id UUID`, `period_month CHAR(7)`, `gross_collected DECIMAL(12,2)`, `fee_pct DECIMAL(5,2)`, `fee_amount DECIMAL(12,2)`, `created_at` | `company_id → companies.id`, `owner_id → owners.id`, `property_id → properties.id` | `UQ(property_id, period_month)` | — |
| `owner_expenses` | `id UUID` | `company_id UUID`, `owner_id UUID`, `property_id UUID`, `work_order_id UUID?`, `category VARCHAR(60)`, `amount DECIMAL(12,2)`, `expense_date DATE`, `description TEXT`, `created_at` | `company_id → companies.id`, `owner_id → owners.id`, `property_id → properties.id` | `IDX(owner_id, expense_date)` | — |
| `owner_disbursements` | `id UUID` | `company_id UUID`, `owner_id UUID`, `period_month CHAR(7)`, `gross_income DECIMAL(12,2)`, `total_expenses DECIMAL(12,2)`, `mgmt_fee DECIMAL(12,2)`, `net_payout DECIMAL(12,2)`, `payout_ref VARCHAR(60)?`, `status ENUM`, `paid_at TIMESTAMP?`, `created_at` | `company_id → companies.id`, `owner_id → owners.id` | `UQ(owner_id, period_month)` | `status`: `PENDING, PROCESSING, PAID, FAILED` |
| `maintenance_requests` | `id UUID` | `company_id UUID`, `unit_id UUID`, `tenant_id UUID?`, `title VARCHAR(150)`, `category ENUM`, `priority ENUM`, `permission_to_enter BOOL`, `visit_window VARCHAR(60)?`, `description TEXT`, `photos JSON?`, `status ENUM`, `created_at`, `updated_at` | `company_id → companies.id`, `unit_id → units.id`, `tenant_id → tenants.id` | `IDX(company_id, status, priority)` | `category`: `PLUMBING, ELECTRICAL, HVAC, APPLIANCE, STRUCTURAL, GENERAL`; `priority`: `EMERGENCY, HIGH, MEDIUM, LOW`; `status`: `OPEN, IN_PROGRESS, SCHEDULED, COMPLETED, REJECTED` |
| `work_orders` | `id UUID` | `company_id UUID`, `request_id UUID`, `staff_id UUID?`, `wo_number VARCHAR(30)`, `estimated_cost DECIMAL(12,2)?`, `labor_cost DECIMAL(12,2)?`, `material_cost DECIMAL(12,2)?`, `actual_cost DECIMAL(12,2)?`, `started_at TIMESTAMP?`, `completed_at TIMESTAMP?`, `resolution_notes TEXT?`, `rejection_reason TEXT?`, `status ENUM`, `created_at`, `updated_at` | `company_id → companies.id`, `request_id → maintenance_requests.id`, `staff_id → staff_profiles.id` | `UQ(company_id, wo_number)`, `IDX(staff_id, status)` | `status`: `NEW, ASSIGNED, IN_PROGRESS, COMPLETED, REJECTED` |
| `inspections` | `id UUID` | `company_id UUID`, `unit_id UUID`, `lease_id UUID?`, `inspector_id UUID`, `type ENUM`, `scheduled_at TIMESTAMP`, `completed_at TIMESTAMP?`, `checklist JSON`, `deductions_total DECIMAL(12,2)?`, `status ENUM`, `created_at` | `company_id → companies.id`, `unit_id → units.id`, `lease_id → leases.id` | `IDX(company_id, scheduled_at)` | `type`: `MOVE_IN, MOVE_OUT, ROUTINE, COMPLIANCE`; `status`: `SCHEDULED, IN_PROGRESS, COMPLETED` |
| `documents` | `id UUID` | `company_id UUID`, `uploaded_by UUID`, `property_id UUID?`, `unit_id UUID?`, `title VARCHAR(200)`, `category ENUM`, `storage_key TEXT`, `mime_type VARCHAR(100)`, `size_bytes BIGINT`, `role_scope ENUM`, `created_at`, `deleted_at?` | `company_id → companies.id`, `uploaded_by → users.id`, `property_id → properties.id` | `IDX(company_id, category, role_scope)` | `category`: `LEASE, INVOICE, COMPLIANCE, NOTICE, TAX, INSPECTION` |
| `communications` | `id UUID` | `company_id UUID`, `thread_id UUID`, `sender_id UUID`, `recipient_id UUID?`, `channel ENUM`, `subject VARCHAR(200)?`, `body TEXT`, `attachments JSON?`, `read_at TIMESTAMP?`, `created_at` | `company_id → companies.id`, `sender_id → users.id` | `IDX(thread_id, created_at)` | `channel`: `IN_APP, SMS, EMAIL, BROADCAST` |
| `notifications` | `id UUID` | `company_id UUID`, `user_id UUID`, `module ENUM`, `title VARCHAR(150)`, `message TEXT`, `action_route VARCHAR(150)?`, `is_read BOOL`, `created_at` | `company_id → companies.id`, `user_id → users.id` | `IDX(user_id, is_read, created_at)` | `module`: `RENT, MAINTENANCE, LEASE, SYSTEM, MESSAGE, COLLECTION` |
| `audit_logs` | `id UUID` | `company_id UUID?`, `actor_id UUID`, `actor_role VARCHAR(40)`, `action VARCHAR(80)`, `entity_type VARCHAR(60)`, `entity_id UUID`, `before_state JSON?`, `after_state JSON?`, `ip_address VARCHAR(45)?`, `created_at` | `actor_id → users.id` | `IDX(company_id, entity_type, created_at)` | — |

---

## 4. Authentication & Security Blueprint (Phase 3)

### 4.1 Critical Vulnerabilities in Current Code (Verified)
1. **Mock Auth:** `login.tsx:131-168` accepts any email/password after a `400ms` timeout.
2. **Hardcoded Backdoors:** `collectionProfileService.ts:248-250` accepts `'password123'`, `'admin123'`, `'collection123'` regardless of stored hash, and uses client-side SHA-256 (`L46-130`).
3. **Client-Side Role Escalation:** `GlobalNavigationDrawer.tsx:73, 181, 302` and `profile.tsx:165-189` call `roleStore.setRole(...)` directly.
4. **Unprotected Routes:** `src/app/_layout.tsx:35-58` has zero auth/role guards; deep-linking `/admin`, `/settings`, `/reports`, `/collection-dashboard` mutates role or renders admin UI.

### 4.2 Secure Target Architecture
1. **Password Hashing:** `argon2id` (memory=64MB, iterations=3, parallelism=1) or `bcrypt` (cost 12) on backend only.
2. **JWT & Refresh Tokens:** Short-lived Access JWT (`15m`, signed RS256/HS256 with `sub`, `companyId`, `role`) + opaque Refresh Token (`30d`, stored hashed in `refresh_tokens` table, rotated on every refresh, stored in `expo-secure-store` on native / `HttpOnly; Secure; SameSite=Strict` cookie on web).
3. **Registration & Onboarding:** Self-signup allowed for `PROPERTY_MANAGER` (creates `Company` + `Company Admin`) and `TENANT`/`OWNER` (requires valid server-issued `invite_code`). `STAFF` and `COLLECTION_MANAGER` are **invite-only** provisioned by `COMPANY_ADMIN`/`PROPERTY_MANAGER`.
4. **Forgot / Reset Password:** Time-limited (`15m`) single-use cryptographic token hashed in DB, emailed via SendGrid/SES; invalidates all active refresh tokens on reset.
5. **RBAC + Company Isolation:** NestJS/Express Guards (`JwtAuthGuard` → `RolesGuard` → `CompanyScopeGuard` → `ResourceOwnershipGuard`) verify role permissions and `entity.company_id === req.user.companyId` (bypassed only for `SUPER_ADMIN` on SaaS endpoints).
6. **Document Security:** Private S3/R2 buckets; backend checks ownership/role before issuing short-lived (`5m`) presigned `GET`/`PUT` URLs.
7. **Rate Limiting & Audit:** `10 req/min` on `/auth/*`, `100 req/min` general API; immutable `audit_logs` on all auth, RBAC, asset deletion, and financial mutations.

---

## 5. Role-Permission Matrix

| Module / Capability | Super Admin | Company Admin | Property Manager | Owner | Tenant | Staff | Collection Manager |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **SaaS Companies & Billing** | CRUD | — | — | — | — | — | — |
| **Company Settings & RBAC** | Read/Audit | CRUD | Read/Update Policy | — | — | — | — |
| **Properties & Units** | Read All | CRUD | CRUD | Read Own | Read Own Unit | Read Assigned | Read Org |
| **Tenants & Leases** | Read All | CRUD | CRUD | Read Own Props | Read Own Lease | — | Read Org |
| **Invoices & Late Fees** | Read All | CRUD | CRUD | Read Own Props | Read Own | — | CRUD |
| **Payments & Ledger** | Read All | CRUD | CRUD | Read Own | Pay Own / Read Own | — | CRUD / Reconcile |
| **Owner Disbursements** | Read All | CRUD | Create/Read | Read Own | — | — | Create/Read |
| **Maintenance Requests** | Read All | CRUD | CRUD + Dispatch | Read Own Props | Create/Read Own | Read Assigned | Read Invoices |
| **Work Orders & Time Logs** | Read All | CRUD | CRUD | Read Own Props | — | Update Assigned / Clock | — |
| **Documents** | Read All | CRUD | CRUD | Upload/Read Own | Upload/Read Own | Read WO Photos | Read Receipts |
| **Communications & Broadcasts** | System | CRUD | CRUD | Msg PM/Staff | Msg Offices | Msg PM/Tenant | Msg Delinquent |
| **Reports & Exports** | Platform | Org Reports | Org Reports | Own Portfolio | Own Ledger PDF | Own History | Aging & Recovery |
| **Profile & Security** | Own | Own + Provision | Own | Own + Bank ACH | Own + Permits | Own | Own |

---

## 6. REST API Blueprint (`/api/v1`)

All endpoints require `Authorization: Bearer <accessToken>` unless marked `Public`, return `{ data, meta? }` on success and `{ error: { code, message, details? } }` on failure (`400`, `401`, `403`, `404`, `409`, `422`, `500`).

| Group | Method & Route | Purpose | Roles | Key Request / Query | Response & Tables |
|---|---|---|---|---|---|
| **Auth** | `POST /api/v1/auth/login` | Authenticate user | Public | `{ email, password, rememberMe }` | `{ accessToken, refreshToken, user }` (`users`) |
| **Auth** | `POST /api/v1/auth/signup` | Register PM/Tenant/Owner | Public | `{ fullName, email, password, role, companyName?, inviteCode? }` | `{ accessToken, user }` (`users`, `companies`) |
| **Auth** | `POST /api/v1/auth/refresh` | Rotate tokens | Public | `{ refreshToken }` | `{ accessToken, refreshToken }` |
| **Auth** | `POST /api/v1/auth/logout` | Revoke refresh token | Any Auth | `{ refreshToken }` | `204 No Content` |
| **Auth** | `POST /api/v1/auth/forgot-password` / `reset-password` | Password recovery | Public | `{ email }` / `{ token, newPassword }` | `{ message }` (`users`) |
| **Users / RBAC** | `GET/PATCH /api/v1/users/me` | Own profile & password | Any Auth | `{ fullName?, phone? }` / `PATCH /password` | `UserProfile` (`users`) |
| **Users / RBAC** | `GET/POST/PATCH /api/v1/users` & `GET/PUT /api/v1/roles/permissions` | Staff provisioning & RBAC | `COMPANY_ADMIN`, `SUPER_ADMIN` | `{ fullName, email, role }` / `PermissionMatrix` | `User[]` (`users`, `roles`, `role_permissions`) |
| **Companies** | `GET/POST/PATCH/DELETE /api/v1/companies` | SaaS tenant management | `SUPER_ADMIN` | `{ name, plan, status }` | `Company[]` (`companies`) |
| **Properties** | `GET/POST/PATCH/DELETE /api/v1/properties` | Property CRUD & drafts | `COMPANY_ADMIN`, `PM`, `OWNER`(R) | `{ name, type, address, ownerId, totalUnits, isDraft }` | `Property[]` (`properties`) |
| **Units** | `GET/POST/PATCH/DELETE /api/v1/units` | Unit CRUD & status | `COMPANY_ADMIN`, `PM`, `OWNER`(R) | `?propertyId=` / `{ propertyId, unitNumber, marketRent, status }` | `Unit[]` (`units`) |
| **Owners** | `GET/POST/PATCH /api/v1/owners` & `PUT /owners/me/bank-ach` | Owner directory & ACH | `COMPANY_ADMIN`, `PM`, `OWNER`(Me) | `{ bankName, routingNumber, accountNumber }` | `Owner` (`owners`, `users`) |
| **Tenants** | `GET/POST/PATCH /api/v1/tenants` | Tenant KYC & directory | `COMPANY_ADMIN`, `PM`, `COLLECTION`(R) | `?propertyId=&status=` / `{ firstName, lastName, email, phone, ... }` | `Tenant[]` (`tenants`, `users`) |
| **Leases** | `GET/POST/PATCH /api/v1/leases` & `POST /leases/:id/{renew,move-in,move-out}` | Lease lifecycle | `COMPANY_ADMIN`, `PM`, `TENANT`(R), `OWNER`(R) | `{ unitId, tenantId, startDate, endDate, monthlyRent, securityDeposit }` | `Lease` (`leases`, `units`) |
| **Invoices** | `GET/POST/DELETE /api/v1/invoices` & `POST /invoices/:id/notice` | Billing & AI notices | `COMPANY_ADMIN`, `PM`, `COLLECTION`, `TENANT`(R) | `?status=&tenantId=` / `{ tenantId, leaseId, dueDate, lineItems[] }` | `Invoice` (`rent_invoices`, `invoice_line_items`) |
| **Payments** | `GET/POST/PATCH /api/v1/payments` & `POST /payments/intent` | Atomic payment + FIFO | `COMPANY_ADMIN`, `PM`, `COLLECTION`, `TENANT`(Own) | `{ tenantId, invoiceId?, amount, method, idempotencyKey }` | `{ payment, allocations[], ledgerEntries[] }` (`payments`, `payment_allocations`, `financial_ledger_entries`) |
| **Ledger** | `GET /api/v1/ledger` & `GET /api/v1/ledger/export` | Double-entry ledger | `COMPANY_ADMIN`, `PM`, `COLLECTION`, `OWNER`(Own), `TENANT`(Own) | `?propertyId=&type=&startDate=&endDate=&format=` | `LedgerEntry[]` + summary (`financial_ledger_entries`) |
| **Late Fees** | `POST /api/v1/late-fees/run` & `POST /late-fees/:id/waive` | Run/waive late fees | `COMPANY_ADMIN`, `PM`, `COLLECTION` | `{ asOfDate? }` / `{ reason }` | `{ appliedCount, entries[] }` (`late_fees`, `rent_invoices`) |
| **Disbursements** | `GET/POST /api/v1/disbursements` | Owner payouts & statements | `COMPANY_ADMIN`, `PM`, `COLLECTION`, `OWNER`(Own) | `?ownerId=&year=` / `{ ownerId, periodMonth }` | `OwnerDisbursement[]` (`owner_disbursements`, `owner_expenses`, `management_fees`) |
| **Maintenance** | `GET/POST/PATCH /api/v1/maintenance` & `POST /maintenance/:id/dispatch` | Tickets & dispatch | `PM`, `ADMIN`, `TENANT`(Own), `OWNER`(R) | `{ unitId, category, priority, description }` | `MaintenanceRequest` (`maintenance_requests`, `work_orders`) |
| **Work Orders** | `GET /api/v1/work-orders` & `POST /work-orders/:id/{accept,reject,start,complete}` | Staff execution & costing | `STAFF`, `PM`, `ADMIN` | `{ laborCost, materialCost, resolutionNotes }` | `WorkOrder` (`work_orders`, `owner_expenses`, `financial_ledger_entries`) |
| **Inspections** | `GET/POST/PATCH /api/v1/inspections` & `/templates` | Move-in/out & routine | `PM`, `ADMIN`, `STAFF` | `{ unitId, type, scheduledAt, checklist }` | `Inspection` (`inspections`) |
| **Documents** | `GET/POST/DELETE /api/v1/documents` & `GET /documents/:id/download-url` | Presigned S3 vault | Role-scoped | `multipart` or `{ title, category, mimeType, sizeBytes }` | `{ document, presignedUrl }` (`documents`) |
| **Comms** | `GET/POST /api/v1/conversations/:id/messages` & `POST /broadcasts` | Chat & SMS/Email blasts | Role-scoped | `{ body, attachments[] }` / `{ targetGroup, channels[] }` | `Message` / `Broadcast` (`communications`) |
| **Notifications** | `GET/PATCH/DELETE /api/v1/notifications` | Alert feed & read state | Any Auth | `?status=&module=` | `{ items[], unreadCount }` (`notifications`) |
| **Reports** | `GET /api/v1/reports/:type` & `POST /reports/:type/export` | Financial & ops reports | `PM`, `ADMIN`, `COLLECTION`, `OWNER`(Own) | `?propertyId=&unitId=&startDate=&endDate=` | Report payload / export job |
| **Settings** | `GET/PUT /api/v1/company/settings` & `POST /company/assets/delete` | Policy, gateways, QB | `COMPANY_ADMIN`, `PM`(R) | `{ lateFeeType, lateFeeAmount, gracePeriodDays, ... }` | `CompanySettings` (`company_settings`, `audit_logs`) |

---

## 7. Financial Business Rules & Pending Client Approvals (Phase 5)

| # | Rule / Question | Existing Frontend Behavior & Formula | Proposed Backend Handling | Financial Impact | Client Approval? |
|---|---|---|---|---|---|
| 1 | **Late fee: `$50` flat or `5%` of rent?** | `(tabs)/rent.tsx:377` hardcodes `$50`; `TenantPortal.tsx:1608` says `$50` vs `L4392` says `5%`; `CompanySettings.tsx:462` supports both. | Configurable `late_fee_type` (`FLAT` \| `PERCENTAGE`) + `late_fee_amount`. | Direct tenant charge & owner revenue impact. | **YES** |
| 2 | **Grace period: How many days?** | `CompanySettings.tsx:450` defaults to `10` days; `TenantPortal.tsx:1608` & `ledgerStore.ts:120` say `5` days. | Configurable `grace_period_days` integer (applied to `due_date + grace_period_days`). | Determines when late fees trigger. | **YES** |
| 3 | **Late fee: Company-wide or lease-specific?** | `CompanySettings.tsx` is company-wide; `pmStore.ts:146` `ResidentOption` has per-resident `graceDays`/`lateFeeFlat`. | Company default in `company_settings` with optional per-lease override in `leases`. | Overrides for commercial/special leases. | **YES** |
| 4 | **Payment allocation: FIFO or invoice-specific?** | `pmStore.ts:844-871` uses FIFO (`isOpeningBalance` first, then `sortOrder`); `invoicesStore.ts:331` targets specific `invoiceId`. | Support explicit `invoiceId` allocation when provided, falling back to FIFO by `due_date ASC`. | Affects which invoices show Paid/Overdue & late fees. | **YES** |
| 5 | **Overpayment: Tenant credit or block?** | `pmStore.ts:881` & `ledgerStore.ts:304` clamp `Math.max(0, balance - payment)` (silently discarding excess!). | Record excess in `tenant_credits` (recommended) OR reject `amount > balanceDue` with `422`. | Prevents lost customer funds in accounting. | **YES** |
| 6 | **ACH convenience fee: `$0`?** | `TenantPortal.tsx:697` uses `$0` for ACH. | Store fee schedule on backend; compute server-side in `/payments/intent`. | Processing cost allocation. | **YES** |
| 7 | **Credit card fee: `2.9%`?** | `TenantPortal.tsx:697` uses `numericPayAmount * 0.029`. | Compute server-side; store in `payments.convenience_fee`. | Must match Stripe/merchant contract. | **YES** |
| 8 | **Debit card fee: `$4.99` flat?** | `TenantPortal.tsx:697` uses `4.99` flat. | Compute server-side; store in `payments.convenience_fee`. | Must match merchant contract. | **YES** |
| 9 | **Who pays convenience fees?** | `TenantPortal.tsx:703` adds `convenienceFee` to `totalCharged` (tenant pays). | Configurable `convenience_fee_payer` (`TENANT` \| `LANDLORD`). | Affects tenant checkout total vs owner net. | **YES** |
| 10 | **Owner operating expenses: Actual or `12%` estimate?** | `OwnerPortal.tsx:2695` hardcodes `Math.round(monthlyGrossRent * 0.12)`. | Sum actual `owner_expenses` + `management_fees` for the period (no static 12%). | Core Owner ROI & payout accuracy. | **YES** |
| 11 | **Management fee: `8%` on late/parking fees?** | `OwnerPortal.tsx:2036` applies `8%` (`* 0.92`) to all new payments, while `INITIAL_FINANCIALS` `L266-267` has `0%` on Late/Parking fees. | Apply `mgmt_fee_pct` only to categories configured as fee-eligible (e.g., `RENT` only). | Changes Owner net payout & PM revenue. | **YES** |
| 12 | **Completed work orders: Auto-debit Owner or Tenant ledger?** | `maintenance.tsx:658` & `StaffPortal.tsx:793` claim `"Linked to owner ledger"` in Alerts only. | Inside DB transaction on `complete`: create `owner_expenses` + `financial_ledger_entries` debit (and optional tenant chargeback invoice). | Directly alters Owner payout & Tenant balance. | **YES** |
| 13 | **Move-out deficit: Generate additional tenant invoice?** | `LeasingModule.tsx:1691` computes `Math.max(0, deposit - damages - unpaidRent)`, ignoring deficit. | If `damages + unpaidRent > deposit`, auto-create `rent_invoices` for `deficit`. | Recovery of move-out damages. | **YES** |
| 14 | **Collection aging: Which overdue buckets?** | `(tabs)/rent.tsx:782` uses `0-30`, `31-60`, `60+`; `CollectionPortal.tsx:35` uses `1-30`, `31-60`, `60+`. | Standardize on `CURRENT`, `1-30`, `31-60`, `61-90`, `90+` days past `due_date`. | Reporting & collections prioritization. | **YES** |
| 15 | **Pending payments: Count in Total Collections?** | `CollectionPortal.tsx:291` sums `Pending` into `totalCollections`; `paymentsStore.ts:163` excludes `Pending`. | Exclude `PENDING` from `Total Collections`; show separately in `Pending Approvals`. | Prevents overstating settled cash. | **YES** |

---

## 8. Existing Stores & Data Migration Mapping (Phase 6)

### 8.1 Current Store Inventory & Conflicts (Verified)
1. **`pmStore.ts` (`@wll_pm_store_v1`, `L347`):** Holds `PropertyRecord`, `UnitRecord`, `TenantDirectoryRecord`, `CreatedInvoiceItem`, `LedgerEntryItem`. Seeded with `Property 1`, `Divyansh Pal 2`, `John Doe`.
2. **`mockData.ts` (No persistence):** Holds `PROPERTIES_DATA`, `TENANTS_DATA`, `RENT_PAYMENTS_DATA`, `MAINTENANCE_DATA`, `NOTIFICATIONS_DATA`, `VENDORS_DATA`, `LEASES_DATA`, `STORED_FILES_DATA`. Used by `property/[id].tsx`, `BrandHeader.tsx`, `reports.tsx`.
3. **`invoicesStore.ts` (In-memory):** Holds `TenantInvoice` + `RESIDENTS_DIRECTORY` (`Stark 007`, `Robert Johnson`, `Divyansh Pal`, `dsd dsfsd`). Used by `TenantInvoicesModule.tsx` & `CollectionPaymentsModule.tsx`.
4. **`ledgerStore.ts` (In-memory):** Holds `LedgerEntry` (`led-2` has inconsistent `runningBalance: 250` vs `1200 - 1000 = 200`). Used by `RentLedgerModule.tsx`.
5. **`paymentsStore.ts` (`@whatslandlord_payments_records_v1`, `L32`):** Holds `PaymentRecord`. Used by `CollectionPaymentsModule.tsx` & `CollectionPortal.tsx` KPI 1.
6. **`collectionProfileService.ts` (`@whatslandlord_collection_profile_v1`, `@whatslandlord_collection_auth_token_v1`, `L22-23`):** Holds `UserProfile` + SHA-256 hash + hardcoded password backdoors.
7. **`i18n.ts` (`whatslandlord_tenant_lang`, `L5`):** Persists `EN`/`ES` preference (keep local).

### 8.2 Migration Mapping
| Existing Store | Target Backend Entity | Target API Endpoint | Frontend Consumers |
|---|---|---|---|
| `pmStore.properties` / `mockData.PROPERTIES_DATA` | `properties` | `/api/v1/properties` | `(tabs)/dashboard`, `(tabs)/properties`, `OwnerPortal`, `property/[id]` |
| `pmStore.units` | `units` | `/api/v1/units` | `(tabs)/properties`, `OwnerPortal`, `LeasingModule`, `reports` |
| `pmStore.tenants` / `mockData.TENANTS_DATA` / `RESIDENTS_DIRECTORY` | `tenants` + `users` | `/api/v1/tenants` | `(tabs)/tenants`, `TenantPortal`, `TenantInvoicesModule`, `reports` |
| `pmStore.invoices` / `invoicesStore` | `rent_invoices` + `invoice_line_items` | `/api/v1/invoices` | `(tabs)/rent`, `TenantInvoicesModule`, `CollectionPortal` |
| `paymentsStore` / `mockData.RENT_PAYMENTS_DATA` | `payments` + `payment_allocations` | `/api/v1/payments` | `(tabs)/rent`, `CollectionPaymentsModule`, `TenantPortal`, `reports` |
| `pmStore.ledgerEntries` / `ledgerStore` | `financial_ledger_entries` | `/api/v1/ledger` | `(tabs)/rent`, `RentLedgerModule`, `OwnerPortal`, `TenantPortal` |
| `collectionProfileService` | `users` + `auth` | `/api/v1/auth/*`, `/api/v1/users/me` | `CollectionProfileModule`, `profile.tsx` |

### 8.3 Safe Migration Strategy
1. Keep `whatslandlord_tenant_lang` in `AsyncStorage` as client UI preference.
2. On first authenticated launch after backend cutover, read `@wll_pm_store_v1` and `@whatslandlord_payments_records_v1`; if non-seed user-created records exist, offer a one-time **"Export Local Demo Data / Import to Sandbox"** utility before clearing legacy `AsyncStorage` keys.
3. Introduce `@tanstack/react-query` (or thin typed `apiClient` + domain hooks) to replace `pmStore`/`invoicesStore`/`ledgerStore`/`paymentsStore` incrementally module-by-module without breaking UI components.

---

## 9. Backend Technology Recommendation (Phase 7)

**Recommended Stack:**
- **Runtime & Framework:** **Node.js (LTS) + TypeScript + NestJS** *(over bare Express: NestJS provides built-in DI, modular boundaries matching the 22 domain modules, Guards for RBAC, Pipes for DTO validation, and OpenAPI/Swagger generation)*.
- **Database & ORM:** **MySQL 8.0+ (InnoDB) + Prisma ORM** (`provider = "mysql"`) *(client's final technology decision; MySQL provides ACID transactions, `CHECK` constraints (8.0.16+), `JSON` type for flexible fields, and `SELECT ... FOR UPDATE` row-level locking; partial unique indexes and RLS are handled at the application layer via NestJS Guards and Prisma middleware)*.
- **Auth & Security:** `argon2` + `passport-jwt` (15m access + 30d rotated refresh) + `helmet` + `@nestjs/throttler`.
- **Payments:** **Stripe** (Cards + ACH/Plaid) with idempotency keys and signed webhook verification.
- **File Storage:** **AWS S3** (or Cloudflare R2) with presigned URLs.
- **Background Jobs & Notifications:** **BullMQ + Redis** for daily late-fee cron, monthly rent invoice generation, scheduled reports, and async SendGrid (Email) / Twilio (SMS) / Expo Push dispatch.
- **Validation & Observability:** `class-validator` / `zod` + `pino` structured JSON logging + Sentry.

---

## 10. Frontend-to-Backend Integration Plan (Phase 8)

### Pre-Integration Frontend Fixes Required
1. Replace `roleStore.setRole` calls in `GlobalNavigationDrawer.tsx` and `profile.tsx` with server-driven auth context (`AuthContext` hydrated from `/api/v1/users/me`).
2. Fix broken write-back wrappers in `(tabs)/rent.tsx:114-129` (`setInvoicesList`/`setLedgerList`) and `(tabs)/tenants.tsx:179-188` (`setTenantsList`).
3. Implement missing modals in `maintenance.tsx` (`showCreateWorkOrderModal`, `showScheduleInspectionModal`) and `LeasingModule.tsx` (`selectedApp`, `selectedMoveOut`).
4. Wire `expo-document-picker` / `expo-image-picker` in `documents.tsx`, `OwnerPortal.tsx`, `TenantPortal.tsx`, and `StaffPortal.tsx`.
5. Add standardized `<LoadingSkeleton />`, `<ErrorRetryBanner />`, and `<EmptyState />` components across all list/dashboard screens, plus cursor/page pagination (`?page=1&limit=20`).

---

## 11. Implementation Roadmap (Phase 9)

| Step | Phase | Can Proceed Now? | Dependencies & Approvals | Key Deliverables & Verification |
|---|---|---|---|---|
| 1 | Backend Foundation | **Yes** | None | NestJS + TypeScript + Docker Compose (MySQL 8.0 + Redis) + `/health` |
| 2 | Database & Prisma Schema | **Partial** | Core entities now; financial tables after Phase 5 sign-off | `schema.prisma` + initial migrations + seed script |
| 3 | Authentication | **Yes** | None | `/auth/login`, `/signup`, `/refresh`, `/logout`, `/forgot-password` + `argon2` + unit/e2e tests |
| 4 | Roles & Permissions | **Partial** | Client confirmation of Role-Permission Matrix | `RolesGuard`, `CompanyScopeGuard`, `/roles/permissions` |
| 5 | Company & Properties | **Yes** | Steps 2–4 | `/companies`, `/properties` + multi-company isolation tests |
| 6 | Units, Owners, Tenants, Leases | **Yes** | Step 5 | `/units`, `/owners`, `/tenants`, `/leases` |
| 7 | Invoices & Rent Collection | **WAIT** | **Client approval of Rules #1–3, #14** | `/invoices`, `/late-fees/run`, BullMQ cron |
| 8 | Payments & Financial Ledger | **WAIT** | **Client approval of Rules #4–13, #15** | Atomic `/payments`, Stripe webhooks, double-entry `financial_ledger_entries` |
| 9 | Maintenance & Inspections | **WAIT (Costing)** | **Client approval of Rule #12** | `/maintenance`, `/work-orders`, `/inspections` |
| 10 | Documents & Communications | **Yes** | Steps 3–4 | S3 presigned `/documents`, `/conversations`, `/broadcasts` |
| 11 | Notifications | **Yes** | Steps 3–4 | `/notifications`, Expo Push + unread count sync |
| 12 | Reports & Dashboards | **WAIT** | **Client approval of Rules #10–15** | Server-side `/reports/*`, CSV/PDF/Excel exports |
| 13 | Frontend API Integration | **WAIT** | Steps 3–12 + pre-integration fixes | Replace mock stores with React Query + `AuthContext` |
| 14 | Testing & Deployment | **WAIT** | All above | E2E financial reconciliation tests, load tests, CI/CD |

---

## 12. Risks & Dependencies

1. **Financial Discrepancy Risk (High):** Implementing invoices, payments, or owner payouts before client sign-off on late fees, management fees, convenience fees, and overpayment handling will require costly ledger migrations.
2. **Pre-Existing Dirty Git Tree (Medium):** `expo/` has 13 modified/deleted tracked files and untracked assets; any future frontend integration branch must coordinate with `Divyansh Pal`.
3. **Auth / Role-Escalation Risk (High):** Current frontend allows unrestricted role switching; must be locked down in both `_layout.tsx` and backend guards before any staging/production exposure.
4. **Cascade Delete Risk (Medium):** Deleting a `Property` or `Company` must never cascade-delete `rent_invoices`, `payments`, or `financial_ledger_entries`; enforce `ON DELETE RESTRICT` on financial FKs and use soft deletes (`deleted_at`).

---

## 13. Final Backend Readiness Gate (Phase 10)

| Gate Question | Status | Notes |
|---|---|---|
| 1. Is the existing frontend ready for backend integration? | **PARTIALLY READY** | UI shells are rich, but broken store wrappers, missing modals, and client-side role switching must be fixed first. |
| 2. Is the database architecture fully defined? | **READY** | 29-table relational schema designed with FKs, indexes, enums, and multi-company isolation. |
| 3. Are all financial business rules confirmed? | **CLIENT APPROVAL REQUIRED** | 15 financial rules identified with conflicting/hardcoded frontend formulas. |
| 4. Is authentication architecture defined? | **READY** | JWT + rotated refresh tokens + `argon2` + RBAC + `expo-secure-store` blueprint complete. |
| 5. Is the role-permission matrix complete? | **PARTIALLY READY** | Matrix drafted for all 7 roles; needs client sign-off on edge permissions (e.g., `admin` vs `property_manager`). |
| 6. Are existing stores mapped to backend entities? | **READY** | All 6 stores/services mapped to target entities, endpoints, and consumers. |
| 7. Are API endpoints fully documented? | **READY** | Versioned `/api/v1` REST contracts documented across all 22 modules. |
| 8. Is local data migration planned? | **READY** | `AsyncStorage` keys inventoried with safe export/import preservation strategy. |
| 9. Can backend development safely begin? | **PARTIALLY READY** | Foundation, Auth, RBAC, Companies, Properties, Units, Tenants, Leases, Documents, Notifications can begin; **Financial/Billing/Reports are BLOCKED** pending client rule approval. |
| 10. What must be completed before production deployment? | **BLOCKED** | Client sign-off on all 15 financial rules, store unification, RBAC enforcement, Stripe/S3 integration, and full E2E regression testing. |

### Final Verdict
**`READY FOR LIMITED BACKEND FOUNDATION ONLY`**  
*(Auth, RBAC, Companies, Properties, Units, Tenants, Leases, Documents, and Notifications may proceed once approved; Financial, Invoicing, Ledger, and Payout modules remain **BLOCKED** until the client approves the 15 financial rules in Section 7.)*
