import { createApiHttpServer } from './app.js';
import { createPostgresPool, runMigrations } from './db.js';

const port = Number(process.env.PORT || '3001');
const databaseUrl = process.env.DATABASE_URL?.trim();

if (!databaseUrl) {
  console.error('DATABASE_URL environment variable is required to start cascade-official-api.');
  process.exit(1);
}

const pool = createPostgresPool(databaseUrl);

async function bootstrap(): Promise<void> {
  await runMigrations(pool);

  const server = createApiHttpServer(pool, {
    corsOrigin: process.env.CORS_ORIGIN || '*',
    adminPasswordHash: process.env.ADMIN_PASSWORD_HASH,
    adminPassword: process.env.ADMIN_PASSWORD,
    adminTokenSecret: process.env.ADMIN_TOKEN_SECRET,
    rateLimitSalt: process.env.RATE_LIMIT_SALT,
  });

  server.listen(port, '0.0.0.0', () => {
    console.log(`CasCade Official API listening on http://0.0.0.0:${port}`);
  });

  const shutdown = async () => {
    server.close();
    await pool.end();
    process.exit(0);
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

bootstrap().catch((err) => {
  console.error('Failed to start CasCade Official API:', err);
  process.exit(1);
});
