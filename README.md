<div align="center">

<br/>
<img src="Logo.png" alt="CasCade logo" width="240" />

# CasCade

### Music. Mood. Movement. — Personalized Android Music Discovery & Official Website

<br/>

[![Latest release](https://img.shields.io/github/v/release/niranjanmardi/CasCADE?style=for-the-badge&labelColor=0d1117)](https://github.com/niranjanmardi/CasCADE/releases)
[![License](https://img.shields.io/github/license/niranjanmardi/CasCADE?style=for-the-badge&labelColor=0d1117)](https://github.com/niranjanmardi/CasCADE/blob/main/LICENSE)
[![Platform](https://img.shields.io/badge/Platform-Android%20(ARM64)-FF6B00?style=for-the-badge&labelColor=0d1117)](#download)

<br/>

[**Features**](#features) · [**Screenshots**](#screenshots) · [**Download**](#download) · [**Official Website**](#official-website-web) · [**Build**](#installation--build-instructions) · [**Architecture**](#architecture) · [**License**](#license--attribution)

</div>

> [!IMPORTANT]
> **GNU GPLv3 Modification Notice:** **CasCade** (`com.isaisambavam.app`, release `v1.5.0`) is maintained by **Niranjan V** (<https://github.com/niranjanmardi/CasCADE>) under the **GNU General Public License v3.0 (GPLv3)** as a modified derivative of [BitChord](https://github.com/kushagrasinghx/BitChord) (originally created by Kushagra Singh / BitChord Project). See [LICENSE](LICENSE) and [NOTICE.md](NOTICE.md).
>
> CasCade is not affiliated with, endorsed by, or connected to YouTube, Google, Spotify, Apple, Tidal, JioSaavn, or Discord in any way.

---

## Features

- **Signature Light Theme & Liquid Glass by Default:** First-time users launch into CasCade's warm white-to-peach Signature Light palette paired with real backdrop-sampled frosted navigation bars on Android 12+, with `Light`, `Dark`, `AMOLED`, and `System` appearance modes customizable without overwriting saved preferences.
- **Personalized Animated Onboarding & Startup:** Collects local display name, optional age, and favourite artists to personalize recommendations locally on-device with no remote account required.
- **Dynamic Bento Home Feed:** Continuous vertical Bento feed with large Recommended For You hero artwork, circular artist rows, asymmetric album grids, elastic CasCade pull-to-refresh, and back-to-top scrolling while keeping chosen artists and music language preferences stable across refreshes.
- **Dedicated Artists & Videos Tabs:** Updated 5-tab navigation (`Home · Explore · Artists · Videos · Library`) featuring artist portraits and collections in `Artists`, category-filtered 16:9 music videos in `Videos`, moods/genres in `Explore`, and top-bar Search.
- **Responsive Playback & Local Library:** Media3 / ExoPlayer playback with service-readiness waiting so quick track taps register cleanly, synchronized lyrics, 7-band DSP equalizer, sleep timer, playlists, local favourites, offline downloads, and local device audio folders.
- **CasCade Wrapped & Multilingual Filtering:** Local-first analytics tracking real qualified listening duration and stable Music Age alongside language preferences (Tamil, English, Hindi, Malayalam, Telugu, Kannada, Punjabi, Bengali, Marathi, and global catalogues).

---

## Screenshots

All captures below are real emulator/device screenshots from **CasCade v1.5.0**:

| Home Feed | Frosted Mini-Player | Personalized Artists | Explore |
|---|---|---|---|
| <img src="web/public/screenshots/home.png" alt="CasCade Home" width="210" /> | <img src="web/public/screenshots/home_playing.png" alt="CasCade Mini-Player" width="210" /> | <img src="web/public/screenshots/artists.png" alt="CasCade Artists" width="210" /> | <img src="web/public/screenshots/explore.png" alt="CasCade Explore" width="210" /> |

| Videos Tab | Library | Settings | Onboarding |
|---|---|---|---|
| <img src="web/public/screenshots/videos.png" alt="CasCade Videos" width="210" /> | <img src="web/public/screenshots/library.png" alt="CasCade Library" width="210" /> | <img src="web/public/screenshots/settings.png" alt="CasCade Settings" width="210" /> | <img src="web/public/screenshots/startup.png" alt="CasCade Onboarding" width="210" /> |

---

## Official Website (`web/`)

The official CasCade product website and API service live in [`web/`](web/README.md):

- **App-Inspired Signature Light Frontend (`web/src/`):** Frosted light glass aesthetic matching CasCade on Android, simplified to Navbar (`Home · Features · Screenshots · Download`), Hero preview, interactive Features showcase, responsive Screenshot Gallery with swipe and lightbox, clean APK Download section with QR code & SHA-256 checksum, and minimal Footer.
- **Render Node.js + PostgreSQL API (`web/server/`):** Persistent PostgreSQL database (`web/server/database/0001_init.sql`) powering download click tracking, releases manifest, feedback/reviews management, and private HMAC-authenticated `/admin` dashboard routes deployed via [`render.yaml`](render.yaml).

---

## Technology Stack

| Layer | Technologies |
|---|---|
| **Android App (`app/`, `shared/`, `sharedUi/`)** | Kotlin, Jetpack Compose, Material 3, Media3 / ExoPlayer, Haze, Room / SharedPreferences, C++/NDK DSP |
| **Official Website (`web/`)** | React 19, TypeScript, Vite 7, Tailwind CSS v4, React Router 7, Vitest, `qrcode` |
| **Website API & DB (`web/server/`)** | Node.js 22 HTTP API, `pg`, `pg-mem` integration tests, **Render Managed PostgreSQL** ([`render.yaml`](render.yaml)) |
| **Listen Together Server (`backend/`)** | Go, WebSockets ([`backend/README.md`](backend/README.md)) |

---

## Architecture

- `app/` — Android Jetpack Compose client, Media3 playback service, adaptive/Liquid Glass UI, settings, onboarding, Wrapped analytics, and home-screen widget
- `shared/` & `sharedUi/` — Kotlin Multiplatform domain models, catalogue repositories, sync/scrobbling clients, and shared UI primitives
- `native/` — C++ audio DSP & spatial processing native bindings
- `web/` — Official CasCade website (React + Vite Static Site) and `web/server/` (Node.js + PostgreSQL backend API)
- `backend/` — Go real-time Listen Together synchronization server
- `desktopApp/`, `webApp/`, `tv/`, `wearos/` — Multi-platform workspace targets preserved from upstream

---

## Download

- **Latest Release:** [`CasCade v1.5.0` (ARM64 / `arm64-v8a`)](https://github.com/niranjanmardi/CasCADE/releases)
- **Package ID:** `com.isaisambavam.app` (`versionCode: 54`)
- **APK Filename:** `CasCade-v1.5.0-ARM64.apk` (`45,959,471` bytes / `43.83 MiB`)
- **SHA-256:** `6E3DC9F6B709F4CEB8214AD329EE12624B9FAE50173419A777EEAEBD8FEFD6E2`

Sideloading on Android requires enabling *"Install unknown apps"* for your browser or file manager when prompted.

---

## Installation & Build Instructions

### Android APK (`app/`)

1. Configure local signing (`keystore.properties`) and SDK path (`local.properties`) outside Git (see `keystore.properties.example`).
2. Run unit tests:
   ```bash
   ./gradlew :shared:testDebugUnitTest :app:testProdDebugUnitTest
   ```
3. Build signed release APKs:
   ```bash
   ./gradlew :app:assembleProdRelease
   ```
   Output APK (`arm64-v8a`): `app/build/outputs/apk/prod/release/app-prod-arm64-v8a-release.apk`

### Official Website & API (`web/` & `web/server/`)

1. Install dependencies (Node.js 22+ with Corepack):
   ```bash
   cd web
   corepack pnpm install
   cp .env.example .env.local
   ```
2. Typecheck, test, and build:
   ```bash
   corepack pnpm typecheck && corepack pnpm test && corepack pnpm build
   ```
3. Verify the backend API:
   ```bash
   cd web/server
   npm install && npm run typecheck && npm test && npm run build
   ```

---

## Contributing

Contributions are welcome! Please read:
- [Contributing Guide](CONTRIBUTING.md)
- [Code of Conduct](CODE_OF_CONDUCT.md)
- [Maintainers](MAINTAINERS.md)
- [Security Policy](SECURITY.md)
- [Legal Notice & Compliance](NOTICE.md)

---

## License & Attribution

Licensed under the **GNU General Public License v3.0 (GPLv3)**. See [LICENSE](LICENSE) for full license terms.

Upstream architecture & open-source credits belong to **Kushagra Singh** and the original [BitChord](https://github.com/kushagrasinghx/BitChord) contributors, plus all third-party libraries and lyric providers credited in [NOTICE.md](NOTICE.md) and [MAINTAINERS.md](MAINTAINERS.md).
