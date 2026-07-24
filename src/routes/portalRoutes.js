const express = require('express');
const controller = require('../controllers/portalController');

const router = express.Router();

// ─────────────────────────────────────────────────────────────────────────────
// Auth Routes
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @swagger
 * /api/v1/auth/login:
 *   post:
 *     summary: Trigger a manual login to the Urja portal
 *     description: >
 *       The service manages the session automatically on every request.
 *       Use this endpoint only if you want to explicitly (re-)establish a session
 *       or test that credentials are working.
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Logged in to Urja portal
 *       500:
 *         description: Login failed — check credentials or portal availability
 */
router.post('/auth/login', controller.login);

// ─────────────────────────────────────────────────────────────────────────────
// Meter Routes
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @swagger
 * /api/v1/meters:
 *   get:
 *     summary: List all smart meters
 *     description: Returns a list of all meters visible to the logged-in operator account.
 *     tags: [Meters]
 *     responses:
 *       200:
 *         description: List of meters
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 count:
 *                   type: integer
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Meter'
 *       500:
 *         description: Failed to fetch meters from portal
 */
router.get('/meters', controller.getMeters);

/**
 * @swagger
 * /api/v1/meters/{id}:
 *   get:
 *     summary: Get details of a specific meter
 *     tags: [Meters]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The meter ID (e.g. J100001)
 *         example: J100001
 *     responses:
 *       200:
 *         description: Meter details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Meter'
 *       404:
 *         description: Meter not found
 *       500:
 *         description: Failed to fetch meter details
 */
router.get('/meters/:id', controller.getMeter);

/**
 * @swagger
 * /api/v1/meters/{id}/consumption:
 *   get:
 *     summary: Get consumption history for a meter
 *     tags: [Meters]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The meter ID
 *         example: J100001
 *       - in: query
 *         name: from
 *         schema:
 *           type: string
 *           format: date
 *         description: Start date (YYYY-MM-DD)
 *         example: "2024-01-01"
 *       - in: query
 *         name: to
 *         schema:
 *           type: string
 *           format: date
 *         description: End date (YYYY-MM-DD)
 *         example: "2024-01-31"
 *     responses:
 *       200:
 *         description: Consumption data
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 meterId:
 *                   type: string
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/ConsumptionReading'
 *       500:
 *         description: Failed to fetch consumption data
 */
router.get('/meters/:id/consumption', controller.getConsumption);

// ─────────────────────────────────────────────────────────────────────────────
// Hierarchy Route
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @swagger
 * /api/v1/hierarchy:
 *   get:
 *     summary: Get the network hierarchy tree
 *     description: >
 *       Returns the organisational hierarchy of the distribution network
 *       (e.g., substations → feeders → transformers → meters).
 *     tags: [Hierarchy]
 *     responses:
 *       200:
 *         description: Network hierarchy
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   description: Nested hierarchy structure (shape depends on portal response)
 *       500:
 *         description: Failed to fetch hierarchy
 */
router.get('/hierarchy', controller.getHierarchy);

module.exports = router;
