import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { PropertiesService } from './properties.service';
import { PrismaService } from '../../database/prisma.service';

describe('PropertiesService (IDOR & Company Isolation)', () => {
  let service: PropertiesService;
  let transactionMock: {
    property: { findFirst: jest.Mock; update: jest.Mock };
    user: { findUnique: jest.Mock; create: jest.Mock };
    tenant: { findFirst: jest.Mock; create: jest.Mock };
    propertyUnit: { create: jest.Mock; update: jest.Mock };
    lease: { create: jest.Mock };
    rentInvoice: { create: jest.Mock };
  };
  let prismaMock: {
    $transaction: jest.Mock;
    property: {
      findFirst: jest.Mock;
      update: jest.Mock;
      delete: jest.Mock;
    };
    propertyUnit: {
      findFirst: jest.Mock;
      findMany: jest.Mock;
      create: jest.Mock;
      update: jest.Mock;
      delete: jest.Mock;
    };
  };

  beforeEach(() => {
    transactionMock = {
      property: {
        findFirst: jest.fn().mockResolvedValue({ id: 'prop-a', companyId: 'comp-a' }),
        update: jest.fn().mockResolvedValue({ id: 'prop-a' }),
      },
      user: {
        findUnique: jest.fn().mockResolvedValue(null),
        create: jest.fn().mockResolvedValue({ id: 'user-a' }),
      },
      tenant: {
        findFirst: jest.fn().mockResolvedValue(null),
        create: jest.fn().mockResolvedValue({
          id: 'tenant-a',
          userId: 'user-a',
          name: 'Taylor Tenant',
          email: 'taylor@example.com',
          balance: 0,
        }),
      },
      propertyUnit: {
        create: jest.fn().mockResolvedValue({ id: 'unit-a', status: 'VACANT' }),
        update: jest.fn().mockResolvedValue({ id: 'unit-a', status: 'OCCUPIED' }),
      },
      lease: {
        create: jest.fn().mockResolvedValue({ id: 'lease-a', status: 'ACTIVE' }),
      },
      rentInvoice: { create: jest.fn().mockResolvedValue({ id: 'opening-invoice-a' }) },
    };
    prismaMock = {
      $transaction: jest.fn((callback) => callback(transactionMock)),
      property: {
        findFirst: jest.fn().mockResolvedValue(null),
        update: jest.fn(),
        delete: jest.fn(),
      },
      propertyUnit: {
        findFirst: jest.fn().mockResolvedValue(null),
        findMany: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
    };
    service = new PropertiesService(prismaMock as unknown as PrismaService);
  });

  it('rejects Company A viewing, updating, or deleting Company B property', async () => {
    await expect(service.findOne('prop-b', 'comp-a')).rejects.toThrow(NotFoundException);
    expect(prismaMock.property.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 'prop-b', companyId: 'comp-a' } }),
    );

    await expect(service.update('prop-b', { name: 'Hacked' }, 'comp-a')).rejects.toThrow(
      NotFoundException,
    );
    await expect(service.delete('prop-b', 'comp-a')).rejects.toThrow(NotFoundException);
    expect(prismaMock.property.update).not.toHaveBeenCalled();
    expect(prismaMock.property.delete).not.toHaveBeenCalled();
  });

  it('rejects Company A listing or creating units under Company B property', async () => {
    await expect(service.getUnits('prop-b', 'comp-a')).rejects.toThrow(NotFoundException);
    await expect(
      service.createUnit('prop-b', { unitNumber: '999', rentAmount: 1000 } as never, 'comp-a'),
    ).rejects.toThrow(NotFoundException);
    expect(prismaMock.propertyUnit.create).not.toHaveBeenCalled();
  });

  it('rejects Company A updating or deleting Company B unit by unitId', async () => {
    await expect(service.updateUnit('unit-b', { rentAmount: 1 }, 'comp-a')).rejects.toThrow(
      NotFoundException,
    );
    expect(prismaMock.propertyUnit.findFirst).toHaveBeenCalledWith({
      where: { id: 'unit-b', property: { companyId: 'comp-a' } },
    });

    await expect(service.deleteUnit('unit-b', 'comp-a')).rejects.toThrow(NotFoundException);
    expect(prismaMock.propertyUnit.update).not.toHaveBeenCalled();
    expect(prismaMock.propertyUnit.delete).not.toHaveBeenCalled();
  });

  it('rejects property creation when verified company context is missing', async () => {
    await expect(
      service.create({ name: 'P', address: 'A', city: 'C', state: 'S', zip: 'Z' } as never),
    ).rejects.toThrow(ForbiddenException);
  });

  it('creates an occupied unit, tenant, and active lease in the scoped transaction', async () => {
    const result = await service.createOccupiedUnit(
      'prop-a',
      {
        unitNumber: '12A',
        floor: 2,
        rentDueDay: 5,
        rentAmount: 1800,
        firstName: 'Taylor',
        lastName: 'Tenant',
        email: 'Taylor@Example.com',
        phone: '555-0100',
        password: 'secure-password',
        leaseStart: '2026-01-01',
        leaseEnd: '2027-01-01',
        securityDeposit: 900,
        openingBalance: 75,
      },
      'comp-a',
      'manager-a',
      'owner-a',
    );

    expect(prismaMock.$transaction).toHaveBeenCalledTimes(1);
    expect(transactionMock.property.findFirst).toHaveBeenCalledWith({
      where: {
        id: 'prop-a',
        companyId: 'comp-a',
        managerId: 'manager-a',
        ownerId: 'owner-a',
      },
      select: { id: true, companyId: true },
    });
    expect(transactionMock.propertyUnit.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          unitNumber: '12A',
          floor: 2,
          rentDueDay: 5,
          status: 'VACANT',
        }),
      }),
    );
    expect(transactionMock.tenant.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          email: 'taylor@example.com',
          balance: 75,
        }),
      }),
    );
    expect(transactionMock.lease.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          unitId: 'unit-a',
          tenantId: 'tenant-a',
          status: 'ACTIVE',
        }),
      }),
    );
    expect(transactionMock.rentInvoice.create).toHaveBeenCalledWith({
      data: {
        leaseId: 'lease-a',
        invoiceNo: 'OPEN-tenant-a',
        amount: 75,
        dueDate: new Date('2026-01-01'),
        status: 'PENDING',
      },
    });
    expect(transactionMock.propertyUnit.update).toHaveBeenCalledWith({
      where: { id: 'unit-a' },
      data: { status: 'OCCUPIED' },
    });
    expect(transactionMock.property.update).toHaveBeenCalledWith({
      where: { id: 'prop-a' },
      data: { totalUnits: { increment: 1 } },
    });
    expect(result.unit.status).toBe('OCCUPIED');
  });

  it('does not mark the unit occupied or increment the unit count if lease creation fails', async () => {
    transactionMock.lease.create.mockRejectedValue(new Error('lease creation failed'));

    await expect(
      service.createOccupiedUnit(
        'prop-a',
        {
          unitNumber: '12A',
          rentAmount: 1800,
          firstName: 'Taylor',
          lastName: 'Tenant',
          email: 'taylor@example.com',
          phone: '555-0100',
          password: 'secure-password',
          leaseStart: '2026-01-01',
          leaseEnd: '2027-01-01',
        },
        'comp-a',
      ),
    ).rejects.toThrow('lease creation failed');

    expect(transactionMock.propertyUnit.update).not.toHaveBeenCalled();
    expect(transactionMock.property.update).not.toHaveBeenCalled();
  });

  it('requires verified company context before occupied-unit onboarding', async () => {
    await expect(
      service.createOccupiedUnit(
        'prop-a',
        {
          unitNumber: '12A',
          rentAmount: 1800,
          firstName: 'Taylor',
          lastName: 'Tenant',
          email: 'taylor@example.com',
          phone: '555-0100',
          password: 'secure-password',
          leaseStart: '2026-01-01',
          leaseEnd: '2027-01-01',
        },
      ),
    ).rejects.toThrow(ForbiddenException);
    expect(prismaMock.$transaction).not.toHaveBeenCalled();
  });
});
