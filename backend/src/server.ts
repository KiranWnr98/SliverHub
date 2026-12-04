import { createApp } from './app.js';
import { loadEnvironment, readConfig } from './config/env.js';
import { DatabaseService } from './database/database.service.js';
import { HealthService } from './services/health.service.js';
import { SilverHistoryService } from './services/silver-history.service.js';
import { SilverRatesService } from './services/silver-rates.service.js';

loadEnvironment();
const config = readConfig();
const database = new DatabaseService(config.database);

const app = createApp({
  config,
  healthService: new HealthService(database, config.nodeEnv),
  silverRatesService: new SilverRatesService(config.metalchartsApiKey),
  silverHistoryService: new SilverHistoryService(config.metalchartsApiKey),
});

const server = app.listen(config.port, () => {
  console.log(`SilverHub Express API listening on port ${config.port}`);
});

let shuttingDown = false;
const shutdown = () => {
  if (shuttingDown) return;
  shuttingDown = true;
  server.close((error) => {
    if (error) {
      console.error('Express server shutdown failed.', error);
      process.exitCode = 1;
    }
    void database.close().catch((databaseError: unknown) => {
      console.error('PostgreSQL pool shutdown failed.', databaseError);
      process.exitCode = 1;
    });
  });
};

process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);

server.on('error', (error: Error) => {
  console.error('Express API server failed to start.', error);
  process.exitCode = 1;
  void database.close().catch((databaseError: unknown) => {
    console.error('PostgreSQL pool shutdown failed.', databaseError);
  });
});
