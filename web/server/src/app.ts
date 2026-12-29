import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import {
  createAdminToken,
  extractBearerToken,
  verifyAdminPassword,
  verifyAdminToken,
  type AdminConfig,
} from './auth.js';
import type { QueryableDb } from './db.js';
import { checkRateLimit, hashClientIp, isValidEmail, sanitizeText } from './security.js';

export interface ServerConfig extends AdminConfig {
  corsOrigin?: string;
  rateLimitSalt?: string;
}

const MAX_BODY_BYTES = 64 * 1024;

function resolveCorsOrigin(requestOrigin: string | undefined, configuredOrigin: string | undefined): string {
  const raw = (configuredOrigin || '*').trim();
  if (raw === '*') return '*';
  const allowed = raw
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean);
  if (requestOrigin && allowed.includes(requestOrigin)) {
    return requestOrigin;
  }
  return allowed[0] || '*';
}

function writeJson(
  req: IncomingMessage,
  res: ServerResponse,
  config: ServerConfig,
  data: unknown,
  status = 200,
): void {
  const origin = resolveCorsOrigin(
    typeof req.headers.origin === 'string' ? req.headers.origin : undefined,
    config.corsOrigin,
  );
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
    'access-control-allow-origin': origin,
    'access-control-allow-methods': 'GET, POST, PATCH, DELETE, OPTIONS',
    'access-control-allow-headers': 'content-type, authorization',
    vary: 'Origin',
  });
  res.end(JSON.stringify(data));
}

async function readJsonBody<T>(req: IncomingMessage): Promise<T | null> {
  return new Promise((resolve) => {
    const chunks: Buffer[] = [];
    let total = 0;
    let aborted = false;

    req.on('data', (chunk: Buffer) => {
      if (aborted) return;
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        aborted = true;
        resolve(null);
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (aborted) return;
      if (chunks.length === 0) {
        resolve({} as T);
        return;
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')) as T);
      } catch {
        resolve(null);
      }
    });

    req.on('error', () => resolve(null));
  });
}

function normalizeRelease(row: Record<string, unknown>): Record<string, unknown> {
  return {
    ...row,
    id: Number(row.id),
    version_code: Number(row.version_code),
    file_size_bytes: Number(row.file_size_bytes),
    is_published: Number(row.is_published),
    is_latest: Number(row.is_latest),
  };
}

function normalizeReview(row: Record<string, unknown>): Record<string, unknown> {
  return {
    ...row,
    id: Number(row.id),
    rating: Number(row.rating),
    helpful_count: Number(row.helpful_count ?? 0),
    ...(row.report_count !== undefined ? { report_count: Number(row.report_count) } : {}),
  };
}

function requireAdmin(req: IncomingMessage, res: ServerResponse, config: ServerConfig): boolean {
  if (!config.adminTokenSecret?.trim()) {
    writeJson(
      req,
      res,
      config,
      { error: 'Admin authentication is not configured on this deployment.' },
      503,
    );
    return false;
  }
  const ok = verifyAdminToken(extractBearerToken(req), config.adminTokenSecret);
  if (!ok) {
    writeJson(req, res, config, { error: 'Unauthorized administrator session.' }, 401);
    return false;
  }
  return true;
}

