import {
  createAdminToken,
  extractBearerToken,
  verifyAdminPassword,
  verifyAdminToken,
  type AdminEnv,
} from './auth.ts';
import {
  checkRateLimit,
  hashClientIp,
  isValidEmail,
  sanitizeText,
} from './security.ts';

export interface WorkerEnv extends AdminEnv {
  DB: D1Database;
  RATE_LIMIT_SALT?: string;
}

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
    },
  });
}

async function parseJson<T>(request: Request): Promise<T | null> {
  try {
    return (await request.json()) as T;
  } catch {
    return null;
  }
}

async function requireAdmin(request: Request, env: WorkerEnv): Promise<Response | null> {
  if (!env.ADMIN_TOKEN_SECRET?.trim()) {
    return json({ error: 'Admin authentication is not configured on this deployment.' }, 503);
  }
  const ok = await verifyAdminToken(extractBearerToken(request), env.ADMIN_TOKEN_SECRET);
  if (!ok) {
    return json({ error: 'Unauthorized administrator session.' }, 401);
  }
  return null;
}

export async function handleApiRequest(request: Request, env: WorkerEnv): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '') || '/';
  const method = request.method.toUpperCase();
  const salt = env.RATE_LIMIT_SALT || 'cascade-official-salt';

  if (method === 'OPTIONS') {
    return new Response(null, { status: 204 });
  }

  if (method === 'GET' && path === '/api/health') {
    await env.DB.prepare('SELECT 1').first();
    return json({ ok: true, service: 'cascade-official-api' });
  }

  // ---- Releases & Downloads ----
  if (method === 'GET' && path === '/api/releases') {
    const { results } = await env.DB.prepare(
      `SELECT id, version, version_code, platform, architecture, package_name,
              apk_filename, apk_url, file_size_bytes, sha256_checksum, release_notes,
              release_date, is_published, is_latest
       FROM releases
       WHERE is_published = 1
       ORDER BY version_code DESC`,
    ).all();
    return json({ releases: results });
  }

  if (method === 'GET' && path === '/api/releases/latest') {
    const latest = await env.DB.prepare(
      `SELECT id, version, version_code, platform, architecture, package_name,
              apk_filename, apk_url, file_size_bytes, sha256_checksum, release_notes,
              release_date, is_published, is_latest
       FROM releases
       WHERE is_published = 1
       ORDER BY is_latest DESC, version_code DESC
       LIMIT 1`,
    ).first();
    if (!latest) return json({ error: 'No published release available.' }, 404);
    return json({ release: latest });
  }

  if (method === 'GET' && path === '/api/downloads/stats') {
    const totals = await env.DB.prepare(
      `SELECT
         COALESCE(SUM(CASE WHEN event_type = 'click' THEN 1 ELSE 0 END), 0) AS totalClicks,
         COALESCE(SUM(CASE WHEN event_type = 'success' THEN 1 ELSE 0 END), 0) AS totalDownloads
       FROM download_events`,
    ).first<{ totalClicks: number; totalDownloads: number }>();

    const { results: byVersion } = await env.DB.prepare(
      `SELECT version,
              SUM(CASE WHEN event_type = 'click' THEN 1 ELSE 0 END) AS clicks,
              SUM(CASE WHEN event_type = 'success' THEN 1 ELSE 0 END) AS downloads
       FROM download_events
       GROUP BY version
       ORDER BY downloads DESC, clicks DESC`,
    ).all();

    return json({
      totalClicks: totals?.totalClicks ?? 0,
      totalDownloads: totals?.totalDownloads ?? 0,
      byVersion,
    });
  }

  if (method === 'POST' && path === '/api/downloads/track') {
    const body = await parseJson<{ version?: string; eventType?: string }>(request);
    const version = sanitizeText(body?.version || '1.5.0', 24);
    const eventType = body?.eventType === 'click' ? 'click' : 'success';

    const ipHash = await hashClientIp(request, salt);
    const allowed = await checkRateLimit(env.DB, `dl:${eventType}:${ipHash}`, 30, 600);
    if (!allowed) {
      return json({ error: 'Too many download requests. Please wait a few minutes.' }, 429);
    }

    const release = await env.DB.prepare(
      'SELECT version, apk_url, apk_filename FROM releases WHERE version = ? AND is_published = 1',
    )
      .bind(version)
      .first<{ version: string; apk_url: string; apk_filename: string }>();

    if (!release) {
      return json({ error: 'Requested release version was not found.' }, 404);
    }

    const ua = sanitizeText(request.headers.get('user-agent') || '', 160);
    const country = sanitizeText(request.headers.get('cf-ipcountry') || '', 8);

    await env.DB.prepare(
      'INSERT INTO download_events (version, event_type, user_agent, country) VALUES (?, ?, ?, ?)',
    )
      .bind(release.version, eventType, ua, country)
      .run();

    const updated = await env.DB.prepare(
      `SELECT
         COALESCE(SUM(CASE WHEN event_type = 'click' THEN 1 ELSE 0 END), 0) AS totalClicks,
         COALESCE(SUM(CASE WHEN event_type = 'success' THEN 1 ELSE 0 END), 0) AS totalDownloads
       FROM download_events`,
    ).first<{ totalClicks: number; totalDownloads: number }>();

    return json({
      ok: true,
      version: release.version,
      apkUrl: release.apk_url,
      apkFilename: release.apk_filename,
      totalClicks: updated?.totalClicks ?? 0,
      totalDownloads: updated?.totalDownloads ?? 0,
    });
  }

  // ---- Reviews ----
  if (method === 'GET' && path === '/api/reviews') {
    const page = Math.max(1, Number(url.searchParams.get('page') || '1') || 1);
    const pageSize = Math.min(20, Math.max(1, Number(url.searchParams.get('limit') || '6') || 6));
    const offset = (page - 1) * pageSize;

    const { results: items } = await env.DB.prepare(
      `SELECT id, display_name, rating, title, body, helpful_count, created_at
       FROM reviews
       WHERE status = 'approved'
       ORDER BY created_at DESC, id DESC
       LIMIT ? OFFSET ?`,
    )
      .bind(pageSize, offset)
      .all();

    const summary = await env.DB.prepare(
      `SELECT
         COUNT(*) AS totalApproved,
         COALESCE(AVG(rating), 0) AS averageRating,
         SUM(CASE WHEN rating = 5 THEN 1 ELSE 0 END) AS r5,
         SUM(CASE WHEN rating = 4 THEN 1 ELSE 0 END) AS r4,
         SUM(CASE WHEN rating = 3 THEN 1 ELSE 0 END) AS r3,
         SUM(CASE WHEN rating = 2 THEN 1 ELSE 0 END) AS r2,
         SUM(CASE WHEN rating = 1 THEN 1 ELSE 0 END) AS r1
       FROM reviews
       WHERE status = 'approved'`,
    ).first<{
      totalApproved: number;
      averageRating: number;
      r5: number;
      r4: number;
      r3: number;
      r2: number;
      r1: number;
    }>();

    return json({
      reviews: items,
      page,
      pageSize,
      totalApproved: summary?.totalApproved ?? 0,
      averageRating: Number((summary?.averageRating ?? 0).toFixed(2)),
      distribution: {
        5: summary?.r5 ?? 0,
        4: summary?.r4 ?? 0,
        3: summary?.r3 ?? 0,
        2: summary?.r2 ?? 0,
        1: summary?.r1 ?? 0,
      },
    });
  }

  if (method === 'POST' && path === '/api/reviews') {
    const body = await parseJson<{
      displayName?: string;
      rating?: number;
      title?: string;
      body?: string;
      website?: string;
    }>(request);

    if (body?.website) {
      return json({ error: 'Spam detected.' }, 400);
    }

    const displayName = sanitizeText(body?.displayName, 40);
    const title = sanitizeText(body?.title, 90);
    const reviewBody = sanitizeText(body?.body, 800);
    const rating = Number(body?.rating);

    if (displayName.length < 2) return json({ error: 'Display name must be at least 2 characters.' }, 400);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return json({ error: 'Rating must be between 1 and 5 stars.' }, 400);
    }
    if (title.length < 3) return json({ error: 'Review title must be at least 3 characters.' }, 400);
    if (reviewBody.length < 10) return json({ error: 'Review description must be at least 10 characters.' }, 400);

    const ipHash = await hashClientIp(request, salt);
    const allowed = await checkRateLimit(env.DB, `review:${ipHash}`, 3, 3600);
    if (!allowed) {
      return json({ error: 'Review submission rate limit reached. Please try again later.' }, 429);
    }

    await env.DB.prepare(
      `INSERT INTO reviews (display_name, rating, title, body, status, ip_hash)
       VALUES (?, ?, ?, ?, 'pending', ?)`,
    )
      .bind(displayName, rating, title, reviewBody, ipHash)
      .run();

    return json(
      {
        ok: true,
        status: 'pending',
        message: 'Thank you! Your review was submitted and is awaiting moderator approval.',
      },
      201,
    );
  }

  const helpfulMatch = path.match(/^\/api\/reviews\/(\d+)\/helpful$/);
  if (method === 'POST' && helpfulMatch) {
    const id = Number(helpfulMatch[1]);
    const ipHash = await hashClientIp(request, salt);
    const allowed = await checkRateLimit(env.DB, `helpful:${id}:${ipHash}`, 1, 86400);
    if (!allowed) return json({ error: 'You already marked this review as helpful.' }, 429);

    const result = await env.DB.prepare(
      `UPDATE reviews SET helpful_count = helpful_count + 1 WHERE id = ? AND status = 'approved'`,
    )
      .bind(id)
      .run();
    if (!result.meta.changes) return json({ error: 'Review not found.' }, 404);
    return json({ ok: true });
  }

  const reportMatch = path.match(/^\/api\/reviews\/(\d+)\/report$/);
  if (method === 'POST' && reportMatch) {
    const id = Number(reportMatch[1]);
    const ipHash = await hashClientIp(request, salt);
    const allowed = await checkRateLimit(env.DB, `report:${id}:${ipHash}`, 1, 86400);
    if (!allowed) return json({ error: 'You already reported this review.' }, 429);

    const result = await env.DB.prepare(
      `UPDATE reviews SET report_count = report_count + 1 WHERE id = ? AND status = 'approved'`,
    )
      .bind(id)
      .run();
    if (!result.meta.changes) return json({ error: 'Review not found.' }, 404);
    return json({ ok: true });
  }

  // ---- Bug Reports & Feature Requests ----
  if (method === 'POST' && path === '/api/feedback/bug') {
    const body = await parseJson<{
      category?: string;
      title?: string;
      description?: string;
      appVersion?: string;
      contactEmail?: string;
      website?: string;
    }>(request);

    if (body?.website) return json({ error: 'Spam detected.' }, 400);

    const category = sanitizeText(body?.category, 40);
    const title = sanitizeText(body?.title, 100);
    const description = sanitizeText(body?.description, 1500);
    const appVersion = sanitizeText(body?.appVersion || '1.5.0', 24);
    const contactEmail = sanitizeText(body?.contactEmail || '', 160);

    if (!category) return json({ error: 'Please choose an issue category.' }, 400);
    if (title.length < 4) return json({ error: 'Short title must be at least 4 characters.' }, 400);
    if (description.length < 15) return json({ error: 'Description must be at least 15 characters.' }, 400);
    if (!isValidEmail(contactEmail)) return json({ error: 'Please enter a valid contact email.' }, 400);

    const ipHash = await hashClientIp(request, salt);
    const allowed = await checkRateLimit(env.DB, `bug:${ipHash}`, 5, 3600);
    if (!allowed) return json({ error: 'Bug report rate limit reached. Please try again later.' }, 429);

    await env.DB.prepare(
      `INSERT INTO bug_reports (category, title, description, app_version, contact_email, ip_hash)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
      .bind(category, title, description, appVersion, contactEmail || null, ipHash)
      .run();

    return json({ ok: true, message: 'Bug report logged. Thank you for helping improve CasCade.' }, 201);
  }

  if (method === 'POST' && path === '/api/feedback/feature') {
    const body = await parseJson<{
      title?: string;
      description?: string;
      contactEmail?: string;
      website?: string;
    }>(request);

    if (body?.website) return json({ error: 'Spam detected.' }, 400);

    const title = sanitizeText(body?.title, 100);
    const description = sanitizeText(body?.description, 1200);
    const contactEmail = sanitizeText(body?.contactEmail || '', 160);

    if (title.length < 4) return json({ error: 'Feature title must be at least 4 characters.' }, 400);
    if (description.length < 12) return json({ error: 'Feature details must be at least 12 characters.' }, 400);
    if (!isValidEmail(contactEmail)) return json({ error: 'Please enter a valid contact email.' }, 400);

    const ipHash = await hashClientIp(request, salt);
    const allowed = await checkRateLimit(env.DB, `feature:${ipHash}`, 5, 3600);
    if (!allowed) return json({ error: 'Feature suggestion rate limit reached. Please try again later.' }, 429);

    await env.DB.prepare(
      `INSERT INTO feature_requests (title, description, contact_email, ip_hash)
       VALUES (?, ?, ?, ?)`,
    )
      .bind(title, description, contactEmail || null, ipHash)
      .run();

    return json({ ok: true, message: 'Feature suggestion saved. We review every idea for upcoming releases.' }, 201);
  }

  // ---- Admin Endpoints ----
  if (method === 'POST' && path === '/api/admin/login') {
    if (!env.ADMIN_TOKEN_SECRET?.trim() || (!env.ADMIN_PASSWORD_HASH?.trim() && !env.ADMIN_PASSWORD?.trim())) {
      return json({ error: 'Admin secrets are not configured on the server.' }, 503);
    }

    const ipHash = await hashClientIp(request, salt);
    const allowed = await checkRateLimit(env.DB, `admin-login:${ipHash}`, 10, 900);
    if (!allowed) return json({ error: 'Too many login attempts. Wait 15 minutes.' }, 429);

    const body = await parseJson<{ password?: string }>(request);
    const valid = await verifyAdminPassword(body?.password ?? '', env);
    if (!valid) return json({ error: 'Invalid administrator credentials.' }, 401);

    const token = await createAdminToken(env.ADMIN_TOKEN_SECRET);
    return json({ ok: true, token });
  }

  if (path.startsWith('/api/admin/')) {
    const unauthorized = await requireAdmin(request, env);
    if (unauthorized) return unauthorized;

    if (method === 'GET' && path === '/api/admin/overview') {
      const downloads = await env.DB.prepare(
        `SELECT
           COALESCE(SUM(CASE WHEN event_type = 'click' THEN 1 ELSE 0 END), 0) AS totalClicks,
           COALESCE(SUM(CASE WHEN event_type = 'success' THEN 1 ELSE 0 END), 0) AS totalDownloads
         FROM download_events`,
      ).first<{ totalClicks: number; totalDownloads: number }>();

      const latest = await env.DB.prepare(
        'SELECT version, version_code FROM releases WHERE is_published = 1 ORDER BY is_latest DESC, version_code DESC LIMIT 1',
      ).first<{ version: string; version_code: number }>();

      const revCounts = await env.DB.prepare(
        `SELECT
           SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) AS approvedReviews,
           SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pendingReviews,
           COALESCE(AVG(CASE WHEN status = 'approved' THEN rating END), 0) AS averageRating
         FROM reviews`,
      ).first<{ approvedReviews: number; pendingReviews: number; averageRating: number }>();

      const bugCount = await env.DB.prepare('SELECT COUNT(*) AS count FROM bug_reports').first<{ count: number }>();
      const featCount = await env.DB.prepare('SELECT COUNT(*) AS count FROM feature_requests').first<{ count: number }>();

      return json({
        totalClicks: downloads?.totalClicks ?? 0,
        totalDownloads: downloads?.totalDownloads ?? 0,
        latestVersion: latest?.version ?? '1.5.0',
        approvedReviews: revCounts?.approvedReviews ?? 0,
        pendingReviews: revCounts?.pendingReviews ?? 0,
        averageRating: Number((revCounts?.averageRating ?? 0).toFixed(2)),
        bugReports: bugCount?.count ?? 0,
        featureRequests: featCount?.count ?? 0,
      });
    }

    if (method === 'GET' && path === '/api/admin/reviews') {
      const { results } = await env.DB.prepare(
        `SELECT id, display_name, rating, title, body, status, helpful_count, report_count, created_at
         FROM reviews
         ORDER BY CASE status WHEN 'pending' THEN 0 WHEN 'approved' THEN 1 WHEN 'hidden' THEN 2 ELSE 3 END, created_at DESC`,
      ).all();
      return json({ reviews: results });
    }

    const adminReviewMatch = path.match(/^\/api\/admin\/reviews\/(\d+)$/);
    if (adminReviewMatch) {
      const id = Number(adminReviewMatch[1]);
      if (method === 'PATCH') {
        const body = await parseJson<{ status?: string }>(request);
        const status = body?.status;
        if (!status || !['pending', 'approved', 'rejected', 'hidden'].includes(status)) {
          return json({ error: 'Invalid review status.' }, 400);
        }
        await env.DB.prepare(
          `UPDATE reviews SET status = ?, moderated_at = datetime('now') WHERE id = ?`,
        )
          .bind(status, id)
          .run();
        return json({ ok: true });
      }
      if (method === 'DELETE') {
        await env.DB.prepare('DELETE FROM reviews WHERE id = ?').bind(id).run();
        return json({ ok: true });
      }
    }

    if (method === 'GET' && path === '/api/admin/feedback') {
      const { results: bugs } = await env.DB.prepare(
        'SELECT id, category, title, description, app_version, contact_email, status, created_at FROM bug_reports ORDER BY created_at DESC',
      ).all();
      const { results: features } = await env.DB.prepare(
        'SELECT id, title, description, contact_email, status, created_at FROM feature_requests ORDER BY created_at DESC',
      ).all();
      return json({ bugs, features });
    }

    const bugMatch = path.match(/^\/api\/admin\/bugs\/(\d+)$/);
    if (method === 'PATCH' && bugMatch) {
      const id = Number(bugMatch[1]);
      const body = await parseJson<{ status?: string }>(request);
      if (!body?.status || !['open', 'in_review', 'resolved', 'closed'].includes(body.status)) {
        return json({ error: 'Invalid bug status.' }, 400);
      }
      await env.DB.prepare(
        `UPDATE bug_reports SET status = ?, updated_at = datetime('now') WHERE id = ?`,
      )
        .bind(body.status, id)
        .run();
      return json({ ok: true });
    }

    const featureMatch = path.match(/^\/api\/admin\/features\/(\d+)$/);
    if (method === 'PATCH' && featureMatch) {
      const id = Number(featureMatch[1]);
      const body = await parseJson<{ status?: string }>(request);
      if (
        !body?.status ||
        !['submitted', 'planned', 'in_development', 'released', 'declined'].includes(body.status)
      ) {
        return json({ error: 'Invalid feature request status.' }, 400);
      }
      await env.DB.prepare(
        `UPDATE feature_requests SET status = ?, updated_at = datetime('now') WHERE id = ?`,
      )
        .bind(body.status, id)
        .run();
      return json({ ok: true });
    }

    if (method === 'GET' && path === '/api/admin/releases') {
      const { results } = await env.DB.prepare('SELECT * FROM releases ORDER BY version_code DESC').all();
      return json({ releases: results });
    }

    if (method === 'POST' && path === '/api/admin/releases') {
      const body = await parseJson<{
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
      }>(request);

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
        return json({ error: 'Missing required release fields.' }, 400);
      }

      if (body?.isLatest) {
        await env.DB.prepare('UPDATE releases SET is_latest = 0').run();
      }

      await env.DB.prepare(
        `INSERT INTO releases (
           version, version_code, architecture, apk_filename, apk_url,
           file_size_bytes, sha256_checksum, release_notes, release_date,
           is_published, is_latest
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
        .bind(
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
        )
        .run();

      return json({ ok: true }, 201);
    }

    const releaseMatch = path.match(/^\/api\/admin\/releases\/(\d+)$/);
    if (method === 'PATCH' && releaseMatch) {
      const id = Number(releaseMatch[1]);
      const body = await parseJson<{
        apkUrl?: string;
        sha256Checksum?: string;
        releaseNotes?: string;
        isPublished?: boolean;
        isLatest?: boolean;
      }>(request);

      if (body?.isLatest) {
        await env.DB.prepare('UPDATE releases SET is_latest = 0').run();
      }

      const existing = await env.DB.prepare('SELECT * FROM releases WHERE id = ?')
        .bind(id)
        .first<{
          apk_url: string;
          sha256_checksum: string;
          release_notes: string;
          is_published: number;
          is_latest: number;
        }>();
      if (!existing) return json({ error: 'Release not found.' }, 404);

      await env.DB.prepare(
        `UPDATE releases
         SET apk_url = ?, sha256_checksum = ?, release_notes = ?, is_published = ?, is_latest = ?, updated_at = datetime('now')
         WHERE id = ?`,
      )
        .bind(
          body?.apkUrl !== undefined ? sanitizeText(body.apkUrl, 400) : existing.apk_url,
          body?.sha256Checksum !== undefined ? sanitizeText(body.sha256Checksum, 128) : existing.sha256_checksum,
          body?.releaseNotes !== undefined ? sanitizeText(body.releaseNotes, 2000) : existing.release_notes,
          body?.isPublished !== undefined ? (body.isPublished ? 1 : 0) : existing.is_published,
          body?.isLatest !== undefined ? (body.isLatest ? 1 : 0) : existing.is_latest,
          id,
        )
        .run();

      return json({ ok: true });
    }
  }

  return json({ error: 'API endpoint not found.' }, 404);
}
