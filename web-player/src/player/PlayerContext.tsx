import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { AudioEngine } from './audioEngine';
import { syncMediaSessionMetadata } from './mediaSession';
import {
  BACK_RESTARTS_AFTER_SEC,
  buildContextQueue,
  clearUpcomingUserQueue,
  consumePlayedUserQueue,
  createQueueEntry,
  insertUserQueueItem,
} from './queueManager';
import { importLocalAudioFiles } from '@/services/localFilesService';
import { storageService } from '@/services/storageService';
import type { Playlist, Track } from '@/types/music';
import type { EqPresetId, QueueItem, RepeatMode, ThemeMode } from '@/types/player';

export interface PlayerContextValue {
  // Playback state
  queue: QueueItem[];
  currentIndex: number;
  currentTrack: Track | null;
  isPlaying: boolean;
  isBuffering: boolean;
  currentTimeSec: number;
  durationSec: number;
  volume: number;
  muted: boolean;
  repeatMode: RepeatMode;
  shuffle: boolean;
  eqPreset: EqPresetId;
  audioError: string | null;
  nowPlayingOpen: boolean;
  theme: ThemeMode;
  toast: string | null;

  // Library state
  favorites: Track[];
  playlists: Playlist[];
  recentlyPlayed: Track[];
  localTracks: Track[];

  // Playback actions
  playTrack: (track: Track, contextTracks?: Track[]) => void;
  playQueueIndex: (index: number) => void;
  togglePlayPause: () => void;
  nextTrack: () => void;
  previousTrack: () => void;
  seek: (seconds: number) => void;
  setVolume: (value: number) => void;
  toggleMute: () => void;
  cycleRepeat: () => void;
  toggleShuffle: () => void;
  setEqPreset: (preset: EqPresetId) => void;
  clearError: () => void;
  setNowPlayingOpen: (open: boolean) => void;
  toggleTheme: () => void;

  // Queue actions
  playNext: (track: Track) => void;
  addToQueue: (track: Track) => void;
  removeFromQueue: (entryId: string) => void;
  clearUserQueue: () => void;

  // Favorites, playlists & local library actions
  isFavorite: (trackId: string) => boolean;
  toggleFavorite: (track: Track) => void;
  createPlaylist: (name: string, description?: string, initialTrack?: Track) => Playlist;
  renamePlaylist: (playlistId: string, name: string) => void;
  deletePlaylist: (playlistId: string) => void;
  addTrackToPlaylist: (playlistId: string, track: Track) => void;
  removeTrackFromPlaylist: (playlistId: string, trackId: string) => void;
  importLocalFiles: (files: FileList | File[]) => Track[];
}

