const cron = require('node-cron');
const env = require('../config/env');
const logger = require('../utils/logger');
const slaService = require('../services/slaService');

function startCronJobs() {
  cron.schedule(env.cron.sla, async () => {
    try {
      const count = await slaService.processSlaWarningsAndBreaches();
      logger.info(`SLA cron processed ${count} ticket(s)`);
    } catch (error) {
      logger.error(error);
    }
  });

  cron.schedule(env.cron.autoClose, async () => {
    try {
      const count = await slaService.autoCloseResolvedTickets();
      logger.info(`Auto-close cron closed ${count} ticket(s)`);
    } catch (error) {
      logger.error(error);
    }
  });
}

module.exports = { startCronJobs };
