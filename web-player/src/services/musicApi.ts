import type { AlbumSummary, ArtistSummary, LyricLine, LyricsData, Track } from '@/types/music';

const AUDIUS_BASE = 'https://api.audius.co/v1';
const AUDIUS_APP = 'CasCadeWebPlayer';
const ITUNES_BASE = 'https://itunes.apple.com';
const LRCLIB_BASE = 'https://lrclib.net/api';

interface AudiusRawTrack {
  id: string;
  title?: string;
  duration?: number;
  genre?: string;
  mood?: string;
  artwork?: { '150x150'?: string; '480x480'?: string; '1000x1000'?: string } | null;
  user?: { id?: string; name?: string; handle?: string } | null;
}

interface AudiusRawUser {
  id: string;
  name?: string;
  handle?: string;
  follower_count?: number;
  profile_picture?: { '150x150'?: string; '480x480'?: string } | null;
}

interface AudiusRawPlaylist {
  id: string;
  playlist_name?: string;
  is_album?: boolean;
  artwork?: { '480x480'?: string; '1000x1000'?: string } | null;
  user?: { id?: string; name?: string } | null;
}

interface ItunesRawItem {
  wrapperType?: string;
  kind?: string;
  trackId?: number;
  artistId?: number;
  collectionId?: number;
  trackName?: string;
  artistName?: string;
  collectionName?: string;
  artworkUrl100?: string;
  previewUrl?: string;
  trackTimeMillis?: number;
  primaryGenreName?: string;
  releaseDate?: string;
}

interface LrcLibRawItem {
  plainLyrics?: string | null;
  syncedLyrics?: string | null;
}

export function upgradeItunesArtwork(url?: string): string | null {
  if (!url) return null;
  return url.replace(/\/\d+x\d+bb\./, '/600x600bb.');
}

export function mapAudiusTrack(raw: AudiusRawTrack): Track {
  const artworkUrl =
    raw.artwork?.['480x480'] ?? raw.artwork?.['1000x1000'] ?? raw.artwork?.['150x150'] ?? null;
  return {
    id: `audius:${raw.id}`,
    title: raw.title?.trim() || 'Untitled Track',
    artist: raw.user?.name?.trim() || raw.user?.handle || 'Audius Artist',
    artistId: raw.user?.id ? `audius-artist:${raw.user.id}` : undefined,
    album: raw.mood || raw.genre || 'Audius Single',
    artworkUrl,
    streamUrl: `${AUDIUS_BASE}/tracks/${encodeURIComponent(raw.id)}/stream?app_name=${AUDIUS_APP}`,
    durationSec: Number(raw.duration) || 0,
    genre: raw.genre || raw.mood || undefined,
    source: 'audius',
    isPreview: false,
  };
}

export function mapItunesTrack(raw: ItunesRawItem): Track | null {
  if (!raw.trackId || !raw.previewUrl) return null;
  return {
    id: `itunes:${raw.trackId}`,
    title: raw.trackName?.trim() || 'Unknown Track',
    artist: raw.artistName?.trim() || 'Unknown Artist',
    artistId: raw.artistId ? `itunes-artist:${raw.artistId}` : undefined,
    album: raw.collectionName?.trim() || 'Single',
    albumId: raw.collectionId ? `itunes-album:${raw.collectionId}` : undefined,
    artworkUrl: upgradeItunesArtwork(raw.artworkUrl100),
    streamUrl: raw.previewUrl,
    durationSec: 30,
    genre: raw.primaryGenreName,
    source: 'itunes',
    isPreview: true,
  };
}

export function parseLrc(rawLrc: string): LyricLine[] {
  const lines: LyricLine[] = [];
  const pattern = /\[(\d{1,3}):(\d{2})(?:[.:](\d{1,3}))?\]\s*(.*)/;
  for (const row of rawLrc.split(/\r?\n/)) {
    const match = row.match(pattern);
    if (!match) continue;
    const mins = Number(match[1]);
    const secs = Number(match[2]);
    const fracRaw = match[3] ?? '0';
    const frac = fracRaw.length === 3 ? Number(fracRaw) / 1000 : Number(fracRaw) / 100;
    const text = match[4]?.trim() || '';
    if (!text) continue;
    lines.push({
      timeSec: mins * 60 + secs + frac,
      text,
    });
  }
  return lines.sort((a, b) => a.timeSec - b.timeSec);
}

