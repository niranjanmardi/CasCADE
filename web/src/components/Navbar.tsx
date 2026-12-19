import { Download, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { SITE_CONFIG } from '@/data/siteConfig';

const NAV_LINKS = [
  { label: 'Home', href: '/#home' },
  { label: 'About', href: '/#about' },
  { label: 'Features', href: '/#features' },
  { label: 'Screenshots', href: '/#screenshots' },
  { label: 'Download', href: '/#download' },
  { label: 'Reviews', href: '/#reviews' },
  { label: 'FAQ', href: '/#faq' },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const isAdmin = location.pathname === '/admin';

  return (
    <header className="sticky top-0 z-50 border-b border-orange-200/40 bg-[#FFF8F3]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link
          to="/"
          onClick={() => setOpen(false)}
          className="flex items-center gap-3 focus:outline-none"
        >
          <img
            src="/images/cascade-logo.png"
            alt={SITE_CONFIG.brandName}
            className="h-9 w-auto object-contain"
          />
          <span className="hidden rounded-full border border-orange-300/60 bg-white/80 px-2.5 py-0.5 text-[11px] font-semibold text-[#D62828] sm:inline-block">
            v1.5.0
          </span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex" aria-label="Primary navigation">
          {NAV_LINKS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="text-sm font-medium text-zinc-700 transition-colors hover:text-[#E52325]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {isAdmin ? (
            <Link
              to="/"
              className="rounded-full border border-zinc-300 bg-white/80 px-4 py-2 text-xs font-semibold text-zinc-800 hover:bg-white"
            >
              Back to Site
            </Link>
          ) : null}
          <a
            href="/#download"
            className="cascade-btn-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
          >
            <Download className="h-4 w-4" />
            Download App
          </a>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-orange-200 bg-white/80 text-zinc-800 md:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open ? (
        <div className="border-t border-orange-200/50 bg-[#FFF8F3]/95 px-4 pb-5 pt-3 backdrop-blur-xl md:hidden">
          <nav className="flex flex-col gap-2" aria-label="Mobile navigation">
            {NAV_LINKS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-800 hover:bg-orange-100/60"
              >
                {item.label}
              </a>
            ))}
            <a
              href="/#download"
              onClick={() => setOpen(false)}
              className="cascade-btn-primary mt-2 inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold"
            >
              <Download className="h-4 w-4" />
              Download CasCade v1.5.0
            </a>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
