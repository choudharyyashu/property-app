import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PaymentMethod, PaymentStatus } from '@prisma/client';
import { BillingService } from './billing/billing.service';

describe('P15 Phase 2A Batch 2 — Owner Portal Cash Confirmation & Isolation', () => {
  it('findAllPayments scopes to ownerId and includes propertyName and unitNumber', async () => {
    const prisma = {
      rentPayment: {
        findMany: jest.fn().mockResolvedValue([
          {
            id: 'pay-1',
            invoiceId: 'inv-1',
            invoice: {
              invoiceNo: 'INV-001',
              lease: { unit: { unitNumber: '101', property: { name: 'Sunset Towers' } } },
            },
            tenantId: 'ten-1',
            tenant: { name: 'Tenant One', leases: [] },
            amount: 1500,
            paidDate: new Date('2026-12-18T10:00:00.000Z'),
            status: PaymentStatus.PENDING,
            method: PaymentMethod.CASH,
            referenceNo: 'CASH-REQ-123456',
          },
        ]),
      },
    };
    const service = new BillingService(prisma as any);

    const rows = await service.findAllPayments('comp-1', undefined, undefined, 'owner-1');
    expect(prisma.rentPayment.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          OR: expect.arrayContaining([
            {
              invoice: {
                lease: { unit: { property: { companyId: 'comp-1', ownerId: 'owner-1' } } },
              },
            },
          ]),
        }),
      }),
    );
    expect(rows[0]).toMatchObject({
      id: 'pay-1',
      tenantName: 'Tenant One',
      propertyName: 'Sunset Towers',
      unitNumber: '101',
      method: PaymentMethod.CASH,
      status: PaymentStatus.PENDING,
    });
  });

  it('confirmCashPayment blocks unauthorized owner, rejects non-CASH payments, and handles PAID idempotently', async () => {
    const prisma = {
      rentPayment: {
        findFirst: jest.fn(),
      },
    };
    const service = new BillingService(prisma as any);

    // 1. Payment outside Owner scope -> NotFoundException
    prisma.rentPayment.findFirst.mockResolvedValueOnce(null);
    await expect(
      service.confirmCashPayment('pay-other', 'comp-1', undefined, 'owner-1'),
    ).rejects.toThrow(NotFoundException);

    // 2. Non-CASH payment (e.g. Razorpay / Credit Card) -> BadRequestException
    prisma.rentPayment.findFirst.mockResolvedValueOnce({
      id: 'pay-card',
      method: PaymentMethod.CREDIT_CARD,
      status: PaymentStatus.PENDING,
      tenant: { id: 'ten-1', userId: 'u-1', name: 'Tenant One' },
    });
    await expect(
      service.confirmCashPayment('pay-card', 'comp-1', undefined, 'owner-1'),
    ).rejects.toThrow(BadRequestException);

    // 3. Already PAID cash payment -> returns cleanly without duplicate transaction
    const paidRow = {
      id: 'pay-paid',
      method: PaymentMethod.CASH,
      status: PaymentStatus.PAID,
      tenant: { id: 'ten-1', userId: 'u-1', name: 'Tenant One' },
    };
    prisma.rentPayment.findFirst.mockResolvedValueOnce(paidRow);
    await expect(
      service.confirmCashPayment('pay-paid', 'comp-1', undefined, 'owner-1'),
    ).resolves.toEqual(paidRow);
  });

  it('getOwnerFinancialSummary requires companyId and scopes queries to ownerId', async () => {
    const prisma = {
      rentPayment: { findMany: jest.fn().mockResolvedValue([]) },
      workOrder: { findMany: jest.fn().mockResolvedValue([]) },
      expense: { findMany: jest.fn().mockResolvedValue([]) },
      companySetting: { findUnique: jest.fn().mockResolvedValue(null) },
    };
    const service = new BillingService(prisma as any);

    await expect(service.getOwnerFinancialSummary(undefined, 'owner-1')).rejects.toThrow(
      ForbiddenException,
    );

    const summary = await service.getOwnerFinancialSummary('comp-1', 'owner-1');
    expect(summary).toMatchObject({
      grossCollected: 0,
      actualExpenses: 0,
      mgmtFee: 0,
      netPayout: 0,
    });
    expect(prisma.expense.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          companyId: 'comp-1',
          property: { companyId: 'comp-1', ownerId: 'owner-1' },
        }),
      }),
    );
  });
});
