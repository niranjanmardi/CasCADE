import {
  Check,
  Copy,
  Download,
  History,
  Share2,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { GlassCard } from '@/components/GlassCard';
import { QrCodeCard } from '@/components/QrCodeCard';
import { VERIFIED_RELEASES, type ReleaseRecord } from '@/data/releasesFallback';
import { SITE_CONFIG } from '@/data/siteConfig';
import {
  fetchDownloadStats,
  fetchReleases,
  trackDownloadEvent,
  type DownloadStats,
} from '@/services/api';
import { checksumVerifyCommands, formatFileSize, formatShortDate } from '@/utils/format';
import {
  copyToClipboard,
  getTelegramShareUrl,
  getWhatsAppShareUrl,
  shareNative,
} from '@/utils/share';

export function DownloadCenter() {
  const [releases, setReleases] = useState<ReleaseRecord[]>(VERIFIED_RELEASES);
  const [stats, setStats] = useState<DownloadStats>({
    totalClicks: 0,
    totalDownloads: 0,
    byVersion: [],
    liveFromApi: false,
  });
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [shareNote, setShareNote] = useState<string | null>(null);

  useEffect(() => {
    fetchReleases().then((res) => setReleases(res.releases));
    fetchDownloadStats().then(setStats);
  }, []);

  const latest = releases.find((r) => r.is_latest === 1) ?? releases[0];
  const previous = releases.filter((r) => latest && r.version !== latest.version);

  async function handleCopy(key: string, value: string) {
    const ok = await copyToClipboard(value);
    if (ok) {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2200);
    }
  }

  function handleDownload(release: ReleaseRecord) {
    // Open synchronously inside the user gesture so browser pop-up blockers do not block downloads.
    window.open(release.apk_url, '_blank', 'noopener,noreferrer');
    void trackDownloadEvent(release.version, 'click').then((tracked) => {
      if (tracked && typeof tracked.totalClicks === 'number') {
        setStats((prev) => ({
          ...prev,
          totalClicks: tracked.totalClicks ?? prev.totalClicks + 1,
          totalDownloads: tracked.totalDownloads ?? prev.totalDownloads,
          liveFromApi: true,
        }));
      }
    });
  }

  async function handleNativeShare() {
    const outcome = await shareNative(SITE_CONFIG.siteUrl);
    if (outcome === 'copied') {
      setShareNote('Website link copied to clipboard.');
    } else if (outcome === 'shared') {
      setShareNote('Shared via your device.');
    }
    setTimeout(() => setShareNote(null), 2400);
  }

  const verifyCmds = checksumVerifyCommands(latest.apk_filename);

  return (
    <section id="download" className="px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="max-w-2xl space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-purple-400">
            Official APK Download
          </span>
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Download CasCade for Android
          </h2>
          <p className="text-sm text-zinc-400 sm:text-base">
            Signed ARM64 release APK hosted cleanly via GitHub Releases with verifiable SHA-256 checksums.
          </p>
        </div>

        <GlassCard className="p-6 sm:p-10">
          <div className="grid items-start gap-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-8">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded-full bg-purple-600 px-3.5 py-1 text-xs font-bold text-white">
                  Latest v{latest.version} (Code {latest.version_code})
                </span>
                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-zinc-300">
                  {latest.platform} &bull; {latest.architecture}
                </span>
                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-zinc-300">
                  <code>{latest.package_name}</code>
                </span>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                  <div className="text-xs font-medium text-zinc-400">APK File Size</div>
                  <div className="mt-1 text-sm font-bold text-white">
                    {formatFileSize(latest.file_size_bytes)}
                  </div>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                  <div className="text-xs font-medium text-zinc-400">Release Date</div>
                  <div className="mt-1 text-sm font-bold text-white">
                    {formatShortDate(latest.release_date)}
                  </div>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                  <div className="text-xs font-medium text-zinc-400">Download Events</div>
                  <div className="mt-1 text-sm font-bold text-white">
                    {stats.liveFromApi
                      ? `${stats.totalClicks.toLocaleString()} recorded`
                      : 'Live once API connected'}
                  </div>
                </div>
              </div>

              <div className="space-y-2 rounded-2xl border border-white/10 bg-black/35 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-200">
                    <ShieldCheck className="h-4 w-4 text-purple-400" />
                    SHA-256 Checksum ({latest.apk_filename})
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy('sha', latest.sha256_checksum)}
                    className="inline-flex items-center gap-1 rounded-lg border border-purple-500/30 bg-purple-500/15 px-2.5 py-1 text-xs font-semibold text-purple-200 hover:bg-purple-500/25"
                  >
                    {copiedKey === 'sha' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedKey === 'sha' ? 'Copied' : 'Copy SHA-256'}
                  </button>
                </div>
                <code className="block break-all rounded-xl bg-black/70 px-3 py-2 text-xs text-purple-200">
                  {latest.sha256_checksum}
                </code>
                <p className="text-xs text-zinc-400">
                  Verify: <code className="text-zinc-300">{verifyCmds.powershell}</code> or{' '}
                  <code className="text-zinc-300">{verifyCmds.unix}</code>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleDownload(latest)}
                  className="cascade-btn-primary inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-bold sm:text-base"
                >
                  <Download className="h-5 w-5" />
                  Download CasCade v{latest.version} APK
                </button>

                <button
                  type="button"
                  onClick={() => handleCopy('apkUrl', latest.apk_url)}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-zinc-200 hover:bg-white/10"
                >
                  {copiedKey === 'apkUrl' ? (
                    <Check className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                  {copiedKey === 'apkUrl' ? 'Link Copied' : 'Copy APK Link'}
                </button>

                <button
                  type="button"
                  onClick={handleNativeShare}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-3 text-sm font-semibold text-zinc-200 hover:bg-white/10"
                >
                  <Share2 className="h-4 w-4" />
                  Share
                </button>

                <a
                  href={getWhatsAppShareUrl(SITE_CONFIG.siteUrl)}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-full border border-white/10 bg-white/5 px-4 py-3 text-xs font-semibold text-zinc-300 hover:border-purple-400/40 hover:text-white"
                >
                  WhatsApp
                </a>
                <a
                  href={getTelegramShareUrl(SITE_CONFIG.siteUrl)}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-full border border-white/10 bg-white/5 px-4 py-3 text-xs font-semibold text-zinc-300 hover:border-purple-400/40 hover:text-white"
                >
                  Telegram
                </a>
              </div>

              {shareNote ? <p className="text-xs font-semibold text-emerald-400">{shareNote}</p> : null}
            </div>

            <div className="flex flex-col items-center gap-5 rounded-2xl border border-white/10 bg-black/30 p-6 lg:col-span-4">
              <QrCodeCard url={latest.apk_url} label={`Scan to download v${latest.version}`} />

              <div className="w-full space-y-2 border-t border-white/10 pt-4 text-xs text-zinc-400">
                <div className="flex items-center gap-2 font-bold text-white">
                  <Smartphone className="h-4 w-4 text-purple-400" />
                  Install Steps
                </div>
                <ol className="list-inside list-decimal space-y-1.5 leading-relaxed">
                  <li>Download <code className="text-zinc-200">{latest.apk_filename}</code> on Android.</li>
                  <li>Open the APK from Notifications or Files.</li>
                  <li>Allow &ldquo;Install unknown apps&rdquo; if prompted.</li>
                  <li>Tap Install and finish onboarding.</li>
                </ol>
              </div>
            </div>
          </div>
        </GlassCard>

        {previous.length > 0 ? (
          <GlassCard className="p-6">
            <div className="mb-4 flex items-center gap-2">
              <History className="h-5 w-5 text-purple-400" />
              <h3 className="font-display text-lg font-bold text-white">Previous Releases</h3>
            </div>
            <div className="divide-y divide-white/10">
              {previous.map((rel) => (
                <div
                  key={rel.version}
                  className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-display text-sm font-bold text-white">
                        CasCade v{rel.version}
                      </span>
                      <span className="text-xs text-zinc-400">
                        Code {rel.version_code} &bull; {formatShortDate(rel.release_date)} &bull;{' '}
                        {formatFileSize(rel.file_size_bytes)}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400">{rel.release_notes}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDownload(rel)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-zinc-200 hover:border-purple-400/50 hover:text-white"
                  >
                    <Download className="h-3.5 w-3.5 text-purple-400" />
                    APK
                  </button>
                </div>
              ))}
            </div>
          </GlassCard>
        ) : null}
      </div>
    </section>
  );
}
