import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  Optional,
} from '@nestjs/common';
import { PaymentMethod, PaymentStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import {
  calculateConvenienceFee,
  calculateLateFee,
  calculateOwnerStatement,
  fromCents,
  toCents,
} from './financial-calculator';
import { applyAvailableCredits, getTenantLedgerState } from './financial-ledger';
import { parseDateRangeFilter } from '../../common/utils/date-range.util';
import {
  decryptGatewaySecret,
  encryptGatewaySecret,
  verifyRazorpayCheckoutSignature,
  verifyRazorpayWebhookSignature,
} from './gateway-crypto';
import {
  CashPaymentRequestDto,
  CreateRazorpayOrderDto,
  UpsertGatewayConfigDto,
  VerifyRazorpayPaymentDto,
} from './dto/billing.dto';
import { randomUUID } from 'crypto';

@Injectable()
export class BillingService {
  constructor(
    private readonly prisma: PrismaService,
    @Optional() private readonly notificationsService?: NotificationsService,
  ) {}

  async getSuperAdminSummary(actorRole?: string) {
    if (actorRole && actorRole.toUpperCase().replace(/\s+/g, '_') !== 'SUPER_ADMIN') {
      throw new ForbiddenException('Only SUPER_ADMIN can access platform-wide billing summaries');
    }
    const [
      activeCompanies,
      totalCompanies,
      activeUsers,
      totalProperties,
      totalUnits,
      occupiedUnits,
      totalTenants,
      openMaintenance,
      pendingInvoicesCount,
      leaseAgg,
      paymentAgg,
      companies,
      roleGroups,
      recentProperties,
      ownerUsers,
    ] = await Promise.all([
      this.prisma.company.count({ where: { status: 'ACTIVE' } }),
      this.prisma.company.count(),
      this.prisma.user.count({ where: { isVerified: true } }),
      this.prisma.property.count(),
      this.prisma.propertyUnit.count(),
      this.prisma.propertyUnit.count({ where: { status: 'OCCUPIED' } }),
      this.prisma.tenant.count(),
      this.prisma.workOrder.count({ where: { status: { in: ['OPEN', 'IN_PROGRESS', 'SCHEDULED'] } } }),
      this.prisma.rentInvoice.count({ where: { status: { in: ['PENDING', 'OVERDUE'] } } }),
      this.prisma.lease.aggregate({
        _sum: { monthlyRent: true },
        where: { status: 'ACTIVE' },
      }),
      this.prisma.rentPayment.aggregate({
        _sum: { amount: true },
        where: { status: 'PAID' },
      }),
      this.prisma.company.findMany({ select: { plan: true } }),
      this.prisma.user.groupBy({ by: ['role'], _count: true }),
      this.prisma.property.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          name: true,
          city: true,
          status: true,
          _count: { select: { units: true } },
        },
      }),
      this.prisma.user.findMany
        ? this.prisma.user.findMany({
            where: { role: 'OWNER' },
            select: {
              id: true,
              fullName: true,
              email: true,
              companyId: true,
              isVerified: true,
              ownedProperties: {
                select: {
                  id: true,
                  managerId: true,
                  units: {
                    select: {
                      leases: {
                        where: { status: 'ACTIVE' },
                        select: { tenantId: true },
                      },
                    },
                  },
                },
              },
            },
            orderBy: { createdAt: 'desc' },
          })
        : Promise.resolve([]),
    ]);

    const mrr = Number(leaseAgg._sum.monthlyRent || 0);
    const arr = mrr * 12;
    const totalCollected = Number(paymentAgg._sum.amount || 0);

    const roleMap: Record<string, number> = {};
    roleGroups.forEach((g) => {
      roleMap[String(g.role)] = g._count;
    });

    const totalManagers = roleMap['PROPERTY_MANAGER'] || 0;
    const totalOwners = roleMap['OWNER'] ?? ownerUsers.length;
    const total = companies.length || 1;
    const proCount = companies.filter((c) => (c.plan || '').toUpperCase().includes('PRO')).length;
    const entCount = companies.filter((c) => (c.plan || '').toUpperCase().includes('ENTERPRISE')).length;
    const starterCount = Math.max(0, companies.length - proCount - entCount);

    const ownerPortfolios = ownerUsers.map((o) => {
      const props = o.ownedProperties || [];
      const managerIds = new Set(
        props.map((p) => p.managerId).filter((id): id is string => Boolean(id)),
      );
      const tenantIds = new Set<string>();
      for (const p of props) {
        for (const u of p.units || []) {
          for (const l of u.leases || []) {
            if (l.tenantId) tenantIds.add(l.tenantId);
          }
        }
      }
      return {
        ownerId: o.id,
        fullName: o.fullName,
        email: o.email,
        companyId: o.companyId || null,
        status: o.isVerified ? 'Active' : 'Suspended',
        propertiesCount: props.length,
        assignedManagersCount: managerIds.size,
        tenantsCount: tenantIds.size,
      };
    });

    return {
      activeCompanies,
      totalCompanies,
      activeUsers,
      totalProperties,
      totalUnits,
      occupiedUnits,
      totalManagers,
      totalOwners,
      totalTenants,
      openMaintenance,
      pendingInvoicesCount,
      mrr,
      arr,
      totalCollected,
      roleCounts: {
        superAdmins: roleMap['SUPER_ADMIN'] || 0,
        managers: roleMap['PROPERTY_MANAGER'] || 0,
        owners: roleMap['OWNER'] || 0,
        tenants: roleMap['TENANT'] || 0,
        staff: roleMap['STAFF'] || 0,
      },
      ownerPortfolios,
      recentProperties: recentProperties.map((p) => ({
        id: p.id,
        name: p.name,
        city: p.city || 'On file',
        status: p.status,
        unitCount: p._count.units,
      })),
      planDistribution: {
        proPct: Math.round((proCount / total) * 100),
        enterprisePct: Math.round((entCount / total) * 100),
        starterPct: Math.round((starterCount / total) * 100),
      },
    };
  }

  async findAllInvoices(
    companyId?: string,
    tenantUserId?: string,
    managerId?: string,
    ownerId?: string,
  ) {
    const where: Prisma.RentInvoiceWhereInput = {};
    if (companyId || managerId || ownerId) {
      where.lease = {
        unit: {
          property: {
            ...(companyId ? { companyId } : {}),
            ...(managerId ? { managerId } : {}),
            ...(ownerId ? { ownerId } : {}),
          },
        },
      };
    }
    if (tenantUserId) {
      where.lease = {
        ...(where.lease as Prisma.LeaseWhereInput | undefined),
        tenant: { userId: tenantUserId },
      };
    }

    const invoices = await this.prisma.rentInvoice.findMany({
      where: Object.keys(where).length > 0 ? where : undefined,
      include: {
        lease: {
          include: {
            tenant: true,
            unit: { include: { property: true } },
          },
        },
        allocations: { include: { payment: { select: { status: true } } } },
        payments: { where: { status: PaymentStatus.PAID }, select: { id: true, amount: true } },
      },
      orderBy: { dueDate: 'desc' },
    });

    return invoices.map((inv) => {
      const amountCents = toCents(Number(inv.amount));
      const allocatedPayments = new Set(inv.allocations.map((allocation) => allocation.paymentId));
      const paidCents =
        inv.allocations
          .filter((allocation) => allocation.payment.status === PaymentStatus.PAID)
          .reduce((sum, allocation) => sum + toCents(Number(allocation.amount)), 0) +
        inv.payments
          .filter((payment) => !allocatedPayments.has(payment.id))
          .reduce((sum, payment) => sum + toCents(Number(payment.amount)), 0);
      return {
        id: inv.id,
        invoiceNo: inv.invoiceNo,
        leaseId: inv.leaseId,
        tenantId: inv.lease.tenantId,
        tenantName: inv.lease.tenant.name,
        propertyName: inv.lease.unit.property.name,
        unitNumber: inv.lease.unit.unitNumber,
        amount: fromCents(amountCents),
        dueDate: inv.dueDate.toISOString().split('T')[0],
        status: inv.status,
        paidAmount: fromCents(paidCents),
        balanceDue: fromCents(Math.max(0, amountCents - paidCents)),
      };
    });
  }

  async createInvoice(
    dto: {
      leaseId: string;
      invoiceNo?: string;
      amount: number;
      dueDate: string;
    },
    companyId?: string,
    managerId?: string,
  ) {
    const invoiceAmountCents = toCents(dto.amount);
    if (invoiceAmountCents <= 0) {
      throw new BadRequestException('Invoice amount must be greater than zero');
    }

    const invoiceNo = dto.invoiceNo || `INV-${Date.now().toString().slice(-6)}`;
    return this.prisma.$transaction(async (tx) => {
      const lease = await tx.lease.findFirst({
        where:
          companyId || managerId
            ? {
                id: dto.leaseId,
                unit: {
                  property: {
                    ...(companyId ? { companyId } : {}),
                    ...(managerId ? { managerId } : {}),
                  },
                },
              }
            : { id: dto.leaseId },
        select: { id: true, tenantId: true },
      });
      if (!lease) throw new NotFoundException('Lease not found');

      await tx.$queryRaw<Array<{ id: string }>>`
        SELECT id FROM tenants WHERE id = ${lease.tenantId} FOR UPDATE
      `;
      const invoice = await tx.rentInvoice.create({
        data: {
          leaseId: lease.id,
          invoiceNo,
          amount: fromCents(invoiceAmountCents),
          dueDate: new Date(dto.dueDate),
          status: PaymentStatus.PENDING,
        },
      });
      await applyAvailableCredits(tx, lease.tenantId, { companyId, managerId });
      return tx.rentInvoice.findUniqueOrThrow({ where: { id: invoice.id } });
    });
  }

  private buildScopedPaymentWhere(
    companyId?: string,
    managerId?: string,
    ownerId?: string,
    tenantUserId?: string,
  ): Prisma.RentPaymentWhereInput {
    const where: Prisma.RentPaymentWhereInput = {};
    if (managerId || ownerId) {
      const propFilter: Prisma.PropertyWhereInput = {
        ...(companyId ? { companyId } : {}),
        ...(managerId ? { managerId } : {}),
        ...(ownerId ? { ownerId } : {}),
      };
      where.OR = [
        { invoice: { lease: { unit: { property: propFilter } } } },
        { invoiceId: null, tenant: { leases: { some: { unit: { property: propFilter } } } } },
      ];
    } else if (companyId) {
      where.tenant = {
        OR: [
          { companyId },
          { user: { companyId } },
          { leases: { some: { unit: { property: { companyId } } } } },
        ],
      };
    }
    if (tenantUserId) {
      where.tenant = {
        ...(where.tenant as Prisma.TenantWhereInput | undefined),
        userId: tenantUserId,
      };
    }
    return where;
  }

  async findAllPayments(
    companyId?: string,
    tenantUserId?: string,
    managerId?: string,
    ownerId?: string,
    startDate?: string,
    endDate?: string,
  ) {
    const where = this.buildScopedPaymentWhere(companyId, managerId, ownerId, tenantUserId);
    const dateRange = parseDateRangeFilter(startDate, endDate);
    if (dateRange) {
      where.paidDate = dateRange;
    }

    const payments = await this.prisma.rentPayment.findMany({
      where: Object.keys(where).length > 0 ? where : undefined,
      include: {
        tenant: {
          include: {
            leases: {
              orderBy: { startDate: 'desc' },
              take: 1,
              include: {
                unit: {
                  include: {
                    property: { select: { name: true } },
                  },
                },
              },
            },
          },
        },
        invoice: {
          include: {
            lease: {
              include: {
                unit: {
                  include: {
                    property: { select: { name: true } },
                  },
                },
              },
            },
          },
        },
      },
      orderBy: { paidDate: 'desc' },
    });

    return payments.map((p) => {
      const leaseUnit = p.invoice?.lease?.unit || p.tenant?.leases?.[0]?.unit;
      return {
        id: p.id,
        invoiceId: p.invoiceId,
        invoiceNo: p.invoice?.invoiceNo || null,
        tenantId: p.tenantId,
        tenantName: p.tenant.name,
        propertyName: leaseUnit?.property?.name || null,
        unitNumber: leaseUnit?.unitNumber || null,
        amount: Number(p.amount),
        paidDate: p.paidDate.toISOString().split('T')[0],
        status: p.status,
        method: p.method,
        referenceNo: p.referenceNo,
      };
    });
  }

  quotePayment(amount: number, method: PaymentMethod = PaymentMethod.ACH_BANK_TRANSFER) {
    const amountCents = toCents(amount);
    if (amountCents <= 0) {
      throw new BadRequestException('Payment amount must be greater than zero');
    }
    const convenienceFee = calculateConvenienceFee(amount, method);
    const totalCharged = fromCents(amountCents + toCents(convenienceFee));
    return {
      amount: fromCents(amountCents),
      method,
      convenienceFee,
      totalCharged,
    };
  }

  async recordPayment(
    dto: {
      tenantId: string;
      invoiceId?: string;
      amount: number;
      method?: PaymentMethod;
      referenceNo?: string;
    },
    companyId?: string,
    tenantUserId?: string,
    managerId?: string,
    actorRole?: string,
  ) {
    if (actorRole && actorRole.toUpperCase().replace(/\s+/g, '_') === 'TENANT') {
      throw new ForbiddenException(
        'Tenants cannot directly settle invoices without verified payment gateway confirmation',
      );
    }
    if (dto.amount <= 0 || toCents(dto.amount) <= 0) {
      throw new BadRequestException('Payment amount must be greater than zero');
    }

    const normalizedAmount = fromCents(toCents(dto.amount));
    const method = dto.method || PaymentMethod.ACH_BANK_TRANSFER;
    const convenienceFee = calculateConvenienceFee(normalizedAmount, method);

    let recipientUserId: string | null = null;
    const result = await this.prisma.$transaction(async (tx) => {
      await tx.$queryRaw<Array<{ id: string }>>`
        SELECT id FROM tenants WHERE id = ${dto.tenantId} FOR UPDATE
      `;

      const tenantWhere: Prisma.TenantWhereInput = { id: dto.tenantId };
      if (managerId) {
        tenantWhere.leases = {
          some: {
            unit: {
              property: {
                ...(companyId ? { companyId } : {}),
                managerId,
              },
            },
          },
        };
      } else if (companyId) {
        tenantWhere.OR = [
          { companyId },
          { user: { companyId } },
          { leases: { some: { unit: { property: { companyId } } } } },
        ];
      }
      if (tenantUserId) {
        tenantWhere.userId = tenantUserId;
      }

      const tenant = await tx.tenant.findFirst({ where: tenantWhere });
      if (!tenant) throw new NotFoundException('Tenant not found');
      recipientUserId = tenant.userId || null;

      if (dto.invoiceId) {
        await tx.$queryRaw<Array<{ id: string }>>`
          SELECT id FROM rent_invoices WHERE id = ${dto.invoiceId} FOR UPDATE
        `;

        const ownedInvoice = await tx.rentInvoice.findFirst({
          where: {
            id: dto.invoiceId,
            lease: {
              tenantId: tenant.id,
              ...(companyId || managerId
                ? {
                    unit: {
                      property: {
                        ...(companyId ? { companyId } : {}),
                        ...(managerId ? { managerId } : {}),
                      },
                    },
                  }
                : {}),
            },
          },
          include: { payments: true },
        });
        if (!ownedInvoice) {
          throw new NotFoundException('Invoice not found');
        }
        if (ownedInvoice.status === PaymentStatus.PAID) {
          throw new BadRequestException('Invoice is already paid');
        }
        const ledgerState = await getTenantLedgerState(tx, tenant.id);
        const ledgerInvoice = ledgerState.invoices.find((invoice) => invoice.id === ownedInvoice.id);
        const allocatedPayments = new Set(
          ledgerInvoice?.allocations.map((allocation) => allocation.paymentId) || [],
        );
        const alreadyPaidCents =
          (ledgerInvoice?.allocations || [])
            .filter((allocation) => allocation.payment.status === PaymentStatus.PAID)
            .reduce((sum, allocation) => sum + toCents(Number(allocation.amount)), 0) +
          ownedInvoice.payments
            .filter((payment) => !allocatedPayments.has(payment.id))
            .reduce((sum, payment) => sum + toCents(Number(payment.amount)), 0);
        const remainingCents = Math.max(
          0,
          toCents(Number(ownedInvoice.amount)) - alreadyPaidCents,
        );
        if (toCents(normalizedAmount) > remainingCents) {
          throw new BadRequestException('Payment amount exceeds remaining invoice balance');
        }
      }

      const normalizedRef = dto.referenceNo?.trim() || null;
      if (normalizedRef) {
        const duplicate = await tx.rentPayment.findFirst({
          where: {
            referenceNo: normalizedRef,
            tenant: companyId ? { companyId } : { id: dto.tenantId },
          },
          select: { id: true },
        });
        if (duplicate) {
          throw new BadRequestException(
            `Payment reference "${normalizedRef}" has already been recorded.`,
          );
        }
      }

      const payment = await tx.rentPayment.create({
        data: {
          tenantId: dto.tenantId,
          invoiceId: dto.invoiceId || null,
          amount: normalizedAmount,
          status: PaymentStatus.PAID,
          method,
          referenceNo: normalizedRef || `TXN-${Date.now().toString().slice(-6)}`,
        },
      });

      if (dto.invoiceId) {
        await tx.rentPaymentAllocation.create({
          data: {
            paymentId: payment.id,
            invoiceId: dto.invoiceId,
            amount: normalizedAmount,
          },
        });
      }

      const ledger = await applyAvailableCredits(tx, tenant.id, { companyId, managerId });
      const paymentAllocations = await tx.rentPaymentAllocation.aggregate({
        where: { paymentId: payment.id },
        _sum: { amount: true },
      });

      return {
        payment,
        convenienceFee,
        totalCharged: fromCents(toCents(normalizedAmount) + toCents(convenienceFee)),
        appliedToBalance: fromCents(toCents(Number(paymentAllocations._sum.amount || 0))),
        creditBalance: fromCents(ledger.creditByPayment.get(payment.id) || 0),
      };
    });

    if (recipientUserId && this.notificationsService) {
      try {
        await this.notificationsService.createNotification({
          userId: recipientUserId,
          type: 'RENT_PAYMENT_RECORDED',
          title: 'Rent Payment Recorded',
          message: `Payment of $${normalizedAmount.toFixed(2)} confirmed (Ref: ${result.payment.referenceNo}).`,
          actionRoute: '/(tabs)/rent',
        });
      } catch {
        // Non-fatal notification delivery failure
      }
    }

    return result;
  }

  async previewLateFee(invoiceId: string, companyId?: string, managerId?: string) {
    const invoice = await this.prisma.rentInvoice.findFirst({
      where:
        companyId || managerId
          ? {
              id: invoiceId,
              lease: {
                unit: {
                  property: {
                    ...(companyId ? { companyId } : {}),
                    ...(managerId ? { managerId } : {}),
                  },
                },
              },
            }
          : { id: invoiceId },
      include: { lease: { include: { unit: { include: { property: true } } } } },
    });
    if (!invoice) throw new NotFoundException('Invoice not found');

    const targetCompanyId = companyId || invoice.lease.unit.property.companyId;
    const settings = await this.prisma.companySetting.findUnique({
      where: { companyId: targetCompanyId },
    });

    const policy = {
      lateFeeType: settings?.lateFeeType || 'PERCENTAGE',
      lateFeeAmount: settings ? Number(settings.lateFeeAmount) : 5.0,
      gracePeriodDays: settings?.gracePeriodDays ?? 5,
    };

    return {
      invoiceId: invoice.id,
      invoiceNo: invoice.invoiceNo,
      policy,
      ...calculateLateFee(Number(invoice.amount), invoice.dueDate, new Date(), policy),
    };
  }

  async getOwnerFinancialSummary(companyId?: string, ownerId?: string, managerId?: string) {
    if (!companyId) {
      throw new ForbiddenException('Verified company context is required');
    }

    const propWhere: Prisma.PropertyWhereInput = {
      companyId,
      ...(ownerId ? { ownerId } : {}),
      ...(managerId ? { managerId } : {}),
    };

    const paymentWhere = this.buildScopedPaymentWhere(companyId, managerId, ownerId);

    const [payments, workOrders, expenses, settings] = await Promise.all([
      this.prisma.rentPayment.findMany({
        where: {
          ...paymentWhere,
          status: PaymentStatus.PAID,
        },
      }),
      this.prisma.workOrder.findMany({
        where: { request: { property: propWhere } },
      }),
      this.prisma.expense?.findMany
        ? this.prisma.expense.findMany({
            where: {
              companyId,
              paymentStatus: { not: 'CANCELLED' },
              property: propWhere,
            },
          })
        : Promise.resolve([]),
      this.prisma.companySetting.findUnique({ where: { companyId } }),
    ]);

    const convertedWorkOrderIds = new Set(
      (expenses || []).map((e) => e.workOrderId).filter((id): id is string => Boolean(id)),
    );
    const grossCents = payments.reduce((sum, p) => sum + toCents(Number(p.amount)), 0);
    const expenseTableCents = (expenses || []).reduce(
      (sum, e) => sum + (e.amount ? toCents(Number(e.amount)) : 0),
      0,
    );
    const unlinkedWoCents = workOrders
      .filter((w) => !convertedWorkOrderIds.has(w.id))
      .reduce((sum, w) => sum + (w.actualCost ? toCents(Number(w.actualCost)) : 0), 0);
    const expenseCents = expenseTableCents + unlinkedWoCents;
    const mgmtFeePct = settings ? Number(settings.mgmtFeePct) : 8.0;

    return calculateOwnerStatement(fromCents(grossCents), fromCents(expenseCents), mgmtFeePct);
  }

  async getInvoice(
    id: string,
    companyId?: string,
    tenantUserId?: string,
    managerId?: string,
    ownerId?: string,
  ) {
    const where: Prisma.RentInvoiceWhereInput = { id };
    if (companyId || managerId || ownerId) {
      where.lease = {
        unit: {
          property: {
            ...(companyId ? { companyId } : {}),
            ...(managerId ? { managerId } : {}),
            ...(ownerId ? { ownerId } : {}),
          },
        },
      };
    }
    if (tenantUserId) {
      where.lease = {
        ...(where.lease as Prisma.LeaseWhereInput | undefined),
        tenant: { userId: tenantUserId },
      };
    }
    const invoice = await this.prisma.rentInvoice.findFirst({
      where,
      include: {
        lease: { include: { tenant: true, unit: { include: { property: true } } } },
        payments: true,
      },
    });
    if (!invoice) throw new NotFoundException('Invoice not found');
    return invoice;
  }

  async updateInvoice(
    id: string,
    dto: { amount?: number; dueDate?: string; status?: PaymentStatus },
    companyId?: string,
    managerId?: string,
  ) {
    if (dto.status === PaymentStatus.PAID) {
      throw new BadRequestException(
        'Invoice cannot be marked PAID directly; record a verified payment instead',
      );
    }
    if (dto.amount !== undefined && (dto.amount <= 0 || toCents(dto.amount) <= 0)) {
      throw new BadRequestException('Invoice amount must be greater than zero');
    }

    return this.prisma.$transaction(async (tx) => {
      const scope: Prisma.RentInvoiceWhereInput = { id };
      if (companyId || managerId) {
        scope.lease = {
          unit: {
            property: {
              ...(companyId ? { companyId } : {}),
              ...(managerId ? { managerId } : {}),
            },
          },
        };
      }
      const locator = await tx.rentInvoice.findFirst({
        where: scope,
        select: { id: true, lease: { select: { tenantId: true } } },
      });
      if (!locator) throw new NotFoundException('Invoice not found');

      await tx.$queryRaw<Array<{ id: string }>>`
        SELECT id FROM tenants WHERE id = ${locator.lease.tenantId} FOR UPDATE
      `;
      await tx.$queryRaw<Array<{ id: string }>>`
        SELECT id FROM rent_invoices WHERE id = ${id} FOR UPDATE
      `;
      const existing = await tx.rentInvoice.findFirst({
        where: scope,
        include: {
          allocations: { include: { payment: { select: { status: true } } } },
          payments: { where: { status: PaymentStatus.PAID }, select: { id: true, amount: true } },
        },
      });
      if (!existing) throw new NotFoundException('Invoice not found');

      const allocatedPayments = new Set(
        existing.allocations.map((allocation) => allocation.paymentId),
      );
      const paidCents =
        existing.allocations
          .filter((allocation) => allocation.payment.status === PaymentStatus.PAID)
          .reduce((sum, allocation) => sum + toCents(Number(allocation.amount)), 0) +
        existing.payments
          .filter((payment) => !allocatedPayments.has(payment.id))
          .reduce((sum, payment) => sum + toCents(Number(payment.amount)), 0);
      if (dto.amount !== undefined && toCents(dto.amount) < paidCents) {
        throw new BadRequestException('Invoice amount cannot be less than already paid amount');
      }

      await tx.rentInvoice.update({
        where: { id },
        data: {
          ...(dto.amount !== undefined ? { amount: fromCents(toCents(dto.amount)) } : {}),
          ...(dto.dueDate !== undefined ? { dueDate: new Date(dto.dueDate) } : {}),
          ...(dto.status !== undefined ? { status: dto.status } : {}),
        },
      });
      await applyAvailableCredits(tx, locator.lease.tenantId, { companyId, managerId });
      return tx.rentInvoice.findUniqueOrThrow({ where: { id } });
    });
  }

  async deleteInvoice(id: string, companyId?: string, managerId?: string) {
    return this.prisma.$transaction(async (tx) => {
      const scope: Prisma.RentInvoiceWhereInput = { id };
      if (companyId || managerId) {
        scope.lease = {
          unit: {
            property: {
              ...(companyId ? { companyId } : {}),
              ...(managerId ? { managerId } : {}),
            },
          },
        };
      }
      const locator = await tx.rentInvoice.findFirst({
        where: scope,
        select: { id: true, lease: { select: { tenantId: true } } },
      });
      if (!locator) throw new NotFoundException('Invoice not found');

      await tx.$queryRaw<Array<{ id: string }>>`
        SELECT id FROM tenants WHERE id = ${locator.lease.tenantId} FOR UPDATE
      `;
      await tx.$queryRaw<Array<{ id: string }>>`
        SELECT id FROM rent_invoices WHERE id = ${id} FOR UPDATE
      `;
      const invoice = await tx.rentInvoice.findFirst({
        where: scope,
        include: {
          payments: { select: { id: true } },
          allocations: { select: { id: true } },
        },
      });
      if (!invoice) throw new NotFoundException('Invoice not found');
      if (invoice.payments.length > 0 || invoice.allocations.length > 0) {
        throw new BadRequestException('Cannot delete an invoice with payment history');
      }

      await tx.rentInvoice.delete({ where: { id } });
      await applyAvailableCredits(tx, locator.lease.tenantId, { companyId, managerId });
      return { deleted: true, id };
    });
  }

  async getPayment(
    id: string,
    companyId?: string,
    tenantUserId?: string,
    managerId?: string,
    ownerId?: string,
  ) {
    const scoped = this.buildScopedPaymentWhere(companyId, managerId, ownerId, tenantUserId);
    const where: Prisma.RentPaymentWhereInput = { id, ...scoped };
    const payment = await this.prisma.rentPayment.findFirst({
      where,
      include: {
        tenant: ownerId
          ? {
              select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                status: true,
                balance: true,
              },
            }
          : true,
        invoice: { include: { lease: { include: { unit: { include: { property: true } } } } } },
      },
    });
    if (!payment) throw new NotFoundException('Payment not found');
    return payment;
  }

  async getDashboardStats(companyId?: string, managerId?: string, ownerId?: string) {
    const propScope =
      companyId || managerId || ownerId
        ? {
            ...(companyId ? { companyId } : {}),
            ...(managerId ? { managerId } : {}),
            ...(ownerId ? { ownerId } : {}),
          }
        : undefined;

    const invWhere: Prisma.RentInvoiceWhereInput = propScope
      ? { lease: { unit: { property: propScope } } }
      : {};
    const payWhere = this.buildScopedPaymentWhere(companyId, managerId, ownerId);

    const [invoices, payments] = await Promise.all([
      this.prisma.rentInvoice.findMany({ where: invWhere }),
      this.prisma.rentPayment.findMany({ where: payWhere }),
    ]);

    const totalBilledCents = invoices.reduce((s, i) => s + toCents(Number(i.amount)), 0);
    const totalCollectedCents = payments
      .filter((p) => p.status === PaymentStatus.PAID)
      .reduce((s, p) => s + toCents(Number(p.amount)), 0);
    const pendingCents = invoices
      .filter((i) => i.status === PaymentStatus.PENDING)
      .reduce((s, i) => s + toCents(Number(i.amount)), 0);
    const overdueCents = invoices
      .filter((i) => i.status === PaymentStatus.OVERDUE)
      .reduce((s, i) => s + toCents(Number(i.amount)), 0);

    return {
      totalBilled: fromCents(totalBilledCents),
      totalCollected: fromCents(totalCollectedCents),
      pendingAmount: fromCents(pendingCents),
      overdueAmount: fromCents(overdueCents),
      outstandingAmount: fromCents(Math.max(0, totalBilledCents - totalCollectedCents)),
      invoiceCount: invoices.length,
      paymentCount: payments.length,
    };
  }

  async getAuditLedger(companyId?: string, managerId?: string, ownerId?: string) {
    const [invoices, payments] = await Promise.all([
      this.findAllInvoices(companyId, undefined, managerId, ownerId),
      this.findAllPayments(companyId, undefined, managerId, ownerId),
    ]);

    const entries = [
      ...invoices.map((inv) => ({
        id: `DEBIT-${inv.id}`,
        date: inv.dueDate,
        type: 'DEBIT',
        account: 'Accounts Receivable',
        reference: inv.invoiceNo,
        tenantName: inv.tenantName,
        description: `Rent Invoice ${inv.invoiceNo} (${inv.propertyName} • ${inv.unitNumber})`,
        debit: inv.amount,
        credit: 0,
        status: inv.status,
      })),
      ...payments
        .filter((p) => String(p.status).toUpperCase() === 'PAID')
        .map((p) => ({
          id: `CREDIT-${p.id}`,
          date: p.paidDate,
          type: 'CREDIT',
          account: 'Cash / Operating Account',
          reference: p.referenceNo || p.id.slice(0, 8),
          tenantName: p.tenantName,
          description: `Rent Payment (${p.method})`,
          debit: 0,
          credit: p.amount,
          status: p.status,
        })),
    ];

    return entries.sort((a, b) => String(b.date).localeCompare(String(a.date)));
  }

  async getMonthlyRentSummary(companyId?: string, managerId?: string, ownerId?: string) {
    const propScope =
      companyId || managerId || ownerId
        ? {
            ...(companyId ? { companyId } : {}),
            ...(managerId ? { managerId } : {}),
            ...(ownerId ? { ownerId } : {}),
          }
        : undefined;
    const leaseWhere: Prisma.LeaseWhereInput = { status: 'ACTIVE' };
    if (propScope) {
      leaseWhere.unit = { property: propScope };
    }

    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1);

    const paymentWhere: Prisma.RentPaymentWhereInput = {
      paidDate: { gte: monthStart, lt: monthEnd },
      ...this.buildScopedPaymentWhere(companyId, managerId, ownerId),
    };

    const [activeLeases, monthPayments] = await Promise.all([
      this.prisma.lease.findMany({
        where: leaseWhere,
        include: {
          tenant: { select: { id: true, name: true } },
          unit: {
            select: {
              id: true,
              unitNumber: true,
              property: { select: { id: true, name: true } },
            },
          },
        },
      }),
      this.prisma.rentPayment.findMany({
        where: paymentWhere,
        include: {
          tenant: { select: { id: true, name: true } },
          invoice: {
            include: {
              lease: {
                include: {
                  unit: {
                    include: { property: { select: { id: true, name: true } } },
                  },
                },
              },
            },
          },
        },
        orderBy: { paidDate: 'desc' },
      }),
    ]);

    const contractualCents = activeLeases.reduce(
      (sum, l) => sum + toCents(Number(l.monthlyRent || 0)),
      0,
    );
    const collectedCents = monthPayments
      .filter((p) => p.status === PaymentStatus.PAID)
      .reduce((sum, p) => sum + toCents(Number(p.amount || 0)), 0);

    const contractualMonthlyRent = fromCents(contractualCents);
    const rentCollected = fromCents(collectedCents);
    const outstandingRent = fromCents(Math.max(0, contractualCents - collectedCents));

    const records = monthPayments.map((p) => ({
      id: p.id,
      tenantName: p.tenant?.name || 'Resident',
      unitNumber: p.invoice?.lease?.unit?.unitNumber || 'N/A',
      propertyName: p.invoice?.lease?.unit?.property?.name || 'Property',
      rentAmount: p.invoice?.lease?.monthlyRent
        ? Number(p.invoice.lease.monthlyRent)
        : Number(p.amount || 0),
      paymentAmount: Number(p.amount || 0),
      paidDate: p.paidDate.toISOString().split('T')[0],
      method: p.method,
      status: p.status,
    }));

    return {
      contractualMonthlyRent,
      rentCollected,
      outstandingRent,
      activeLeaseCount: activeLeases.length,
      paymentCount: monthPayments.length,
      activeLeases: activeLeases.map((l) => ({
        id: l.id,
        tenantName: l.tenant?.name || 'Resident',
        propertyName: l.unit?.property?.name || 'Property',
        unitNumber: l.unit?.unitNumber || 'N/A',
        monthlyRent: Number(l.monthlyRent || 0),
        status: l.status,
        startDate: l.startDate.toISOString().split('T')[0],
        endDate: l.endDate.toISOString().split('T')[0],
      })),
      records,
    };
  }

  async getMonthlyExpensesSummary(
    companyId?: string,
    managerId?: string,
    ownerId?: string,
  ) {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1);

    const propFilter: Prisma.PropertyWhereInput | undefined =
      companyId || managerId || ownerId
        ? {
            ...(companyId ? { companyId } : {}),
            ...(managerId ? { managerId } : {}),
            ...(ownerId ? { ownerId } : {}),
          }
        : undefined;

    const expenseWhere: Prisma.ExpenseWhereInput = {
      paymentStatus: { not: 'CANCELLED' },
      expenseDate: { gte: monthStart, lt: monthEnd },
    };
    if (companyId) {
      expenseWhere.companyId = companyId;
    }
    if (managerId || ownerId) {
      expenseWhere.property = propFilter;
    }

    const woWhere: Prisma.WorkOrderWhereInput = {
      status: 'COMPLETED',
      completedDate: { gte: monthStart, lt: monthEnd },
      actualCost: { gt: 0 },
    };
    if (propFilter) {
      woWhere.request = { property: propFilter };
    }

    const [expenses, workOrders] = await Promise.all([
      this.prisma.expense.findMany({
        where: expenseWhere,
        include: { property: { select: { id: true, name: true } } },
        orderBy: { expenseDate: 'desc' },
      }),
      this.prisma.workOrder.findMany({
        where: woWhere,
        include: {
          assignedUser: { select: { id: true, fullName: true } },
          request: {
            include: {
              property: { select: { id: true, name: true } },
            },
          },
        },
        orderBy: { completedDate: 'desc' },
      }),
    ]);

    const convertedWorkOrderIds = new Set(
      expenses.map((e) => e.workOrderId).filter((id): id is string => Boolean(id)),
    );
    const unlinkedWorkOrders = workOrders.filter((w) => !convertedWorkOrderIds.has(w.id));

    let totalIncurredCents = 0;
    let totalPaidCents = 0;
    const byCategory: Record<string, number> = {};

    const expenseRecords = expenses.map((e) => {
      const amount = Number(e.amount || 0);
      const paidAmount = Number(e.paidAmount || 0);
      totalIncurredCents += toCents(amount);
      totalPaidCents += toCents(paidAmount);
      byCategory[e.category] = fromCents(toCents(byCategory[e.category] || 0) + toCents(amount));
      return {
        id: e.id,
        category: e.category,
        propertyName: e.property?.name || 'Property',
        vendor: e.vendorName,
        description: e.description,
        amount,
        paidAmount,
        outstandingAmount: fromCents(Math.max(0, toCents(amount) - toCents(paidAmount))),
        expenseDate: e.expenseDate.toISOString().split('T')[0],
        status: e.paymentStatus,
        paymentMethod: e.paymentMethod || null,
      };
    });

    const woRecords = unlinkedWorkOrders.map((w) => {
      const category = w.request?.category || 'MAINTENANCE';
      const amount = Number(w.actualCost || 0);
      totalIncurredCents += toCents(amount);
      byCategory[category] = fromCents(toCents(byCategory[category] || 0) + toCents(amount));
      return {
        id: w.id,
        category,
        propertyName: w.request?.property?.name || 'Property',
        vendor: w.assignedUser?.fullName || 'Assigned Technician',
        description: w.request?.title || w.instructions || 'Maintenance Work Order',
        amount,
        paidAmount: 0,
        outstandingAmount: amount,
        expenseDate: w.completedDate ? w.completedDate.toISOString().split('T')[0] : '',
        status: w.status,
        paymentMethod: null,
      };
    });

    const records = [...expenseRecords, ...woRecords];

    return {
      totalMonthlyExpenses: fromCents(totalIncurredCents),
      totalIncurred: fromCents(totalIncurredCents),
      totalPaid: fromCents(totalPaidCents),
      outstandingExpenses: fromCents(Math.max(0, totalIncurredCents - totalPaidCents)),
      expenseCount: records.length,
      byCategory,
      records,
    };
  }

  // ===========================================================================
  // PAYMENT GATEWAY (RAZORPAY MULTI-OWNER/COMPANY) & TENANT CASH FLOW
  // ===========================================================================

  async getGatewayConfig(
    companyId: string | null | undefined,
    user?: { id?: string; role?: string },
  ) {
    if (!companyId) {
      throw new ForbiddenException('Verified company context is required');
    }
    const role = (user?.role || '').toUpperCase().replace(/\s+/g, '_');

    const whereClause: Prisma.PaymentGatewayConfigWhereInput =
      role === 'OWNER'
        ? { companyId, ownerId: user?.id, provider: 'RAZORPAY' }
        : { companyId, provider: 'RAZORPAY' };

    const configs = await this.prisma.paymentGatewayConfig.findMany({
      where: whereClause,
      include: {
        owner: { select: { id: true, fullName: true, email: true } },
      },
      orderBy: { updatedAt: 'desc' },
    });

    const owners =
      role === 'PROPERTY_MANAGER' || role === 'SUPER_ADMIN'
        ? await this.prisma.user.findMany({
            where: {
              companyId,
              role: 'OWNER',
              ...(role === 'PROPERTY_MANAGER' && user?.id
                ? { ownedProperties: { some: { managerId: user.id } } }
                : {}),
            },
            select: { id: true, fullName: true, email: true },
            orderBy: { fullName: 'asc' },
          })
        : [];

    return {
      configs: configs.map((c) => ({
        id: c.id,
        companyId: c.companyId,
        ownerId: c.ownerId,
        ownerName: c.owner?.fullName || (c.ownerId ? 'Owner' : 'Company Default'),
        provider: c.provider,
        keyId: c.keyId,
        hasKeySecret: Boolean(c.keySecretEnc),
        hasWebhookSecret: Boolean(c.webhookSecretEnc),
        currency: c.currency,
        isEnabled: c.isEnabled,
        updatedAt: c.updatedAt,
      })),
      owners,
    };
  }

  async upsertGatewayConfig(
    dto: UpsertGatewayConfigDto,
    companyId: string | null | undefined,
    user?: { id?: string; role?: string },
  ) {
    if (!companyId) {
      throw new ForbiddenException('Verified company context is required');
    }
    const role = (user?.role || '').toUpperCase().replace(/\s+/g, '_');
    if (role !== 'OWNER' && role !== 'PROPERTY_MANAGER') {
      throw new ForbiddenException('Only Owner or Property Manager can configure payment gateways');
    }

    const targetOwnerId =
      role === 'OWNER'
        ? user?.id || null
        : dto.ownerId?.trim()
          ? dto.ownerId.trim()
          : null;

    if (role === 'PROPERTY_MANAGER' && targetOwnerId) {
      const ownerExists = await this.prisma.user.findFirst({
        where: { id: targetOwnerId, companyId, role: 'OWNER' },
        select: { id: true },
      });
      if (!ownerExists) {
        throw new BadRequestException('Selected owner does not belong to your company');
      }
    }

    const existing = await this.prisma.paymentGatewayConfig.findFirst({
      where: {
        companyId,
        ownerId: targetOwnerId,
        provider: 'RAZORPAY',
      },
    });

    const trimmedKeyId = dto.keyId.trim();
    const trimmedSecret = dto.keySecret?.trim();
    const trimmedWebhook = dto.webhookSecret?.trim();

    if (!existing && !trimmedSecret) {
      throw new BadRequestException('Razorpay Key Secret is required for initial setup');
    }

    const keySecretEnc = trimmedSecret
      ? encryptGatewaySecret(trimmedSecret)
      : existing!.keySecretEnc;
    const webhookSecretEnc = trimmedWebhook
      ? encryptGatewaySecret(trimmedWebhook)
      : existing?.webhookSecretEnc ?? null;

    const currency = (dto.currency || existing?.currency || 'INR').trim().toUpperCase();
    const isEnabled = typeof dto.isEnabled === 'boolean' ? dto.isEnabled : existing?.isEnabled ?? true;

    const saved = existing
      ? await this.prisma.paymentGatewayConfig.update({
          where: { id: existing.id },
          data: {
            keyId: trimmedKeyId,
            keySecretEnc,
            webhookSecretEnc,
            currency,
            isEnabled,
          },
          include: { owner: { select: { id: true, fullName: true } } },
        })
      : await this.prisma.paymentGatewayConfig.create({
          data: {
            companyId,
            ownerId: targetOwnerId,
            provider: 'RAZORPAY',
            keyId: trimmedKeyId,
            keySecretEnc,
            webhookSecretEnc,
            currency,
            isEnabled,
            createdByUserId: user?.id || null,
          },
          include: { owner: { select: { id: true, fullName: true } } },
        });

    return {
      id: saved.id,
      companyId: saved.companyId,
      ownerId: saved.ownerId,
      ownerName: saved.owner?.fullName || (saved.ownerId ? 'Owner' : 'Company Default'),
      provider: saved.provider,
      keyId: saved.keyId,
      hasKeySecret: Boolean(saved.keySecretEnc),
      hasWebhookSecret: Boolean(saved.webhookSecretEnc),
      currency: saved.currency,
      isEnabled: saved.isEnabled,
      updatedAt: saved.updatedAt,
    };
  }

  private async resolveGatewayForTenant(tenantId: string, companyId: string) {
    const activeLease = await this.prisma.lease.findFirst({
      where: { tenantId },
      orderBy: [{ status: 'asc' }, { startDate: 'desc' }],
      include: {
        unit: {
          include: {
            property: {
              select: { id: true, name: true, companyId: true, ownerId: true, managerId: true },
            },
          },
        },
      },
    });

    const property = activeLease?.unit?.property;
    const ownerId = property?.ownerId || null;

    if (ownerId) {
      const ownerConfig = await this.prisma.paymentGatewayConfig.findFirst({
        where: { companyId, ownerId, provider: 'RAZORPAY', isEnabled: true },
      });
      if (ownerConfig) {
        return { config: ownerConfig, property, ownerId };
      }
    }

    const companyFallback = await this.prisma.paymentGatewayConfig.findFirst({
      where: { companyId, ownerId: null, provider: 'RAZORPAY', isEnabled: true },
    });

    return { config: companyFallback, property, ownerId };
  }

  async getCheckoutAvailability(
    companyId: string | null | undefined,
    user?: { id?: string; role?: string },
  ) {
    if (!companyId || !user?.id) {
      return { onlineEnabled: false, provider: 'RAZORPAY', cashRequestEnabled: true };
    }
    const tenant = await this.prisma.tenant.findFirst({
      where: { userId: user.id, companyId },
      select: { id: true },
    });
    if (!tenant) {
      return { onlineEnabled: false, provider: 'RAZORPAY', cashRequestEnabled: true };
    }

    const { config, property } = await this.resolveGatewayForTenant(tenant.id, companyId);
    return {
      onlineEnabled: Boolean(config && config.isEnabled),
      provider: 'RAZORPAY',
      keyId: config?.keyId || null,
      currency: config?.currency || 'INR',
      propertyName: property?.name || null,
      cashRequestEnabled: true,
    };
  }

  async createRazorpayOrder(
    dto: CreateRazorpayOrderDto,
    companyId: string | null | undefined,
    user?: { id?: string; role?: string },
  ) {
    if (!companyId) {
      throw new ForbiddenException('Verified company context is required');
    }
    const role = (user?.role || '').toUpperCase().replace(/\s+/g, '_');

    const tenant =
      role === 'TENANT'
        ? await this.prisma.tenant.findFirst({
            where: { userId: user?.id, companyId },
            select: { id: true, name: true, email: true, phone: true },
          })
        : dto.tenantId
          ? await this.prisma.tenant.findFirst({
              where: { id: dto.tenantId, companyId },
              select: { id: true, name: true, email: true, phone: true },
            })
          : null;

    if (!tenant) {
      throw new NotFoundException('Tenant account not found for checkout');
    }

    const amountCents = toCents(dto.amount);
    if (amountCents <= 0) {
      throw new BadRequestException('Payment amount must be greater than zero');
    }

    if (dto.invoiceId) {
      const invoice = await this.prisma.rentInvoice.findFirst({
        where: { id: dto.invoiceId, lease: { tenantId: tenant.id } },
        include: {
          allocations: { include: { payment: { select: { status: true } } } },
          payments: { where: { status: PaymentStatus.PAID }, select: { id: true, amount: true } },
        },
      });
      if (!invoice) {
        throw new BadRequestException('Selected invoice does not belong to this tenant');
      }
      const allocatedCents = (invoice.allocations || [])
        .filter((a) => a.payment?.status === PaymentStatus.PAID)
        .reduce((sum, a) => sum + toCents(Number(a.amount)), 0);
      const allocatedPaymentIds = new Set((invoice.allocations || []).map((a) => a.paymentId));
      const legacyPaidCents = (invoice.payments || [])
        .filter((p) => !allocatedPaymentIds.has(p.id))
        .reduce((sum, p) => sum + toCents(Number(p.amount)), 0);
      const remainingCents = Math.max(
        0,
        toCents(Number(invoice.amount)) - allocatedCents - legacyPaidCents,
      );
      if (invoice.status === PaymentStatus.PAID || remainingCents <= 0) {
        throw new BadRequestException('Selected invoice is already paid');
      }
      if (amountCents > remainingCents) {
        throw new BadRequestException('Payment amount exceeds remaining invoice balance');
      }
    }

    const { config, property, ownerId } = await this.resolveGatewayForTenant(tenant.id, companyId);
    if (!config) {
      throw new BadRequestException(
        'Online payment gateway (Razorpay) is not configured for this property owner yet.',
      );
    }

    const keySecret = decryptGatewaySecret(config.keySecretEnc);
    const currency = (config.currency || 'INR').trim().toUpperCase();
    if (dto.currency && dto.currency.trim().toUpperCase() !== currency) {
      throw new BadRequestException(`Currency mismatch: gateway is configured for ${currency}`);
    }
    const idempotencyKey = `rzp_${tenant.id}_${randomUUID()}`;

    const authHeader = Buffer.from(`${config.keyId}:${keySecret}`).toString('base64');
    const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authHeader}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: amountCents,
        currency,
        receipt: `wl_${Date.now()}`,
        notes: {
          companyId,
          tenantId: tenant.id,
          ownerId: ownerId || '',
          invoiceId: dto.invoiceId || '',
        },
      }),
    });

    const rzpBody = (await rzpRes.json().catch(() => ({}))) as {
      id?: string;
      error?: { description?: string };
    };
    if (!rzpRes.ok || !rzpBody?.id) {
      throw new BadRequestException(
        rzpBody?.error?.description || 'Could not create Razorpay order. Verify gateway keys.',
      );
    }

    const order = await this.prisma.paymentGatewayOrder.create({
      data: {
        companyId,
        ownerId,
        tenantId: tenant.id,
        invoiceId: dto.invoiceId || null,
        provider: 'RAZORPAY',
        providerOrderId: rzpBody.id,
        idempotencyKey,
        amount: fromCents(amountCents),
        currency,
        status: 'CREATED',
      },
    });

    return {
      orderId: order.id,
      providerOrderId: order.providerOrderId,
      keyId: config.keyId,
      amount: fromCents(amountCents),
      amountSubunits: amountCents,
      currency,
      tenantName: tenant.name,
      tenantEmail: tenant.email,
      tenantPhone: tenant.phone,
      propertyName: property?.name || 'Property',
    };
  }

  private async settleVerifiedGatewayOrder(
    orderId: string,
    providerPaymentId: string,
  ) {
    return this.prisma.$transaction(async (tx) => {
      const order = await tx.paymentGatewayOrder.findUnique({
        where: { id: orderId },
      });
      if (!order) {
        throw new NotFoundException('Payment gateway order not found');
      }
      if (order.status === 'SUCCEEDED' && order.rentPaymentId) {
        const existingPayment = await tx.rentPayment.findUnique({
          where: { id: order.rentPaymentId },
        });
        return { order, payment: existingPayment, alreadySettled: true };
      }

      await tx.$queryRaw`
        SELECT id FROM tenants WHERE id = ${order.tenantId} FOR UPDATE
      `;

      const existingRef = await tx.rentPayment.findFirst({
        where: { tenantId: order.tenantId, referenceNo: providerPaymentId },
      });
      if (existingRef) {
        const updatedOrder = await tx.paymentGatewayOrder.update({
          where: { id: order.id },
          data: {
            status: 'SUCCEEDED',
            providerPaymentId,
            rentPaymentId: existingRef.id,
            paidAt: existingRef.paidDate,
          },
        });
        return { order: updatedOrder, payment: existingRef, alreadySettled: true };
      }

      const payment = await tx.rentPayment.create({
        data: {
          tenantId: order.tenantId,
          invoiceId: order.invoiceId || null,
          amount: Number(order.amount),
          method: PaymentMethod.CREDIT_CARD,
          referenceNo: providerPaymentId,
          status: PaymentStatus.PAID,
        },
      });

      if (order.invoiceId) {
        await tx.rentPaymentAllocation.create({
          data: {
            paymentId: payment.id,
            invoiceId: order.invoiceId,
            amount: Number(order.amount),
          },
        });
      }

      const ledger = await applyAvailableCredits(tx, order.tenantId);

      const updatedOrder = await tx.paymentGatewayOrder.update({
        where: { id: order.id },
        data: {
          status: 'SUCCEEDED',
          providerPaymentId,
          rentPaymentId: payment.id,
          paidAt: new Date(),
        },
      });

      return { order: updatedOrder, payment, ledger, alreadySettled: false };
    });
  }

  async verifyRazorpayPayment(
    dto: VerifyRazorpayPaymentDto,
    companyId: string | null | undefined,
    user?: { id?: string; role?: string },
  ) {
    if (!companyId) {
      throw new ForbiddenException('Verified company context is required');
    }

    const order = await this.prisma.paymentGatewayOrder.findFirst({
      where: {
        provider: 'RAZORPAY',
        providerOrderId: dto.razorpayOrderId.trim(),
        companyId,
      },
    });
    if (!order) {
      throw new NotFoundException('Razorpay order not found for your company');
    }
    const role = (user?.role || '').toUpperCase().replace(/\s+/g, '_');
    if (role === 'TENANT') {
      const tenant = await this.prisma.tenant.findFirst({
        where: { userId: user?.id, companyId },
        select: { id: true },
      });
      if (!tenant || order.tenantId !== tenant.id) {
        throw new ForbiddenException('You are not authorized to verify this payment order');
      }
    }
    if (order.status === 'SUCCEEDED' && order.rentPaymentId) {
      return { verified: true, alreadySettled: true, orderId: order.id, paymentId: order.rentPaymentId };
    }

    const config = await this.prisma.paymentGatewayConfig.findFirst({
      where: {
        companyId: order.companyId,
        ownerId: order.ownerId,
        provider: 'RAZORPAY',
      },
    }) || (await this.prisma.paymentGatewayConfig.findFirst({
      where: { companyId: order.companyId, ownerId: null, provider: 'RAZORPAY' },
    }));

    if (!config) {
      throw new BadRequestException('Gateway configuration missing for signature verification');
    }

    const keySecret = decryptGatewaySecret(config.keySecretEnc);
    const valid = verifyRazorpayCheckoutSignature(
      dto.razorpayOrderId.trim(),
      dto.razorpayPaymentId.trim(),
      dto.razorpaySignature.trim(),
      keySecret,
    );

    if (!valid) {
      await this.prisma.paymentGatewayOrder.update({
        where: { id: order.id },
        data: { status: 'FAILED', failureReason: 'Invalid Razorpay signature' },
      });
      throw new BadRequestException('Payment signature verification failed');
    }

    const settled = await this.settleVerifiedGatewayOrder(order.id, dto.razorpayPaymentId.trim());

    if (!settled.alreadySettled && settled.payment) {
      const tenant = await this.prisma.tenant.findUnique({
        where: { id: order.tenantId },
        select: { userId: true, name: true },
      });
      if (tenant?.userId && this.notificationsService) {
        await this.notificationsService.createNotification({
          userId: tenant.userId,
          type: 'RENT_PAYMENT_RECORDED',
          title: 'Online Rent Payment Confirmed',
          message: `Razorpay payment ${dto.razorpayPaymentId} of ${order.currency} ${Number(order.amount).toFixed(2)} was verified.`,
          actionRoute: '/(tabs)/rent',
        });
      }
    }

    return {
      verified: true,
      orderId: order.id,
      payment: settled.payment,
    };
  }

  async handleRazorpayWebhook(
    rawBody: string,
    signatureHeader: string,
    payload: Record<string, any>,
  ) {
    const eventType = String(payload?.event || 'unknown');
    const paymentEntity = payload?.payload?.payment?.entity;
    const orderEntity = payload?.payload?.order?.entity;
    const providerOrderId = String(paymentEntity?.order_id || orderEntity?.id || '').trim();
    const providerPaymentId = String(paymentEntity?.id || '').trim();
    const externalEventId = String(
      payload?.id || `${eventType}_${providerOrderId}_${providerPaymentId || Date.now()}`,
    );

    const existingEvent = await this.prisma.paymentWebhookEvent.findFirst({
      where: { provider: 'RAZORPAY', externalEventId },
    });
    if (existingEvent && existingEvent.status === 'PROCESSED') {
      return { received: true, duplicate: true };
    }

    const order = providerOrderId
      ? await this.prisma.paymentGatewayOrder.findFirst({
          where: { provider: 'RAZORPAY', providerOrderId },
        })
      : null;

    let signatureValid = false;
    if (order && signatureHeader) {
      const config =
        (await this.prisma.paymentGatewayConfig.findFirst({
          where: { companyId: order.companyId, ownerId: order.ownerId, provider: 'RAZORPAY' },
        })) ||
        (await this.prisma.paymentGatewayConfig.findFirst({
          where: { companyId: order.companyId, ownerId: null, provider: 'RAZORPAY' },
        }));

      const secretEnc = config?.webhookSecretEnc || config?.keySecretEnc;
      if (secretEnc) {
        const secret = decryptGatewaySecret(secretEnc);
        signatureValid = verifyRazorpayWebhookSignature(rawBody, signatureHeader, secret);
      }
    }

    const eventRow =
      existingEvent ||
      (await this.prisma.paymentWebhookEvent.create({
        data: {
          companyId: order?.companyId || null,
          gatewayOrderId: order?.id || null,
          provider: 'RAZORPAY',
          externalEventId,
          eventType,
          signatureValid,
          payload: payload as Prisma.InputJsonValue,
          status: signatureValid ? 'RECEIVED' : 'FAILED',
          errorMessage: signatureValid ? null : 'Invalid or unverifiable webhook signature',
        },
      }));

    if (!signatureValid || !order) {
      throw new BadRequestException('Invalid Razorpay webhook signature or unknown order');
    }

    if ((eventType === 'payment.captured' || eventType === 'order.paid') && providerPaymentId) {
      await this.settleVerifiedGatewayOrder(order.id, providerPaymentId);
    } else if (eventType === 'payment.failed') {
      await this.prisma.paymentGatewayOrder.update({
        where: { id: order.id },
        data: {
          status: 'FAILED',
          failureReason: String(paymentEntity?.error_description || 'Razorpay payment failed').slice(0, 255),
        },
      });
    }

    await this.prisma.paymentWebhookEvent.update({
      where: { id: eventRow.id },
      data: { status: 'PROCESSED', processedAt: new Date() },
    });

    return { received: true, processed: true };
  }

  async createCashPaymentRequest(
    dto: CashPaymentRequestDto,
    companyId: string | null | undefined,
    user?: { id?: string; role?: string },
  ) {
    if (!companyId || !user?.id) {
      throw new ForbiddenException('Verified company context is required');
    }
    const tenant = await this.prisma.tenant.findFirst({
      where: { userId: user.id, companyId },
      select: { id: true, name: true },
    });
    if (!tenant) {
      throw new NotFoundException('Tenant record not found');
    }

    const amountCents = toCents(dto.amount);
    if (amountCents <= 0) {
      throw new BadRequestException('Payment amount must be greater than zero');
    }

    if (dto.invoiceId) {
      const inv = await this.prisma.rentInvoice.findFirst({
        where: { id: dto.invoiceId, lease: { tenantId: tenant.id } },
        select: { id: true },
      });
      if (!inv) {
        throw new BadRequestException('Invoice does not belong to this tenant');
      }
    }

    const refNo = dto.referenceNo?.trim() || `CASH-REQ-${Date.now().toString().slice(-6)}`;
    const payment = await this.prisma.rentPayment.create({
      data: {
        tenantId: tenant.id,
        invoiceId: dto.invoiceId || null,
        amount: fromCents(amountCents),
        method: PaymentMethod.CASH,
        referenceNo: refNo,
        status: PaymentStatus.PENDING,
      },
    });

    const activeLease = await this.prisma.lease.findFirst({
      where: { tenantId: tenant.id },
      include: { unit: { include: { property: { select: { managerId: true, ownerId: true, name: true } } } } },
    });
    const notifyIds = new Set<string>();
    if (activeLease?.unit?.property?.managerId) notifyIds.add(activeLease.unit.property.managerId);
    if (activeLease?.unit?.property?.ownerId) notifyIds.add(activeLease.unit.property.ownerId);

    if (this.notificationsService) {
      for (const uid of notifyIds) {
        await this.notificationsService.createNotification({
          userId: uid,
          type: 'CASH_PAYMENT_PENDING',
          title: 'Pending Cash Payment Confirmation',
          message: `${tenant.name} submitted a cash payment notice of $${fromCents(amountCents).toFixed(2)} (${refNo}). Confirm after receiving cash.`,
          actionRoute: '/(tabs)/rent',
        });
      }
    }

    return payment;
  }

  async confirmCashPayment(
    paymentId: string,
    companyId: string | null | undefined,
    managerId?: string,
    ownerId?: string,
  ) {
    if (!companyId) {
      throw new ForbiddenException('Verified company context is required');
    }

    const payment = await this.prisma.rentPayment.findFirst({
      where: {
        id: paymentId,
        tenant: {
          companyId,
          ...(managerId ? { leases: { some: { unit: { property: { managerId } } } } } : {}),
          ...(ownerId ? { leases: { some: { unit: { property: { ownerId } } } } } : {}),
        },
      },
      include: {
        tenant: { select: { id: true, userId: true, name: true } },
      },
    });

    if (!payment) {
      throw new NotFoundException('Payment record not found');
    }
    if (payment.method !== PaymentMethod.CASH) {
      throw new BadRequestException('Only cash payments can be confirmed via confirm-cash');
    }
    if (payment.status === PaymentStatus.PAID) {
      return payment;
    }
    if (payment.status !== PaymentStatus.PENDING) {
      throw new BadRequestException('Only pending cash payments can be confirmed');
    }

    const tenantUserId = payment.tenant?.userId;

    const updated = await this.prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM tenants WHERE id = ${payment.tenantId} FOR UPDATE`;

      const saved = await tx.rentPayment.update({
        where: { id: payment.id },
        data: { status: PaymentStatus.PAID, paidDate: new Date() },
      });

      if (payment.invoiceId) {
        const existingAlloc = await tx.rentPaymentAllocation.findFirst({
          where: { paymentId: payment.id, invoiceId: payment.invoiceId },
        });
        if (!existingAlloc) {
          await tx.rentPaymentAllocation.create({
            data: {
              paymentId: payment.id,
              invoiceId: payment.invoiceId,
              amount: Number(payment.amount),
            },
          });
        }
      }

      await applyAvailableCredits(tx, payment.tenantId);
      return saved;
    });

    if (tenantUserId && this.notificationsService) {
      await this.notificationsService.createNotification({
        userId: tenantUserId,
        type: 'RENT_PAYMENT_RECORDED',
        title: 'Cash Payment Confirmed',
        message: `Your cash payment of $${Number(payment.amount).toFixed(2)} (${payment.referenceNo || ''}) has been confirmed.`,
        actionRoute: '/(tabs)/rent',
      });
    }

    return updated;
  }
}
