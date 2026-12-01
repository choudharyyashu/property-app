import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';
import {
  CreateLeadDto,
  CreateLeaseApplicationDto,
  CreateTenantScreeningDto,
  ReviewApplicationDto,
  UpdateLeadDto,
  UpdateLeaseApplicationDto,
  UpdateTenantScreeningDto,
} from './dto/leasing-pipeline.dto';

@Injectable()
export class LeasingService {
  constructor(private readonly prisma: PrismaService) {}

  // ── Leads Pipeline ──

  async listLeads(companyId?: string, search?: string, stage?: string, status?: string) {
    const where: Prisma.LeadWhereInput = {};
    if (companyId) where.companyId = companyId;
    if (stage) where.stage = stage;
    if (status) where.status = status;
    if (search?.trim()) {
      const q = search.trim();
      where.OR = [
        { name: { contains: q } },
        { email: { contains: q } },
        { phone: { contains: q } },
      ];
    }
    return this.prisma.lead.findMany({
      where,
      include: { property: { select: { id: true, name: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getLead(id: string, companyId?: string) {
    const lead = await this.prisma.lead.findFirst({
      where: companyId ? { id, companyId } : { id },
      include: { property: { select: { id: true, name: true } } },
    });
    if (!lead) throw new NotFoundException('Lead not found');
    return lead;
  }

  async createLead(dto: CreateLeadDto, companyId?: string) {
    if (!companyId) throw new ForbiddenException('Verified company context is required');
    return this.prisma.lead.create({
      data: {
        companyId,
        propertyId: dto.propertyId || null,
        name: dto.name,
        email: dto.email,
        phone: dto.phone || null,
        source: dto.source || 'Website',
        stage: dto.stage || 'NEW',
        status: dto.status || 'ACTIVE',
        budget: dto.budget ?? null,
        desiredMoveIn: dto.desiredMoveIn ? new Date(dto.desiredMoveIn) : null,
        followUpDate: dto.followUpDate ? new Date(dto.followUpDate) : null,
        notes: dto.notes || null,
      },
    });
  }

  async updateLead(id: string, dto: UpdateLeadDto, companyId?: string) {
    await this.getLead(id, companyId);
    return this.prisma.lead.update({
      where: { id },
      data: {
        ...(dto.propertyId !== undefined ? { propertyId: dto.propertyId } : {}),
        ...(dto.name !== undefined ? { name: dto.name } : {}),
        ...(dto.email !== undefined ? { email: dto.email } : {}),
        ...(dto.phone !== undefined ? { phone: dto.phone } : {}),
        ...(dto.source !== undefined ? { source: dto.source } : {}),
        ...(dto.stage !== undefined ? { stage: dto.stage } : {}),
        ...(dto.status !== undefined ? { status: dto.status } : {}),
        ...(dto.budget !== undefined ? { budget: dto.budget } : {}),
        ...(dto.desiredMoveIn !== undefined
          ? { desiredMoveIn: new Date(dto.desiredMoveIn) }
          : {}),
        ...(dto.followUpDate !== undefined
          ? { followUpDate: new Date(dto.followUpDate) }
          : {}),
        ...(dto.notes !== undefined ? { notes: dto.notes } : {}),
      },
    });
  }

  async deleteLead(id: string, companyId?: string) {
    await this.getLead(id, companyId);
    await this.prisma.lead.delete({ where: { id } });
    return { deleted: true, id };
  }

  // ── Lease Applications ──

  async listApplications(companyId?: string, status?: string, search?: string) {
    const where: Prisma.LeaseApplicationWhereInput = {};
    if (companyId) where.companyId = companyId;
    if (status) where.status = status;
    if (search?.trim()) {
      const q = search.trim();
      where.OR = [
        { applicantName: { contains: q } },
        { applicantEmail: { contains: q } },
      ];
    }
    return this.prisma.leaseApplication.findMany({
      where,
      include: {
        property: { select: { id: true, name: true } },
        screenings: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getApplication(id: string, companyId?: string) {
    const app = await this.prisma.leaseApplication.findFirst({
      where: companyId ? { id, companyId } : { id },
      include: { property: { select: { id: true, name: true } }, screenings: true },
    });
    if (!app) throw new NotFoundException('Lease application not found');
    return app;
  }

  async createApplication(dto: CreateLeaseApplicationDto, companyId?: string) {
    if (!companyId) throw new ForbiddenException('Verified company context is required');
    return this.prisma.leaseApplication.create({
      data: {
        companyId,
        propertyId: dto.propertyId || null,
        unitId: dto.unitId || null,
        applicantName: dto.applicantName,
        applicantEmail: dto.applicantEmail,
        applicantPhone: dto.applicantPhone || null,
        monthlyIncome: dto.monthlyIncome ?? null,
        employerName: dto.employerName || null,
        desiredStartDate: dto.desiredStartDate ? new Date(dto.desiredStartDate) : null,
        proposedRent: dto.proposedRent ?? null,
        status: 'PENDING',
      },
    });
  }

  async updateApplication(id: string, dto: UpdateLeaseApplicationDto, companyId?: string) {
    await this.getApplication(id, companyId);
    return this.prisma.leaseApplication.update({
      where: { id },
      data: {
        ...(dto.status !== undefined ? { status: dto.status } : {}),
        ...(dto.reviewNotes !== undefined ? { reviewNotes: dto.reviewNotes } : {}),
        ...(dto.proposedRent !== undefined ? { proposedRent: dto.proposedRent } : {}),
      },
    });
  }

  async approveApplication(id: string, dto: ReviewApplicationDto, companyId?: string) {
    await this.getApplication(id, companyId);
    return this.prisma.leaseApplication.update({
      where: { id },
      data: {
        status: 'APPROVED',
        reviewNotes: dto.reviewNotes || 'Application approved',
        reviewedAt: new Date(),
      },
    });
  }

  async rejectApplication(id: string, dto: ReviewApplicationDto, companyId?: string) {
    await this.getApplication(id, companyId);
    return this.prisma.leaseApplication.update({
      where: { id },
      data: {
        status: 'REJECTED',
        reviewNotes: dto.reviewNotes || 'Application rejected',
        reviewedAt: new Date(),
      },
    });
  }

  async deleteApplication(id: string, companyId?: string) {
    await this.getApplication(id, companyId);
    await this.prisma.leaseApplication.delete({ where: { id } });
    return { deleted: true, id };
  }

  // ── Tenant Screening ──

  async listScreenings(companyId?: string, status?: string) {
    const where: Prisma.TenantScreeningWhereInput = {};
    if (companyId) where.companyId = companyId;
    if (status) where.status = status;
    return this.prisma.tenantScreening.findMany({
      where,
      include: {
        application: { select: { id: true, applicantName: true, status: true } },
        tenant: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getScreening(id: string, companyId?: string) {
    const screening = await this.prisma.tenantScreening.findFirst({
      where: companyId ? { id, companyId } : { id },
      include: {
        application: { select: { id: true, applicantName: true, status: true } },
        tenant: { select: { id: true, name: true } },
      },
    });
    if (!screening) throw new NotFoundException('Tenant screening not found');
    return screening;
  }

  async createScreening(dto: CreateTenantScreeningDto, companyId?: string) {
    if (!companyId) throw new ForbiddenException('Verified company context is required');
    return this.prisma.tenantScreening.create({
      data: {
        companyId,
        applicationId: dto.applicationId || null,
        tenantId: dto.tenantId || null,
        applicantName: dto.applicantName,
        creditScore: dto.creditScore ?? null,
        backgroundStatus: dto.backgroundStatus || 'PENDING',
        evictionHistory: dto.evictionHistory ?? false,
        incomeVerified: dto.incomeVerified ?? false,
        status: dto.status || 'PENDING',
        summary: dto.summary || null,
        completedAt: dto.status === 'COMPLETED' ? new Date() : null,
      },
    });
  }

  async updateScreening(id: string, dto: UpdateTenantScreeningDto, companyId?: string) {
    await this.getScreening(id, companyId);
    return this.prisma.tenantScreening.update({
      where: { id },
      data: {
        ...(dto.creditScore !== undefined ? { creditScore: dto.creditScore } : {}),
        ...(dto.backgroundStatus !== undefined
          ? { backgroundStatus: dto.backgroundStatus }
          : {}),
        ...(dto.evictionHistory !== undefined ? { evictionHistory: dto.evictionHistory } : {}),
        ...(dto.incomeVerified !== undefined ? { incomeVerified: dto.incomeVerified } : {}),
        ...(dto.status !== undefined ? { status: dto.status } : {}),
        ...(dto.summary !== undefined ? { summary: dto.summary } : {}),
        ...(dto.status === 'COMPLETED' ? { completedAt: new Date() } : {}),
      },
    });
  }

  async deleteScreening(id: string, companyId?: string) {
    await this.getScreening(id, companyId);
    await this.prisma.tenantScreening.delete({ where: { id } });
    return { deleted: true, id };
  }
}
