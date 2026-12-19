import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Pool } from 'pg';

export interface QueryResultRow<T> {
  rows: T[];
  rowCount: number | null;
}

export interface QueryableDb {
  query<T = Record<string, unknown>>(text: string, params?: unknown[]): Promise<QueryResultRow<T>>;
}

export function createPostgresPool(databaseUrl: string): Pool {
  const isLocal =
    databaseUrl.includes('localhost') ||
    databaseUrl.includes('127.0.0.1') ||
    databaseUrl.includes('sslmode=disable');

  return new Pool({
    connectionString: databaseUrl,
    ssl: isLocal ? false : { rejectUnauthorized: false },
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
  });
}

export async function runMigrations(db: QueryableDb): Promise<void> {
  const here = dirname(fileURLToPath(import.meta.url));
  const sqlPath = resolve(here, '../database/0001_init.sql');
  const sql = await readFile(sqlPath, 'utf8');
  await db.query(sql);
}
