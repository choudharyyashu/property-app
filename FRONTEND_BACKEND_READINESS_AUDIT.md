# FRONTEND & BACKEND READINESS AUDIT REPORT

**Project:** WhatsLandlord (`whatslandlordapp` — Expo / React Native / Web)  
**Audit Date:** 2026-11-27  
**Audit Mode:** STRICT READ-ONLY INSPECTION  
**Target Report:** `FRONTEND_BACKEND_READINESS_AUDIT.md`

---

## 1. Project Structure Overview

The workspace root (`c:\Users\abc\Desktop\yashwant projects\property-app`) contains a single application directory `expo/`:

- **Framework & Stack (`expo/package.json`):** Expo `~58.0.20`, Expo Router `~58.0.27`, React `19.3.0`, React Native `^0.88.1`, NativeWind `^4.1.23`, TailwindCSS `^3.4.17`, TypeScript `~6.0.3`, `@react-native-async-storage/async-storage` `2.2.0`, `expo-print` `~58.0.8`, `expo-sharing` `~58.0.21`.
- **Backend Folder:** **None.** There is no backend server, API client layer, `.env` API configuration, or database schema in the repository.
- **Frontend Source (`expo/src/`):**
  - `src/app/` (35 route files): Root `_layout.tsx`, `index.tsx` (redirects to `/(auth)/login`), `(auth)/` (`login.tsx`, `signup.tsx`, `forgot-password.tsx`), `(tabs)/` (`_layout.tsx`, `dashboard.tsx`, `properties.tsx`, `tenants.tsx`, `rent.tsx`, `more.tsx`), `staff/` (`dashboard.tsx`, `tasks.tsx`, `completed.tsx`, `profile.tsx`), `property/[id].tsx`, and standalone routes (`admin.tsx`, `owner.tsx`, `tenant.tsx`, `staff.tsx`, `collection-dashboard.tsx`, `invoices.tsx`, `payments.tsx`, `rent-ledger.tsx`, `leasing.tsx`, `maintenance.tsx`, `reports.tsx`, `communications.tsx`, `documents.tsx`, `notifications.tsx`, `profile.tsx`, `settings.tsx`, `ai-assistant.tsx`, `splash.tsx`, `onboarding.tsx`).
  - `src/components/wll/` (16 feature components): `OwnerPortal.tsx` (14,791 lines), `TenantPortal.tsx` (13,741 lines), `StaffPortal.tsx` (5,634 lines), `LeasingModule.tsx` (4,069 lines), `TenantInvoicesModule.tsx` (2,803 lines), `CollectionPortal.tsx` (2,498 lines), `RentLedgerModule.tsx` (2,254 lines), `CollectionPaymentsModule.tsx` (1,949 lines), `TenantDashboard.tsx` (1,679 lines), `CollectionProfileModule.tsx` (1,591 lines), `CompanySettings.tsx` (1,335 lines), `GlobalNavigationDrawer.tsx` (847 lines), `dashboards/AllDashboards.tsx` (458 lines), `CollectionMoreDrawer.tsx` (420 lines), `AIAssistant.tsx` (311 lines), `BrandHeader.tsx` (306 lines), `FooterSection.tsx` (192 lines).
  - `src/store/`: `pmStore.ts` (995 lines), `roleStore.ts` (222 lines), `drawerStore.ts` (56 lines).
  - `src/data/`: `mockData.ts` (993 lines), `invoicesStore.ts` (373 lines), `ledgerStore.ts` (322 lines), `paymentsStore.ts` (289 lines).
  - `src/services/`: `collectionProfileService.ts` (312 lines).
  - `src/types/index.ts` (167 lines), `src/utils/i18n.ts` (614 lines), `src/utils/pdfGenerator.ts` (915 lines).

---

## 2. Git Safety Status

Checked inside `expo/` (the workspace root itself is not a `.git` repo; `expo/` is the Git repository):

- **Current Branch:** `master`
- **Merge / Rebase / Cherry-Pick / Conflict in Progress:** `False` (`.git/MERGE_HEAD`, `.git/REBASE_HEAD`, `.git/CHERRY_PICK_HEAD` all absent).
- **Working Tree Status:** **Dirty** (pre-existing uncommitted changes and untracked files present before this audit):
  - **Modified (11):** `app.json`, `package.json`, `package-lock.json`, `tsconfig.json`, `src/app/_layout.tsx`, `src/app/index.tsx`, `src/components/themed-text.tsx`, `src/constants/theme.ts`, `src/global.css`, `src/hooks/use-color-scheme.web.ts`.
  - **Deleted (2):** `src/app/explore.tsx`, `src/components/app-tabs.tsx`, `src/components/app-tabs.web.tsx`.
  - **Untracked:** Numerous prior audit `.md` files, `.html`/`.png` capture artifacts, `.py`/`.js` helper scripts, `assets/fonts/`, `assets/images/`, and `src/` modules.
- **Audit Compliance:** No files in `expo/` were modified, staged, reset, or deleted during this audit.

---

## 3. All Existing Screens and Modules

Total inspected: **35 route files** in `src/app/`, **17 WLL components** (including `AllDashboards.tsx`), **3 stores**, **4 data modules**, **1 service**, **1 types file**, and **2 utilities**.

