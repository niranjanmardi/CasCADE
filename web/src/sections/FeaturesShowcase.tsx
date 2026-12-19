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
            <span className="text-xs font-bold uppercase tracking-widest text-[#E52325]">
              Feature Showcase
            </span>
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-zinc-950 sm:text-4xl">
              Crafted for every screen inside CasCade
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
                      : 'border border-orange-200/80 bg-white/75 text-zinc-700 hover:bg-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <GlassCard className="overflow-hidden p-6 sm:p-10">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-7">
              <span
                className={`inline-block rounded-full bg-gradient-to-r ${current.accent} px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-white`}
              >
                {current.label}
              </span>
              <h3 className="font-display text-2xl font-extrabold text-zinc-950 sm:text-3xl">
                {current.headline}
              </h3>
              <p className="text-base leading-relaxed text-zinc-600">{current.summary}</p>
              <ul className="space-y-2.5 pt-2">
                {current.highlights.map((bullet) => (
                  <li key={bullet} className="flex items-start gap-2.5 text-sm font-medium text-zinc-800">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#E52325]" />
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
                        ? 'border-[#E52325]/50 bg-gradient-to-br from-orange-50 to-red-50 shadow-sm'
                        : 'border-orange-200/50 bg-white/70 hover:bg-white'
                    }`}
                  >
                    <div className="text-xs font-bold uppercase tracking-wider text-[#FF6B00]">
                      {card.label}
                    </div>
                    <div className="mt-1 font-display text-sm font-bold text-zinc-900">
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
