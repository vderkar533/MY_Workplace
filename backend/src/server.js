const env = require('./config/env');
const app = require('./app');
const { assertDbConnection } = require('./config/db');
const { startCronJobs } = require('./cron/slaCron');
const logger = require('./utils/logger');

async function start() {
  await assertDbConnection();
  app.listen(env.port, () => {
    logger.info(`HR Ticketing API running on port ${env.port}`);
  });
  startCronJobs();
}

start().catch((error) => {
  logger.error(error);
  process.exit(1);
});
