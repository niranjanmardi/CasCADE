import { Download, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { SITE_CONFIG } from '@/data/siteConfig';

const NAV_LINKS = [
  { label: 'Home', to: '/#home' },
  { label: 'Features', to: '/#features' },
  { label: 'Screenshots', to: '/#screenshots' },
  { label: 'Download', to: '/#download' },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const isAdmin = location.pathname === '/admin';

  return (
    <header className="sticky top-0 z-50 border-b border-black/[0.06] bg-[#FFF7F2]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link
          to="/#home"
          onClick={() => setOpen(false)}
          className="flex items-center gap-2.5 focus:outline-none"
        >
          <img
            src="/images/cascade-logo.png"
            alt={SITE_CONFIG.brandName}
            className="h-7 w-auto object-contain"
          />
          <span className="hidden rounded-full border border-orange-500/25 bg-orange-500/10 px-2.5 py-0.5 text-[11px] font-bold text-[#C83316] sm:inline-block">
            v1.6.0
          </span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary navigation">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              className="text-sm font-semibold text-zinc-700 transition-colors hover:text-[#FF6B00]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {isAdmin ? (
            <Link
              to="/"
              className="rounded-full border border-black/10 bg-white/80 px-4 py-2 text-xs font-semibold text-zinc-800 hover:bg-white"
            >
              Back to Site
            </Link>
          ) : null}
          <Link
            to="/#download"
            className="cascade-btn-primary inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold"
          >
            <Download className="h-4 w-4" />
            Download App
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-black/10 bg-white/75 text-zinc-800 md:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open ? (
        <div className="border-t border-black/[0.06] bg-[#FFF7F2]/95 px-4 pb-5 pt-3 backdrop-blur-xl md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-semibold text-zinc-800 hover:bg-white/70 hover:text-[#FF6B00]"
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/#download"
              onClick={() => setOpen(false)}
              className="cascade-btn-primary mt-2 inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold"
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
