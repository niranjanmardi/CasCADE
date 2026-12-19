import { ChevronLeft, ChevronRight, Maximize2, Smartphone, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { APP_SCREENSHOTS, type ScreenshotSpec } from '@/data/screenshots';

export function ScreenshotGallery() {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [missingMap, setMissingMap] = useState<Record<string, boolean>>({});
  const touchStartX = useRef<number | null>(null);

  const current: ScreenshotSpec = APP_SCREENSHOTS[selectedIndex];
  const total = APP_SCREENSHOTS.length;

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
            <span className="text-xs font-bold uppercase tracking-widest text-[#E52325]">
              Screenshot Gallery
            </span>
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-zinc-950 sm:text-4xl">
              Explore CasCade screen by screen
            </h2>
            <p className="text-sm text-zinc-600 sm:text-base">
              Swipe across phone mockups or tap any screen below to inspect an enlarged preview. Authentic device
              captures load directly from <code className="rounded bg-white/80 px-1.5 py-0.5 text-xs">public/screenshots/</code>.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => step(-1)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-orange-200 bg-white/85 text-zinc-800 shadow-sm hover:bg-white"
              aria-label="Previous screenshot"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-orange-200 bg-white/85 text-zinc-800 shadow-sm hover:bg-white"
              aria-label="Next screenshot"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="grid items-center gap-8 lg:grid-cols-12">
          {/* Active smartphone frame */}
          <div
            className="flex justify-center lg:col-span-5"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <div className="relative w-full max-w-[295px] rounded-[42px] border-[7px] border-zinc-900 bg-zinc-950 p-2.5 shadow-2xl">
              <div className="relative overflow-hidden rounded-[32px] bg-[#FFF8F3]">
                <div className="mx-auto mt-2.5 h-3.5 w-20 rounded-full bg-zinc-900/90" />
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
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FF8A00]/20 to-[#E52325]/20 text-[#E52325]">
                      <Smartphone className="h-7 w-7" />
                    </div>
                    <span className="rounded-full bg-orange-100 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#D62828]">
                      Real Capture Slot
                    </span>
                    <h3 className="mt-3 font-display text-lg font-bold text-zinc-900">
                      {current.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-zinc-600">
                      {current.description}
                    </p>
                    <p className="mt-4 rounded-xl border border-orange-200 bg-white px-3 py-2 text-[11px] text-zinc-500">
                      Drop your Android device capture at <code>{current.src}</code>
                    </p>
                  </div>
                )}
                {!missingMap[current.id] ? (
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-zinc-950/75 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md hover:bg-zinc-950"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                    Expand
                  </button>
                ) : null}
              </div>
            </div>
          </div>

          {/* Interactive selector grid */}
          <div className="grid gap-3 sm:grid-cols-3 lg:col-span-7">
            {APP_SCREENSHOTS.map((shot, index) => {
              const active = index === selectedIndex;
              return (
                <button
                  key={shot.id}
                  type="button"
                  onClick={() => setSelectedIndex(index)}
                  className={`glass-panel rounded-2xl p-4 text-left transition ${
                    active
                      ? 'ring-2 ring-[#E52325] bg-white/95'
                      : 'hover:bg-white/90'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#FF6B00]">
                      {shot.category}
                    </span>
                    <span className="text-xs font-semibold text-zinc-400">
                      0{index + 1}
                    </span>
                  </div>
                  <div className="mt-1.5 font-display text-sm font-bold text-zinc-900">
                    {shot.title}
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-zinc-600">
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`${current.title} full preview`}
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative max-h-[90vh] max-w-md overflow-hidden rounded-3xl bg-zinc-950 p-3"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="absolute right-4 top-4 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/70 text-white hover:bg-black"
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
