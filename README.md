# WhatsLandlord — Enterprise Property Management Suite

Full-stack multi-role property management platform built with **NestJS + Prisma + MySQL** (`backend/`) and **Expo (React Native + Web)** (`expo/`).

---

## Project Structure

```text
property-app/
├── backend/                  # NestJS 11 REST API + Prisma ORM (MySQL 8)
│   ├── prisma/
│   │   ├── schema.prisma     # Database models & enums
│   │   └── seed.ts           # Demo company & role seed script
│   └── src/
│       ├── common/           # JWT, Role, and CompanyScope guards
│       └── modules/          # auth, users, properties, tenants, leases,
│                             # billing, maintenance, communications,
│                             # documents, notifications, settings
└── expo/                     # Expo 58 + Expo Router (Web, Android, iOS)
    ├── assets/fonts/         # Nohemi font family (Regular, Medium, SemiBold, Bold)
    └── src/
        ├── app/              # Screens & tab routes
        ├── components/wll/   # Role portals, drawers, headers, modules
        ├── config/           # API client (apiFetch)
        ├── hooks/            # Shared hooks (e.g. useActiveUserBadge)
        ├── store/            # Role, drawer, currency, and portfolio stores
        └── utils/            # Typography, PDF/CSV exports, i18n
```

---

## Tech Stack

- **Backend:** NestJS 11, TypeScript, Prisma 6, MySQL 8, Passport JWT, `bcryptjs`, `helmet`, `class-validator`
- **Frontend:** Expo 58, React Native, Expo Router, NativeWind, `@expo/vector-icons`, `Nohemi` custom typography

---

## Role-Based Portals

| Role | Portal / Responsibilities |
| :--- | :--- |
| **Super Admin** | Platform KPIs, company & owner account management (`View`, `Edit`, `Delete`), system security, direct chat with Owners |
| **Property Manager** | Properties & units, tenants, leasing pipeline, rent & payments, expenses, maintenance dispatch & staff assignment, documents, reports, settings, direct chat |
| **Owner** | Owner portfolio dashboard, owned properties, assign/unassign property managers, live portfolio ledger, distributions, maintenance overview, documents, reports, direct chat |
| **Tenant** | Personal lease & unit overview, rent invoices & payments, maintenance requests, visitor passes, packages, documents, direct chat |
| **Maintenance Staff** | Assigned maintenance work orders, status updates (Accept / Reject / Complete with notes), direct chat |

### Direct Chat Access Rules (`/communications`)
- **Super Admin:** Can chat with **Owners** (`OWNER`).
- **Property Manager:** Can chat with **Owners**, **Tenants**, and **Maintenance Staff** within scope.
- **Owner:** Can chat with **Super Admin**, **Property Managers**, **Tenants**, and **Maintenance Staff** scoped to their properties.
- **Tenant & Maintenance Staff:** Can chat with **Property Managers** (and **Owners**).
- All 1-on-1 conversations are strictly scoped per `(participantAId, participantBId)` user pair.

---

## Getting Started

### 1. Backend Setup (`backend/`)

```powershell
cd backend
npm install
```

Configure `backend/.env`:
```env
DATABASE_URL="mysql://USER:PASSWORD@HOST:PORT/DATABASE"
JWT_SECRET="your-jwt-secret"
PORT=3000
```

Sync the database schema and start the server:
```powershell
npx prisma generate
npx prisma db push
npx ts-node prisma/seed.ts   # Optional: seeds demo company & accounts
npm run start:dev
```

Verify backend health & TypeScript:
```powershell
npx tsc --noEmit
npm run lint:check
```
Health endpoint: `http://localhost:3000/api/v1/health`

---

### 2. Frontend Setup (`expo/`)

```powershell
cd expo
npm install
```

Configure `expo/.env` (toggle between Live Railway and Local Backend):
```env
# Live Railway Backend (Default for APK / production testing)
EXPO_PUBLIC_API_URL=https://property-app-backend-yashwant-production.up.railway.app

# Local Backend (Uncomment for local Web development)
# EXPO_PUBLIC_API_URL=http://localhost:3000
```

Run on **Web** (`http://localhost:8081`):
```powershell
cd expo
npm run web
# Or override API URL for local backend without editing .env:
$env:EXPO_PUBLIC_API_URL="http://localhost:3000"; npm run web
```

Build **Android APK** via EAS (`preview` profile):
```powershell
cd expo
npx eas-cli build --platform android --profile preview --non-interactive
```

Run on **Mobile (Expo Go QR Scan)**:
```powershell
# Same Wi-Fi network
npx expo start -c

# Or tunnel mode (different network / firewall)
npx expo start --tunnel -c
```

Verify Expo TypeScript:
```powershell
npx tsc --noEmit
```

---

## Core API Endpoints (`/api/v1`)

- **Auth & Profile:** `POST /auth/login`, `POST /auth/register`, `GET /auth/me`, `PATCH /auth/me`, `POST /auth/change-password`
- **Users:** `GET /users`, `POST /users`, `PATCH /users/:id`, `PATCH /users/:id/status`, `DELETE /users/:id`
- **Properties & Units:** `GET /properties`, `POST /properties`, `PATCH /properties/:id`, `DELETE /properties/:id`, unit endpoints
- **Tenants & Leases:** `GET /tenants`, `POST /tenants`, `PATCH /tenants/:id`, `DELETE /tenants/:id`, `GET /leases`
- **Billing & Accounting:** `GET /invoices`, `GET /payments`, `POST /payments`, `GET /billing/audit-ledger`, `GET /billing/owner-summary`, `GET /billing/superadmin-summary`, `GET /billing/monthly-rent`
- **Maintenance:** `GET /maintenance`, `POST /maintenance`, `PATCH /maintenance/:id`, `GET /maintenance/work-orders`, `POST /maintenance/work-orders`, `PATCH /maintenance/work-orders/:id`, `GET /maintenance/staff`, `POST /maintenance/staff`, `POST /maintenance/staff/assign`, `DELETE /maintenance/staff/assign`
- **Expenses:** `GET /expenses`, `POST /expenses`, `PATCH /expenses/:id`, `DELETE /expenses/:id`
- **Communications:** `GET /communications`, `POST /communications/conversations/:id/messages`, `PATCH /communications/conversations/:id/read`
- **Documents & Notifications:** `GET /documents`, `POST /documents/upload`, `GET /notifications`, `PATCH /notifications/read-all`
- **Settings:** `GET /settings`, `PUT /settings`

---

## Agent & Documentation Index

- **Root Agent & Workflow Rules:** [AGENTS.md](./AGENTS.md)
- **Expo Mobile/Web Guidelines:** [expo/AGENTS.md](./expo/AGENTS.md)
- **Database Schema Reference:** [DBDIAGRAM_SCHEMA.md](./DBDIAGRAM_SCHEMA.md)
- **Backend Docs:** [backend/docs/BACKEND_ARCHITECTURE.md](./backend/docs/BACKEND_ARCHITECTURE.md), [backend/docs/API_STANDARDS.md](./backend/docs/API_STANDARDS.md), [backend/docs/SECURITY_ARCHITECTURE.md](./backend/docs/SECURITY_ARCHITECTURE.md)
