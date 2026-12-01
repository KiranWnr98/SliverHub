import { Module } from '@nestjs/common';
import { SilverHistoryController } from './silver-history.controller.js';
import { SilverHistoryService } from './silver-history.service.js';
import { SilverRatesController } from './silver-rates.controller.js';
import { SilverRatesService } from './silver-rates.service.js';

@Module({
  controllers: [SilverRatesController, SilverHistoryController],
  providers: [SilverRatesService, SilverHistoryService],
})
export class SilverRatesModule {}
