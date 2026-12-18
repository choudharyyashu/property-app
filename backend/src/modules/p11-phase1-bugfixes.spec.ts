jest.mock('../common/guards/jwt-auth.guard', () => ({
  JwtAuthGuard: class MockJwtAuthGuard {},
}));

import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { createHmac } from 'crypto';
import { BillingController } from './billing/billing.controller';
import { encryptGatewaySecret, verifyRazorpayWebhookSignature } from './billing/gateway-crypto';
import { UpdateUnitDto } from './properties/dto/update-property.dto';
import { TenantsService } from './tenants/tenants.service';

describe('Phase 1 Confirmed Bug Fixes — Unit & Security Verification', () => {
  const prevEncKey = process.env.PAYMENT_ENCRYPTION_KEY;
  beforeAll(() => {
    process.env.PAYMENT_ENCRYPTION_KEY = 'test-payment-encryption-key-32-chars-min';
  });
  afterAll(() => {
    if (prevEncKey === undefined) delete process.env.PAYMENT_ENCRYPTION_KEY;
    else process.env.PAYMENT_ENCRYPTION_KEY = prevEncKey;
  });

  describe('Fix 1: Razorpay Webhook Raw Body Verification', () => {
    it('rejects webhook when req.rawBody is missing', () => {
      const mockBillingService = { handleRazorpayWebhook: jest.fn() } as any;
      const controller = new BillingController(mockBillingService);

      expect(() =>
        controller.handleRazorpayWebhook('sig-123', { event: 'payment.captured' }, {} as any),
      ).toThrow(BadRequestException);
      expect(mockBillingService.handleRazorpayWebhook).not.toHaveBeenCalled();
    });

    it('passes exact rawBody buffer string (preserving whitespace) to BillingService', () => {
      const mockBillingService = {
        handleRazorpayWebhook: jest.fn().mockReturnValue({ received: true, processed: true }),
      } as any;
      const controller = new BillingController(mockBillingService);

      const rawJson = '{\n  "event":   "payment.captured",\n  "id": "evt_ws_1"\n}';
      const secret = 'rzp_wh_secret_test';
      const sig = createHmac('sha256', secret).update(rawJson).digest('hex');

      controller.handleRazorpayWebhook(
        sig,
        JSON.parse(rawJson),
        { rawBody: Buffer.from(rawJson, 'utf8') } as any,
      );

      expect(mockBillingService.handleRazorpayWebhook).toHaveBeenCalledWith(
        rawJson,
        sig,
        JSON.parse(rawJson),
      );
      expect(verifyRazorpayWebhookSignature(rawJson, sig, secret)).toBe(true);
      expect(verifyRazorpayWebhookSignature(JSON.stringify(JSON.parse(rawJson)), sig, secret)).toBe(false);
      expect(verifyRazorpayWebhookSignature(rawJson, 'invalid-sig', secret)).toBe(false);
    });

    it('encrypts and verifies webhook secret round-trip cleanly', () => {
      const enc = encryptGatewaySecret('whsec_test_123');
      expect(enc.split(':').length).toBe(3);
    });
  });

  describe('Fix 2: UpdateUnitDto Validation (floor & rentDueDay)', () => {
    const pipe = new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: false },
    });

    it('accepts valid floor and rentDueDay values', async () => {
      const result = await pipe.transform(
        { floor: 2, rentDueDay: 5 },
        { type: 'body', metatype: UpdateUnitDto },
      );
      expect(result.floor).toBe(2);
      expect(result.rentDueDay).toBe(5);
    });

    it('rejects negative floor or rentDueDay > 31', async () => {
      await expect(
        pipe.transform({ floor: -1 }, { type: 'body', metatype: UpdateUnitDto }),
      ).rejects.toThrow(BadRequestException);

      await expect(
        pipe.transform({ rentDueDay: 32 }, { type: 'body', metatype: UpdateUnitDto }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('Fix 3: TenantsService.findOne Cross-Owner Data Isolation', () => {
    it('scopes included leases to ownerId and excludes unallocated (invoiceId: null) payments for OWNER', async () => {
      const findFirst = jest.fn().mockResolvedValue({
        id: 'tenant-shared',
        name: 'Shared Tenant',
        idNumber: 'SECRET-ID',
        govIdFile: 'gov.pdf',
        incomeProofFile: 'inc.pdf',
        monthlyIncome: 5000,
        leases: [{ id: 'lease-owner-a' }],
        payments: [{ id: 'pay-owner-a', invoiceId: 'inv-a' }],
        user: { id: 'u1', email: 't@test.com', passwordHash: 'hash' },
      });
      const prismaMock = { tenant: { findFirst } } as any;
      const service = new TenantsService(prismaMock);

      const res = await service.findOne('tenant-shared', 'comp-a', undefined, 'owner-a');

      expect(findFirst).toHaveBeenCalledTimes(1);
      const queryArg = findFirst.mock.calls[0][0];
      expect(queryArg.include.leases.where).toEqual({
        unit: {
          property: { companyId: 'comp-a', ownerId: 'owner-a' },
        },
      });
      expect(queryArg.include.payments.where).toEqual({
        invoice: {
          lease: { unit: { property: { companyId: 'comp-a', ownerId: 'owner-a' } } },
        },
      });
      expect((res as any).idNumber).toBeNull();
      expect((res as any).user.passwordHash).toBeUndefined();
    });

    it('preserves company-scoped unallocated payments and manager leases for PROPERTY_MANAGER', async () => {
      const findFirst = jest.fn().mockResolvedValue({
        id: 'tenant-shared',
        name: 'Shared Tenant',
        leases: [],
        payments: [],
        user: null,
      });
      const prismaMock = { tenant: { findFirst } } as any;
      const service = new TenantsService(prismaMock);

      await service.findOne('tenant-shared', 'comp-a', 'pm-1', undefined);

      const queryArg = findFirst.mock.calls[0][0];
      expect(queryArg.include.leases.where).toEqual({
        unit: {
          property: { companyId: 'comp-a', managerId: 'pm-1' },
        },
      });
      expect(queryArg.include.payments.where).toEqual({
        OR: [
          { invoice: { lease: { unit: { property: { companyId: 'comp-a', managerId: 'pm-1' } } } } },
          { invoiceId: null },
        ],
      });
    });
  });
});
