import { describe, expect, it } from 'vitest';
import { createAdminToken, verifyAdminPassword, verifyAdminToken } from './auth.ts';
import { isValidEmail, sanitizeText, sha256Hex } from './security.ts';

describe('CasCade Official backend security & auth', () => {
  it('sanitizes control characters and angle brackets while capping length', () => {
    expect(sanitizeText('  <script>alert(1)</script>Hello\u0007  ', 20)).toBe('scriptalert(1)/scrip');
    expect(sanitizeText('Great sound!', 50)).toBe('Great sound!');
  });

  it('validates optional contact email addresses', () => {
    expect(isValidEmail('')).toBe(true);
    expect(isValidEmail('mardidravik@gmail.com')).toBe(true);
    expect(isValidEmail('not-an-email')).toBe(false);
  });

  it('verifies admin passwords against SHA-256 hash and signs/verifies HMAC tokens', async () => {
    const hash = await sha256Hex('super-secret-pass');
    expect(await verifyAdminPassword('super-secret-pass', { ADMIN_PASSWORD_HASH: hash })).toBe(true);
    expect(await verifyAdminPassword('wrong-pass', { ADMIN_PASSWORD_HASH: hash })).toBe(false);

    const secret = 'test-hmac-secret-0123456789abcdef';
    const token = await createAdminToken(secret, 120);
    expect(await verifyAdminToken(token, secret)).toBe(true);
    expect(await verifyAdminToken(token, 'different-secret')).toBe(false);
  });
});
