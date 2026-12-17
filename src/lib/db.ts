import { Pool } from "pg";

const globalForPostgres = globalThis as typeof globalThis & { culturePool?: Pool };

export function getDatabaseConnectionString(
  databaseUrl: string | undefined,
  postgresUrl: string | undefined,
): string | undefined {
  return databaseUrl || postgresUrl;
}

export function getDatabasePoolOptions(
  connectionString: string,
  caCertificate: string | undefined,
  verifySsl: boolean,
) {
  let resolvedConnectionString = connectionString;
  let ssl: { ca: string; rejectUnauthorized: true } | { rejectUnauthorized: true } | undefined;

  if (caCertificate) {
    const url = new URL(connectionString);
    url.searchParams.delete("sslmode");
    resolvedConnectionString = url.toString();
    ssl = {
      ca: caCertificate.replace(/\\n/g, "\n"),
      rejectUnauthorized: true,
    };
  } else if (verifySsl) {
    ssl = { rejectUnauthorized: true };
  }

  return { connectionString: resolvedConnectionString, ssl };
}

export function getPool(): Pool {
  const connectionString = getDatabaseConnectionString(
    process.env.DATABASE_URL,
    process.env.POSTGRES_URL,
  );
  if (!connectionString) {
    throw new Error("DATABASE_URL or POSTGRES_URL is not configured.");
  }
  const maxConnections = Number(process.env.DATABASE_POOL_MAX || "10");
  if (!Number.isInteger(maxConnections) || maxConnections < 1 || maxConnections > 100) {
    throw new Error("DATABASE_POOL_MAX must be an integer between 1 and 100.");
  }

  if (!globalForPostgres.culturePool) {
    const databaseOptions = getDatabasePoolOptions(
      connectionString,
      process.env.DATABASE_SSL_CA,
      process.env.DATABASE_SSL === "true",
    );
    globalForPostgres.culturePool = new Pool({
      ...databaseOptions,
      max: maxConnections,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
    });
  }

  return globalForPostgres.culturePool;
}
