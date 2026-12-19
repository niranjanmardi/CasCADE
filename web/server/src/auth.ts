import { createHmac, timingSafeEqual } from 'node:crypto';
import type { IncomingMessage } from 'node:http';
import { constantTimeEqual, sha256Hex } from './security.js';

export interface AdminConfig {
  adminPasswordHash?: string;
  adminPassword?: string;
  adminTokenSecret?: string;
}

function base64UrlEncode(buf: Buffer): string {
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlDecode(str: string): Buffer {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  return Buffer.from(padded, 'base64');
}

export function verifyAdminPassword(password: string, config: AdminConfig): boolean {
  if (!password) return false;
  const candidateHash = sha256Hex(password);
  const configuredHash = config.adminPasswordHash?.trim().toLowerCase();
  if (configuredHash && /^[a-f0-9]{64}$/.test(configuredHash)) {
    return constantTimeEqual(candidateHash, configuredHash);
  }
  const plainFallback = config.adminPassword?.trim();
  if (plainFallback) {
    return constantTimeEqual(candidateHash, sha256Hex(plainFallback));
  }
  return false;
}

export function createAdminToken(secret: string, ttlSeconds = 60 * 60 * 8): string {
  const payloadJson = JSON.stringify({
    role: 'admin',
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  });
  const payloadB64 = base64UrlEncode(Buffer.from(payloadJson, 'utf8'));
  const sig = createHmac('sha256', secret).update(payloadB64).digest();
  return `${payloadB64}.${base64UrlEncode(sig)}`;
}

export function verifyAdminToken(token: string | null, secret?: string): boolean {
  if (!token || !secret) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payloadB64, sigB64] = parts;
  try {
    const expectedSig = createHmac('sha256', secret).update(payloadB64).digest();
    const providedSig = base64UrlDecode(sigB64);
    if (expectedSig.length !== providedSig.length) return false;
    if (!timingSafeEqual(expectedSig, providedSig)) return false;

    const parsed = JSON.parse(base64UrlDecode(payloadB64).toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return (
      parsed.role === 'admin' &&
      typeof parsed.exp === 'number' &&
      parsed.exp > Math.floor(Date.now() / 1000)
    );
  } catch {
    return false;
  }
}

export function extractBearerToken(req: IncomingMessage): string | null {
  const header = req.headers.authorization;
  if (!header) return null;
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : null;
}
