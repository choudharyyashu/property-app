import { BadRequestException } from '@nestjs/common';
import { PropertyType } from '@prisma/client';
import { PropertiesService } from './properties/properties.service';
import { TenantsService } from './tenants/tenants.service';

describe('Phase 2A Batch 1 — PropertyType & Unassigned Tenant Visibility', () => {
  describe('Task 1: PropertiesService PropertyType mapping & persistence', () => {
    const createMockService = () => {
      const prismaMock: any = {
        property: {
          create: jest.fn().mockImplementation(({ data }) =>
            Promise.resolve({ id: 'prop-1', ...data, owner: null, managerUser: null, units: [] }),
          ),
          findFirst: jest.fn().mockResolvedValue({
            id: 'prop-1',
            companyId: 'comp-a',
            managerId: 'pm-1',
            ownerId: 'owner-1',
          }),
          update: jest.fn().mockImplementation(({ data }) =>
            Promise.resolve({ id: 'prop-1', ...data, owner: null, managerUser: null, units: [] }),
          ),
        },
        user: {
          findFirst: jest.fn().mockResolvedValue({ id: 'pm-1' }),
        },
      };
      return { service: new PropertiesService(prismaMock), prismaMock };
    };

    it('creates properties with every supported PropertyType', async () => {
      const cases: Array<[string, PropertyType]> = [
        ['MULTI_FAMILY', PropertyType.MULTI_FAMILY],
        ['COMMERCIAL', PropertyType.COMMERCIAL],
        ['SINGLE_FAMILY', PropertyType.SINGLE_FAMILY],
        ['LUXURY_CONDO', PropertyType.LUXURY_CONDO],
        ['TOWNHOUSE', PropertyType.TOWNHOUSE],
      ];

      for (const [inputType, expectedEnum] of cases) {
        const { service, prismaMock } = createMockService();
        const res = await service.create(
          { name: `Prop ${inputType}`, address: '123 Main St', type: inputType },
          'comp-a',
          'pm-1',
        );
        expect(prismaMock.property.create).toHaveBeenCalledWith(
          expect.objectContaining({
            data: expect.objectContaining({ type: expectedEnum }),
          }),
        );
        expect(res.type).toBe(expectedEnum);
      }
    });

    it('defaults missing/empty type to MULTI_FAMILY and updates existing property type cleanly', async () => {
      const { service, prismaMock } = createMockService();
      await service.create({ name: 'Default Prop', address: '1 Main St' }, 'comp-a', 'pm-1');
      expect(prismaMock.property.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ type: PropertyType.MULTI_FAMILY }),
        }),
      );

      const updated = await service.update(
        'prop-1',
        { type: 'COMMERCIAL' },
        'comp-a',
        'pm-1',
      );
      expect(prismaMock.property.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ type: PropertyType.COMMERCIAL }),
        }),
      );
      expect(updated.type).toBe('COMMERCIAL');
    });

    it('rejects unsupported property type strings', async () => {
      const { service } = createMockService();
      await expect(
        service.create(
          { name: 'Bad Prop', address: '1 Main St', type: 'SPACESHIP' },
          'comp-a',
          'pm-1',
        ),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('Task 2: TenantsService.findAll Unassigned Tenant Visibility', () => {
    it('allows PROPERTY_MANAGER to see company-scoped unassigned tenants alongside managed-property tenants', async () => {
      const findMany = jest.fn().mockResolvedValue([]);
      const service = new TenantsService({ tenant: { findMany } } as any);

      await service.findAll('comp-a', 'pm-1', undefined);

      expect(findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            OR: [
              {
                leases: {
                  some: {
                    unit: {
                      property: { companyId: 'comp-a', managerId: 'pm-1' },
                    },
                  },
                },
              },
              {
                AND: [{ companyId: 'comp-a' }, { leases: { none: {} } }],
              },
            ],
          },
        }),
      );
    });

    it('keeps OWNER strictly restricted to leases on their own properties', async () => {
      const findMany = jest.fn().mockResolvedValue([]);
      const service = new TenantsService({ tenant: { findMany } } as any);

      await service.findAll('comp-a', undefined, 'owner-1');

      expect(findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            leases: {
              some: {
                unit: {
                  property: { companyId: 'comp-a', ownerId: 'owner-1' },
                },
              },
            },
          },
        }),
      );
    });

    it('keeps SUPER_ADMIN unscoped access unchanged', async () => {
      const findMany = jest.fn().mockResolvedValue([]);
      const service = new TenantsService({ tenant: { findMany } } as any);

      await service.findAll(undefined, undefined, undefined);

      expect(findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: undefined,
        }),
      );
    });
  });
});
