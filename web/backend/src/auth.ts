import { constantTimeEqual, sha256Hex } from './security.ts';

export interface AdminEnv {
  ADMIN_PASSWORD_HASH?: string;
  ADMIN_PASSWORD?: string;
  ADMIN_TOKEN_SECRET?: string;
}

const encoder = new TextEncoder();

function base64UrlEncode(data: Uint8Array): string {
  let binary = '';
  for (const byte of data) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlDecode(str: string): Uint8Array<ArrayBuffer> {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const binary = atob(padded);
  const buffer = new ArrayBuffer(binary.length);
  const out = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i += 1) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify'],
  );
}

export async function verifyAdminPassword(password: string, env: AdminEnv): Promise<boolean> {
  if (!password) return false;
  const candidateHash = await sha256Hex(password);
  const configuredHash = env.ADMIN_PASSWORD_HASH?.trim().toLowerCase();
  if (configuredHash && /^[a-f0-9]{64}$/.test(configuredHash)) {
    return constantTimeEqual(candidateHash, configuredHash);
  }
  const plainFallback = env.ADMIN_PASSWORD?.trim();
  if (plainFallback) {
    const expectedHash = await sha256Hex(plainFallback);
    return constantTimeEqual(candidateHash, expectedHash);
  }
  return false;
}

export async function createAdminToken(secret: string, ttlSeconds = 60 * 60 * 8): Promise<string> {
  const payloadJson = JSON.stringify({
    role: 'admin',
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  });
  const payloadB64 = base64UrlEncode(encoder.encode(payloadJson));
  const key = await importHmacKey(secret);
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(payloadB64)));
  return `${payloadB64}.${base64UrlEncode(sig)}`;
}

export async function verifyAdminToken(token: string | null, secret?: string): Promise<boolean> {
  if (!token || !secret) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payloadB64, sigB64] = parts;
  try {
    const key = await importHmacKey(secret);
    const sigBytes = base64UrlDecode(sigB64);
    const valid = await crypto.subtle.verify('HMAC', key, sigBytes, encoder.encode(payloadB64));
    if (!valid) return false;
    const payloadText = new TextDecoder().decode(base64UrlDecode(payloadB64));
    const parsed = JSON.parse(payloadText) as { role?: string; exp?: number };
    return parsed.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}

export function extractBearerToken(request: Request): string | null {
  const header = request.headers.get('authorization');
  if (!header) return null;
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : null;
}
