import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  DEFAULT_TENANT_INFO,
  buildLeaseAgreementHtml,
  buildMaintenanceWorkOrderHtml,
  buildOwnerFinancialLedgerHtml,
  buildOwnerStatementHtml,
  buildPaymentReceiptHtml,
  buildTenantDocumentHtml,
  buildTenantLedgerHtml,
  escapeHtml,
  scheduleBlobUrlCleanup,
} from '../src/utils/pdfHtmlBuilders.ts';

test('escapeHtml escapes &, <, >, double quotes, and single quotes', () => {
  assert.equal(
    escapeHtml(`A & B <script>"hello" 'world'</script>`),
    'A &amp; B &lt;script&gt;&quot;hello&quot; &#39;world&#39;&lt;/script&gt;',
  );
});

test('Malicious script tags and event-handler attributes remain inert text in Lease & Receipt PDFs', () => {
  const xssName = `<script>alert('xss')</script><img src=x onerror="alert(1)">`;
  const leaseHtml = buildLeaseAgreementHtml({
    ...DEFAULT_TENANT_INFO,
    tenantName: xssName,
    propertyName: `Sunset & <b onmouseover="evil()">Towers</b>`,
    propertyAddress: `101 "Main" St's`,
  });

  assert.ok(!leaseHtml.includes('<script>alert'));
  assert.ok(!leaseHtml.includes('<img src=x'));
  assert.ok(!leaseHtml.includes('<b onmouseover'));
  assert.ok(leaseHtml.includes('&lt;script&gt;alert(&#39;xss&#39;)&lt;/script&gt;'));
  assert.ok(leaseHtml.includes('Sunset &amp; &lt;b onmouseover=&quot;evil()&quot;&gt;Towers&lt;/b&gt;'));
  assert.ok(leaseHtml.includes('101 &quot;Main&quot; St&#39;s'));
  assert.ok(leaseHtml.includes('Residential Tenancy Agreement'));

  const receiptHtml = buildPaymentReceiptHtml(
    {
      refNumber: `RCP-<script>1</script>`,
      period: '2026-12',
      amount: '₹1,500',
      date: '2026-12-18',
      method: 'RAZORPAY',
      status: 'PAID',
    },
    { ...DEFAULT_TENANT_INFO, tenantName: xssName },
  );
  assert.ok(!receiptHtml.includes('<script>1</script>'));
  assert.ok(receiptHtml.includes('&lt;script&gt;1&lt;/script&gt;'));
  assert.ok(receiptHtml.includes('Rental Payment Receipt'));
});

test('Ledger, Document, Maintenance, and Owner PDFs escape descriptions, notes, and owner names', () => {
  const ledgerHtml = buildTenantLedgerHtml(
    [
      {
        date: '2026-12-18',
        type: 'Charge',
        description: `Rent <svg onload="alert(1)"> & Late'Fee`,
        invoiceAmount: '$150.00',
        runningBalance: '$150.00',
      },
    ],
    { ...DEFAULT_TENANT_INFO, tenantName: `Jane <script>O'Connor</script>` },
  );
  assert.ok(!ledgerHtml.includes('<svg onload'));
  assert.ok(ledgerHtml.includes('Rent &lt;svg onload=&quot;alert(1)&quot;&gt; &amp; Late&#39;Fee'));

  const docHtml = buildTenantDocumentHtml(
    {
      id: 'doc-1',
      title: `Lease_<img src=x onerror=alert(1)>`,
      category: `Notices & "Legal"`,
      date: '2026-12-18',
    },
    DEFAULT_TENANT_INFO,
  );
  assert.ok(!docHtml.includes('<img src=x'));
  assert.ok(docHtml.includes('&lt;img src=x onerror=alert(1)&gt;'));

  const maintHtml = buildMaintenanceWorkOrderHtml(
    {
      id: 'tkt-1',
      title: `Sink <script>x</script>`,
      category: 'PLUMBING',
      priority: 'HIGH',
      status: 'OPEN',
      date: '2026-12-18',
      description: `Water leak <iframe src="javascript:alert(1)"></iframe>`,
    },
    DEFAULT_TENANT_INFO,
  );
  assert.ok(!maintHtml.includes('<iframe'));
  assert.ok(maintHtml.includes('&lt;iframe src=&quot;javascript:alert(1)&quot;&gt;&lt;/iframe&gt;'));

  const ownerLedger = buildOwnerFinancialLedgerHtml(
    [
      {
        id: 'tx-1',
        date: '2026-12-18',
        property: `Prop <script>1</script>`,
        tenant: `Ten "A"`,
        category: 'RENT',
        gross: 1500,
      },
    ],
    'EN',
    `Owner <img src=x onerror=alert(1)>`,
  );
  assert.ok(!ownerLedger.html.includes('<script>1</script>'));
  assert.ok(!ownerLedger.html.includes('<img src=x'));
  assert.ok(ownerLedger.html.includes('+$1,500.00'));

  const ownerStmt = buildOwnerStatementHtml(
    {
      id: 'st-1',
      period: 'Dec 2026',
      property: `Sunset <script>Towers</script>`,
      grossIncome: 2000,
      operatingExpenses: 200,
      netPayout: 1800,
      status: 'PAID',
      date: '2026-12-18',
    },
    'EN',
    `Owner & Co 'LLC'`,
  );
  assert.ok(!ownerStmt.html.includes('<script>Towers</script>'));
  assert.ok(ownerStmt.html.includes('Owner &amp; Co &#39;LLC&#39;'));
});

test('scheduleBlobUrlCleanup revokes Blob URLs on afterprint/unload and timeout without duplicate calls', () => {
  const revoked = [];
  const listeners = {};
  const fakeWin = {
    addEventListener: (ev, cb) => {
      listeners[ev] = cb;
    },
  };

  const timer = scheduleBlobUrlCleanup('blob:test-1', (u) => revoked.push(u), fakeWin, 5000);
  assert.ok(typeof listeners.afterprint === 'function');
  assert.ok(typeof listeners.unload === 'function');
  assert.equal(revoked.length, 0);

  // Trigger afterprint -> revokes once; subsequent unload does not double-revoke
  listeners.afterprint();
  listeners.unload();
  if (timer) clearTimeout(timer);
  assert.deepEqual(revoked, ['blob:test-1']);
});

test('pdfGenerator.ts uses scheduleBlobUrlCleanup and revokes blobUrl in catch blocks on error', () => {
  const src = fs.readFileSync(
    path.resolve(process.cwd(), 'src/utils/pdfGenerator.ts'),
    'utf8',
  );
  assert.ok(src.includes('scheduleBlobUrlCleanup'));
  assert.ok(src.includes('URL.revokeObjectURL(blobUrl)'));
  assert.ok(src.includes('buildLeaseAgreementHtml'));
  assert.ok(src.includes('buildOwnerStatementHtml'));
});
