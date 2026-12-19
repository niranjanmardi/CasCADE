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

[**Features**](#features) · [**Screenshots**](#screenshots) · [**Download**](#download) · [**Official Website**](#official-website) · [**Build**](#installation--build-instructions) · [**Contributing**](#contributing) · [**License**](#license--attribution)

</div>

> [!IMPORTANT]
> **GNU GPLv3 Modification Notice:** **CasCade** (`com.isaisambavam.app`, release `v1.5.0`) is maintained by **Niranjan V** (<https://github.com/niranjanmardi/CasCADE>) under the **GNU General Public License v3.0 (GPLv3)** as a modified derivative of [BitChord](https://github.com/kushagrasinghx/BitChord) (originally created by Kushagra Singh / BitChord Project). See [LICENSE](LICENSE) and [NOTICE.md](NOTICE.md).
>
> CasCade is not affiliated with, endorsed by, or connected to YouTube, Google, Spotify, Apple, Tidal, JioSaavn, or Discord in any way.

---

## Features

- **Personalized Animated Startup:** Reveals the CasCade waveform logo, your saved display name, Listening Age, selected artists, and music language preferences.
- **Dynamic Bento Home Feed:** Continuous vertical discovery feed mixing large hero posters, asymmetric trios, circular artist portraits, dual square album grids, and compact track stacks while preserving your selected artists and language filters across refreshes.
- **Dedicated Artists Destination:** Displays your favourite artists, language-matched artist recommendations, collections, and playable tracks.
- **Dedicated Videos Destination:** Official music videos and visual performances across Recommended, Official Videos, From Artists, and Trending categories with independent video playback handling.
- **Explore & Library:** Mood and genre discovery, local favourites, playlists, offline downloads, and on-device music management.
- **CasCade Wrapped & Listening Age:** Local-first analytics tracking real qualified playback duration, top artists, eras, and stable Music Age cards.
- **Signature Theme System:** Smooth white, soft-peach, orange, and red gradient styling (`Light`, `Dark`, `AMOLED`, and `System`) with translucent frosted bars and a Liquid Glass home-screen widget.
- **Multilingual Filtering:** Dedicated preferences for Tamil, English, Hindi, Malayalam, Telugu, Kannada, Punjabi, Bengali, Marathi, and global listening.

---

## Screenshots

Authentic Android screenshots (`splash.png`, `startup.png`, `home.png`, `explore.png`, `artists.png`, `videos.png`, `library.png`, `settings.png`, `wrapped.png`) are showcased in the interactive gallery under [`web/public/screenshots/`](web/public/screenshots/README.md). Drop verified device captures into `web/public/screenshots/` to display them automatically across the official website gallery and hero preview.

---

## Official Website (`web/`)

The complete source code for **CasCade Official** lives in [`web/`](web/README.md) and includes:

- **Landing Sections:** Hero (`Music. Mood. Movement.`), About CasCade, Interactive Feature Showcase, Responsive Screenshot Gallery, What's New, Roadmap, FAQ, App Compatibility, and Contact.
- **Download Center:** Version metadata, verified SHA-256 checksum & verification commands, mobile download QR code, share links, and release history.
- **Backend & Admin Dashboard (`web/server/`):** Node.js 22+ API service + **Render PostgreSQL** (`web/server/database/0001_init.sql`) for download click/completion tracking, moderated user reviews, bug reports, feature suggestions, and HMAC-protected administrator authentication (`/admin`). *(Legacy Cloudflare Workers/D1 files are retained alongside during migration verification.)*

*Note: Render Static Site, Web Service, and PostgreSQL Blueprint configuration lives in [`render.yaml`](render.yaml) and is documented in [`web/README.md`](web/README.md).*

---

## Technology Stack

| Layer | Technologies |
|---|---|
| **Android App (`app/`, `shared/`, `sharedUi/`)** | Kotlin, Jetpack Compose, Material 3, Media3 / ExoPlayer, Haze, Room / SharedPreferences, C++/NDK DSP |
| **Official Website (`web/`)** | React 19, TypeScript, Vite, Tailwind CSS v4, React Router 7, Vitest, `qrcode` |
| **Website API & DB (`web/server/`)** | Node.js 22 HTTP API, `pg` driver, **Render Managed PostgreSQL** ([`render.yaml`](render.yaml)) |
| **Listen Together Server (`backend/`)** | Go, WebSockets (`render.yaml` deployment blueprint) |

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

### Official Website (`web/`)

1. Install dependencies (Node.js 22+ with Corepack):
   ```bash
   cd web
   corepack pnpm install
   cp .env.example .env.local
   ```
2. Typecheck, test, and build:
   ```bash
   corepack pnpm typecheck
   corepack pnpm test
   corepack pnpm build
   ```
3. Deploy the Static Site, Node API, and PostgreSQL database on **Render** using [`render.yaml`](render.yaml) and [`web/README.md`](web/README.md).

---

## Download

- **Latest Release:** [`CasCade v1.5.0` (ARM64 / `arm64-v8a`)](https://github.com/niranjanmardi/CasCADE/releases)
- **Package ID:** `com.isaisambavam.app` (`versionCode: 54`)
- **APK Filename:** `CasCade-v1.5.0-ARM64.apk` (`45,959,471` bytes / `43.83 MiB`)
- **SHA-256:** `AC5DEF637E6C3A64EB1AB2449DFB0D2A07839F810A6BE7EAE03CC345CF68EF48`

Sideloading on Android requires enabling *"Install unknown apps"* for your browser or file manager when prompted.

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
