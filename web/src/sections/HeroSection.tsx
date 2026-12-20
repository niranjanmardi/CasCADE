import { ArrowRight, Download } from 'lucide-react';
import { Link } from 'react-router';
import { WaveformBars } from '@/components/WaveformBars';
import { SITE_CONFIG } from '@/data/siteConfig';

export function HeroSection() {
  return (
    <section
      id="home"
      className="relative overflow-hidden px-4 pb-16 pt-10 sm:px-6 sm:pt-14 lg:px-8 lg:pb-20 lg:pt-16"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="inline-flex items-center gap-3 rounded-full border border-orange-500/20 bg-white/75 px-4 py-1.5 shadow-sm backdrop-blur-md">
            <WaveformBars compact />
            <span className="text-xs font-bold tracking-wider text-[#C83316]">
              CASCADE v1.5.0 &bull; ANDROID
            </span>
          </div>

          <div className="space-y-4">
            <h1 className="font-display text-4xl font-extrabold tracking-tight text-[#1C1C1E] sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]">
              <span className="cascade-gradient-text">{SITE_CONFIG.tagline}</span>
            </h1>
            <p className="text-lg font-semibold text-[#C83316] sm:text-xl">
              {SITE_CONFIG.secondaryTagline}
            </p>
            <p className="max-w-xl text-base leading-relaxed text-[#5E5E64] sm:text-lg">
              A personalized Android music experience built around your artists, your languages,
              dedicated music videos, local storage, and Signature Liquid Glass design.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            <Link
              to="/#download"
              className="cascade-btn-primary inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-bold sm:text-base"
            >
              <Download className="h-5 w-5" />
              Download for Android
            </Link>
            <Link
              to="/#features"
              className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/80 px-6 py-3.5 text-sm font-semibold text-[#1C1C1E] shadow-sm backdrop-blur-md transition hover:border-orange-500/40 hover:bg-white sm:text-base"
            >
              Explore Features
              <ArrowRight className="h-4 w-4 text-[#FF6B00]" />
            </Link>
          </div>
        </div>

        <div className="flex justify-center lg:col-span-5">
          <div className="relative w-full max-w-[292px]">
            <div
              className="absolute -inset-6 -z-10 rounded-[48px] bg-gradient-to-tr from-orange-400/25 via-red-400/15 to-amber-300/25 blur-3xl"
              aria-hidden="true"
            />
            <div className="rounded-[44px] border-[6px] border-[#1C1C1E] bg-[#1C1C1E] p-2 shadow-2xl">
              <div className="relative overflow-hidden rounded-[34px] bg-[#FFF7F2]">
                <img
                  src="/screenshots/home_playing.png"
                  alt="CasCade Android Home Feed and Mini-Player"
                  className="h-auto w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
