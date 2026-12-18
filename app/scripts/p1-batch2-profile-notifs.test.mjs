import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const readSrc = (rel) => fs.readFileSync(path.resolve(process.cwd(), rel), 'utf8');

test('profile.tsx disables fake 2FA, removes hardcoded Monthly Direct ACH, and disables unsupported fields', () => {
  const src = readSrc('src/app/profile.tsx');
  assert.ok(!src.includes('const [twoFactorEnabled, setTwoFactorEnabled] = useState(true)'));
  assert.ok(src.includes('Two-Factor Authentication (Unavailable)'));
  assert.ok(!src.includes('Monthly Direct ACH'));
  assert.ok(src.includes('BROKER / PM LICENSE NUMBER (UNAVAILABLE)'));
  assert.ok(src.includes('OFFICE ADDRESS (UNAVAILABLE)'));
  assert.ok(src.includes('EMERGENCY CONTACT (UNAVAILABLE)'));
});

test('notifications.tsx removes local-only Clear All and Delete and refreshes after backend read/read-all', () => {
  const src = readSrc('src/app/notifications.tsx');
  assert.ok(!src.includes('handleClearAll'));
  assert.ok(!src.includes('handleDeleteItem'));
  assert.ok(!src.includes('Cleared All'));
  assert.ok(src.includes('/api/v1/notifications/read-all'));
  assert.ok(src.includes('await loadNotificationsFromApi()'));
});
