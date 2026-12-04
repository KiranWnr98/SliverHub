import type { HealthResult, QueryService } from './contracts.js';

export class HealthService {
  constructor(
    private readonly database: Pick<QueryService, 'query'>,
    private readonly nodeEnv: string,
    private readonly logger: Pick<Console, 'error'> = console,
  ) {}

  async check(): Promise<HealthResult> {
    try {
      await this.database.query('SELECT 1');
      return { status: 'ok', api: 'ok', database: 'connected' };
    } catch (error) {
      this.logger.error(
        'PostgreSQL health check failed',
        error instanceof Error ? error.stack : undefined,
      );
      return {
        status: 'error',
        api: 'ok',
        database: 'disconnected',
        ...(this.nodeEnv !== 'production'
          ? {
              error:
                error instanceof Error
                  ? error.message
                  : 'Unknown database error',
            }
          : {}),
      };
    }
  }
}
