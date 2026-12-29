import { Play } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { ArtworkCover } from '@/components/ArtworkCover';
import { TrackRow } from '@/components/TrackRow';
import { usePlayer } from '@/hooks/usePlayer';
import { fetchAlbumDetail } from '@/services/musicApi';
import type { AlbumSummary, Track } from '@/types/music';

interface AlbumDetailPageProps {
  onAddToPlaylist: (track: Track) => void;
}

export function AlbumDetailPage({ onAddToPlaylist }: AlbumDetailPageProps) {
  const { id } = useParams<{ id: string }>();
  const { playTrack } = usePlayer();
  const [album, setAlbum] = useState<AlbumSummary | null>(null);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    fetchAlbumDetail(decodeURIComponent(id), controller.signal)
      .then((res) => {
        setAlbum(res.album);
        setTracks(res.tracks);
      })
      .catch((err) => {
        if ((err as Error)?.name !== 'AbortError') {
          setError('Unable to load album tracks right now.');
        }
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [id]);

  if (loading) {
    return <div className="glass-surface h-64 animate-pulse rounded-[28px]" />;
  }

  if (error || !album) {
    return (
      <div className="glass-surface rounded-[28px] p-8 text-sm text-red-500">
        {error || 'Album not found.'}
      </div>
    );
  }

  return (
    <div className="animate-page-in space-y-8">
      <div className="glass-surface flex flex-col items-center gap-6 rounded-[32px] p-6 sm:flex-row sm:p-8">
        <ArtworkCover src={album.artworkUrl} alt={album.title} size="lg" />
        <div className="space-y-3 text-center sm:text-left">
          <span className="glass-inset inline-block rounded-full px-3 py-0.5 text-[11px] font-bold uppercase text-[#FF6B00]">
            {album.source === 'audius' ? 'Audius Collection' : 'Album Previews'}
          </span>
          <h1 className="font-display text-3xl font-extrabold text-[var(--cc-ink)]">
            {album.title}
          </h1>
          <div className="text-sm text-[var(--cc-muted)]">
            {album.artistId ? (
              <Link
                to={`/artist/${encodeURIComponent(album.artistId)}`}
                className="font-semibold hover:text-[#FF6B00] hover:underline"
              >
                {album.artist}
              </Link>
            ) : (
              album.artist
            )}
            {album.year ? ` • ${album.year}` : ''}
            {album.genre ? ` • ${album.genre}` : ''}
          </div>
          {tracks.length > 0 ? (
            <button
              type="button"
              onClick={() => playTrack(tracks[0], tracks)}
              className="cascade-accent-btn inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-bold"
            >
              <Play className="h-4 w-4 fill-white" />
              Play Album
            </button>
          ) : null}
        </div>
      </div>

      <div className="space-y-2.5">
        {tracks.map((track, idx) => (
          <TrackRow
            key={track.id}
            track={track}
            contextTracks={tracks}
            index={idx}
            onAddToPlaylist={onAddToPlaylist}
          />
        ))}
      </div>
    </div>
  );
}
