import { Heart, ListEnd, ListPlus, Pause, Play, Plus } from 'lucide-react';
import { Link } from 'react-router';
import { ArtworkCover } from './ArtworkCover';
import { usePlayer } from '@/hooks/usePlayer';
import { formatDuration } from '@/player/PlayerContext';
import type { Track } from '@/types/music';

interface TrackRowProps {
  track: Track;
  contextTracks?: Track[];
  index?: number;
  onAddToPlaylist?: (track: Track) => void;
  trailingAction?: React.ReactNode;
}

export function TrackRow({
  track,
  contextTracks,
  index,
  onAddToPlaylist,
  trailingAction,
}: TrackRowProps) {
  const {
    currentTrack,
    isPlaying,
    playTrack,
    togglePlayPause,
    isFavorite,
    toggleFavorite,
    playNext,
    addToQueue,
  } = usePlayer();

  const isCurrent = currentTrack?.id === track.id;
  const fav = isFavorite(track.id);

  const sourceBadge =
    track.source === 'audius'
      ? 'Full'
      : track.source === 'itunes'
        ? '30s Preview'
        : 'Local';

  function handlePlayClick() {
    if (isCurrent) {
      togglePlayPause();
    } else {
      playTrack(track, contextTracks);
    }
  }

  return (
    <div
      className={`group flex items-center gap-3 rounded-2xl p-2.5 transition-all ${
        isCurrent
          ? 'glass-strong ring-2 ring-[#FF6B00]/50'
          : 'glass-inset hover:border-[#FF6B00]/35'
      }`}
    >
      {typeof index === 'number' ? (
        <span className="hidden w-6 text-center text-xs font-semibold text-[var(--cc-muted)] sm:inline-block">
          {index + 1}
        </span>
      ) : null}

      <button
        type="button"
        onClick={handlePlayClick}
        aria-label={isCurrent && isPlaying ? `Pause ${track.title}` : `Play ${track.title}`}
        className="relative shrink-0 focus:outline-none"
      >
        <ArtworkCover src={track.artworkUrl} alt={track.title} size="sm" spinning={isCurrent && isPlaying} />
        <span
          className={`absolute inset-0 flex items-center justify-center rounded-2xl bg-black/40 text-white transition ${
            isCurrent ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
          }`}
        >
          {isCurrent && isPlaying ? (
            <Pause className="h-4 w-4" />
          ) : (
            <Play className="h-4 w-4 fill-white" />
          )}
        </span>
      </button>

      <div className="min-w-0 flex-1">
        <button
          type="button"
          onClick={handlePlayClick}
          className="block max-w-full truncate text-left text-sm font-bold text-[var(--cc-ink)] hover:text-[#FF6B00]"
        >
          {track.title}
        </button>
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--cc-muted)]">
          {track.artistId ? (
            <Link
              to={`/artist/${encodeURIComponent(track.artistId)}`}
              className="truncate hover:text-[#FF6B00] hover:underline"
            >
              {track.artist}
            </Link>
          ) : (
            <span className="truncate">{track.artist}</span>
          )}
          <span>&bull;</span>
          {track.albumId ? (
            <Link
              to={`/album/${encodeURIComponent(track.albumId)}`}
              className="hidden truncate hover:text-[#FF6B00] hover:underline sm:inline"
            >
              {track.album}
            </Link>
          ) : (
            <span className="hidden truncate sm:inline">{track.album}</span>
          )}
          <span className="rounded-full bg-[#FF6B00]/12 px-2 py-0.5 text-[10px] font-bold text-[#FF6B00]">
            {sourceBadge}
          </span>
        </div>
      </div>

      <span className="hidden text-xs font-medium text-[var(--cc-muted)] md:inline">
        {track.durationSec > 0 ? formatDuration(track.durationSec) : '—'}
      </span>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => toggleFavorite(track)}
          aria-label={fav ? `Remove ${track.title} from favorites` : `Save ${track.title} to favorites`}
          className="rounded-full p-2 text-[var(--cc-muted)] transition hover:text-[#FF3B30]"
        >
          <Heart className={`h-4 w-4 ${fav ? 'fill-[#FF3B30] text-[#FF3B30]' : ''}`} />
        </button>
        <button
          type="button"
          onClick={() => playNext(track)}
          title="Play Next"
          aria-label={`Play ${track.title} next`}
          className="hidden rounded-full p-2 text-[var(--cc-muted)] transition hover:text-[#FF6B00] sm:inline-flex"
        >
          <ListPlus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => addToQueue(track)}
          title="Add to Queue"
          aria-label={`Add ${track.title} to queue`}
          className="hidden rounded-full p-2 text-[var(--cc-muted)] transition hover:text-[#FF6B00] sm:inline-flex"
        >
          <ListEnd className="h-4 w-4" />
        </button>
        {onAddToPlaylist ? (
          <button
            type="button"
            onClick={() => onAddToPlaylist(track)}
            title="Add to Playlist"
            aria-label={`Add ${track.title} to playlist`}
            className="rounded-full p-2 text-[var(--cc-muted)] transition hover:text-[#FF6B00]"
          >
            <Plus className="h-4 w-4" />
          </button>
        ) : null}
        {trailingAction}
      </div>
    </div>
  );
}
