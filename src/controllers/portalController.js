const portalService = require('../services/portalService');
const logger = require('../utils/logger');

async function login(req, res, next) {
  try {
    const result = await portalService.login();
    res.json(result);
  } catch (error) {
    logger.error(`Login failed: ${error.message}`);
    next(error);
  }
}

async function getMeters(req, res, next) {
  try {
    const meters = await portalService.getMeters();
    res.json({ success: true, count: meters.length, data: meters });
  } catch (error) {
    logger.error(`getMeters failed: ${error.message}`);
    next(error);
  }
}

async function getMeter(req, res, next) {
  try {
    const { id } = req.params;
    const meter = await portalService.getMeter(id);
    res.json({ success: true, data: meter });
  } catch (error) {
    logger.error(`getMeter failed: ${error.message}`);
    next(error);
  }
}

async function getConsumption(req, res, next) {
  try {
    const { id } = req.params;
    const queryParams = req.query;

    const consumption = await portalService.getConsumption(id, queryParams);
    res.json({ success: true, meterId: id, data: consumption });
  } catch (error) {
    logger.error(`getConsumption failed: ${error.message}`);
    next(error);
  }
}

async function getHierarchy(req, res, next) {
  try {
    const hierarchy = await portalService.getHierarchy();
    res.json({ success: true, data: hierarchy });
  } catch (error) {
    logger.error(`getHierarchy failed: ${error.message}`);
    next(error);
  }
}

module.exports = { login, getMeters, getMeter, getConsumption, getHierarchy };
