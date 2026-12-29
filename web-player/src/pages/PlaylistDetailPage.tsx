import { Pencil, Play, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { ArtworkCover } from '@/components/ArtworkCover';
import { TrackRow } from '@/components/TrackRow';
import { usePlayer } from '@/hooks/usePlayer';

export function PlaylistDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { playlists, playTrack, renamePlaylist, deletePlaylist, removeTrackFromPlaylist } =
    usePlayer();

  const playlist = playlists.find((p) => p.id === id) ?? null;
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState(playlist?.name ?? '');

  if (!playlist) {
    return (
      <div className="glass-surface rounded-[28px] p-8 text-sm text-[var(--cc-muted)]">
        Playlist not found.
      </div>
    );
  }

  function handleSaveRename(e: React.FormEvent) {
    e.preventDefault();
    if (!playlist) return;
    renamePlaylist(playlist.id, draftName);
    setEditing(false);
  }

  return (
    <div className="animate-page-in space-y-6">
      <div className="glass-surface flex flex-col items-center gap-6 rounded-[32px] p-6 sm:flex-row sm:p-8">
        <ArtworkCover
          src={playlist.tracks[0]?.artworkUrl ?? null}
          alt={playlist.name}
          size="lg"
        />
        <div className="flex-1 space-y-3 text-center sm:text-left">
          <span className="glass-inset inline-block rounded-full px-3 py-0.5 text-[11px] font-bold uppercase text-[#FF6B00]">
            Playlist &bull; {playlist.tracks.length} tracks
          </span>

          {editing ? (
            <form onSubmit={handleSaveRename} className="flex flex-wrap gap-2">
              <input
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                className="glass-inset rounded-full px-4 py-1.5 text-lg font-bold text-[var(--cc-ink)] outline-none"
              />
              <button
                type="submit"
                className="cascade-accent-btn rounded-full px-4 py-1.5 text-xs font-bold"
              >
                Save
              </button>
            </form>
          ) : (
            <h1 className="font-display text-3xl font-extrabold text-[var(--cc-ink)]">
              {playlist.name}
            </h1>
          )}

          {playlist.description ? (
            <p className="text-sm text-[var(--cc-muted)]">{playlist.description}</p>
          ) : null}

          <div className="flex flex-wrap justify-center gap-2.5 sm:justify-start">
            {playlist.tracks.length > 0 ? (
              <button
                type="button"
                onClick={() => playTrack(playlist.tracks[0], playlist.tracks)}
                className="cascade-accent-btn inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-bold"
              >
                <Play className="h-4 w-4 fill-white" />
                Play Playlist
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => {
                setDraftName(playlist.name);
                setEditing((v) => !v);
              }}
              className="glass-pill inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-[var(--cc-ink)]"
            >
              <Pencil className="h-3.5 w-3.5" />
              Rename
            </button>
            <button
              type="button"
              onClick={() => {
                deletePlaylist(playlist.id);
                navigate('/library');
              }}
              className="glass-pill inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-red-500"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </button>
          </div>
        </div>
      </div>

      {playlist.tracks.length === 0 ? (
        <div className="glass-surface rounded-2xl p-6 text-sm text-[var(--cc-muted)]">
          This playlist is empty. Use the <strong>+</strong> icon on any track to add songs here.
        </div>
      ) : (
        <div className="space-y-2.5">
          {playlist.tracks.map((track, idx) => (
            <TrackRow
              key={track.id}
              track={track}
              contextTracks={playlist.tracks}
              index={idx}
              trailingAction={
                <button
                  type="button"
                  onClick={() => removeTrackFromPlaylist(playlist.id, track.id)}
                  aria-label={`Remove ${track.title} from playlist`}
                  className="rounded-full p-2 text-[var(--cc-muted)] hover:text-red-500"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
