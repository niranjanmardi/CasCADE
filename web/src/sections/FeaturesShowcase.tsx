import { CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { GlassCard } from '@/components/GlassCard';
import { FEATURE_SHOWCASE } from '@/data/features';

export function FeaturesShowcase() {
  const [activeId, setActiveId] = useState(FEATURE_SHOWCASE[0].id);
  const current = FEATURE_SHOWCASE.find((item) => item.id === activeId) ?? FEATURE_SHOWCASE[0];

  return (
    <section id="features" className="px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl space-y-3">
            <span className="text-xs font-bold uppercase tracking-widest text-purple-400">
              Implemented Features
            </span>
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Built for listeners, not clutter
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {FEATURE_SHOWCASE.map((item) => {
              const active = item.id === activeId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveId(item.id)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                    active
                      ? 'cascade-btn-primary'
                      : 'border border-white/10 bg-white/5 text-zinc-300 hover:border-purple-400/40 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <GlassCard className="p-6 sm:p-10">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-7">
              <span className="inline-block rounded-full border border-purple-500/30 bg-purple-500/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-purple-200">
                {current.label}
              </span>
              <h3 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
                {current.headline}
              </h3>
              <p className="text-base leading-relaxed text-zinc-400">{current.summary}</p>
              <ul className="space-y-2.5 pt-2">
                {current.highlights.map((bullet) => (
                  <li key={bullet} className="flex items-start gap-2.5 text-sm font-medium text-zinc-200">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-purple-400" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-5">
              {FEATURE_SHOWCASE.map((card) => {
                const selected = card.id === current.id;
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => setActiveId(card.id)}
                    className={`rounded-2xl border p-4 text-left transition ${
                      selected
                        ? 'border-purple-500/60 bg-purple-500/15'
                        : 'border-white/10 bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.06]'
                    }`}
                  >
                    <div className="text-xs font-bold uppercase tracking-wider text-purple-300">
                      {card.label}
                    </div>
                    <div className="mt-1 font-display text-sm font-bold text-white">
                      {card.headline}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </GlassCard>
      </div>
    </section>
  );
}
