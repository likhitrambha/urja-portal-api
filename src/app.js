const express = require('express');
const { setupSwagger } = require('./swagger');
const portalRoutes = require('./routes/portalRoutes');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');
const { requestLogger } = require('./middleware/requestLogger');

const app = express();

// Parse incoming JSON bodies — needed for the POST /auth/login body
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Log every request
app.use(requestLogger);

// Swagger UI and raw spec
setupSwagger(app);

// Health check — useful for confirming the server is up
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// All portal routes live under /api/v1
app.use('/api/v1', portalRoutes);

// Catch-all 404 — must be after routes
app.use(notFoundHandler);

// Central error handler — must be last and must have 4 parameters
app.use(errorHandler);

module.exports = app;
