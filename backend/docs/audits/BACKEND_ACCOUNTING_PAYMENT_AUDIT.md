# Backend Accounting, Payment Gateway, and Internal Reminder Audit

**Audit date:** 2026-12-17  
**Scope:** Backend source, Prisma schema, and safe local verification commands  
**Method:** Read-only code and database-schema audit. No source edits, Prisma migrations, database writes, package installation, or production/shared database access were performed.

## Executive Summary

The backend has a functional rent-billing ledger at the application level, but it does not implement a formal accounting system or a Razorpay integration.

Key findings:

- **Accounting:** Missing chart of accounts, account groups, journal entries, journal lines, general ledger postings, reversals, trial balance, and true double-entry enforcement.
- **Invoice:** CRUD, scoped queries, cent-safe calculations, payment allocations, outstanding balances, and tenant balance updates are partially implemented. Tax fields and invoice-PDF generation are missing.
- **Payment:** Manual `RentPayment` recording and allocation are implemented with basic duplicate-reference protection and transactions. There is no Razorpay SDK, order creation, signature validation, webhook handling, webhook idempotency, or refund support.
- **Reminder:** Internal notifications exist, but no invoice reminder scheduling, configuration, history, retry model, overdue/upcoming job, or manual reminder trigger exists.
- **Security:** JWT, company scope, and role guards are present. Core billing operations are heavily role-scoped, and tenant direct settlement is blocked.
- **Verification:** Prisma schema validation, backend TypeScript compilation, and all 30 Jest suites (195 tests) passed.

## 1. Current Backend Architecture

- Framework: NestJS 11
- API: REST with global `/api/v1` prefix
- ORM: Prisma 6
- Database: MySQL 8
- Validation: global `ValidationPipe` with whitelist and non-whitelisted-property rejection
- Authentication: Passport JWT
- HTTP security: Helmet and CORS allowlist
- Modules include auth, users, properties, tenants, leases, maintenance, documents, notifications, settings, billing, expenses, and communications.

Primary financial modules:

- [billing.controller.ts](../../src/modules/billing/billing.controller.ts)
- [billing.service.ts](../../src/modules/billing/billing.service.ts)
- [financial-calculator.ts](../../src/modules/billing/financial-calculator.ts)
- [financial-ledger.ts](../../src/modules/billing/financial-ledger.ts)
- [expenses.service.ts](../../src/modules/expenses/expenses.service.ts)
- [notifications.service.ts](../../src/modules/notifications/notifications.service.ts)

## 2. Existing Prisma Models

### Core and tenancy

- `Company`
- `CompanySetting`
- `User`
- `Property`
- `PropertyUnit`
- `PropertyStaff`
- `Tenant`
- `Lease`

### Billing and payments

- `RentInvoice`
- `RentPayment`
- `RentPaymentAllocation`

### Financial-adjacent

- `Expense`
- `Notification`
- `StoredDocument`

### Missing or not represented

- Chart of accounts/account groups
- Journal entry and journal line
- Bank account
- Bank transaction
- Payment gateway order
- Payment webhook event
- Invoice reminder
- Dedicated scheduled-job/audit record

## 3. Existing APIs

All routes below are under `/api/v1`.

### Invoice APIs

| Method | Route | Roles | Purpose |
|---|---|---|---|
| `GET` | `/invoices` | SUPER_ADMIN, PROPERTY_MANAGER, OWNER, TENANT | Scoped invoice list |
| `POST` | `/invoices` | PROPERTY_MANAGER | Create invoice |
| `GET` | `/invoices/:id` | SUPER_ADMIN, PROPERTY_MANAGER, OWNER, TENANT | Scoped invoice detail |
| `PATCH` | `/invoices/:id` | PROPERTY_MANAGER | Update amount, due date, or status |
| `DELETE` | `/invoices/:id` | PROPERTY_MANAGER | Delete only if no payment history |
| `GET` | `/invoices/:id/late-fee-preview` | PROPERTY_MANAGER | Preview configured late fee |

### Payment APIs

