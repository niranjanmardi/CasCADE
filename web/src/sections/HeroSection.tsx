import { ArrowRight, Download, Play, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { WaveformBars } from '@/components/WaveformBars';
import { SITE_CONFIG } from '@/data/siteConfig';

export function HeroSection() {
  const [heroScreenshotOk, setHeroScreenshotOk] = useState(true);

  return (
    <section
      id="home"
      className="relative overflow-hidden px-4 pb-16 pt-12 sm:px-6 sm:pt-16 lg:px-8 lg:pb-24 lg:pt-20"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-12">
        <div className="space-y-7 lg:col-span-7">
          <div className="inline-flex items-center gap-3 rounded-full border border-orange-300/70 bg-white/80 px-4 py-1.5 shadow-sm backdrop-blur-md">
            <WaveformBars compact />
            <span className="text-xs font-semibold tracking-wide text-[#D62828]">
              CASCADE v1.5.0 FOR ANDROID
            </span>
          </div>

          <div className="space-y-4">
            <h1 className="font-display text-4xl font-extrabold tracking-tight text-zinc-950 sm:text-5xl lg:text-6xl">
              <span className="cascade-gradient-text">{SITE_CONFIG.tagline}</span>
            </h1>
            <p className="text-lg font-semibold text-zinc-800 sm:text-xl">
              {SITE_CONFIG.secondaryTagline}
            </p>
            <p className="max-w-2xl text-base leading-relaxed text-zinc-600 sm:text-lg">
              Discover music that matches your mood. Explore artists, enjoy music videos, discover new sounds
              and experience your music in a completely different way.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <a
              href="#download"
              className="cascade-btn-primary inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-bold sm:text-base"
            >
              <Download className="h-5 w-5" />
              Download Android APK
            </a>
            <a
              href="#features"
              className="inline-flex items-center gap-2 rounded-full border border-orange-300/80 bg-white/85 px-6 py-3.5 text-sm font-semibold text-zinc-900 shadow-sm transition hover:bg-white sm:text-base"
            >
              Explore Features
              <ArrowRight className="h-4 w-4 text-[#E52325]" />
            </a>
          </div>

          <div className="grid max-w-xl grid-cols-3 gap-4 pt-2">
            <div className="glass-panel rounded-2xl p-3.5">
              <div className="text-xs font-medium text-zinc-500">Latest Release</div>
              <div className="mt-1 font-display text-lg font-extrabold text-zinc-900">v1.5.0</div>
            </div>
            <div className="glass-panel rounded-2xl p-3.5">
              <div className="text-xs font-medium text-zinc-500">Architecture</div>
              <div className="mt-1 font-display text-lg font-extrabold text-zinc-900">ARM64</div>
            </div>
            <div className="glass-panel rounded-2xl p-3.5">
              <div className="text-xs font-medium text-zinc-500">APK Size</div>
              <div className="mt-1 font-display text-lg font-extrabold text-zinc-900">43.8 MiB</div>
            </div>
          </div>
        </div>

        <div className="flex justify-center lg:col-span-5">
          <div className="relative w-full max-w-[310px]">
            <div
              className="absolute -inset-6 -z-10 rounded-[48px] bg-gradient-to-br from-[#FF8A00]/30 via-[#FF3B30]/20 to-transparent blur-2xl"
              aria-hidden="true"
            />
            <div className="rounded-[44px] border-[7px] border-zinc-900 bg-zinc-950 p-2.5 shadow-2xl">
              <div className="relative overflow-hidden rounded-[34px] bg-gradient-to-b from-[#FFF8F3] via-[#FFF1E6] to-[#FFE2D6]">
                <div className="mx-auto mt-2.5 h-4 w-24 rounded-full bg-zinc-900/90" />

                {heroScreenshotOk ? (
                  <img
                    src="/screenshots/home.png"
                    alt="CasCade Android Home Feed Screenshot"
                    className="mt-2 h-[510px] w-full object-cover object-top"
                    onError={() => setHeroScreenshotOk(false)}
                  />
                ) : (
                  <div className="flex h-[510px] flex-col justify-between p-5 text-center">
                    <div className="space-y-3 pt-6">
                      <img
                        src="/images/cascade-logo.png"
                        alt="CasCade Official Logo"
                        className="mx-auto h-16 w-auto object-contain"
                      />
                      <div className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold text-[#E52325] shadow-sm">
                        <Sparkles className="h-3.5 w-3.5" />
                        Personalized Bento Feed
                      </div>
                    </div>

                    <div className="space-y-3">
                      <WaveformBars className="justify-center" />
                      <div className="rounded-2xl border border-orange-200/80 bg-white/90 p-4 text-left shadow-sm">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-[#FF6B00]">
                            CasCade v1.5.0
                          </span>
                          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#FF8A00] to-[#E52325] text-white">
                            <Play className="h-3.5 w-3.5 fill-current" />
                          </span>
                        </div>
                        <p className="mt-2 text-sm font-bold text-zinc-900">
                          Home &bull; Explore &bull; Artists &bull; Videos &bull; Library
                        </p>
                        <p className="mt-1 text-xs text-zinc-600">
                          Real device screenshot slot (<code className="text-[10px]">public/screenshots/home.png</code>).
                        </p>
                      </div>
                    </div>

                    <div className="rounded-2xl bg-white/80 px-3 py-2 text-[11px] font-medium text-zinc-600">
                      by {SITE_CONFIG.developerName}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
