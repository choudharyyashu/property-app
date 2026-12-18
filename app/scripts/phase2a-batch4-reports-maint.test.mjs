import test from 'node:test';
import assert from 'node:assert/strict';
import { buildReportDateQuery } from '../src/utils/reportDateFilter.ts';

test('Empty date values produce valid empty query string', () => {
  const res = buildReportDateQuery('', '');
  assert.equal(res.ready, true);
  assert.equal(res.valid, true);
  assert.equal(res.error, null);
  assert.equal(res.queryString, '');
});

test('Start date, end date, and combined date range produce exact query params', () => {
  assert.equal(buildReportDateQuery('2026-12-01', '').queryString, '?startDate=2026-12-01');
  assert.equal(buildReportDateQuery('', '2026-12-18').queryString, '?endDate=2026-12-18');
  assert.equal(
    buildReportDateQuery('2026-12-01', '2026-12-18').queryString,
    '?startDate=2026-12-01&endDate=2026-12-18',
  );
});

test('Invalid date range or malformed date is rejected', () => {
  const inverted = buildReportDateQuery('2026-12-20', '2026-12-10');
  assert.equal(inverted.ready, false);
  assert.equal(inverted.valid, false);
  assert.equal(inverted.error, 'Start date cannot be after end date.');

  const malformed = buildReportDateQuery('2026-99-99', '');
  assert.equal(malformed.ready, false);
  assert.equal(malformed.valid, false);
  assert.equal(malformed.error, 'Invalid start date.');
});
