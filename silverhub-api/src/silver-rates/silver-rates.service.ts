import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

interface ProviderResponse {
  success?: boolean;
  data?: {
    XAG?: {
      price?: unknown;
      timestamp?: string | number;
      stale?: boolean;
    };
  };
  timestamp?: string | number;
  isStale?: boolean;
}

export interface SilverRate {
  price: number;
  timestamp?: string | number;
  stale: boolean;
}

export interface RetailSilverRate extends SilverRate {
  pricePerGram: number;
  price999PerGram: number;
  purity: 999;
  currency: 'INR';
  unit: 'kg';
}

export type SilverRateResult =
  | { statusCode: 200; body: SilverRate | RetailSilverRate }
  | { statusCode: 503; body: { error: string } };

const CACHE_DURATION = 4 * 60 * 60 * 1000;
const RETAIL_CACHE_DURATION = 10 * 60 * 1000;
const UNAVAILABLE_MESSAGE = 'Silver rate currently unavailable';
const RETAIL_ADJUSTMENT = 1.35736;

@Injectable()
export class SilverRatesService {
  private readonly logger = new Logger(SilverRatesService.name);
  private cachedRate: SilverRate | null = null;
  private lastFetchedAt = 0;
  private cachedRetailRate: RetailSilverRate | null = null;
  private retailLastFetchedAt = 0;

  constructor(private readonly config: ConfigService) {}

  async getCurrentRate(): Promise<SilverRateResult> {
    const apiKey = this.config.get<string>('metalchartsApiKey');
    if (!apiKey) {
      return this.unavailable();
    }

    const now = Date.now();
    if (this.cachedRate && now - this.lastFetchedAt < CACHE_DURATION) {
      return { statusCode: 200, body: this.cachedRate };
    }

    try {
      const response = await fetch(
        'https://api.metalcharts.org/v1/prices?symbols=XAG&currency=INR&unit=kg',
        {
          headers: { Authorization: `Bearer ${apiKey}` },
          signal: AbortSignal.timeout(15_000),
        },
      );

      if (!response.ok) {
        this.logger.error(
          `MetalCharts request failed with status ${response.status}`,
        );
        throw new Error(
          `MetalCharts request failed with status ${response.status}`,
        );
      }

      const result = (await response.json()) as ProviderResponse;
      const silver = result.data?.XAG;
      if (typeof silver?.price !== 'number' || !Number.isFinite(silver.price)) {
        throw new Error('Invalid MetalCharts response');
      }

      this.cachedRate = {
        price: silver.price,
        timestamp: silver.timestamp || result.timestamp,
        stale: Boolean(silver.stale || result.isStale),
      };
      this.lastFetchedAt = Date.now();
      return { statusCode: 200, body: this.cachedRate };
    } catch (error) {
      this.logger.error(
        'Silver rate request failed',
        error instanceof Error ? error.stack : undefined,
      );
      if (this.cachedRate) {
        return {
          statusCode: 200,
          body: { ...this.cachedRate, stale: true },
        };
      }
      return this.unavailable();
    }
  }

  async getRetailRate(): Promise<SilverRateResult> {
    const now = Date.now();
    if (
      this.cachedRetailRate &&
      now - this.retailLastFetchedAt < RETAIL_CACHE_DURATION
    ) {
      return { statusCode: 200, body: this.cachedRetailRate };
    }

    const apiKey = this.config.get<string>('metalchartsApiKey');
    if (!apiKey) {
      return this.staleRetailRateOrUnavailable();
    }

    try {
      const response = await fetch(
        'https://api.metalcharts.org/v1/prices/?symbols=XAG&currency=INR&unit=g',
        {
          headers: {
            Authorization: `Bearer ${apiKey}`,
            Accept: 'application/json',
          },
          signal: AbortSignal.timeout(20_000),
        },
      );
      const result = (await response.json()) as ProviderResponse;
      if (!response.ok || result.success !== true) {
        throw new Error(
          `MetalCharts retail request failed with status ${response.status}`,
        );
      }

      const silver = result.data?.XAG;
      const price999PerGram = Number(silver?.price);
      if (
        !silver ||
        !Number.isFinite(price999PerGram) ||
        price999PerGram <= 0
      ) {
        throw new Error('Invalid MetalCharts retail response');
      }

      const pricePerGram = price999PerGram * RETAIL_ADJUSTMENT;
      this.cachedRetailRate = {
        price: pricePerGram * 1000,
        pricePerGram,
        price999PerGram,
        purity: 999,
        currency: 'INR',
        unit: 'kg',
        timestamp: silver.timestamp || result.timestamp,
        stale: Boolean(silver.stale || result.isStale),
      };
      this.retailLastFetchedAt = Date.now();
      return { statusCode: 200, body: this.cachedRetailRate };
    } catch (error) {
      this.logger.error(
        'Silver retail rate request failed',
        error instanceof Error ? error.stack : undefined,
      );
      return this.staleRetailRateOrUnavailable();
    }
  }

  private staleRetailRateOrUnavailable(): SilverRateResult {
    return this.cachedRetailRate
      ? {
          statusCode: 200,
          body: { ...this.cachedRetailRate, stale: true },
        }
      : this.unavailable();
  }

  private unavailable(): SilverRateResult {
    return {
      statusCode: 503,
      body: { error: UNAVAILABLE_MESSAGE },
    };
  }
}
