const cheerio = require('cheerio');
const portalClient = require('../client/UrjaPortalClient');
const logger = require('../utils/logger');

// Normalize meter data.

function normalizeMeter(raw = {}) {
  return {
    id: raw.id ?? raw.meter_id ?? raw.meterId ?? null,
    serialNumber: raw.serial_number ?? raw.serialNumber ?? raw.serial ?? null,
    status: raw.status ?? raw.meter_status ?? 'UNKNOWN',
    location: raw.location ?? raw.address ?? null,
    phase: raw.phase ?? null,
    type: raw.type ?? raw.meter_type ?? null,
    installDate: raw.install_date ?? raw.installDate ?? null,
    // TODO: Add more fields once you see the actual response structure
  };
}

// TODO: Update selectors after inspecting the portal.
function parseMetersFromHtml(html) {
  const $ = cheerio.load(html);
  const meters = [];

  // TODO: Update table selector.
  $('table tbody tr').each((_, row) => {
    const cells = $(row).find('td');
    if (cells.length === 0) return;

    meters.push({
      id: $(cells[0]).text().trim(),
      serialNumber: $(cells[1]).text().trim(),
      status: $(cells[2]).text().trim(),
    });
  });

  logger.debug(`Parsed ${meters.length} meter records.`);
  return meters;
}

function parseConsumptionFromHtml(html) {
  const $ = cheerio.load(html);
  const readings = [];

  $('table tbody tr').each((_, row) => {
    const cells = $(row).find('td');
    if (cells.length === 0) return;

    readings.push({
      timestamp: $(cells[0]).text().trim(),
      kwh: parseFloat($(cells[1]).text().trim()) || null,
    });
  });

  return readings;
}

async function login() {
  await portalClient.login();
  return { success: true, message: 'Logged in to Urja portal' };
}

async function getMeters() {
  const data = await portalClient.getMeters();

  if (typeof data === 'string' && data.trim().startsWith('<')) {
    logger.debug('Response is HTML, parsing with Cheerio');
    return parseMetersFromHtml(data);
  }

  const rawList = Array.isArray(data) ? data : data.meters ?? data.data ?? data.results ?? [];
  return rawList.map(normalizeMeter);
}

async function getMeter(meterId) {
  const data = await portalClient.getMeter(meterId);

  if (typeof data === 'string' && data.trim().startsWith('<')) {
    logger.warn('Meter detail HTML parser not implemented.');
    return {
      error: 'Meter detail HTML parser not implemented.',
    };
  }

  return normalizeMeter(data);
}

async function getConsumption(meterId, queryParams) {
  const data = await portalClient.getConsumption(meterId, queryParams);

  if (typeof data === 'string' && data.trim().startsWith('<')) {
    logger.debug('Consumption response is HTML, parsing with Cheerio');
    return parseConsumptionFromHtml(data);
  }

  const rawList = Array.isArray(data) ? data : data.readings ?? data.data ?? data.results ?? [];
  return rawList.map((r) => ({
    timestamp: r.timestamp ?? r.date ?? r.datetime ?? null,
    kwh: parseFloat(r.kwh ?? r.energy ?? r.consumption ?? 0),
  }));
}

async function getHierarchy() {
  const data = await portalClient.getHierarchy();

  if (typeof data === 'string' && data.trim().startsWith('<')) {
    logger.warn('Hierarchy HTML parser not implemented.');
    return {
      error: 'Hierarchy HTML parser not implemented.',
    };
  }
  return data;
}

module.exports = { login, getMeters, getMeter, getConsumption, getHierarchy };
