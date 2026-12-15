# WhatsLandlord (`property-app`) — Root Agent & Development Guide

Full-stack multi-role property management platform:
- `backend/`: NestJS 11 + Prisma 6 + MySQL 8 REST API (`/api/v1`)
- `expo/`: Expo 58 + Expo Router universal app (Android APK + Web)

See [expo/AGENTS.md](./expo/AGENTS.md) for Expo-specific rules and [README.md](./README.md) for setup and API overview.

---

## 1. Three-Agent Development Configuration

1. **Google Antigravity — Central Master Brain**
   - Owns overall architecture, requirement analysis, task breakdown, file ownership, integration, diff review, documentation, and final approval.
2. **Kilo Code — Primary Implementation Worker**
   - Executes assigned frontend/backend changes strictly within authorized files and reports changed files + test results.
3. **OpenAI Codex — Secondary Implementation Worker & Independent Reviewer**
   - Handles independent complex tasks, deep bug analysis, independent code review, tests, and security/regression audits. Never modifies Kilo-owned files automatically.
4. **Communication Rule**
   - No direct IDE/CLI bridge exists between Antigravity, Kilo Code, and Codex. Antigravity provides exact self-contained prompts (with file ownership and acceptance criteria) for the developer to transfer, and verifies actual `git diff` and test results before approving.

---

## 2. Role & Security Architecture (Strict 5-Role Model)

Only these 5 roles exist across backend and frontend:
- `SUPER_ADMIN` (`super_admin`)
- `OWNER` (`owner`)
- `PROPERTY_MANAGER` (`property_manager`)
- `STAFF` (`staff`)
- `TENANT` (`tenant`)

`ADMIN` and `COLLECTION` / `Collection Agent` were removed and must never be reintroduced.
- Route guards live in [expo/src/utils/accessControl.ts](./expo/src/utils/accessControl.ts) (`ROUTE_ALLOWED_ROLES`, `ROLE_ALLOWED_DRAWER_MENUS`) and [expo/src/components/wll/AuthRouteGate.tsx](./expo/src/components/wll/AuthRouteGate.tsx).
- Backend guards (`JwtAuthGuard`, `CompanyScopeGuard`, `RolesGuard`) enforce role and company/owner/property scoping server-side.

---

## 3. Critical Environment & Database Safety Rules

- **Production/Shared MySQL Safety:** NEVER run `prisma migrate`, `prisma db push`, `prisma db seed`, or destructive SQL (`INSERT`/`UPDATE`/`DELETE`/`ALTER`/`DROP`) against the Railway MySQL database unless explicitly authorized by the developer.
- **Git Safety:** Do NOT run `git commit`, `git push`, `git reset`, `git checkout`, or `git clean` unless explicitly requested.
- **Backend URL Configuration (`expo/.env` & `expo/src/config/api.ts`):**
  - **APK / Live:** `EXPO_PUBLIC_API_URL=https://property-app-backend-yashwant-production.up.railway.app`
  - **Local Web override (without editing files):**
    ```powershell
    cd expo
    $env:EXPO_PUBLIC_API_URL="http://localhost:3000"; npm run web
    ```

---

## 4. Build, Run & Verification Commands

### Backend (`backend/`)
```powershell
cd backend
npm run start:dev        # Start API on http://localhost:3000/api/v1
npm run build            # NestJS production build (nest build)
npx jest                 # Run backend Jest unit & security specs
```

### Frontend (`expo/`)
```powershell
cd expo
npm run web              # Start Expo Web dev server
npx tsc --noEmit         # TypeScript check
node --experimental-strip-types --test scripts/phase3-1-access-and-data.test.mjs scripts/phase3-3-remediation.test.mjs
npx eas-cli build --platform android --profile preview --non-interactive
```
