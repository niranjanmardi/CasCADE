import { Link } from 'react-router';
import { SITE_CONFIG } from '@/data/siteConfig';

export function Footer() {
  return (
    <footer className="mt-16 border-t border-black/[0.07] bg-white/50 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-9 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="space-y-2">
          <div className="flex items-center gap-2.5">
            <img
              src="/images/cascade-logo.png"
              alt={SITE_CONFIG.brandName}
              className="h-6 w-auto object-contain"
            />
            <span className="text-sm font-bold text-[#1C1C1E]">{SITE_CONFIG.projectName}</span>
          </div>
          <p className="text-sm text-[#5E5E64]">
            {SITE_CONFIG.tagline} &mdash; Maintained by {SITE_CONFIG.developerName}.
          </p>
          <p className="text-xs text-zinc-500">
            Package <code className="rounded bg-black/[0.05] px-1.5 py-0.5 text-zinc-700">com.isaisambavam.app</code> &bull;
            Licensed under GNU GPLv3 with upstream attribution preserved for BitChord.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-sm font-semibold text-zinc-600">
          <Link to="/#download" className="transition hover:text-[#FF6B00]">
            Download
          </Link>
          <a
            href={SITE_CONFIG.githubRepoUrl}
            target="_blank"
            rel="noreferrer"
            className="transition hover:text-[#FF6B00]"
          >
            GitHub
          </a>
          <a
            href={`mailto:${SITE_CONFIG.contactEmail}`}
            className="transition hover:text-[#FF6B00]"
          >
            Contact
          </a>
        </div>
      </div>
    </footer>
  );
}
