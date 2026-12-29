import type { Track } from '@/types/music';

export interface MediaSessionHandlers {
  onPlay: () => void;
  onPause: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onSeekTo: (timeSec: number) => void;
}

export function syncMediaSessionMetadata(
  track: Track | null,
  isPlaying: boolean,
  handlers: MediaSessionHandlers,
): void {
  if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
  const ms = navigator.mediaSession;

  if (!track) {
    ms.metadata = null;
    ms.playbackState = 'none';
    return;
  }

  if (typeof MediaMetadata !== 'undefined') {
    ms.metadata = new MediaMetadata({
      title: track.title,
      artist: track.artist,
      album: track.album,
      artwork: track.artworkUrl
        ? [{ src: track.artworkUrl, sizes: '512x512', type: 'image/jpeg' }]
        : [],
    });
  }

  ms.playbackState = isPlaying ? 'playing' : 'paused';

  const safeAction = (action: MediaSessionAction, handler: MediaSessionActionHandler | null) => {
    try {
      ms.setActionHandler(action, handler);
    } catch {
      // Some browsers do not support all MediaSession actions
    }
  };

  safeAction('play', () => handlers.onPlay());
  safeAction('pause', () => handlers.onPause());
  safeAction('previoustrack', () => handlers.onPrevious());
  safeAction('nexttrack', () => handlers.onNext());
  safeAction('seekto', (details) => {
    if (typeof details.seekTime === 'number') {
      handlers.onSeekTo(details.seekTime);
    }
  });
}