async function fetchJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new Error('You appear to be offline. Reconnect to load online tracks.');
  }
  const res = await fetch(url, { signal });
  if (!res.ok) {
    throw new Error(`Service returned HTTP ${res.status}`);
  }
  return (await res.json()) as T;
}

export async function fetchTrendingAudius(limit = 16, signal?: AbortSignal): Promise<Track[]> {
  const payload = await fetchJson<{ data?: AudiusRawTrack[] }>(
    `${AUDIUS_BASE}/tracks/trending?limit=${limit}&app_name=${AUDIUS_APP}`,
    signal,
  );
  return (payload.data ?? []).map(mapAudiusTrack);
}

export async function fetchTrendingItunesDiscovery(
  term = 'Anirudh Ravichander Tamil',
  limit = 12,
  signal?: AbortSignal,
): Promise<Track[]> {
  const payload = await fetchJson<{ results?: ItunesRawItem[] }>(
    `${ITUNES_BASE}/search?term=${encodeURIComponent(term)}&media=music&entity=song&limit=${limit}`,
    signal,
  );
  return (payload.results ?? []).map(mapItunesTrack).filter((t): t is Track => t !== null);
}

export async function searchCatalog(
  query: string,
  sourceFilter: 'all' | 'audius' | 'itunes' = 'all',
  signal?: AbortSignal,
): Promise<{
  tracks: Track[];
  artists: ArtistSummary[];
  albums: AlbumSummary[];
  warnings: string[];
}> {
  const clean = query.trim();
  if (!clean) {
    return { tracks: [], artists: [], albums: [], warnings: [] };
  }

  const warnings: string[] = [];
  const tracks: Track[] = [];
  const artists: ArtistSummary[] = [];
  const albums: AlbumSummary[] = [];

  const tasks: Promise<void>[] = [];

  if (sourceFilter === 'all' || sourceFilter === 'audius') {
    tasks.push(
      fetchJson<{ data?: AudiusRawTrack[] }>(
        `${AUDIUS_BASE}/tracks/search?query=${encodeURIComponent(clean)}&limit=12&app_name=${AUDIUS_APP}`,
        signal,
      )
        .then((res) => {
          tracks.push(...(res.data ?? []).map(mapAudiusTrack));
        })
        .catch((err: unknown) => {
          if ((err as Error)?.name !== 'AbortError') {
            warnings.push('Audius track search unavailable right now.');
          }
        }),
    );

    tasks.push(
      fetchJson<{ data?: AudiusRawUser[] }>(
        `${AUDIUS_BASE}/users/search?query=${encodeURIComponent(clean)}&limit=8&app_name=${AUDIUS_APP}`,
        signal,
      )
        .then((res) => {
          for (const u of res.data ?? []) {
            artists.push({
              id: `audius-artist:${u.id}`,
              name: u.name?.trim() || u.handle || 'Artist',
              subtitle: u.follower_count ? `${u.follower_count.toLocaleString()} followers` : 'Audius',
              artworkUrl: u.profile_picture?.['480x480'] ?? u.profile_picture?.['150x150'] ?? null,
              source: 'audius',
            });
          }
        })
        .catch(() => {}),
    );

    tasks.push(
      fetchJson<{ data?: AudiusRawPlaylist[] }>(
        `${AUDIUS_BASE}/playlists/search?query=${encodeURIComponent(clean)}&limit=8&app_name=${AUDIUS_APP}`,
        signal,
      )
        .then((res) => {
          for (const p of res.data ?? []) {
            albums.push({
              id: `audius-album:${p.id}`,
              title: p.playlist_name?.trim() || 'Collection',
              artist: p.user?.name?.trim() || 'Audius',
              artistId: p.user?.id ? `audius-artist:${p.user.id}` : undefined,
              artworkUrl: p.artwork?.['480x480'] ?? p.artwork?.['1000x1000'] ?? null,
              source: 'audius',
            });
          }
        })
        .catch(() => {}),
    );
  }

  if (sourceFilter === 'all' || sourceFilter === 'itunes') {
    tasks.push(
      fetchJson<{ results?: ItunesRawItem[] }>(
        `${ITUNES_BASE}/search?term=${encodeURIComponent(clean)}&media=music&entity=song&limit=15`,
        signal,
      )
        .then((res) => {
          const mapped = (res.results ?? [])
            .map(mapItunesTrack)
            .filter((t): t is Track => t !== null);
          tracks.push(...mapped);

          const seenArtists = new Set(artists.map((a) => a.name.toLowerCase()));
          const seenAlbums = new Set(albums.map((al) => al.id));

          for (const item of res.results ?? []) {
            if (item.artistId && item.artistName && !seenArtists.has(item.artistName.toLowerCase())) {
              seenArtists.add(item.artistName.toLowerCase());
              artists.push({
                id: `itunes-artist:${item.artistId}`,
                name: item.artistName,
                subtitle: item.primaryGenreName || 'Artist',
                artworkUrl: upgradeItunesArtwork(item.artworkUrl100),
                source: 'itunes',
              });
            }
            if (item.collectionId && item.collectionName) {
              const albId = `itunes-album:${item.collectionId}`;
              if (!seenAlbums.has(albId)) {
                seenAlbums.add(albId);
                albums.push({
                  id: albId,
                  title: item.collectionName,
                  artist: item.artistName || 'Artist',
                  artistId: item.artistId ? `itunes-artist:${item.artistId}` : undefined,
                  artworkUrl: upgradeItunesArtwork(item.artworkUrl100),
                  year: item.releaseDate?.slice(0, 4),
                  genre: item.primaryGenreName,
                  source: 'itunes',
                });
              }
            }
          }
        })
        .catch((err: unknown) => {
          if ((err as Error)?.name !== 'AbortError') {
            warnings.push('iTunes catalog search unavailable right now.');
          }
        }),
    );
  }

  await Promise.all(tasks);
  return { tracks, artists, albums, warnings };
}

