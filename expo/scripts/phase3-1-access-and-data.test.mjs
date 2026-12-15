import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ROLE_ALLOWED_DRAWER_MENUS,
  ROUTE_ALLOWED_ROLES,
  canViewDrawerMenu,
  resolveAuthenticatedSession,
  evaluateRouteAccess,
} from '../src/utils/accessControl.ts';
import {
  buildMonthlyCashflowSeries,
  buildRevenueGrowthSeries,
  countOpenMaintenanceRequests,
  getExpiringLeasesWithinDays,
} from '../src/utils/dashboardMetrics.ts';
import {
  canPaySingleInvoiceAmount,
  selectOldestOpenInvoice,
} from '../src/utils/paymentAllocations.ts';
import { toIsoDate } from '../src/utils/dateInput.ts';

function defaultMatrixPerm(role, mod) {
  const r = String(role || '');
  if (r === 'super_admin') return true;
  if (r === 'property_manager') return true;
  if (r === 'owner') {
    return [
      'Dashboard',
      'Properties',
      'Owners (Owner Payouts)',
      'Communication',
      'Reports',
      'Documents',
      'Notifications',
    ].includes(mod);
  }
  if (r === 'staff') {
    return ['Dashboard', 'Maintenance', 'Properties', 'Communication', 'Notifications'].includes(mod);
  }
  if (r === 'tenant') {
    return [
      'Dashboard',
      'Rent & Payments (Tenant Payments)',
      'Maintenance',
      'Documents',
      'Communication',
      'Notifications',
    ].includes(mod);
  }
  return false;
}

const ALL_DRAWER_MENUS = [
  'Overview',
  'Properties',
  'Property Managers',
  'Tenants',
  'Owners',
  'Leasing',
  'Maintenance',
  'Rent & Payments',
  'Accounting',
  'Communications',
  'Documents',
  'Reports',
  'Settings',
];

test('Drawer permissions: SUPER_ADMIN sees only Overview, Owners, Communications, Settings', () => {
  const visible = ALL_DRAWER_MENUS.filter((id) =>
    canViewDrawerMenu('super_admin', id, defaultMatrixPerm),
  );
  assert.deepEqual(visible, ['Overview', 'Owners', 'Communications', 'Settings']);
  assert.equal(canViewDrawerMenu('super_admin', 'Communications', defaultMatrixPerm), true);
  assert.equal(canViewDrawerMenu('super_admin', 'Properties', defaultMatrixPerm), false);
});

test('Payment allocation selects the oldest open invoice for the exact tenant', () => {
  const invoices = [
    { id: 'later', tenant: 'Alex Lee', tenantId: 'tenant-a', dueDate: '2026-11-01', balanceAmount: 80 },
    { id: 'same-name', tenant: 'Alex Lee', tenantId: 'tenant-b', dueDate: '2026-09-01', balanceAmount: 40 },
    { id: 'older', tenant: 'Alex Lee', tenantId: 'tenant-a', dueDate: '2026-10-01', balanceAmount: 20 },
    { id: 'paid', tenant: 'Alex Lee', tenantId: 'tenant-a', dueDate: '2026-08-01', balanceAmount: 0 },
  ];

  assert.equal(selectOldestOpenInvoice(invoices, 'alex lee', 'tenant-a')?.id, 'older');
  assert.equal(selectOldestOpenInvoice(invoices, 'Alex Lee', 'tenant-b')?.id, 'same-name');
});

test('Single-invoice payment limit uses cents and rejects invalid amounts', () => {
  assert.equal(canPaySingleInvoiceAmount(10.01, 10.01), true);
  assert.equal(canPaySingleInvoiceAmount(10.02, 10.01), false);
  assert.equal(canPaySingleInvoiceAmount(Number.NaN, 10), false);
  assert.equal(canPaySingleInvoiceAmount(1, -1), false);
});

test('Lease date inputs are validated and normalized to ISO dates', () => {
  assert.equal(toIsoDate('2026-10-28'), '2026-10-28');
  assert.equal(toIsoDate('28-10-2026'), '2026-10-28');
  assert.equal(toIsoDate('31-02-2026'), null);
  assert.equal(toIsoDate('2026-13-01'), null);
});

test('Drawer permissions: OWNER sees only authorized owner menus (no Settings bypass)', () => {
  const visible = ALL_DRAWER_MENUS.filter((id) =>
    canViewDrawerMenu('owner', id, defaultMatrixPerm),
  );
  assert.deepEqual(visible, [
    'Overview',
    'Properties',
    'Property Managers',
    'Owners',
    'Communications',
    'Documents',
    'Reports',
  ]);
  assert.equal(canViewDrawerMenu('owner', 'Settings', defaultMatrixPerm), false);
});

