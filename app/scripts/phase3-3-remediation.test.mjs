import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const EXPO_ROOT = path.resolve(import.meta.dirname, '..');

function readExpo(relPath) {
  return fs.readFileSync(path.join(EXPO_ROOT, relPath), 'utf8');
}

test('TenantPortal removes simulated setTimeout payment & fake RCP-ZTR receipts and uses quote preview', () => {
  const src = readExpo('src/components/wll/TenantPortal.tsx');
  assert.equal(src.includes('RCP-${Math.floor'), false, 'Fake receipt generator must be removed');
  assert.equal(src.includes('Secured via STRIPE'), false, 'Fake Stripe active badge must be removed');
  assert.equal(src.includes("Payment Successful! 🎉"), false, 'Fake success receipt modal must be removed');
  assert.equal(src.includes('/api/v1/payments/quote'), true, 'Tenant portal should call backend quote endpoint');
  assert.equal(src.includes("payModalStep === 'unavailable'"), true, 'Must render honest gateway unavailable state');
});

test('PM rent screen removes invalid WIRE_TRANSFER enum, silent catch, and pre-server receipt popups', () => {
  const src = readExpo('src/app/(tabs)/rent.tsx');
  assert.equal(src.includes('WIRE_TRANSFER'), false, 'Invalid WIRE_TRANSFER enum must be removed');
  assert.equal(src.includes('}).catch(() => {});'), false, 'Silent payment error swallowing must be removed');
  assert.equal(src.includes('isSubmittingPayment'), true, 'Double-submit loading guard must exist');

  // Ensure server await precedes optimistic modal/list mutation
  const awaitIdx = src.indexOf("await apiFetch('/api/v1/payments'");
  const modalIdx = src.indexOf('setActiveReceiptModal(newPayment)');
  assert.ok(awaitIdx > 0 && modalIdx > awaitIdx, 'Receipt modal must open only after confirmed server response');
});

test('Properties screen verifies response.ok before displaying Property Updated / Created alerts', () => {
  const src = readExpo('src/app/(tabs)/properties.tsx');
  const patchIdx = src.indexOf('/api/v1/properties/${editingPropertyId}');
  const okCheckIdx = src.indexOf('if (!response.ok)', patchIdx);
  const updatedAlertIdx = src.indexOf("Alert.alert('Property Updated'", patchIdx);
  assert.ok(patchIdx > 0 && okCheckIdx > patchIdx && updatedAlertIdx > okCheckIdx);
});

test('Login & Signup restrict public registration strictly to Tenant accounts', () => {
  const loginSrc = readExpo('src/app/(auth)/login.tsx');
  const signupSrc = readExpo('src/app/(auth)/signup.tsx');
  assert.equal(loginSrc.includes("selectedRole === 'tenant'"), true);
  assert.equal(loginSrc.includes("['owner', 'property_manager', 'tenant']"), false);
  assert.equal(signupSrc.includes("const requestedRole = String(params.role || 'tenant')"), true);
  assert.equal(signupSrc.includes("role: 'TENANT'"), true);
});

test('roleStore.logout clears all user/company/RBAC caches while preserving app language & currency preferences', () => {
  const roleSrc = readExpo('src/store/roleStore.ts');
  const pmSrc = readExpo('src/store/pmStore.ts');
  const permSrc = readExpo('src/store/permissionsStore.ts');

  for (const sessionKey of [
    '@whatslandlord_access_token',
    '@whatslandlord_user',
    '@wll_pm_store_v2',
    '@whatslandlord_company_profile_v1',
    '@whatslandlord_rbac_matrix_v1',
  ]) {
    assert.equal(roleSrc.includes(sessionKey), true, `Expected logout cleanup list to include ${sessionKey}`);
  }

  assert.equal(roleSrc.includes('pmStore.clearSessionCache()'), true);
  assert.equal(roleSrc.includes('permissionsStore.reset()'), true);
  assert.equal(pmSrc.includes('clearSessionCache'), true);
  assert.equal(permSrc.includes('reset: async'), true);

  // App-level preferences must NOT be placed inside SESSION_STORAGE_KEYS_TO_CLEAR
  const clearArrayMatch = roleSrc.match(/SESSION_STORAGE_KEYS_TO_CLEAR\s*=\s*\[([\s\S]*?)\]/);
  assert.ok(clearArrayMatch, 'SESSION_STORAGE_KEYS_TO_CLEAR must exist');
  const clearedBlock = clearArrayMatch[1];
  for (const prefKey of ['@whatslandlord_language', '@whatslandlord_currency_v1', '@whatslandlord_fx_rates_v1']) {
    assert.equal(clearedBlock.includes(prefKey), false, `Preference key ${prefKey} must be preserved on logout`);
  }
});

