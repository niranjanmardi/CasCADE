import { Sparkles, Wrench } from 'lucide-react';
import { GlassCard } from '@/components/GlassCard';
import { ROADMAP_ITEMS } from '@/data/features';

const WHATS_NEW = {
  version: '1.5.0',
  date: 'December 19, 2026',
  features: [
    'Personalized animated startup revealing waveform, display name, Listening Age, favourite artists, and music languages.',
    'Dynamic Bento Home feed alternating hero posters, asymmetric trios, circular artist portraits, and dual album grids.',
    'Dedicated Artists tab with favourite artist hubs, language chips, collections, and song picks.',
    'Dedicated Videos tab replacing Radio with category filters, infinite scroll, and separate video playback handling.',
  ],
  improvements: [
    'Updated 5-tab navigation (Home · Explore · Artists · Videos · Library) with quick top-bar Search.',
    'Android back gesture on scrolled Home smoothly returns to the top header first.',
  ],
  fixes: [
    'Resolved pull-to-refresh crash by stabilizing nested scroll and elastic gesture state.',
    'Maintained consistent favourite artists and music languages across refreshes and restarts.',
  ],
};

function statusStyle(status: 'Released' | 'In Development' | 'Planned'): string {
  switch (status) {
    case 'Released':
      return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    case 'In Development':
      return 'bg-orange-100 text-[#D62828] border-orange-200';
    case 'Planned':
      return 'bg-zinc-100 text-zinc-700 border-zinc-200';
  }
}

export function WhatsNewRoadmap() {
  return (
    <section id="updates" className="px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-12">
        <GlassCard className="p-6 sm:p-8 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#E52325]">
              <Sparkles className="h-4 w-4" />
              What&apos;s New in v{WHATS_NEW.version}
            </span>
            <span className="text-xs font-semibold text-zinc-500">{WHATS_NEW.date}</span>
          </div>

          <h2 className="mt-3 font-display text-2xl font-extrabold text-zinc-950">
            Latest Android Release Updates
          </h2>

          <div className="mt-6 space-y-5 text-sm">
            <div>
              <h3 className="font-bold text-zinc-900">New Features</h3>
              <ul className="mt-2 list-inside list-disc space-y-1.5 text-zinc-600">
                {WHATS_NEW.features.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-bold text-zinc-900">Improvements</h3>
              <ul className="mt-2 list-inside list-disc space-y-1.5 text-zinc-600">
                {WHATS_NEW.improvements.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-bold text-zinc-900">Bug Fixes</h3>
              <ul className="mt-2 list-inside list-disc space-y-1.5 text-zinc-600">
                {WHATS_NEW.fixes.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-6 sm:p-8 lg:col-span-5">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#FF6B00]">
            <Wrench className="h-4 w-4" />
            Coming Soon &amp; Roadmap
          </span>
          <h2 className="mt-3 font-display text-2xl font-extrabold text-zinc-950">
            Project Roadmap
          </h2>

          <div className="mt-6 space-y-4">
            {ROADMAP_ITEMS.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-orange-200/70 bg-white/80 p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${statusStyle(item.status)}`}
                  >
                    {item.status}
                  </span>
                  <span className="text-xs font-semibold text-zinc-500">{item.target}</span>
                </div>
                <h3 className="mt-2 font-display text-sm font-bold text-zinc-900">{item.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-zinc-600">{item.description}</p>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>
    </section>
  );
}
