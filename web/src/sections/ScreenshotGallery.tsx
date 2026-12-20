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
            <span className="text-xs font-bold uppercase tracking-widest text-[#FF6B00]">
              Screenshots
            </span>
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#1C1C1E] sm:text-4xl">
              Inside CasCade on Android
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-[#5E5E64]">
              0{selectedIndex + 1} / 0{total}
            </span>
            <button
              type="button"
              onClick={() => step(-1)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-black/10 bg-white/80 text-[#1C1C1E] shadow-sm transition hover:border-orange-500/50"
              aria-label="Previous screenshot"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-black/10 bg-white/80 text-[#1C1C1E] shadow-sm transition hover:border-orange-500/50"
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
            <div className="relative w-full max-w-[285px] rounded-[42px] border-[6px] border-[#1C1C1E] bg-[#1C1C1E] p-2 shadow-2xl">
              <div className="relative overflow-hidden rounded-[32px] bg-[#FFF7F2]">
                <img
                  src={current.src}
                  alt={`CasCade ${current.title}`}
                  loading="lazy"
                  className="h-auto w-full cursor-pointer object-cover"
                  onClick={() => setLightboxOpen(true)}
                />
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-black/75 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm hover:bg-black"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  Zoom
                </button>
              </div>
            </div>

            <div className="flex items-center gap-1.5" aria-label="Gallery indicators">
              {APP_SCREENSHOTS.map((shot, idx) => (
                <button
                  key={shot.id}
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  aria-label={`View ${shot.title}`}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === selectedIndex ? 'w-6 bg-[#FF6B00]' : 'w-1.5 bg-zinc-300 hover:bg-zinc-400'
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
                  className={`surface-card rounded-2xl p-4 text-left transition ${
                    active ? 'border-[#FF6B00]/60 bg-white' : 'hover:border-orange-400/40'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#FF6B00]">
                      {shot.category}
                    </span>
                    <span className="text-xs font-semibold text-zinc-400">0{index + 1}</span>
                  </div>
                  <div className="mt-1 font-display text-sm font-bold text-[#1C1C1E]">
                    {shot.title}
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-[#5E5E64]">{shot.description}</p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {lightboxOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`${current.title} preview`}
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative max-h-[90vh] max-w-md overflow-hidden rounded-3xl border border-white/20 bg-[#1C1C1E] p-2.5"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="absolute right-4 top-4 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/75 text-white hover:bg-black"
              aria-label="Close preview"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={current.src}
              alt={current.title}
              className="max-h-[84vh] w-auto rounded-2xl object-contain"
            />
          </div>
        </div>
      ) : null}
    </section>
  );
}