| Area | Route / Component File | Role(s) Served | Primary Sub-Views / Tabs / Modals |
|---|---|---|---|
| **Pre-Auth & Auth** | `src/app/index.tsx`, `splash.tsx`, `onboarding.tsx` | All | Redirects to `/(auth)/login` |
| **Auth** | `src/app/(auth)/login.tsx`, `signup.tsx`, `forgot-password.tsx` | All (6 demo portals) | 6-role selector (`super_admin`, `property_manager`, `owner`, `tenant`, `staff`, `collection`), signup, reset |
| **Root & Tabs** | `src/app/_layout.tsx`, `src/app/(tabs)/_layout.tsx` | All (except `collection` hides tab bar) | 4 visible tabs (`dashboard`, `properties`, `rent`, `tenants` [hidden for Owner]) + hidden `more` |
| **PM & Super Admin** | `src/app/(tabs)/dashboard.tsx`, `properties.tsx`, `tenants.tsx`, `rent.tsx`, `more.tsx`, `admin.tsx`, `property/[id].tsx` | `super_admin`, `property_manager`, `admin` | SaaS KPIs, Company CRUD, Properties/Units/Drafts, Tenant Directory/Docs/Resident Portal, Rent/Payments/Invoices/Ledger, 13-item More hub |
| **Owner Portal** | `src/app/owner.tsx`, `src/components/wll/OwnerPortal.tsx` | `owner` | 10 menus: `dashboard`, `properties`, `financials`, `statements`, `distributions`, `maintenance`, `documents`, `reports`, `messages`, `profile` + 14+ modals |
| **Tenant Portal** | `src/app/tenant.tsx`, `src/components/wll/TenantPortal.tsx`, `TenantDashboard.tsx` (unused) | `tenant` | 8 menus: `dashboard`, `lease`, `payments`, `maintenance`, `documents`, `messages`, `notifications`, `profile` + 16 modals |
| **Staff Portal** | `src/app/staff.tsx`, `src/app/staff/*.tsx`, `src/components/wll/StaffPortal.tsx` | `staff` | 4 menus: `dashboard`, `tasks`, `completed`, `profile` + Task Details + 5 modals |
| **Collection Portal** | `src/app/collection-dashboard.tsx`, `CollectionPortal.tsx`, `invoices.tsx` (`TenantInvoicesModule.tsx`), `payments.tsx` (`CollectionPaymentsModule.tsx`), `rent-ledger.tsx` (`RentLedgerModule.tsx`), `CollectionProfileModule.tsx`, `CollectionMoreDrawer.tsx` | `collection` | 7 tabs (`dashboard`, `invoices`, `payments`, `ledger`, `profile`, `maintenance`, `reports` [unreachable]) + custom bottom nav + modals |
| **Leasing** | `src/app/leasing.tsx`, `src/components/wll/LeasingModule.tsx` | PM / Admin (unrestricted) | 8 tabs (`Leads`, `Applications`, `Tenant Screening`, `Leases`, `Renewals`, `Move In`, `Move Out`, `Inspection Templates`) + 11 modals |
| **Maintenance** | `src/app/maintenance.tsx` | PM / Admin / SuperAdmin (`tenant` delegates to `TenantPortalContent`) | 5 tabs (`Dashboard`, `Service Requests`, `Work Orders`, `Violations & Code`, `Maintenance Staff`) + 6 modals |
| **Reports** | `src/app/reports.tsx` | PM / Admin (unrestricted) | 6 report types (`Rent Roll`, `Occupancy`, `Delinquency`, `Profit & Loss`, `Maintenance Log`, `Payment History`) + Export History modal |
| **Communications** | `src/app/communications.tsx` | All (unrestricted) | 3 segments (`Direct Chat`, `New Broadcast`, `History`) |
| **Documents** | `src/app/documents.tsx` | All (unrestricted) | Document vault + Search/Category/Role filters + Upload modal |
| **Notifications** | `src/app/notifications.tsx` | All (unrestricted) | 3 KPIs + Status/Module filters + Alert feed |
| **Profile** | `src/app/profile.tsx` | `property_manager`, `owner`, `collection`, `tenant` | Role switcher bar + Overview / Edit Profile / Security tabs (`collection` delegates to `CollectionProfileModule`) |
| **Settings** | `src/app/settings.tsx`, `src/components/wll/CompanySettings.tsx` | PM / SuperAdmin (unrestricted) | 9 tabs (`Company Profile`, `Asset & Portfolio Deletion`, `Late Fee Policy`, `Users & Roles`, `Roles & Permissions`, `Payment Settings`, `Subscription & Billing`, `Integrations Marketplace`, `Connected Apps`) |
| **AI Assistant** | `src/app/ai-assistant.tsx`, `src/components/wll/AIAssistant.tsx` | All (unrestricted) | Discussions list, Chat pane, Suggested Prompts, Model/Temperature chips |
| **Shared Chrome** | `GlobalNavigationDrawer.tsx`, `BrandHeader.tsx`, `FooterSection.tsx` (unused), `AllDashboards.tsx` | All | Global slide-over drawer (no role filtering) |

---

## 4. Role-Wise Navigation and Application Flow

### Role-Wise Flow Diagram

```mermaid
flowchart TD
    Start["/ (index.tsx) / splash / onboarding"] --> Login["/(auth)/login"]
    Login -->|signup link| Signup["/(auth)/signup (Only PM, Owner, Tenant)"]
    Login -->|forgot link| Forgot["/(auth)/forgot-password"]

    Login -->|super_admin / property_manager / owner / tenant / staff| Tabs["/(tabs)/dashboard?role=..."]
    Login -->|collection| ColDash["/collection-dashboard (CollectionPortalContent)"]

    Tabs -->|role = property_manager / super_admin| PM["PM / SuperAdmin Views<br/>(tabs/dashboard, properties, tenants, rent, more)"]
    PM -->|Drawer / More| Standalone["/leasing, /maintenance, /reports,<br/>/communications, /documents, /settings,<br/>/notifications, /profile, /ai-assistant"]
    PM -.->|Missing Link| PropDetail["/property/[id]"]

    Tabs -->|role = owner| Owner["OwnerPortalContent<br/>(dashboard, properties, financials, statements [hidden tab])"]
    Owner -->|More tab| OwnerMore["distributions, maintenance, documents,<br/>reports, messages, profile"]
    Owner -->|BUG: profile button| SharedProfile["/profile (Duplicate Owner Profile)"]

    Tabs -->|role = tenant| Tenant["TenantPortalContent<br/>(dashboard, lease, payments, maintenance)"]
    Tenant -->|More / Dashboard| TenantMore["documents, messages, notifications, profile"]

    Tabs -->|role = staff| Staff["StaffPortalContent<br/>(dashboard, tasks, completed, profile)"]
    StaffDirect["/staff, /staff/*"] --> Tabs

    ColDash --> ColTabs["invoices (/invoices), payments (/payments),<br/>ledger (/rent-ledger), profile (/profile),<br/>maintenance, reports (UNREACHABLE)"]

    GlobalDrawer["GlobalNavigationDrawer<br/>(Accessible by ALL roles!)"] -.->|NO ROLE GUARD: Mutates roleStore!| PM
    GlobalDrawer -.->|Mutates roleStore| Owner
    GlobalDrawer -.->|Mutates roleStore| ColDash
    GlobalDrawer -.->|Unrestricted| Standalone
```

