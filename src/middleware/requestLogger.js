// Simple request logger — logs method, path, status, and response time
// I'm not using morgan because Winston is already set up and I want one logger
function requestLogger(req, res, next) {
  const start = Date.now();

  // Wait for the response to finish before logging the status
  res.on('finish', () => {
    const duration = Date.now() - start;
    const logger = require('../utils/logger');
    logger.info(`${req.method} ${req.path} ${res.statusCode} (${duration}ms)`);
  });

  next();
}

module.exports = { requestLogger };
