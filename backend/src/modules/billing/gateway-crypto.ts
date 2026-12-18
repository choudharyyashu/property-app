import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, timingSafeEqual } from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const INSECURE_GATEWAY_KEYS = new Set([
  'whatslandlord-dev-gateway-encryption-key',
  'your_payment_encryption_key_here',
  'changeme',
  'secret',
]);

function resolveEncryptionKey(): Buffer {
  const rawSecret = process.env.PAYMENT_ENCRYPTION_KEY?.trim() || '';
  if (!rawSecret) {
    throw new Error(
      'PAYMENT_ENCRYPTION_KEY environment variable is required for payment gateway encryption.',
    );
  }
  if (rawSecret.length < 32 || INSECURE_GATEWAY_KEYS.has(rawSecret)) {
    throw new Error(
      'PAYMENT_ENCRYPTION_KEY must be at least 32 characters and must not use a placeholder value.',
    );
  }
  return createHash('sha256').update(rawSecret).digest();
}

/**
 * Encrypts a gateway secret (keySecret / webhookSecret) using AES-256-GCM.
 */
export function encryptGatewaySecret(plaintext: string): string {
  const iv = randomBytes(12);
  const key = resolveEncryptionKey();
  const cipher = createCipheriv(ALGORITHM, key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted.toString('hex')}`;
}

/**
 * Decrypts a stored AES-256-GCM gateway secret.
 */
export function decryptGatewaySecret(ciphertext: string): string {
  const parts = String(ciphertext || '').split(':');
  if (parts.length !== 3) {
    throw new Error('Invalid encrypted gateway secret format');
  }
  const [ivHex, authTagHex, encryptedHex] = parts;
  const iv = Buffer.from(ivHex, 'hex');
  const authTag = Buffer.from(authTagHex, 'hex');
  const encrypted = Buffer.from(encryptedHex, 'hex');
  const key = resolveEncryptionKey();
  const decipher = createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(authTag);
  return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString('utf8');
}

/**
 * Verifies Razorpay Checkout signature: HMAC-SHA256(orderId + "|" + paymentId, keySecret).
 */
export function verifyRazorpayCheckoutSignature(
  razorpayOrderId: string,
  razorpayPaymentId: string,
  razorpaySignature: string,
  keySecret: string,
): boolean {
  const expected = createHmac('sha256', keySecret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest('hex');
  const expectedBuf = Buffer.from(expected, 'utf8');
  const actualBuf = Buffer.from(String(razorpaySignature || '').trim(), 'utf8');
  if (expectedBuf.length !== actualBuf.length) {
    return false;
  }
  return timingSafeEqual(expectedBuf, actualBuf);
}

/**
 * Verifies Razorpay Webhook signature against raw request body or serialized JSON.
 */
export function verifyRazorpayWebhookSignature(
  rawBody: string,
  signatureHeader: string,
  webhookSecret: string,
): boolean {
  const expected = createHmac('sha256', webhookSecret).update(rawBody).digest('hex');
  const expectedBuf = Buffer.from(expected, 'utf8');
  const actualBuf = Buffer.from(String(signatureHeader || '').trim(), 'utf8');
  if (expectedBuf.length !== actualBuf.length) {
    return false;
  }
  return timingSafeEqual(expectedBuf, actualBuf);
}
