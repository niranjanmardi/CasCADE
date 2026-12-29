import {
  AlertCircle,
  Heart,
  ListMusic,
  Maximize2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { Link } from 'react-router';
import { ArtworkCover } from './ArtworkCover';
import { usePlayer } from '@/hooks/usePlayer';
import { formatDuration } from '@/player/PlayerContext';

export function MiniPlayer() {
  const {
    currentTrack,
    isPlaying,
    isBuffering,
    currentTimeSec,
    durationSec,
    volume,
    muted,
    audioError,
    clearError,
    togglePlayPause,
    nextTrack,
    previousTrack,
    seek,
    setVolume,
    toggleMute,
    isFavorite,
    toggleFavorite,
    setNowPlayingOpen,
  } = usePlayer();

  if (!currentTrack && !audioError) return null;

  const effectiveDuration = durationSec > 0 ? durationSec : currentTrack?.durationSec ?? 0;
  const fav = currentTrack ? isFavorite(currentTrack.id) : false;

  return (
    <div className="pointer-events-none fixed inset-x-3 bottom-[70px] z-30 lg:bottom-4 lg:left-[272px] lg:right-6">
      {audioError ? (
        <div className="glass-strong pointer-events-auto mb-2 flex items-center justify-between gap-2 rounded-2xl border-red-500/40 px-4 py-2 text-xs font-semibold text-red-500">
          <span className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {audioError}
          </span>
          <button type="button" onClick={clearError} aria-label="Dismiss audio error">
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : null}

      {currentTrack ? (
        <div className="glass-strong pointer-events-auto overflow-hidden rounded-[24px] p-2.5 sm:px-4">
          <div className="flex items-center justify-between gap-3">
            {/* Track Info */}
            <button
              type="button"
              onClick={() => setNowPlayingOpen(true)}
              className="flex min-w-0 flex-1 items-center gap-3 text-left focus:outline-none"
            >
              <ArtworkCover
                src={currentTrack.artworkUrl}
                alt={currentTrack.title}
                size="sm"
                spinning={isPlaying}
              />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-bold text-[var(--cc-ink)]">
                  {currentTrack.title}
                </div>
                <div className="truncate text-xs text-[var(--cc-muted)]">
                  {currentTrack.artist}
                  {currentTrack.isPreview ? ' • 30s Preview' : ''}
                  {isBuffering ? ' • Buffering...' : ''}
                </div>
              </div>
            </button>

            {/* Primary Controls + Seek */}
            <div className="flex flex-col items-center gap-1 md:flex-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleFavorite(currentTrack)}
                  aria-label="Toggle favorite"
                  className="hidden rounded-full p-1.5 text-[var(--cc-muted)] hover:text-[#FF3B30] sm:inline-flex"
                >
                  <Heart className={`h-4 w-4 ${fav ? 'fill-[#FF3B30] text-[#FF3B30]' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={previousTrack}
                  aria-label="Previous track"
                  className="hidden rounded-full p-1.5 text-[var(--cc-ink)] hover:text-[#FF6B00] sm:inline-flex"
                >
                  <SkipBack className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={togglePlayPause}
                  aria-label={isPlaying ? 'Pause' : 'Play'}
                  className="cascade-accent-btn flex h-9 w-9 items-center justify-center rounded-full"
                >
                  {isPlaying ? (
                    <Pause className="h-4 w-4" />
                  ) : (
                    <Play className="h-4 w-4 fill-white" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={nextTrack}
                  aria-label="Next track"
                  className="rounded-full p-1.5 text-[var(--cc-ink)] hover:text-[#FF6B00]"
                >
                  <SkipForward className="h-4 w-4" />
                </button>
              </div>

              <div className="hidden w-full max-w-md items-center gap-2 md:flex">
                <span className="w-9 text-right text-[10px] font-semibold text-[var(--cc-muted)]">
                  {formatDuration(currentTimeSec)}
                </span>
                <input
                  type="range"
                  min={0}
                  max={effectiveDuration || 1}
                  step={0.5}
                  value={Math.min(currentTimeSec, effectiveDuration || 1)}
                  onChange={(e) => seek(Number(e.target.value))}
                  aria-label="Seek track"
                  className="h-1 flex-1 cursor-pointer accent-[#FF6B00]"
                />
                <span className="w-9 text-[10px] font-semibold text-[var(--cc-muted)]">
                  {formatDuration(effectiveDuration)}
                </span>
              </div>
            </div>

            {/* Volume & Expand */}
            <div className="hidden items-center gap-2.5 lg:flex">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={muted ? 'Unmute' : 'Mute'}
                className="rounded-full p-1.5 text-[var(--cc-muted)] hover:text-[#FF6B00]"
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
                className="h-1 w-24 cursor-pointer accent-[#FF6B00]"
              />
              <Link
                to="/queue"
                aria-label="Open queue"
                className="glass-pill rounded-full p-2 text-[var(--cc-ink)]"
              >
                <ListMusic className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={() => setNowPlayingOpen(true)}
                aria-label="Open full-screen Now Playing"
                className="glass-pill rounded-full p-2 text-[var(--cc-ink)]"
              >
                <Maximize2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
