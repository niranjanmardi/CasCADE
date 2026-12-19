import { Link } from 'react-router';
import { SITE_CONFIG } from '@/data/siteConfig';

export function Footer() {
  return (
    <footer className="mt-20 border-t border-white/10 bg-[#0C0C12]">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="space-y-2.5">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center rounded-full bg-white/95 px-2.5 py-0.5">
              <img
                src="/images/cascade-logo.png"
                alt={SITE_CONFIG.brandName}
                className="h-6 w-auto object-contain"
              />
            </span>
            <span className="text-sm font-semibold text-zinc-200">{SITE_CONFIG.projectName}</span>
          </div>
          <p className="text-sm text-zinc-400">
            {SITE_CONFIG.tagline} &mdash; Built for Android listeners by {SITE_CONFIG.developerName}.
          </p>
          <p className="text-xs text-zinc-500">
            Package: <code className="rounded bg-white/5 px-1.5 py-0.5 text-zinc-300">com.isaisambavam.app</code> &bull;
            Licensed under GPLv3 where applicable for upstream components.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-sm font-medium text-zinc-400">
          <Link to="/#download" className="transition hover:text-purple-300">
            Download APK
          </Link>
          <Link to="/#whats-new" className="transition hover:text-purple-300">
            What&apos;s New
          </Link>
          <Link to="/#contact" className="transition hover:text-purple-300">
            Contact
          </Link>
          <a
            href={SITE_CONFIG.githubRepoUrl}
            target="_blank"
            rel="noreferrer"
            className="transition hover:text-purple-300"
          >
            GitHub
          </a>
          <Link to="/admin" className="text-xs text-zinc-500 transition hover:text-purple-300">
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