### Key Navigation & Flow Findings
1. **No Route or Drawer Role Guards (`GlobalNavigationDrawer.tsx:67-446`, `src/app/_layout.tsx:35-58`):** Any authenticated user (including `tenant` or `staff`) can open `GlobalNavigationDrawer` and click `Overview`, `Properties`, `Tenants`, `Owners`, or `Accounting`, which **unconditionally mutates `roleStore.setRole(...)`** (`GlobalNavigationDrawer.tsx:73, 181, 302`). Similarly, `src/app/profile.tsx:165-189` renders a `ROLE VIEW` switcher allowing anyone to switch to `property_manager`, `owner`, `collection`, or `tenant`.
2. **Login Route Mismatch (`login.tsx:45-112, 155-162`):** `DEMO_ROLES` advertises `primaryUrl` as `/admin`, `/dashboard`, `/owner`, `/tenant`, `/staff`, `/collection-dashboard`, but `handleSignIn` routes all non-collection roles to `/(tabs)/dashboard`.
3. **Signup Role Gap (`signup.tsx:24-37`):** Only supports `property_manager`, `owner`, and `tenant`. Selecting `super_admin`, `staff`, or `collection` on Login and clicking "Create New Account" silently defaults to `Tenant`.
4. **Owner `statements` & `profile` Routing Bugs (`(tabs)/_layout.tsx:172`, `OwnerPortal.tsx:865-881`):** `tenants` tab is hidden (`href: null`) for `owner`, yet `OwnerPortal` pushes `/(tabs)/tenants` for `statements`. Clicking `profile` in `OwnerPortal` pushes `/profile` (a different mock profile `Robert Miller`) instead of `OwnerPortal`'s own `renderProfilePage()`.
5. **Collection `profile` Tab Bug (`CollectionPaymentsModule.tsx:307-309`, `RentLedgerModule.tsx:441-443`):** Tapping `profile` in the bottom nav ignores `onNavigateTab` and pushes `/profile`, breaking in-place tab switching inside `CollectionPortalContent`.
6. **Unreachable View (`CollectionPortal.tsx:1052-1086`):** The `reports` tab in `CollectionPortal` has no button or drawer link pointing to it.
7. **Orphaned Route (`src/app/property/[id].tsx`):** Property cards in `(tabs)/properties.tsx` do not link to `/property/[id]`.

---

## 5. UI Issues and Responsive Issues

### Critical Contrast / Visibility Bugs (Dark-to-Light Migration Leftovers)
- **`(tabs)/dashboard.tsx:697`:** Super Admin MRR bar text uses `color: '#F8FAFC'` on a white card.
- **`(tabs)/dashboard.tsx:1181`:** Active bar month label uses `color: '#FFFFFF'` on `rgba(82, 103, 223, 0.08)` (`barColActive` L2141).
- **`(tabs)/properties.tsx:2308`:** Quick Assign Resident modal tenant name uses `color: '#F8FAFC'` on `#F8FAFC` background.
- **`(tabs)/tenants.tsx:1535, 1656, 1752, 2406, 2420, 2446, 2460`:** Icons use `#F8FAFC` on light backgrounds; inactive Resident Portal nav pills use `#FFFFFF` text on `#FFFFFF` background.
- **`(tabs)/rent.tsx:1468, 1579, 1590, 3487, 3834`:** Icons use `#F8FAFC`/`#FFFFFF` on light buttons; `addLineItemBtnText` is `#FFFFFF` on `#F8FAFC`; `segmentedTabTextActive` is `#FFFFFF` on `rgba(59,130,246,0.18)`.
- **`CompanySettings.tsx:456, 527, 558, 565, 725, 777, 1144, 1205, 1214`:** `Select` values/options and multiple `TextInput`s use `#FFFFFF`/`#F8FAFC` text on `#F8FAFF`/`#FFFFFF` backgrounds; `Users & Roles` table has `#050811` header and `#0E1A32` selected row with dark `#142544` text.
- **`BrandHeader.tsx:61, 83, 143-146`:** `lightMode={false}` sets `containerDark` to `#FFFFFF` while `textWhite` sets text to `#FFFFFF` (white-on-white).
- **`LeasingModule.tsx:3759`:** Modals use dark `#090F1D`/`#0F172A` surfaces inside a light `#EFF6FF` screen; `actionIconBtn` is dark `#0E1726` inside light table rows.

### Responsive & Layout Issues
- **Double Headers in `CollectionPortal.tsx` (`L425-495`):** `CollectionPortal` renders `mobileHeaderBar` and `"Cashflow & Collections"` above embedded `invoices`, `payments`, `ledger`, and `profile` modules, which each render their own `topHeader`, resulting in stacked duplicate headers.
- **Hidden Mobile Menus in `OwnerPortal.tsx` (`L1452`):** The 10-item horizontal menu bar only renders when `isTabletOrDesktop` (`width >= 768`), leaving mobile owners unable to reach `distributions`, `maintenance`, `documents`, `reports`, `messages`, or `profile` from inside `OwnerPortal` (must use `(tabs)/more`).
- **Missing Mobile Header Controls in `TenantPortal.tsx` (`L1716-1752`):** Sub-pages (`activeMenu !== 'dashboard'`) omit the hamburger drawer trigger and EN/ES language selector pill.
- **`CompanySettings.tsx:757`:** `Payment Settings` places two columns in a `flexDirection: 'row'` without `flexWrap: 'wrap'`, causing horizontal cramping on mobile.
- **`CollectionPortal.tsx:246, 1488`:** `isDesktop` (`width >= 1024`) is unused; `scrollContent` is capped at `maxWidth: 640` even on desktop.
- **`CollectionPaymentsModule.tsx:628, 685`:** `Failed` and `Refunded` statuses render with amber `statusBadgePending` because the ternary only checks `=== 'Completed'`.
- **`ai-assistant.tsx`:** Missing `KeyboardAvoidingView` on mobile.

### Dead / No-Op / Alert-Only Controls
- **`maintenance.tsx:410-411, 690, 695, 1065`:** `Create Work Order` and `Schedule Inspection` buttons set state (`showCreateWorkOrderModal`, `showScheduleInspectionModal`) for which **no `<Modal>` exists**.
- **`LeasingModule.tsx:1064, 1709`:** `Applications` Eye button (`selectedApp`) and `Move Out` Eye button (`selectedMoveOut`) set state for which **no `<Modal>` exists**.
- **`RentLedgerModule.tsx:60-67, 1258-1306`:** `Columns` modal toggles `visibleColumns`, which is never read by the card renderer.
- **`AIAssistant.tsx:77-78, 256-271`:** `model` (`Fast`/`Detailed`) and `temp` (`0..1`) chips update state but are never used in `send()`.
- **`CollectionProfileModule.tsx:231`:** Top-right `avatarBtn` has `onPress={() => {}}`.
- **Alert-Only Stubs:** `(tabs)/dashboard.tsx:1387, 1416` (Rent Reminder / Renewal Notice); `(tabs)/properties.tsx:1493, 1626, 1698, 1790` (Docs upload, Filter, View); `(tabs)/tenants.tsx:610, 1646, 1854, 2553` (EN pill, CSV, Columns, Lease PDF); `(tabs)/more.tsx:156, 1536, 1718` (14 modules open generic placeholder modal); `StaffPortal.tsx:2849` (Download PDF); `RentLedgerModule.tsx:446-471` (Excel/CSV exports); `documents.tsx:357, 363, 417, 424` (Download/Preview); `communications.tsx:535, 542, 609, 687, 749` (Call, Info, Attachment); `LeasingModule.tsx` (Tour, Convert to App, Approve Screening, Signoff Keys, Lease PDF).

---

## 6. Unnecessary or Duplicate Functionality

