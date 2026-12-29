import { Download, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { SITE_CONFIG } from '@/data/siteConfig';

const NAV_LINKS = [
  { label: 'Home', to: '/#home' },
  { label: 'Try App', to: '/#try-app' },
  { label: 'Features', to: '/#features' },
  { label: 'Screenshots', to: '/#screenshots' },
  { label: 'Download', to: '/#download' },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const isAdmin = location.pathname === '/admin';

  return (
    <header className="sticky top-3 z-50 px-3 pt-1 sm:top-4 sm:px-6 lg:px-8">
      <div className="liquid-glass-strong liquid-sheen mx-auto flex max-w-6xl items-center justify-between rounded-full px-3.5 py-2 sm:px-5 sm:py-2.5">
        <Link
          to="/#home"
          onClick={() => setOpen(false)}
          className="flex items-center gap-2.5 pl-1 transition-transform duration-300 hover:scale-[1.02] focus:outline-none"
        >
          <img
            src="/images/cascade-logo.png"
            alt={SITE_CONFIG.brandName}
            className="h-7 w-auto object-contain"
          />
          <span className="liquid-glass-inset hidden rounded-full px-2.5 py-0.5 text-[11px] font-bold text-[#C83316] sm:inline-block">
            v1.6.0
          </span>
        </Link>

        <nav
          className="liquid-glass-inset hidden items-center gap-1 rounded-full p-1 md:flex"
          aria-label="Primary navigation"
        >
          {NAV_LINKS.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              className="rounded-full px-4 py-1.5 text-sm font-semibold text-zinc-800 transition-all duration-200 hover:bg-white/60 hover:text-[#FF6B00] hover:shadow-sm active:scale-95"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          {isAdmin ? (
            <Link
              to="/"
              className="liquid-glass-pill rounded-full px-4 py-2 text-xs font-semibold text-zinc-800"
            >
              Back to Site
            </Link>
          ) : null}
          <Link
            to="/#download"
            className="cascade-btn-primary liquid-sheen inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold"
          >
            <Download className="h-4 w-4" />
            Download App
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="liquid-glass-pill inline-flex h-10 w-10 items-center justify-center rounded-full text-zinc-800 md:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open ? (
        <div className="liquid-glass-strong animate-panel-reveal mx-auto mt-2.5 max-w-6xl rounded-[28px] p-3.5 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                onClick={() => setOpen(false)}
                className="rounded-2xl px-4 py-2.5 text-sm font-semibold text-zinc-800 transition hover:bg-white/55 hover:text-[#FF6B00]"
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/#download"
              onClick={() => setOpen(false)}
              className="cascade-btn-primary liquid-sheen mt-2 inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold"
            >
              <Download className="h-4 w-4" />
              Download App
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
