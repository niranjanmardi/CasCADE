import { CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { GlassCard } from '@/components/GlassCard';
import { FEATURE_SHOWCASE } from '@/data/features';

export function FeaturesShowcase() {
  const [activeId, setActiveId] = useState(FEATURE_SHOWCASE[0].id);
  const current = FEATURE_SHOWCASE.find((item) => item.id === activeId) ?? FEATURE_SHOWCASE[0];

  return (
    <section id="features" className="px-4 py-14 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-7">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-xl space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-[#FF6B00]">
              Features
            </span>
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#1C1C1E] sm:text-4xl">
              Designed around listening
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
                      : 'border border-black/10 bg-white/75 text-zinc-700 hover:border-orange-400/50 hover:text-[#1C1C1E]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <GlassCard className="p-6 sm:p-9">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <span className="inline-block rounded-full border border-orange-500/25 bg-orange-500/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#C83316]">
                {current.label}
              </span>
              <h3 className="font-display text-2xl font-extrabold text-[#1C1C1E] sm:text-3xl">
                {current.headline}
              </h3>
              <p className="text-base leading-relaxed text-[#5E5E64]">{current.summary}</p>
              <ul className="space-y-2 pt-1">
                {current.highlights.map((bullet) => (
                  <li key={bullet} className="flex items-start gap-2.5 text-sm font-medium text-zinc-800">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6B00]" />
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
                        ? 'border-[#FF6B00]/50 bg-orange-500/10'
                        : 'border-black/[0.07] bg-white/60 hover:border-orange-400/40 hover:bg-white'
                    }`}
                  >
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#FF6B00]">
                      {card.label}
                    </div>
                    <div className="mt-1 font-display text-sm font-bold text-[#1C1C1E]">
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
