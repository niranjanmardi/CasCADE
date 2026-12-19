import { ArrowRight, Download, Disc3 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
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
          <div className="inline-flex items-center gap-3 rounded-full border border-purple-500/30 bg-purple-500/10 px-4 py-1.5">
            <WaveformBars compact />
            <span className="text-xs font-semibold tracking-wider text-purple-200">
              CASCADE v1.5.0 &bull; ANDROID
            </span>
          </div>

          <div className="space-y-4">
            <h1 className="font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              <span className="cascade-gradient-text">{SITE_CONFIG.tagline}</span>
            </h1>
            <p className="text-lg font-medium text-purple-200/90 sm:text-xl">
              {SITE_CONFIG.secondaryTagline}
            </p>
            <p className="max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">
              A focused Android music discovery experience built around your artists, your languages,
              dedicated music videos, local offline storage, and personal CasCade Wrapped insights.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Link
              to="/#download"
              className="cascade-btn-primary inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-bold sm:text-base"
            >
              <Download className="h-5 w-5" />
              Download Android APK
            </Link>
            <Link
              to="/#features"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-6 py-3.5 text-sm font-semibold text-zinc-100 transition hover:border-purple-400/50 hover:bg-white/10 sm:text-base"
            >
              Explore Features
              <ArrowRight className="h-4 w-4 text-purple-300" />
            </Link>
          </div>

          <div className="grid max-w-xl grid-cols-3 gap-3 sm:gap-4 pt-2">
            <div className="surface-card rounded-2xl p-4">
              <div className="text-xs font-medium text-zinc-400">Latest Build</div>
              <div className="mt-1 font-display text-lg font-extrabold text-white">v1.5.0</div>
            </div>
            <div className="surface-card rounded-2xl p-4">
              <div className="text-xs font-medium text-zinc-400">Architecture</div>
              <div className="mt-1 font-display text-lg font-extrabold text-white">ARM64</div>
            </div>
            <div className="surface-card rounded-2xl p-4">
              <div className="text-xs font-medium text-zinc-400">Package Size</div>
              <div className="mt-1 font-display text-lg font-extrabold text-white">43.8 MiB</div>
            </div>
          </div>
        </div>

        <div className="flex justify-center lg:col-span-5">
          <div className="relative w-full max-w-[308px]">
            <div
              className="absolute -inset-6 -z-10 rounded-[48px] bg-purple-600/20 blur-3xl"
              aria-hidden="true"
            />
            <div className="rounded-[44px] border-[6px] border-zinc-800 bg-[#07070A] p-2.5 shadow-2xl">
              <div className="relative overflow-hidden rounded-[34px] bg-gradient-to-b from-[#171722] via-[#111118] to-[#0B0B10]">
                <div className="mx-auto mt-2.5 h-3.5 w-20 rounded-full bg-zinc-900" />

                {heroScreenshotOk ? (
                  <img
                    src="/screenshots/home.png"
                    alt="CasCade Android Home Feed Screenshot"
                    className="mt-2 h-[500px] w-full object-cover object-top"
                    onError={() => setHeroScreenshotOk(false)}
                  />
                ) : (
                  <div className="flex h-[500px] flex-col justify-between p-6 text-center">
                    <div className="space-y-4 pt-4">
                      <img
                        src="/icons/cascade-app-icon.png"
                        alt="CasCade App Icon"
                        className="mx-auto h-20 w-20 rounded-2xl border border-white/10 object-cover shadow-lg"
                      />
                      <span className="inline-flex items-center rounded-full bg-white/95 px-3 py-1">
                        <img
                          src="/images/cascade-logo.png"
                          alt="CasCade Logo"
                          className="h-5 w-auto object-contain"
                        />
                      </span>
                    </div>

                    <div className="space-y-4">
                      <WaveformBars className="justify-center" />
                      <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-left">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-purple-300">
                            Dynamic Bento Feed
                          </span>
                          <Disc3 className="h-4 w-4 text-purple-400" />
                        </div>
                        <p className="mt-2 text-sm font-bold text-white">
                          Home &bull; Explore &bull; Artists &bull; Videos &bull; Library
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                          Awaiting verified device capture at <code className="text-zinc-300">public/screenshots/home.png</code>.
                        </p>
                      </div>
                    </div>

                    <div className="rounded-xl border border-white/5 bg-white/[0.03] px-3 py-2 text-[11px] font-medium text-zinc-400">
                      Crafted by {SITE_CONFIG.developerName}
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
