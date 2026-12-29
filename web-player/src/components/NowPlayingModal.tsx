import {
  ChevronDown,
  Heart,
  ListMusic,
  Mic2,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ArtworkCover } from './ArtworkCover';
import { usePlayer } from '@/hooks/usePlayer';
import { formatDuration } from '@/player/PlayerContext';
import { fetchLyricsForTrack } from '@/services/musicApi';
import type { LyricsData } from '@/types/music';

type PanelView = 'artwork' | 'lyrics' | 'queue';

export function NowPlayingModal() {
  const {
    currentTrack,
    queue,
    currentIndex,
    isPlaying,
    currentTimeSec,
    durationSec,
    volume,
    muted,
    repeatMode,
    shuffle,
    nowPlayingOpen,
    setNowPlayingOpen,
    togglePlayPause,
    nextTrack,
    previousTrack,
    seek,
    setVolume,
    toggleMute,
    cycleRepeat,
    toggleShuffle,
    isFavorite,
    toggleFavorite,
    playQueueIndex,
    removeFromQueue,
    clearUserQueue,
  } = usePlayer();

  const [panel, setPanel] = useState<PanelView>('artwork');
  const [lyrics, setLyrics] = useState<LyricsData | null>(null);
  const [lyricsLoading, setLyricsLoading] = useState(false);

  useEffect(() => {
    if (!nowPlayingOpen || !currentTrack) return;
    if (currentTrack.source === 'local') {
      setLyrics(null);
      return;
    }
    const controller = new AbortController();
    setLyricsLoading(true);
    fetchLyricsForTrack(currentTrack, controller.signal)
      .then((res) => setLyrics(res))
      .catch(() => setLyrics(null))
      .finally(() => setLyricsLoading(false));
    return () => controller.abort();
  }, [nowPlayingOpen, currentTrack]);

  const activeLyricIdx = useMemo(() => {
    if (!lyrics || lyrics.synced.length === 0) return -1;
    let idx = 0;
    for (let i = 0; i < lyrics.synced.length; i += 1) {
      if (currentTimeSec >= lyrics.synced[i].timeSec) idx = i;
    }
    return idx;
  }, [lyrics, currentTimeSec]);

  if (!nowPlayingOpen || !currentTrack) return null;

  const effectiveDuration = durationSec > 0 ? durationSec : currentTrack.durationSec;
  const fav = isFavorite(currentTrack.id);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-[var(--cc-bg)]/85 backdrop-blur-3xl animate-page-in"
      role="dialog"
      aria-modal="true"
      aria-label="Now Playing"
    >
      {/* Dynamic blurred artwork atmosphere */}
      {currentTrack.artworkUrl ? (
        <div
          className="pointer-events-none absolute inset-0 -z-10 scale-110 bg-cover bg-center opacity-25 blur-3xl transition-all duration-700"
          style={{ backgroundImage: `url(${currentTrack.artworkUrl})` }}
          aria-hidden="true"
        />
      ) : null}

      <div className="mx-auto flex h-full w-full max-w-5xl flex-col justify-between px-4 py-5 sm:px-8 sm:py-7">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setNowPlayingOpen(false)}
            aria-label="Minimize Now Playing"
            className="glass-pill inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--cc-ink)]"
          >
            <ChevronDown className="h-5 w-5" />
          </button>

          <div className="glass-inset flex items-center gap-1 rounded-full p-1">
            {(
              [
                { id: 'artwork', label: 'Player', Icon: Play },
                { id: 'lyrics', label: 'Lyrics', Icon: Mic2 },
                { id: 'queue', label: `Queue (${queue.length})`, Icon: ListMusic },
              ] as const
            ).map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setPanel(id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition ${
                  panel === id ? 'cascade-accent-btn' : 'text-[var(--cc-ink)]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => toggleFavorite(currentTrack)}
            aria-label={fav ? 'Remove from favorites' : 'Save to favorites'}
            className="glass-pill inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--cc-ink)]"
          >
            <Heart className={`h-5 w-5 ${fav ? 'fill-[#FF3B30] text-[#FF3B30]' : ''}`} />
          </button>
        </div>

        {/* Center Content */}
        <div className="my-4 flex-1 overflow-y-auto">
          {panel === 'artwork' ? (
            <div className="flex h-full flex-col items-center justify-center gap-6 text-center">
              <div
                key={currentTrack.id}
                className="animate-page-in glass-strong rounded-[40px] p-3 shadow-2xl"
              >
                <ArtworkCover
                  src={currentTrack.artworkUrl}
                  alt={currentTrack.title}
                  size="xl"
                  spinning={isPlaying}
                />
              </div>
              <div className="max-w-lg space-y-1">
                <h2 className="font-display text-2xl font-extrabold text-[var(--cc-ink)] sm:text-3xl">
                  {currentTrack.title}
                </h2>
                <p className="text-sm font-medium text-[var(--cc-muted)] sm:text-base">
                  {currentTrack.artist} &bull; {currentTrack.album}
                </p>
                <span className="glass-inset inline-block rounded-full px-3 py-0.5 text-[11px] font-bold uppercase text-[#FF6B00]">
                  {currentTrack.source === 'audius'
                    ? 'Audius Full Stream'
                    : currentTrack.source === 'itunes'
                      ? 'iTunes 30s Preview'
                      : 'Local Audio File'}
                </span>
              </div>
            </div>
          ) : null}

          {panel === 'lyrics' ? (
            <div className="glass-surface mx-auto max-w-2xl rounded-[28px] p-6">
              {lyricsLoading ? (
                <p className="text-center text-sm text-[var(--cc-muted)]">
                  Searching LRCLIB for lyrics...
                </p>
              ) : lyrics && lyrics.synced.length > 0 ? (
                <div className="space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#FF6B00]">
                    Synced Lyrics ({lyrics.sourceLabel}) &bull; Tap a line to seek
                  </div>
                  {lyrics.synced.map((line, i) => (
                    <button
                      key={`${line.timeSec}-${i}`}
                      type="button"
                      onClick={() => seek(line.timeSec)}
                      className={`block w-full rounded-xl px-3 py-2 text-left text-base transition ${
                        i === activeLyricIdx
                          ? 'bg-[#FF6B00]/15 font-extrabold text-[#FF6B00]'
                          : 'text-[var(--cc-muted)] hover:bg-white/15'
                      }`}
                    >
                      {line.text}
                    </button>
                  ))}
                </div>
              ) : lyrics?.plain ? (
                <div className="space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#FF6B00]">
                    Plain Lyrics ({lyrics.sourceLabel})
                  </div>
                  <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-[var(--cc-ink)]">
                    {lyrics.plain}
                  </pre>
                </div>
              ) : (
                <p className="text-center text-sm text-[var(--cc-muted)]">
                  No lyrics found on LRCLIB for this track.
                </p>
              )}
            </div>
          ) : null}

          {panel === 'queue' ? (
            <div className="glass-surface mx-auto max-w-2xl space-y-3 rounded-[28px] p-5">
              <div className="flex items-center justify-between">
                <span className="font-display text-base font-bold text-[var(--cc-ink)]">
                  Playback Queue ({queue.length})
                </span>
                <button
                  type="button"
                  onClick={clearUserQueue}
                  className="glass-pill rounded-full px-3 py-1 text-xs font-semibold text-[#FF3B30]"
                >
                  Clear User Queue
                </button>
              </div>
              <div className="space-y-2">
                {queue.map((item, idx) => (
                  <div
                    key={item.entryId}
                    className={`flex items-center gap-3 rounded-2xl p-2 ${
                      idx === currentIndex
                        ? 'glass-strong ring-2 ring-[#FF6B00]/50'
                        : 'glass-inset'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => playQueueIndex(idx)}
                      className="flex min-w-0 flex-1 items-center gap-3 text-left"
                    >
                      <ArtworkCover src={item.track.artworkUrl} alt={item.track.title} size="xs" />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-xs font-bold text-[var(--cc-ink)]">
                          {item.track.title}
                        </div>
                        <div className="truncate text-[11px] text-[var(--cc-muted)]">
                          {item.track.artist} &bull; {item.tier}
                        </div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFromQueue(item.entryId)}
                      aria-label={`Remove ${item.track.title} from queue`}
                      className="rounded-full p-2 text-[var(--cc-muted)] hover:text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        {/* Bottom Transport Bar */}
        <div className="glass-strong mx-auto w-full max-w-2xl space-y-4 rounded-[28px] p-5">
          <div className="space-y-1">
            <input
              type="range"
              min={0}
              max={effectiveDuration || 1}
              step={0.5}
              value={Math.min(currentTimeSec, effectiveDuration || 1)}
              onChange={(e) => seek(Number(e.target.value))}
              aria-label="Seek track position"
              className="h-1.5 w-full cursor-pointer accent-[#FF6B00]"
            />
            <div className="flex justify-between text-xs font-semibold text-[var(--cc-muted)]">
              <span>{formatDuration(currentTimeSec)}</span>
              <span>{formatDuration(effectiveDuration)}</span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={toggleShuffle}
              aria-label="Toggle shuffle"
              className={`rounded-full p-2 transition ${
                shuffle ? 'text-[#FF6B00]' : 'text-[var(--cc-muted)]'
              }`}
            >
              <Shuffle className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={previousTrack}
                aria-label="Previous track"
                className="rounded-full p-2 text-[var(--cc-ink)] hover:text-[#FF6B00]"
              >
                <SkipBack className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={togglePlayPause}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className="cascade-accent-btn flex h-14 w-14 items-center justify-center rounded-full"
              >
                {isPlaying ? (
                  <Pause className="h-6 w-6" />
                ) : (
                  <Play className="h-6 w-6 fill-white" />
                )}
              </button>
              <button
                type="button"
                onClick={nextTrack}
                aria-label="Next track"
                className="rounded-full p-2 text-[var(--cc-ink)] hover:text-[#FF6B00]"
              >
                <SkipForward className="h-6 w-6" />
              </button>
            </div>

            <button
              type="button"
              onClick={cycleRepeat}
              aria-label="Cycle repeat mode"
              className={`rounded-full p-2 transition ${
                repeatMode !== 'off' ? 'text-[#FF6B00]' : 'text-[var(--cc-muted)]'
              }`}
            >
              {repeatMode === 'one' ? (
                <Repeat1 className="h-5 w-5" />
              ) : (
                <Repeat className="h-5 w-5" />
              )}
            </button>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? 'Unmute' : 'Mute'}
              className="text-[var(--cc-muted)] hover:text-[#FF6B00]"
            >
              {muted || volume === 0 ? (
                <VolumeX className="h-4 w-4" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.02}
              value={muted ? 0 : volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              aria-label="Volume"
              className="h-1 flex-1 cursor-pointer accent-[#FF6B00]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
