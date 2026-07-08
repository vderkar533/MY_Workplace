const logger = require('../utils/logger');

function notFound(req, res, next) {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
}

function errorHandler(error, req, res, next) {
  const statusCode = error.statusCode || 500;
  if (statusCode >= 500) logger.error(error);
  res.status(statusCode).json({
    success: false,
    message: error.message || 'Internal server error',
    details: error.details
  });
}

module.exports = { notFound, errorHandler };
