import { Link } from 'react-router';
import { SITE_CONFIG } from '@/data/siteConfig';

export function Footer() {
  return (
    <footer className="mt-20 border-t border-orange-200/60 bg-white/60 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <img
              src="/images/cascade-logo.png"
              alt={SITE_CONFIG.brandName}
              className="h-8 w-auto object-contain"
            />
            <span className="text-sm font-semibold text-zinc-700">{SITE_CONFIG.projectName}</span>
          </div>
          <p className="text-sm text-zinc-600">
            {SITE_CONFIG.tagline} &mdash; Built for Android listeners by {SITE_CONFIG.developerName}.
          </p>
          <p className="text-xs text-zinc-500">
            Package: <code className="rounded bg-orange-50 px-1.5 py-0.5">{'com.isaisambavam.app'}</code> &bull;
            Licensed under GPLv3 where applicable for upstream components.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-sm font-medium text-zinc-700">
          <a href="/#download" className="hover:text-[#E52325]">
            Download APK
          </a>
          <a href="/#reviews" className="hover:text-[#E52325]">
            Reviews
          </a>
          <a href="/#feedback" className="hover:text-[#E52325]">
            Report Bug
          </a>
          <a
            href={SITE_CONFIG.githubRepoUrl}
            target="_blank"
            rel="noreferrer"
            className="hover:text-[#E52325]"
          >
            GitHub
          </a>
          <Link to="/admin" className="text-xs text-zinc-500 hover:text-[#E52325]">
            Admin Dashboard
          </Link>
        </div>
      </div>
    </footer>
  );
}
