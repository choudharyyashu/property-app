import { BadRequestException } from '@nestjs/common';
import { PaymentMethod, PaymentStatus } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';
import { BillingService } from './billing.service';

type TestLease = { id: string; tenantId: string };
type TestInvoice = {
  id: string;
  leaseId: string;
  invoiceNo: string;
  amount: number;
  dueDate: Date;
  status: PaymentStatus;
  createdAt: Date;
};
type TestPayment = {
  id: string;
  tenantId: string;
  invoiceId: string | null;
  amount: number;
  paidDate: Date;
  status: PaymentStatus;
  method: PaymentMethod;
  referenceNo: string | null;
};
type TestAllocation = { id: string; paymentId: string; invoiceId: string; amount: number };

class FinancialStore {
  readonly tenant = { id: 'tenant-1', name: 'Test Tenant', userId: 'user-1', balance: 0 };
  readonly leases: TestLease[] = [{ id: 'lease-1', tenantId: 'tenant-1' }];
  readonly invoices: TestInvoice[] = [];
  readonly payments: TestPayment[] = [];
  readonly allocations: TestAllocation[] = [];
  readonly lockCount = { tenants: 0, invoices: 0 };
  private nextId = 100;
  private transactionTail: Promise<void> = Promise.resolve();
  readonly prisma: unknown;

  constructor() {
    const tx = {
      tenant: {
        findFirst: jest.fn(async () => this.tenant),
        update: jest.fn(async ({ data }: { data: { balance: number } }) => {
          this.tenant.balance = Number(data.balance);
          return this.tenant;
        }),
      },
      lease: {
        findFirst: jest.fn(
          async ({ where }: { where: { id?: string } }) =>
            this.leases.find((lease) => !where.id || lease.id === where.id) || null,
        ),
      },
      rentInvoice: {
        findMany: jest.fn(async (args: { include?: { lease?: unknown } }) => {
          if (args.include?.lease) {
            return this.invoices.map((invoice) => this.invoiceForApi(invoice));
          }
          return this.invoices.map((invoice) => this.invoiceForLedger(invoice));
        }),
        findFirst: jest.fn(
          async ({ where, select }: { where: { id: string }; select?: unknown }) => {
            const invoice = this.invoices.find((item) => item.id === where.id);
            if (!invoice) return null;
            const lease = this.leases.find((item) => item.id === invoice.leaseId);
            if (select) return { id: invoice.id, lease: { tenantId: lease?.tenantId } };
            return {
              ...invoice,
              lease: { tenantId: lease?.tenantId },
              payments: this.payments.filter(
                (payment) =>
                  payment.invoiceId === invoice.id && payment.status === PaymentStatus.PAID,
              ),
              allocations: this.allocations
                .filter((allocation) => allocation.invoiceId === invoice.id)
                .map((allocation) => ({
                  ...allocation,
                  payment: this.payments.find((payment) => payment.id === allocation.paymentId),
                })),
            };
          },
        ),
        findUnique: jest.fn(
          async ({ where }: { where: { invoiceNo: string } }) =>
            this.invoices.find((invoice) => invoice.invoiceNo === where.invoiceNo) || null,
        ),
        findUniqueOrThrow: jest.fn(async ({ where }: { where: { id: string } }) => {
          const invoice = this.invoices.find((item) => item.id === where.id);
          if (!invoice) throw new Error('Invoice not found');
          return { ...invoice };
        }),
        create: jest.fn(async ({ data }: { data: Omit<TestInvoice, 'id' | 'createdAt'> }) => {
          const invoice: TestInvoice = {
            ...data,
            id: `invoice-${this.nextId++}`,
            createdAt: new Date('2026-01-01T00:00:00.000Z'),
          };
          this.invoices.push(invoice);
          return { ...invoice };
        }),
        update: jest.fn(
          async ({ where, data }: { where: { id: string }; data: Partial<TestInvoice> }) => {
            const invoice = this.invoices.find((item) => item.id === where.id);
            if (!invoice) throw new Error('Invoice not found');
            Object.assign(invoice, data);
            return { ...invoice };
          },
        ),
        delete: jest.fn(async ({ where }: { where: { id: string } }) => {
          const index = this.invoices.findIndex((item) => item.id === where.id);
          if (index < 0) throw new Error('Invoice not found');
          return this.invoices.splice(index, 1)[0];
        }),
      },
      rentPayment: {
        findMany: jest.fn(async (args: { include?: { tenant?: unknown } }) => {
          if (args.include?.tenant) {
            return this.payments.map((payment) => this.paymentForApi(payment));
          }
          return this.payments
            .filter((payment) => payment.status === PaymentStatus.PAID)
            .map((payment) => ({
              ...payment,
              allocations: this.allocations.filter(
                (allocation) => allocation.paymentId === payment.id,
              ),
            }));
        }),
        findFirst: jest.fn(
          async ({ where }: { where: { referenceNo?: string } }) =>
            this.payments.find((payment) => payment.referenceNo === where.referenceNo) || null,
        ),
        create: jest.fn(async ({ data }: { data: Omit<TestPayment, 'id' | 'paidDate'> }) => {
          const payment: TestPayment = {
            ...data,
            id: `payment-${this.nextId++}`,
            paidDate: new Date('2026-01-01T00:00:00.000Z'),
          };
          this.payments.push(payment);
          return { ...payment };
        }),
      },
      rentPaymentAllocation: {
        create: jest.fn(async ({ data }: { data: Omit<TestAllocation, 'id'> }) => {
          const allocation = { ...data, id: `allocation-${this.nextId++}` };
          this.allocations.push(allocation);
          return allocation;
        }),
        aggregate: jest.fn(async ({ where }: { where: { paymentId: string } }) => ({
          _sum: {
            amount: this.allocations
              .filter((allocation) => allocation.paymentId === where.paymentId)
              .reduce((sum, allocation) => sum + allocation.amount, 0),
          },
        })),
      },
      $queryRaw: jest.fn(async (query: TemplateStringsArray) => {
        const sql = query.join(' ');
        if (sql.includes('FROM tenants')) this.lockCount.tenants++;
        if (sql.includes('FROM rent_invoices')) this.lockCount.invoices++;
        return [];
      }),
    };

    this.prisma = {
      ...tx,
      $transaction: async <T>(callback: (transaction: typeof tx) => Promise<T>): Promise<T> => {
        const previous = this.transactionTail;
        let release!: () => void;
        this.transactionTail = new Promise<void>((resolve) => {
          release = resolve;
        });
        await previous;
        try {
          return await callback(tx);
        } finally {
          release();
        }
      },
    };
  }

