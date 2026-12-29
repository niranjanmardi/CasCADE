import { FolderHeart, Heart, Home, ListMusic, Moon, Search, Sun } from 'lucide-react';
import { NavLink } from 'react-router';
import { CasCadeLogo } from '@/assets/CasCadeLogo';
import { usePlayer } from '@/hooks/usePlayer';

export function MobileTopBar() {
  const { theme, toggleTheme } = usePlayer();
  return (
    <header className="sticky top-2 z-30 px-3 pt-1 lg:hidden">
      <div className="glass-strong flex items-center justify-between rounded-full px-4 py-2">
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
    </header>
  );
}

export function MobileBottomNav() {
  const tabs = [
    { to: '/', label: 'Home', Icon: Home },
    { to: '/search', label: 'Search', Icon: Search },
    { to: '/library', label: 'Library', Icon: FolderHeart },
    { to: '/favorites', label: 'Favorites', Icon: Heart },
    { to: '/queue', label: 'Queue', Icon: ListMusic },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-3 bottom-2 z-30 grid grid-cols-5 rounded-full p-1 glass-strong lg:hidden"
    >
      {tabs.map(({ to, label, Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 rounded-full py-1.5 text-[10px] font-bold transition ${
              isActive ? 'bg-[#FF6B00]/15 text-[#FF6B00]' : 'text-[var(--cc-muted)]'
            }`
          }
        >
          <Icon className="h-4 w-4" />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
