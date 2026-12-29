import { useEffect, useState } from 'react';
import { MediaCard } from '@/components/MediaCard';
import { searchCatalog } from '@/services/musicApi';
import type { AlbumSummary } from '@/types/music';

export function AlbumsPage() {
  const [albums, setAlbums] = useState<AlbumSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      searchCatalog('A.R. Rahman', 'itunes', controller.signal).catch(() => null),
      searchCatalog('Anirudh', 'itunes', controller.signal).catch(() => null),
      searchCatalog('Ambient', 'audius', controller.signal).catch(() => null),
    ])
      .then((results) => {
        const merged: AlbumSummary[] = [];
        const seen = new Set<string>();
        for (const r of results) {
          for (const al of r?.albums ?? []) {
            if (!seen.has(al.id)) {
              seen.add(al.id);
              merged.push(al);
            }
          }
        }
        setAlbums(merged);
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);

  return (
    <div className="animate-page-in space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold text-[var(--cc-ink)]">Albums</h1>
        <p className="text-sm text-[var(--cc-muted)]">
          Browse albums and collections from authorized catalogs.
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
          {albums.map((album) => (
            <MediaCard
              key={album.id}
              to={`/album/${encodeURIComponent(album.id)}`}
              title={album.title}
              subtitle={album.artist}
              artworkUrl={album.artworkUrl}
            />
          ))}
        </div>
      )}
    </div>
  );
}
