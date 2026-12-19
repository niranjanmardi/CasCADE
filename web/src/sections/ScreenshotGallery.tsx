import { ChevronLeft, ChevronRight, Maximize2, Smartphone, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { APP_SCREENSHOTS, type ScreenshotSpec } from '@/data/screenshots';

export function ScreenshotGallery() {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [missingMap, setMissingMap] = useState<Record<string, boolean>>({});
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
    <section id="screenshots" className="px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl space-y-3">
            <span className="text-xs font-bold uppercase tracking-widest text-purple-400">
              Screenshots
            </span>
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Explore CasCade screen by screen
            </h2>
            <p className="text-sm text-zinc-400 sm:text-base">
              Real Android screenshots placed in <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-zinc-200">public/screenshots/</code> load lazily below. Only authentic app captures are displayed here.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-zinc-400">
              0{selectedIndex + 1} / 0{total}
            </span>
            <button
              type="button"
              onClick={() => step(-1)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-zinc-900 text-zinc-200 hover:border-purple-400/50 hover:text-white"
              aria-label="Previous screenshot"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-zinc-900 text-zinc-200 hover:border-purple-400/50 hover:text-white"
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
            <div className="relative w-full max-w-[295px] rounded-[42px] border-[6px] border-zinc-800 bg-[#07070A] p-2.5 shadow-2xl">
              <div className="relative overflow-hidden rounded-[32px] bg-[#12121A]">
                <div className="mx-auto mt-2.5 h-3.5 w-20 rounded-full bg-zinc-900" />
                {!missingMap[current.id] ? (
                  <img
                    src={current.src}
                    alt={`CasCade ${current.title} screenshot`}
                    loading="lazy"
                    className="mt-2 h-[480px] w-full cursor-pointer object-cover object-top"
                    onClick={() => setLightboxOpen(true)}
                    onError={() =>
                      setMissingMap((prev) => ({ ...prev, [current.id]: true }))
                    }
                  />
                ) : (
                  <div className="flex h-[480px] flex-col items-center justify-center p-6 text-center">
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-purple-500/30 bg-purple-500/15 text-purple-300">
                      <Smartphone className="h-7 w-7" />
                    </div>
                    <span className="rounded-full border border-purple-500/30 bg-purple-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-purple-200">
                      Real Capture Slot
                    </span>
                    <h3 className="mt-3 font-display text-lg font-bold text-white">
                      {current.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                      {current.description}
                    </p>
                    <p className="mt-4 rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-[11px] text-zinc-400">
                      Expected file: <code className="text-zinc-200">{current.src}</code>
                    </p>
                  </div>
                )}
                {!missingMap[current.id] ? (
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-black/80 px-3 py-1.5 text-xs font-semibold text-white hover:bg-black"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                    Expand
                  </button>
                ) : null}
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
                    idx === selectedIndex ? 'w-6 bg-purple-400' : 'w-1.5 bg-zinc-700 hover:bg-zinc-500'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3 lg:col-span-7">
            {APP_SCREENSHOTS.map((shot, index) => {
              const active = index === selectedIndex;
              return (
                <button
                  key={shot.id}
                  type="button"
                  onClick={() => setSelectedIndex(index)}
                  className={`surface-card rounded-2xl p-4 text-left transition ${
                    active
                      ? 'border-purple-500/70 bg-purple-500/15'
                      : 'hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-purple-300">
                      {shot.category}
                    </span>
                    <span className="text-xs font-semibold text-zinc-500">0{index + 1}</span>
                  </div>
                  <div className="mt-1.5 font-display text-sm font-bold text-white">
                    {shot.title}
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-zinc-400">
                    {shot.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {lightboxOpen && !missingMap[current.id] ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`${current.title} full preview`}
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative max-h-[90vh] max-w-md overflow-hidden rounded-3xl border border-white/15 bg-zinc-950 p-3"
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
              className="max-h-[82vh] w-auto rounded-2xl object-contain"
            />
          </div>
        </div>
      ) : null}
    </section>
  );
}
