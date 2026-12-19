# CasCade Official

**Music. Mood. Movement.**  
Official website, APK Download Center, Release Updates, Screenshot Gallery, and Community Reviews platform for **CasCade**, the personalized Android music discovery application by **Niranjan V**.

- **Target Repository**: `https://github.com/niranjanmardi/CasCADE`
- **Android Application Package**: `com.isaisambavam.app`
- **Latest Verified Release**: `CasCade v1.5.0` (`versionCode: 54`, `arm64-v8a`)

---

## Project Overview & Features

- **Cinematic Product Landing Page**: Signature warm white, orange, and red glassmorphism aesthetic with CasCade waveform branding, animated hero preview, feature showcase (`Home`, `Explore`, `Artists`, `Videos`, `Library`, `CasCade Wrapped`), release updates, roadmap, compatibility details, and interactive FAQ.
- **Official APK Download Center**: Displays release metadata, verified `SHA-256` checksum with verification commands, mobile download QR code, share shortcuts (Copy URL, WhatsApp, Telegram, native Web Share), release history, and real D1-backed download analytics (`click` and `success` events — zero fabricated counts).
- **Interactive Screenshot Gallery**: Lazy-loaded mobile mockup frames with swipe navigation and expandable lightbox preview for real captures placed under `public/screenshots/`.
- **Moderated Community Reviews & Feedback**: Star ratings (`1–5`), rating distribution, helpful/report voting, bug reporting, and feature requests backed by Cloudflare D1 with server-side sanitization, rate limiting, and honeypot protection.
- **Protected Admin Dashboard (`/admin`)**: Signed HMAC session authentication backed by server secrets (`ADMIN_PASSWORD_HASH` / `ADMIN_TOKEN_SECRET`) for moderating reviews, triaging bugs/features, and publishing new APK releases.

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

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, React Router 7, Lucide Icons, `qrcode`
- **Backend & API**: Cloudflare Pages Functions + Cloudflare Workers TypeScript router (`backend/src/` + `functions/api/[[path]].ts`)
- **Database**: Cloudflare D1 (SQLite) with migrations in `backend/database/0001_init.sql`
- **Testing**: Vitest (`src/**/*.test.ts`, `backend/**/*.test.ts`)

---

## Installation & Development Setup

Requires **Node.js >= 22** and **pnpm 12** (via `corepack`).

```bash
cd web
corepack pnpm install
cp .env.example .env.local
corepack pnpm dev
```

### Verification Commands

```bash
corepack pnpm typecheck
corepack pnpm test
corepack pnpm build
```

### Local Full-Stack Development (Frontend + D1 API)

```bash
corepack pnpm db:migrate:local
corepack pnpm dev:pages
```

---

## Environment Variables

Copy `.env.example` to `.env.local` (frontend) / `.dev.vars` (local Cloudflare Workers secrets). Never commit real secrets.

| Variable | Scope | Purpose |
|---|---|---|
| `VITE_SITE_URL` | Frontend | Canonical website URL |
| `VITE_API_BASE_URL` | Frontend | API prefix (default `/api`) |
| `VITE_APK_DOWNLOAD_URL` | Frontend | GitHub Release APK download asset URL |
| `VITE_GITHUB_REPO_URL` | Frontend | Public GitHub repository link |
| `VITE_CONTACT_EMAIL` | Frontend | Owner contact email displayed on site |
| `ADMIN_PASSWORD_HASH` | Server Secret | SHA-256 hex digest of admin password |
| `ADMIN_TOKEN_SECRET` | Server Secret | 64-char random hex secret for HMAC tokens |
| `RATE_LIMIT_SALT` | Server Secret | Salt used to hash client IPs for rate limiting |

---

## Deployment Instructions (Cloudflare Pages + D1)

1. Authenticate Wrangler once locally:
   ```bash
   npx wrangler login
   ```
2. Create the D1 database and update `database_id` in `wrangler.toml`:
   ```bash
   npx wrangler d1 create cascade-official-db
   corepack pnpm db:migrate:remote
   ```
3. Configure production secrets in Cloudflare Pages (Settings -> Environment Variables & Secrets):
   - `ADMIN_PASSWORD_HASH`
   - `ADMIN_TOKEN_SECRET`
   - `RATE_LIMIT_SALT`
4. Deploy built site & `/api/*` Pages Functions:
   ```bash
   corepack pnpm build
   npx wrangler pages deploy dist --project-name=cascade-official
   ```
5. Host the signed APK (`CasCade-v1.5.0-ARM64.apk`) on GitHub Releases rather than committing binaries to Git.

---

## License

Preserves upstream GPLv3 license notices (`../LICENSE`, `../NOTICE.md`) for Android/open-source components alongside **CasCade Official** customizations by **Niranjan V**.