> **Note:** Do not remove any item without verifying route/import dependencies listed below.

| Item | Location | Duplication / Issue | Dependencies to Check Before Removal |
|---|---|---|---|
| **`TenantDashboard.tsx`** | `src/components/wll/TenantDashboard.tsx` | Legacy single-screen tenant dashboard (`Sunset Gardens • Unit 304`, `$1,500`) duplicating `TenantPortalContent`. | Re-exported in `AllDashboards.tsx:16` and imported in `(tabs)/dashboard.tsx:20`, though never rendered. |
| **`FooterSection.tsx`** | `src/components/wll/FooterSection.tsx` | Orphaned footer with non-clickable social `<View>`s and misleading links (`About Us` → dashboard, `Contact` → `/profile`). | Zero imports in `src/` (safe to remove after confirming no external plans). |
| **Embedded Resident Portal in `tenants.tsx`** | `src/app/(tabs)/tenants.tsx:2400-2770` | Duplicates `TenantPortalContent` (pay rent, tickets, AI chat, visitor passes) inside PM Tenants tab. | Triggered from `GlobalNavigationDrawer.tsx:164` (`subMenu: 'Resident Portal'`). |
| **Duplicate Tenant Pay Rent Modal in `rent.tsx`** | `src/app/(tabs)/rent.tsx:2477-2783` | Duplicates `TenantPortal` payment modal inside PM Rent tab. | Local state inside `(tabs)/rent.tsx`. |
| **Duplicate Units Modal in `more.tsx`** | `src/app/(tabs)/more.tsx:1472` | Duplicates unit creation in `(tabs)/properties.tsx` and does not save to `pmStore`. | Local modal inside `(tabs)/more.tsx`. |
| **Duplicate Standalone vs Portal Screens** | `maintenance.tsx`, `documents.tsx`, `communications.tsx`, `notifications.tsx`, `profile.tsx`, `reports.tsx` vs `OwnerPortal`, `TenantPortal`, `StaffPortal`, `CollectionPortal` | Same domains implemented 2–4 times with different mock data and headers. Specifically, `src/app/profile.tsx` duplicates `OwnerPortal`'s `renderProfilePage()` (`Robert Miller` vs `Owner User`). | `GlobalNavigationDrawer.tsx`, `BrandHeader.tsx`, `OwnerPortal.tsx:874`, `(tabs)/more.tsx`. |
| **Duplicate Staff Route Stubs** | `src/app/staff.tsx`, `src/app/staff/*.tsx` | 5 redirect-only files forwarding to `/(tabs)/*`. | Deep links or bookmarks to `/staff/*`. |
| **Duplicate Late Fee Policy UI** | `CompanySettings.tsx` Tab 3 (`L423-495`) vs Tab 6 (`L692-754`) | Two separate forms with independent `editPolicy` / `editPolicy6` states. | Local to `CompanySettings.tsx`. |
| **Duplicate AI Modals** | `AIAssistant.tsx` vs `(tabs)/more.tsx:1651` | Separate hardcoded AI Portfolio Genius modal in `more.tsx`. | Local to `(tabs)/more.tsx`. |
| **Misnamed `TenantInvoicesModule.tsx`** | `src/components/wll/TenantInvoicesModule.tsx` | Actually a Collection Manager admin module (`invoices.tsx:10` sets `role = 'collection'`). | Imported by `src/app/invoices.tsx` and `CollectionPortal.tsx:918`. |

---

## 7. Missing Functionality

1. **Authentication, Session & Route Protection:**
   - Real credential verification, JWT/session persistence, token refresh, and role-based route guards in `_layout.tsx` and `GlobalNavigationDrawer.tsx`.
   - `signup.tsx` support for `staff` and `collection` (or admin-invite-only onboarding for internal roles).
2. **Real File Picker & Cloud Storage:**
   - `expo-document-picker` / `expo-image-picker` integration in `OwnerPortal.tsx`, `TenantPortal.tsx`, `StaffPortal.tsx`, `(tabs)/tenants.tsx`, `(tabs)/properties.tsx`, `documents.tsx`, `communications.tsx`.
3. **Real Export & Messaging Delivery:**
   - Actual CSV/Excel generation in `(tabs)/tenants.tsx`, `reports.tsx`, `maintenance.tsx`, `TenantPortal.tsx`, `RentLedgerModule.tsx`.
   - Real email/SMS/WhatsApp dispatch (currently `Alert.alert` or local PDF download in `TenantInvoicesModule.tsx:1099`).
4. **Missing CRUD & Workflow Actions:**
   - `maintenance.tsx`: Modals for `Create Work Order` and `Schedule Inspection`.
   - `LeasingModule.tsx`: Modals for `View Application` (`selectedApp`) and `View Move-Out` (`selectedMoveOut`); actual state transitions for Convert Lead, Approve Screening, Signoff Keys.
   - `StaffPortal.tsx`: Actual clock-out / shift duration logging and live `startedAt` job timer.
   - `OwnerPortal.tsx` & `LeasingModule.tsx`: Write-back to `pmStore` / backend when adding/deleting properties or completing move-outs.
   - `(tabs)/properties.tsx`: Working filter logic and link to `/property/[id]`.
5. **Loading, Error & Empty States:**
   - Zero API loading skeletons, error banners, or retry actions across almost all screens.
6. **Tenant Self-Service Invoices:**
   - `TenantInvoicesModule` is for Collection Managers; Tenants only see a hardcoded `Rent & Payments Ledger` in `TenantPortal.tsx`.

---

## 8. Backend API Requirement Mapping

### Cross-Cutting Requirements
- **Auth & RBAC:** Bearer JWT (`Authorization: Bearer <token>`) with server-side RBAC middleware enforcing roles (`super_admin`, `property_manager`, `admin`, `owner`, `tenant`, `staff`, `collection`) and tenant/owner/company data scoping (`companyId`, `ownerId`, `tenantId`).
- **Standard States Needed Everywhere:** `isLoading` (skeletons), `isSubmitting` (disabled buttons + spinners), `error` (banner + retry), `empty` (empty state illustration/CTA), `success` (toast/banner).
- **Third-Party Integrations:**
  - **Payments:** Stripe / Plaid ACH (payment intents, webhooks, saved payment methods, autopay mandates).
  - **Storage:** AWS S3 / GCS / Cloudflare R2 (presigned upload/download URLs).
  - **Notifications / Comms:** SendGrid/SES (Email), Twilio (SMS/WhatsApp), Expo Push Notifications / FCM.
  - **Tenant Screening:** TransUnion SmartMove / Checkr (webhook callbacks).
  - **Accounting:** QuickBooks Online OAuth2 & sync.
  - **AI:** LLM API (OpenAI / Gemini) with role-scoped RAG context.
  - **Compliance (Optional):** NYC DOB / HPD Violations API (`maintenance.tsx`).

