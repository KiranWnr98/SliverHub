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

export type SilverRateResult =
  | { statusCode: 200; body: SilverRate | RetailSilverRate }
  | { statusCode: 503; body: { error: string } };

export type SilverHistoryResult =
  | { statusCode: 200; body: SilverHistory }
  | { statusCode: 503; body: { error: string } };