export async function fetchArtistDetail(
  artistId: string,
  signal?: AbortSignal,
): Promise<{ artist: ArtistSummary; tracks: Track[]; albums: AlbumSummary[] }> {
  if (artistId.startsWith('audius-artist:')) {
    const rawId = artistId.replace('audius-artist:', '');
    const [userRes, tracksRes] = await Promise.all([
      fetchJson<{ data?: AudiusRawUser }>(
        `${AUDIUS_BASE}/users/${encodeURIComponent(rawId)}?app_name=${AUDIUS_APP}`,
        signal,
      ),
      fetchJson<{ data?: AudiusRawTrack[] }>(
        `${AUDIUS_BASE}/users/${encodeURIComponent(rawId)}/tracks?limit=25&app_name=${AUDIUS_APP}`,
        signal,
      ),
    ]);
    const user = userRes.data;
    return {
      artist: {
        id: artistId,
        name: user?.name?.trim() || user?.handle || 'Audius Artist',
        subtitle: user?.follower_count
          ? `${user.follower_count.toLocaleString()} followers • Audius`
          : 'Audius Artist',
        artworkUrl: user?.profile_picture?.['480x480'] ?? user?.profile_picture?.['150x150'] ?? null,
        source: 'audius',
      },
      tracks: (tracksRes.data ?? []).map(mapAudiusTrack),
      albums: [],
    };
  }

  const rawId = artistId.replace('itunes-artist:', '');
  const res = await fetchJson<{ results?: ItunesRawItem[] }>(
    `${ITUNES_BASE}/lookup?id=${encodeURIComponent(rawId)}&entity=song,album&limit=30`,
    signal,
  );
  const items = res.results ?? [];
  const artistItem = items.find((i) => i.wrapperType === 'artist');
  const tracks = items.map(mapItunesTrack).filter((t): t is Track => t !== null);
  const albums: AlbumSummary[] = items
    .filter((i) => i.wrapperType === 'collection' && i.collectionId)
    .map((i) => ({
      id: `itunes-album:${i.collectionId}`,
      title: i.collectionName || 'Album',
      artist: i.artistName || artistItem?.artistName || 'Artist',
      artistId,
      artworkUrl: upgradeItunesArtwork(i.artworkUrl100),
      year: i.releaseDate?.slice(0, 4),
      genre: i.primaryGenreName,
      source: 'itunes',
    }));

  return {
    artist: {
      id: artistId,
      name: artistItem?.artistName || tracks[0]?.artist || 'Artist',
      subtitle: artistItem?.primaryGenreName || 'Catalog Previews',
      artworkUrl: tracks[0]?.artworkUrl ?? albums[0]?.artworkUrl ?? null,
      source: 'itunes',
    },
    tracks,
    albums,
  };
}

