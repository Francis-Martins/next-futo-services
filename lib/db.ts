import { Pool } from 'pg';

const globalForPg = globalThis as unknown as { pgPool?: Pool };

export const pool =
  globalForPg.pgPool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
  });

// Reuse the pool across hot reloads in dev
if (process.env.NODE_ENV !== 'production') globalForPg.pgPool = pool;
