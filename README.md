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
| **Super Admin** | Platform KPIs, company settings, user & role management (`View`, `Edit`, `Delete`), properties, reports, direct chat |
| **Property Manager** | Properties & units, tenants, leasing pipeline, rent & payments, invoices, maintenance dispatch, reports, direct chat |
| **Owner** | Owner portfolio dashboard, owned properties, live portfolio ledger, statements, distributions, documents, reports, direct chat |
| **Tenant** | Personal lease & unit overview, rent invoices & payments, maintenance requests, visitor passes, packages, direct chat with PM |
| **Maintenance Staff** | Assigned work orders, status updates, parts/labor tracking, direct chat with PM |
| **Collection Agent** | Delinquent accounts, payment collection, rent ledger, reports |

### Direct Chat Access Rules (`/communications`)
- **Super Admin / Admin:** Can chat with Property Managers, Owners, Tenants, and Maintenance Staff.
- **Property Manager:** Can chat with Owners, Tenants, and Maintenance Staff.
- **Owner:** Can chat with Property Managers, Tenants, and Maintenance Staff.
- **Tenant & Maintenance Staff:** Can chat only with Property Managers.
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

Configure `expo/.env`:
```env
# Use localhost for Web, or your PC's LAN IPv4 (e.g. http://192.168.1.137:3000) for Expo Go on mobile
EXPO_PUBLIC_API_URL=http://localhost:3000
```

Run on **Web** (`http://localhost:8081`):
```powershell
npx expo start --web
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
- **Maintenance:** `GET /maintenance/requests`, `POST /maintenance/requests`, `PATCH /maintenance/requests/:id`
- **Communications:** `GET /communications`, `POST /communications/conversations/:id/messages`, `PATCH /communications/conversations/:id/read`
- **Documents & Notifications:** `GET /documents`, `POST /documents`, `GET /notifications`, `PATCH /notifications/read-all`
- **Settings:** `GET /settings`, `PUT /settings`
