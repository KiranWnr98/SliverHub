import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

import dotenv from 'dotenv';
import type { PoolConfig } from 'pg';

import { positiveInteger } from '../utils/validation.js';

export interface AppConfig {
  port: number;
  nodeEnv: string;
  corsOrigins: string[];
  metalchartsApiKey: string;
  database: PoolConfig;
}

function databasePoolConfig(env: NodeJS.ProcessEnv): PoolConfig {
  const connectionString = env.DATABASE_URL?.trim();
  const poolOptions: PoolConfig = {
    max: positiveInteger(env.PG_POOL_MAX, 10, 'PG_POOL_MAX'),
    idleTimeoutMillis: positiveInteger(
      env.PG_IDLE_TIMEOUT_MS,
      30_000,
      'PG_IDLE_TIMEOUT_MS',
    ),
    connectionTimeoutMillis: positiveInteger(
      env.PG_CONNECTION_TIMEOUT_MS,
      5_000,
      'PG_CONNECTION_TIMEOUT_MS',
    ),
  };

  if (env.DB_SSL === 'true') {
    poolOptions.ssl = { rejectUnauthorized: true };
  }

  if (connectionString) {
    return { ...poolOptions, connectionString };
  }

  return {
    ...poolOptions,
    host: env.DB_HOST ?? 'localhost',
    port: positiveInteger(env.DB_PORT, 5432, 'DB_PORT'),
    database: env.DB_NAME ?? 'silverhub',
    user: env.DB_USER ?? 'postgres',
    password: env.DB_PASSWORD ?? '',
  };
}

export function loadEnvironment(): void {
  const configuredPath = process.env.ENV_FILE;
  const root = process.cwd();
  const candidates = configuredPath
    ? [resolve(configuredPath)]
    : [
        resolve(root, '.env'),
        resolve(root, 'backend', '.env'),
        resolve(root, '..', 'backend', '.env'),
      ];
  const envFile = candidates.find((candidate) => existsSync(candidate));

  if (envFile) {
    const result = dotenv.config({ path: envFile });
    if (result.error) {
      throw new Error(`Unable to load environment file: ${envFile}`);
    }
  }
}

export function readConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  return {
    port: positiveInteger(env.PORT, 5000, 'PORT'),
    nodeEnv: env.NODE_ENV ?? 'development',
    metalchartsApiKey: env.METALCHARTS_API_KEY ?? '',
    corsOrigins: (env.CORS_ORIGIN ??
      'http://localhost:5173,http://localhost:5174')
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean),
    database: databasePoolConfig(env),
  };
}
