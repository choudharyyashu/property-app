import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const loginPath = path.resolve(process.cwd(), 'src/app/(auth)/login.tsx');
const src = fs.readFileSync(loginPath, 'utf8');

test('login.tsx gates DEMO_ROLES and demo credentials strictly behind IS_DEV_DEMO (__DEV__ or preview flag)', () => {
  assert.ok(src.includes("typeof __DEV__ !== 'undefined' && __DEV__"));
  assert.ok(src.includes("process.env.EXPO_PUBLIC_SHOW_DEMO_LOGIN === 'true'"));
  assert.ok(src.includes('export const DEMO_ROLES: RoleOption[] = IS_DEV_DEMO'));
  assert.ok(src.includes("useState(IS_DEV_DEMO ? 'pm1@gmail.com' : '')"));
  assert.ok(src.includes("useState(IS_DEV_DEMO ? '123456' : '')"));
  assert.ok(src.includes('if (!IS_DEV_DEMO) return;'));
  assert.ok(src.includes('{IS_DEV_DEMO && currentRoleItem && ('));
});
