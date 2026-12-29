# CasCade Web Player – Legal Notice & GPLv3 Attribution

This standalone **CasCade Web Player** (`web-player/`) is distributed under the **GNU General Public License v3.0 (GPLv3)** (see root `../LICENSE`) as a derivative web adaptation of queue, playback-state, and lyric-sync concepts from **BitChord** (<https://github.com/kushagrasinghx/BitChord>, Copyright © 2026 Kushagra Singh / BitChord Project and Contributors).

## Preserved Attributions
- **BitChord Core Concepts & Queue Model:** Adapted from `QueueTimeline.kt`, `QueueBuilder.kt`, `QueueSections.kt`, and `LrcLib.kt` (`BACK_RESTARTS_AFTER_MS`, two-tier `USER_QUEUE` / `CONTEXT` / `AUTOPLAY` queueing, artist-capped deduplication, and `.lrc` lyric timing).
- **CasCade Branding & Liquid Glass Web Design:** Created independently for **CasCade** (`Niranjan V`, <https://github.com/niranjanmardi/CasCADE>); no proprietary BitChord visual logos or restricted font assets are included.

## Authorized Audio & Metadata Sources Only
This web player uses only authorized, browser-compatible sources:
- **Audius Discovery API** (`api.audius.co`) for open full-length streaming tracks.
- **iTunes Search & Lookup API** (`itunes.apple.com`) for official catalog metadata and 30-second audio previews.
- **LRCLIB Public Lyrics API** (`lrclib.net`) for synchronized `.lrc` and plain lyrics.
- **User-Selected Local Audio Files** via browser `File` / `URL.createObjectURL` APIs.