export const PlayerContext = createContext<PlayerContextValue | null>(null);

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function PlayerProvider({ children }: { children: ReactNode }) {
  const initialSession = useMemo(() => storageService.getPlayerSession(), []);

  const [queue, setQueue] = useState<QueueItem[]>(() => initialSession?.queue ?? []);
  const [currentIndex, setCurrentIndex] = useState<number>(() => initialSession?.currentIndex ?? -1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [currentTimeSec, setCurrentTimeSec] = useState<number>(
    () => initialSession?.positionSec ?? 0,
  );
  const [durationSec, setDurationSec] = useState<number>(
    () =>
      initialSession && initialSession.currentIndex >= 0
        ? initialSession.queue[initialSession.currentIndex]?.track.durationSec ?? 0
        : 0,
  );
  const [volume, setVolumeState] = useState<number>(() => initialSession?.volume ?? 0.85);
  const [muted, setMutedState] = useState<boolean>(() => initialSession?.muted ?? false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>(() => initialSession?.repeatMode ?? 'off');
  const [shuffle, setShuffle] = useState<boolean>(() => initialSession?.shuffle ?? false);
  const [eqPreset, setEqPreset] = useState<EqPresetId>(() => initialSession?.eqPreset ?? 'balanced');
  const [audioError, setAudioError] = useState<string | null>(null);
  const [nowPlayingOpen, setNowPlayingOpen] = useState(false);
  const [theme, setTheme] = useState<ThemeMode>(() => storageService.getTheme());
  const [toast, setToast] = useState<string | null>(null);

  const [favorites, setFavorites] = useState<Track[]>(() => storageService.getFavorites());
  const [playlists, setPlaylists] = useState<Playlist[]>(() => storageService.getPlaylists());
  const [recentlyPlayed, setRecentlyPlayed] = useState<Track[]>(() =>
    storageService.getRecentlyPlayed(),
  );
  const [localTracks, setLocalTracks] = useState<Track[]>([]);

  const engineRef = useRef<AudioEngine | null>(null);
  const queueRef = useRef(queue);
  const indexRef = useRef(currentIndex);
  const timeRef = useRef(currentTimeSec);
  const repeatRef = useRef(repeatMode);
  const shuffleRef = useRef(shuffle);
  queueRef.current = queue;
  indexRef.current = currentIndex;
  timeRef.current = currentTimeSec;
  repeatRef.current = repeatMode;
  shuffleRef.current = shuffle;

  const currentTrack = currentIndex >= 0 && currentIndex < queue.length ? queue[currentIndex].track : null;

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2400);
  }, []);

  const recordRecent = useCallback((track: Track) => {
    setRecentlyPlayed((prev) => {
      const next = [track, ...prev.filter((t) => t.id !== track.id)].slice(0, 30);
      storageService.setRecentlyPlayed(next);
      return next;
    });
  }, []);

  const loadEntryAt = useCallback(
    (items: QueueItem[], idx: number, startSec = 0, autoPlay = true) => {
      const target = items[idx];
      if (!target) return;
      setAudioError(null);
      setCurrentTimeSec(startSec);
      setDurationSec(target.track.durationSec);
      if (autoPlay) {
        recordRecent(target.track);
      }
      void engineRef.current?.loadAndPlay(target.track.streamUrl, startSec, autoPlay);
    },
    [recordRecent],
  );

  const nextTrack = useCallback(() => {
    const q = queueRef.current;
    const idx = indexRef.current;
    if (q.length === 0 || idx < 0) return;

    if (repeatRef.current === 'one') {
      engineRef.current?.seek(0);
      void engineRef.current?.play();
      return;
    }

    let nextIdx: number;
    if (shuffleRef.current && q.length > 1) {
      const candidates = q.map((_, i) => i).filter((i) => i !== idx);
      nextIdx = candidates[Math.floor(Math.random() * candidates.length)] ?? 0;
    } else if (idx + 1 < q.length) {
      nextIdx = idx + 1;
    } else if (repeatRef.current === 'all') {
      nextIdx = 0;
    } else {
      setIsPlaying(false);
      return;
    }

    const pruned = consumePlayedUserQueue(q, nextIdx);
    setQueue(pruned.queue);
    setCurrentIndex(pruned.currentIndex);
    loadEntryAt(pruned.queue, pruned.currentIndex, 0, true);
  }, [loadEntryAt]);

  const nextRef = useRef(nextTrack);
  nextRef.current = nextTrack;

  useEffect(() => {
    const engine = new AudioEngine({
      onTimeUpdate: (cur, dur) => {
        setCurrentTimeSec(cur);
        if (dur > 0) setDurationSec(dur);
      },
      onStateChange: ({ isPlaying: playing, isBuffering: buffering }) => {
        setIsPlaying(playing);
        setIsBuffering(buffering);
      },
      onEnded: () => {
        nextRef.current();
      },
      onError: (msg) => {
        setAudioError(msg);
      },
    });
    engine.setVolume(volume);
    engine.setMuted(muted);
    engineRef.current = engine;

    if (initialSession && initialSession.currentIndex >= 0 && initialSession.queue[initialSession.currentIndex]) {
      void engine.loadAndPlay(
        initialSession.queue[initialSession.currentIndex].track.streamUrl,
        initialSession.positionSec,
        false,
      );
    }

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Theme application
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', theme);
    }
    storageService.setTheme(theme);
  }, [theme]);

  // Persist player session on key changes (and periodically while playing)
  useEffect(() => {
    storageService.setPlayerSession({
      queue,
      currentIndex,
      positionSec: currentTimeSec,
      volume,
      muted,
      repeatMode,
      shuffle,
      eqPreset,
    });
  }, [queue, currentIndex, volume, muted, repeatMode, shuffle, eqPreset, Math.floor(currentTimeSec / 3)]);

  const playTrack = useCallback(
    (track: Track, contextTracks?: Track[]) => {
      if (contextTracks && contextTracks.length > 0) {
        const foundIdx = contextTracks.findIndex((t) => t.id === track.id);
        const targetIdx = foundIdx >= 0 ? foundIdx : 0;
        const built = buildContextQueue(
          queueRef.current,
          indexRef.current,
          contextTracks,
          targetIdx,
        );
        setQueue(built.queue);
        setCurrentIndex(built.currentIndex);
        loadEntryAt(built.queue, built.currentIndex, 0, true);
        return;
      }

      const existingIdx = queueRef.current.findIndex((item) => item.track.id === track.id);
      if (existingIdx >= 0) {
        setCurrentIndex(existingIdx);
        loadEntryAt(queueRef.current, existingIdx, 0, true);
        return;
      }

      const entry = createQueueEntry(track, 'CONTEXT');
      const nextQueue =
        indexRef.current >= 0
          ? [
              ...queueRef.current.slice(0, indexRef.current + 1),
              entry,
              ...queueRef.current.slice(indexRef.current + 1),
            ]
          : [entry];
      const nextIdx = indexRef.current >= 0 ? indexRef.current + 1 : 0;
      setQueue(nextQueue);
      setCurrentIndex(nextIdx);
      loadEntryAt(nextQueue, nextIdx, 0, true);
    },
    [loadEntryAt],
  );

  const playQueueIndex = useCallback(
    (index: number) => {
      if (index < 0 || index >= queueRef.current.length) return;
      const pruned = consumePlayedUserQueue(queueRef.current, index);
      setQueue(pruned.queue);
      setCurrentIndex(pruned.currentIndex);
      loadEntryAt(pruned.queue, pruned.currentIndex, 0, true);
    },
    [loadEntryAt],
  );

  const togglePlayPause = useCallback(() => {
    if (!currentTrack) return;
    if (isPlaying) {
      engineRef.current?.pause();
    } else {
      setAudioError(null);
      void engineRef.current?.play();
    }
  }, [currentTrack, isPlaying]);

  const previousTrack = useCallback(() => {
    const q = queueRef.current;
    const idx = indexRef.current;
    if (q.length === 0 || idx < 0) return;

    if (timeRef.current > BACK_RESTARTS_AFTER_SEC) {
      engineRef.current?.seek(0);
      return;
    }

    const prevIdx = idx - 1 >= 0 ? idx - 1 : repeatRef.current === 'all' ? q.length - 1 : 0;
    setCurrentIndex(prevIdx);
    loadEntryAt(q, prevIdx, 0, true);
  }, [loadEntryAt]);

  const seek = useCallback((seconds: number) => {
    setCurrentTimeSec(seconds);
    engineRef.current?.seek(seconds);
  }, []);

  const setVolume = useCallback((value: number) => {
    const clamped = Math.max(0, Math.min(1, value));
    setVolumeState(clamped);
    if (clamped > 0 && muted) {
      setMutedState(false);
      engineRef.current?.setMuted(false);
    }
    engineRef.current?.setVolume(clamped);
  }, [muted]);

  const toggleMute = useCallback(() => {
    setMutedState((prev) => {
      const next = !prev;
      engineRef.current?.setMuted(next);
      return next;
    });
  }, []);

  const cycleRepeat = useCallback(() => {
    setRepeatMode((prev) => (prev === 'off' ? 'all' : prev === 'all' ? 'one' : 'off'));
  }, []);

  const toggleShuffle = useCallback(() => {
    setShuffle((prev) => !prev);
  }, []);

  const playNext = useCallback(
    (track: Track) => {
      const res = insertUserQueueItem(queueRef.current, indexRef.current, track, true);
      setQueue(res.queue);
      setCurrentIndex(res.currentIndex);
      if (queueRef.current.length === 0) {
        loadEntryAt(res.queue, 0, 0, true);
      } else {
        showToast(`Playing "${track.title}" next`);
      }
    },
    [loadEntryAt, showToast],
  );

  const addToQueue = useCallback(
    (track: Track) => {
      const res = insertUserQueueItem(queueRef.current, indexRef.current, track, false);
      setQueue(res.queue);
      setCurrentIndex(res.currentIndex);
      if (queueRef.current.length === 0) {
        loadEntryAt(res.queue, 0, 0, true);
      } else {
        showToast(`Added "${track.title}" to queue`);
      }
    },
    [loadEntryAt, showToast],
  );

  const removeFromQueue = useCallback((entryId: string) => {
    setQueue((prev) => {
      const removeIdx = prev.findIndex((item) => item.entryId === entryId);
      if (removeIdx < 0) return prev;
      const next = prev.filter((item) => item.entryId !== entryId);
      setCurrentIndex((cur) => {
        if (next.length === 0) return -1;
        if (removeIdx < cur) return cur - 1;
        if (removeIdx === cur) return Math.min(cur, next.length - 1);
        return cur;
      });
      return next;
    });
  }, []);

  const clearUserQueueAction = useCallback(() => {
    setQueue((prev) => clearUpcomingUserQueue(prev, indexRef.current));
    showToast('Cleared upcoming user queue');
  }, [showToast]);

  const isFavorite = useCallback(
    (trackId: string) => favorites.some((t) => t.id === trackId),
    [favorites],
  );

  const toggleFavorite = useCallback(
    (track: Track) => {
      setFavorites((prev) => {
        const exists = prev.some((t) => t.id === track.id);
        const next = exists ? prev.filter((t) => t.id !== track.id) : [track, ...prev];
        storageService.setFavorites(next);
        showToast(exists ? 'Removed from Favourites' : 'Saved to Favourites');
        return next;
      });
    },
    [showToast],
  );

  const createPlaylist = useCallback(
    (name: string, description = '', initialTrack?: Track): Playlist => {
      const now = Date.now();
      const created: Playlist = {
        id: `pl-${now.toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        name: name.trim() || 'Untitled Playlist',
        description: description.trim(),
        tracks: initialTrack ? [initialTrack] : [],
        createdAt: now,
        updatedAt: now,
      };
      setPlaylists((prev) => {
        const next = [created, ...prev];
        storageService.setPlaylists(next);
        return next;
      });
      showToast(`Created playlist "${created.name}"`);
      return created;
    },
    [showToast],
  );

  const renamePlaylist = useCallback((playlistId: string, name: string) => {
    const clean = name.trim();
    if (!clean) return;
    setPlaylists((prev) => {
      const next = prev.map((pl) =>
        pl.id === playlistId ? { ...pl, name: clean, updatedAt: Date.now() } : pl,
      );
      storageService.setPlaylists(next);
      return next;
    });
  }, []);

  const deletePlaylist = useCallback(
    (playlistId: string) => {
      setPlaylists((prev) => {
        const next = prev.filter((pl) => pl.id !== playlistId);
        storageService.setPlaylists(next);
        return next;
      });
      showToast('Playlist deleted');
    },
    [showToast],
  );

  const addTrackToPlaylist = useCallback(
    (playlistId: string, track: Track) => {
      setPlaylists((prev) => {
        const next = prev.map((pl) => {
          if (pl.id !== playlistId) return pl;
          if (pl.tracks.some((t) => t.id === track.id)) return pl;
          return {
            ...pl,
            tracks: [...pl.tracks, track],
            updatedAt: Date.now(),
          };
        });
        storageService.setPlaylists(next);
        return next;
      });
      showToast(`Added "${track.title}" to playlist`);
    },
    [showToast],
  );

  const removeTrackFromPlaylist = useCallback((playlistId: string, trackId: string) => {
    setPlaylists((prev) => {
      const next = prev.map((pl) =>
        pl.id === playlistId
          ? {
              ...pl,
              tracks: pl.tracks.filter((t) => t.id !== trackId),
              updatedAt: Date.now(),
            }
          : pl,
      );
      storageService.setPlaylists(next);
      return next;
    });
  }, []);

  const importLocalFiles = useCallback(
    (files: FileList | File[]) => {
      const imported = importLocalAudioFiles(files);
      if (imported.length > 0) {
        setLocalTracks((prev) => [...imported, ...prev]);
        showToast(`Imported ${imported.length} local audio file(s)`);
      }
      return imported;
    },
    [showToast],
  );

  // Sync MediaSession metadata for OS media controls
  useEffect(() => {
    syncMediaSessionMetadata(currentTrack, isPlaying, {
      onPlay: () => {
        void engineRef.current?.play();
      },
      onPause: () => engineRef.current?.pause(),
      onPrevious: previousTrack,
      onNext: nextTrack,
      onSeekTo: seek,
    });
  }, [currentTrack, isPlaying, previousTrack, nextTrack, seek]);

  const value: PlayerContextValue = {
    queue,
    currentIndex,
    currentTrack,
    isPlaying,
    isBuffering,
    currentTimeSec,
    durationSec,
    volume,
    muted,
    repeatMode,
    shuffle,
    eqPreset,
    audioError,
    nowPlayingOpen,
    theme,
    toast,
    favorites,
    playlists,
    recentlyPlayed,
    localTracks,
    playTrack,
    playQueueIndex,
    togglePlayPause,
    nextTrack,
    previousTrack,
    seek,
    setVolume,
    toggleMute,
    cycleRepeat,
    toggleShuffle,
    setEqPreset,
    clearError: () => setAudioError(null),
    setNowPlayingOpen,
    toggleTheme: () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light')),
    playNext,
    addToQueue,
    removeFromQueue,
    clearUserQueue: clearUserQueueAction,
    isFavorite,
    toggleFavorite,
    createPlaylist,
    renamePlaylist,
    deletePlaylist,
    addTrackToPlaylist,
    removeTrackFromPlaylist,
    importLocalFiles,
  };

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}
