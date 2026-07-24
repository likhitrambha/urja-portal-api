const axios = require('axios');
const { wrapper } = require('axios-cookiejar-support');
const { CookieJar } = require('tough-cookie');
const config = require('../config');
const logger = require('../utils/logger');

// TODO: Replace these values after inspecting the portal in Chrome DevTools.

// TODO: Set after inspecting the login request.
const LOGIN_PATH = process.env.LOGIN_PATH || '';

// TODO: Update after protocol discovery.
const METERS_PATH = process.env.METERS_PATH || '';

const METER_DETAIL_PATH = (id) =>
  `${process.env.METER_DETAIL_PATH || ''}/${id}`;

const CONSUMPTION_PATH = (id) =>
  `${process.env.CONSUMPTION_PATH || ''}/${id}`;

const HIERARCHY_PATH = process.env.HIERARCHY_PATH || '';

class UrjaPortalClient {
  constructor() {
    // Store session cookies
    this.jar = new CookieJar();

    this.http = wrapper(
      axios.create({
        baseURL: config.portalBaseUrl,
        jar: this.jar,
        withCredentials: true,
        timeout: 15000,
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0 Safari/537.36',
          Accept: 'application/json, text/html, */*',
          'Accept-Language': 'en-US,en;q=0.9',
        },
      })
    );

    this._loggedIn = false;
    this._authToken = null;
  }

  isLoggedIn() {
    return this._loggedIn;
  }

  async login() {
    logger.info('Attempting login to Urja portal...');

    // TODO: Verify request payload.
    // TODO: Replace payload after inspecting login request
    const payload = {
      email: config.portalUsername,
      password: config.portalPassword,
    };

    const response = await this.http.post(LOGIN_PATH, payload, {
      headers: { 'Content-Type': 'application/json' },
    });

    // TODO: Inspect the login response body in Chrome DevTools
    // If it returns a JWT token, store it and attach it to future requests
    // If the portal is purely cookie-based, the CookieJar handles it automatically
    if (response.data && response.data.token) {
      this._authToken = response.data.token;
      this.http.defaults.headers.common['Authorization'] = `Bearer ${this._authToken}`;
      logger.debug('JWT token received and stored');
    }

    this._loggedIn = true;
    logger.info('Login successful');
    return true;
  }

  async logout() {
    try {
      // TODO: Confirm if there is a logout endpoint
      // await this.http.post('/api/auth/logout');
      logger.info('Logging out...');
    } catch (err) {
      logger.warn(`Logout endpoint error (ignoring): ${err.message}`);
    } finally {
      this._loggedIn = false;
      this._authToken = null;
      delete this.http.defaults.headers.common['Authorization'];
      await this.jar.removeAllCookies();
    }
  }

  // Detect whether a response means the session has expired
  // The portal might redirect us to /login or return a 401
  _sessionExpired(error) {
    if (!error.response) return false;
    if (error.response.status === 401) return true;

    // TODO: Confirm whether the portal redirects expired sessions
    // Check if the final URL after redirect is the login page
    const finalUrl = error.request?.res?.responseUrl || '';
    if (finalUrl.includes('/login')) return true;

    return false;
  }

  async autoReLogin() {
    logger.warn('Session appears expired — attempting re-login...');
    this._loggedIn = false;
    this._authToken = null;
    delete this.http.defaults.headers.common['Authorization'];
    await this.login();
  }

  // Ensure we are authenticated before making a request
  async ensureAuthenticated() {
    if (!this._loggedIn) {
      await this.login();
    }
  }

  // Thin wrapper around http.get that handles auto re-login on session expiry
  async get(path, params = {}) {
    await this.ensureAuthenticated();

    try {
      const response = await this.http.get(path, { params });
      return response;
    } catch (error) {
      if (this._sessionExpired(error)) {
        await this.autoReLogin();
        // Retry once after re-login
        return await this.http.get(path, { params });
      }
      throw error;
    }
  }

  async getMeters() {
    logger.debug(`GET ${METERS_PATH}`);
    const response = await this.get(METERS_PATH);
    return response.data;
  }

  async getMeter(meterId) {
    const path = METER_DETAIL_PATH(meterId);
    logger.debug(`GET ${path}`);
    const response = await this.get(path);
    return response.data;
  }

  async getConsumption(meterId, queryParams = {}) {
    const path = CONSUMPTION_PATH(meterId);
    logger.debug(`GET ${path}`);
    const response = await this.get(path, queryParams);
    return response.data;
  }

  async getHierarchy() {
    logger.debug(`GET ${HIERARCHY_PATH}`);
    const response = await this.get(HIERARCHY_PATH);
    return response.data;
  }
}

// Export a single shared instance so the session is reused across all requests
// If I exported the class, each controller would create a new instance with no cookies
module.exports = new UrjaPortalClient();
