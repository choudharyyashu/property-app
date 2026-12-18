import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { PaymentStatus } from '@prisma/client';
import { BillingService } from './billing/billing.service';
import { encryptGatewaySecret } from './billing/gateway-crypto';

describe('P13 Phase 2A Batch 3 — Tenant Portal Currency & Razorpay Security', () => {
  const prevEncKey = process.env.PAYMENT_ENCRYPTION_KEY;
  let encryptedSecret: string;
  const secret = 'rzp_test_secret_123456';

  beforeAll(() => {
    process.env.PAYMENT_ENCRYPTION_KEY = 'test-payment-encryption-key-32-chars-min';
    encryptedSecret = encryptGatewaySecret(secret);
  });

  afterAll(() => {
    if (prevEncKey === undefined) delete process.env.PAYMENT_ENCRYPTION_KEY;
    else process.env.PAYMENT_ENCRYPTION_KEY = prevEncKey;
  });

  const makePrismaMock = () => ({
    tenant: {
      findFirst: jest.fn(),
      findUnique: jest.fn(),
    },
    lease: {
      findFirst: jest.fn(),
    },
    rentInvoice: {
      findFirst: jest.fn(),
    },
    paymentGatewayConfig: {
      findFirst: jest.fn(),
    },
    paymentGatewayOrder: {
      create: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
    },
    paymentWebhookEvent: {
      findFirst: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
  });

  it('getCheckoutAvailability returns configured INR/USD without secrets and defaults to INR', async () => {
    const prisma = makePrismaMock();
    const service = new BillingService(prisma as any);

    prisma.tenant.findFirst.mockResolvedValue({ id: 'ten-1' });
    prisma.lease.findFirst.mockResolvedValue({
      unit: { property: { id: 'prop-1', name: 'Sunset', companyId: 'comp-1', ownerId: 'own-1' } },
    });
    prisma.paymentGatewayConfig.findFirst.mockResolvedValueOnce({
      isEnabled: true,
      keyId: 'rzp_test_key_1',
      keySecretEnc: encryptedSecret,
      currency: 'USD',
    });

    const usdAvail = await service.getCheckoutAvailability('comp-1', { id: 'user-1', role: 'TENANT' });
    expect(usdAvail.onlineEnabled).toBe(true);
    expect(usdAvail.currency).toBe('USD');
    expect(usdAvail.keyId).toBe('rzp_test_key_1');
    expect((usdAvail as any).keySecretEnc).toBeUndefined();

    prisma.paymentGatewayConfig.findFirst.mockResolvedValueOnce(null).mockResolvedValueOnce(null);
    const fallbackAvail = await service.getCheckoutAvailability('comp-1', { id: 'user-1', role: 'TENANT' });
    expect(fallbackAvail.onlineEnabled).toBe(false);
    expect(fallbackAvail.currency).toBe('INR');
  });

  it('createRazorpayOrder rejects invoice not belonging to tenant, already PAID invoice, or over-amount', async () => {
    const prisma = makePrismaMock();
    const service = new BillingService(prisma as any);

    prisma.tenant.findFirst.mockResolvedValue({
      id: 'ten-1',
      name: 'Tenant One',
      email: 't1@example.com',
      phone: '9999999999',
    });

    // 1. Invoice belongs to another tenant
    prisma.rentInvoice.findFirst.mockResolvedValueOnce(null);
    await expect(
      service.createRazorpayOrder(
        { invoiceId: 'inv-other', amount: 1500 },
        'comp-1',
        { id: 'user-1', role: 'TENANT' },
      ),
    ).rejects.toThrow(BadRequestException);

    // 2. Invoice already PAID
    prisma.rentInvoice.findFirst.mockResolvedValueOnce({
      id: 'inv-paid',
      amount: 1500,
      status: PaymentStatus.PAID,
      allocations: [],
      payments: [],
    });
    await expect(
      service.createRazorpayOrder(
        { invoiceId: 'inv-paid', amount: 1500 },
        'comp-1',
        { id: 'user-1', role: 'TENANT' },
      ),
    ).rejects.toThrow('Selected invoice is already paid');

    // 3. Amount exceeds remaining balance
    prisma.rentInvoice.findFirst.mockResolvedValueOnce({
      id: 'inv-open',
      amount: 1500,
      status: PaymentStatus.PENDING,
      allocations: [{ paymentId: 'p1', amount: 500, payment: { status: PaymentStatus.PAID } }],
      payments: [],
    });
    await expect(
      service.createRazorpayOrder(
        { invoiceId: 'inv-open', amount: 1200 },
        'comp-1',
        { id: 'user-1', role: 'TENANT' },
      ),
    ).rejects.toThrow('Payment amount exceeds remaining invoice balance');
  });

  it('createRazorpayOrder rejects client currency mismatch against gateway config', async () => {
    const prisma = makePrismaMock();
    const service = new BillingService(prisma as any);

    prisma.tenant.findFirst.mockResolvedValue({
      id: 'ten-1',
      name: 'Tenant One',
      email: 't1@example.com',
      phone: '9999999999',
    });
    prisma.lease.findFirst.mockResolvedValue({
      unit: { property: { id: 'prop-1', name: 'Sunset', companyId: 'comp-1', ownerId: 'own-1' } },
    });
    prisma.paymentGatewayConfig.findFirst.mockResolvedValue({
      isEnabled: true,
      keyId: 'rzp_test_key_1',
      keySecretEnc: encryptedSecret,
      currency: 'INR',
    });

    await expect(
      service.createRazorpayOrder(
        { amount: 1500, currency: 'USD' },
        'comp-1',
        { id: 'user-1', role: 'TENANT' },
      ),
    ).rejects.toThrow('Currency mismatch: gateway is configured for INR');
  });

  it('verifyRazorpayPayment blocks TENANT verifying another tenant order and rejects invalid signature', async () => {
    const prisma = makePrismaMock();
    const service = new BillingService(prisma as any);

    prisma.paymentGatewayOrder.findFirst.mockResolvedValueOnce({
      id: 'ord-1',
      companyId: 'comp-1',
      ownerId: 'own-1',
      tenantId: 'ten-other',
      status: 'CREATED',
    });
    prisma.tenant.findFirst.mockResolvedValueOnce({ id: 'ten-1' });

    await expect(
      service.verifyRazorpayPayment(
        {
          razorpayOrderId: 'order_123',
          razorpayPaymentId: 'pay_123',
          razorpaySignature: 'bad_sig',
        },
        'comp-1',
        { id: 'user-1', role: 'TENANT' },
      ),
    ).rejects.toThrow(ForbiddenException);

    // Same tenant, invalid signature -> marks FAILED & throws BadRequestException
    prisma.paymentGatewayOrder.findFirst.mockResolvedValueOnce({
      id: 'ord-2',
      companyId: 'comp-1',
      ownerId: 'own-1',
      tenantId: 'ten-1',
      status: 'CREATED',
    });
    prisma.tenant.findFirst.mockResolvedValueOnce({ id: 'ten-1' });
    prisma.paymentGatewayConfig.findFirst.mockResolvedValueOnce({
      companyId: 'comp-1',
      ownerId: 'own-1',
      keySecretEnc: encryptedSecret,
    });

    await expect(
      service.verifyRazorpayPayment(
        {
          razorpayOrderId: 'order_123',
          razorpayPaymentId: 'pay_123',
          razorpaySignature: 'invalid_sig',
        },
        'comp-1',
        { id: 'user-1', role: 'TENANT' },
      ),
    ).rejects.toThrow(BadRequestException);
    expect(prisma.paymentGatewayOrder.update).toHaveBeenCalledWith({
      where: { id: 'ord-2' },
      data: { status: 'FAILED', failureReason: 'Invalid Razorpay signature' },
    });
  });

  it('handleRazorpayWebhook handles duplicate events idempotently', async () => {
    const prisma = makePrismaMock();
    const service = new BillingService(prisma as any);

    prisma.paymentWebhookEvent.findFirst.mockResolvedValueOnce({
      id: 'evt-1',
      status: 'PROCESSED',
    });

    const result = await service.handleRazorpayWebhook(
      '{"id":"evt_dup"}',
      'sig',
      { id: 'evt_dup', event: 'payment.captured' },
    );
    expect(result).toEqual({ received: true, duplicate: true });
  });
});
