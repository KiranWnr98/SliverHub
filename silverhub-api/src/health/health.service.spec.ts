import { ConfigService } from '@nestjs/config';
import { DatabaseService } from '../database/database.service.js';
import { HealthService } from './health.service.js';

describe('HealthService', () => {
  it('reports the API and database as healthy after a successful query', async () => {
    const database: Pick<DatabaseService, 'query'> = {
      query: vi.fn().mockResolvedValue({ rows: [{ '?column?': 1 }] }),
    };
    const service = new HealthService(
      database,
      new ConfigService({ nodeEnv: 'test' }),
    );

    await expect(service.check()).resolves.toEqual({
      status: 'ok',
      api: 'ok',
      database: 'connected',
    });
    expect(database.query).toHaveBeenCalledWith('SELECT 1');
  });

  it('returns a disconnected health result without leaking errors in production', async () => {
    const database: Pick<DatabaseService, 'query'> = {
      query: vi
        .fn()
        .mockRejectedValue(new Error('database connection refused')),
    };
    const service = new HealthService(
      database,
      new ConfigService({ nodeEnv: 'production' }),
    );

    await expect(service.check()).resolves.toEqual({
      status: 'error',
      api: 'ok',
      database: 'disconnected',
    });
  });
});
