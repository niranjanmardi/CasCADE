import { Search as SearchIcon, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { MediaCard } from '@/components/MediaCard';
import { TrackRow } from '@/components/TrackRow';
import { useDebounce } from '@/hooks/useDebounce';
import { usePlayer } from '@/hooks/usePlayer';
import { searchCatalog } from '@/services/musicApi';
import type { AlbumSummary, ArtistSummary, Track } from '@/types/music';

interface SearchPageProps {
  onAddToPlaylist: (track: Track) => void;
}

type SourceTab = 'all' | 'audius' | 'itunes' | 'local';

export function SearchPage({ onAddToPlaylist }: SearchPageProps) {
  const { localTracks } = usePlayer();
  const [query, setQuery] = useState('');
  const [sourceTab, setSourceTab] = useState<SourceTab>('all');
  const debouncedQuery = useDebounce(query, 350);

  const [tracks, setTracks] = useState<Track[]>([]);
  const [artists, setArtists] = useState<ArtistSummary[]>([]);
  const [albums, setAlbums] = useState<AlbumSummary[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const clean = debouncedQuery.trim();
    if (!clean) {
      setTracks([]);
      setArtists([]);
      setAlbums([]);
      setWarnings([]);
      return;
    }

    if (sourceTab === 'local') {
      const q = clean.toLowerCase();
      setTracks(
        localTracks.filter(
          (t) =>
            t.title.toLowerCase().includes(q) ||
            t.artist.toLowerCase().includes(q) ||
            t.album.toLowerCase().includes(q),
        ),
      );
      setArtists([]);
      setAlbums([]);
      setWarnings([]);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    searchCatalog(clean, sourceTab, controller.signal)
      .then((res) => {
        const localMatches =
          sourceTab === 'all'
            ? localTracks.filter((t) => t.title.toLowerCase().includes(clean.toLowerCase()))
            : [];
        setTracks([...localMatches, ...res.tracks]);
        setArtists(res.artists);
        setAlbums(res.albums);
        setWarnings(res.warnings);
      })
      .catch(() => {
        setWarnings(['Search failed. Please check your internet connection.']);
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [debouncedQuery, sourceTab, localTracks]);

  return (
    <div className="animate-page-in space-y-6">
      <div className="space-y-4">
        <h1 className="font-display text-3xl font-extrabold text-[var(--cc-ink)]">Search</h1>

        <div className="glass-strong relative flex items-center rounded-full px-4 py-2.5">
          <SearchIcon className="h-5 w-5 text-[#FF6B00]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search songs, artists, or albums (e.g. Anirudh, Electronic, Rahman)..."
            aria-label="Search music"
            className="w-full bg-transparent px-3 text-sm font-medium text-[var(--cc-ink)] outline-none placeholder:text-[var(--cc-muted)]"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="rounded-full p-1 text-[var(--cc-muted)] hover:text-[#FF6B00]"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'all', label: 'All Sources' },
              { id: 'audius', label: 'Audius (Full)' },
              { id: 'itunes', label: 'iTunes (30s Previews)' },
              { id: 'local', label: `Local Files (${localTracks.length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSourceTab(tab.id)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                sourceTab === tab.id ? 'cascade-accent-btn' : 'glass-pill text-[var(--cc-ink)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {warnings.length > 0 ? (
        <div className="glass-surface rounded-2xl p-3 text-xs font-semibold text-amber-600">
          {warnings.join(' ')}
        </div>
      ) : null}

      {!debouncedQuery.trim() ? (
        <div className="glass-surface rounded-[28px] p-8 text-center">
          <p className="text-sm text-[var(--cc-muted)]">
            Try searching for an artist, genre, or song title above. Quick suggestions:
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {['Anirudh', 'A.R. Rahman', 'Lo-Fi', 'Synthwave', 'Yuvan'].map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => setQuery(term)}
                className="glass-pill rounded-full px-4 py-1.5 text-xs font-bold text-[#FF6B00]"
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      ) : loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="glass-inset h-16 animate-pulse rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="space-y-8">
          {artists.length > 0 ? (
            <section className="space-y-3">
              <h2 className="font-display text-lg font-extrabold text-[var(--cc-ink)]">Artists</h2>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {artists.slice(0, 5).map((artist) => (
                  <MediaCard
                    key={artist.id}
                    to={`/artist/${encodeURIComponent(artist.id)}`}
                    title={artist.name}
                    subtitle={artist.subtitle || 'Artist'}
                    artworkUrl={artist.artworkUrl}
                    circular
                  />
                ))}
              </div>
            </section>
          ) : null}

          {albums.length > 0 ? (
            <section className="space-y-3">
              <h2 className="font-display text-lg font-extrabold text-[var(--cc-ink)]">Albums</h2>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {albums.slice(0, 5).map((album) => (
                  <MediaCard
                    key={album.id}
                    to={`/album/${encodeURIComponent(album.id)}`}
                    title={album.title}
                    subtitle={album.artist}
                    artworkUrl={album.artworkUrl}
                  />
                ))}
              </div>
            </section>
          ) : null}

          <section className="space-y-3">
            <h2 className="font-display text-lg font-extrabold text-[var(--cc-ink)]">
              Tracks ({tracks.length})
            </h2>
            {tracks.length === 0 ? (
              <div className="glass-surface rounded-2xl p-6 text-sm text-[var(--cc-muted)]">
                No matching tracks found for &ldquo;{debouncedQuery}&rdquo;.
              </div>
            ) : (
              <div className="space-y-2.5">
                {tracks.map((track) => (
                  <TrackRow
                    key={track.id}
                    track={track}
                    contextTracks={tracks}
                    onAddToPlaylist={onAddToPlaylist}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
