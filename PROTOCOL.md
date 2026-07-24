# PROTOCOL.md — Urja Portal Behaviour Notes

This document records how the Urja Meter Ops portal actually works under the hood.
Fill this in as you inspect the portal using Chrome DevTools.

---

## How to Inspect the Portal

1. Open `https://urja-ops.flockenergy.tech` in Chrome
2. Press `F12` → go to the **Network** tab
3. Check **Preserve log** (so requests survive page redirects)
4. Filter by **Fetch/XHR** to see only API calls
5. Perform the action (login, navigate to meters, etc.) and inspect each request

---

## 1. Authentication

### Login Request

| Property | Finding |
|----------|---------|
| URL | TODO: e.g. `POST /api/auth/login` |
| Content-Type | TODO: `application/json` or `application/x-www-form-urlencoded`? |
| Body fields | TODO: `{ email, password }` or `{ username, password }`? |
| CSRF token required? | TODO: Look for a hidden `__csrf` or `_token` field in the login form |
| Response body | TODO: Does it return `{ token: "..." }` or just set a cookie? |

### Session / Auth Mechanism

| Property | Finding |
|----------|---------|
| Auth method | TODO: JWT token in header, or session cookie? |
| Cookie name | TODO: e.g. `session_id`, `connect.sid`, `access_token` |
| Token storage | TODO: Is the token in `localStorage`, `sessionStorage`, or a cookie? |
| Session expiry | TODO: How long does a session last? |
| Expiry indicator | TODO: Does the portal return 401, or redirect to /login? |

### Logout

| Property | Finding |
|----------|---------|
| Logout URL | TODO: e.g. `POST /api/auth/logout` |

---

## 2. Meters List

| Property | Finding |
|----------|---------|
| URL | TODO: e.g. `GET /api/meters` |
| Auth required | TODO: Yes/No |
| Query params | TODO: e.g. `?page=1&limit=50` |
| Response format | TODO: JSON array or HTML table? |
| JSON fields | TODO: List the field names in the response |

### If the response is HTML

| Property | Finding |
|----------|---------|
| Table selector | TODO: e.g. `table#meters-table tbody tr` |
| Column order | TODO: e.g. col[0]=ID, col[1]=Serial, col[2]=Status |
| Pagination | TODO: Is there a "next page" link? What does it look like? |

---

## 3. Meter Detail

| Property | Finding |
|----------|---------|
| URL pattern | TODO: e.g. `GET /api/meters/{id}` or `/meters/{id}` |
| ID format | TODO: e.g. `J100001` |
| Response format | TODO: JSON or HTML? |
| Fields available | TODO: serial number, status, location, phase, type, install date, etc. |

### If the response is HTML

| Property | Finding |
|----------|---------|
| Serial number selector | TODO: e.g. `#meter-serial` or `.detail-value[data-field="serial"]` |
| Status selector | TODO: |
| Other field selectors | TODO: |

---

## 4. Consumption Data

| Property | Finding |
|----------|---------|
| URL pattern | TODO: e.g. `GET /api/meters/{id}/consumption` |
| Date filter params | TODO: e.g. `?from=2024-01-01&to=2024-01-31` |
| Response format | TODO: JSON or HTML? |
| Data fields | TODO: timestamp, kWh, reading type |
| Granularity | TODO: Hourly? Daily? |

---

## 5. Hierarchy / Network Tree

| Property | Finding |
|----------|---------|
| URL | TODO: e.g. `GET /api/hierarchy` or `/api/transformers` |
| Structure | TODO: Nested JSON? Flat list with parent IDs? |
| Levels | TODO: e.g. Substation → Feeder → Transformer → Meter |

---

## 6. Quirks & Surprises

Document anything unexpected here as you test the portal:

- TODO: Note any inconsistent field names across different API responses
- TODO: Note any pagination quirks
- TODO: Note any rate limiting or throttling
- TODO: Note any CORS headers or other headers the portal requires

---

## 7. Portal Technology Stack (Observations)

| Property | Observation |
|----------|------------|
| Frontend | React SPA (observed from DOM structure) |
| Backend | TODO: Check response headers for `X-Powered-By` or framework hints |
| Auth | TODO: Confirm |