export async function fetchAlbumDetail(
  albumId: string,
  signal?: AbortSignal,
): Promise<{ album: AlbumSummary; tracks: Track[] }> {
  if (albumId.startsWith('audius-album:')) {
    const rawId = albumId.replace('audius-album:', '');
    const res = await fetchJson<{ data?: Array<AudiusRawPlaylist & { tracks?: AudiusRawTrack[] }> }>(
      `${AUDIUS_BASE}/playlists/${encodeURIComponent(rawId)}?app_name=${AUDIUS_APP}`,
      signal,
    );
    const pl = res.data?.[0];
    const tracks = (pl?.tracks ?? []).map(mapAudiusTrack);
    return {
      album: {
        id: albumId,
        title: pl?.playlist_name?.trim() || 'Collection',
        artist: pl?.user?.name?.trim() || 'Audius',
        artistId: pl?.user?.id ? `audius-artist:${pl.user.id}` : undefined,
        artworkUrl: pl?.artwork?.['480x480'] ?? tracks[0]?.artworkUrl ?? null,
        source: 'audius',
      },
      tracks,
    };
  }

  const rawId = albumId.replace('itunes-album:', '');
  const res = await fetchJson<{ results?: ItunesRawItem[] }>(
    `${ITUNES_BASE}/lookup?id=${encodeURIComponent(rawId)}&entity=song`,
    signal,
  );
  const items = res.results ?? [];
  const col = items.find((i) => i.wrapperType === 'collection');
  const tracks = items.map(mapItunesTrack).filter((t): t is Track => t !== null);
  return {
    album: {
      id: albumId,
      title: col?.collectionName || tracks[0]?.album || 'Album',
      artist: col?.artistName || tracks[0]?.artist || 'Artist',
      artistId: col?.artistId ? `itunes-artist:${col.artistId}` : undefined,
      artworkUrl: upgradeItunesArtwork(col?.artworkUrl100) ?? tracks[0]?.artworkUrl ?? null,
      year: col?.releaseDate?.slice(0, 4),
      genre: col?.primaryGenreName,
      source: 'itunes',
    },
    tracks,
  };
}

export async function fetchLyricsForTrack(
  track: Track,
  signal?: AbortSignal,
): Promise<LyricsData | null> {
  const query = `${track.title} ${track.artist}`.trim();
  const rows = await fetchJson<LrcLibRawItem[]>(
    `${LRCLIB_BASE}/search?q=${encodeURIComponent(query)}`,
    signal,
  );
  const best = rows.find((r) => r.syncedLyrics) ?? rows.find((r) => r.plainLyrics);
  if (!best) return null;
  return {
    synced: best.syncedLyrics ? parseLrc(best.syncedLyrics) : [],
    plain: best.plainLyrics ?? null,
    sourceLabel: 'LRCLIB',
  };
}
