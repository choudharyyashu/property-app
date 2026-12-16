import { PaymentStatus, Prisma } from '@prisma/client';
import { fromCents, toCents } from './financial-calculator';

export interface TenantInvoiceScope {
  companyId?: string;
  managerId?: string;
}

export async function getTenantLedgerState(tx: Prisma.TransactionClient, tenantId: string) {
  const [invoices, payments] = await Promise.all([
    tx.rentInvoice.findMany({
      where: { lease: { tenantId } },
      orderBy: [{ dueDate: 'asc' }, { createdAt: 'asc' }, { id: 'asc' }],
      include: {
        allocations: { include: { payment: { select: { status: true } } } },
        payments: { where: { status: PaymentStatus.PAID }, select: { id: true, amount: true } },
      },
    }),
    tx.rentPayment.findMany({
      where: { tenantId, status: PaymentStatus.PAID },
      orderBy: [{ paidDate: 'asc' }, { id: 'asc' }],
      include: { allocations: true },
    }),
  ]);

  return { invoices, payments };
}

export async function applyAvailableCredits(
  tx: Prisma.TransactionClient,
  tenantId: string,
  scope?: TenantInvoiceScope,
) {
  const { invoices, payments } = await getTenantLedgerState(tx, tenantId);
  const remainingByInvoice = new Map<string, number>();
  const creditByPayment = new Map<string, number>();
  const eligibleInvoiceIds =
    scope && (scope.companyId || scope.managerId)
      ? new Set(
          (
            await tx.rentInvoice.findMany({
              where: {
                lease: {
                  tenantId,
                  unit: {
                    property: {
                      ...(scope.companyId ? { companyId: scope.companyId } : {}),
                      ...(scope.managerId ? { managerId: scope.managerId } : {}),
                    },
                  },
                },
              },
              select: { id: true },
            })
          ).map((invoice) => invoice.id),
        )
      : undefined;

  for (const invoice of invoices) {
    const allocatedCents = invoice.allocations
      .filter((allocation) => allocation.payment.status === PaymentStatus.PAID)
      .reduce((sum, allocation) => sum + toCents(Number(allocation.amount)), 0);
    const allocationsByPayment = new Set(
      invoice.allocations.map((allocation) => allocation.paymentId),
    );
    const legacyPaidCents = invoice.payments
      .filter((payment) => !allocationsByPayment.has(payment.id))
      .reduce((sum, payment) => sum + toCents(Number(payment.amount)), 0);
    remainingByInvoice.set(
      invoice.id,
      Math.max(0, toCents(Number(invoice.amount)) - allocatedCents - legacyPaidCents),
    );
  }

  for (const payment of payments) {
    const allocationRows = payment.allocations.filter((allocation) =>
      invoices.some((invoice) => invoice.id === allocation.invoiceId),
    );
    let availableCents = Math.max(
      0,
      toCents(Number(payment.amount)) -
        allocationRows.reduce((sum, allocation) => sum + toCents(Number(allocation.amount)), 0),
    );

    if (payment.invoiceId && allocationRows.length === 0) {
      availableCents = 0;
    }

    for (const invoice of invoices) {
      if (eligibleInvoiceIds && !eligibleInvoiceIds.has(invoice.id)) continue;
      const remainingCents = remainingByInvoice.get(invoice.id) || 0;
      if (availableCents <= 0 || remainingCents <= 0) continue;

      const allocatedCents = Math.min(availableCents, remainingCents);
      await tx.rentPaymentAllocation.create({
        data: {
          paymentId: payment.id,
          invoiceId: invoice.id,
          amount: fromCents(allocatedCents),
        },
      });
      availableCents -= allocatedCents;
      remainingByInvoice.set(invoice.id, remainingCents - allocatedCents);
    }

    creditByPayment.set(payment.id, availableCents);
  }

  let outstandingCents = 0;
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  for (const invoice of invoices) {
    const remainingCents = remainingByInvoice.get(invoice.id) || 0;
    outstandingCents += remainingCents;
    const nextStatus =
      remainingCents === 0
        ? PaymentStatus.PAID
        : invoice.status === PaymentStatus.PAID
          ? invoice.dueDate < today
            ? PaymentStatus.OVERDUE
            : PaymentStatus.PENDING
          : invoice.status;
    if (nextStatus !== invoice.status) {
      await tx.rentInvoice.update({
        where: { id: invoice.id },
        data: { status: nextStatus },
      });
    }
  }

  await tx.tenant.update({
    where: { id: tenantId },
    data: { balance: fromCents(outstandingCents) },
  });

  return { outstandingCents, creditByPayment };
}