### Endpoint Mapping by Module

| Module | Method & Endpoint | Key Request Fields | Expected Response | Validations & Notes |
|---|---|---|---|---|
| **Auth** | `POST /api/auth/login` | `email`, `password`, `rememberMe` | `{ accessToken, refreshToken, user: { id, role, companyId, fullName } }` | Valid email, non-empty password; return 401 on mismatch |
| **Auth** | `POST /api/auth/signup` | `fullName`, `email`, `password`, `role`, `companyName?`, `phone?`, `inviteCode?` | `{ accessToken, user }` | Email uniqueness, password >= 8 chars, validate inviteCode for tenant/owner |
| **Auth** | `POST /api/auth/forgot-password` | `email` | `{ message }` | Valid email; always return 200 to prevent enumeration |
| **Super Admin** | `GET /api/superadmin/stats` | — | `{ totalCompanies, activeUsers, mrr, arr, storageGb, planSplit }` | `super_admin` only |
| **Super Admin** | `GET/POST/PATCH/DELETE /api/superadmin/companies` | `name`, `plan`, `status`, `adminEmail` | `Company[]` / `Company` | Cascade delete confirmation |
| **Properties & Units** | `GET/POST/PATCH/DELETE /api/properties` | `name`, `type`, `address`, `ownerId`, `totalUnits`, `yearBuilt`, `status` | `Property[]` / `Property` | `totalUnits > 0`, valid ownerId |
| **Properties & Units** | `GET/POST/PATCH/DELETE /api/units` | `propertyId`, `unitNumber`, `floor`, `beds`, `baths`, `sqft`, `rent`, `status` | `Unit[]` / `Unit` | `rent >= 0`, unique `unitNumber` per property |
| **Properties & Units** | `POST /api/units/:id/assign-tenant` | `tenantId`, `leaseStart`, `leaseEnd`, `monthlyRent`, `securityDeposit` | `{ unit, lease }` | `leaseEnd > leaseStart`, unit must be Vacant |
| **Tenants** | `GET/POST/PATCH /api/tenants` | `firstName`, `lastName`, `email`, `phone`, `dob`, `idType`, `idNumber`, `emergencyContact`, `employment`, `pets[]`, `vehicles[]` | `Tenant[]` / `Tenant` | Valid email/phone, unique email per org |
| **Leasing** | `GET/POST/PATCH /api/leasing/leads` | `name`, `email`, `phone`, `propertyId`, `stage`, `tourDate` | `Lead[]` / `Lead` | `stage` enum transition |
| **Leasing** | `GET/POST/PATCH /api/leasing/applications` | `leadId`, `unitId`, `income`, `status` | `Application[]` | — |
| **Leasing** | `GET/POST /api/leasing/screenings` | `applicantId`, `package` (`Basic`\|`Credit+Criminal`\|`Comprehensive`) | `ScreeningReport` | Webhook updates status |
| **Leasing** | `GET/POST/PATCH /api/leasing/leases` | `unitId`, `tenantId`, `startDate`, `endDate`, `monthlyRent`, `deposit` | `Lease[]` | `endDate > startDate` |
| **Leasing** | `POST /api/leasing/renewals` / `move-ins` / `move-outs` | `leaseId`, `increasePct`, `moveOutDate`, `deductions[]` | Updated workflow & settlement | **NEEDS CLARIFICATION** on deposit deduction rules |
| **Invoices** | `GET/POST/DELETE /api/invoices` | `tenantId`, `leaseId`, `dueDate`, `lineItems[{description, amount}]`, `notes` | `Invoice[]` / `Invoice` | Block delete if `paidAmount > 0` or `status === 'Paid'` |
| **Invoices** | `POST /api/invoices/:id/ai-notice` | `channel` (`sms`\|`email`\|`whatsapp`), `message` | `{ sentAt, noticesSentCount }` | Rate-limit notices |
| **Payments & Ledger** | `GET/POST /api/payments` | `tenantId`, `invoiceId?`, `amount`, `method`, `date`, `referenceNo`, `notes` | `{ payment, updatedInvoices[], ledgerEntries[] }` | `amount > 0`, idempotency on `referenceNo`, atomic FIFO allocation |
| **Payments & Ledger** | `PATCH /api/payments/:id` | `amount`, `date`, `method`, `notes` | `{ payment, ledgerEntries[] }` | Only `isManual === true` editable; recalculate running balance |
| **Payments & Ledger** | `GET /api/ledger` & `GET /api/ledger/export` | `propertyId?`, `type?`, `format` (`pdf`\|`csv`\|`xlsx`) | `LedgerEntry[]` + summary / file stream | Server-side calculation of running balance |
| **Collections** | `GET /api/collections/dashboard` | `period` | `{ kpis, cashflowSeries, agingBuckets, overdueAccounts }` | `collection` / `property_manager` |
| **Owner** | `GET /api/owner/dashboard` & `statements` & `distributions` | `year?`, `propertyId?` | `{ kpis, chartSeries, statements[], distributions[] }` | Scoped to `ownerId` |
| **Owner** | `PUT /api/owner/profile/bank-ach` | `bankName`, `routingNumber`, `accountNumber`, `accountType` | `{ maskedAccount }` | 9-digit ABA routing validation, encrypted at rest |
| **Tenant** | `GET /api/tenant/dashboard` & `lease` | — | `{ lease, balanceDue, nextDueDate, visitorPasses[], packages[] }` | Scoped to `tenantId` |
| **Tenant** | `POST /api/tenant/payments/intent` & `confirm` | `amount`, `method` (`ach`\|`credit`\|`debit`) | `{ clientSecret, receipt }` | Server-side fee calculation & `amount <= balanceDue` check |
| **Maintenance & Staff** | `GET/POST/PATCH /api/maintenance/tickets` | `unitId`, `category`, `priority`, `description`, `permissionToEnter`, `photos[]` | `Ticket[]` | `category` required |
| **Maintenance & Staff** | `POST /api/maintenance/tickets/:id/dispatch` | `staffId`, `estimatedCost` | `WorkOrder` | PM/Admin only |
| **Maintenance & Staff** | `POST /api/work-orders/:id/{accept,reject,start,complete}` | `rejectionReason?`, `laborCost?`, `materialCost?`, `notes?` | `WorkOrder` | `complete` atomically posts expense to owner ledger |
| **Maintenance & Staff** | `POST /api/staff/clock-in` & `clock-out` | `timestamp`, `location?` | `TimeLog` | Staff only |
| **Documents** | `GET/POST/DELETE /api/documents` | `multipart/form-data` (`file`, `title`, `category`, `propertyId`, `roleScope`) | `Document` + presigned URL | MIME & max size validation |
| **Communications** | `GET/POST /api/conversations/:id/messages` & `POST /api/broadcasts` | `body`, `attachments[]` / `targetGroup`, `channels[]` | `Message` / `Broadcast` | Require at least 1 channel (`sms` or `email`) |
| **Notifications** | `GET/PATCH/DELETE /api/notifications` | `status?`, `module?` | `{ items[], unreadCount }` | Scoped to `userId` |
| **Reports** | `GET /api/reports/:type` & `POST /api/reports/:type/export` | `propertyId`, `unitId`, `tenantId`, `startDate`, `endDate`, `format` | Report data / export job | Server-side aggregation |
| **Settings** | `GET/PUT /api/company/settings`, `late-fee-policy`, `rbac`, `integrations` | Policy fields, RBAC matrix, API keys | Updated config | Encrypt API keys at rest; master password verify for asset delete |
| **AI Assistant** | `GET/POST/DELETE /api/ai/discussions` & `POST .../messages` | `prompt`, `model`, `temperature` | Streamed/JSON AI response | Role-scoped data context |

