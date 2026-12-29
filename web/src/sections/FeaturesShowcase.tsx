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
            <span className="liquid-glass-inset inline-block rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#FF6B00]">
              Features
            </span>
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#1C1C1E] sm:text-4xl">
              Designed around listening
            </h2>
          </div>

          <div className="liquid-glass-inset flex flex-wrap gap-1.5 rounded-[24px] p-1.5 sm:rounded-full">
            {FEATURE_SHOWCASE.map((item) => {
              const active = item.id === activeId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveId(item.id)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition-all duration-300 active:scale-95 sm:text-sm ${
                    active
                      ? 'cascade-btn-primary liquid-sheen'
                      : 'text-zinc-800 hover:bg-white/45 hover:text-[#1C1C1E]'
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
            <div key={current.id} className="animate-panel-reveal space-y-4 lg:col-span-7">
              <span className="liquid-glass-inset inline-block rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#C83316]">
                {current.label}
              </span>
              <h3 className="font-display text-2xl font-extrabold text-[#1C1C1E] sm:text-3xl">
                {current.headline}
              </h3>
              <p className="text-base leading-relaxed text-[#4A4A52]">{current.summary}</p>
              <ul className="space-y-2.5 pt-1">
                {current.highlights.map((bullet, idx) => (
                  <li
                    key={bullet}
                    className="liquid-glass-inset animate-panel-reveal flex items-start gap-2.5 rounded-2xl px-3.5 py-2.5 text-sm font-medium text-zinc-800 hover:-translate-y-0.5"
                    style={{ animationDelay: `${idx * 55}ms` }}
                  >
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
                    className={`rounded-[22px] p-4 text-left transition-all duration-300 active:scale-[0.98] ${
                      selected
                        ? 'liquid-glass-strong liquid-sheen ring-2 ring-[#FF6B00]/50'
                        : 'liquid-glass-inset hover:-translate-y-1 hover:bg-white/40'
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
