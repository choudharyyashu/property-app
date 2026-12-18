import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatTenantAmount,
  getTenantCurrencySymbol,
  normalizeTenantCurrency,
} from '../src/utils/tenantCurrency.ts';

test('INR currency formatting without FX conversion', () => {
  assert.equal(normalizeTenantCurrency('INR'), 'INR');
  assert.equal(getTenantCurrencySymbol('INR'), '₹');
  assert.equal(formatTenantAmount(1500, 'INR', { includeCode: true }), '₹1,500 (INR)');
  assert.equal(formatTenantAmount(1500.5, 'INR', { includeCode: true }), '₹1,500.50 (INR)');
});

test('USD currency formatting without FX conversion', () => {
  assert.equal(normalizeTenantCurrency('USD'), 'USD');
  assert.equal(getTenantCurrencySymbol('USD'), '$');
  assert.equal(formatTenantAmount(150, 'USD', { includeCode: true }), '$150.00 (USD)');
  assert.equal(formatTenantAmount(1250.75, 'USD', { includeCode: true }), '$1,250.75 (USD)');
});

test('Missing or unknown currency safely falls back to INR backend default', () => {
  assert.equal(normalizeTenantCurrency(undefined), 'INR');
  assert.equal(normalizeTenantCurrency(null), 'INR');
  assert.equal(normalizeTenantCurrency(''), 'INR');
  assert.equal(formatTenantAmount(1500, undefined, { includeCode: true }), '₹1,500 (INR)');
});

test('Multiple tenants with different configured currencies keep stored numeric values', () => {
  const tenantA = formatTenantAmount(1500, 'INR', { includeCode: true });
  const tenantB = formatTenantAmount(150, 'USD', { includeCode: true });
  assert.equal(tenantA, '₹1,500 (INR)');
  assert.equal(tenantB, '$150.00 (USD)');
});
