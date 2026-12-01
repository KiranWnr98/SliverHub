import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import configuration from './config/configuration.js';
import databaseConfiguration from './config/database.config.js';
import { DatabaseModule } from './database/database.module.js';
import { HealthModule } from './health/health.module.js';
import { SilverRatesModule } from './silver-rates/silver-rates.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
      load: [configuration, databaseConfiguration],
    }),
    DatabaseModule,
    HealthModule,
    SilverRatesModule,
  ],
})
export class AppModule {}
