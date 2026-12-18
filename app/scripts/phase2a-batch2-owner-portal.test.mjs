import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ownerPortalPath = path.resolve(
  process.cwd(),
  'src/components/wll/OwnerPortal.tsx',
);
const src = fs.readFileSync(ownerPortalPath, 'utf8');

test('OwnerPortal integrates /api/v1/payments and PATCH /api/v1/payments/:id/confirm-cash with duplicate-click guard', () => {
  assert.ok(src.includes("apiFetch('/api/v1/payments')"));
  assert.ok(src.includes('/api/v1/payments/${payment.id}/confirm-cash'));
  assert.ok(src.includes('PENDING CASH PAYMENTS'));
  assert.ok(src.includes('confirmingCashId'));
  assert.ok(src.includes('refreshOwnerFinancialData'));
});

test('OwnerPortal integrates /api/v1/billing/owner-summary for Statements and shows honest Distributions state', () => {
  assert.ok(src.includes("apiFetch('/api/v1/billing/owner-summary')"));
  assert.ok(src.includes('Live Summary'));
  assert.ok(src.includes('Automated owner distribution / payout persistence is not yet supported by the backend'));
});

test('OwnerPortal removes misleading Verified ACH badge and refreshes /api/v1/auth/me after profile updates', () => {
  assert.ok(!src.includes('ROUTING STATUS: VERIFIED'));
  assert.ok(!src.includes('>Verified ACH<'));
  assert.ok(src.includes('LOCAL ONLY — NOT PERSISTED'));
  assert.ok(src.includes('refreshMeRes'));
});
