import { Link } from 'react-router';
import { SITE_CONFIG } from '@/data/siteConfig';

export function Footer() {
  return (
    <footer className="mt-14 px-3 pb-6 sm:px-6 lg:px-8">
      <div className="liquid-glass-strong liquid-sheen mx-auto flex max-w-6xl flex-col gap-6 rounded-[28px] px-6 py-7 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="space-y-2">
          <div className="flex items-center gap-2.5">
            <img
              src="/images/cascade-logo.png"
              alt={SITE_CONFIG.brandName}
              className="h-6 w-auto object-contain"
            />
            <span className="text-sm font-bold text-[#1C1C1E]">{SITE_CONFIG.projectName}</span>
          </div>
          <p className="text-sm text-[#525259]">
            {SITE_CONFIG.tagline} &mdash; Maintained by {SITE_CONFIG.developerName}.
          </p>
          <p className="text-xs text-zinc-500">
            Package{' '}
            <code className="liquid-glass-inset rounded-md px-1.5 py-0.5 text-zinc-700">
              com.isaisambavam.app
            </code>{' '}
            &bull; Licensed under GNU GPLv3 with upstream attribution preserved for BitChord.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-sm font-semibold text-zinc-700">
          <Link to="/#download" className="liquid-glass-pill rounded-full px-4 py-2 hover:text-[#FF6B00]">
            Download
          </Link>
          <a
            href={SITE_CONFIG.githubRepoUrl}
            target="_blank"
            rel="noreferrer"
            className="liquid-glass-pill rounded-full px-4 py-2 hover:text-[#FF6B00]"
          >
            GitHub
          </a>
          <a
            href={`mailto:${SITE_CONFIG.contactEmail}`}
            className="liquid-glass-pill rounded-full px-4 py-2 hover:text-[#FF6B00]"
          >
            Contact
          </a>
        </div>
      </div>
    </footer>
  );
}
