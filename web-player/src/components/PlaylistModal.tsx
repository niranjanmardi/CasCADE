import { Plus, X } from 'lucide-react';
import { useState } from 'react';
import { usePlayer } from '@/hooks/usePlayer';
import type { Track } from '@/types/music';

interface PlaylistModalProps {
  open: boolean;
  trackToAdd: Track | null;
  onClose: () => void;
}

export function PlaylistModal({ open, trackToAdd, onClose }: PlaylistModalProps) {
  const { playlists, createPlaylist, addTrackToPlaylist } = usePlayer();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  if (!open) return null;

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    createPlaylist(name, description, trackToAdd ?? undefined);
    setName('');
    setDescription('');
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={trackToAdd ? 'Add to Playlist' : 'Create Playlist'}
      onClick={onClose}
    >
      <div
        className="glass-strong w-full max-w-md space-y-5 rounded-[28px] p-6 animate-page-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-extrabold text-[var(--cc-ink)]">
            {trackToAdd ? `Add "${trackToAdd.title}"` : 'New Playlist'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="glass-pill rounded-full p-1.5 text-[var(--cc-ink)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {trackToAdd && playlists.length > 0 ? (
          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--cc-muted)]">
              Existing Playlists
            </div>
            <div className="max-h-44 space-y-1.5 overflow-y-auto">
              {playlists.map((pl) => (
                <button
                  key={pl.id}
                  type="button"
                  onClick={() => {
                    addTrackToPlaylist(pl.id, trackToAdd);
                    onClose();
                  }}
                  className="glass-inset flex w-full items-center justify-between rounded-2xl px-4 py-2.5 text-left text-sm font-semibold text-[var(--cc-ink)] hover:border-[#FF6B00]/50"
                >
                  <span className="truncate">{pl.name}</span>
                  <span className="text-xs text-[var(--cc-muted)]">{pl.tracks.length} tracks</span>
                </button>
              ))}
            </div>
          </div>
        ) : null}

        <form onSubmit={handleCreate} className="space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--cc-muted)]">
            Create New Playlist
          </div>
          <input
            type="text"
            required
            placeholder="Playlist name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="glass-inset w-full rounded-2xl px-4 py-2.5 text-sm text-[var(--cc-ink)] outline-none focus:border-[#FF6B00]"
          />
          <input
            type="text"
            placeholder="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="glass-inset w-full rounded-2xl px-4 py-2.5 text-sm text-[var(--cc-ink)] outline-none focus:border-[#FF6B00]"
          />
          <button
            type="submit"
            className="cascade-accent-btn inline-flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-sm font-bold"
          >
            <Plus className="h-4 w-4" />
            {trackToAdd ? 'Create & Add Track' : 'Create Playlist'}
          </button>
        </form>
      </div>
    </div>
  );
}
