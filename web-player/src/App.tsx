import { useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router';
import { MiniPlayer } from '@/components/MiniPlayer';
import { MobileBottomNav, MobileTopBar } from '@/components/MobileNav';
import { NowPlayingModal } from '@/components/NowPlayingModal';
import { PlaylistModal } from '@/components/PlaylistModal';
import { Sidebar } from '@/components/Sidebar';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { usePlayer } from '@/hooks/usePlayer';
import { AlbumDetailPage } from '@/pages/AlbumDetailPage';
import { AlbumsPage } from '@/pages/AlbumsPage';
import { ArtistDetailPage } from '@/pages/ArtistDetailPage';
import { ArtistsPage } from '@/pages/ArtistsPage';
import { FavoritesPage } from '@/pages/FavoritesPage';
import { HomePage } from '@/pages/HomePage';
import { LibraryPage } from '@/pages/LibraryPage';
import { PlaylistDetailPage } from '@/pages/PlaylistDetailPage';
import { QueuePage } from '@/pages/QueuePage';
import { SearchPage } from '@/pages/SearchPage';
import { PlayerProvider } from '@/player/PlayerContext';
import type { Track } from '@/types/music';

function PlayerShell() {
  useKeyboardShortcuts();
  const { toast } = usePlayer();
  const [playlistModalOpen, setPlaylistModalOpen] = useState(false);
  const [trackForPlaylist, setTrackForPlaylist] = useState<Track | null>(null);

  function openCreatePlaylist() {
    setTrackForPlaylist(null);
    setPlaylistModalOpen(true);
  }

  function openAddToPlaylist(track: Track) {
    setTrackForPlaylist(track);
    setPlaylistModalOpen(true);
  }

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <MobileTopBar />
      <Sidebar onCreatePlaylist={openCreatePlaylist} />

      <main className="flex-1 px-4 pb-44 pt-5 sm:px-6 lg:px-8 lg:pb-32 lg:pt-6">
        <div className="mx-auto max-w-6xl">
          <Routes>
            <Route path="/" element={<HomePage onAddToPlaylist={openAddToPlaylist} />} />
            <Route path="/search" element={<SearchPage onAddToPlaylist={openAddToPlaylist} />} />
            <Route path="/artists" element={<ArtistsPage />} />
            <Route
              path="/artist/:id"
              element={<ArtistDetailPage onAddToPlaylist={openAddToPlaylist} />}
            />
            <Route path="/albums" element={<AlbumsPage />} />
            <Route
              path="/album/:id"
              element={<AlbumDetailPage onAddToPlaylist={openAddToPlaylist} />}
            />
            <Route
              path="/library"
              element={
                <LibraryPage
                  onCreatePlaylist={openCreatePlaylist}
                  onAddToPlaylist={openAddToPlaylist}
                />
              }
            />
            <Route path="/playlist/:id" element={<PlaylistDetailPage />} />
            <Route
              path="/favorites"
              element={<FavoritesPage onAddToPlaylist={openAddToPlaylist} />}
            />
            <Route path="/queue" element={<QueuePage />} />
            <Route path="*" element={<HomePage onAddToPlaylist={openAddToPlaylist} />} />
          </Routes>
        </div>
      </main>

      {toast ? (
        <div className="glass-strong pointer-events-none fixed left-1/2 top-5 z-50 -translate-x-1/2 rounded-full px-5 py-2 text-xs font-bold text-[var(--cc-ink)] shadow-lg animate-page-in">
          {toast}
        </div>
      ) : null}

      <MiniPlayer />
      <MobileBottomNav />
      <NowPlayingModal />
      <PlaylistModal
        open={playlistModalOpen}
        trackToAdd={trackForPlaylist}
        onClose={() => setPlaylistModalOpen(false)}
      />
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <PlayerProvider>
        <PlayerShell />
      </PlayerProvider>
    </BrowserRouter>
  );
}
