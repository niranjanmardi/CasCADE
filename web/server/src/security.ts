import { createHash, timingSafeEqual } from 'node:crypto';
import type { IncomingMessage } from 'node:http';
import type { QueryableDb } from './db.js';

export function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLength);
}

export function isValidEmail(email: string): boolean {
  if (!email) return true;
  if (email.length > 160) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

export function sha256Hex(input: string): string {
  return createHash('sha256').update(input, 'utf8').digest('hex');
}

export function constantTimeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export function getClientIp(req: IncomingMessage): string {
  const forwarded = req.headers['x-forwarded-for'];
  const firstForwarded = Array.isArray(forwarded) ? forwarded[0] : forwarded?.split(',')[0];
  return (firstForwarded || req.socket.remoteAddress || 'unknown').trim();
}

export function hashClientIp(req: IncomingMessage, salt: string): string {
  return sha256Hex(`${salt}:${getClientIp(req)}`).slice(0, 32);
}

export async function checkRateLimit(
  db: QueryableDb,
  bucketKey: string,
  limit: number,
  windowSeconds: number,
): Promise<boolean> {
  const nowSec = Math.floor(Date.now() / 1000);
  const res = await db.query<{ window_start: number | string; request_count: number }>(
    'SELECT window_start, request_count FROM rate_limits WHERE bucket_key = $1',
    [bucketKey],
  );
  const existing = res.rows[0];

  if (!existing || nowSec - Number(existing.window_start) >= windowSeconds) {
    await db.query(
      `INSERT INTO rate_limits (bucket_key, window_start, request_count)
       VALUES ($1, $2, 1)
       ON CONFLICT (bucket_key) DO UPDATE SET window_start = EXCLUDED.window_start, request_count = 1`,
      [bucketKey, nowSec],
    );
    return true;
  }

  if (existing.request_count >= limit) {
    return false;
  }

  await db.query('UPDATE rate_limits SET request_count = request_count + 1 WHERE bucket_key = $1', [
    bucketKey,
  ]);
  return true;
}