---

## 9. Database Entity and Relationship Suggestions

```mermaid
erDiagram
    COMPANY ||--o{ USER : employs
    COMPANY ||--o{ PROPERTY : manages
    USER ||--o{ PROPERTY : owns
    PROPERTY ||--o{ UNIT : contains
    UNIT ||--o{ LEASE : has
    USER ||--o{ LEASE : signs_as_tenant
    LEASE ||--o{ INVOICE : generates
    INVOICE ||--o{ INVOICE_LINE_ITEM : contains
    INVOICE ||--o{ PAYMENT_ALLOCATION : settled_by
    PAYMENT ||--o{ PAYMENT_ALLOCATION : allocates
    USER ||--o{ PAYMENT : pays
    LEASE ||--o{ LEDGER_ENTRY : records
    UNIT ||--o{ MAINTENANCE_TICKET : has
    MAINTENANCE_TICKET ||--o| WORK_ORDER : dispatches
    USER ||--o{ WORK_ORDER : assigned_to_staff
    USER ||--o{ OWNER_STATEMENT : receives
    USER ||--o{ DISTRIBUTION_PAYOUT : receives
    PROPERTY ||--o{ DOCUMENT : stores
    USER ||--o{ NOTIFICATION : receives
```

**Core Entities:** `Company`, `User` (with `role`, `passwordHash`, `twoFactorEnabled`), `OwnerBankAccount`, `Property`, `Unit`, `Lead`, `RentalApplication`, `ScreeningReport`, `Lease`, `LeaseRenewal`, `MoveInWorkflow`, `MoveOutWorkflow`, `InspectionTemplate`, `Invoice`, `InvoiceLineItem`, `Payment`, `PaymentAllocation`, `AutopayMandate`, `LedgerEntry`, `OwnerStatement`, `DistributionPayout`, `MaintenanceTicket`, `TicketComment`, `WorkOrder`, `TimeLog`, `CodeViolation`, `Document`, `Conversation`, `Message`, `BroadcastCampaign`, `Notification`, `VisitorPass`, `PackageDelivery`, `LateFeePolicy`, `IntegrationConfig`, `SubscriptionPlan`.

---

## 10. Business Logic and Calculation Audit

| Calculation / Rule | Location | Inputs & Current Formula | Status | Backend? | Ambiguity / NEEDS CLARIFICATION |
|---|---|---|---|---|---|
| **Occupancy Rate** | `property/[id].tsx:23`, `reports.tsx:272`, `OwnerPortal.tsx:2683`, `(tabs)/dashboard.tsx:1011` | `Math.round((occupied / total) * 100)`; `reports.tsx` returns `100%` when `total === 0`; `(tabs)/dashboard.tsx` hardcodes `100%`. | Mixed (Dynamic / Hardcoded) | **Yes** | Should `0` total units report `0%` instead of `100%`? |
| **PM Dashboard KPIs** | `(tabs)/dashboard.tsx:1011-1353` | Revenue (`$4,000`), Expenses (`$1,250`), Pending Rent (`$0`), Open Maint (`1`), Expiring (`1`), Adoption (`92%`). | **Hardcoded** | **Yes** | Confirm exact date windows (MTD vs rolling 30d) for all dashboard KPIs. |
| **Owner Gross Rent & Operating Expenses** | `OwnerPortal.tsx:2694-2696` | `monthlyGrossRent` sums occupied unit rent (fallback `24500`); `monthlyOperatingExpenses = Math.round(gross * 0.12)`; `net = max(0, gross - exp)`. | **Mocked Ratio (12%)** | **Yes** | **NEEDS CLARIFICATION:** Should operating expenses be actual sum of maintenance + mgmt fees + taxes, or a fixed %? |
| **Owner Mgmt Fee** | `OwnerPortal.tsx:2036` vs `L266-267` | Record Payment hardcodes `net = Math.round(amt * 0.92)` (8% fee), while `INITIAL_FINANCIALS` has 0% fee on Late/Parking Fees. | **Inconsistent** | **Yes** | **NEEDS CLARIFICATION:** Which categories incur management fees, and is the fee % per-property or per-company? |
| **Tenant Payment Convenience Fee** | `TenantPortal.tsx:696-703` | `ACH = $0`, `Credit = 2.9%`, `Debit = $4.99 flat`; `totalCharged = amount + fee`. | Dynamic (local) | **Yes** | **NEEDS CLARIFICATION:** Confirm fee schedule (2.9% vs $4.99) and whether landlord or tenant absorbs ACH/card fees. |
| **Tenant Remaining Balance** | `TenantPortal.tsx:704` | `Math.max(0, 1850 - numericPayAmount)` | **Bug (Hardcoded 1850)** | **Yes** | Must use actual `activeTenant.balanceDue` from backend. |
| **Late Fee Calculation** | `(tabs)/rent.tsx:377`, `properties.tsx:263`, `TenantPortal.tsx:1608 vs 4392`, `CompanySettings.tsx:456, 741` | `rent.tsx` applies flat `$50` to all `Sent`/`Unpaid` invoices without checking `dueDate + graceDays`; `TenantPortal` contradicts itself (`$50` flat vs `5%` surcharge); `CompanySettings` Tab 6 renders `$` even for `%`. | **Conflicting / Mocked** | **Yes** | **NEEDS CLARIFICATION:** Flat vs `%`, grace period days, per-lease vs company-wide policy, compounding rules. |
| **FIFO Payment Allocation** | `(tabs)/rent.tsx:464-505` | Allocates payment across open invoices sorted by `sortOrder` ascending. | Dynamic (broken persistence) | **Yes** | **NEEDS CLARIFICATION:** Should payments auto-allocate FIFO across oldest invoices, or target a specific `invoiceId` first? |
| **Collection Totals & Aging** | `CollectionPortal.tsx:291, 1055-1084`, `paymentsStore.ts:156-178` | `CollectionPortal` sums `Pending` payments into `totalCollections` (unlike `paymentsStore`); Reports tab aging (`$7,200/$4,800/$2,250`) and SLA (`94.2%`) are hardcoded. | **Hardcoded / Buggy** | **Yes** | **NEEDS CLARIFICATION:** Confirm aging buckets (`1-30`/`31-60`/`60+` vs `0-30`/`31-60`/`61-90`/`90+`) and exclude `Pending` from `totalCollections`. |
| **Ledger Running Balance** | `ledgerStore.ts:197-218, 296-307` | `running += debit - credit; runningBalance = max(0, running)`. `led-2` has wrong initial balance (`250` instead of `200`). | Dynamic (in-memory) | **Yes** | **NEEDS CLARIFICATION:** Should overpayments clamp to `0` or show negative credit balance? |
| **Work Order Costing** | `StaffPortal.tsx:755`, `maintenance.tsx:638` | `total = laborCost + materialCost/extraExpenses`. | Dynamic (local) | **Yes** | **NEEDS CLARIFICATION:** Should completed work orders auto-create an Owner Ledger debit and/or Tenant chargeback? |
| **Move-Out Deposit Settlement** | `LeasingModule.tsx:1691, 2773` | `finalRefund = Math.max(0, originalDeposit - damageDeductions - unpaidRent)`. | Dynamic (local) | **Yes** | **NEEDS CLARIFICATION:** What happens when `deductions + unpaidRent > deposit` (generate tenant balance-due invoice)? |
| **SaaS Yearly Billing** | `CompanySettings.tsx:189` | `Math.round(price * 12 * 0.85)` (15% annual discount). | Dynamic (local) | **Yes** | Confirm 15% annual discount & plan pricing tiers. |