test('Drawer permissions: PROPERTY_MANAGER sees PM operational menus and Settings, not Owners', () => {
  const visible = ALL_DRAWER_MENUS.filter((id) =>
    canViewDrawerMenu('property_manager', id, defaultMatrixPerm),
  );
  assert.deepEqual(visible, ROLE_ALLOWED_DRAWER_MENUS.property_manager);
  assert.equal(canViewDrawerMenu('property_manager', 'Owners', defaultMatrixPerm), false);
});

test('Drawer permissions: STAFF sees only Overview, Maintenance, Communications (no Settings/Documents/Rent)', () => {
  const visible = ALL_DRAWER_MENUS.filter((id) =>
    canViewDrawerMenu('staff', id, defaultMatrixPerm),
  );
  assert.deepEqual(visible, ['Overview', 'Maintenance', 'Communications']);
  assert.equal(canViewDrawerMenu('staff', 'Settings', defaultMatrixPerm), false);
  assert.equal(canViewDrawerMenu('staff', 'Documents', defaultMatrixPerm), false);
});

test('Drawer permissions: TENANT sees only tenant menus (no Settings/Properties/Leasing)', () => {
  const visible = ALL_DRAWER_MENUS.filter((id) =>
    canViewDrawerMenu('tenant', id, defaultMatrixPerm),
  );
  assert.deepEqual(visible, [
    'Overview',
    'Maintenance',
    'Rent & Payments',
    'Communications',
    'Documents',
  ]);
  assert.equal(canViewDrawerMenu('tenant', 'Settings', defaultMatrixPerm), false);
});

test('Session-based route guard rejects unauthenticated, malformed, and unknown-role tokens', () => {
  assert.equal(
    evaluateRouteAccess(resolveAuthenticatedSession(null, null), ROUTE_ALLOWED_ROLES['/leasing']),
    'unauthenticated',
  );
  assert.equal(
    evaluateRouteAccess(
      resolveAuthenticatedSession('', '{"role":"PROPERTY_MANAGER"}'),
      ROUTE_ALLOWED_ROLES['/leasing'],
    ),
    'unauthenticated',
  );
  assert.equal(
    evaluateRouteAccess(
      resolveAuthenticatedSession('jwt-tok', 'not-json'),
      ROUTE_ALLOWED_ROLES['/leasing'],
    ),
    'unauthenticated',
  );
  assert.equal(
    evaluateRouteAccess(
      resolveAuthenticatedSession('jwt-tok', '{"role":"ADMIN"}'),
      ROUTE_ALLOWED_ROLES['/leasing'],
    ),
    'unauthenticated',
  );
});

