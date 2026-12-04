import { describe, expect, it } from 'vitest';

import { readConfig } from '../src/config/env.js';

describe('readConfig', () => {
  it('uses the existing defaults and parses the CORS allowlist', () => {
    const config = readConfig({
      NODE_ENV: 'test',
      CORS_ORIGIN: 'http://localhost:5173, https://silverhub.example ',
    });

    expect(config.port).toBe(5000);
    expect(config.corsOrigins).toEqual([
      'http://localhost:5173',
      'https://silverhub.example',
    ]);
    expect(config.database).toMatchObject({
      host: 'localhost',
      port: 5432,
      database: 'silverhub',
      user: 'postgres',
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
    });
  });

  it('supports DATABASE_URL and rejects invalid numeric settings', () => {
    expect(
      readConfig({
        DATABASE_URL: 'postgres://user:pass@localhost:5432/silverhub',
        DB_SSL: 'true',
        PORT: '5001',
      }),
    ).toMatchObject({
      port: 5001,
      database: {
        connectionString: 'postgres://user:pass@localhost:5432/silverhub',
        ssl: { rejectUnauthorized: true },
      },
    });

    expect(() => readConfig({ PORT: '0' })).toThrow(
      'PORT must be a positive integer.',
    );
  });
});
