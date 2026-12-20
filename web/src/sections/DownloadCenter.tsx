import { Check, Copy, Download, ExternalLink, ShieldCheck, Smartphone } from 'lucide-react';
import { useEffect, useState } from 'react';
import { GlassCard } from '@/components/GlassCard';
import { QrCodeCard } from '@/components/QrCodeCard';
import { VERIFIED_RELEASES, type ReleaseRecord } from '@/data/releasesFallback';
import { SITE_CONFIG } from '@/data/siteConfig';
import { fetchReleases, trackDownloadEvent } from '@/services/api';
import { checksumVerifyCommands, formatFileSize, formatShortDate } from '@/utils/format';
import { copyToClipboard } from '@/utils/share';

export function DownloadCenter() {
  const [releases, setReleases] = useState<ReleaseRecord[]>(VERIFIED_RELEASES);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    fetchReleases().then((res) => setReleases(res.releases));
  }, []);

  const latest = releases.find((r) => r.is_latest === 1) ?? releases[0];
  const verifyCmds = checksumVerifyCommands(latest.apk_filename);

  async function handleCopy(key: string, value: string) {
    const ok = await copyToClipboard(value);
    if (ok) {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2200);
    }
  }

  function handleDownload(release: ReleaseRecord) {
    window.open(release.apk_url, '_blank', 'noopener,noreferrer');
    void trackDownloadEvent(release.version, 'click');
  }

  return (
    <section id="download" className="px-4 py-14 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-7">
        <div className="max-w-xl space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-[#FF6B00]">
            Download
          </span>
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#1C1C1E] sm:text-4xl">
            Get CasCade for Android
          </h2>
          <p className="text-sm text-[#5E5E64] sm:text-base">
            Signed ARM64 release APK verified with SHA-256 and hosted via GitHub Releases.
          </p>
        </div>

        <GlassCard className="p-6 sm:p-9">
          <div className="grid items-start gap-8 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-8">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#FF6B00] px-3.5 py-1 text-xs font-bold text-white">
                  v{latest.version} (Build {latest.version_code})
                </span>
                <span className="rounded-full border border-black/10 bg-white/80 px-3 py-1 text-xs font-semibold text-zinc-700">
                  {latest.platform} &bull; {latest.architecture}
                </span>
                <span className="rounded-full border border-black/10 bg-white/80 px-3 py-1 text-xs font-semibold text-zinc-700">
                  {formatFileSize(latest.file_size_bytes)}
                </span>
                <span className="rounded-full border border-black/10 bg-white/80 px-3 py-1 text-xs font-semibold text-zinc-700">
                  {formatShortDate(latest.release_date)}
                </span>
              </div>

              <p className="text-sm leading-relaxed text-[#5E5E64]">{latest.release_notes}</p>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleDownload(latest)}
                  className="cascade-btn-primary inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-bold sm:text-base"
                >
                  <Download className="h-5 w-5" />
                  Download CasCade APK
                </button>

                <a
                  href={`${SITE_CONFIG.githubRepoUrl}/releases`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/85 px-5 py-3.5 text-sm font-semibold text-[#1C1C1E] transition hover:border-orange-400/50 hover:bg-white"
                >
                  GitHub Releases Mirror
                  <ExternalLink className="h-4 w-4 text-[#FF6B00]" />
                </a>
              </div>

              <div className="space-y-2 rounded-2xl border border-black/[0.08] bg-white/70 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1C1C1E]">
                    <ShieldCheck className="h-4 w-4 text-[#FF6B00]" />
                    SHA-256 Checksum ({latest.apk_filename})
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy('sha', latest.sha256_checksum)}
                    className="inline-flex items-center gap-1 rounded-lg border border-orange-500/25 bg-orange-500/10 px-2.5 py-1 text-xs font-semibold text-[#C83316] hover:bg-orange-500/20"
                  >
                    {copiedKey === 'sha' ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    {copiedKey === 'sha' ? 'Copied' : 'Copy SHA-256'}
                  </button>
                </div>
                <code className="block break-all rounded-xl bg-zinc-900 px-3 py-2 text-xs text-orange-200">
                  {latest.sha256_checksum}
                </code>
                <p className="text-xs text-[#5E5E64]">
                  Verify: <code className="text-zinc-800">{verifyCmds.unix}</code>
                </p>
              </div>
            </div>

            <div className="flex flex-col items-center gap-5 rounded-2xl border border-black/[0.08] bg-white/70 p-5 lg:col-span-4">
              <QrCodeCard url={latest.apk_url} label={`Scan to download v${latest.version}`} />

              <div className="w-full space-y-2 border-t border-black/[0.08] pt-4 text-xs text-[#5E5E64]">
                <div className="flex items-center gap-2 font-bold text-[#1C1C1E]">
                  <Smartphone className="h-4 w-4 text-[#FF6B00]" />
                  Install Steps
                </div>
                <ol className="list-inside list-decimal space-y-1.5 leading-relaxed">
                  <li>Tap Download CasCade APK above.</li>
                  <li>Open <code className="text-zinc-800">{latest.apk_filename}</code> on Android.</li>
                  <li>Allow &ldquo;Install unknown apps&rdquo; if prompted.</li>
                  <li>Tap Install and launch CasCade.</li>
                </ol>
              </div>
            </div>
          </div>
        </GlassCard>
      </div>
    </section>
  );
}
