import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { APP_SCREENSHOTS, type ScreenshotSpec } from '@/data/screenshots';

export function ScreenshotGallery() {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const current: ScreenshotSpec = APP_SCREENSHOTS[selectedIndex];
  const total = APP_SCREENSHOTS.length;

  useEffect(() => {
    if (!lightboxOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setLightboxOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen]);

  function step(delta: number) {
    setSelectedIndex((prev) => (prev + delta + total) % total);
  }

  function handleTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  }

  function handleTouchEnd(e: React.TouchEvent) {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const diff = endX - touchStartX.current;
    if (Math.abs(diff) > 40) {
      step(diff < 0 ? 1 : -1);
    }
    touchStartX.current = null;
  }

  return (
    <section id="screenshots" className="px-4 py-14 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-7">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-xl space-y-2">
            <span className="liquid-glass-inset inline-block rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#FF6B00]">
              Screenshots
            </span>
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#1C1C1E] sm:text-4xl">
              Inside CasCade on Android
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="liquid-glass-inset rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#4A4A52]">
              0{selectedIndex + 1} / 0{total}
            </span>
            <button
              type="button"
              onClick={() => step(-1)}
              className="liquid-glass-pill inline-flex h-10 w-10 items-center justify-center rounded-full text-[#1C1C1E]"
              aria-label="Previous screenshot"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              className="liquid-glass-pill inline-flex h-10 w-10 items-center justify-center rounded-full text-[#1C1C1E]"
              aria-label="Next screenshot"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div
            className="flex flex-col items-center gap-4 lg:col-span-5"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <div className="liquid-device-bezel liquid-sheen relative w-full max-w-[294px] rounded-[46px] p-2.5 transition-transform duration-500 hover:scale-[1.015]">
              <div className="relative overflow-hidden rounded-[36px] border border-white/50 bg-[#FFF7F2]">
                <img
                  key={current.id}
                  src={current.src}
                  alt={`CasCade ${current.title}`}
                  loading="lazy"
                  className="animate-panel-reveal h-auto w-full cursor-pointer object-cover"
                  onClick={() => setLightboxOpen(true)}
                />
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="liquid-glass-strong absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#1C1C1E] transition hover:scale-105 active:scale-95"
                >
                  <Maximize2 className="h-3.5 w-3.5 text-[#FF6B00]" />
                  Zoom
                </button>
              </div>
            </div>

            <div
              className="liquid-glass-inset flex items-center gap-1.5 rounded-full px-3 py-2"
              aria-label="Gallery indicators"
            >
              {APP_SCREENSHOTS.map((shot, idx) => (
                <button
                  key={shot.id}
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  aria-label={`View ${shot.title}`}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    idx === selectedIndex
                      ? 'w-6 bg-gradient-to-r from-[#FF6B00] to-[#FF3B30]'
                      : 'w-1.5 bg-zinc-400/50 hover:bg-zinc-600/70'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
            {APP_SCREENSHOTS.map((shot, index) => {
              const active = index === selectedIndex;
              return (
                <button
                  key={shot.id}
                  type="button"
                  onClick={() => setSelectedIndex(index)}
                  className={`rounded-[22px] p-4 text-left transition-all duration-300 active:scale-[0.98] ${
                    active
                      ? 'liquid-glass-strong liquid-sheen ring-2 ring-[#FF6B00]/50'
                      : 'surface-card hover:-translate-y-1 hover:border-white/90'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#FF6B00]">
                      {shot.category}
                    </span>
                    <span className="text-xs font-semibold text-zinc-500">0{index + 1}</span>
                  </div>
                  <div className="mt-1 font-display text-sm font-bold text-[#1C1C1E]">
                    {shot.title}
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-[#4A4A52]">{shot.description}</p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {lightboxOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1C1E]/40 p-4 backdrop-blur-2xl"
          role="dialog"
          aria-modal="true"
          aria-label={`${current.title} preview`}
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="liquid-device-bezel animate-glass-enter relative max-h-[90vh] max-w-md overflow-hidden rounded-[40px] p-2.5"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="liquid-glass-strong absolute right-5 top-5 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full text-[#1C1C1E] transition hover:scale-105 active:scale-95"
              aria-label="Close preview"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={current.src}
              alt={current.title}
              className="max-h-[84vh] w-auto rounded-[32px] object-contain"
            />
          </div>
        </div>
      ) : null}
    </section>
  );
}
