<USER_REQUEST>
# WHATS LANDLORD — FRONTEND UI & INTERACTION FIXES
## Strict Step-by-Step Implementation Instructions for Antigravity

You are working on the existing WhatsLandlord Expo React Native application located at:

`D:\Kiaan\expo`

Your task is to resolve the client-reported FRONTEND UI and FRONTEND INTERACTION issues identified in these audit reports:

1. `CLIENT_UI_FRONTEND_AUDIT_REPORT.md`
2. `CLIENT_NEW_ISSUES_1_TO_8_FINAL_REVERIFICATION.md`
3. `CLIENT_ISSUES_1_TO_19_FINAL_VERIFICATION_AUDIT.md`

Treat these reports and the client's WhatsApp screenshots as acceptance criteria.

# CRITICAL RESTRICTIONS

This task is STRICTLY LIMITED TO FRONTEND UI AND EXISTING FRONTEND INTERACTIONS.

DO NOT:
- Create or modify backend APIs.
- Modify database schemas, migrations, or database records.
- Modify authentication or server-side functionality.
- Introduce new backend services.
- Change existing API contracts.
- Change existing business rules or financial calculations.
- Replace existing application architecture.
- Remove existing features.
- Add fake data to make UI look functional.
- Hardcode financial figures or dashboard metrics.
- Change the existing application theme or branding.
- Modify unrelated screens or components.
- Open, modify, or create files outside `D:\Kiaan\expo`.

Use existing frontend stores, hooks, navigation, components, and data wherever possible.

If a requested interaction requires a backend capability that does not exist, do not simulate a successful server operation. Document it as a backend dependency and keep the existing UI stable.

# IMPLEMENTATION RULE

Work phase by phase.

Complete one phase, verify it, and then proceed to the next phase.

Do not skip phases. Do not make unrelated improvements.

---

# PHASE 0 — PROJECT SAFETY AND INSPECTION

Before modifying anything:

1. Confirm the workspace root is `D:\Kiaan\expo`.
2. Inspect the existing Git status.
3. Identify all existing uncommitted changes.
4. Preserve all existing user changes.
5. Read the three audit reports.
6.
<truncated 9577 bytes>
cript checks.
- Run the existing lint command.
- Run the existing test suite.
- Run the Expo application/build checks available in this project.
- Fix only errors introduced by this task.
- Do not hide errors by disabling TypeScript checks or lint rules.

### Functional Verification

Test these scenarios:

1. Edit a property and verify it does not create a duplicate.
2. Delete a property and verify the correct record disappears.
3. Edit a unit and verify the original unit updates.
4. Delete a unit and verify the correct unit disappears.
5. Verify Dashboard property and unit counts.
6. Verify Monthly Collection uses existing payment records.
7. Verify KPI cards navigate to the correct existing screens.
8. Verify invoice status badges.
9. Verify payment details do not show fabricated dates.
10. Verify ledger columns and available running balances.
11. Verify maintenance KPI figures against available maintenance records.
12. Verify scrolling, modals, and responsive layouts.

### Final Documentation

Create:

`WHATS_LANDLORD_FRONTEND_UI_FIX_VERIFICATION.md`

Include:
- Phase-wise implementation summary.
- Files modified.
- UI issues fixed.
- Interactions fixed.
- Issues requiring backend support.
- Issues requiring separate business-logic approval.
- TypeScript/lint/test results.
- Remaining issues.
- Git status before and after implementation.

Do not claim an issue is fixed unless it has actually been verified.

# FINAL EXECUTION RULE

Implement only the frontend changes described above.

Do not modify backend, API, database, schema, migrations, authentication, payment gateway, or unrelated functionality.

Preserve the existing application structure, theme, routes, and business workflows.

The final result must be a stable frontend application with accurate display of available data, consistent UI, and working supported interactions — not a redesigned application or a collection of fake demo screens.
</USER_REQUEST>
<ADDITIONAL_METADATA>
The current local time is: 2026-11-18T10:48:49+05:30.
</ADDITIONAL_METADATA>