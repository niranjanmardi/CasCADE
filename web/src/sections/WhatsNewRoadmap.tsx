import { Cpu, Smartphone, Sparkles } from 'lucide-react';
import { GlassCard } from '@/components/GlassCard';
import { ROADMAP_ITEMS } from '@/data/features';

const WHATS_NEW = {
  version: '1.5.0',
  date: 'December 19, 2026',
  features: [
    'Personalized animated startup revealing CasCade waveform, display name, Listening Age, favourite artists, and music languages.',
    'Dynamic Bento Home feed alternating hero posters, asymmetric trios, circular artist portraits, and dual album grids.',
    'Dedicated Artists tab with favourite artist hubs, language chips, collections, and song picks.',
    'Dedicated Videos tab replacing Radio with category filters, infinite scroll, and separate video playback handling.',
  ],
  improvements: [
    'Updated 5-tab navigation (Home · Explore · Artists · Videos · Library) with top-bar Search.',
    'Android back gesture on scrolled Home smoothly returns to the top header first.',
  ],
  fixes: [
    'Stabilized concurrent Home/Artists/Videos refresh requests and fixed empty-state handling.',
    'Fixed 1–3 artist row portrait sizing in Bento Home so portraits never stretch across the screen.',
  ],
};

function statusStyle(status: 'Released' | 'In Development' | 'Planned'): string {
  switch (status) {
    case 'Released':
      return 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300';
    case 'In Development':
      return 'border-purple-500/30 bg-purple-500/15 text-purple-300';
    case 'Planned':
      return 'border-zinc-700 bg-zinc-800/80 text-zinc-300';
  }
}

export function WhatsNewRoadmap() {
  return (
    <section id="whats-new" className="px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-12">
        <GlassCard className="p-6 sm:p-8 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-purple-400">
              <Sparkles className="h-4 w-4" />
              What&apos;s New in v{WHATS_NEW.version}
            </span>
            <span className="text-xs font-semibold text-zinc-400">{WHATS_NEW.date}</span>
          </div>

          <h2 className="mt-3 font-display text-2xl font-extrabold text-white sm:text-3xl">
            Release Changelog
          </h2>

          <div className="mt-6 space-y-5 text-sm">
            <div>
              <h3 className="font-bold text-white">New Features</h3>
              <ul className="mt-2 list-inside list-disc space-y-1.5 text-zinc-400">
                {WHATS_NEW.features.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-bold text-white">Improvements</h3>
              <ul className="mt-2 list-inside list-disc space-y-1.5 text-zinc-400">
                {WHATS_NEW.improvements.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-bold text-white">Bug Fixes</h3>
              <ul className="mt-2 list-inside list-disc space-y-1.5 text-zinc-400">
                {WHATS_NEW.fixes.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </GlassCard>

        <div className="space-y-6 lg:col-span-5">
          <GlassCard className="p-6 sm:p-8">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-purple-400">
              <Cpu className="h-4 w-4" />
              Compatibility &amp; Roadmap
            </span>
            <dl className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
                <dt className="text-xs text-zinc-400">Platform</dt>
                <dd className="mt-1 text-sm font-bold text-white">Android (ARM64)</dd>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
                <dt className="text-xs text-zinc-400">Package ID</dt>
                <dd className="mt-1 text-sm font-bold text-purple-200">
                  <code>com.isaisambavam.app</code>
                </dd>
              </div>
            </dl>
            <p className="mt-3 flex items-start gap-2 text-xs text-zinc-400">
              <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-purple-400" />
              Install requires Android&apos;s standard unknown-apps permission and ~45 MB free space.
            </p>

            <div className="mt-6 space-y-3 border-t border-white/10 pt-5">
              {ROADMAP_ITEMS.map((item) => (
                <div
                  key={item.title}
                  className="rounded-xl border border-white/10 bg-white/[0.02] p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${statusStyle(item.status)}`}
                    >
                      {item.status}
                    </span>
                    <span className="text-xs font-medium text-zinc-400">{item.target}</span>
                  </div>
                  <h3 className="mt-2 font-display text-sm font-bold text-white">{item.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-400">{item.description}</p>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      </div>
    </section>
  );
}