test('Session-based route guards enforce five-role isolation for direct URLs', () => {
  const pmSession = resolveAuthenticatedSession('jwt', JSON.stringify({ role: 'PROPERTY_MANAGER' }));
  const ownerSession = resolveAuthenticatedSession('jwt', JSON.stringify({ role: 'OWNER' }));
  const saSession = resolveAuthenticatedSession('jwt', JSON.stringify({ role: 'SUPER_ADMIN' }));
  const staffSession = resolveAuthenticatedSession('jwt', JSON.stringify({ role: 'STAFF' }));
  const tenantSession = resolveAuthenticatedSession('jwt', JSON.stringify({ role: 'TENANT' }));

  // /leasing -> PM only
  assert.equal(evaluateRouteAccess(pmSession, ROUTE_ALLOWED_ROLES['/leasing']), 'authorized');
  assert.equal(evaluateRouteAccess(ownerSession, ROUTE_ALLOWED_ROLES['/leasing']), 'forbidden');
  assert.equal(evaluateRouteAccess(tenantSession, ROUTE_ALLOWED_ROLES['/leasing']), 'forbidden');
  assert.equal(evaluateRouteAccess(staffSession, ROUTE_ALLOWED_ROLES['/leasing']), 'forbidden');
  assert.equal(evaluateRouteAccess(saSession, ROUTE_ALLOWED_ROLES['/leasing']), 'forbidden');

  // /documents -> PM, OWNER, TENANT
  assert.equal(evaluateRouteAccess(pmSession, ROUTE_ALLOWED_ROLES['/documents']), 'authorized');
  assert.equal(evaluateRouteAccess(ownerSession, ROUTE_ALLOWED_ROLES['/documents']), 'authorized');
  assert.equal(evaluateRouteAccess(tenantSession, ROUTE_ALLOWED_ROLES['/documents']), 'authorized');
  assert.equal(evaluateRouteAccess(staffSession, ROUTE_ALLOWED_ROLES['/documents']), 'forbidden');
  assert.equal(evaluateRouteAccess(saSession, ROUTE_ALLOWED_ROLES['/documents']), 'forbidden');

  // /reports -> PM, OWNER
  assert.equal(evaluateRouteAccess(pmSession, ROUTE_ALLOWED_ROLES['/reports']), 'authorized');
  assert.equal(evaluateRouteAccess(ownerSession, ROUTE_ALLOWED_ROLES['/reports']), 'authorized');
  assert.equal(evaluateRouteAccess(tenantSession, ROUTE_ALLOWED_ROLES['/reports']), 'forbidden');
  assert.equal(evaluateRouteAccess(staffSession, ROUTE_ALLOWED_ROLES['/reports']), 'forbidden');
  assert.equal(evaluateRouteAccess(saSession, ROUTE_ALLOWED_ROLES['/reports']), 'forbidden');

  // /settings -> SUPER_ADMIN, PM
  assert.equal(evaluateRouteAccess(saSession, ROUTE_ALLOWED_ROLES['/settings']), 'authorized');
  assert.equal(evaluateRouteAccess(pmSession, ROUTE_ALLOWED_ROLES['/settings']), 'authorized');
  assert.equal(evaluateRouteAccess(ownerSession, ROUTE_ALLOWED_ROLES['/settings']), 'forbidden');
  assert.equal(evaluateRouteAccess(tenantSession, ROUTE_ALLOWED_ROLES['/settings']), 'forbidden');
  assert.equal(evaluateRouteAccess(staffSession, ROUTE_ALLOWED_ROLES['/settings']), 'forbidden');

  // /communications -> SUPER_ADMIN (Owner-only), PM, OWNER, TENANT, STAFF
  assert.equal(evaluateRouteAccess(pmSession, ROUTE_ALLOWED_ROLES['/communications']), 'authorized');
  assert.equal(evaluateRouteAccess(ownerSession, ROUTE_ALLOWED_ROLES['/communications']), 'authorized');
  assert.equal(evaluateRouteAccess(tenantSession, ROUTE_ALLOWED_ROLES['/communications']), 'authorized');
  assert.equal(evaluateRouteAccess(staffSession, ROUTE_ALLOWED_ROLES['/communications']), 'authorized');
  assert.equal(evaluateRouteAccess(saSession, ROUTE_ALLOWED_ROLES['/communications']), 'authorized');

  // /property/[id] -> SUPER_ADMIN, PM, OWNER
  assert.equal(evaluateRouteAccess(saSession, ROUTE_ALLOWED_ROLES['/property/[id]']), 'authorized');
  assert.equal(evaluateRouteAccess(pmSession, ROUTE_ALLOWED_ROLES['/property/[id]']), 'authorized');
  assert.equal(evaluateRouteAccess(ownerSession, ROUTE_ALLOWED_ROLES['/property/[id]']), 'authorized');
  assert.equal(evaluateRouteAccess(tenantSession, ROUTE_ALLOWED_ROLES['/property/[id]']), 'forbidden');
  assert.equal(evaluateRouteAccess(staffSession, ROUTE_ALLOWED_ROLES['/property/[id]']), 'forbidden');

  // /owners -> SUPER_ADMIN only
  assert.equal(evaluateRouteAccess(saSession, ROUTE_ALLOWED_ROLES['/owners']), 'authorized');
  assert.equal(evaluateRouteAccess(pmSession, ROUTE_ALLOWED_ROLES['/owners']), 'forbidden');
  assert.equal(evaluateRouteAccess(ownerSession, ROUTE_ALLOWED_ROLES['/owners']), 'forbidden');
  assert.equal(evaluateRouteAccess(tenantSession, ROUTE_ALLOWED_ROLES['/owners']), 'forbidden');
  assert.equal(evaluateRouteAccess(staffSession, ROUTE_ALLOWED_ROLES['/owners']), 'forbidden');

  // /expenses -> PM only
  assert.equal(evaluateRouteAccess(pmSession, ROUTE_ALLOWED_ROLES['/expenses']), 'authorized');
  assert.equal(evaluateRouteAccess(ownerSession, ROUTE_ALLOWED_ROLES['/expenses']), 'forbidden');
  assert.equal(evaluateRouteAccess(saSession, ROUTE_ALLOWED_ROLES['/expenses']), 'forbidden');

  // /maintenance -> PM, OWNER, STAFF, TENANT (not SUPER_ADMIN)
  assert.equal(evaluateRouteAccess(pmSession, ROUTE_ALLOWED_ROLES['/maintenance']), 'authorized');
  assert.equal(evaluateRouteAccess(ownerSession, ROUTE_ALLOWED_ROLES['/maintenance']), 'authorized');
  assert.equal(evaluateRouteAccess(staffSession, ROUTE_ALLOWED_ROLES['/maintenance']), 'authorized');
  assert.equal(evaluateRouteAccess(tenantSession, ROUTE_ALLOWED_ROLES['/maintenance']), 'authorized');
  assert.equal(evaluateRouteAccess(saSession, ROUTE_ALLOWED_ROLES['/maintenance']), 'forbidden');

  // /notifications and /profile -> all 5 authenticated roles
  assert.equal(evaluateRouteAccess(saSession, ROUTE_ALLOWED_ROLES['/notifications']), 'authorized');
  assert.equal(evaluateRouteAccess(staffSession, ROUTE_ALLOWED_ROLES['/notifications']), 'authorized');
  assert.equal(evaluateRouteAccess(saSession, ROUTE_ALLOWED_ROLES['/profile']), 'authorized');
  assert.equal(evaluateRouteAccess(tenantSession, ROUTE_ALLOWED_ROLES['/profile']), 'authorized');

  // /(tabs)/properties, /rent, /tenants, /more -> PM, OWNER, STAFF, TENANT (not SUPER_ADMIN)
  for (const tabRoute of ['/properties', '/rent', '/tenants', '/more']) {
    assert.equal(evaluateRouteAccess(pmSession, ROUTE_ALLOWED_ROLES[tabRoute]), 'authorized');
    assert.equal(evaluateRouteAccess(ownerSession, ROUTE_ALLOWED_ROLES[tabRoute]), 'authorized');
    assert.equal(evaluateRouteAccess(staffSession, ROUTE_ALLOWED_ROLES[tabRoute]), 'authorized');
    assert.equal(evaluateRouteAccess(tenantSession, ROUTE_ALLOWED_ROLES[tabRoute]), 'authorized');
    assert.equal(evaluateRouteAccess(saSession, ROUTE_ALLOWED_ROLES[tabRoute]), 'forbidden');
  }
});

