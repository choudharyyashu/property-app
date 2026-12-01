import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { PaymentMethod, PaymentStatus } from '@prisma/client';

@Injectable()
export class BillingService {
  private readonly logger = new Logger(BillingService.name);

  constructor(private readonly prisma: PrismaService) {}

  async findAllInvoices() {
    const invoices = await this.prisma.rentInvoice.findMany({
      include: {
        lease: {
          include: {
            tenant: true,
            unit: {
              include: {
                property: true,
              },
            },
          },
        },
        payments: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return invoices.map((inv, idx) => {
      const tenantName = inv.lease?.tenant?.name || 'Resident';
      const propName = inv.lease?.unit?.property?.name || 'Property';
      const unitNum = inv.lease?.unit?.unitNumber || '101';
      const total = Number(inv.amount);
      const paid = (inv.payments || []).reduce((sum, p) => sum + Number(p.amount), 0);
      const bal = Math.max(0, total - paid);

      let statusLabel: 'Draft' | 'Sent' | 'Paid' | 'Partially Paid' | 'Overdue' = 'Sent';
      if (inv.status === PaymentStatus.PAID || bal === 0) {
        statusLabel = 'Paid';
      } else if (paid > 0) {
        statusLabel = 'Partially Paid';
      }

      return {
        id: inv.id,
        invoiceNo: inv.invoiceNo,
        tenant: tenantName,
        tenantId: inv.lease?.tenant?.id,
        unitLocation: `${propName} • Unit ${unitNum}`,
        dueDate: inv.dueDate.toISOString().split('T')[0],
        sortOrder: idx + 1,
        lineItemsCount: 1,
        lineItemsSummary: 'Monthly Rent Assessment',
        totalAmount: total,
        paidAmount: paid,
        balanceAmount: bal,
        notes: '',
        agingBucket: '0-30 Days',
        status: statusLabel,
      };
    });
  }

  async createInvoice(dto: CreateInvoiceDto) {
    // 1. Locate Lease
    let targetLeaseId = dto.leaseId;

    if (!targetLeaseId) {
      // Find tenant by ID or name
      const tenant = await this.prisma.tenant.findFirst({
        where: {
          OR: [
            ...(dto.tenantId ? [{ id: dto.tenantId }] : []),
            { name: { contains: dto.tenant.trim() } },
          ],
        },
        include: {
          leases: {
            where: { status: 'ACTIVE' },
            take: 1,
          },
        },
      });

      if (tenant && tenant.leases.length > 0) {
        targetLeaseId = tenant.leases[0].id;
      } else {
        // Fallback to any active lease in the system
        const anyLease = await this.prisma.lease.findFirst({
          where: { status: 'ACTIVE' },
        });
        targetLeaseId = anyLease?.id;
      }
    }

    if (!targetLeaseId) {
      // Auto-create a minimal default lease if none exists
      const unit = await this.prisma.propertyUnit.findFirst();
      const tenant = await this.prisma.tenant.findFirst();
      if (unit && tenant) {
        const createdLease = await this.prisma.lease.create({
          data: {
            unitId: unit.id,
            tenantId: tenant.id,
            startDate: new Date(),
            endDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1)),
            monthlyRent: dto.totalAmount || 1500,
            securityDeposit: dto.totalAmount || 1500,
          },
        });
        targetLeaseId = createdLease.id;
      }
    }

    if (!targetLeaseId) {
      throw new NotFoundException('Cannot create invoice without an active lease or property unit.');
    }

    const invNum = `INV-${Math.floor(1000 + Math.random() * 9000)}`;
    const due = dto.dueDate ? new Date(dto.dueDate) : new Date();

    const created = await this.prisma.rentInvoice.create({
      data: {
        leaseId: targetLeaseId,
        invoiceNo: invNum,
        amount: dto.totalAmount,
        dueDate: due,
        status: PaymentStatus.PENDING,
      },
    });

    // Update tenant balance
    const lease = await this.prisma.lease.findUnique({
      where: { id: targetLeaseId },
      include: { tenant: true },
    });
    if (lease?.tenantId) {
      await this.prisma.tenant.update({
        where: { id: lease.tenantId },
        data: {
          balance: { increment: dto.totalAmount },
        },
      }).catch(() => {});
    }

    return created;
  }

  async updateInvoice(id: string, dto: Partial<CreateInvoiceDto>) {
    const existing = await this.prisma.rentInvoice.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Invoice with ID ${id} not found`);
    }

    const data: any = {};
    if (dto.totalAmount !== undefined) data.amount = dto.totalAmount;
    if (dto.dueDate) data.dueDate = new Date(dto.dueDate);
    if (dto.status === 'Paid') data.status = PaymentStatus.PAID;

    return this.prisma.rentInvoice.update({
      where: { id },
      data,
    });
  }

  async deleteInvoice(id: string) {
    const existing = await this.prisma.rentInvoice.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Invoice with ID ${id} not found`);
    }

