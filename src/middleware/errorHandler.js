const logger = require('../utils/logger');

// Central error handler — Express calls this when next(error) is used
// Having all error logic in one place means I'm not duplicating try/catch output everywhere
function errorHandler(err, req, res, next) {
  // Log the full error for debugging purposes
  logger.error(`${req.method} ${req.path} — ${err.message}`);

  // If Axios threw the error, it has a response object with portal status details
  if (err.response) {
    const portalStatus = err.response.status;
    const portalMessage = err.response.data?.message || err.response.statusText;
    logger.error(`Portal responded with ${portalStatus}: ${portalMessage}`);

    return res.status(502).json({
      success: false,
      error: 'Portal request failed',
      detail: portalMessage,
      portalStatus,
    });
  }

  // Network errors (timeout, connection refused, DNS failure)
  if (err.code === 'ECONNREFUSED' || err.code === 'ETIMEDOUT' || err.code === 'ENOTFOUND') {
    return res.status(503).json({
      success: false,
      error: 'Cannot reach the Urja portal',
      detail: err.message,
    });
  }

  // Generic server error — don't leak the stack trace to the client
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    error: err.message || 'Internal server error',
  });
}

// 404 handler — catches any route that didn't match
function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    error: `Route not found: ${req.method} ${req.path}`,
  });
}

module.exports = { errorHandler, notFoundHandler };
