# Curvvtech Backend – Smart Device Management (Assignment 2)

Production-style Node.js/Express backend demonstrating: Redis caching, JWT + Refresh with rotation/blacklist, WebSocket (Socket.IO) with JWT auth + SSE fallback, data export jobs, rate-limiting, security headers, request logging, health/metrics, Docker setup, and tests.

## Quick Start (Docker)
```bash
cp .env.example .env
docker compose up --build
```

API: http://localhost:8080

## Tech
- Node.js, Express, MongoDB (Mongoose), Redis (ioredis)
- JWT Access (15m) + Refresh (7d) with rotation + blacklist
- CORS, Helmet, Rate Limit (auth vs device ops)
- Request logging with IP
- Redis caching: devices (15m), analytics (5m); invalidation on device updates
- WebSocket (Socket.IO) with JWT auth; SSE `/api/realtime/sse` fallback
- Data export jobs: CSV/JSON with async job + status polling + simulated email log
- Health `/api/health`; Metrics `/api/metrics`
- Dockerfile + docker-compose
- Jest test scaffolds + Postman collection

## Endpoints (highlights)
- Auth: `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/refresh`, `POST /api/auth/logout`
- Devices: `GET /api/devices` (cached), `POST /api/devices`, `PUT /api/devices/:id`, `POST /api/devices/:id/heartbeat`
- Analytics: `GET /api/analytics/summary` (cached 5m)
- Export: `POST /api/export/logs?from=...&to=...&format=csv|json` → `{ jobId }`
- Jobs: `GET /api/export/jobs/:id` → `{ status, filePath }`
- Health/Metrics: `GET /api/health`, `GET /api/metrics`

## Realtime
- WebSocket (Socket.IO) connects with `auth: { token: <ACCESS_TOKEN> }`.
- Heartbeat via `POST /api/devices/:id/heartbeat` broadcasts `device:heartbeat` to org room.
- SSE (fallback): `GET /api/realtime/sse` (demo broadcast wired in controller).

## Performance Notes
- Cached device list target ≤100ms (on cache HIT).
- Analytics cached 5 minutes.
- Connection pooling via Mongoose `maxPoolSize=20`.
- Indexes: `Device.status`, `Device.organizationId`, `Log.deviceId+ts`, `Log.level`.

## Tests
- `npm test` (Jest). Contains example unit + integration placeholders.

## Architecture (simple)
Client ⇄ API (Express)
- Auth, Devices, Analytics, Export, Health
- Redis cache layer
- MongoDB (Mongoose models)
- Socket.IO for realtime; SSE fallback
- Jobs processor (in-process) for exports

## Postman
Import `postman/Curvvtech.postman_collection.json`.

## Notes
- Email notification is simulated via console `[EMAIL]` logs.
- For production, move job runner to a separate worker process/queue.
