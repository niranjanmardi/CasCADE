import { Play } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { ArtworkCover } from '@/components/ArtworkCover';
import { MediaCard } from '@/components/MediaCard';
import { TrackRow } from '@/components/TrackRow';
import { usePlayer } from '@/hooks/usePlayer';
import { fetchArtistDetail } from '@/services/musicApi';
import type { AlbumSummary, ArtistSummary, Track } from '@/types/music';

interface ArtistDetailPageProps {
  onAddToPlaylist: (track: Track) => void;
}

export function ArtistDetailPage({ onAddToPlaylist }: ArtistDetailPageProps) {
  const { id } = useParams<{ id: string }>();
  const { playTrack } = usePlayer();
  const [artist, setArtist] = useState<ArtistSummary | null>(null);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [albums, setAlbums] = useState<AlbumSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    fetchArtistDetail(decodeURIComponent(id), controller.signal)
      .then((res) => {
        setArtist(res.artist);
        setTracks(res.tracks);
        setAlbums(res.albums);
      })
      .catch((err) => {
        if ((err as Error)?.name !== 'AbortError') {
          setError('Unable to load artist profile right now.');
        }
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [id]);

  if (loading) {
    return <div className="glass-surface h-64 animate-pulse rounded-[28px]" />;
  }

  if (error || !artist) {
    return (
      <div className="glass-surface rounded-[28px] p-8 text-sm text-red-500">
        {error || 'Artist not found.'}
      </div>
    );
  }

  return (
    <div className="animate-page-in space-y-8">
      <div className="glass-surface flex flex-col items-center gap-6 rounded-[32px] p-6 sm:flex-row sm:p-8">
        <ArtworkCover src={artist.artworkUrl} alt={artist.name} size="lg" rounded="full" />
        <div className="space-y-3 text-center sm:text-left">
          <span className="glass-inset inline-block rounded-full px-3 py-0.5 text-[11px] font-bold uppercase text-[#FF6B00]">
            {artist.source === 'audius' ? 'Audius Artist' : 'Catalog Artist'}
          </span>
          <h1 className="font-display text-3xl font-extrabold text-[var(--cc-ink)]">
            {artist.name}
          </h1>
          <p className="text-sm text-[var(--cc-muted)]">{artist.subtitle}</p>
          {tracks.length > 0 ? (
            <button
              type="button"
              onClick={() => playTrack(tracks[0], tracks)}
              className="cascade-accent-btn inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-bold"
            >
              <Play className="h-4 w-4 fill-white" />
              Play Top Tracks
            </button>
          ) : null}
        </div>
      </div>

      {tracks.length > 0 ? (
        <section className="space-y-3">
          <h2 className="font-display text-xl font-extrabold text-[var(--cc-ink)]">Tracks</h2>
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
        </section>
      ) : null}

      {albums.length > 0 ? (
        <section className="space-y-3">
          <h2 className="font-display text-xl font-extrabold text-[var(--cc-ink)]">Albums</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {albums.map((album) => (
              <MediaCard
                key={album.id}
                to={`/album/${encodeURIComponent(album.id)}`}
                title={album.title}
                subtitle={album.year || album.artist}
                artworkUrl={album.artworkUrl}
              />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
