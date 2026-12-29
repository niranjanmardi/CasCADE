import { readFile } from 'node:fs/promises';
import type { AddressInfo } from 'node:net';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { newDb } from 'pg-mem';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApiHttpServer } from './app.js';
import type { QueryableDb } from './db.js';
import { sha256Hex } from './security.js';

describe('CasCade Official Render PostgreSQL API end-to-end integration', () => {
  let baseUrl = '';
  let closeServer: (() => Promise<void>) | null = null;
  const adminPlain = 'cascade-render-admin-test';

  beforeAll(async () => {
    const mem = newDb({ autoCreateForeignKeyIndices: true });
    const here = dirname(fileURLToPath(import.meta.url));
    const schemaSql = await readFile(resolve(here, '../database/0001_init.sql'), 'utf8');
    mem.public.none(schemaSql);

    const { Client } = mem.adapters.createPg();
    const client = new Client();
    await client.connect();

    const db: QueryableDb = {
      query: async <T>(text: string, params?: unknown[]) => {
        const res = await client.query(text, params);
        return { rows: res.rows as T[], rowCount: res.rowCount };
      },
    };

    const server = createApiHttpServer(db, {
      corsOrigin: 'https://cascade-official.onrender.com',
      adminPasswordHash: sha256Hex(adminPlain),
      adminTokenSecret: 'render-test-hmac-secret-0123456789abcdef',
      rateLimitSalt: 'test-salt',
    });

    await new Promise<void>((resolveListen) => {
      server.listen(0, '127.0.0.1', () => {
        const addr = server.address() as AddressInfo;
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolveListen();
      });
    });

    closeServer = async () => {
      await new Promise<void>((resolveClose) => server.close(() => resolveClose()));
      await client.end();
    };
  });

  afterAll(async () => {
    if (closeServer) await closeServer();
  });

  it('serves health check, CORS headers, and verified releases', async () => {
    const health = await fetch(`${baseUrl}/api/health`, {
      headers: { origin: 'https://cascade-official.onrender.com' },
    });
    expect(health.status).toBe(200);
    expect(health.headers.get('access-control-allow-origin')).toBe(
      'https://cascade-official.onrender.com',
    );
    const healthJson = (await health.json()) as { ok: boolean; database: string };
    expect(healthJson).toEqual({
      ok: true,
      service: 'cascade-official-api',
      database: 'postgresql',
    });

    const relRes = await fetch(`${baseUrl}/api/releases`);
    expect(relRes.status).toBe(200);
    const relData = (await relRes.json()) as { releases: Array<{ version: string; version_code: number }> };
    expect(relData.releases[0]?.version).toBe('1.6.0');
    expect(relData.releases[0]?.version_code).toBe(54);
  });

  it('records real download clicks and completions', async () => {
    const before = (await (await fetch(`${baseUrl}/api/downloads/stats`)).json()) as {
      totalClicks: number;
      totalDownloads: number;
    };
    expect(before.totalClicks).toBe(0);
    expect(before.totalDownloads).toBe(0);

    await fetch(`${baseUrl}/api/downloads/track`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ version: '1.6.0', eventType: 'click' }),
    });
    const afterSuccess = await fetch(`${baseUrl}/api/downloads/track`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ version: '1.6.0', eventType: 'success' }),
    });
    expect(afterSuccess.status).toBe(200);
    const afterJson = (await afterSuccess.json()) as { totalClicks: number; totalDownloads: number };
    expect(afterJson.totalClicks).toBe(1);
    expect(afterJson.totalDownloads).toBe(1);
  });

  it('persists reviews as pending until approved in admin, then supports helpful/report & feedback', async () => {
    const createReview = await fetch(`${baseUrl}/api/reviews`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        displayName: 'Niranjan',
        rating: 5,
        title: 'Clean Bento layout',
        body: 'The v1.5.0 Artists and Videos tabs work smoothly.',
      }),
    });
    expect(createReview.status).toBe(201);

    // Public list must NOT show unapproved review
    const publicBefore = (await (await fetch(`${baseUrl}/api/reviews`)).json()) as {
      totalApproved: number;
    };
    expect(publicBefore.totalApproved).toBe(0);

    // Unauthenticated admin access rejected
    const unauth = await fetch(`${baseUrl}/api/admin/overview`);
    expect(unauth.status).toBe(401);

    // Authenticate admin
    const loginRes = await fetch(`${baseUrl}/api/admin/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ password: adminPlain }),
    });
    expect(loginRes.status).toBe(200);
    const { token } = (await loginRes.json()) as { token: string };

    // List reviews & approve review #1
    const adminReviews = (await (
      await fetch(`${baseUrl}/api/admin/reviews`, {
        headers: { authorization: `Bearer ${token}` },
      })
    ).json()) as { reviews: Array<{ id: number; status: string }> };
    expect(adminReviews.reviews).toHaveLength(1);
    expect(adminReviews.reviews[0].status).toBe('pending');

    const reviewId = adminReviews.reviews[0].id;
    const approveRes = await fetch(`${baseUrl}/api/admin/reviews/${reviewId}`, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
      body: JSON.stringify({ status: 'approved' }),
    });
    expect(approveRes.status).toBe(200);

    // Public list now includes approved review
    const publicAfter = (await (await fetch(`${baseUrl}/api/reviews`)).json()) as {
      totalApproved: number;
      averageRating: number;
      reviews: Array<{ id: number }>;
    };
    expect(publicAfter.totalApproved).toBe(1);
    expect(publicAfter.averageRating).toBe(5);

    // Helpful vote
    const helpfulRes = await fetch(`${baseUrl}/api/reviews/${reviewId}/helpful`, { method: 'POST' });
    expect(helpfulRes.status).toBe(200);

    // Bug report + feature request -> visible in admin feedback
    const bugRes = await fetch(`${baseUrl}/api/feedback/bug`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        category: 'Videos',
        title: 'Test video bug report',
        description: 'Testing PostgreSQL persistence end-to-end for bug report submission.',
        appVersion: '1.5.0',
      }),
    });
    expect(bugRes.status).toBe(201);

    const featRes = await fetch(`${baseUrl}/api/feedback/feature`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        title: 'Add Tamil Radio mixes',
        description: 'Would love a mood-based Tamil acoustic mix section inside Artists.',
      }),
    });
    expect(featRes.status).toBe(201);

    const contactRes = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        name: 'Listener',
        email: 'listener@example.com',
        subject: 'Question about CasCade',
        message: 'Does v1.5.0 preserve local playlists after updating?',
      }),
    });
    expect(contactRes.status).toBe(201);

    const overview = (await (
      await fetch(`${baseUrl}/api/admin/overview`, {
        headers: { authorization: `Bearer ${token}` },
      })
    ).json()) as {
      approvedReviews: number;
      pendingReviews: number;
      bugReports: number;
      featureRequests: number;
      contactMessages: number;
      totalDownloads: number;
    };
    expect(overview.approvedReviews).toBe(1);
    expect(overview.pendingReviews).toBe(0);
    expect(overview.bugReports).toBe(1);
    expect(overview.featureRequests).toBe(1);
    expect(overview.contactMessages).toBe(1);
    expect(overview.totalDownloads).toBe(1);
  });
});
