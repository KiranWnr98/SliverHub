import type { PoolConfig } from 'pg';

function positiveInteger(
  value: string | undefined,
  fallback: number,
  name: string,
): number {
  const parsed = Number(value ?? fallback);
  if (!Number.isSafeInteger(parsed) || parsed < 1) {
    throw new Error(`${name} must be a positive integer.`);
  }
  return parsed;
}

function databasePoolConfig(): PoolConfig {
  const connectionString = process.env.DATABASE_URL?.trim();
  const poolOptions: PoolConfig = {
    max: positiveInteger(process.env.PG_POOL_MAX, 10, 'PG_POOL_MAX'),
    idleTimeoutMillis: positiveInteger(
      process.env.PG_IDLE_TIMEOUT_MS,
      30_000,
      'PG_IDLE_TIMEOUT_MS',
    ),
    connectionTimeoutMillis: positiveInteger(
      process.env.PG_CONNECTION_TIMEOUT_MS,
      5_000,
      'PG_CONNECTION_TIMEOUT_MS',
    ),
  };

  if (process.env.DB_SSL === 'true') {
    poolOptions.ssl = { rejectUnauthorized: true };
  }

  if (connectionString) {
    return { ...poolOptions, connectionString };
  }

  return {
    ...poolOptions,
    host: process.env.DB_HOST ?? 'localhost',
    port: positiveInteger(process.env.DB_PORT, 5432, 'DB_PORT'),
    database: process.env.DB_NAME ?? 'silverhub',
    user: process.env.DB_USER ?? 'postgres',
    password: process.env.DB_PASSWORD ?? '',
  };
}

export default () => ({ database: databasePoolConfig() });
