import { Download, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { SITE_CONFIG } from '@/data/siteConfig';

const NAV_LINKS = [
  { label: 'Home', to: '/#home' },
  { label: 'Features', to: '/#features' },
  { label: 'Screenshots', to: '/#screenshots' },
  { label: "What's New", to: '/#whats-new' },
  { label: 'Download', to: '/#download' },
  { label: 'FAQ', to: '/#faq' },
  { label: 'Contact', to: '/#contact' },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const isAdmin = location.pathname === '/admin';

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#09090D]/88 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link
          to="/#home"
          onClick={() => setOpen(false)}
          className="flex items-center gap-3 focus:outline-none"
        >
          <span className="inline-flex items-center rounded-full bg-white/95 px-3 py-1 shadow-sm">
            <img
              src="/images/cascade-logo.png"
              alt={SITE_CONFIG.brandName}
              className="h-6 w-auto object-contain"
            />
          </span>
          <span className="hidden rounded-full border border-purple-500/30 bg-purple-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-purple-300 sm:inline-block">
            v1.5.0
          </span>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary navigation">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              className="text-sm font-medium text-zinc-300 transition-colors hover:text-purple-300"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {isAdmin ? (
            <Link
              to="/"
              className="rounded-full border border-white/15 bg-zinc-900 px-4 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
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
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-zinc-900 text-zinc-200 lg:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open ? (
        <div className="border-t border-white/10 bg-[#0D0D14] px-4 pb-5 pt-3 lg:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-200 hover:bg-white/5 hover:text-purple-300"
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
              Download CasCade v1.5.0
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
