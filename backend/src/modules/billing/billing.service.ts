import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PaymentMethod, PaymentStatus } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class BillingService {
  constructor(private readonly prisma: PrismaService) {}

  async findAllInvoices(companyId?: string) {
    const invoices = await this.prisma.rentInvoice.findMany({
      where: companyId ? { lease: { unit: { property: { companyId } } } } : undefined,
      include: {
        lease: {
          include: {
            tenant: true,
            unit: { include: { property: true } },
          },
        },
        payments: true,
      },
      orderBy: { dueDate: 'desc' },
    });

    return invoices.map((inv) => ({
      id: inv.id,
      invoiceNo: inv.invoiceNo,
      leaseId: inv.leaseId,
      tenantId: inv.lease.tenantId,
      tenantName: inv.lease.tenant.name,
      propertyName: inv.lease.unit.property.name,
      unitNumber: inv.lease.unit.unitNumber,
      amount: Number(inv.amount),
      dueDate: inv.dueDate.toISOString().split('T')[0],
      status: inv.status,
      paidAmount: inv.payments.reduce((sum, p) => sum + Number(p.amount), 0),
    }));
  }

  async createInvoice(dto: {
    leaseId: string;
    invoiceNo?: string;
    amount: number;
    dueDate: string;
  }) {
    if (dto.amount <= 0) {
      throw new BadRequestException('Invoice amount must be greater than zero');
    }

    const lease = await this.prisma.lease.findUnique({ where: { id: dto.leaseId } });
    if (!lease) throw new NotFoundException('Lease not found');

    const invoiceNo = dto.invoiceNo || `INV-${Date.now().toString().slice(-6)}`;

    return this.prisma.rentInvoice.create({
      data: {
        leaseId: dto.leaseId,
        invoiceNo,
        amount: dto.amount,
        dueDate: new Date(dto.dueDate),
        status: PaymentStatus.PENDING,
      },
    });
  }

  async findAllPayments(companyId?: string) {
    const payments = await this.prisma.rentPayment.findMany({
      where: companyId
        ? { tenant: { leases: { some: { unit: { property: { companyId } } } } } }
        : undefined,
      include: {
        tenant: true,
        invoice: true,
      },
      orderBy: { paidDate: 'desc' },
    });

    return payments.map((p) => ({
      id: p.id,
      invoiceId: p.invoiceId,
      invoiceNo: p.invoice?.invoiceNo || null,
      tenantId: p.tenantId,
      tenantName: p.tenant.name,
      amount: Number(p.amount),
      paidDate: p.paidDate.toISOString().split('T')[0],
      status: p.status,
      method: p.method,
      referenceNo: p.referenceNo,
    }));
  }

  async recordPayment(dto: {
    tenantId: string;
    invoiceId?: string;
    amount: number;
    method?: PaymentMethod;
    referenceNo?: string;
  }) {
    if (dto.amount <= 0) {
      throw new BadRequestException('Payment amount must be greater than zero');
    }

    return this.prisma.$transaction(async (tx) => {
      const tenant = await tx.tenant.findUnique({ where: { id: dto.tenantId } });
      if (!tenant) throw new NotFoundException('Tenant not found');

      const payment = await tx.rentPayment.create({
        data: {
          tenantId: dto.tenantId,
          invoiceId: dto.invoiceId || null,
          amount: dto.amount,
          status: PaymentStatus.PAID,
          method: dto.method || PaymentMethod.ACH_BANK_TRANSFER,
          referenceNo: dto.referenceNo || `TXN-${Date.now().toString().slice(-6)}`,
        },
      });

      if (dto.invoiceId) {
        const invoice = await tx.rentInvoice.findUnique({
          where: { id: dto.invoiceId },
          include: { payments: true },
        });
        if (invoice) {
          const totalPaid = invoice.payments.reduce((s, p) => s + Number(p.amount), 0);
          if (totalPaid >= Number(invoice.amount)) {
            await tx.rentInvoice.update({
              where: { id: invoice.id },
              data: { status: PaymentStatus.PAID },
            });
          }
        }
      }

      const currentBalance = Number(tenant.balance);
      const nextBalance = Math.max(0, currentBalance - dto.amount);
      await tx.tenant.update({
        where: { id: tenant.id },
        data: { balance: nextBalance },
      });

      return payment;
    });
  }
}