test('Portals and i18n remove hardcoded dummy records and fallback demo datasets', () => {
  const tenantPortalSrc = readExpo('src/components/wll/TenantPortal.tsx');
  const i18nSrc = readExpo('src/utils/i18n.ts');
  const staffSrc = readExpo('src/components/wll/StaffPortal.tsx');
  const ownerSrc = readExpo('src/components/wll/OwnerPortal.tsx');
  const maintSrc = readExpo('src/app/maintenance.tsx');

  for (const forbidden of [
    'test new fan',
    'David Miller • PIN: 4912',
    'Smart Locker #14 • PIN: 8821',
    '$18,500.00',
    'RCP-847291-ZTR',
    'tenant_ledger_sarah_connor',
  ]) {
    assert.equal(tenantPortalSrc.includes(forbidden), false, `TenantPortal must not contain hardcoded "${forbidden}"`);
  }

  assert.equal(i18nSrc.includes('David Miller'), false);
  assert.equal(i18nSrc.includes('Smart Locker #14'), false);
  assert.equal(staffSrc.includes('const INITIAL_STAFF_TASKS'), false);
  assert.equal(maintSrc.includes('const INITIAL_SERVICE_TICKETS'), false);
  assert.equal(maintSrc.includes('const INITIAL_WORK_ORDERS'), false);
  assert.equal(maintSrc.includes('/api/v1/maintenance/${tkt.id}'), true);
  assert.equal(maintSrc.includes('window.confirm'), true);
  for (const forbiddenMaint of [
    'Apex Property Management',
    'Divine Real Estate Group',
    'Skyline Metro Properties',
    '3.2 Days',
    '98.4%',
    '133-24 SANFORD AVENUE',
  ]) {
    assert.equal(
      maintSrc.includes(forbiddenMaint),
      false,
      `Maintenance screen must not contain hardcoded "${forbiddenMaint}"`,
    );
  }
  assert.equal(ownerSrc.includes('Divyansh Pal 2'), false);
});

test('Owner Property Managers route (/managers) is restricted exclusively to owner role and wired to backend /users API', () => {
  const managersSrc = readExpo('src/app/managers.tsx');
  const drawerSrc = readExpo('src/components/wll/GlobalNavigationDrawer.tsx');
  assert.equal(managersSrc.includes("ROUTE_ALLOWED_ROLES['/managers']"), true);
  assert.equal(managersSrc.includes("role: 'PROPERTY_MANAGER'"), true);
  assert.equal(managersSrc.includes('/api/v1/users?role=PROPERTY_MANAGER'), true);
  assert.equal(managersSrc.includes('/assign-manager'), true);
  assert.equal(drawerSrc.includes("router.push('/managers'"), true);
});

test('Business data stores and screens never persist operational data locally or save before backend confirmation', () => {
  const pmStoreSrc = readExpo('src/store/pmStore.ts');
  const permStoreSrc = readExpo('src/store/permissionsStore.ts');
  const companySettingsSrc = readExpo('src/components/wll/CompanySettings.tsx');
  const profileSrc = readExpo('src/app/profile.tsx');
  const tenantsSrc = readExpo('src/app/(tabs)/tenants.tsx');
  const leasingSrc = readExpo('src/components/wll/LeasingModule.tsx');

  assert.equal(pmStoreSrc.includes('AsyncStorage.setItem'), false);
  assert.equal(pmStoreSrc.includes('AsyncStorage.getItem'), false);
  assert.equal(permStoreSrc.includes('AsyncStorage.setItem'), false);
  assert.equal(permStoreSrc.includes('AsyncStorage.getItem'), false);
  assert.equal(companySettingsSrc.includes('AsyncStorage'), false);
  assert.equal(companySettingsSrc.includes('Saved locally'), false);
  assert.equal(tenantsSrc.includes('Payment Confirmed & WhatsApp Sent'), false);
  assert.equal(leasingSrc.includes('133-24 SANFORD AVENUE'), false);

  const patchIndex = profileSrc.indexOf("apiFetch('/api/v1/auth/me'");
  const cacheWriteIndex = profileSrc.indexOf("AsyncStorage.setItem('@whatslandlord_user'");
  assert.ok(patchIndex > -1 && cacheWriteIndex > patchIndex);
});