  addInvoice(id: string, amount: number, dueDate = new Date('2026-01-01T00:00:00.000Z')) {
    this.invoices.push({
      id,
      leaseId: 'lease-1',
      invoiceNo: id.toUpperCase(),
      amount,
      dueDate,
      status: PaymentStatus.PENDING,
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
    });
  }

  private invoiceForLedger(invoice: TestInvoice) {
    return {
      ...invoice,
      allocations: this.allocations
        .filter((allocation) => allocation.invoiceId === invoice.id)
        .map((allocation) => ({
          ...allocation,
          payment: {
            status:
              this.payments.find((payment) => payment.id === allocation.paymentId)?.status ||
              PaymentStatus.PAID,
          },
        })),
      payments: this.payments
        .filter(
          (payment) => payment.invoiceId === invoice.id && payment.status === PaymentStatus.PAID,
        )
        .map((payment) => ({ id: payment.id, amount: payment.amount })),
    };
  }

  private invoiceForApi(invoice: TestInvoice) {
    return {
      ...this.invoiceForLedger(invoice),
      lease: {
        tenantId: 'tenant-1',
        tenant: { name: this.tenant.name },
        unit: { unitNumber: '1A', property: { name: 'Property' } },
      },
    };
  }

  private paymentForApi(payment: TestPayment) {
    return {
      ...payment,
      tenant: { name: this.tenant.name },
      invoice: payment.invoiceId
        ? {
            invoiceNo: this.invoices.find((invoice) => invoice.id === payment.invoiceId)?.invoiceNo,
          }
        : null,
    };
  }
}

