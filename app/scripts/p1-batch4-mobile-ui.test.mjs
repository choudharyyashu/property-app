import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const readSrc = (rel) => fs.readFileSync(path.resolve(process.cwd(), rel), 'utf8');

test('Auth screens use KeyboardAvoidingView for iOS and Android', () => {
  for (const file of [
    'src/app/(auth)/login.tsx',
    'src/app/(auth)/signup.tsx',
    'src/app/(auth)/forgot-password.tsx',
  ]) {
    const src = readSrc(file);
    assert.ok(src.includes('KeyboardAvoidingView'), `${file} should use KeyboardAvoidingView`);
  }
});

test('TabsLayout and GlobalNavigationDrawer use useSafeAreaInsets', () => {
  const tabs = readSrc('src/app/(tabs)/_layout.tsx');
  assert.ok(tabs.includes('useSafeAreaInsets'));
  assert.ok(tabs.includes('paddingBottom: bottomInset'));

  const drawer = readSrc('src/components/wll/GlobalNavigationDrawer.tsx');
  assert.ok(drawer.includes('useSafeAreaInsets'));
  assert.ok(drawer.includes('insets.top'));
  assert.ok(drawer.includes('insets.bottom'));
});

test('Core modal forms wrap inputs in KeyboardAvoidingView and BrandHeader allows shrinking', () => {
  for (const file of [
    'src/components/wll/RazorpayGatewaySetupModal.tsx',
    'src/app/maintenance.tsx',
    'src/app/(tabs)/properties.tsx',
    'src/app/(tabs)/rent.tsx',
    'src/components/wll/TenantPortal.tsx',
  ]) {
    assert.ok(readSrc(file).includes('KeyboardAvoidingView'), `${file} should include KeyboardAvoidingView`);
  }

  const header = readSrc('src/components/wll/BrandHeader.tsx');
  assert.ok(header.includes('flexShrink: 1'));
  assert.ok(header.includes('minWidth: 0'));
});
