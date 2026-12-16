import { PaymentStatus, UserRole } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';
import { TenantsService } from './tenants.service';

describe('TenantsService opening balance ledger', () => {
  it('creates an opening invoice with the tenant lease in one transaction', async () => {
    const tx = {
      tenant: {
        create: jest.fn().mockResolvedValue({ id: 'tenant-new' }),
      },
      lease: {
        create: jest.fn().mockResolvedValue({ id: 'lease-new' }),
      },
      propertyUnit: {
        update: jest.fn().mockResolvedValue({ id: 'unit-1' }),
      },
      rentInvoice: {
        create: jest.fn().mockResolvedValue({ id: 'opening-invoice' }),
      },
    };
    const tenantRecord = {
      id: 'tenant-new',
      name: 'Taylor Tenant',
      leases: [],
      payments: [],
    };
    const prisma = {
      user: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'user-1',
          role: UserRole.TENANT,
          companyId: 'company-1',
          isVerified: true,
        }),
      },
      tenant: {
        findFirst: jest.fn().mockResolvedValueOnce(null).mockResolvedValue(tenantRecord),
      },
      propertyUnit: {
        findFirst: jest.fn().mockResolvedValue({ id: 'unit-1' }),
      },
      $transaction: jest.fn(async (callback) => callback(tx)),
    };
    const service = new TenantsService(prisma as unknown as PrismaService);

    await service.create(
      {
        firstName: 'Taylor',
        lastName: 'Tenant',
        email: 'taylor@example.com',
        phone: '555-0100',
        unitId: 'unit-1',
        leaseStart: '2026-01-01',
        leaseEnd: '2027-01-01',
        monthlyRent: 1000,
        openingBalance: 75.25,
      },
      'company-1',
    );

    expect(prisma.$transaction).toHaveBeenCalledTimes(1);
    expect(tx.tenant.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ balance: 75.25 }),
      }),
    );
    expect(tx.rentInvoice.create).toHaveBeenCalledWith({
      data: {
        leaseId: 'lease-new',
        invoiceNo: 'OPEN-tenant-new',
        amount: 75.25,
        dueDate: new Date('2026-01-01'),
        status: PaymentStatus.PENDING,
      },
    });
  });

  it('updates the existing opening invoice instead of creating duplicates', async () => {
    const openingInvoice = {
      id: 'opening-invoice',
      invoiceNo: 'OPEN-tenant-1',
      amount: 75,
      leaseId: 'lease-1',
      dueDate: new Date('2026-01-01T00:00:00.000Z'),
      status: PaymentStatus.PENDING,
      allocations: [],
      payments: [],
    };
    const tenantRecord = { id: 'tenant-1', leases: [], payments: [] };
    const tx = {
      $queryRaw: jest.fn().mockResolvedValue([]),
      tenant: { update: jest.fn().mockResolvedValue({ ...tenantRecord, balance: 80 }) },
      lease: {
        findFirst: jest
          .fn()
          .mockResolvedValue({ id: 'lease-1', startDate: openingInvoice.dueDate }),
      },
      rentInvoice: {
        findUnique: jest.fn().mockImplementation(async () => openingInvoice),
        findMany: jest.fn().mockResolvedValue([
          {
            ...openingInvoice,
            allocations: [],
            payments: [],
          },
        ]),
        update: jest
          .fn()
          .mockImplementation(async ({ data }) => Object.assign(openingInvoice, data)),
        create: jest.fn(),
      },
      rentPayment: { findMany: jest.fn().mockResolvedValue([]) },
      rentPaymentAllocation: { create: jest.fn() },
    };
    const prisma = {
      tenant: {
        findFirst: jest.fn().mockResolvedValue(tenantRecord),
        update: jest.fn(),
      },
      $transaction: jest.fn(async (callback) => callback(tx)),
    };
    const service = new TenantsService(prisma as unknown as PrismaService);

    await service.update('tenant-1', { openingBalance: 80 }, 'company-1');
    await service.update('tenant-1', { openingBalance: 80 }, 'company-1');

    expect(tx.rentInvoice.create).not.toHaveBeenCalled();
    expect(tx.rentInvoice.update).toHaveBeenCalledTimes(2);
    expect(openingInvoice.amount).toBe(80);
  });
});