export function createApiHttpServer(db: QueryableDb, config: ServerConfig): Server {
  return createServer(async (req, res) => {
    const method = (req.method || 'GET').toUpperCase();
    const requestUrl = new URL(req.url || '/', 'http://localhost');
    const path = requestUrl.pathname.replace(/\/+$/, '') || '/';
    const salt = config.rateLimitSalt || 'cascade-official-salt';

    if (method === 'OPTIONS') {
      const origin = resolveCorsOrigin(
        typeof req.headers.origin === 'string' ? req.headers.origin : undefined,
        config.corsOrigin,
      );
      res.writeHead(204, {
        'access-control-allow-origin': origin,
        'access-control-allow-methods': 'GET, POST, PATCH, DELETE, OPTIONS',
        'access-control-allow-headers': 'content-type, authorization',
        'access-control-max-age': '86400',
        vary: 'Origin',
      });
      res.end();
      return;
    }

    try {
      if (method === 'GET' && path === '/api/health') {
        await db.query('SELECT 1');
        writeJson(req, res, config, {
          ok: true,
          service: 'cascade-official-api',
          database: 'postgresql',
        });
        return;
      }

      // ---- Releases & Downloads ----
      if (method === 'GET' && path === '/api/releases') {
        const result = await db.query<Record<string, unknown>>(
          `SELECT id, version, version_code, platform, architecture, package_name,
                  apk_filename, apk_url, file_size_bytes, sha256_checksum, release_notes,
                  release_date, is_published, is_latest
           FROM releases
           WHERE is_published = 1
           ORDER BY is_latest DESC, version_code DESC, id DESC`,
        );
        writeJson(req, res, config, { releases: result.rows.map(normalizeRelease) });
        return;
      }

      if (method === 'GET' && path === '/api/releases/latest') {
        const result = await db.query<Record<string, unknown>>(
          `SELECT id, version, version_code, platform, architecture, package_name,
                  apk_filename, apk_url, file_size_bytes, sha256_checksum, release_notes,
                  release_date, is_published, is_latest
           FROM releases
           WHERE is_published = 1
           ORDER BY is_latest DESC, version_code DESC
           LIMIT 1`,
        );
        if (!result.rows[0]) {
          writeJson(req, res, config, { error: 'No published release available.' }, 404);
          return;
        }
        writeJson(req, res, config, { release: normalizeRelease(result.rows[0]) });
        return;
      }

      if (method === 'GET' && path === '/api/downloads/stats') {
        const totals = await db.query<{ total_clicks: number | string; total_downloads: number | string }>(
          `SELECT
             COALESCE(SUM(CASE WHEN event_type = 'click' THEN 1 ELSE 0 END), 0) AS total_clicks,
             COALESCE(SUM(CASE WHEN event_type = 'success' THEN 1 ELSE 0 END), 0) AS total_downloads
           FROM download_events`,
        );

        const byVersion = await db.query<{
          version: string;
          clicks: number | string;
          downloads: number | string;
        }>(
          `SELECT version,
                  COALESCE(SUM(CASE WHEN event_type = 'click' THEN 1 ELSE 0 END), 0) AS clicks,
                  COALESCE(SUM(CASE WHEN event_type = 'success' THEN 1 ELSE 0 END), 0) AS downloads
           FROM download_events
           GROUP BY version`,
        );

        const formattedByVersion = byVersion.rows
          .map((row) => ({
            version: row.version,
            clicks: Number(row.clicks),
            downloads: Number(row.downloads),
          }))
          .sort((a, b) => b.downloads - a.downloads || b.clicks - a.clicks);

        writeJson(req, res, config, {
          totalClicks: Number(totals.rows[0]?.total_clicks ?? 0),
          totalDownloads: Number(totals.rows[0]?.total_downloads ?? 0),
          byVersion: formattedByVersion,
        });
        return;
      }

      if (method === 'POST' && path === '/api/downloads/track') {
        const body = await readJsonBody<{ version?: string; eventType?: string }>(req);
        if (!body) {
          writeJson(req, res, config, { error: 'Invalid request payload.' }, 400);
          return;
        }

        const version = sanitizeText(body.version || '1.6.0', 24);
        const eventType = body.eventType === 'click' ? 'click' : 'success';
        const ipHash = hashClientIp(req, salt);
        const allowed = await checkRateLimit(db, `dl:${eventType}:${ipHash}`, 30, 600);
        if (!allowed) {
          writeJson(
            req,
            res,
            config,
            { error: 'Too many download requests. Please wait a few minutes.' },
            429,
          );
          return;
        }

        const relRes = await db.query<{ version: string; apk_url: string; apk_filename: string }>(
          'SELECT version, apk_url, apk_filename FROM releases WHERE version = $1 AND is_published = 1',
          [version],
        );
        const release = relRes.rows[0];
        if (!release) {
          writeJson(req, res, config, { error: 'Requested release version was not found.' }, 404);
          return;
        }

        const uaHeader = req.headers['user-agent'];
        const ua = sanitizeText(Array.isArray(uaHeader) ? uaHeader[0] : uaHeader || '', 160);
        const countryHeader = req.headers['cf-ipcountry'];
        const country = sanitizeText(
          Array.isArray(countryHeader) ? countryHeader[0] : countryHeader || '',
          8,
        );

        await db.query(
          'INSERT INTO download_events (version, event_type, user_agent, country) VALUES ($1, $2, $3, $4)',
          [release.version, eventType, ua, country],
        );

        const updated = await db.query<{ total_clicks: number | string; total_downloads: number | string }>(
          `SELECT
             COALESCE(SUM(CASE WHEN event_type = 'click' THEN 1 ELSE 0 END), 0) AS total_clicks,
             COALESCE(SUM(CASE WHEN event_type = 'success' THEN 1 ELSE 0 END), 0) AS total_downloads
           FROM download_events`,
        );

        writeJson(req, res, config, {
          ok: true,
          version: release.version,
          apkUrl: release.apk_url,
          apkFilename: release.apk_filename,
          totalClicks: Number(updated.rows[0]?.total_clicks ?? 0),
          totalDownloads: Number(updated.rows[0]?.total_downloads ?? 0),
        });
        return;
      }

      // ---- Reviews ----
      if (method === 'GET' && path === '/api/reviews') {
        const page = Math.max(1, Number(requestUrl.searchParams.get('page') || '1') || 1);
        const pageSize = Math.min(20, Math.max(1, Number(requestUrl.searchParams.get('limit') || '6') || 6));
        const offset = (page - 1) * pageSize;

        const items = await db.query<Record<string, unknown>>(
          `SELECT id, display_name, rating, title, body, helpful_count, created_at
           FROM reviews
           WHERE status = 'approved'
           ORDER BY created_at DESC, id DESC
           LIMIT $1 OFFSET $2`,
          [pageSize, offset],
        );

        const summary = await db.query<{
          total_approved: number | string;
          average_rating: number | string | null;
          r5: number | string;
          r4: number | string;
          r3: number | string;
          r2: number | string;
          r1: number | string;
        }>(
          `SELECT
             COUNT(*) AS total_approved,
             COALESCE(AVG(rating), 0) AS average_rating,
             COALESCE(SUM(CASE WHEN rating = 5 THEN 1 ELSE 0 END), 0) AS r5,
             COALESCE(SUM(CASE WHEN rating = 4 THEN 1 ELSE 0 END), 0) AS r4,
             COALESCE(SUM(CASE WHEN rating = 3 THEN 1 ELSE 0 END), 0) AS r3,
             COALESCE(SUM(CASE WHEN rating = 2 THEN 1 ELSE 0 END), 0) AS r2,
             COALESCE(SUM(CASE WHEN rating = 1 THEN 1 ELSE 0 END), 0) AS r1
           FROM reviews
           WHERE status = 'approved'`,
        );

        const s = summary.rows[0];
        const avg = Number(s?.average_rating ?? 0);

        writeJson(req, res, config, {
          reviews: items.rows.map(normalizeReview),
          page,
          pageSize,
          totalApproved: Number(s?.total_approved ?? 0),
          averageRating: Number.isFinite(avg) ? Number(avg.toFixed(2)) : 0,
          distribution: {
            5: Number(s?.r5 ?? 0),
            4: Number(s?.r4 ?? 0),
            3: Number(s?.r3 ?? 0),
            2: Number(s?.r2 ?? 0),
            1: Number(s?.r1 ?? 0),
          },
        });
        return;
      }

      if (method === 'POST' && path === '/api/reviews') {
        const body = await readJsonBody<{
          displayName?: string;
          rating?: number;
          title?: string;
          body?: string;
          website?: string;
        }>(req);
        if (!body) {
          writeJson(req, res, config, { error: 'Invalid request payload.' }, 400);
          return;
        }
        if (body.website) {
          writeJson(req, res, config, { error: 'Spam detected.' }, 400);
          return;
        }

        const displayName = sanitizeText(body.displayName, 40);
        const title = sanitizeText(body.title, 90);
        const reviewBody = sanitizeText(body.body, 800);
        const rating = Number(body.rating);

        if (displayName.length < 2) {
          writeJson(req, res, config, { error: 'Display name must be at least 2 characters.' }, 400);
          return;
        }
        if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
          writeJson(req, res, config, { error: 'Rating must be between 1 and 5 stars.' }, 400);
          return;
        }
        if (title.length < 3) {
          writeJson(req, res, config, { error: 'Review title must be at least 3 characters.' }, 400);
          return;
        }
        if (reviewBody.length < 10) {
          writeJson(
            req,
            res,
            config,
            { error: 'Review description must be at least 10 characters.' },
            400,
          );
          return;
        }

        const ipHash = hashClientIp(req, salt);
        const allowed = await checkRateLimit(db, `review:${ipHash}`, 3, 3600);
        if (!allowed) {
          writeJson(
            req,
            res,
            config,
            { error: 'Review submission rate limit reached. Please try again later.' },
            429,
          );
          return;
        }

        await db.query(
          `INSERT INTO reviews (display_name, rating, title, body, status, ip_hash)
           VALUES ($1, $2, $3, $4, 'pending', $5)`,
          [displayName, rating, title, reviewBody, ipHash],
        );

        writeJson(
          req,
          res,
          config,
          {
            ok: true,
            status: 'pending',
            message: 'Thank you! Your review was submitted and is awaiting moderator approval.',
          },
          201,
        );
        return;
      }

      const helpfulMatch = path.match(/^\/api\/reviews\/(\d+)\/helpful$/);
      if (method === 'POST' && helpfulMatch) {
        const id = Number(helpfulMatch[1]);
        const ipHash = hashClientIp(req, salt);
        const allowed = await checkRateLimit(db, `helpful:${id}:${ipHash}`, 1, 86400);
        if (!allowed) {
          writeJson(req, res, config, { error: 'You already marked this review as helpful.' }, 429);
          return;
        }

        const result = await db.query(
          `UPDATE reviews SET helpful_count = helpful_count + 1 WHERE id = $1 AND status = 'approved'`,
          [id],
        );
        if (!result.rowCount) {
          writeJson(req, res, config, { error: 'Review not found.' }, 404);
          return;
        }
        writeJson(req, res, config, { ok: true });
        return;
      }

      const reportMatch = path.match(/^\/api\/reviews\/(\d+)\/report$/);
      if (method === 'POST' && reportMatch) {
        const id = Number(reportMatch[1]);
        const ipHash = hashClientIp(req, salt);
        const allowed = await checkRateLimit(db, `report:${id}:${ipHash}`, 1, 86400);
        if (!allowed) {
          writeJson(req, res, config, { error: 'You already reported this review.' }, 429);
          return;
        }

        const result = await db.query(
          `UPDATE reviews SET report_count = report_count + 1 WHERE id = $1 AND status = 'approved'`,
          [id],
        );
        if (!result.rowCount) {
          writeJson(req, res, config, { error: 'Review not found.' }, 404);
          return;
        }
        writeJson(req, res, config, { ok: true });
        return;
      }

      // ---- Feedback: Bug Reports & Feature Requests ----
      if (method === 'POST' && path === '/api/feedback/bug') {
        const body = await readJsonBody<{
          category?: string;
          title?: string;
          description?: string;
          appVersion?: string;
          contactEmail?: string;
          website?: string;
        }>(req);
        if (!body) {
          writeJson(req, res, config, { error: 'Invalid request payload.' }, 400);
          return;
        }
        if (body.website) {
          writeJson(req, res, config, { error: 'Spam detected.' }, 400);
          return;
        }

        const category = sanitizeText(body.category, 40);
        const title = sanitizeText(body.title, 100);
        const description = sanitizeText(body.description, 1500);
        const appVersion = sanitizeText(body.appVersion || '1.5.0', 24);
        const contactEmail = sanitizeText(body.contactEmail || '', 160);

        if (!category) {
          writeJson(req, res, config, { error: 'Please choose an issue category.' }, 400);
          return;
        }
        if (title.length < 4) {
          writeJson(req, res, config, { error: 'Short title must be at least 4 characters.' }, 400);
          return;
        }
        if (description.length < 15) {
          writeJson(req, res, config, { error: 'Description must be at least 15 characters.' }, 400);
          return;
        }
        if (!isValidEmail(contactEmail)) {
          writeJson(req, res, config, { error: 'Please enter a valid contact email.' }, 400);
          return;
        }

        const ipHash = hashClientIp(req, salt);
        const allowed = await checkRateLimit(db, `bug:${ipHash}`, 5, 3600);
        if (!allowed) {
          writeJson(
            req,
            res,
            config,
            { error: 'Bug report rate limit reached. Please try again later.' },
            429,
          );
          return;
        }

        await db.query(
          `INSERT INTO bug_reports (category, title, description, app_version, contact_email, ip_hash)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [category, title, description, appVersion, contactEmail || null, ipHash],
        );

        writeJson(
          req,
          res,
          config,
          { ok: true, message: 'Bug report logged. Thank you for helping improve CasCade.' },
          201,
        );
        return;
      }

      if (method === 'POST' && path === '/api/feedback/feature') {
        const body = await readJsonBody<{
          title?: string;
          description?: string;
          contactEmail?: string;
          website?: string;
        }>(req);
        if (!body) {
          writeJson(req, res, config, { error: 'Invalid request payload.' }, 400);
          return;
        }
        if (body.website) {
          writeJson(req, res, config, { error: 'Spam detected.' }, 400);
          return;
        }

        const title = sanitizeText(body.title, 100);
        const description = sanitizeText(body.description, 1200);
        const contactEmail = sanitizeText(body.contactEmail || '', 160);

        if (title.length < 4) {
          writeJson(req, res, config, { error: 'Feature title must be at least 4 characters.' }, 400);
          return;
        }
        if (description.length < 12) {
          writeJson(req, res, config, { error: 'Feature details must be at least 12 characters.' }, 400);
          return;
        }
        if (!isValidEmail(contactEmail)) {
          writeJson(req, res, config, { error: 'Please enter a valid contact email.' }, 400);
          return;
        }

        const ipHash = hashClientIp(req, salt);
        const allowed = await checkRateLimit(db, `feature:${ipHash}`, 5, 3600);
        if (!allowed) {
          writeJson(
            req,
            res,
            config,
            { error: 'Feature suggestion rate limit reached. Please try again later.' },
            429,
          );
          return;
        }

        await db.query(
          `INSERT INTO feature_requests (title, description, contact_email, ip_hash)
           VALUES ($1, $2, $3, $4)`,
          [title, description, contactEmail || null, ipHash],
        );

        writeJson(
          req,
          res,
          config,
          { ok: true, message: 'Feature suggestion saved. We review every idea for upcoming releases.' },
          201,
        );
        return;
      }

      if (method === 'POST' && path === '/api/contact') {
        const body = await readJsonBody<{
          name?: string;
          email?: string;
          subject?: string;
          message?: string;
          website?: string;
        }>(req);
        if (!body) {
          writeJson(req, res, config, { error: 'Invalid request payload.' }, 400);
          return;
        }
        if (body.website) {
          writeJson(req, res, config, { error: 'Spam detected.' }, 400);
          return;
        }

        const name = sanitizeText(body.name, 60);
        const email = sanitizeText(body.email, 160);
        const subject = sanitizeText(body.subject, 120);
        const message = sanitizeText(body.message, 1500);

        if (name.length < 2) {
          writeJson(req, res, config, { error: 'Please enter your name (at least 2 characters).' }, 400);
          return;
        }
        if (!email || !isValidEmail(email)) {
          writeJson(req, res, config, { error: 'Please enter a valid email address.' }, 400);
          return;
        }
        if (subject.length < 3) {
          writeJson(req, res, config, { error: 'Please enter a short subject.' }, 400);
          return;
        }
        if (message.length < 10) {
          writeJson(req, res, config, { error: 'Message must be at least 10 characters.' }, 400);
          return;
        }

        const ipHash = hashClientIp(req, salt);
        const allowed = await checkRateLimit(db, `contact:${ipHash}`, 5, 3600);
        if (!allowed) {
          writeJson(
            req,
            res,
            config,
            { error: 'Too many messages sent. Please wait before trying again.' },
            429,
          );
          return;
        }

        await db.query(
          `INSERT INTO contact_messages (name, email, subject, message, ip_hash)
           VALUES ($1, $2, $3, $4, $5)`,
          [name, email, subject, message, ipHash],
        );

        writeJson(
          req,
          res,
          config,
          { ok: true, message: 'Message received. Niranjan will review it shortly.' },
          201,
        );
        return;
      }

      // ---- Admin Endpoints ----
      if (method === 'POST' && path === '/api/admin/login') {
        if (
          !config.adminTokenSecret?.trim() ||
          (!config.adminPasswordHash?.trim() && !config.adminPassword?.trim())
        ) {
          writeJson(req, res, config, { error: 'Admin secrets are not configured on the server.' }, 503);
          return;
        }

        const ipHash = hashClientIp(req, salt);
        const allowed = await checkRateLimit(db, `admin-login:${ipHash}`, 10, 900);
        if (!allowed) {
          writeJson(req, res, config, { error: 'Too many login attempts. Wait 15 minutes.' }, 429);
          return;
        }

        const body = await readJsonBody<{ password?: string }>(req);
        if (!verifyAdminPassword(body?.password ?? '', config)) {
          writeJson(req, res, config, { error: 'Invalid administrator credentials.' }, 401);
          return;
        }

        const token = createAdminToken(config.adminTokenSecret);
        writeJson(req, res, config, { ok: true, token });
        return;
      }

      if (path.startsWith('/api/admin/')) {
        if (!requireAdmin(req, res, config)) return;

        if (method === 'GET' && path === '/api/admin/overview') {
          const downloads = await db.query<{ total_clicks: number | string; total_downloads: number | string }>(
            `SELECT
               COALESCE(SUM(CASE WHEN event_type = 'click' THEN 1 ELSE 0 END), 0) AS total_clicks,
               COALESCE(SUM(CASE WHEN event_type = 'success' THEN 1 ELSE 0 END), 0) AS total_downloads
             FROM download_events`,
          );

          const latest = await db.query<{ version: string; version_code: number }>(
            `SELECT version, version_code
             FROM releases
             WHERE is_published = 1
             ORDER BY is_latest DESC, version_code DESC
             LIMIT 1`,
          );

          const revCounts = await db.query<{
            approved_reviews: number | string;
            pending_reviews: number | string;
            average_rating: number | string | null;
          }>(
            `SELECT
               COALESCE(SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END), 0) AS approved_reviews,
               COALESCE(SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END), 0) AS pending_reviews,
               COALESCE(AVG(CASE WHEN status = 'approved' THEN rating END), 0) AS average_rating
             FROM reviews`,
          );

          const bugCount = await db.query<{ count: number | string }>('SELECT COUNT(*) AS count FROM bug_reports');
          const featCount = await db.query<{ count: number | string }>(
            'SELECT COUNT(*) AS count FROM feature_requests',
          );
          const contactCount = await db.query<{ count: number | string }>(
            'SELECT COUNT(*) AS count FROM contact_messages',
          );

          const avg = Number(revCounts.rows[0]?.average_rating ?? 0);
          writeJson(req, res, config, {
            totalClicks: Number(downloads.rows[0]?.total_clicks ?? 0),
            totalDownloads: Number(downloads.rows[0]?.total_downloads ?? 0),
            latestVersion: latest.rows[0]?.version ?? '1.5.0',
            approvedReviews: Number(revCounts.rows[0]?.approved_reviews ?? 0),
            pendingReviews: Number(revCounts.rows[0]?.pending_reviews ?? 0),
            averageRating: Number.isFinite(avg) ? Number(avg.toFixed(2)) : 0,
            bugReports: Number(bugCount.rows[0]?.count ?? 0),
            featureRequests: Number(featCount.rows[0]?.count ?? 0),
            contactMessages: Number(contactCount.rows[0]?.count ?? 0),
          });
          return;
        }

        if (method === 'GET' && path === '/api/admin/reviews') {
          const result = await db.query<Record<string, unknown>>(
            `SELECT id, display_name, rating, title, body, status, helpful_count, report_count, created_at
             FROM reviews
             ORDER BY CASE status WHEN 'pending' THEN 0 WHEN 'approved' THEN 1 WHEN 'hidden' THEN 2 ELSE 3 END, created_at DESC`,
          );
          writeJson(req, res, config, { reviews: result.rows.map(normalizeReview) });
          return;
        }

        const adminReviewMatch = path.match(/^\/api\/admin\/reviews\/(\d+)$/);
        if (adminReviewMatch) {
          const id = Number(adminReviewMatch[1]);
          if (method === 'PATCH') {
            const body = await readJsonBody<{ status?: string }>(req);
            const status = body?.status;
            if (!status || !['pending', 'approved', 'rejected', 'hidden'].includes(status)) {
              writeJson(req, res, config, { error: 'Invalid review status.' }, 400);
              return;
            }
            await db.query(`UPDATE reviews SET status = $1, moderated_at = NOW() WHERE id = $2`, [
              status,
              id,
            ]);
            writeJson(req, res, config, { ok: true });
            return;
          }
          if (method === 'DELETE') {
            await db.query('DELETE FROM reviews WHERE id = $1', [id]);
            writeJson(req, res, config, { ok: true });
            return;
          }
        }

        if (method === 'GET' && path === '/api/admin/feedback') {
          const bugs = await db.query<Record<string, unknown>>(
            'SELECT id, category, title, description, app_version, contact_email, status, created_at FROM bug_reports ORDER BY created_at DESC',
          );
          const features = await db.query<Record<string, unknown>>(
            'SELECT id, title, description, contact_email, status, created_at FROM feature_requests ORDER BY created_at DESC',
          );
          const messages = await db.query<Record<string, unknown>>(
            'SELECT id, name, email, subject, message, status, created_at FROM contact_messages ORDER BY created_at DESC',
          );
          writeJson(req, res, config, {
            bugs: bugs.rows.map((r) => ({ ...r, id: Number(r.id) })),
            features: features.rows.map((r) => ({ ...r, id: Number(r.id) })),
            messages: messages.rows.map((r) => ({ ...r, id: Number(r.id) })),
          });
          return;
        }

        const contactMatch = path.match(/^\/api\/admin\/contact\/(\d+)$/);
        if (method === 'PATCH' && contactMatch) {
          const id = Number(contactMatch[1]);
          const body = await readJsonBody<{ status?: string }>(req);
          if (!body?.status || !['unread', 'replied', 'archived'].includes(body.status)) {
            writeJson(req, res, config, { error: 'Invalid contact message status.' }, 400);
            return;
          }
          await db.query(`UPDATE contact_messages SET status = $1, updated_at = NOW() WHERE id = $2`, [
            body.status,
            id,
          ]);
          writeJson(req, res, config, { ok: true });
          return;
        }

        const bugMatch = path.match(/^\/api\/admin\/bugs\/(\d+)$/);
        if (method === 'PATCH' && bugMatch) {
          const id = Number(bugMatch[1]);
          const body = await readJsonBody<{ status?: string }>(req);
          if (!body?.status || !['open', 'in_review', 'resolved', 'closed'].includes(body.status)) {
            writeJson(req, res, config, { error: 'Invalid bug status.' }, 400);
            return;
          }
          await db.query(`UPDATE bug_reports SET status = $1, updated_at = NOW() WHERE id = $2`, [
            body.status,
            id,
          ]);
          writeJson(req, res, config, { ok: true });
          return;
        }

        const featureMatch = path.match(/^\/api\/admin\/features\/(\d+)$/);
        if (method === 'PATCH' && featureMatch) {
          const id = Number(featureMatch[1]);
          const body = await readJsonBody<{ status?: string }>(req);
          if (
            !body?.status ||
            !['submitted', 'planned', 'in_development', 'released', 'declined'].includes(body.status)
          ) {
            writeJson(req, res, config, { error: 'Invalid feature request status.' }, 400);
            return;
          }
          await db.query(`UPDATE feature_requests SET status = $1, updated_at = NOW() WHERE id = $2`, [
            body.status,
            id,
          ]);
          writeJson(req, res, config, { ok: true });
          return;
        }

        if (method === 'GET' && path === '/api/admin/releases') {
          const result = await db.query<Record<string, unknown>>(
            'SELECT * FROM releases ORDER BY version_code DESC',
          );
          writeJson(req, res, config, { releases: result.rows.map(normalizeRelease) });
          return;
        }

        if (method === 'POST' && path === '/api/admin/releases') {
          const body = await readJsonBody<{
            version?: string;
            versionCode?: number;
            architecture?: string;
            apkFilename?: string;
            apkUrl?: string;
            fileSizeBytes?: number;
            sha256Checksum?: string;
            releaseNotes?: string;
            releaseDate?: string;
            isPublished?: boolean;
            isLatest?: boolean;
          }>(req);

          const version = sanitizeText(body?.version, 24);
          const versionCode = Number(body?.versionCode);
          const architecture = sanitizeText(body?.architecture || 'arm64-v8a', 32);
          const apkFilename = sanitizeText(body?.apkFilename, 120);
          const apkUrl = sanitizeText(body?.apkUrl, 400);
          const fileSizeBytes = Number(body?.fileSizeBytes);
          const sha256Checksum = sanitizeText(body?.sha256Checksum, 128);
          const releaseNotes = sanitizeText(body?.releaseNotes, 2000);
          const releaseDate = sanitizeText(body?.releaseDate, 24);

          if (!version || !Number.isInteger(versionCode) || !apkUrl || !apkFilename || !sha256Checksum) {
            writeJson(req, res, config, { error: 'Missing required release fields.' }, 400);
            return;
          }

          if (body?.isLatest) {
            await db.query('UPDATE releases SET is_latest = 0');
          }

          await db.query(
            `INSERT INTO releases (
               version, version_code, architecture, apk_filename, apk_url,
               file_size_bytes, sha256_checksum, release_notes, release_date,
               is_published, is_latest
             ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
            [
              version,
              versionCode,
              architecture,
              apkFilename,
              apkUrl,
              Number.isFinite(fileSizeBytes) ? fileSizeBytes : 0,
              sha256Checksum,
              releaseNotes,
              releaseDate || new Date().toISOString().slice(0, 10),
              body?.isPublished === false ? 0 : 1,
              body?.isLatest ? 1 : 0,
            ],
          );

          writeJson(req, res, config, { ok: true }, 201);
          return;
        }

        const releaseMatch = path.match(/^\/api\/admin\/releases\/(\d+)$/);
        if (method === 'PATCH' && releaseMatch) {
          const id = Number(releaseMatch[1]);
          const body = await readJsonBody<{
            apkUrl?: string;
            sha256Checksum?: string;
            releaseNotes?: string;
            isPublished?: boolean;
            isLatest?: boolean;
          }>(req);

          if (body?.isLatest) {
            await db.query('UPDATE releases SET is_latest = 0');
          }

          const existingRes = await db.query<{
            apk_url: string;
            sha256_checksum: string;
            release_notes: string;
            is_published: number;
            is_latest: number;
          }>(
            'SELECT apk_url, sha256_checksum, release_notes, is_published, is_latest FROM releases WHERE id = $1',
            [id],
          );
          const existing = existingRes.rows[0];
          if (!existing) {
            writeJson(req, res, config, { error: 'Release not found.' }, 404);
            return;
          }

          await db.query(
            `UPDATE releases
             SET apk_url = $1, sha256_checksum = $2, release_notes = $3, is_published = $4, is_latest = $5, updated_at = NOW()
             WHERE id = $6`,
            [
              body?.apkUrl !== undefined ? sanitizeText(body.apkUrl, 400) : existing.apk_url,
              body?.sha256Checksum !== undefined
                ? sanitizeText(body.sha256Checksum, 128)
                : existing.sha256_checksum,
              body?.releaseNotes !== undefined
                ? sanitizeText(body.releaseNotes, 2000)
                : existing.release_notes,
              body?.isPublished !== undefined ? (body.isPublished ? 1 : 0) : Number(existing.is_published),
              body?.isLatest !== undefined ? (body.isLatest ? 1 : 0) : Number(existing.is_latest),
              id,
            ],
          );

          writeJson(req, res, config, { ok: true });
          return;
        }
      }

      writeJson(req, res, config, { error: 'API endpoint not found.' }, 404);
    } catch (error) {
      console.error('CasCade API error:', error);
      writeJson(req, res, config, { error: 'Internal server error.' }, 500);
    }
  });
}
