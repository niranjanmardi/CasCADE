import { useEffect, useState } from 'react';
import { MediaCard } from '@/components/MediaCard';
import { searchCatalog } from '@/services/musicApi';
import type { ArtistSummary } from '@/types/music';

export function ArtistsPage() {
  const [artists, setArtists] = useState<ArtistSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      searchCatalog('Anirudh', 'itunes', controller.signal).catch(() => null),
      searchCatalog('Rahman', 'itunes', controller.signal).catch(() => null),
      searchCatalog('Electronic', 'audius', controller.signal).catch(() => null),
    ])
      .then((results) => {
        const merged: ArtistSummary[] = [];
        const seen = new Set<string>();
        for (const r of results) {
          for (const a of r?.artists ?? []) {
            if (!seen.has(a.id)) {
              seen.add(a.id);
              merged.push(a);
            }
          }
        }
        setArtists(merged);
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);

  return (
    <div className="animate-page-in space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold text-[var(--cc-ink)]">Artists</h1>
        <p className="text-sm text-[var(--cc-muted)]">
          Browse featured artists from Audius and iTunes catalogs.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="glass-inset aspect-square animate-pulse rounded-[24px]" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {artists.map((artist) => (
            <MediaCard
              key={artist.id}
              to={`/artist/${encodeURIComponent(artist.id)}`}
              title={artist.name}
              subtitle={artist.subtitle || artist.source}
              artworkUrl={artist.artworkUrl}
              circular
            />
          ))}
        </div>
      )}
    </div>
  );
}
