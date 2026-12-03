export interface MonthlyCashflowPoint {
  key: string;
  month: string;
  income: number;
  expense: number;
}

export interface RevenueGrowthPoint {
  key: string;
  month: string;
  amount: number;
  pct: number;
}

const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export function getTrailingSixMonthSlots(referenceDate: Date = new Date()) {
  const slots: { key: string; month: string }[] = [];
  for (let offset = 5; offset >= 0; offset--) {
    const d = new Date(referenceDate.getFullYear(), referenceDate.getMonth() - offset, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const month = SHORT_MONTHS[d.getMonth()];
    slots.push({ key, month });
  }
  return slots;
}

export function buildMonthlyCashflowSeries(
  payments: { amount?: unknown; paidDate?: unknown; status?: unknown }[] = [],
  expenses: { amount?: unknown; expenseDate?: unknown }[] = [],
  referenceDate: Date = new Date(),
): MonthlyCashflowPoint[] {
  const slots = getTrailingSixMonthSlots(referenceDate);
  const byKey = new Map<string, MonthlyCashflowPoint>(
    slots.map((s) => [s.key, { key: s.key, month: s.month, income: 0, expense: 0 }]),
  );

  for (const pay of payments) {
    const status = String(pay.status || 'PAID').toUpperCase();
    if (status === 'FAILED' || status === 'VOID') continue;
    const rawDate = String(pay.paidDate || '').trim();
    const key = rawDate.slice(0, 7);
    const slot = byKey.get(key);
    const amt = Number(pay.amount || 0);
    if (slot && Number.isFinite(amt) && amt > 0) {
      slot.income += amt;
    }
  }

  for (const exp of expenses) {
    const rawDate = String(exp.expenseDate || '').trim();
    const key = rawDate.slice(0, 7);
    const slot = byKey.get(key);
    const amt = Number(exp.amount || 0);
    if (slot && Number.isFinite(amt) && amt > 0) {
      slot.expense += amt;
    }
  }

  return slots.map((s) => byKey.get(s.key)!);
}

export function buildRevenueGrowthSeries(series: MonthlyCashflowPoint[]): RevenueGrowthPoint[] {
  const maxIncome = series.reduce((m, pt) => Math.max(m, pt.income), 0);
  return series.map((pt) => ({
    key: pt.key,
    month: pt.month,
    amount: pt.income,
    pct: maxIncome > 0 ? Math.max(0.06, Math.min(1, pt.income / maxIncome)) : 0,
  }));
}

export function countOpenMaintenanceRequests(
  requests: { status?: unknown }[] = [],
): number {
  return requests.filter((r) => {
    const st = String(r.status || '').toUpperCase();
    return st !== 'RESOLVED' && st !== 'COMPLETED' && st !== 'CLOSED' && st !== 'CANCELLED';
  }).length;
}

export function getExpiringLeasesWithinDays<
  T extends { endDate?: unknown; status?: unknown },
>(leases: T[] = [], days = 60, referenceDate: Date = new Date()): (T & { daysLeft: number })[] {
  const startMs = referenceDate.getTime();
  const maxMs = startMs + days * 24 * 60 * 60 * 1000;
  const result: (T & { daysLeft: number })[] = [];

  for (const lease of leases) {
    const status = String(lease.status || '').toUpperCase();
    if (status !== 'ACTIVE') continue;
    const endRaw = String(lease.endDate || '').trim();
    if (!endRaw) continue;
    const endMs = Date.parse(endRaw);
    if (Number.isNaN(endMs)) continue;
    if (endMs >= startMs && endMs <= maxMs) {
      const daysLeft = Math.max(0, Math.ceil((endMs - startMs) / (24 * 60 * 60 * 1000)));
      result.push({ ...lease, daysLeft });
    }
  }

  return result;
}
