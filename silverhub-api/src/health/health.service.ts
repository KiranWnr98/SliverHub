import { Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DatabaseService } from '../database/database.service.js';

export interface HealthResult {
  status: 'ok' | 'error';
  api: 'ok';
  database: 'connected' | 'disconnected';
  error?: string;
}

@Injectable()
export class HealthService {
  private readonly logger = new Logger(HealthService.name);

  constructor(
    @Inject(DatabaseService)
    private readonly database: Pick<DatabaseService, 'query'>,
    private readonly config: ConfigService,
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
        ...(this.config.get('nodeEnv') !== 'production'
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
