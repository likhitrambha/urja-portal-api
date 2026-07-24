// Load environment variables from .env file
// This needs to run before anything else reads process.env
const dotenv = require('dotenv');
dotenv.config();

// Centralising all env vars here means if a name changes,
// I only update this one file instead of hunting through the whole codebase
const config = {
  port: process.env.PORT || 3000,
  portalBaseUrl: process.env.PORTAL_BASE_URL,
  portalUsername: process.env.PORTAL_USERNAME,
  portalPassword: process.env.PORTAL_PASSWORD,
  logLevel: process.env.LOG_LEVEL || 'info',
  sessionCheckIntervalMs: parseInt(process.env.SESSION_CHECK_INTERVAL_MS) || 300000,
};

// Fail early if critical config is missing — better to crash on startup
// than to get confusing errors later during a request
if (!config.portalBaseUrl || !config.portalUsername || !config.portalPassword) {
  console.error('ERROR: Missing required environment variables.');
  console.error('Copy .env.example to .env and fill in your portal credentials.');
  process.exit(1);
}

module.exports = config;
