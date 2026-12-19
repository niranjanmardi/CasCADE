import { ChevronDown, Code2, Cpu, Mail, Smartphone, UserCheck } from 'lucide-react';
import { useState } from 'react';
import { GlassCard } from '@/components/GlassCard';
import { FAQ_ITEMS } from '@/data/features';
import { SITE_CONFIG } from '@/data/siteConfig';

export function DeveloperFaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <>
      <section className="px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-12">
          {/* App Compatibility */}
          <GlassCard className="p-6 sm:p-8 lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#E52325]">
              <Cpu className="h-4 w-4" />
              App Compatibility
            </span>
            <h2 className="mt-3 font-display text-2xl font-extrabold text-zinc-950">
              Verified Android Build Specifications
            </h2>
            <dl className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-orange-200/70 bg-white/80 p-4">
                <dt className="text-xs font-medium text-zinc-500">Platform</dt>
                <dd className="mt-1 text-sm font-bold text-zinc-900">Android (Signed Release APK)</dd>
              </div>
              <div className="rounded-2xl border border-orange-200/70 bg-white/80 p-4">
                <dt className="text-xs font-medium text-zinc-500">Supported Architecture</dt>
                <dd className="mt-1 text-sm font-bold text-zinc-900">ARM64 (`arm64-v8a`)</dd>
              </div>
              <div className="rounded-2xl border border-orange-200/70 bg-white/80 p-4">
                <dt className="text-xs font-medium text-zinc-500">Application Package ID</dt>
                <dd className="mt-1 text-sm font-bold text-zinc-900"><code>com.isaisambavam.app</code></dd>
              </div>
              <div className="rounded-2xl border border-orange-200/70 bg-white/80 p-4">
                <dt className="text-xs font-medium text-zinc-500">Current Version</dt>
                <dd className="mt-1 text-sm font-bold text-zinc-900">v1.5.0 (Code 54)</dd>
              </div>
            </dl>
            <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-zinc-600">
              <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6B00]" />
              Install requires enabling Android&apos;s standard unknown-apps prompt for your browser or file
              manager and ~45 MB free storage for the APK.
            </p>
          </GlassCard>

          {/* Developer + Contact */}
          <GlassCard className="p-6 sm:p-8 lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#FF6B00]">
              <UserCheck className="h-4 w-4" />
              About the Developer &amp; Contact
            </span>
            <h2 className="mt-3 font-display text-2xl font-extrabold text-zinc-950">
              Built by {SITE_CONFIG.developerName}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-600">
              CasCade is developed and customized by {SITE_CONFIG.developerName} to bring an expressive Bento UI,
              regional language discovery, artist personalization, music videos, and local Wrapped insights to Android
              listeners without forced accounts.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={`mailto:${SITE_CONFIG.contactEmail}`}
                className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white px-5 py-2.5 text-sm font-semibold text-zinc-800 hover:bg-orange-50"
              >
                <Mail className="h-4 w-4 text-[#E52325]" />
                {SITE_CONFIG.contactEmail}
              </a>
              <a
                href={SITE_CONFIG.githubRepoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white px-5 py-2.5 text-sm font-semibold text-zinc-800 hover:bg-orange-50"
              >
                <Code2 className="h-4 w-4 text-zinc-900" />
                github.com/{SITE_CONFIG.githubUsername}
              </a>
            </div>
          </GlassCard>
        </div>
      </section>

      <section id="faq" className="px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl space-y-6">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-[#E52325]">FAQ</span>
            <h2 className="font-display text-3xl font-extrabold text-zinc-950 sm:text-4xl">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <GlassCard key={item.question} className="overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left"
                    aria-expanded={isOpen}
                  >
                    <span className="font-display text-sm font-bold text-zinc-900 sm:text-base">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-[#E52325] transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen ? (
                    <div className="border-t border-orange-100 px-6 pb-5 pt-3 text-sm leading-relaxed text-zinc-600">
                      {item.answer}
                    </div>
                  ) : null}
                </GlassCard>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