| Method | Route | Roles | Purpose |
|---|---|---|---|
| `GET` | `/payments` | SUPER_ADMIN, PROPERTY_MANAGER, OWNER, TENANT | Scoped payment history |
| `POST` | `/payments/quote` | PROPERTY_MANAGER, TENANT | Convenience-fee quote |
| `POST` | `/payments` | PROPERTY_MANAGER | Manual payment recording |
| `GET` | `/payments/:id` | SUPER_ADMIN, PROPERTY_MANAGER, OWNER, TENANT | Scoped payment detail |

### Billing and financial reporting APIs

| Method | Route | Roles | Purpose |
|---|---|---|---|
| `GET` | `/billing/owner-summary` | SUPER_ADMIN, PROPERTY_MANAGER, OWNER | Owner financial statement |
| `GET` | `/billing/dashboard` | SUPER_ADMIN, PROPERTY_MANAGER, OWNER | Billing dashboard totals |
| `GET` | `/billing/superadmin-summary` | SUPER_ADMIN | Platform financial summary |
| `GET` | `/billing/audit-ledger` | SUPER_ADMIN, PROPERTY_MANAGER, OWNER | Debit/credit presentation list |
| `GET` | `/billing/monthly-rent` | SUPER_ADMIN, PROPERTY_MANAGER, OWNER | Monthly rent summary |
| `GET` | `/billing/monthly-expenses` | SUPER_ADMIN, PROPERTY_MANAGER, OWNER | Monthly expense summary |

