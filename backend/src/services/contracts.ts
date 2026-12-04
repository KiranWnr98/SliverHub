import type { QueryResult, QueryResultRow } from 'pg';

import type {
  SilverHistoryResult,
  SilverRateResult,
} from './silver-types.js';

export interface QueryService {
  query<Row extends QueryResultRow = QueryResultRow>(
    statement: string,
    values?: readonly unknown[],
  ): Promise<QueryResult<Row>>;
}

export interface HealthChecker {
  check(): Promise<HealthResult>;
}

export interface HealthResult {
  status: 'ok' | 'error';
  api: 'ok';
  database: 'connected' | 'disconnected';
  error?: string;
}

export interface SilverRatesProvider {
  getCurrentRate(): Promise<SilverRateResult>;
  getRetailRate(): Promise<SilverRateResult>;
}

export interface SilverHistoryProvider {
  getHistory(): Promise<SilverHistoryResult>;
}
