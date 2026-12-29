import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useNavigate } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PlayerProvider } from './PlayerContext';
import { usePlayer } from '@/hooks/usePlayer';
import { MiniPlayer } from '@/components/MiniPlayer';
import type { Track } from '@/types/music';

class MockAudioElement {
  src = '';
  preload = 'metadata';
  volume = 1;
  muted = false;
  paused = true;
  currentTime = 0;
  duration = 180;
  error: MediaError | null = null;
  private listeners = new Map<string, Set<() => void>>();

  addEventListener(type: string, cb: () => void) {
    if (!this.listeners.has(type)) this.listeners.set(type, new Set());
    this.listeners.get(type)!.add(cb);
  }
  removeEventListener(type: string, cb: () => void) {
    this.listeners.get(type)?.delete(cb);
  }
  emit(type: string) {
    this.listeners.get(type)?.forEach((cb) => cb());
  }
  load() {
    this.emit('loadedmetadata');
  }
  async play() {
    this.paused = false;
    this.emit('play');
  }
  pause() {
    this.paused = true;
    this.emit('pause');
  }
  removeAttribute() {}
}

let lastMockAudio: MockAudioElement | null = null;

const TRACK_A: Track = {
  id: 'audius:a',
  title: 'Glass Waves',
  artist: 'CasCade Artist',
  album: 'Liquid Album',
  artworkUrl: null,
  streamUrl: 'https://api.audius.co/v1/tracks/a/stream',
  durationSec: 180,
  source: 'audius',
};

const TRACK_B: Track = {
  id: 'audius:b',
  title: 'Sunset Pulse',
  artist: 'Second Artist',
  album: 'Orange Horizon',
  artworkUrl: null,
  streamUrl: 'https://api.audius.co/v1/tracks/b/stream',
  durationSec: 200,
  source: 'audius',
};

function Harness() {
  const player = usePlayer();
  const navigate = useNavigate();
  return (
    <div>
      <div data-testid="track-title">{player.currentTrack?.title ?? 'none'}</div>
      <div data-testid="is-playing">{String(player.isPlaying)}</div>
      <div data-testid="time">{player.currentTimeSec}</div>
      <div data-testid="fav-count">{player.favorites.length}</div>
      <div data-testid="playlist-count">{player.playlists.length}</div>
      <div data-testid="queue-len">{player.queue.length}</div>
      <div data-testid="error-msg">{player.audioError ?? 'none'}</div>
      <button type="button" onClick={() => player.playTrack(TRACK_A, [TRACK_A, TRACK_B])}>
        PlayContext
      </button>
      <button type="button" onClick={() => player.togglePlayPause()}>
        Toggle
      </button>
      <button type="button" onClick={() => player.nextTrack()}>
        Next
      </button>
      <button type="button" onClick={() => player.previousTrack()}>
        Prev
      </button>
      <button type="button" onClick={() => player.seek(25)}>
        Seek25
      </button>
      <button type="button" onClick={() => player.toggleFavorite(TRACK_A)}>
        ToggleFav
      </button>
      <button type="button" onClick={() => player.createPlaylist('Roadtrip', '', TRACK_A)}>
        MakePlaylist
      </button>
      <button type="button" onClick={() => navigate('/library')}>
        GoLibrary
      </button>
    </div>
  );
}

describe('PlayerProvider end-to-end state, persistence, errors & navigation', () => {
  beforeEach(() => {
    localStorage.clear();
    lastMockAudio = null;
    vi.stubGlobal(
      'Audio',
      vi.fn(() => {
        lastMockAudio = new MockAudioElement();
        return lastMockAudio;
      }),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('plays tracks, toggles play/pause, seeks, handles >10s back-restart, and survives navigation', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <PlayerProvider>
          <Routes>
            <Route path="*" element={<Harness />} />
          </Routes>
          <MiniPlayer />
        </PlayerProvider>
      </MemoryRouter>,
    );

    await act(async () => {
      fireEvent.click(screen.getByText('PlayContext'));
    });

    expect(screen.getByTestId('track-title').textContent).toBe('Glass Waves');
    expect(screen.getByTestId('is-playing').textContent).toBe('true');
    expect(screen.getByTestId('queue-len').textContent).toBe('2');

    // Navigate to another route — playback state & mini-player stay active
    await act(async () => {
      fireEvent.click(screen.getByText('GoLibrary'));
    });
    expect(screen.getByTestId('track-title').textContent).toBe('Glass Waves');
    expect(screen.getByTestId('is-playing').textContent).toBe('true');

    // Pause and resume
    await act(async () => {
      fireEvent.click(screen.getByText('Toggle'));
    });
    expect(screen.getByTestId('is-playing').textContent).toBe('false');
    await act(async () => {
      fireEvent.click(screen.getByText('Toggle'));
    });
    expect(screen.getByTestId('is-playing').textContent).toBe('true');

    // Seek past 10s, then Previous restarts current track instead of skipping
    await act(async () => {
      fireEvent.click(screen.getByText('Seek25'));
    });
    expect(screen.getByTestId('time').textContent).toBe('25');

    await act(async () => {
      fireEvent.click(screen.getByText('Prev'));
    });
    expect(screen.getByTestId('time').textContent).toBe('0');
    expect(screen.getByTestId('track-title').textContent).toBe('Glass Waves');

    // Next moves to TRACK_B
    await act(async () => {
      fireEvent.click(screen.getByText('Next'));
    });
    expect(screen.getByTestId('track-title').textContent).toBe('Sunset Pulse');
  });

  it('persists favorites, playlists, and playback session across browser refresh', async () => {
    const first = render(
      <MemoryRouter>
        <PlayerProvider>
          <Harness />
        </PlayerProvider>
      </MemoryRouter>,
    );

    await act(async () => {
      fireEvent.click(screen.getByText('PlayContext'));
      fireEvent.click(screen.getByText('ToggleFav'));
      fireEvent.click(screen.getByText('MakePlaylist'));
    });

    expect(screen.getByTestId('fav-count').textContent).toBe('1');
    expect(screen.getByTestId('playlist-count').textContent).toBe('1');
    first.unmount();

    // Simulate browser reload with fresh PlayerProvider mount
    render(
      <MemoryRouter>
        <PlayerProvider>
          <Harness />
        </PlayerProvider>
      </MemoryRouter>,
    );

    expect(screen.getByTestId('track-title').textContent).toBe('Glass Waves');
    expect(screen.getByTestId('fav-count').textContent).toBe('1');
    expect(screen.getByTestId('playlist-count').textContent).toBe('1');
  });

  it('surfaces HTML5 audio errors cleanly and works safely when MediaSession/Audio are absent', async () => {
    render(
      <MemoryRouter>
        <PlayerProvider>
          <Harness />
        </PlayerProvider>
      </MemoryRouter>,
    );

    await act(async () => {
      fireEvent.click(screen.getByText('PlayContext'));
    });

    await act(async () => {
      if (lastMockAudio) {
        lastMockAudio.error = { code: 2, MEDIA_ERR_NETWORK: 2 } as MediaError;
        lastMockAudio.emit('error');
      }
    });

    expect(screen.getByTestId('error-msg').textContent).toContain('Network error');

    // Browser compatibility guard when Audio is undefined
    vi.stubGlobal('Audio', undefined);
    render(
      <MemoryRouter>
        <PlayerProvider>
          <Harness />
        </PlayerProvider>
      </MemoryRouter>,
    );
  });
});