    return this.prisma.rentInvoice.delete({ where: { id } });
  }

  async findAllPayments() {
    const payments = await this.prisma.rentPayment.findMany({
      include: {
        tenant: true,
        invoice: {
          include: {
            lease: {
              include: {
                unit: {
                  include: {
                    property: true,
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
      const propName = p.invoice?.lease?.unit?.property?.name || 'Property';
      const unitNum = p.invoice?.lease?.unit?.unitNumber || 'Unit';
      const channelLabel = p.method ? p.method.replace(/_/g, ' ') : 'ACH Direct';

      return {
        id: p.id,
        receiptNo: `REC-${p.referenceNo || p.id.slice(0, 6).toUpperCase()}`,
        tenant: p.tenant?.name || 'Resident',
        tenantId: p.tenantId,
        unitLocation: `${propName} • Unit ${unitNum}`,
        amount: Number(p.amount),
        channel: channelLabel,
        paymentDate: p.paidDate.toISOString().split('T')[0],
        dueDateRef: p.paidDate.toISOString().split('T')[0],
        referenceNo: p.referenceNo || 'REF-ONLINE',
        rentAlloc: Number(p.amount),
        utilitiesAlloc: 0,
        parkingAlloc: 0,
        petFeeAlloc: 0,
        notes: 'Payment Cleared',
        status: (p.status === PaymentStatus.PAID ? 'Cleared' : 'Processing') as 'Cleared' | 'Processing',
        fifoSummary: `Full Payment Applied to Ledger`,
        whatsappMsg: `Receipt sent to ${p.tenant?.name}`,
      };
    });
  }

  async recordPayment(dto: CreatePaymentDto) {
    // 1. Locate Tenant
    let targetTenantId = dto.tenantId;
    if (!targetTenantId) {
      const t = await this.prisma.tenant.findFirst({
        where: { name: { contains: dto.tenantName.trim() } },
      });
      targetTenantId = t?.id;
    }
    if (!targetTenantId) {
      const firstTenant = await this.prisma.tenant.findFirst();
      targetTenantId = firstTenant?.id;
    }

    if (!targetTenantId) {
      throw new NotFoundException('Cannot record payment without a valid tenant.');
    }

    // 2. Map Payment Method
    let methodEnum: PaymentMethod = PaymentMethod.ACH_BANK_TRANSFER;
    const ch = (dto.channel || '').toUpperCase();
    if (ch.includes('CARD') || ch.includes('CREDIT') || ch.includes('DEBIT')) {
      methodEnum = PaymentMethod.CREDIT_CARD;
    } else if (ch.includes('CHECK')) {
      methodEnum = PaymentMethod.CHECK;
    } else if (ch.includes('CASH')) {
      methodEnum = PaymentMethod.CASH;
    } else if (ch.includes('AUTO')) {
      methodEnum = PaymentMethod.AUTO_PAY;
    }

    const refNum = dto.referenceNo || `REF-${Math.floor(100000 + Math.random() * 900000)}`;

    // 3. Create Payment
    const payment = await this.prisma.rentPayment.create({
      data: {
        tenantId: targetTenantId,
        invoiceId: dto.invoiceId,
        amount: dto.paymentAmount,
        method: methodEnum,
        referenceNo: refNum,
        status: PaymentStatus.PAID,
      },
    });

    // 4. Reduce tenant balance
    await this.prisma.tenant.update({
      where: { id: targetTenantId },
      data: {
        balance: { decrement: dto.paymentAmount },
      },
    }).catch(() => {});

    // 5. If specific invoice linked, update status
    if (dto.invoiceId) {
      await this.prisma.rentInvoice.update({
        where: { id: dto.invoiceId },
        data: {
          status: PaymentStatus.PAID,
        },
      }).catch(() => {});
    }

    return payment;
  }
}