### Notification API

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/notifications` | Current user's in-app notifications |
| `PATCH` | `/notifications/read-all` | Mark all current-user notifications read |
| `PATCH` | `/notifications/:id/read` | Mark one notification read |

## 4. Accounting Audit

### Present

- Expense CRUD and payment-status tracking.
- Cent-safe JavaScript calculations.
- `RentPaymentAllocation` enables payment-to-invoice mapping.
- Tenant balance is recalculated in transactions.
- An application ledger view produces debit and credit entries for invoices and payments.
- Owner statements, dashboard totals, monthly rent, monthly expenses, and audit-ledger views exist.
- Invoice and payment mutations use Prisma interactive transactions.
- Tenant and invoice rows are locked with `SELECT ... FOR UPDATE` during relevant mutations.

### Missing

| Area | Current status |
|---|---|
| Chart of Accounts | Missing |
| Account Groups | Missing |
| Journal Entries | Missing |
| Journal Entry Lines | Missing |
| Double-entry enforcement | Missing |
| General Ledger posting | Missing |
| Account Ledger | Only a derived/billing presentation ledger exists |
| Bank Account Management | Missing |
| Bank Transactions | Missing |
| Trial Balance | Missing |
| Formal financial reports | Partial summary/report calculations only |
| Journal reversal | Missing |
| Posting status/period controls | Missing |
| Immutable audit trail | Missing; mutations are ordinary Prisma updates/deletes |
| Duplicate posting prevention | Missing |

The `GET /billing/audit-ledger` implementation is a reporting projection, not a balanced accounting journal. It can display combined invoice debit and payment credit items, but it does not create persisted balanced journal entries or verify posted debit equals credit.

### Financial integrity findings

- **Positive:** Invoice/payment amounts are converted to integer cents to reduce floating-point drift.
- **Positive:** Invoice updates reject amounts lower than already-paid allocations.
- **Positive:** Invoice deletion is blocked after payment/allocations exist.
- **Positive:** `TENANT` cannot mark a payment as directly paid.
- **Positive:** Payment and invoice mutations use transactions and row locks.
- **Gap:** Expense calculations use decimal multiplication in some paths rather than a shared cent-based utility.
- **Gap:** The manual payment API does not distinguish a settled bank transaction from an internally recorded payment.
- **Gap:** Overpayment handling exists as tenant credit, but there is no formal receivable/cash clearing journal.
- **Gap:** No ledger transaction hash, posting ID, reversal reference, fiscal period, or immutable journal history.

## 5. Invoice Implementation Status

### Implemented

- Create, read, update, delete.
- Optional custom `invoiceNo`; otherwise a timestamp-suffix number such as `INV-<6 digits>`.
- Lease ownership validation.
- Company/manager/owner/tenant filtering.
- Amount and due-date validation.
- Cent-safe invoice amount calculations.
- Payment allocation and outstanding-balance recalculation.
- Paid status is not allowed to be set directly on invoice update.
- Delete blocked when invoice has payment history.
- Late-fee preview based on company settings.
- Tenant balance synchronization.

### Missing or weak

- No tax lines or tax totals.
- No invoice line-item model.
- No tax rule or tax jurisdiction model.
- No formal invoice numbering sequence/concurrency-safe generator.
- Timestamp suffixes are not guaranteed unique at scale and could collide; a database-unique constraint exists on `invoiceNo`, but the application should generate values within a serial sequence.
- No invoice PDF endpoint; only lease PDF generation exists.
- No invoice issue/sent/void/partially-paid lifecycle model.
- `PaymentStatus` conflates invoice and payment status; a dedicated invoice state is preferred.
- Status updates such as overdue require explicit application logic/jobs; no scheduled overdue updater exists.
- No recurring invoice generation.
- No invoice-specific due-date reminder schedule.
- No audit trail for invoice edits or voiding.
- No formal credit note/refund invoice.

## 6. Payment Implementation Status

### Implemented

- Manual payment history and payment detail.
- Payment status and method enums.
- Payment-to-invoice allocation.
- Paid amount and outstanding balance derived from allocations plus legacy direct payments.
- Duplicate reference-number check within tenant/company scope.
- Payment amount cannot exceed invoice remaining balance.
- Already-paid invoice duplicate settlement guard.
- Tenant and invoice row locking in transactions.
- Payment notification after successful manual recording.
- Payment convenience-fee quote.

### Missing or weak

- No gateway order/session model.
- No Razorpay SDK dependency.
- No Razorpay order creation endpoint.
- No Razorpay checkout data/short identifier.
- No Razorpay signature verification.
- No webhook endpoint.
- No webhook signature/header verification.
- No webhook event-idempotency table.
- No provider-event reconciliation.
- No payment pending/authorized/captured/failed/refunded state machine.
- No refund recording or refund reversal.
- No provider fee/net amount reconciliation.
- No client-supplied payment verification.
- No scheduled reconciliation for abandoned or missed webhook orders.

Tenant online settlement is correctly blocked in the current controller/service flow; this is a protective gap, not an attempted fake integration.

## 7. Razorpay Integration Status

**Status: Missing.**

No Razorpay SDK or Razorpay-specific code/configuration was found in the backend package or source. No environment variables, order APIs, signatures, webhooks, or idempotency fields exist.

The only permitted gateway for future implementation is Razorpay. Implementation must use:

- Server-created Razorpay orders.
- Server-side amount calculation in paise.
- Signed payment verification after checkout.
- Signed Razorpay webhook verification.
- Atomic, replay-safe webhook/order reconciliation.
- A provider event table keyed by Razorpay event ID.
- Refunds and reconciliation only against verified webhook/provider records.

## 8. Internal Reminder Status

**Status: Minimal notification infrastructure only; scheduled reminder system missing.**

Existing internal behavior:

- `Notification` table stores user ID, title, message, type, read state, action route, and timestamp.
- Notification creation has a small in-memory-time query-based dedupe window.
- Notification list and mark-read APIs exist.
- Payment recording creates an internal notification.

Missing:

- Upcoming-invoice reminder configuration.
- Overdue-invoice reminder configuration.
- Cron/scheduler registration.
- Scheduled upcoming-invoice scan.
- Scheduled overdue-invoice scan.
- Reminder history tied to invoice.
- Manual reminder trigger.
- Reminder status (`PENDING`, `SENT`, `FAILED`, `CANCELLED`).
- Retry count and next retry time.
- Tenant/owner/company preference/configuration.
- Duplicate prevention at the database level.
- Internal notification delivery tied to reminder completion.
- Retry handling for notification creation.

No external notification delivery implementation was found. No SMS, WhatsApp, SMTP, Gmail, or email-provider SDK is a current backend dependency.

## 9. Database Gap Analysis

### Existing models that should be reused

- `RentInvoice` for invoice ownership and amount/due-date fields.
- `RentPayment` for settled payment history.
- `RentPaymentAllocation` for invoice allocation.
- `Notification` for internal in-app notifications.
- `Expense` for AP/expense reporting.

### Proposed new models

No account or gateway model is currently present, so the following additions are justified by missing functionality.

#### `Account`

- **Purpose:** Chart-of-accounts record.
- **Fields:** `id UUID`, `companyId UUID`, `code VARCHAR`, `name VARCHAR`, `groupId UUID`, `type ENUM`, `normalBalance ENUM`, `isSystem BOOL`, `isActive BOOL`, `createdAt`, `updatedAt`.
- **Relations:** Company, AccountGroup, JournalEntryLines.
- **Foreign keys:** Company and AccountGroup.
- **Indexes:** `(companyId, code)`, `(companyId, type)`.
- **Unique constraints:** `(companyId, code)`.
- **Status:** `isActive`.
- **Ownership:** Company.

#### `AccountGroup`

Also proposed separately even though the user requested the Account model. It is required for a real chart structure.

- **Purpose:** Asset/liability/equity/revenue/expense classification.
- **Fields:** `id UUID`, `companyId UUID`, `code VARCHAR`, `name VARCHAR`, `category ENUM`, `parentId UUID nullable`, `isActive BOOL`.
- **Relations:** Company, parent group, Accounts.
- **Unique constraints:** `(companyId, code)`.
- **Indexes:** `(companyId, category)`.
- **Ownership:** Company.

#### `JournalEntry`

- **Purpose:** Immutable posting header for each balanced accounting event.
- **Fields:** `id UUID`, `companyId UUID`, `entryNumber VARCHAR`, `entryDate DATE`, `postingDate TIMESTAMP`, `sourceType VARCHAR`, `sourceId VARCHAR`, `currency CHAR(3)`, `status ENUM`, `description TEXT`, `postedByUserId UUID nullable`, `reversalOfId UUID nullable`, `createdAt`.
- **Relations:** Company, User, reversal entry, JournalEntryLines.
- **Foreign keys:** Company, posted-by user, reversal reference.
- **Indexes:** `(companyId, entryDate)`, `(companyId, status)`, `(companyId, sourceType, sourceId)`.
- **Unique constraints:** `(companyId, entryNumber)` and ideally `(companyId, sourceType, sourceId, eventKey)`.
- **Ownership:** Company.
- **Status:** `DRAFT`, `POSTED`, `REVERSED`, `VOID`.

#### `JournalEntryLine`

- **Purpose:** One debit or credit line in a journal entry.
- **Fields:** `id UUID`, `journalEntryId UUID`, `accountId UUID`, `tenantId UUID nullable`, `propertyId UUID nullable`, `leaseId UUID nullable`, `debitAmount DECIMAL(19,2)`, `creditAmount DECIMAL(19,2)`, `description VARCHAR`, `createdAt`.
- **Relations:** JournalEntry, Account, optional tenant/property/lease.
- **Foreign keys:** JournalEntry, Account, optional dimensions.
- **Indexes:** `(journalEntryId)`, `(accountId, journalEntryId)`, `(tenantId)`, `(propertyId)`.
- **Integrity constraint:** Exactly one of debit/credit is positive; reject equal debit and credit on a posted entry; both should never be positive on the same line.
- **Ownership:** Inherited through JournalEntry Company, but include `companyId` for direct scoping if the database model is used by cross-tenant queries.

#### `BankAccount`

- **Purpose:** Physical/virtual operating or trust bank account.
- **Fields:** `id UUID`, `companyId UUID`, `name VARCHAR`, `institutionName VARCHAR`, `accountType ENUM`, `maskedAccountNo VARCHAR`, `currency CHAR(3)`, `openingBalance DECIMAL(19,2)`, `currentBalance DECIMAL(19,2)`, `isActive BOOL`, `createdAt`, `updatedAt`.
- **Relations:** Company, BankTransactions.
- **Foreign key:** Company.
- **Indexes:** `(companyId, isActive)`.
- **Unique constraints:** Company plus external/account token or masked account, not raw account numbers.
- **Ownership:** Company.

#### `BankTransaction`

- **Purpose:** Bank statement/payment reconciliation record.
- **Fields:** `id UUID`, `bankAccountId UUID`, `companyId UUID`, `direction ENUM`, `amount DECIMAL(19,2)`, `currency CHAR(3)`, `transactionDate DATETIME`, `referenceNo VARCHAR`, `description TEXT`, `journalEntryId UUID nullable`, `status ENUM`, `reconciledAt DATETIME nullable`, `createdAt`.
- **Relations:** Company, BankAccount, JournalEntry.
- **Foreign keys:** Company, BankAccount, optional JournalEntry.
- **Indexes:** `(companyId, transactionDate)`, `(bankAccountId, status)`, `(companyId, referenceNo)`.
- **Unique constraints:** `(bankAccountId, externalTransactionId)` if provider/bank identifier is available.
- **Status:** `UNMATCHED`, `MATCHED`, `RECONCILED`, `REJECTED`, `REVERSED`.
- **Ownership:** Company.

#### `PaymentGatewayOrder`

- **Purpose:** Server-created Razorpay order/session linked to tenant and invoice.
- **Fields:** `id UUID`, `companyId UUID`, `tenantId UUID`, `invoiceId UUID nullable`, `provider VARCHAR`, `providerOrderId VARCHAR`, `amountPaise INT/BIGINT`, `currency CHAR(3)`, `receipt VARCHAR`, `status ENUM`, `providerResponse JSON`, `expiresAt DATETIME nullable`, `capturedAmountPaise BIGINT`, `createdAt`, `updatedAt`.
- **Relations:** Company, Tenant, optional RentInvoice, RentPayment, PaymentWebhookEvents.
- **Foreign keys:** Company, Tenant, Invoice.
- **Indexes:** `(companyId, status)`, `(tenantId, createdAt)`, `(invoiceId)`.
- **Unique constraints:** `(provider, providerOrderId)`; `(companyId, receipt)`.
- **Status:** `CREATED`, `ATTEMPTED`, `AUTHORIZED`, `PAID`, `FAILED`, `EXPIRED`, `REFUND_PENDING`, `REFUNDED`.
- **Ownership:** Company and tenant.

#### `PaymentWebhookEvent`

- **Purpose:** Immutable Razorpay webhook delivery record for replay protection and audit.
- **Fields:** `id UUID`, `companyId UUID nullable`, `provider VARCHAR`, `providerEventId VARCHAR`, `eventType VARCHAR`, `payloadHash CHAR(64)`, `signatureValid BOOL`, `receivedAt DATETIME`, `processedAt DATETIME nullable`, `status ENUM`, `attemptCount INT`, `errorMessage TEXT nullable`, `gatewayOrderId UUID nullable`, `payload JSON`.
- **Relations:** Optional Company and PaymentGatewayOrder.
- **Foreign keys:** Company and gateway order where identifiable.
- **Indexes:** `(provider, providerEventId)`, `(status, receivedAt)`, `(gatewayOrderId)`.
- **Unique constraints:** `(provider, providerEventId)` or `(provider, payloadHash, providerEventId)` according to provider semantics.
- **Status:** `RECEIVED`, `PROCESSING`, `PROCESSED`, `FAILED`, `IGNORED`.
- **Ownership:** Company once event can be safely scoped; provider event identity remains immutable.

#### `InvoiceReminder`

- **Purpose:** Scheduled and manual internal reminder records.
- **Fields:** `id UUID`, `companyId UUID`, `invoiceId UUID`, `tenantId UUID`, `ruleType ENUM`, `scheduledAt DATETIME`, `triggeredAt DATETIME nullable`, `status ENUM`, `channel ENUM`, `recipientUserId UUID`, `title VARCHAR`, `message TEXT`, `notificationId UUID nullable`, `attemptCount INT`, `nextRetryAt DATETIME nullable`, `errorMessage TEXT nullable`, `dedupeKey VARCHAR`, `createdAt`, `updatedAt`.
- **Relations:** Company, RentInvoice, Tenant, recipient User, existing Notification.
- **Foreign keys:** Company, RentInvoice, Tenant, recipient User, optional Notification.
- **Indexes:** `(companyId, status, scheduledAt)`, `(invoiceId, scheduledAt)`, `(recipientUserId, status)`, `(nextRetryAt)`.
- **Unique constraints:** `(companyId, dedupeKey)`.
- **Status:** `PENDING`, `QUEUED`, `SENT`, `FAILED`, `CANCELLED`, `SUPPRESSED`.
- **Ownership:** Company and tenant.

#### `InternalNotification`

This model is not recommended as a duplicate. The existing `Notification` model already serves the internal-notification purpose.

Recommended evolution of `Notification`:

- Add `companyId` and make company ownership explicit.
- Add `actorId`, `sourceType`, `sourceId`, `dedupeKey`, `expiresAt`, `deliveryStatus`, and optional `reminderId` relation.
- Preserve existing `read`, `actionRoute`, `type`, `title`, `message`, and timestamps.
- Add `(companyId, userId, read, createdAt)` and `(companyId, dedupeKey)` unique/partial constraints.
- Keep the model name `Notification` rather than introducing `InternalNotification`.

## 10. Proposed API Endpoints

### Accounting

- `POST /accounting/accounts`
- `GET /accounting/accounts`
- `PATCH /accounting/accounts/:id`
- `POST /accounting/journal-entries`
- `GET /accounting/journal-entries`
- `POST /accounting/journal-entries/:id/post`
- `POST /accounting/journal-entries/:id/reverse`
- `GET /accounting/general-ledger`
- `GET /accounting/account-ledger/:accountId`
- `GET /accounting/trial-balance`
- `GET /accounting/reports/balance-sheet`
- `GET /accounting/reports/profit-and-loss`
- `POST /accounting/bank-accounts`
- `POST /accounting/bank-transfers`
- `POST /accounting/bank-transactions/:id/reconcile`

All accounting mutations should require `PROPERTY_MANAGER` or approved accounting role and company scope. Super Admin access should be explicitly audited and, where appropriate, be tenant-planning access rather than transaction posting.

### Invoice

- `POST /invoices/:id/issue`
- `POST /invoices/:id/void`
- `POST /invoices/:id/pdf`
- `GET /invoices/:id/pdf`
- `POST /invoices/:id/credit-note`
- `POST /invoices/generate-recurring`

### Razorpay

- `POST /payments/razorpay/orders`
- `GET /payments/razorpay/orders/:id`
- `POST /payments/razorpay/verify`
- `POST /payments/razorpay/webhook` (public at transport level, cryptographically verified in application)
- `POST /payments/:id/refunds`
- `POST /payments/reconcile`

The webhook route must remain public to the transport but must reject invalid signatures and must not rely on JWT authentication for provider delivery.

### Internal reminders

- `GET /reminders/config`
- `PATCH /reminders/config`
- `GET /reminders`
- `POST /reminders/invoices/:invoiceId/trigger`
- `POST /reminders/:id/retry`
- `PATCH /reminders/:id/cancel`

Reminder jobs should create `Notification` records only; no external email/SMS/WhatsApp provider should be invoked.

## 11. Security Gaps

### Guards

- `JwtAuthGuard`, `CompanyScopeGuard`, and `RolesGuard` are present and generally used on billing.
- Notification routes use JWT only. Cross-user access is protected in the service using `userId`, but the route does not use CompanyScopeGuard or RolesGuard.
- Add explicit company ownership to notifications and use CompanyScopeGuard/role guards consistently.

### DTO validation

- Billing and expense DTOs use class-validator and global whitelist/forbid behavior.
- Monetary fields accept JavaScript numbers rather than decimal strings. Prefer decimal strings or integer minor units at API boundaries.
- Add explicit limits for amounts, dates, invoice numbers, and provider receipt lengths.
- Add webhook raw-body handling before JSON parsing for signature verification.

### Company isolation

- Billing scope is generally strong in service queries.
- Invoice creation validates lease against company/manager.
- Payment recording validates tenant and invoice relationship plus company/manager scope.
- Super Admin can intentionally access requested company or platform-wide summaries.
- Communications and notification modules contain extra isolation logic and should be regression-tested against cross-company reminder records when reminders are added.

### Idempotency and transactions

- Manual payments lock tenant/invoice rows and run interactive transactions.
- Reference-number dedupe is query-based and can race if a unique database constraint is not present.
- Add database unique constraints for payment reference/provider identity and gateway event IDs.
- Razorpay settlement and webhook reconciliation must use provider event ID and order ID as unique database keys.
- Accounting posting must create journal entries atomically with the source transaction.

### Double-entry validation

Before an entry can be posted:

- Debit lines and credit lines must both exist.
- Sum of debits must equal sum of credits by currency and cents.
- Account IDs must belong to the company.
- Posting period must be open.
- Source event must be unique.
- Reversal must never overwrite an original posted entry; create a balanced reverse entry.

## 12. Migration Risks

Implement only in a reviewed migration sequence after adding schemas in a non-production environment.

1. Add account/account-group tables and seed a conservative default chart per company.
2. Add journal entry and journal-line tables with database check constraints where supported.
3. Add bank account and transaction tables.
4. Add payment gateway order/webhook event tables and unique indexes.
5. Add reminder and notification ownership fields.
6. Backfill notifications with company/user relationships before strict constraints.
7. Preserve existing `RentPayment`/`RentInvoice` records as legacy source data.
8. Create posting routines for future invoice/payment/expense events.
9. Backfill historical events in a reversible batch job with source IDs and posted status.
10. Add not-null constraints only after historical backfill verification.

No migration or destructive SQL was run during this audit.

## 13. Implementation Roadmap

### Phase 1: Payment gateway foundation

- Install Razorpay SDK only after explicit dependency approval.
- Add `PaymentGatewayOrder` and `PaymentWebhookEvent`.
- Add Razorpay order creation and secure signature verification.
- Implement replay-safe webhook processing.
- Add refund and reconciliation flows.

### Phase 2: Formal accounting

- Add chart of accounts and account groups.
- Add journal entry/line tables.
- Implement posting service with cents and transaction guarantees.
- Add reversal and immutable source-event prevention.
- Add general ledger, account ledger, trial balance, P&L, and balance sheet.

### Phase 3: Invoice completion

- Add invoice line items and tax fields.
- Implement sequence-based numbering.
- Add issue/void/credit-note lifecycle.
- Generate invoice PDFs.
- Add recurring invoice processing.

### Phase 4: Internal reminders

- Add `InvoiceReminder` and company ownership to `Notification`.
- Add reminder configuration and cron/scheduler.
- Add upcoming/overdue reminder jobs.
- Implement DB dedupe, retry, backoff, manual trigger, cancellation, and history.
- Keep all reminder delivery in-app only.

### Phase 5: Verification

- Add integration tests for Razorpay signature and replay.
- Add cross-company negative tests.
- Add balanced-entry and reversal tests.
- Add invoice tax/allocation/refund tests.
- Add reminder duplicate/retry tests.
- Run staging migrations and reconciliation reports before production release.

## 14. Completion Percentage

| Capability | Estimated completion |
|---|---:|
| Accounting data model and posting | 5% |
| Ledger/reporting presentation | 15% |
| Invoice CRUD and allocation | 55% |
| Invoice PDF/tax/lifecycle | 10% |
| Manual payment recording | 65% |
| Razorpay integration | 0% |
| Refund/reconciliation | 0% |
| Internal notifications | 30% |
| Internal reminder scheduling/history | 5% |
| Company/role isolation for existing billing | 80% |
| Overall requested outcome | 25% |

## 15. Safe Verification Results

| Check | Result |
|---|---|
| `npx prisma validate` | Passed: Prisma schema is valid |
| `npx tsc --noEmit` | Passed |
| `npx jest --runInBand` | Passed: 30 suites, 195 tests |
| Prisma migrations | Not run |
| Database writes | Not performed |
| Package installation | Not performed |
| Source files modified | Audit report only |
