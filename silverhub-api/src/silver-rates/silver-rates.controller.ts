import { Controller, Get, Res } from '@nestjs/common';
import type { Response } from 'express';
import { SilverRatesService } from './silver-rates.service.js';

@Controller('silver-rate')
export class SilverRatesController {
  constructor(private readonly silverRates: SilverRatesService) {}

  @Get()
  async getCurrentRate(@Res({ passthrough: true }) response: Response) {
    const result = await this.silverRates.getCurrentRate();
    if (result.statusCode !== 200) {
      response.status(result.statusCode);
    }
    return result.body;
  }

  @Get('retail')
  async getRetailRate(@Res({ passthrough: true }) response: Response) {
    const result = await this.silverRates.getRetailRate();
    if (result.statusCode !== 200) {
      response.status(result.statusCode);
    }
    return result.body;
  }
}
