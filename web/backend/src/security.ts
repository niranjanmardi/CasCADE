const encoder = new TextEncoder();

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

export async function sha256Hex(input: string): Promise<string> {
  const bytes = await crypto.subtle.digest('SHA-256', encoder.encode(input));
  return Array.from(new Uint8Array(bytes))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function hashClientIp(request: Request, salt: string): Promise<string> {
  const ip =
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown';
  return (await sha256Hex(`${salt}:${ip}`)).slice(0, 32);
}

export async function checkRateLimit(
  db: D1Database,
  bucketKey: string,
  limit: number,
  windowSeconds: number,
): Promise<boolean> {
  const nowSec = Math.floor(Date.now() / 1000);
  const existing = await db
    .prepare('SELECT window_start, request_count FROM rate_limits WHERE bucket_key = ?')
    .bind(bucketKey)
    .first<{ window_start: number; request_count: number }>();

  if (!existing || nowSec - existing.window_start >= windowSeconds) {
    await db
      .prepare(
        `INSERT INTO rate_limits (bucket_key, window_start, request_count)
         VALUES (?, ?, 1)
         ON CONFLICT(bucket_key) DO UPDATE SET window_start = excluded.window_start, request_count = 1`,
      )
      .bind(bucketKey, nowSec)
      .run();
    return true;
  }

  if (existing.request_count >= limit) {
    return false;
  }

  await db
    .prepare('UPDATE rate_limits SET request_count = request_count + 1 WHERE bucket_key = ?')
    .bind(bucketKey)
    .run();
  return true;
}
