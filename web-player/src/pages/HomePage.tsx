import { Play, RefreshCw, Sparkles, WifiOff } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { ArtworkCover } from '@/components/ArtworkCover';
import { MediaCard } from '@/components/MediaCard';
import { TrackRow } from '@/components/TrackRow';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { usePlayer } from '@/hooks/usePlayer';
import { dedupeAndCapTracks } from '@/player/queueManager';
import { fetchTrendingAudius, fetchTrendingItunesDiscovery } from '@/services/musicApi';
import type { Track } from '@/types/music';

interface HomePageProps {
  onAddToPlaylist: (track: Track) => void;
}

export function HomePage({ onAddToPlaylist }: HomePageProps) {
  const { playTrack, recentlyPlayed } = usePlayer();
  const isOnline = useOnlineStatus();

  const [audiusTracks, setAudiusTracks] = useState<Track[]>([]);
  const [discoveryTracks, setDiscoveryTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadFeed = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const [aud, itunes] = await Promise.all([
        fetchTrendingAudius(10, signal).catch(() => []),
        fetchTrendingItunesDiscovery('A.R. Rahman Anirudh Tamil', 10, signal).catch(() => []),
      ]);
      if (aud.length === 0 && itunes.length === 0) {
        setError('Unable to reach music discovery feeds. Check your connection or import local audio files in Library.');
      }
      setAudiusTracks(dedupeAndCapTracks(aud, 2));
      setDiscoveryTracks(dedupeAndCapTracks(itunes, 3));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load music feed.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadFeed(controller.signal);
    return () => controller.abort();
  }, [loadFeed]);

  const featured = audiusTracks[0] ?? discoveryTracks[0] ?? null;

  return (
    <div className="animate-page-in space-y-8">
      {!isOnline ? (
        <div className="glass-strong flex items-center gap-2.5 rounded-2xl border-amber-500/40 px-4 py-3 text-xs font-semibold text-amber-600">
          <WifiOff className="h-4 w-4 shrink-0" />
          You are offline. Online streaming is unavailable, but your local audio files in Library still work.
        </div>
      ) : null}

      {/* Hero Featured Card */}
      <section className="glass-surface relative overflow-hidden rounded-[32px] p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-xl space-y-3">
            <span className="glass-inset inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#FF6B00]">
              <Sparkles className="h-3.5 w-3.5" />
              CasCade Web Player
            </span>
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-[var(--cc-ink)] sm:text-4xl">
              {featured ? featured.title : 'Music. Mood. Movement.'}
            </h1>
            <p className="text-sm text-[var(--cc-muted)] sm:text-base">
              {featured
                ? `${featured.artist} • ${featured.album} — Stream full-length authorized Audius tracks, iTunes catalog previews, and your local library.`
                : 'Stream authorized full-length Audius tracks, browse iTunes catalog previews, or play local audio files in Liquid Glass.'}
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              {featured ? (
                <button
                  type="button"
                  onClick={() =>
                    playTrack(
                      featured,
                      audiusTracks.length > 0 ? audiusTracks : discoveryTracks,
                    )
                  }
                  className="cascade-accent-btn inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-bold"
                >
                  <Play className="h-4 w-4 fill-white" />
                  Play Featured
                </button>
              ) : null}
              <Link
                to="/search"
                className="glass-pill inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-[var(--cc-ink)]"
              >
                Search Music
              </Link>
              <button
                type="button"
                onClick={() => void loadFeed()}
                aria-label="Refresh home feed"
                className="glass-pill inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold text-[var(--cc-ink)]"
              >
                <RefreshCw className={`h-4 w-4 text-[#FF6B00] ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>
          </div>

          {featured ? (
            <div className="flex justify-center md:justify-end">
              <div className="glass-strong rounded-[32px] p-2.5">
                <ArtworkCover src={featured.artworkUrl} alt={featured.title} size="lg" />
              </div>
            </div>
          ) : null}
        </div>
      </section>

      {error ? (
        <div className="glass-surface flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4 text-sm text-red-500">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void loadFeed()}
            className="cascade-accent-btn rounded-full px-4 py-1.5 text-xs font-bold"
          >
            Retry
          </button>
        </div>
      ) : null}

      {/* Recently Played */}
      {recentlyPlayed.length > 0 ? (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-extrabold text-[var(--cc-ink)]">
              Recently Played
            </h2>
            <Link to="/library" className="text-xs font-bold text-[#FF6B00] hover:underline">
              View in Library
            </Link>
          </div>
          <div className="grid gap-2.5 md:grid-cols-2">
            {recentlyPlayed.slice(0, 6).map((track) => (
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

      {/* Trending Full Tracks (Audius) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-extrabold text-[var(--cc-ink)]">
              Trending Full Tracks
            </h2>
            <p className="text-xs text-[var(--cc-muted)]">
              Full-length authorized streaming via Audius Open API
            </p>
          </div>
        </div>
        {loading && audiusTracks.length === 0 ? (
          <div className="grid gap-2.5 md:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="glass-inset h-16 animate-pulse rounded-2xl" />
            ))}
          </div>
        ) : (
          <div className="grid gap-2.5 md:grid-cols-2">
            {audiusTracks.map((track, idx) => (
              <TrackRow
                key={track.id}
                track={track}
                contextTracks={audiusTracks}
                index={idx}
                onAddToPlaylist={onAddToPlaylist}
              />
            ))}
          </div>
        )}
      </section>

      {/* Catalog Previews (iTunes) */}
      {discoveryTracks.length > 0 ? (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl font-extrabold text-[var(--cc-ink)]">
                Featured Albums &amp; Previews
              </h2>
              <p className="text-xs text-[var(--cc-muted)]">
                Official 30-second catalog previews via iTunes Search API
              </p>
            </div>
            <Link to="/albums" className="text-xs font-bold text-[#FF6B00] hover:underline">
              Browse Albums
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {discoveryTracks.slice(0, 5).map((track) => (
              <MediaCard
                key={track.id}
                to={track.albumId ? `/album/${encodeURIComponent(track.albumId)}` : '/albums'}
                title={track.album}
                subtitle={track.artist}
                artworkUrl={track.artworkUrl}
                badge="Preview"
              />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
