import { Controller, Get, Res } from '@nestjs/common';
import type { Response } from 'express';
import { SilverHistoryService } from './silver-history.service.js';

@Controller('silver-history')
export class SilverHistoryController {
  constructor(private readonly silverHistory: SilverHistoryService) {}

  @Get()
  async getHistory(@Res({ passthrough: true }) response: Response) {
    const result = await this.silverHistory.getHistory();
    if (result.statusCode !== 200) {
      response.status(result.statusCode);
    }
    return result.body;
  }
}
