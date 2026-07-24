# Urja Meter Ops API

A REST API wrapper over the Urja Meter Ops legacy portal, built as part of the Flock Energy engineering take-home assignment.

The portal has no public API — it's a browser-only interface. This service reverse-engineers the portal's session flow, handles authentication automatically, and exposes clean REST endpoints so downstream consumers never have to touch the portal directly.

---

## What I Built

A Node.js/Express service that:
- Logs in to the Urja portal on startup and keeps the session alive
- Detects session expiry and re-authenticates automatically
- Fetches data from the portal's internal endpoints
- Normalises the response into consistent JSON
- Exposes it all through documented REST endpoints

---

## Project Structure

```
flock-energy-api/
├── src/
│   ├── config/
│   │   └── index.js          # Reads all env vars in one place
│   ├── client/
│   │   └── UrjaPortalClient.js  # Core: session management + all portal HTTP calls
│   ├── services/
│   │   └── portalService.js  # Data normalisation and Cheerio HTML parsing
│   ├── controllers/
│   │   └── portalController.js  # Thin Express handlers
│   ├── routes/
│   │   └── portalRoutes.js   # Route definitions + Swagger JSDoc
│   ├── middleware/
│   │   ├── errorHandler.js   # Central error handling
│   │   └── requestLogger.js  # Request/response logging
│   ├── utils/
│   │   └── logger.js         # Winston logger setup
│   ├── swagger.js            # Swagger UI and openapi.json export
│   ├── app.js                # Express app setup
│   └── server.js             # Entry point
├── openapi.json              # Auto-generated OpenAPI 3.0 spec
├── PROTOCOL.md               # Portal behaviour notes from DevTools inspection
├── REFLECTION.md             # Honest reflection on the process
├── .env.example              # Environment variable template
├── .gitignore
└── package.json
```

---

## Installation & Running

### Prerequisites
- Node.js v18 or later
- npm

### Setup

```bash
# 1. Clone the repo
git clone <your-repo-url>
cd flock-energy-api

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env
# Open .env and fill in your credentials

# 4. Start the development server (auto-restarts on file changes)
npm run dev

# 5. Or start in production mode
npm start
```

The server starts on `http://localhost:3000` by default.

---

## Environment Variables

Copy `.env.example` to `.env` and fill in the values:

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `PORTAL_BASE_URL` | Yes | — | Base URL of the Urja portal |
| `PORTAL_USERNAME` | Yes | — | Login email |
| `PORTAL_PASSWORD` | Yes | — | Login password |
| `PORT` | No | `3000` | Port for the Express server |
| `LOG_LEVEL` | No | `info` | Winston log level (`error`, `warn`, `info`, `debug`) |
| `SESSION_CHECK_INTERVAL_MS` | No | `300000` | How often to check session health (ms) |

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/v1/auth/login` | Trigger a manual login |
| `GET` | `/api/v1/meters` | List all smart meters |
| `GET` | `/api/v1/meters/:id` | Get details for a specific meter |
| `GET` | `/api/v1/meters/:id/consumption` | Get consumption history |
| `GET` | `/api/v1/hierarchy` | Get the network hierarchy tree |
| `GET` | `/docs` | Swagger UI |
| `GET` | `/openapi.json` | Raw OpenAPI 3.0 spec |
| `GET` | `/health` | Health check |

---

## Sample Requests

```bash
# Health check
curl http://localhost:3000/health

# Trigger login
curl -X POST http://localhost:3000/api/v1/auth/login

# List all meters
curl http://localhost:3000/api/v1/meters

# Get a specific meter
curl http://localhost:3000/api/v1/meters/J100001

# Get consumption for a meter (with optional date range)
curl "http://localhost:3000/api/v1/meters/J100001/consumption?from=2024-01-01&to=2024-01-31"

