import { Play } from 'lucide-react';
import { TrackRow } from '@/components/TrackRow';
import { usePlayer } from '@/hooks/usePlayer';
import type { Track } from '@/types/music';

interface FavoritesPageProps {
  onAddToPlaylist: (track: Track) => void;
}

export function FavoritesPage({ onAddToPlaylist }: FavoritesPageProps) {
  const { favorites, playTrack } = usePlayer();

  return (
    <div className="animate-page-in space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-[var(--cc-ink)]">Favorites</h1>
          <p className="text-sm text-[var(--cc-muted)]">
            {favorites.length} saved track(s), persisted across refreshes.
          </p>
        </div>
        {favorites.length > 0 ? (
          <button
            type="button"
            onClick={() => playTrack(favorites[0], favorites)}
            className="cascade-accent-btn inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold"
          >
            <Play className="h-4 w-4 fill-white" />
            Play All
          </button>
        ) : null}
      </div>

      {favorites.length === 0 ? (
        <div className="glass-surface rounded-[28px] p-8 text-sm text-[var(--cc-muted)]">
          No favorite tracks yet. Tap the heart icon on any track to save it here.
        </div>
      ) : (
        <div className="space-y-2.5">
          {favorites.map((track, idx) => (
            <TrackRow
              key={track.id}
              track={track}
              contextTracks={favorites}
              index={idx}
              onAddToPlaylist={onAddToPlaylist}
            />
          ))}
        </div>
      )}
    </div>
  );
}
