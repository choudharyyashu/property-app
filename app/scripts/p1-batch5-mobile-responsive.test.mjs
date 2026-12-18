import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const appRoot = path.resolve(import.meta.dirname, '..');

function readAppFile(relPath) {
  return fs.readFileSync(path.join(appRoot, relPath), 'utf8');
}

test('OwnerPortal form modals wrap TextInput forms in KeyboardAvoidingView', () => {
  const src = readAppFile('src/components/wll/OwnerPortal.tsx');
  assert.match(src, /KeyboardAvoidingView/);
  const matches = src.match(/<KeyboardAvoidingView\b/g) || [];
  assert.ok(matches.length >= 4, `Expected at least 4 KeyboardAvoidingView wrappers in OwnerPortal.tsx, found ${matches.length}`);
});

test('LeasingModule form modals wrap TextInput forms in KeyboardAvoidingView and preserve unavailable actions', () => {
  const src = readAppFile('src/components/wll/LeasingModule.tsx');
  assert.match(src, /KeyboardAvoidingView/);
  const matches = src.match(/<KeyboardAvoidingView\b/g) || [];
  assert.ok(matches.length >= 4, `Expected at least 4 KeyboardAvoidingView wrappers in LeasingModule.tsx, found ${matches.length}`);
  assert.match(src, /Renewals Unavailable/);
  assert.match(src, /Templates Unavailable/);
});

test('Wide tables provide compact mobile card fallbacks under 768px while preserving desktop tables', () => {
  const rentSrc = readAppFile('src/app/(tabs)/rent.tsx');
  const tenantsSrc = readAppFile('src/app/(tabs)/tenants.tsx');
  const leasingSrc = readAppFile('src/components/wll/LeasingModule.tsx');

  for (const [name, src] of [
    ['rent.tsx', rentSrc],
    ['tenants.tsx', tenantsSrc],
    ['LeasingModule.tsx', leasingSrc],
  ]) {
    assert.match(src, /useWindowDimensions/, `${name} should use useWindowDimensions`);
    assert.match(src, /isMobile\s*=\s*viewportWidth\s*<\s*768/, `${name} should define isMobile = viewportWidth < 768`);
    assert.match(src, /mobileCardsList/, `${name} should render mobileCardsList on mobile`);
    assert.match(src, /<ScrollView horizontal/, `${name} should preserve horizontal table on desktop/tablet`);
  }
});

test('Primary interactive icon buttons meet ~44x44 touch target minimum', () => {
  const leasingSrc = readAppFile('src/components/wll/LeasingModule.tsx');
  const dashboardSrc = readAppFile('src/app/(tabs)/dashboard.tsx');
  const managersSrc = readAppFile('src/app/managers.tsx');
  const ownerSrc = readAppFile('src/components/wll/OwnerPortal.tsx');

  assert.match(leasingSrc, /stageArrowBtn:\s*\{[\s\S]*?minWidth:\s*44[\s\S]*?minHeight:\s*44/);
  assert.match(dashboardSrc, /headerIconBtn:\s*\{[\s\S]*?minWidth:\s*44[\s\S]*?minHeight:\s*44/);
  assert.match(managersSrc, /actionBtn:\s*\{[\s\S]*?minWidth:\s*44[\s\S]*?minHeight:\s*44/);
  assert.match(ownerSrc, /headerBackBtn:\s*\{[\s\S]*?minWidth:\s*44[\s\S]*?minHeight:\s*44/);
  assert.match(ownerSrc, /docTableActionBtn:\s*\{[\s\S]*?minWidth:\s*44[\s\S]*?minHeight:\s*44/);
});
