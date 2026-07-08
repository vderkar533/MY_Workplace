require('dotenv').config({ quiet: true });

const toNumber = (value, fallback) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

module.exports = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: toNumber(process.env.PORT, 5000),
  appUrl: process.env.APP_URL || 'http://localhost:5000',
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: toNumber(process.env.DB_PORT, 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'HR_Ticketing_DB',
    connectionLimit: toNumber(process.env.DB_CONNECTION_LIMIT, 10)
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'dev-only-change-me',
    expiresIn: process.env.JWT_EXPIRES_IN || '8h'
  },
  sso: {
    loginUrl: process.env.SSO_LOGIN_URL || 'http://45.114.143.183:83/api/auth/login',
    logoutUrl: process.env.SSO_LOGOUT_URL || 'http://45.114.143.183:83/api/auth/logout',
    clientId: process.env.SSO_CLIENT_ID || 'internal-portal'
  },
  sla: {
    autoCloseDays: toNumber(process.env.AUTO_CLOSE_DAYS, 2),
    reopenAllowedDays: toNumber(process.env.REOPEN_ALLOWED_DAYS, 3),
    warningMinutes: toNumber(process.env.SLA_WARNING_MINUTES, 60)
  },
  cron: {
    sla: process.env.CRON_SLA || '*/15 * * * *',
    autoClose: process.env.CRON_AUTO_CLOSE || '0 */2 * * *'
  },
  mail: {
    host: process.env.SMTP_HOST,
    port: toNumber(process.env.SMTP_PORT, 587),
    secure: String(process.env.SMTP_SECURE).toLowerCase() === 'true',
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
    from: process.env.MAIL_FROM || 'hr-ticketing@example.com'
  },
  uploadMaxMb: toNumber(process.env.UPLOAD_MAX_MB, 10),
  corsOrigin: process.env.CORS_ORIGIN || '*'
};
