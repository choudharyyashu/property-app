import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const src = fs.readFileSync(
  path.resolve(process.cwd(), 'src/components/wll/CompanySettings.tsx'),
  'utf8',
);

test('CompanySettings removes hardcoded Verified badge and disables unsupported fields', () => {
  assert.ok(!src.includes('>Verified<'));
  assert.ok(src.includes('Company Legal Name (Unavailable)'));
  assert.ok(src.includes('Corporate Headquarters Address (Unavailable)'));
  assert.ok(src.includes('Support Email (Unavailable)'));
  assert.ok(src.includes('Helpline Phone (Unavailable)'));
  assert.ok(src.includes("apiFetch('/api/v1/settings'"));
});
