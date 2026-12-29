import {
  Disc3,
  FolderHeart,
  Heart,
  Home,
  ListMusic,
  Moon,
  Plus,
  Search,
  Sun,
  UserRound,
} from 'lucide-react';
import { NavLink } from 'react-router';
import { CasCadeLogo } from '@/assets/CasCadeLogo';
import { usePlayer } from '@/hooks/usePlayer';

interface SidebarProps {
  onCreatePlaylist: () => void;
}

const NAV_ITEMS = [
  { to: '/', label: 'Home', Icon: Home },
  { to: '/search', label: 'Search', Icon: Search },
  { to: '/artists', label: 'Artists', Icon: UserRound },
  { to: '/albums', label: 'Albums', Icon: Disc3 },
  { to: '/library', label: 'Library', Icon: FolderHeart },
  { to: '/favorites', label: 'Favorites', Icon: Heart },
  { to: '/queue', label: 'Queue', Icon: ListMusic },
];

export function Sidebar({ onCreatePlaylist }: SidebarProps) {
  const { theme, toggleTheme, playlists, favorites, queue } = usePlayer();

  return (
    <aside className="hidden w-64 shrink-0 flex-col gap-4 p-4 lg:flex">
      <div className="glass-strong flex h-full flex-col justify-between rounded-[28px] p-4">
        <div className="space-y-5">
          <div className="flex items-center justify-between px-1">
            <CasCadeLogo />
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
              className="glass-pill inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--cc-ink)]"
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4 text-[#FF8A3D]" />}
            </button>
          </div>

          <nav className="space-y-1" aria-label="Sidebar navigation">
            {NAV_ITEMS.map(({ to, label, Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition ${
                    isActive
                      ? 'cascade-accent-btn'
                      : 'text-[var(--cc-ink)] hover:bg-white/25 hover:text-[#FF6B00]'
                  }`
                }
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4" />
                  {label}
                </span>
                {label === 'Favorites' && favorites.length > 0 ? (
                  <span className="text-[11px] opacity-80">{favorites.length}</span>
                ) : label === 'Queue' && queue.length > 0 ? (
                  <span className="text-[11px] opacity-80">{queue.length}</span>
                ) : null}
              </NavLink>
            ))}
          </nav>

          <div className="border-t border-[var(--cc-border-subtle)] pt-4">
            <div className="mb-2 flex items-center justify-between px-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--cc-muted)]">
                Playlists
              </span>
              <button
                type="button"
                onClick={onCreatePlaylist}
                aria-label="Create playlist"
                className="glass-pill inline-flex h-7 w-7 items-center justify-center rounded-full text-[#FF6B00]"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="max-h-48 space-y-1 overflow-y-auto pr-1">
              {playlists.length === 0 ? (
                <p className="px-2 text-xs text-[var(--cc-muted)]">
                  No playlists yet. Tap + to create one.
                </p>
              ) : (
                playlists.map((pl) => (
                  <NavLink
                    key={pl.id}
                    to={`/playlist/${pl.id}`}
                    className={({ isActive }) =>
                      `flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition ${
                        isActive
                          ? 'bg-[#FF6B00]/15 text-[#FF6B00]'
                          : 'text-[var(--cc-ink)] hover:bg-white/20'
                      }`
                    }
                  >
                    <span className="truncate">{pl.name}</span>
                    <span className="text-[10px] text-[var(--cc-muted)]">{pl.tracks.length}</span>
                  </NavLink>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="glass-inset rounded-2xl p-3 text-[11px] text-[var(--cc-muted)]">
          <div className="font-bold text-[var(--cc-ink)]">Shortcuts</div>
          <div className="mt-1 space-y-0.5">
            <div>Space: Play / Pause</div>
            <div>&larr;/&rarr;: Seek 5s &bull; F: Fullscreen</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
