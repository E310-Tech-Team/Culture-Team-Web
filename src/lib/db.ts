import { Pool } from "pg";

const globalForPostgres = globalThis as typeof globalThis & { culturePool?: Pool };

export function getPool(): Pool {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not configured.");
  }
  const maxConnections = Number(process.env.DATABASE_POOL_MAX || "10");
  if (!Number.isInteger(maxConnections) || maxConnections < 1 || maxConnections > 100) {
    throw new Error("DATABASE_POOL_MAX must be an integer between 1 and 100.");
  }

  if (!globalForPostgres.culturePool) {
    globalForPostgres.culturePool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: true } : undefined,
      max: maxConnections,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
    });
  }

  return globalForPostgres.culturePool;
}
