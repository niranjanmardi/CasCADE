# CasCade Official

**Music. Mood. Movement.**  
Official website, APK Download Center, Release Updates, Screenshot Gallery, and Community Reviews platform for **CasCade**, the personalized Android music discovery application by **Niranjan V**.

- **Repository:** `https://github.com/niranjanmardi/CasCADE`
- **Android Application Package:** `com.isaisambavam.app`
- **Latest Verified Release:** `CasCade v1.5.0` (`versionCode: 54`, `arm64-v8a`)

---

## Project Overview & Features

- **Render Static Site Frontend (`src/`):** Signature warm white, orange, and red glassmorphism aesthetic with CasCade waveform branding, animated hero preview, feature showcase (`Home`, `Explore`, `Artists`, `Videos`, `Library`, `CasCade Wrapped`), release updates, roadmap, compatibility details, interactive screenshot gallery, QR code & checksum download center, and expandable FAQ.
- **Render Node.js + PostgreSQL API (`server/`):** Persistent PostgreSQL database (`server/database/0001_init.sql`) powering download analytics, moderated user reviews, bug reports, feature requests, and HMAC-protected administrator endpoints (`/admin`).
- *(Legacy Cloudflare Workers/D1 files under `backend/`, `functions/`, and `wrangler.toml` are temporarily retained alongside the verified Render implementation during migration.)*

---

## Screenshots Setup (`public/screenshots/`)

Drop authentic Android screenshots of CasCade v1.5.0 into `public/screenshots/` using these exact filenames:

- `splash.png` — Splash Screen
- `startup.png` — Personalized Startup Animation
- `home.png` — Dynamic Bento Home
- `explore.png` — Explore
- `artists.png` — Artists
- `videos.png` — Videos
- `library.png` — Library
- `settings.png` — Settings
- `wrapped.png` — CasCade Wrapped

See [`public/screenshots/README.md`](public/screenshots/README.md) for details.

---

## Technology Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, React Router 7, Lucide Icons, `qrcode`
- **Render Backend API (`server/`):** Node.js 22+ (`node:http` & `node:crypto`), `pg` PostgreSQL driver, `pg-mem` (local SQL integration tests)
- **Database:** Render Managed PostgreSQL (`server/database/0001_init.sql`)
- **Testing:** Vitest (frontend utils + end-to-end backend/PostgreSQL HTTP tests)

---

## Local Development Setup

Requires **Node.js >= 22** and **pnpm 12** (via `corepack`).

### 1. Start the Backend (`web/server`)

```bash
cd web/server
npm install
npm test
npm run build
```

With a local PostgreSQL database (`DATABASE_URL`):
```bash
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/cascade_official \
ADMIN_PASSWORD_HASH=<sha256_hex> \
ADMIN_TOKEN_SECRET=<64_char_hex> \
CORS_ORIGIN=http://localhost:5173 \
npm start
```

### 2. Start & Build the Frontend (`web`)

```bash
cd web
corepack pnpm install
cp .env.example .env.local
corepack pnpm dev
```

`vite.config.ts` proxies `/api/*` requests during local `pnpm dev` to `http://127.0.0.1:3001`.

### Verification Commands

```bash
# Frontend
cd web && corepack pnpm typecheck && corepack pnpm test && corepack pnpm build

# Backend API + PostgreSQL integration tests
cd web/server && npm run typecheck && npm test && npm run build
```

---

## Environment Variables

Copy `.env.example` when configuring local/staging environments. Never commit real secrets.

| Variable | Service | Purpose |
|---|---|---|
| `VITE_SITE_URL` | Frontend (Static Site) | Canonical Render site URL (e.g., `https://cascade-official.onrender.com`) |
| `VITE_API_BASE_URL` | Frontend (Static Site) | Backend API URL (`https://<api-service>.onrender.com/api`) |
| `VITE_APK_DOWNLOAD_URL` | Frontend (Static Site) | GitHub Release APK download asset URL |
| `VITE_GITHUB_REPO_URL` | Frontend (Static Site) | Public GitHub repository link |
| `VITE_CONTACT_EMAIL` | Frontend (Static Site) | Public owner contact email |
| `PORT` | Backend Web Service | Server port (Render injects `PORT` automatically) |
| `DATABASE_URL` | Backend Web Service | Render PostgreSQL connection string |
| `CORS_ORIGIN` | Backend Web Service | Allowed Render Static Site origin (`https://<site>.onrender.com`) |
| `ADMIN_PASSWORD_HASH` | Backend Secret | SHA-256 hex digest of admin dashboard password |
| `ADMIN_TOKEN_SECRET` | Backend Secret | 64-char random hex secret for HMAC tokens |
| `RATE_LIMIT_SALT` | Backend Secret | Salt used to hash client IPs for rate limiting |

---

## Deployment on Render

The repository includes a ready-to-use Render Blueprint at [`../render.yaml`](../render.yaml):

1. Open **Render Dashboard -> New -> Blueprint** and connect `https://github.com/niranjanmardi/CasCADE`.
2. Render provisions:
   - **`cascade-official-db`**: Managed PostgreSQL database
   - **`cascade-official-api`**: Node Web Service (`rootDir: web/server`, `buildCommand: npm install && npm run build`, `startCommand: npm start`, healthcheck `/api/health`)
   - **`cascade-official`**: Render Static Site (`rootDir: web`, `buildCommand: corepack enable && pnpm install --frozen-lockfile && pnpm build`, `staticPublishPath: dist`, SPA rewrite `/* -> /index.html`)
3. Set `ADMIN_PASSWORD_HASH` on **`cascade-official-api`** (`Render` auto-generates `ADMIN_TOKEN_SECRET` and `RATE_LIMIT_SALT`), and confirm `VITE_API_BASE_URL` / `CORS_ORIGIN` match your live `.onrender.com` URLs if your Render service names receive random suffixes.
4. Host the signed APK (`CasCade-v1.5.0-ARM64.apk`) on GitHub Releases rather than committing binaries to Git.

---

## License

Preserves upstream GPLv3 license notices (`../LICENSE`, `../NOTICE.md`) for Android/open-source components alongside **CasCade Official** customizations by **Niranjan V**.
