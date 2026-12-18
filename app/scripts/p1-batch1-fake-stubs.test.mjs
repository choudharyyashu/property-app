import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const readSrc = (rel) => fs.readFileSync(path.resolve(process.cwd(), rel), 'utf8');

test('TenantPortal removes default-true Autopay, simulated chat setTimeout, and fake 555/apexpm contacts', () => {
  const src = readSrc('src/components/wll/TenantPortal.tsx');
  assert.ok(!src.includes('useState(true); // autopay') && !src.includes('const [isAutopayEnabled, setIsAutopayEnabled] = useState(true)'));
  assert.ok(src.includes('const [isAutopayEnabled, setIsAutopayEnabled] = useState(false)'));
  assert.ok(src.includes('Autopay Not Supported'));
  assert.ok(!src.includes('5550199'));
  assert.ok(!src.includes('555-0199'));
  assert.ok(!src.includes('apexpm.com'));
  assert.ok(!src.includes('Message Sent!'));
});

test('LeasingModule removes fake success alerts for tours, renewals, key handover, screening approval, and templates', () => {
  const src = readSrc('src/components/wll/LeasingModule.tsx');
  assert.ok(!src.includes('Google Calendar'));
  assert.ok(!src.includes('Tour reminder WhatsApp & SMS sent'));
  assert.ok(!src.includes('Keys Handed Over'));
  assert.ok(!src.includes('Offer Dispatched'));
  assert.ok(!src.includes('Template Created'));
  assert.ok(!src.includes('Qualified to generate lease agreement'));
});

test('properties.tsx removes oakridge_facade.jpg mock photo upload', () => {
  const src = readSrc('src/app/(tabs)/properties.tsx');
  assert.ok(!src.includes('oakridge_facade.jpg'));
  assert.ok(!src.includes('Property photo selected (450 KB)'));
  assert.ok(src.includes('Property photo upload is not supported in this build'));
});