---

## 11. Mock/Static Data Inventory

The frontend currently operates across **6 disconnected data sources** plus extensive component-local `useState` mocks:

1. **`src/store/pmStore.ts`:** AsyncStorage-backed (`PropertyRecord`, `UnitRecord`, `TenantDirectoryRecord`, `CreatedInvoiceItem`, `LedgerEntryItem`) — used by `(tabs)/*`, `OwnerPortal` (read-only sync), `TenantPortal` (read-only), `LeasingModule` (pickers only), `reports.tsx` (units/tenants only).
2. **`src/data/mockData.ts`:** Static arrays (`PROPERTIES_DATA`, `TENANTS_DATA`, `RENT_PAYMENTS_DATA`, `MAINTENANCE_DATA`, `NOTIFICATIONS_DATA`, `VENDORS_DATA`, `LEASES_DATA`, `STORED_FILES_DATA`) — used by `property/[id].tsx`, `BrandHeader.tsx`, `reports.tsx`, `FooterSection.tsx`.
3. **`src/data/invoicesStore.ts`:** In-memory only (`INITIAL_INVOICES`, `RESIDENTS_DIRECTORY`) — used by `TenantInvoicesModule.tsx` and `CollectionPaymentsModule.tsx` (resident list).
4. **`src/data/ledgerStore.ts`:** In-memory only (`INITIAL_LEDGER_ENTRIES`) — used by `RentLedgerModule.tsx`.
5. **`src/data/paymentsStore.ts`:** AsyncStorage-backed (`INITIAL_PAYMENTS`) — used by `CollectionPaymentsModule.tsx` and `CollectionPortal.tsx` (KPI 1 only).
6. **`src/services/collectionProfileService.ts`:** AsyncStorage-backed (`DEFAULT_PROFILE` with hardcoded SHA-256 hash and password backdoors `'password123'`, `'admin123'`, `'collection123'` at L248–250) — used by `CollectionProfileModule.tsx`.
7. **Component-Local Only (lost on unmount):** `maintenance.tsx`, `communications.tsx`, `documents.tsx`, `notifications.tsx`, `profile.tsx`, `AIAssistant.tsx`, `StaffPortal.tsx`, `LeasingModule.tsx`, `CompanySettings.tsx`, `TenantDashboard.tsx`, and most of `OwnerPortal.tsx` & `TenantPortal.tsx`.

---

## 12. Module-Wise Backend Readiness Status

| Module / Screen | Classification | Rationale |
|---|---|---|
| `src/app/admin.tsx` | **READY FOR BACKEND** | Simple role-redirect wrapper (needs auth guard). |
| `src/app/(auth)/login.tsx`, `signup.tsx`, `forgot-password.tsx` | **FRONTEND ISSUES TO RESOLVE** | `signup.tsx` missing `staff`/`collection`; `login.tsx` routes all non-collection roles to `/(tabs)/dashboard`; no token storage. |
| `src/app/(tabs)/_layout.tsx` & `GlobalNavigationDrawer.tsx` | **FRONTEND ISSUES TO RESOLVE** | Drawer mutates `roleStore` without auth; hardcoded `"Amalfi Arvelo castillo"`; `tenants` tab hidden for `owner` breaks `statements` push. |
| `src/app/(tabs)/dashboard.tsx`, `properties.tsx`, `tenants.tsx`, `rent.tsx`, `more.tsx`, `property/[id].tsx` | **FRONTEND ISSUES TO RESOLVE** | Contrast bugs (`#F8FAFC`/`#FFFFFF` on light), broken `setInvoicesList`/`setLedgerList`/`setTenantsList` wrappers, hardcoded KPIs, `collectedTodayTotal` not filtered by date, `property/[id]` uses `mockData`. |
| `src/components/wll/OwnerPortal.tsx` | **BUSINESS RULES NEED CONFIRMATION** | Needs confirmation on 12% expense ratio, 8% mgmt fee rules, and resolution of `profile` route collision + mobile menu visibility. |
| `src/components/wll/TenantPortal.tsx` | **FRONTEND ISSUES TO RESOLVE** | Hardcodes `$1,850` / `Unit 202` / `dsd dsfsd` over `pmStore` data; internal late-fee contradiction (`$50` vs `5%`); `TenantDashboard.tsx` duplicate. |
| `src/components/wll/StaffPortal.tsx` & `src/app/staff/*.tsx` | **READY AFTER CLARIFICATION** | Clear 4-stage work order UI; needs confirmation on owner ledger auto-deduction, shift clock-out tracking, and real PDF receipt generation. |
| `src/components/wll/CollectionPortal.tsx`, `TenantInvoicesModule.tsx`, `CollectionPaymentsModule.tsx`, `RentLedgerModule.tsx`, `CollectionProfileModule.tsx` | **FRONTEND ISSUES TO RESOLVE** | Double headers in `CollectionPortal`, unreachable `reports` tab, hardcoded aging/SLA, disconnected stores (`invoicesStore`/`paymentsStore`/`ledgerStore`), password backdoors in `collectionProfileService.ts`. |
| `src/components/wll/LeasingModule.tsx` | **FRONTEND ISSUES TO RESOLVE** | Missing modals for `selectedApp` and `selectedMoveOut`, dark-theme modals on light screen, Feb 31 date-picker bug, Alert-only workflow actions. |
| `src/app/maintenance.tsx` | **FRONTEND ISSUES TO RESOLVE** | Missing modals for `Create Work Order` & `Schedule Inspection`, fake donut chart, skipped filter options, disconnected from `StaffPortal`. |
| `src/app/reports.tsx` | **BUSINESS RULES NEED CONFIRMATION** | Financial KPIs & breakdowns are hardcoded; date/property filters not applied to all report types; fake export logs. |
| `src/app/communications.tsx`, `documents.tsx`, `notifications.tsx`, `profile.tsx`, `AIAssistant.tsx` | **READY AFTER CLARIFICATION** | Clean UI shells; need real APIs, file picker (`documents.tsx`), unified notification store (`notifications.tsx` vs `BrandHeader.tsx`), and removal of `profile.tsx` role switcher. |
| `src/components/wll/CompanySettings.tsx` | **FRONTEND ISSUES TO RESOLVE** | Severe white-on-light contrast bugs in `Select` and `TextInput`s; duplicate Late Fee Policy tabs; mobile row overflow in Payment Settings. |