# Get network hierarchy
curl http://localhost:3000/api/v1/hierarchy
```

---

## Architecture & Design Decisions

### Why Express?
It's the most widely used Node.js web framework and has excellent documentation. For a project this size, I didn't need the performance overhead of Fastify or the conventions of something like Nest.js. Express stays out of the way and is easy to explain.

### Why Axios instead of fetch?
Two reasons. First, `axios-cookiejar-support` gives you a clean way to attach a persistent `CookieJar` to an Axios instance, which is exactly what you need to fake a browser session. Second, Axios has better error handling — it throws on non-2xx responses by default, which made writing the error middleware straightforward. The native `fetch` API doesn't do that, so you'd have to check `response.ok` everywhere.

### Why a CookieJar?
The portal uses cookies to track the logged-in session. A bare Axios instance doesn't save cookies between requests — it treats each request independently. The `tough-cookie` CookieJar combined with `axios-cookiejar-support` makes Axios behave like a real browser: cookies set by the server on one response are automatically sent on the next request.

### Why one `UrjaPortalClient` instance?
I export a single `new UrjaPortalClient()` instance rather than the class. This means every part of the application shares the same session, so login happens once and the cookies are reused everywhere. If I exported the class, each import would create a new instance with an empty CookieJar and login every time.

### Why Cheerio as a fallback?
The portal is a React SPA, which means it calls internal JSON APIs. But some pages might still serve HTML in certain states, and having Cheerio ready means I can handle that without refactoring. It's also useful for edge cases where a portal endpoint returns HTML error pages instead of JSON.

---

## Assumptions

- The portal session is maintained server-side via cookies. The `CookieJar` handles persistence.
- A JWT token may also be returned on login and required in the `Authorization` header — the client handles both cases.
- The portal returns JSON from its internal API endpoints. Cheerio parsers are available as fallback for HTML responses.
- The internal API paths follow RESTful conventions (e.g., `/api/meters`). The actual paths need to be confirmed via DevTools inspection — see `PROTOCOL.md` and the TODO comments in `UrjaPortalClient.js`.
- Session expiry manifests as a 401 response or a redirect to `/login`. Both cases trigger auto re-login.

---

## What I Intentionally Left Out

- **Caching**: No response caching. Every call hits the portal. With more time I'd add a simple in-memory cache with TTL for the meter list and hierarchy (data that doesn't change per-minute).
- **Tests**: No automated tests. I'd add integration tests using a mocked portal client as a next step.
- **Rate limiting**: No protection against someone hammering the API and indirectly hammering the portal.
- **Pagination**: The meters endpoint returns everything in one response. If the portal paginates, this would need to loop through pages.
- **HTTPS**: Running on plain HTTP locally. In production this would sit behind a reverse proxy (nginx) with TLS.

---

## What I'd Improve With More Time

1. **Complete the DevTools inspection** — fill in all the TODO selectors and endpoint paths in `UrjaPortalClient.js` and `portalService.js`
2. **Add a caching layer** — a simple in-memory TTL cache for the meter list
3. **Write integration tests** — mock the portal client and test controllers and services
4. **Better error messages** — distinguish "meter not found" from "portal error" more clearly
5. **Smarter session refresh** — proactively check if the session is still valid on a timer rather than discovering expiry on a failed request

---

## Where to Find the Key Files

| File | Purpose |
|------|---------|
| [PROTOCOL.md](./PROTOCOL.md) | Notes on how the portal actually works |
| [openapi.json](./openapi.json) | OpenAPI 3.0 specification |
| [REFLECTION.md](./REFLECTION.md) | Honest reflection on the process |
| [src/client/UrjaPortalClient.js](./src/client/UrjaPortalClient.js) | Core session + portal logic |
| [src/services/portalService.js](./src/services/portalService.js) | Data normalisation + HTML parsing |

---

## Logs

Logs are written to:
- `logs/combined.log` — all log levels
- `logs/error.log` — errors only
- Console — colourised output during development
