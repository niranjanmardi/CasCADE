# CasCade Web Player (`web-player/`)

Standalone Apple-inspired **Liquid Glass** web music player built with **React**, **TypeScript**, **Vite**, **Tailwind CSS**, and **HTML5 Audio / MediaSession API**.

Licensed under **GNU GPLv3** (see `../LICENSE` and [`NOTICE.md`](NOTICE.md)). Completely independent from the Android client (`app/`) and official promotional site (`web/`).

---

## Features

- **Home Feed:** Featured track hero card, Trending Full Tracks (Audius Open API), Featured Albums & Previews (iTunes Search API), and Recently Played.
- **Music Search:** Debounced multi-source search across Tracks, Artists, Albums, and imported Local Audio Files.
- **Artist & Album Browsing:** Dedicated artist profiles and album tracklists with Play All.
- **Two-Tier Queue (Ported from BitChord):** `USER_QUEUE` (`Play Next`, `Add to Queue`), `CONTEXT` tracks, `10s` back-restart rule, deduplication, and Shuffle / Repeat (`Off`, `All`, `One`).
- **Favorites, Playlists & Local Library:** Full CRUD playlists, Favorites, Recently Played, and drag-and-drop local audio playback (`MP3`, `M4A`, `FLAC`, `WAV`, `OGG`).
- **Mini Player & Full-Screen Now Playing:** Persistent Liquid Glass playback bar across routes, dynamic blurred backdrop, synchronized **LRCLIB** `.lrc` lyrics, and Queue drawer.
- **Themes, Shortcuts & Persistence:** Light & Dark Liquid Glass themes, keyboard shortcuts (`Space`, `ArrowLeft`/`ArrowRight`, `Shift+ArrowLeft`/`Right`, `M`, `F`, `Esc`), OS `MediaSession` integration, and `localStorage` session persistence across page refreshes.

---

## Local Development & Verification

```bash
cd web-player
corepack pnpm install
corepack pnpm dev
```

Run typecheck, tests, and production build:

```bash
cd web-player
corepack pnpm typecheck
corepack pnpm test
corepack pnpm build
```

---

## Free Static Hosting Deployment Options

The production bundle outputs to `web-player/dist/` and includes SPA fallback configs ([`public/_redirects`](public/_redirects) and [`vercel.json`](vercel.json)) for zero-cost static hosting:

1. **Cloudflare Pages (Free):**
   - Root directory: `web-player`
   - Build command: `corepack enable && pnpm install --frozen-lockfile && pnpm build`
   - Output directory: `dist`
2. **Netlify (Free):**
   - Base directory: `web-player`
   - Build command: `pnpm build`
   - Publish directory: `dist` (`public/_redirects` handles SPA routing)
3. **Vercel (Free Hobby):**
   - Root directory: `web-player`
   - Framework preset: `Vite` (`vercel.json` handles SPA rewrites)
4. **Render Static Site (when ready to create one manually):**
   - Root directory: `web-player`
   - Build command: `corepack enable && pnpm install && pnpm build`
   - Publish directory: `dist`
   - Rewrite rule: `/* -> /index.html`
