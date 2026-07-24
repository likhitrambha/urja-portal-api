// server.js is the entry point — it just starts the Express app.
// Keeping it separate from app.js means app.js can be tested without actually
// binding to a port (helpful if I add tests later).

const app = require('./app');
const config = require('./config');
const logger = require('./utils/logger');
const portalClient = require('./client/UrjaPortalClient');

const PORT = config.port;

async function start() {
  try {
    // Log in to the portal when the server starts so the first API call is fast
    logger.info('Connecting to Urja portal on startup...');
    await portalClient.login();
    logger.info('Portal session established');
  } catch (error) {
    // Don't crash the server if the portal is unavailable on startup
    // The client will retry on the first actual request
    logger.warn(`Could not establish portal session on startup: ${error.message}`);
    logger.warn('The server will attempt to log in on the first API request');
  }

  app.listen(PORT, () => {
    logger.info(`Server running at http://localhost:${PORT}`);
    logger.info(`Swagger docs available at http://localhost:${PORT}/docs`);
    logger.info(`OpenAPI spec available at http://localhost:${PORT}/openapi.json`);
  });
}

start();
