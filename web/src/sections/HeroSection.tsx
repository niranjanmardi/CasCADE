import { ArrowRight, Download, Layers, ShieldCheck, Sparkles } from 'lucide-react';
import { Link } from 'react-router';
import { WaveformBars } from '@/components/WaveformBars';
import { SITE_CONFIG } from '@/data/siteConfig';

const HERO_PILLS = ['Liquid Glass UI', 'ARM64 Signed APK', 'SHA-256 Verified'];

export function HeroSection() {
  return (
    <section
      id="home"
      className="relative overflow-hidden px-4 pb-16 pt-10 sm:px-6 sm:pt-14 lg:px-8 lg:pb-20 lg:pt-16"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="space-y-6 lg:col-span-7">
          <div
            className="liquid-glass-pill liquid-sheen animate-glass-enter inline-flex items-center gap-3 rounded-full px-4 py-1.5"
            style={{ animationDelay: '40ms' }}
          >
            <WaveformBars compact />
            <span className="text-xs font-bold tracking-wider text-[#C83316]">
              CASCADE v1.6.0 &bull; ANDROID
            </span>
          </div>

          <div className="animate-glass-enter space-y-4" style={{ animationDelay: '110ms' }}>
            <h1 className="font-display text-4xl font-extrabold tracking-tight text-[#1C1C1E] sm:text-5xl lg:text-[3.7rem] lg:leading-[1.06]">
              <span className="cascade-gradient-text">{SITE_CONFIG.tagline}</span>
            </h1>
            <p className="text-lg font-semibold text-[#C83316] sm:text-xl">
              {SITE_CONFIG.secondaryTagline}
            </p>
            <p className="max-w-xl text-base leading-relaxed text-[#4A4A52] sm:text-lg">
              A personalized Android music experience built around your artists, your languages,
              dedicated music videos, local storage, and Signature Liquid Glass design.
            </p>
          </div>

          <div
            className="animate-glass-enter flex flex-wrap gap-2"
            style={{ animationDelay: '180ms' }}
          >
            {HERO_PILLS.map((pill) => (
              <span
                key={pill}
                className="liquid-glass-inset inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-zinc-800 hover:-translate-y-0.5"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#FF6B00]" />
                {pill}
              </span>
            ))}
          </div>

          <div
            className="animate-glass-enter flex flex-wrap items-center gap-3.5 pt-1"
            style={{ animationDelay: '250ms' }}
          >
            <Link
              to="/#download"
              className="cascade-btn-primary liquid-sheen inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-bold sm:text-base"
            >
              <Download className="h-5 w-5" />
              Download for Android
            </Link>
            <Link
              to="/#features"
              className="liquid-glass-pill liquid-sheen inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold text-[#1C1C1E] sm:text-base"
            >
              Explore Features
              <ArrowRight className="h-4 w-4 text-[#FF6B00]" />
            </Link>
          </div>
        </div>

        <div
          className="animate-glass-enter flex justify-center lg:col-span-5"
          style={{ animationDelay: '200ms' }}
        >
          <div className="animate-device-levitate relative w-full max-w-[308px]">
            <div
              className="absolute -inset-8 -z-10 rounded-[56px] bg-gradient-to-tr from-[#FF9F5A]/55 via-[#FF453A]/30 to-[#FFD09B]/45 blur-3xl"
              aria-hidden="true"
            />

            <div className="liquid-device-bezel liquid-sheen rounded-[48px] p-2.5">
              <div className="relative overflow-hidden rounded-[38px] border border-white/50 bg-[#FFF7F2] shadow-inner">
                <img
                  src="/screenshots/home_playing.png"
                  alt="CasCade Android Home Feed and Mini-Player"
                  className="h-auto w-full object-cover"
                />
              </div>
            </div>

            <div className="liquid-glass-strong animate-float-chip absolute -right-5 top-10 hidden items-center gap-2 rounded-2xl px-3 py-2 sm:flex">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-white/60 text-[#FF6B00] shadow-sm">
                <Layers className="h-3.5 w-3.5" />
              </span>
              <span className="text-[11px] font-bold text-[#1C1C1E]">Pure Glass UI</span>
            </div>

            <div
              className="liquid-glass-strong animate-float-chip absolute -left-6 bottom-12 hidden items-center gap-2.5 rounded-2xl px-3.5 py-2.5 sm:flex"
              style={{ animationDelay: '-2.4s' }}
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF6B00] to-[#FF3B30] text-white shadow-sm">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <div className="leading-tight">
                <div className="text-[11px] font-bold text-[#1C1C1E]">v1.6.0 Release</div>
                <div className="text-[10px] font-medium text-[#4A4A52]">43.60 MiB &bull; ARM64</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
