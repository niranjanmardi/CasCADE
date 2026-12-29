import type { Playlist, Track } from '@/types/music';
import type { PersistedPlayerSession, ThemeMode } from '@/types/player';

const KEYS = {
  theme: 'cascade_wp_theme_v1',
  favorites: 'cascade_wp_favorites_v1',
  playlists: 'cascade_wp_playlists_v1',
  recent: 'cascade_wp_recent_v1',
  session: 'cascade_wp_session_v1',
} as const;

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined' || !window.localStorage) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode exceptions
  }
}

export const storageService = {
  getTheme(): ThemeMode {
    const val = readJson<string>(KEYS.theme, 'light');
    return val === 'dark' ? 'dark' : 'light';
  },

  setTheme(mode: ThemeMode): void {
    writeJson(KEYS.theme, mode);
  },

  getFavorites(): Track[] {
    return readJson<Track[]>(KEYS.favorites, []).filter((t) => t.source !== 'local');
  },

  setFavorites(tracks: Track[]): void {
    writeJson(
      KEYS.favorites,
      tracks.filter((t) => t.source !== 'local'),
    );
  },

  getPlaylists(): Playlist[] {
    return readJson<Playlist[]>(KEYS.playlists, []).map((pl) => ({
      ...pl,
      tracks: pl.tracks.filter((t) => t.source !== 'local'),
    }));
  },

  setPlaylists(playlists: Playlist[]): void {
    writeJson(
      KEYS.playlists,
      playlists.map((pl) => ({
        ...pl,
        tracks: pl.tracks.filter((t) => t.source !== 'local'),
      })),
    );
  },

  getRecentlyPlayed(): Track[] {
    return readJson<Track[]>(KEYS.recent, []).filter((t) => t.source !== 'local');
  },

  setRecentlyPlayed(tracks: Track[]): void {
    writeJson(
      KEYS.recent,
      tracks.filter((t) => t.source !== 'local').slice(0, 30),
    );
  },

  getPlayerSession(): PersistedPlayerSession | null {
    const session = readJson<PersistedPlayerSession | null>(KEYS.session, null);
    if (!session) return null;
    // Blob URLs from local file imports do not persist across browser reloads.
    const validQueue = session.queue.filter((item) => item.track.source !== 'local');
    if (validQueue.length === 0) {
      return {
        ...session,
        queue: [],
        currentIndex: -1,
        positionSec: 0,
      };
    }
    const clampedIndex = Math.max(0, Math.min(validQueue.length - 1, session.currentIndex));
    return {
      ...session,
      queue: validQueue,
      currentIndex: clampedIndex,
    };
  },

  setPlayerSession(session: PersistedPlayerSession): void {
    const serializableQueue = session.queue.filter((item) => item.track.source !== 'local');
    writeJson(KEYS.session, {
      ...session,
      queue: serializableQueue,
      currentIndex:
        serializableQueue.length === 0
          ? -1
          : Math.max(0, Math.min(serializableQueue.length - 1, session.currentIndex)),
    });
  },
};
