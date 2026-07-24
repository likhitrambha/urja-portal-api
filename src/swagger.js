const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');
const path = require('path');
const fs = require('fs');

// This file sets up Swagger documentation.
// swagger-jsdoc reads the JSDoc comments in the routes file and builds the spec.
// swagger-ui-express serves an interactive UI at /docs.

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Flock Energy — Urja Meter Ops API',
      version: '1.0.0',
      description:
        'A clean REST API wrapper over the legacy Urja Meter Ops portal. ' +
        'Handles session management, auto-login, and HTML parsing internally — ' +
        'downstream consumers just call standard REST endpoints.',
      contact: {
        name: 'Flock Energy',
        url: 'https://flockenergy.tech',
      },
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Local development server',
      },
    ],
    components: {
      schemas: {
        Meter: {
          type: 'object',
          properties: {
            id: { type: 'string', example: 'J100001' },
            serialNumber: { type: 'string', example: 'SN-20240101-001' },
            status: {
              type: 'string',
              enum: ['ACTIVE', 'INACTIVE', 'FAULTY', 'UNKNOWN'],
              example: 'ACTIVE',
            },
            location: { type: 'string', example: '12, MG Road, Bengaluru' },
            phase: { type: 'string', example: 'Single' },
            type: { type: 'string', example: 'Smart' },
            installDate: {
              type: 'string',
              format: 'date',
              example: '2023-06-15',
            },
          },
        },
        ConsumptionReading: {
          type: 'object',
          properties: {
            timestamp: {
              type: 'string',
              format: 'date-time',
              example: '2024-01-15T10:30:00Z',
            },
            kwh: {
              type: 'number',
              format: 'float',
              example: 124.5,
            },
          },
        },
      },
    },
    tags: [
      { name: 'Auth', description: 'Session and authentication management' },
      { name: 'Meters', description: 'Smart meter data' },
      { name: 'Hierarchy', description: 'Network hierarchy' },
    ],
  },
  // swagger-jsdoc will scan these files for @swagger JSDoc comments
  apis: [path.join(__dirname, './routes/*.js')],
};

// Build the spec once at startup
const spec = swaggerJsdoc(options);

// Also write the spec to openapi.json in the project root so it can be committed
// This is one of the required submission deliverables
const outputPath = path.join(__dirname, '..', 'openapi.json');
fs.writeFileSync(outputPath, JSON.stringify(spec, null, 2));

function setupSwagger(app) {
  // Serve the interactive Swagger UI at /docs
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(spec, {
    customSiteTitle: 'Urja Meter Ops API Docs',
  }));

  // Also serve the raw spec at /openapi.json so tools like Postman can import it
  app.get('/openapi.json', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(spec);
  });
}

module.exports = { setupSwagger };
