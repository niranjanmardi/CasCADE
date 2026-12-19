# Legal Notice, Attribution & Third-Party Integration Compliance

## Modified Work Notice (GNU GPLv3 Section 5(a))

**CasCade** (earlier branded `ISAI Sambavam`, package ID `com.isaisambavam.app`) is a modified derivative work of **BitChord** (<https://github.com/kushagrasinghx/BitChord>), distributed under the **GNU General Public License v3.0 (GPLv3)** (see [LICENSE](LICENSE)).

- **Original Project:** BitChord (Copyright © 2026 Kushagra Singh / BitChord Project and Contributors)
- **Modified Version:** CasCade
- **Modification Date:** December 8, 2026 (ongoing releases through December 2026)
- **Modified-Version Maintainer:** Niranjan V (<https://github.com/niranjanmardi/CasCADE>)
- **Android Application ID:** `com.isaisambavam.app` (TV: `com.isaisambavam.app.tv`, Wear OS: `com.isaisambavam.app`)

In accordance with **GNU GPLv3 Sections 4 and 5**:
1. This software retains all original copyright notices, warranty disclaimers, and appropriate legal notices.
2. This software remains licensed under the **GNU General Public License v3.0 (or later, where specified in individual source files)**.
3. Prominent modification notices have been added in [README.md](README.md), [MAINTAINERS.md](MAINTAINERS.md), and this [NOTICE.md](NOTICE.md).

---

## Preserved Original Credits & Third-Party Licenses

All upstream credits and embedded third-party component notices from BitChord are preserved verbatim across their respective source files and directories:

- **BitChord Creator & Core Architecture:** Kushagra Singh ([@kushagrasinghx](https://github.com/kushagrasinghx)) and all upstream contributors listed in [MAINTAINERS.md](MAINTAINERS.md)
- **Android TV Adaptation:** Nithyanantha (original TV UI contribution)
- **Audio DSP & Native Libraries ([native/third_party/README.md](native/third_party/README.md)):**
  - Signalsmith Stretch (`1.3.2`) & Signalsmith Linear (`0.6.6`) — MIT License (`native/third_party/*/LICENSE.txt`)
  - Google Oboe (`1.11.0`) — Apache-2.0 (`app/src/main/cpp/CMakeLists.txt`)
  - libusb (`1.0.27`) — LGPL-2.1-or-later (`app/src/main/cpp/CMakeLists.txt`)
  - DST Decoder (`app/src/main/cpp/dsd/dst/NOTICE.md`) — LGPL-2.1-or-later (Peter Ross / FFmpeg)
  - Bit-Perfect Exclusive USB Output & Automix Analysis (`Mornye`, `Orchard`, `Beat This!`, `open-unmix`) — LGPL-3.0-only / GPL-3.0-or-later / MIT (`app/src/main/cpp/bitperfect/`, `shared/.../playback/smart/`)
- **UI & Lyrics Libraries / Credits:**
  - `backdrop` / `floatingtabbar` / Compose components (Apache-2.0, Kyant0)
  - Lyrics animation & provider integrations credited in [README.md](README.md): `binimum/am-lyrics`, `lrc.red`, `BiniLyrics`, `BetterLyrics`, `LyricsPlus`, `SimpMusic`, `Unison`, `Megalobiz`, `KuGou`, `LRCLIB`, and `Genius`
- **Fonts (`Vazirmatn`):** SIL Open Font License 1.1 (`OFL-1.1`)

---

## Third-Party Integrations Audit & Pre-Release Status

Before publishing **CasCade** APKs or source builds on Google Play, F-Droid, GitHub Releases, or any public distribution channel, all third-party integrations were audited. Unauthorized auxiliary scrapers and hardcoded credentials have been disabled/retired in this release, while core APIs requiring developer credentials or platform agreements are documented below:

### 1. Unauthorized Scrapers & Credentials Disabled/Retired in CasCade
- **JioSaavn (`SourceRegistry.kt`, `JioSaavnSource.kt`, `JioSaavnService.kt`)**: Retired from built-in sources; undocumented `jiosaavn.com/api.php` calls, spoofed `X-Forwarded-For` IP headers, and hardcoded DES decryption (`38346591`) removed.
- **Spotify Unofficial Scraping (`SpotifyCanvas.kt`, `SpotifyToken.kt`, `SpotifyImporter.kt`, `SpotifyLibrary.kt`, `AccountAndScrobblingScreen.kt`, `SettingsSheet.kt`, `MainActivity.kt`)**: Unofficial `sp_dc` WebView token/TOTP harvesting, Pathfinder GraphQL scraping, Canvas endpoints, and playlist import scraping disabled and hidden from UI pending official **Spotify Web API OAuth 2.0** client credentials.
- **Apple Music Anonymous JWT Scraping (`AppleMusicCanvas.kt`, `AppleArtistArt.kt`, `AppleArtistPhotos.kt`, `CanvasRepository.kt`)**: Deactivated HTML/`music.apple.com` JS-bundle scraping pending an authorized **Apple MusicKit Developer Token**.
- **Tidal Embedded Token (`TidalCanvas.kt`, `CanvasRepository.kt`)**: Hardcoded embed client token (`vNVdglQOjFJJGG2U`) removed and Canvas lookup disabled pending registered **Tidal Developer** credentials.
- **Community Canvas (`CommunityCanvas.kt`, `CanvasRepository.kt`)**: External worker lookup disabled pending explicit hosting/operator permission.
- **Discord User-Token Gateway RPC (`PlaybackService.kt`, `AppSettings.kt`, `AccountAndScrobblingScreen.kt`)**: Disabled by default and omitted from mobile UI (`discordRpcEnabled = false`, gated in `PlaybackService`) because user-account token automation conflicts with Discord Terms of Service and referenced upstream's Discord Application ID.

### 2. Core & Configurable Third-Party Services Requiring Authorization / Credentials Before Public Distribution
- **YouTube / YouTube Music (`Innertube.kt`, `InnerTubeXResolver.kt`, `StreamResolver.kt`, `PoTokenWebView.kt`, `YtMusicLoginScreen.kt`, `NewPipeExtractor`, `InnerTubeX`)**: Core catalog browsing and stream playback still rely on unofficial InnerTube API extraction, player JS signature deobfuscation, BotGuard PoTokens, and user session cookies. Review YouTube Terms of Service compliance or restrict distribution to Local / WebDAV / SMB / authorized user Addon sources before store submission.

### 2. Cloud Backup, Scrobbling, Social & Cast Credentials
- **Google Drive AppData Backup** (`DriveAuth.kt`): Uses Google Play Services OAuth (`drive.appdata`), which authorizes strictly by **Android package name + signing certificate SHA-1**. Because the application ID changed to `com.isaisambavam.app` and release signing uses your release keystore, you must register an OAuth 2.0 Android client for `com.isaisambavam.app` (and your release SHA-1) in Google Cloud Console; otherwise Drive sign-in/backup fails on release builds.
- **Discord Rich Presence** (`DiscordApplication.kt`, `DiscordRPC.kt`, `com.my.kizzy.*`): Connects via user-account token to the Discord v9 Gateway (automated user accounts conflict with Discord's Terms of Service) and references an upstream Discord Application ID (`1543679166967193620`). Register a **CasCade** Discord application (or use official Discord Social/RPC SDK authorization) before shipping.
- **Last.fm API** (`LastFM.kt`, `ArtistFacts.kt`, `app/build.gradle.kts`): Reads `LASTFM_API_KEY` and `LASTFM_SECRET` from `local.properties` or environment variables at build time. Register a CasCade Last.fm API application key before public distribution.
- **ListenBrainz** (`ListenBrainzManager.kt`): Uses public `api.listenbrainz.org` endpoints with per-user tokens (ensure compliance with MetaBrainz API Terms / User-Agent policy).

### 3. Upstream BitChord Backend Services & Compatibility Protocols
- **Addon Hardware Key Attestation (`ADDON_AUTH_URL`)**: Upstream defaults to `https://bitchord-auth.kushagrasingh.in` (`app/build.gradle.kts`, `AddonAuth.kt`), which verifies official upstream signing keys/packages. Modified/fork builds signed with a new release key will not attest against upstream's verifier unless a self-hosted attestation service is configured via `-P` / `local.properties` `ADDON_AUTH_URL`.
- **Listen Together Server (`LISTEN_TOGETHER_SERVER`)**: Upstream defaults to `https://bitchord-listen-together.onrender.com` and deep-link origin `bitchord.kushagrasingh.in`. Deploy your own instance of `backend/` and configure `LISTEN_TOGETHER_SERVER` in `local.properties` / CI secrets for public distribution.
- **Live Open-App Telemetry (`Presence.kt`, `AndroidPresence.kt`)**: Upstream defines `https://api.bitchord.kushagrasingh.in/api/presence`, kept disabled (`enabled = false`) by default in `AndroidPresence.kt` so no open-app telemetry is transmitted upstream.

### 4. Lyrics Providers, Community Artwork, Bundled Assets & Native Codecs
- **Lyrics & Community Canvas Endpoints** (`lrc.red`, `lyrics-api.binimum.org`, `lyrics-api.boidu.dev`, `unison.boidu.dev`, `lyricsplus.*`, `api-lyrics.simpmusic.org`, `lrclib.net`, `genius.com`, `kugou.com`, `vivimusicanvas.mkmdevilmi.workers.dev`, `translate.googleapis.com`): Public/community servers and scrapers carry rate limits, fair-use constraints, and provider terms; verify permission or provide user-selectable opt-in before high-volume store distribution.
- **Bundled Fonts & Trademarks**: Proprietary font files (`app/src/main/res/font/sf_pro_display_*.otf`, `tv/src/main/res/font/google_sans_*.ttf`, `tv/src/main/res/font/minecraft*.otf`) and Dolby/Spotify/Google brand marks should be verified or replaced with permissively licensed equivalents (e.g., Inter / Roboto / OFL fonts) if distributing on commercial stores such as Google Play.
- **FFmpeg AC-4 Native Decoder (`libffmpegJNI.so`)**: Verify patent/codec compliance (Dolby AC-4 / AAC / etc.) in target distribution jurisdictions and ensure matching GPL/LGPL source availability when redistributing prebuilt native binaries.
