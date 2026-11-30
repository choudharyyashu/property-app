import { Injectable, NotFoundException } from '@nestjs/common';
import { MaintenanceCategory, MaintenanceStatus, PriorityLevel } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class MaintenanceService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(companyId?: string) {
    const requests = await this.prisma.maintenanceRequest.findMany({
      where: companyId ? { property: { companyId } } : undefined,
      include: {
        property: true,
        tenant: true,
        workOrders: { include: { assignedUser: true } },
      },
      orderBy: { reportedDate: 'desc' },
    });

    return requests.map((req) => ({
      id: req.id,
      propertyId: req.propertyId,
      propertyName: req.property.name,
      tenantId: req.tenantId,
      tenantName: req.tenant?.name || null,
      title: req.title,
      category: req.category,
      priority: req.priority,
      status: req.status,
      reportedDate: req.reportedDate.toISOString().split('T')[0],
      estimatedCost: req.estimatedCost ? Number(req.estimatedCost) : 0,
      description: req.description,
      workOrders: req.workOrders.map((wo) => ({
        id: wo.id,
        assignedUserId: wo.assignedUserId,
        assignedTo: wo.assignedUser?.fullName || null,
        status: wo.status,
        instructions: wo.instructions,
        actualCost: wo.actualCost ? Number(wo.actualCost) : 0,
      })),
    }));
  }

  async create(dto: {
    propertyId: string;
    tenantId?: string;
    title: string;
    category?: MaintenanceCategory;
    priority?: PriorityLevel;
    estimatedCost?: number;
    description: string;
  }) {
    const property = await this.prisma.property.findUnique({ where: { id: dto.propertyId } });
    if (!property) throw new NotFoundException('Property not found');

    return this.prisma.maintenanceRequest.create({
      data: {
        propertyId: dto.propertyId,
        tenantId: dto.tenantId || null,
        title: dto.title,
        category: dto.category || MaintenanceCategory.GENERAL,
        priority: dto.priority || PriorityLevel.MEDIUM,
        status: MaintenanceStatus.OPEN,
        estimatedCost: dto.estimatedCost ?? null,
        description: dto.description,
      },
    });
  }

  async updateStatus(id: string, status: MaintenanceStatus) {
    const existing = await this.prisma.maintenanceRequest.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Maintenance request not found');

    return this.prisma.maintenanceRequest.update({
      where: { id },
      data: { status },
    });
  }

  async dispatchWorkOrder(
    requestId: string,
    dto: { assignedUserId?: string; instructions?: string; scheduledDate?: string },
  ) {
    const request = await this.prisma.maintenanceRequest.findUnique({ where: { id: requestId } });
    if (!request) throw new NotFoundException('Maintenance request not found');

    return this.prisma.$transaction(async (tx) => {
      const workOrder = await tx.workOrder.create({
        data: {
          requestId,
          assignedUserId: dto.assignedUserId || null,
          instructions: dto.instructions || null,
          scheduledDate: dto.scheduledDate ? new Date(dto.scheduledDate) : null,
          status: MaintenanceStatus.SCHEDULED,
        },
      });

      await tx.maintenanceRequest.update({
        where: { id: requestId },
        data: { status: MaintenanceStatus.SCHEDULED },
      });

      return workOrder;
    });
  }
}
