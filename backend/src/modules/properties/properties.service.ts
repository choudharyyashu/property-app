import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreatePropertyDto } from './dto/create-property.dto';
import { CreateUnitDto } from './dto/create-unit.dto';
import { CreateOccupiedUnitDto } from './dto/create-occupied-unit.dto';
import {
  LeaseStatus,
  PropertyType,
  PropertyStatus,
  PaymentStatus,
  UnitStatus,
  UserRole,
} from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { fromCents, toCents } from '../billing/financial-calculator';

@Injectable()
export class PropertiesService {
  private readonly logger = new Logger(PropertiesService.name);

  constructor(private readonly prisma: PrismaService) {}

  async findAll(companyId?: string, managerId?: string, ownerId?: string) {
    const where: any = {};
    if (companyId) {
      where.companyId = companyId;
    }
    if (managerId) {
      where.managerId = managerId;
    }
    if (ownerId) {
      where.ownerId = ownerId;
    }

    const properties = await this.prisma.property.findMany({
      where,
      include: {
        units: {
          include: {
            leases: {
              where: { status: 'ACTIVE' },
              take: 1,
              include: {
                tenant: { select: { name: true } },
              },
            },
          },
        },
        company: {
          select: { id: true, name: true },
        },
        owner: {
          select: { id: true, fullName: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Format properties for direct consumption by frontend
    return properties.map((prop) => {
      const unitsCount = prop.units.length > 0 ? prop.units.length : prop.totalUnits;
      const occupiedCount =
        prop.units.length > 0
          ? prop.units.filter((u) => u.status === 'OCCUPIED').length
          : prop.occupiedUnits;
      const occupancyRate =
        unitsCount > 0 ? Math.round((occupiedCount / unitsCount) * 100) : 100;

      const monthlyRevNum = Number(prop.monthlyRevenue) || 0;
      const formattedRevenue = `$${monthlyRevNum.toLocaleString()}`;

      return {
        id: prop.id,
        name: prop.name,
        type: prop.type.replace('_', ' '),
        owner: prop.owner?.fullName || prop.company?.name || 'Owner',
        ownerId: prop.ownerId || null,
        address: prop.city ? `${prop.address}, ${prop.city}, ${prop.state || ''}` : prop.address,
        rawAddress: prop.address,
        city: prop.city,
        state: prop.state,
        zip: prop.zip,
        units: unitsCount,
        occupancy: occupancyRate,
        revenue: formattedRevenue,
        monthlyRevenue: monthlyRevNum,
        status: prop.status === 'OCCUPIED' || prop.status === 'PARTIALLY_OCCUPIED' ? 'Active' : 'Draft',
        managerId: prop.managerId || null,
        manager: prop.manager || 'Unassigned',
        createdDate: prop.createdAt.toISOString().split('T')[0],
        unitsList: prop.units.map((u: any) => ({
          id: u.id,
          unitNumber: u.unitNumber,
          property: prop.name,
          propertyId: prop.id,
          floor: String(u.floor || '1'),
          beds: String(u.bedrooms),
          baths: String(u.bathrooms),
          sqft: String(u.sqft),
          rent: `$${Number(u.rentAmount).toLocaleString()}`,
          rentAmount: Number(u.rentAmount),
          tenant:
            u.leases?.[0]?.tenant?.name ||
            (u.status === 'OCCUPIED' ? 'Occupied' : 'Available'),
          status: u.status === 'OCCUPIED' ? 'Occupied' : 'Vacant',
        })),
      };
    });
  }

  async findOne(id: string, companyId?: string, managerId?: string, ownerId?: string) {
    const where: any = { id };
    if (companyId) where.companyId = companyId;
    if (managerId) where.managerId = managerId;
    if (ownerId) where.ownerId = ownerId;

    const property = await this.prisma.property.findFirst({
      where,
      include: {
        units: {
          include: {
            leases: {
              where: { status: 'ACTIVE' },
              include: {
                tenant: {
                  select: {
                    id: true,
                    name: true,
                    email: true,
                    phone: true,
                    status: true,
                  },
                },
              },
            },
          },
        },
        company: true,
      },
    });

    if (!property) {
      throw new NotFoundException(`Property with ID ${id} not found`);
    }

    const sanitizedUnits = (property.units || []).map((unit: any) => ({
      ...unit,
      leases: (unit.leases || []).map((lease: any) => {
        if (!lease?.tenant) return lease;
        const t = lease.tenant;
        return {
          ...lease,
          tenant: {
            id: t.id,
            name: t.name,
            email: t.email,
            phone: t.phone,
            status: t.status,
          },
        };
      }),
    }));

    return {
      ...property,
      units: sanitizedUnits,
    };
  }

  private mapPropertyType(type?: string): PropertyType {
    if (!type || !type.trim()) return PropertyType.MULTI_FAMILY;
    const clean = type.trim().toUpperCase().replace(/[\s-]+/g, '_');
    if (clean === 'MULTI_FAMILY' || clean === 'MULTI' || clean === 'APARTMENT') {
      return PropertyType.MULTI_FAMILY;
    }
    if (clean === 'COMMERCIAL' || clean.includes('COMMERCIAL')) return PropertyType.COMMERCIAL;
    if (clean === 'SINGLE_FAMILY' || clean.includes('SINGLE')) return PropertyType.SINGLE_FAMILY;
    if (clean === 'LUXURY_CONDO' || clean.includes('CONDO')) return PropertyType.LUXURY_CONDO;
    if (clean === 'TOWNHOUSE' || clean.includes('TOWN')) return PropertyType.TOWNHOUSE;
    throw new BadRequestException(
      `Unsupported property type "${type}". Supported types: MULTI_FAMILY, COMMERCIAL, SINGLE_FAMILY, LUXURY_CONDO, TOWNHOUSE.`,
    );
  }

  async create(
    dto: CreatePropertyDto,
    userCompanyId?: string,
    actingManagerId?: string,
    actingOwnerId?: string,
  ) {
    const targetCompanyId = userCompanyId || dto.companyId;
    if (!targetCompanyId) {
      throw new ForbiddenException('Verified company context is required to create a property');
    }
    if (actingOwnerId && dto.ownerId && dto.ownerId !== actingOwnerId) {
      throw new ForbiddenException('Property owners cannot create properties for another owner');
    }
    if (actingManagerId && dto.ownerId) {
      throw new ForbiddenException('Property managers cannot assign arbitrary property owners');
    }

    const typeEnum = this.mapPropertyType(dto.type);
    const resolvedManagerId = actingManagerId || dto.managerId || null;
    let resolvedOwnerId: string | null = actingOwnerId || dto.ownerId || null;

    // A property manager may not pick an owner, but a property they register belongs
    // to the owner portfolio they already manage. Inherit that owner only when it is
    // unambiguous (every property the PM manages has the same single owner).
    if (actingManagerId && !resolvedOwnerId && this.prisma.property.findMany) {
      const managed = await this.prisma.property.findMany({
        where: { managerId: actingManagerId, companyId: targetCompanyId, ownerId: { not: null } },
        select: { ownerId: true },
        distinct: ['ownerId'],
        take: 2,
      });
      if (managed.length === 1) {
        resolvedOwnerId = managed[0].ownerId;
      }
    }

    if (resolvedManagerId) {
      const mgr = await this.prisma.user.findFirst({
        where: {
          id: resolvedManagerId,
          companyId: targetCompanyId,
          role: UserRole.PROPERTY_MANAGER,
        },
        select: { id: true },
      });
      if (!mgr) throw new NotFoundException('Assigned manager not found in company');
      if (actingOwnerId && this.prisma.property.count) {
        const conflictCount = await this.prisma.property.count({
          where: { managerId: resolvedManagerId, ownerId: { not: actingOwnerId } },
        });
        if (conflictCount > 0) {
          throw new ForbiddenException('Property manager belongs to another owner portfolio');
        }
      }
    }
    if (resolvedOwnerId && !actingOwnerId) {
      const owner = await this.prisma.user.findFirst({
        where: { id: resolvedOwnerId, companyId: targetCompanyId },
        select: { id: true },
      });
      if (!owner) throw new NotFoundException('Assigned owner not found in company');
    }

    const created = await this.prisma.property.create({
      data: {
        name: dto.name,
        address: dto.address,
        city: dto.city || '',
        state: dto.state || '',
        zip: dto.zip || '',
        type: typeEnum,
        totalUnits: dto.totalUnits || 0,
        occupiedUnits: dto.occupiedUnits || 0,
        monthlyRevenue: dto.monthlyRevenue || 0.0,
        status: dto.status || PropertyStatus.OCCUPIED,
        manager: dto.manager || 'Assigned Manager',
        managerId: resolvedManagerId,
        ownerId: resolvedOwnerId,
        description: dto.description,
        companyId: targetCompanyId,
      },
      include: {
        units: true,
      },
    });

    return created;
  }

  async update(
    id: string,
    dto: Partial<CreatePropertyDto>,
    companyId?: string,
    managerId?: string,
    ownerId?: string,
  ) {
    const existing = await this.findOne(id, companyId, managerId, ownerId);
    const targetCompanyId = companyId || existing.companyId;

    if (dto.managerId && !managerId) {
      const mgr = await this.prisma.user.findFirst({
        where: { id: dto.managerId, companyId: targetCompanyId },
        select: { id: true },
      });
      if (!mgr) throw new NotFoundException('Assigned manager not found in company');
      if (ownerId && this.prisma.user.count) {
        const pmCount = await this.prisma.user.count({
          where: { id: dto.managerId, companyId: targetCompanyId, role: UserRole.PROPERTY_MANAGER },
        });
        if (pmCount === 0) {
          throw new ForbiddenException('Assigned user must have PROPERTY_MANAGER role');
        }
      }
      if (ownerId && this.prisma.property.count) {
        const conflictCount = await this.prisma.property.count({
          where: { managerId: dto.managerId, ownerId: { not: ownerId } },
        });
        if (conflictCount > 0) {
          throw new ForbiddenException('Property manager belongs to another owner portfolio');
        }
      }
    }
    if (dto.ownerId !== undefined) {
      const normalizedIncomingOwnerId = dto.ownerId || null;
      const currentOwnerId = existing.ownerId || null;
      if ((managerId || ownerId) && normalizedIncomingOwnerId !== currentOwnerId) {
        throw new ForbiddenException('Property managers cannot reassign property ownership');
      }
      if (dto.ownerId) {
        const owner = await this.prisma.user.findFirst({
          where: { id: dto.ownerId, companyId: targetCompanyId },
          select: { id: true },
        });
        if (!owner) throw new NotFoundException('Assigned owner not found in company');
      }
    }

    const data: any = {};
    if (dto.name !== undefined) data.name = dto.name;
    if (dto.address !== undefined) data.address = dto.address;
    if (dto.city !== undefined) data.city = dto.city;
    if (dto.state !== undefined) data.state = dto.state;
    if (dto.zip !== undefined) data.zip = dto.zip;
    if (dto.totalUnits !== undefined) data.totalUnits = dto.totalUnits;
    if (dto.occupiedUnits !== undefined) data.occupiedUnits = dto.occupiedUnits;
    if (dto.monthlyRevenue !== undefined) data.monthlyRevenue = dto.monthlyRevenue;
    if (dto.manager !== undefined) data.manager = dto.manager;
    if (dto.managerId !== undefined && !managerId) data.managerId = dto.managerId || null;
    if (dto.ownerId !== undefined && !managerId && !ownerId) data.ownerId = dto.ownerId || null;
    if (dto.description !== undefined) data.description = dto.description;
    if (dto.status !== undefined) data.status = dto.status;
    if (dto.type !== undefined) data.type = this.mapPropertyType(dto.type);

    return this.prisma.property.update({
      where: { id },
      data,
    });
  }

  async assignManager(
    id: string,
    managerId: string | null | undefined,
    companyId?: string,
    ownerId?: string,
  ) {
    const existing = await this.findOne(id, companyId, undefined, ownerId);
    const targetCompanyId = companyId || existing.companyId;
    const normalizedManagerId =
      typeof managerId === 'string' && managerId.trim().length > 0 ? managerId.trim() : null;

    if (normalizedManagerId) {
      const mgr = await this.prisma.user.findFirst({
        where: {
          id: normalizedManagerId,
          companyId: targetCompanyId,
          role: UserRole.PROPERTY_MANAGER,
        },
        select: { id: true, fullName: true },
      });
      if (!mgr) {
        throw new NotFoundException('Assigned property manager not found in company');
      }
      if (ownerId && this.prisma.property.count) {
        const conflictCount = await this.prisma.property.count({
          where: { managerId: mgr.id, ownerId: { not: ownerId } },
        });
        if (conflictCount > 0) {
          throw new ForbiddenException('Property manager belongs to another owner portfolio');
        }
      }

      return this.prisma.property.update({
        where: { id },
        data: {
          managerId: mgr.id,
          manager: mgr.fullName,
        },
      });
    }

    return this.prisma.property.update({
      where: { id },
      data: {
        managerId: null,
        manager: null,
      },
    });
  }

  async delete(id: string, companyId?: string, managerId?: string, ownerId?: string) {
    const existing = await this.findOne(id, companyId, managerId, ownerId);

    const [
      activeLeaseCount,
      invoiceCount,
      expenseCount,
      maintenanceCount,
      documentCount,
    ] = await Promise.all([
      this.prisma.lease.count({
        where: {
          status: 'ACTIVE',
          unit: { propertyId: existing.id },
        },
      }),
      this.prisma.rentInvoice.count({
        where: { lease: { unit: { propertyId: existing.id } } },
      }),
      this.prisma.expense.count({ where: { propertyId: existing.id } }),
      this.prisma.maintenanceRequest.count({ where: { propertyId: existing.id } }),
      this.prisma.storedDocument.count({ where: { propertyId: existing.id } }),
    ]);

    if (activeLeaseCount > 0 || invoiceCount > 0 || expenseCount > 0 ||
        maintenanceCount > 0 || documentCount > 0) {
      throw new BadRequestException(
        'Property cannot be deleted because it has active leases or historical financial/operational records',
      );
    }

    return this.prisma.$transaction(async (tx) => {
      await tx.property.delete({ where: { id: existing.id } });
      return { deleted: true, id: existing.id };
    });
  }

  async createUnit(
    propertyId: string,
    dto: CreateUnitDto,
    companyId?: string,
    managerId?: string,
    ownerId?: string,
  ) {
    const property = await this.findOne(propertyId, companyId, managerId, ownerId);

    if (dto.status === UnitStatus.OCCUPIED) {
      throw new BadRequestException(
        'Occupied units must be created with tenant and lease onboarding',
      );
    }

    return this.prisma.$transaction(async (tx) => {
      const unit = await tx.propertyUnit.create({
        data: {
          propertyId: property.id,
          unitNumber: dto.unitNumber,
          floor: dto.floor ?? 1,
          rentDueDay: dto.rentDueDay ?? 1,
          bedrooms: dto.bedrooms ?? 1,
          bathrooms: dto.bathrooms ?? 1.0,
          sqft: dto.sqft ?? 650,
          rentAmount: dto.rentAmount,
          status: UnitStatus.VACANT,
        },
      });

      await tx.property.update({
        where: { id: property.id },
        data: {
          totalUnits: { increment: 1 },
        },
      });

      return unit;
    });
  }

  async createOccupiedUnit(
    propertyId: string,
    dto: CreateOccupiedUnitDto,
    companyId?: string,
    managerId?: string,
    ownerId?: string,
  ) {
    const leaseStart = new Date(dto.leaseStart);
    const leaseEnd = new Date(dto.leaseEnd);
    if (
      Number.isNaN(leaseStart.getTime()) ||
      Number.isNaN(leaseEnd.getTime()) ||
      leaseEnd <= leaseStart
    ) {
      throw new BadRequestException('Lease end date must be after the lease start date');
    }

    const email = dto.email.trim().toLowerCase();
    const fullName = `${dto.firstName.trim()} ${dto.lastName.trim()}`.trim();
    const targetCompanyId = companyId;
    if (!targetCompanyId) {
      throw new ForbiddenException('Verified company context is required to onboard a tenant');
    }

    return this.prisma.$transaction(
      async (tx) => {
        const property = await tx.property.findFirst({
          where: {
            id: propertyId,
            companyId: targetCompanyId,
            ...(managerId ? { managerId } : {}),
            ...(ownerId ? { ownerId } : {}),
          },
          select: { id: true, companyId: true },
        });
        if (!property) throw new NotFoundException('Property not found');

        const existingUser = await tx.user.findUnique({ where: { email } });
        let userId: string;
        if (existingUser) {
          if (existingUser.role !== UserRole.TENANT) {
            throw new ConflictException(
              'This email address belongs to a non-tenant account',
            );
          }
          if (existingUser.companyId !== targetCompanyId) {
            throw new ForbiddenException('Cannot link a tenant account from another company');
          }
          if (!existingUser.isVerified) {
            throw new ForbiddenException('Cannot link an inactive tenant account');
          }
          const existingTenant = await tx.tenant.findFirst({
            where: { userId: existingUser.id },
            select: { id: true },
          });
          if (existingTenant) {
            throw new ConflictException('A tenant profile already exists for this account');
          }
          userId = existingUser.id;
        } else {
          const existingTenant = await tx.tenant.findFirst({
            where: { companyId: targetCompanyId, email },
            select: { id: true },
          });
          if (existingTenant) {
            throw new ConflictException('A tenant profile already exists for this email address');
          }
          const passwordHash = await bcrypt.hash(dto.password, await bcrypt.genSalt(10));
          const createdUser = await tx.user.create({
            data: {
              email,
              passwordHash,
              fullName,
              phone: dto.phone.trim(),
              role: UserRole.TENANT,
              companyId: targetCompanyId,
            },
            select: { id: true },
          });
          userId = createdUser.id;
        }

        const unit = await tx.propertyUnit.create({
          data: {
            propertyId: property.id,
            unitNumber: dto.unitNumber.trim(),
            floor: dto.floor ?? 1,
            rentDueDay: dto.rentDueDay ?? 1,
            bedrooms: dto.bedrooms ?? 1,
            bathrooms: dto.bathrooms ?? 1.0,
            sqft: dto.sqft ?? 650,
            rentAmount: dto.rentAmount,
            status: UnitStatus.VACANT,
          },
        });

        const tenant = await tx.tenant.create({
          data: {
            userId,
            companyId: targetCompanyId,
            name: fullName,
            email,
            phone: dto.phone.trim(),
            balance: fromCents(toCents(dto.openingBalance ?? 0)),
            status: 'Active',
          },
          select: { id: true, userId: true, name: true, email: true, balance: true },
        });

        const lease = await tx.lease.create({
          data: {
            unitId: unit.id,
            tenantId: tenant.id,
            startDate: leaseStart,
            endDate: leaseEnd,
            monthlyRent: dto.rentAmount,
            securityDeposit: dto.securityDeposit ?? 0,
            status: LeaseStatus.ACTIVE,
          },
        });

        const openingBalanceCents = toCents(dto.openingBalance ?? 0);
        if (openingBalanceCents < 0) {
          throw new BadRequestException('Opening balance cannot be negative');
        }
        if (openingBalanceCents > 0) {
          await tx.rentInvoice.create({
            data: {
              leaseId: lease.id,
              invoiceNo: `OPEN-${tenant.id}`,
              amount: fromCents(openingBalanceCents),
              dueDate: leaseStart,
              status: PaymentStatus.PENDING,
            },
          });
        }

        await tx.propertyUnit.update({
          where: { id: unit.id },
          data: { status: UnitStatus.OCCUPIED },
        });
        await tx.property.update({
          where: { id: property.id },
          data: { totalUnits: { increment: 1 } },
        });

        return { unit: { ...unit, status: UnitStatus.OCCUPIED }, tenant, lease };
      },
      { maxWait: 15000, timeout: 30000 },
    );
  }

  async getUnits(propertyId: string, companyId?: string, managerId?: string, ownerId?: string) {
    await this.findOne(propertyId, companyId, managerId, ownerId);
    return this.prisma.propertyUnit.findMany({
      where: { propertyId },
      include: {
        leases: {
          where: { status: 'ACTIVE' },
          include: { tenant: true },
        },
      },
    });
  }

  async updateUnit(
    unitId: string,
    dto: Partial<CreateUnitDto>,
    companyId?: string,
    managerId?: string,
    ownerId?: string,
  ) {
    const propFilter: any = {};
    if (companyId) propFilter.companyId = companyId;
    if (managerId) propFilter.managerId = managerId;
    if (ownerId) propFilter.ownerId = ownerId;
    const existing = await this.prisma.propertyUnit.findFirst({
      where: Object.keys(propFilter).length > 0 ? { id: unitId, property: propFilter } : { id: unitId },
    });
    if (!existing) {
      throw new NotFoundException(`Unit with ID ${unitId} not found`);
    }

    if (dto.status === UnitStatus.OCCUPIED || dto.status === UnitStatus.VACANT) {
      const activeLease = await this.prisma.lease.findFirst({
        where: { unitId, status: LeaseStatus.ACTIVE },
        select: { id: true },
      });
      if (dto.status === UnitStatus.OCCUPIED && !activeLease) {
        throw new BadRequestException(
          'Create an active tenant lease before marking the unit occupied',
        );
      }
      if (dto.status === UnitStatus.VACANT && activeLease) {
        throw new BadRequestException(
          'Terminate the active lease before marking the unit vacant',
        );
      }
    }

    return this.prisma.propertyUnit.update({
      where: { id: unitId },
      data: {
        unitNumber: dto.unitNumber,
        bedrooms: dto.bedrooms,
        bathrooms: dto.bathrooms,
        sqft: dto.sqft,
        rentAmount: dto.rentAmount,
        floor: dto.floor,
        rentDueDay: dto.rentDueDay,
        status: dto.status,
      },
    });
  }

  async deleteUnit(unitId: string, companyId?: string, managerId?: string, ownerId?: string) {
    const propFilter: any = {};
    if (companyId) propFilter.companyId = companyId;
    if (managerId) propFilter.managerId = managerId;
    if (ownerId) propFilter.ownerId = ownerId;
    const existing = await this.prisma.propertyUnit.findFirst({
      where: Object.keys(propFilter).length > 0 ? { id: unitId, property: propFilter } : { id: unitId },
    });
    if (!existing) {
      throw new NotFoundException(`Unit with ID ${unitId} not found`);
    }

    const [activeLeaseCount, invoiceCount] = await Promise.all([
      this.prisma.lease.count({
        where: { unitId, status: 'ACTIVE' },
      }),
      this.prisma.rentInvoice.count({
        where: { lease: { unitId } },
      }),
    ]);

    if (activeLeaseCount > 0 || invoiceCount > 0) {
      throw new BadRequestException(
        'Unit cannot be deleted because it has active leases or rent history',
      );
    }

    return this.prisma.$transaction(async (tx) => {
      const deleted = await tx.propertyUnit.delete({ where: { id: unitId } });
      await tx.property.update({
        where: { id: existing.propertyId },
        data: { totalUnits: { decrement: 1 } },
      });
      return deleted;
    });
  }
}
