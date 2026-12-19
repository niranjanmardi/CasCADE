# CasCade Official API Server (`web/server`)

Node.js 22+ HTTP & PostgreSQL backend powering **CasCade Official** on **Render** (alongside the React + Vite Static Site).

## Endpoints
- `GET /api/health` — Database connectivity healthcheck
- `GET /api/releases` & `GET /api/releases/latest` — Published APK release metadata
- `GET /api/downloads/stats` & `POST /api/downloads/track` — Real download click & completion telemetry
- `GET /api/reviews` & `POST /api/reviews` — Paginated approved reviews and moderated review submissions
- `POST /api/reviews/:id/helpful` & `POST /api/reviews/:id/report` — Voting & reporting (rate-limited by hashed IP)
- `POST /api/feedback/bug` & `POST /api/feedback/feature` — Bug reports and feature suggestions
- `POST /api/admin/login` & `/api/admin/*` — Server-signed HMAC admin dashboard endpoints

## Database Schema
- [`database/0001_init.sql`](database/0001_init.sql) runs idempotently on server startup (`runMigrations`) to create tables and seed verified CasCade release metadata (`v1.5.0`, `v1.4.0`, `v1.3.3`).

## Local Setup & Integration Tests

```bash
cd web/server
npm install
npm run typecheck
npm test
npm run build
```

To run against a live PostgreSQL instance locally:
```bash
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/cascade_official \
ADMIN_PASSWORD_HASH=<sha256_hex> \
ADMIN_TOKEN_SECRET=<64_char_hex> \
RATE_LIMIT_SALT=<random_salt> \
CORS_ORIGIN=http://localhost:5173 \
npm start
```
