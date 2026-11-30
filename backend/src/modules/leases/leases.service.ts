import { Injectable, NotFoundException } from '@nestjs/common';
import { LeaseStatus, UnitStatus } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class LeasesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(companyId?: string) {
    const leases = await this.prisma.lease.findMany({
      where: companyId ? { unit: { property: { companyId } } } : undefined,
      include: {
        tenant: true,
        unit: { include: { property: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return leases.map((lease) => ({
      id: lease.id,
      unitId: lease.unitId,
      unitNumber: lease.unit.unitNumber,
      propertyId: lease.unit.propertyId,
      propertyName: lease.unit.property.name,
      tenantId: lease.tenantId,
      tenantName: lease.tenant.name,
      startDate: lease.startDate.toISOString().split('T')[0],
      endDate: lease.endDate.toISOString().split('T')[0],
      monthlyRent: Number(lease.monthlyRent),
      securityDeposit: Number(lease.securityDeposit),
      status: lease.status,
    }));
  }

  async create(dto: {
    unitId: string;
    tenantId: string;
    startDate: string;
    endDate: string;
    monthlyRent: number;
    securityDeposit?: number;
  }) {
    return this.prisma.$transaction(async (tx) => {
      const unit = await tx.propertyUnit.findUnique({ where: { id: dto.unitId } });
      if (!unit) throw new NotFoundException('Property unit not found');

      const tenant = await tx.tenant.findUnique({ where: { id: dto.tenantId } });
      if (!tenant) throw new NotFoundException('Tenant not found');

      const lease = await tx.lease.create({
        data: {
          unitId: dto.unitId,
          tenantId: dto.tenantId,
          startDate: new Date(dto.startDate),
          endDate: new Date(dto.endDate),
          monthlyRent: dto.monthlyRent,
          securityDeposit: dto.securityDeposit ?? 0,
          status: LeaseStatus.ACTIVE,
        },
      });

      await tx.propertyUnit.update({
        where: { id: dto.unitId },
        data: { status: UnitStatus.OCCUPIED },
      });

      return lease;
    });
  }

  async updateStatus(id: string, status: LeaseStatus) {
    const existing = await this.prisma.lease.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Lease not found');

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.lease.update({
        where: { id },
        data: { status },
      });

      if (status === LeaseStatus.TERMINATED) {
        await tx.propertyUnit.update({
          where: { id: existing.unitId },
          data: { status: UnitStatus.VACANT },
        });
      }

      return updated;
    });
  }

  async remove(id: string) {
    const existing = await this.prisma.lease.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Lease not found');

    return this.prisma.$transaction(async (tx) => {
      await tx.lease.delete({ where: { id } });
      await tx.propertyUnit.update({
        where: { id: existing.unitId },
        data: { status: UnitStatus.VACANT },
      });
      return { deleted: true, id };
    });
  }
}