test('Dashboard metric helpers return honest zeroes on empty data and aggregate real records accurately', () => {
  const refDate = new Date('2026-12-03T12:00:00Z');
  const emptyCashflow = buildMonthlyCashflowSeries([], [], refDate);
  assert.equal(emptyCashflow.length, 6);
  assert.equal(emptyCashflow.every((m) => m.income === 0 && m.expense === 0), true);

  const emptyGrowth = buildRevenueGrowthSeries(emptyCashflow);
  assert.equal(emptyGrowth.every((m) => m.amount === 0 && m.pct === 0), true);

  const populated = buildMonthlyCashflowSeries(
    [
      { amount: 2500, paidDate: '2026-11-05', status: 'PAID' },
      { amount: 1500, paidDate: '2026-12-01', status: 'PAID' },
      { amount: 900, paidDate: '2026-12-02', status: 'VOID' },
    ],
    [{ amount: 450, expenseDate: '2026-12-02' }],
    refDate,
  );
  assert.equal(populated.find((m) => m.key === '2026-11')?.income, 2500);
  assert.equal(populated.find((m) => m.key === '2026-12')?.income, 1500);
  assert.equal(populated.find((m) => m.key === '2026-12')?.expense, 450);

  assert.equal(
    countOpenMaintenanceRequests([
      { status: 'OPEN' },
      { status: 'IN_PROGRESS' },
      { status: 'COMPLETED' },
      { status: 'RESOLVED' },
    ]),
    2,
  );

  const expiring = getExpiringLeasesWithinDays(
    [
      { id: 'l1', status: 'ACTIVE', endDate: '2026-12-20' },
      { id: 'l2', status: 'ACTIVE', endDate: '2027-06-01' },
      { id: 'l3', status: 'TERMINATED', endDate: '2026-12-10' },
    ],
    60,
    refDate,
  );
  assert.equal(expiring.length, 1);
  assert.equal(expiring[0].id, 'l1');
});
