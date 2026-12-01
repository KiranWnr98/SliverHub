import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

interface ProviderHistoryItem {
  timestamp?: unknown;
  close?: unknown;
  price?: unknown;
}

interface ProviderHistoryResponse {
  data?: ProviderHistoryItem[];
}

export interface SilverHistoryPoint {
  date: string;
  timestamp: string;
  price: number;
}

export interface SilverHistory {
  currency: 'INR';
  unit: 'kg';
  purity: 999;
  data: SilverHistoryPoint[];
  count: number;
  stale: boolean;
}

export type SilverHistoryResult =
  | { statusCode: 200; body: SilverHistory }
  | { statusCode: 503; body: { error: string } };

const CACHE_DURATION = 6 * 60 * 60 * 1000;
const RETAIL_ADJUSTMENT = 1.35736;
const UNAVAILABLE_MESSAGE = 'Historical silver prices unavailable';

function timestampMilliseconds(value: unknown): number {
  if (typeof value === 'number') {
    return value < 1e12 ? value * 1000 : value;
  }
  if (typeof value === 'string' && /^\d+$/.test(value)) {
    const number = Number(value);
    return number < 1e12 ? number * 1000 : number;
  }
  return typeof value === 'string' ? Date.parse(value) : Number.NaN;
}

function dateOnly(date: Date): string {
  return date.toISOString().slice(0, 10);
}

@Injectable()
export class SilverHistoryService {
  private readonly logger = new Logger(SilverHistoryService.name);
  private cachedHistory: SilverHistory | null = null;
  private lastFetchedAt = 0;

  constructor(private readonly config: ConfigService) {}

  async getHistory(): Promise<SilverHistoryResult> {
    const now = Date.now();
    if (this.cachedHistory && now - this.lastFetchedAt < CACHE_DURATION) {
      return { statusCode: 200, body: this.cachedHistory };
    }

    const apiKey = this.config.get<string>('metalchartsApiKey');
    if (!apiKey) {
      return this.cachedHistory
        ? {
            statusCode: 200,
            body: { ...this.cachedHistory, stale: true },
          }
        : this.unavailable();
    }

    try {
      const today = new Date();
      const startDate = new Date(today);
      startDate.setUTCDate(startDate.getUTCDate() - 14);
      const params = new URLSearchParams({
        start: dateOnly(startDate),
        end: dateOnly(today),
        interval: '1d',
        currency: 'INR',
        unit: 'kg',
      });

      const response = await fetch(
        `https://api.metalcharts.org/v1/history/XAG?${params}`,
        {
          headers: {
            Authorization: `Bearer ${apiKey}`,
            Accept: 'application/json',
          },
          signal: AbortSignal.timeout(20_000),
        },
      );

      if (!response.ok) {
        this.logger.error(
          `MetalCharts history request failed with status ${response.status}`,
        );
        throw new Error(
          `MetalCharts history request failed with status ${response.status}`,
        );
      }

      const result = (await response.json()) as ProviderHistoryResponse;
      if (!Array.isArray(result.data)) {
        throw new Error('Invalid MetalCharts history response');
      }

      const data = result.data
        .map((item): SilverHistoryPoint | null => {
          const milliseconds = timestampMilliseconds(item.timestamp);
          const price = Number(item.close ?? item.price);
          if (
            !Number.isFinite(milliseconds) ||
            !Number.isFinite(price) ||
            price <= 0
          ) {
            return null;
          }

          const date = new Date(milliseconds);
          const timestamp = date.toISOString();
          return {
            date: dateOnly(date),
            timestamp,
            price: price * RETAIL_ADJUSTMENT,
          };
        })
        .filter((item): item is SilverHistoryPoint => item !== null)
        .sort(
          (left, right) =>
            Date.parse(left.timestamp) - Date.parse(right.timestamp),
        )
        .slice(-5);

      if (data.length === 0) {
        throw new Error('No valid historical silver prices found');
      }

      this.cachedHistory = {
        currency: 'INR',
        unit: 'kg',
        purity: 999,
        data,
        count: data.length,
        stale: false,
      };
      this.lastFetchedAt = Date.now();
      return { statusCode: 200, body: this.cachedHistory };
    } catch (error) {
      this.logger.error(
        'Silver history request failed',
        error instanceof Error ? error.stack : undefined,
      );
      if (this.cachedHistory) {
        return {
          statusCode: 200,
          body: { ...this.cachedHistory, stale: true },
        };
      }
      return this.unavailable();
    }
  }

  private unavailable(): SilverHistoryResult {
    return {
      statusCode: 503,
      body: { error: UNAVAILABLE_MESSAGE },
    };
  }
}
