import { FolderUp, Plus } from 'lucide-react';
import { useRef, useState } from 'react';
import { Link } from 'react-router';
import { MediaCard } from '@/components/MediaCard';
import { TrackRow } from '@/components/TrackRow';
import { usePlayer } from '@/hooks/usePlayer';
import type { Track } from '@/types/music';

interface LibraryPageProps {
  onCreatePlaylist: () => void;
  onAddToPlaylist: (track: Track) => void;
}

export function LibraryPage({ onCreatePlaylist, onAddToPlaylist }: LibraryPageProps) {
  const { playlists, favorites, recentlyPlayed, localTracks, importLocalFiles } = usePlayer();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files.length > 0) {
      importLocalFiles(e.dataTransfer.files);
    }
  }

  return (
    <div className="animate-page-in space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-[var(--cc-ink)]">Library</h1>
          <p className="text-sm text-[var(--cc-muted)]">
            Your playlists, saved favorites, recently played tracks, and local device music.
          </p>
        </div>
        <button
          type="button"
          onClick={onCreatePlaylist}
          className="cascade-accent-btn inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold"
        >
          <Plus className="h-4 w-4" />
          New Playlist
        </button>
      </div>

      {/* Local Audio File Importer */}
      <section
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`glass-surface flex flex-col items-center justify-between gap-4 rounded-[28px] p-6 transition sm:flex-row ${
          dragging ? 'ring-2 ring-[#FF6B00]' : ''
        }`}
      >
        <div className="space-y-1 text-center sm:text-left">
          <div className="font-display text-base font-extrabold text-[var(--cc-ink)]">
            Local Audio Files (Full-Length Offline Playback)
          </div>
          <p className="text-xs text-[var(--cc-muted)]">
            Import MP3, M4A, FLAC, WAV, or OGG files from your device or drag &amp; drop them here.
          </p>
        </div>
        <div>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="audio/*"
            onChange={(e) => {
              if (e.target.files) importLocalFiles(e.target.files);
            }}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="glass-pill inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold text-[#FF6B00]"
          >
            <FolderUp className="h-4 w-4" />
            Import Audio Files
          </button>
        </div>
      </section>

      {localTracks.length > 0 ? (
        <section className="space-y-3">
          <h2 className="font-display text-xl font-extrabold text-[var(--cc-ink)]">
            Local Tracks ({localTracks.length})
          </h2>
          <div className="space-y-2">
            {localTracks.map((track) => (
              <TrackRow
                key={track.id}
                track={track}
                contextTracks={localTracks}
                onAddToPlaylist={onAddToPlaylist}
              />
            ))}
          </div>
        </section>
      ) : null}

      {/* Playlists */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-extrabold text-[var(--cc-ink)]">
            Playlists ({playlists.length})
          </h2>
        </div>
        {playlists.length === 0 ? (
          <div className="glass-surface rounded-2xl p-6 text-sm text-[var(--cc-muted)]">
            You haven&apos;t created any playlists yet. Click <strong>New Playlist</strong> to start one.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {playlists.map((pl) => (
              <MediaCard
                key={pl.id}
                to={`/playlist/${pl.id}`}
                title={pl.name}
                subtitle={`${pl.tracks.length} track(s)`}
                artworkUrl={pl.tracks[0]?.artworkUrl ?? null}
              />
            ))}
          </div>
        )}
      </section>

      {/* Favorites Preview */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-extrabold text-[var(--cc-ink)]">
            Favorites ({favorites.length})
          </h2>
          <Link to="/favorites" className="text-xs font-bold text-[#FF6B00] hover:underline">
            See all
          </Link>
        </div>
        {favorites.length === 0 ? (
          <div className="glass-surface rounded-2xl p-6 text-sm text-[var(--cc-muted)]">
            Tap the heart icon on any track to save it to Favorites.
          </div>
        ) : (
          <div className="space-y-2">
            {favorites.slice(0, 5).map((track) => (
              <TrackRow
                key={track.id}
                track={track}
                contextTracks={favorites}
                onAddToPlaylist={onAddToPlaylist}
              />
            ))}
          </div>
        )}
      </section>

      {/* Recently Played */}
      {recentlyPlayed.length > 0 ? (
        <section className="space-y-3">
          <h2 className="font-display text-xl font-extrabold text-[var(--cc-ink)]">
            Recently Played ({recentlyPlayed.length})
          </h2>
          <div className="space-y-2">
            {recentlyPlayed.slice(0, 8).map((track) => (
              <TrackRow
                key={track.id}
                track={track}
                contextTracks={recentlyPlayed}
                onAddToPlaylist={onAddToPlaylist}
              />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