describe('BillingService financial integrity', () => {
  let store: FinancialStore;
  let service: BillingService;

  beforeEach(() => {
    store = new FinancialStore();
    service = new BillingService(store.prisma as unknown as PrismaService);
  });

  const record = (amount: number, invoiceId?: string, referenceNo = `REF-${amount}`) =>
    service.recordPayment({
      tenantId: 'tenant-1',
      ...(invoiceId ? { invoiceId } : {}),
      amount,
      referenceNo,
      method: PaymentMethod.ACH_BANK_TRANSFER,
    });

  it('creates invoices transactionally and updates the tenant balance', async () => {
    const invoice = await service.createInvoice({
      leaseId: 'lease-1',
      invoiceNo: 'INV-NEW',
      amount: 120.25,
      dueDate: '2026-01-01',
    });

    expect(invoice.amount).toBe(120.25);
    expect(store.tenant.balance).toBe(120.25);
  });

  it('rejects positive monetary inputs that round to zero cents', async () => {
    await expect(
      service.createInvoice({
        leaseId: 'lease-1',
        amount: 0.004,
        dueDate: '2026-01-01',
      }),
    ).rejects.toThrow(BadRequestException);
    await expect(record(0.004, undefined, 'REF-ZERO-CENTS')).rejects.toThrow(
      BadRequestException,
    );
    expect(store.payments).toHaveLength(0);
  });

  it('records partial and full payments without double-counting', async () => {
    store.addInvoice('invoice-1', 100);

    const partial = await record(30, 'invoice-1', 'REF-PARTIAL');
    expect(partial.appliedToBalance).toBe(30);
    expect(store.tenant.balance).toBe(70);
    expect(store.invoices[0].status).toBe(PaymentStatus.PENDING);

    const final = await record(70, 'invoice-1', 'REF-FINAL');
    expect(final.appliedToBalance).toBe(70);
    expect(store.tenant.balance).toBe(0);
    expect(store.invoices[0].status).toBe(PaymentStatus.PAID);
    expect(store.allocations.reduce((sum, allocation) => sum + allocation.amount, 0)).toBe(100);
  });

  it('rejects explicit invoice overpayments and records unlinked overpayments as credit', async () => {
    store.addInvoice('invoice-1', 100);
    await expect(record(101, 'invoice-1', 'REF-TOO-MUCH')).rejects.toThrow(BadRequestException);
    expect(store.payments).toHaveLength(0);

    const payment = await record(120, undefined, 'REF-CREDIT');
    expect(payment.appliedToBalance).toBe(100);
    expect(payment.creditBalance).toBe(20);
    expect(store.tenant.balance).toBe(0);
  });

  it('applies previously recorded credit to a later invoice without changing the receipt', async () => {
    const receipt = await record(100, undefined, 'REF-EARLY-CREDIT');
    const invoice = await service.createInvoice({
      leaseId: 'lease-1',
      invoiceNo: 'INV-LATER',
      amount: 75,
      dueDate: '2026-03-01',
    });

    expect(store.payments).toHaveLength(1);
    expect(store.payments[0].amount).toBe(100);
    expect(receipt.payment.amount).toBe(100);
    expect(store.allocations).toHaveLength(1);
    expect(store.allocations[0]).toEqual(
      expect.objectContaining({ invoiceId: invoice.id, amount: 75 }),
    );
    expect(invoice.status).toBe(PaymentStatus.PAID);
    expect(store.tenant.balance).toBe(0);
  });

  it('allocates unlinked payments FIFO across outstanding invoices', async () => {
    store.addInvoice('invoice-oldest', 40, new Date('2026-01-01T00:00:00.000Z'));
    store.addInvoice('invoice-next', 60, new Date('2026-02-01T00:00:00.000Z'));

    const payment = await record(110, undefined, 'REF-FIFO');
    expect(payment.appliedToBalance).toBe(100);
    expect(payment.creditBalance).toBe(10);
    expect(store.allocations.map(({ invoiceId, amount }) => ({ invoiceId, amount }))).toEqual([
      { invoiceId: 'invoice-oldest', amount: 40 },
      { invoiceId: 'invoice-next', amount: 60 },
    ]);
    expect(store.tenant.balance).toBe(0);
  });

  it('synchronizes invoice updates and deletion while preserving payment history', async () => {
    store.addInvoice('invoice-1', 100);
    await record(30, 'invoice-1', 'REF-UPDATE');

    const updated = await service.updateInvoice('invoice-1', { amount: 120 });
    expect(updated.amount).toBe(120);
    expect(store.tenant.balance).toBe(90);
    await expect(service.updateInvoice('invoice-1', { amount: 20 })).rejects.toThrow(
      BadRequestException,
    );
    await expect(service.deleteInvoice('invoice-1')).rejects.toThrow(BadRequestException);
    expect(store.payments).toHaveLength(1);
    expect(store.payments[0].amount).toBe(30);
  });

  it('reduces tenant balance when an unpaid invoice is deleted', async () => {
    store.addInvoice('invoice-1', 55.25);
    await service.createInvoice({
      leaseId: 'lease-1',
      invoiceNo: 'INV-ANOTHER',
      amount: 20,
      dueDate: '2026-02-01',
    });
    expect(store.tenant.balance).toBe(75.25);

    await service.deleteInvoice('invoice-1');
    expect(store.tenant.balance).toBe(20);
  });

  it('returns the financial API fields consumed by the frontend', async () => {
    store.addInvoice('invoice-1', 100);
    const payment = await record(40, 'invoice-1', 'REF-CONTRACT');
    const invoices = await service.findAllInvoices();
    const payments = await service.findAllPayments();

    expect(invoices[0]).toEqual(
      expect.objectContaining({ paidAmount: 40, balanceDue: 60, status: PaymentStatus.PENDING }),
    );
    expect(payment).toEqual(
      expect.objectContaining({
        payment: expect.objectContaining({
          referenceNo: 'REF-CONTRACT',
          method: PaymentMethod.ACH_BANK_TRANSFER,
          paidDate: expect.any(Date),
        }),
        appliedToBalance: 40,
        creditBalance: 0,
        convenienceFee: 0,
        totalCharged: 40,
      }),
    );
    expect(payments[0]).toEqual(
      expect.objectContaining({
        referenceNo: 'REF-CONTRACT',
        method: PaymentMethod.ACH_BANK_TRANSFER,
        paidDate: expect.any(String),
      }),
    );
  });

  it('serializes concurrent tenant payments through the transaction lock', async () => {
    store.addInvoice('invoice-1', 100);
    const results = await Promise.all([
      record(60, 'invoice-1', 'REF-CONCURRENT-1'),
      record(40, 'invoice-1', 'REF-CONCURRENT-2'),
    ]);

    expect(results).toHaveLength(2);
    expect(store.payments).toHaveLength(2);
    expect(store.lockCount.tenants).toBe(2);
    expect(store.tenant.balance).toBe(0);
    expect(store.invoices[0].status).toBe(PaymentStatus.PAID);
  });
});
