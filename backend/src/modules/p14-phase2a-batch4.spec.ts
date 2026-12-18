import { BadRequestException } from '@nestjs/common';
import { MaintenanceCategory, PriorityLevel } from '@prisma/client';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateMaintenanceDto } from './maintenance/dto/maintenance.dto';
import { MaintenanceService } from './maintenance/maintenance.service';
import { BillingService } from './billing/billing.service';
import { ExpensesService } from './expenses/expenses.service';
import { parseDateRangeFilter } from '../common/utils/date-range.util';

describe('P14 Phase 2A Batch 4 — Maintenance Category & Reports Date Range Filters', () => {
  it('CreateMaintenanceDto accepts all 6 MaintenanceCategory values, allows optional default, and rejects invalid category', async () => {
    for (const cat of Object.values(MaintenanceCategory)) {
      const dto = plainToInstance(CreateMaintenanceDto, {
        propertyId: 'prop-1',
        title: `Issue ${cat}`,
        category: cat,
      });
      const errs = await validate(dto);
      expect(errs).toHaveLength(0);
    }

    const omittedDto = plainToInstance(CreateMaintenanceDto, {
      propertyId: 'prop-1',
      title: 'General Issue',
    });
    expect(await validate(omittedDto)).toHaveLength(0);

    const invalidDto = plainToInstance(CreateMaintenanceDto, {
      propertyId: 'prop-1',
      title: 'Invalid Issue',
      category: 'INVALID_CATEGORY',
    });
    const invalidErrs = await validate(invalidDto);
    expect(invalidErrs.some((e) => e.property === 'category')).toBe(true);
  });

  it('MaintenanceService.create persists selected category and defaults to GENERAL when omitted', async () => {
    const prisma = {
      property: { findFirst: jest.fn().mockResolvedValue({ id: 'prop-1', name: 'Sunset' }) },
      maintenanceRequest: {
        create: jest.fn().mockImplementation(async ({ data }) => ({ id: 'req-1', ...data })),
      },
    };
    const service = new MaintenanceService(prisma as any);

    const created = await service.create(
      { propertyId: 'prop-1', title: 'Pipe Leak', category: MaintenanceCategory.PLUMBING, priority: PriorityLevel.HIGH },
      'comp-1',
      { id: 'pm-1', role: 'PROPERTY_MANAGER' },
    );
    expect(created.category).toBe(MaintenanceCategory.PLUMBING);

    const defaulted = await service.create(
      { propertyId: 'prop-1', title: 'Door Squeak' },
      'comp-1',
      { id: 'pm-1', role: 'PROPERTY_MANAGER' },
    );
    expect(defaulted.category).toBe(MaintenanceCategory.GENERAL);
  });

  it('parseDateRangeFilter handles startDate, full-day endDate, combined range, empty, and invalid ranges', () => {
    expect(parseDateRangeFilter('', '')).toBeUndefined();
    expect(parseDateRangeFilter(undefined, undefined)).toBeUndefined();

    const startOnly = parseDateRangeFilter('2026-12-01', undefined);
    expect(startOnly?.gte?.toISOString()).toBe('2026-12-01T00:00:00.000Z');
    expect(startOnly?.lte).toBeUndefined();

    const endOnly = parseDateRangeFilter(undefined, '2026-12-18');
    expect(endOnly?.gte).toBeUndefined();
    expect(endOnly?.lte?.toISOString()).toBe('2026-12-18T23:59:59.999Z');

    const combined = parseDateRangeFilter('2026-12-01', '2026-12-18');
    expect(combined?.gte?.toISOString()).toBe('2026-12-01T00:00:00.000Z');
    expect(combined?.lte?.toISOString()).toBe('2026-12-18T23:59:59.999Z');

    expect(() => parseDateRangeFilter('not-a-date', undefined)).toThrow(BadRequestException);
    expect(() => parseDateRangeFilter(undefined, 'not-a-date')).toThrow(BadRequestException);
    expect(() => parseDateRangeFilter('2026-12-20', '2026-12-10')).toThrow(BadRequestException);
  });

  it('BillingService.findAllPayments applies date range while preserving Owner/PM/SuperAdmin scopes', async () => {
    const prisma = {
      rentPayment: { findMany: jest.fn().mockResolvedValue([]) },
    };
    const service = new BillingService(prisma as any);

    await service.findAllPayments('comp-1', undefined, undefined, 'owner-1', '2026-12-01', '2026-12-18');
    expect(prisma.rentPayment.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          paidDate: {
            gte: new Date('2026-12-01T00:00:00.000Z'),
            lte: new Date('2026-12-18T23:59:59.999Z'),
          },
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

    // SuperAdmin without date filter preserves unfiltered behavior
    await service.findAllPayments(undefined, undefined, undefined, undefined, '', '');
    expect(prisma.rentPayment.findMany).toHaveBeenLastCalledWith(
      expect.objectContaining({ where: undefined }),
    );
  });

  it('MaintenanceService.findAll & ExpensesService.findAll apply date range and preserve isolation scopes', async () => {
    const maintPrisma = {
      maintenanceRequest: { findMany: jest.fn().mockResolvedValue([]) },
    };
    const maintService = new MaintenanceService(maintPrisma as any);
    await maintService.findAll('comp-1', undefined, 'pm-1', undefined, undefined, '2026-12-01', '2026-12-18');
    expect(maintPrisma.maintenanceRequest.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          property: { companyId: 'comp-1', managerId: 'pm-1' },
          reportedDate: {
            gte: new Date('2026-12-01T00:00:00.000Z'),
            lte: new Date('2026-12-18T23:59:59.999Z'),
          },
        }),
      }),
    );

    const expPrisma = {
      expense: {
        findMany: jest.fn().mockResolvedValue([]),
        count: jest.fn().mockResolvedValue(0),
      },
    };
    const expService = new ExpensesService(expPrisma as any);
    await expService.findAll(
      'comp-1',
      { startDate: '2026-12-01', endDate: '2026-12-18' },
      undefined,
      'owner-1',
    );
    expect(expPrisma.expense.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          property: { companyId: 'comp-1', ownerId: 'owner-1' },
          expenseDate: {
            gte: new Date('2026-12-01T00:00:00.000Z'),
            lte: new Date('2026-12-18T23:59:59.999Z'),
          },
        }),
      }),
    );
  });
});