---

## 13. Critical Blockers Before Backend Development

1. **6 Disconnected Data Stores & Conflicting Schemas:** `pmStore`, `mockData`, `invoicesStore`, `ledgerStore`, `paymentsStore`, and `collectionProfileService` use incompatible field names (`tenantName` vs `tenant` vs `fullName`, `amountDue` vs `totalAmount`, `unit` vs `unitNumber`). A single canonical API contract/DTO schema must be agreed upon before backend coding.
2. **Zero Role-Based Access Control (RBAC) in Navigation:** `GlobalNavigationDrawer.tsx` and `profile.tsx` allow any user to switch roles client-side, and standalone routes (`/settings`, `/reports`, `/leasing`, `/maintenance`) lack role guards.
3. **Critical UI Contrast & Missing Modal Bugs:** Invisible white-on-white inputs/text in `CompanySettings.tsx`, `(tabs)/dashboard.tsx`, `(tabs)/properties.tsx`, `(tabs)/tenants.tsx`, `(tabs)/rent.tsx`, and missing `<Modal>` components in `maintenance.tsx` & `LeasingModule.tsx`.
4. **Unconfirmed Financial & Accounting Formulas:** Late fees, management fee percentages, operating expense calculation, payment convenience fees, FIFO allocation, and overpayment handling are currently hardcoded or contradictory across modules.
5. **Security Backdoors in `collectionProfileService.ts`:** Hardcoded password bypasses (`'password123'`, `'admin123'`, `'collection123'`) and client-side SHA-256 must be replaced with server-side auth.

---

## 14. Recommended Implementation Sequence

1. **Phase 1 — Domain & API Contract Alignment (Pre-Code):** Resolve all client business-rule questions (Section 15) and lock canonical TypeScript DTOs & OpenAPI schema across all 6 roles.
2. **Phase 2 — Core Auth, RBAC & Multi-Tenancy Backend:** Implement `Company`, `User`, JWT auth, RBAC middleware, and replace `login.tsx` / `signup.tsx` / `GlobalNavigationDrawer.tsx` role-switching.
3. **Phase 3 — Portfolio & Leasing Core:** Build `Property`, `Unit`, `Tenant`, `Lead`, `Lease`, `Renewal`, and `Move-In/Out` APIs; unify `pmStore` and `mockData` into React Query / API service layer.
4. **Phase 4 — Financial, Invoicing, Payments & Ledger Engine:** Build double-entry `LedgerEntry`, `Invoice`, atomic `Payment` (Stripe/Plaid + FIFO allocation), `OwnerStatement`, `DistributionPayout`, and server-side late-fee cron.
5. **Phase 5 — Maintenance, Staff & Violations:** Unify `maintenance.tsx`, `StaffPortal`, `OwnerPortal`, and `TenantPortal` around a single `Ticket` / `WorkOrder` / `TimeLog` API with owner-ledger expense posting.
6. **Phase 6 — Supporting Services & Frontend Bug Fixes:** S3 presigned document uploads, real-time messaging/notifications, server-side CSV/PDF/Excel reports, QuickBooks OAuth, AI RAG endpoint, and fixing all UI contrast/missing-modal bugs.

---

## 15. Questions That Require Client Confirmation

1. **Role Permissions & Navigation:** Which standalone modules (`/leasing`, `/reports`, `/settings`, `/documents`, `/communications`, `/ai-assistant`) should each of the 6 roles (`super_admin`, `property_manager`, `owner`, `tenant`, `staff`, `collection`) be allowed to access? Should `admin` and `property_manager` be merged?
2. **Signup Flow:** Should `staff` and `collection` users be invite-only (created by Admin/PM in `CompanySettings`), or should they be able to self-register on `signup.tsx`?
3. **Late Fee Policy:** Is the late fee a flat amount (`$50`), a percentage (`5%`), or configurable per lease/property? What is the default grace period, and should late fees compound?
4. **Payment Allocation & Overpayments:** Should payments auto-allocate FIFO across oldest open invoices, or must the user/tenant select a specific invoice? Should overpayments be stored as tenant credit (negative balance) or blocked?
5. **Convenience Fees:** Confirm whether ACH is always `$0`, Credit Card is `2.9%`, and Debit Card is `$4.99` flat, and whether these fees are passed to the tenant or absorbed by the landlord.
6. **Owner Financials & Distributions:** Should Owner Operating Expenses be calculated from actual maintenance work orders + management fees + taxes, rather than the mocked `12%` ratio? Is the management fee `8%` across all categories or excluded on late/parking fees?
7. **Work Order to Ledger Integration:** When a Staff technician completes a work order with `laborCost + extraExpenses`, should that automatically create an expense debit on the Owner's statement/ledger, and optionally a chargeback on the Tenant's ledger?
8. **Move-Out Deposit Settlement:** If `damageDeductions + unpaidRent > securityDeposit`, should the system automatically generate a balance-due invoice for the tenant?
9. **Aging Buckets & Collection KPIs:** Should delinquency aging use `0-30 / 31-60 / 61-90 / 90+` days or `1-30 / 31-60 / 60+`? Should `Pending` payments be excluded from `Total Collections`?
10. **Duplicate Screen Consolidation:** Confirm whether `TenantDashboard.tsx`, `FooterSection.tsx`, the embedded Resident Portal in `(tabs)/tenants.tsx`, and the duplicate `src/app/profile.tsx` Owner view can be removed/consolidated into their primary role portals.
