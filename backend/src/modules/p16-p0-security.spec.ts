import { validateConfig } from '../config/app.config';
import { decryptGatewaySecret, encryptGatewaySecret } from './billing/gateway-crypto';

describe('P16 P0 Security — Gateway Encryption Key Enforcement', () => {
  const origPaymentKey = process.env.PAYMENT_ENCRYPTION_KEY;
  const origJwtSecret = process.env.JWT_SECRET;

  afterEach(() => {
    if (origPaymentKey === undefined) delete process.env.PAYMENT_ENCRYPTION_KEY;
    else process.env.PAYMENT_ENCRYPTION_KEY = origPaymentKey;

    if (origJwtSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = origJwtSecret;
  });

  it('throws when PAYMENT_ENCRYPTION_KEY is missing and does not fall back to JWT_SECRET or hardcoded key', () => {
    delete process.env.PAYMENT_ENCRYPTION_KEY;
    process.env.JWT_SECRET = 'some-jwt-secret-that-must-not-be-used-for-gateway-key';

    expect(() => encryptGatewaySecret('rzp_secret_abc')).toThrow(
      'PAYMENT_ENCRYPTION_KEY environment variable is required',
    );
  });

  it('rejects weak or placeholder PAYMENT_ENCRYPTION_KEY', () => {
    process.env.PAYMENT_ENCRYPTION_KEY = 'whatslandlord-dev-gateway-encryption-key';
    expect(() => encryptGatewaySecret('rzp_secret_abc')).toThrow(
      'PAYMENT_ENCRYPTION_KEY must be at least 32 characters',
    );

    process.env.PAYMENT_ENCRYPTION_KEY = 'short-key';
    expect(() => encryptGatewaySecret('rzp_secret_abc')).toThrow(
      'PAYMENT_ENCRYPTION_KEY must be at least 32 characters',
    );
  });

  it('encrypts and decrypts AES-256-GCM records cleanly with valid 32+ char PAYMENT_ENCRYPTION_KEY', () => {
    process.env.PAYMENT_ENCRYPTION_KEY = 'prod-strong-gateway-encryption-key-32-bytes!';
    const ciphertext = encryptGatewaySecret('rzp_live_secret_xyz');
    expect(ciphertext.split(':')).toHaveLength(3);
    expect(decryptGatewaySecret(ciphertext)).toBe('rzp_live_secret_xyz');
  });

  it('validateConfig requires strong PAYMENT_ENCRYPTION_KEY in production', () => {
    expect(() =>
      validateConfig({
        DATABASE_URL: 'mysql://user:pass@localhost:3306/db',
        JWT_ACCESS_SECRET: 'test_secret_at_least_32_characters_long_123456',
        NODE_ENV: 'production',
        CORS_ORIGINS: 'https://app.whatslandlord.com',
      }),
    ).toThrow('Missing required environment variable: PAYMENT_ENCRYPTION_KEY');

    expect(() =>
      validateConfig({
        DATABASE_URL: 'mysql://user:pass@localhost:3306/db',
        JWT_ACCESS_SECRET: 'test_secret_at_least_32_characters_long_123456',
        NODE_ENV: 'production',
        CORS_ORIGINS: 'https://app.whatslandlord.com',
        PAYMENT_ENCRYPTION_KEY: 'prod-strong-gateway-encryption-key-32-bytes!',
      }),
    ).not.toThrow();
  });
});
