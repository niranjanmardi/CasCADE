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
import type { ReleaseRecord } from '@/data/releasesFallback';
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
  const [releases, setReleases] = useState<ReleaseRecord[]>([]);
  const [stats, setStats] = useState<DownloadStats>({
    totalClicks: 0,
    totalDownloads: 0,
    byVersion: [],
    liveFromApi: false,
  });
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [downloadingVersion, setDownloadingVersion] = useState<string | null>(null);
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

  async function handleDownload(release: ReleaseRecord) {
    setDownloadingVersion(release.version);
    await trackDownloadEvent(release.version, 'click');
    const tracked = await trackDownloadEvent(release.version, 'success');
    if (tracked && typeof tracked.totalDownloads === 'number') {
      setStats((prev) => ({
        ...prev,
        totalClicks: tracked.totalClicks ?? prev.totalClicks,
        totalDownloads: tracked.totalDownloads ?? prev.totalDownloads,
        liveFromApi: true,
      }));
    }
    setDownloadingVersion(null);
    window.open(release.apk_url, '_blank', 'noopener,noreferrer');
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

  if (!latest) return null;

  const verifyCmds = checksumVerifyCommands(latest.apk_filename);

  return (
    <section id="download" className="px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-10">
        <div className="max-w-2xl space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-[#E52325]">
            Official APK Download Center
          </span>
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-zinc-950 sm:text-4xl">
            Get the verified signed CasCade Android APK
          </h2>
          <p className="text-sm text-zinc-600 sm:text-base">
            Hosted cleanly outside source control via official Release assets with SHA-256 verification.
          </p>
        </div>

        <GlassCard className="p-6 sm:p-10">
          <div className="grid items-start gap-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-8">
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-gradient-to-r from-[#E52325] to-[#FF8A00] px-3.5 py-1 text-xs font-bold text-white">
                  Latest v{latest.version} (Code {latest.version_code})
                </span>
                <span className="rounded-full border border-orange-200 bg-white px-3 py-1 text-xs font-semibold text-zinc-700">
                  {latest.platform} &bull; {latest.architecture}
                </span>
                <span className="rounded-full border border-orange-200 bg-white px-3 py-1 text-xs font-semibold text-zinc-700">
                  Package: <code>{latest.package_name}</code>
                </span>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-orange-200/70 bg-white/85 p-4">
                  <div className="text-xs font-medium text-zinc-500">APK File Size</div>
                  <div className="mt-1 text-sm font-bold text-zinc-900">
                    {formatFileSize(latest.file_size_bytes)}
                  </div>
                </div>
                <div className="rounded-2xl border border-orange-200/70 bg-white/85 p-4">
                  <div className="text-xs font-medium text-zinc-500">Release Date</div>
                  <div className="mt-1 text-sm font-bold text-zinc-900">
                    {formatShortDate(latest.release_date)}
                  </div>
                </div>
                <div className="rounded-2xl border border-orange-200/70 bg-white/85 p-4">
                  <div className="text-xs font-medium text-zinc-500">Recorded Downloads</div>
                  <div className="mt-1 text-sm font-bold text-zinc-900">
                    {stats.liveFromApi
                      ? `${stats.totalDownloads.toLocaleString()} downloads (${stats.totalClicks.toLocaleString()} clicks)`
                      : 'Awaiting live D1 stats'}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-orange-200/80 bg-white/85 p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-800">
                    <ShieldCheck className="h-4 w-4 text-[#E52325]" />
                    SHA-256 Checksum ({latest.apk_filename})
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy('sha', latest.sha256_checksum)}
                    className="inline-flex items-center gap-1 rounded-lg bg-orange-50 px-2.5 py-1 text-xs font-semibold text-[#D62828] hover:bg-orange-100"
                  >
                    {copiedKey === 'sha' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedKey === 'sha' ? 'Copied' : 'Copy SHA-256'}
                  </button>
                </div>
                <code className="block break-all rounded-xl bg-zinc-950 px-3 py-2 text-xs text-orange-200">
                  {latest.sha256_checksum}
                </code>
                <p className="text-xs text-zinc-600">
                  Verify locally: <code>{verifyCmds.powershell}</code> (Windows) or <code>{verifyCmds.unix}</code> (macOS/Linux).
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="text-sm font-bold text-zinc-900">Release Highlights</h3>
                <p className="text-sm leading-relaxed text-zinc-600">{latest.release_notes}</p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleDownload(latest)}
                  disabled={downloadingVersion === latest.version}
                  className="cascade-btn-primary inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-bold sm:text-base"
                >
                  <Download className="h-5 w-5" />
                  {downloadingVersion === latest.version
                    ? 'Preparing APK...'
                    : `Download CasCade v${latest.version} APK`}
                </button>

                <button
                  type="button"
                  onClick={() => handleCopy('apkUrl', latest.apk_url)}
                  className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white px-5 py-3 text-sm font-semibold text-zinc-800 hover:bg-orange-50"
                >
                  {copiedKey === 'apkUrl' ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                  {copiedKey === 'apkUrl' ? 'Link Copied' : 'Copy APK Link'}
                </button>

                <button
                  type="button"
                  onClick={handleNativeShare}
                  className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white px-4 py-3 text-sm font-semibold text-zinc-800 hover:bg-orange-50"
                >
                  <Share2 className="h-4 w-4" />
                  Share
                </button>

                <a
                  href={getWhatsAppShareUrl(SITE_CONFIG.siteUrl)}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-full border border-emerald-200 bg-emerald-50/80 px-4 py-3 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                >
                  WhatsApp
                </a>
                <a
                  href={getTelegramShareUrl(SITE_CONFIG.siteUrl)}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-full border border-sky-200 bg-sky-50/80 px-4 py-3 text-xs font-bold text-sky-800 hover:bg-sky-100"
                >
                  Telegram
                </a>
              </div>

              {shareNote ? <p className="text-xs font-semibold text-emerald-700">{shareNote}</p> : null}
            </div>

            <div className="flex flex-col items-center gap-5 rounded-3xl border border-orange-200/70 bg-white/80 p-6 lg:col-span-4">
              <QrCodeCard url={latest.apk_url} label={`Scan to download v${latest.version}`} />

              <div className="w-full space-y-2 border-t border-orange-200/60 pt-4 text-xs text-zinc-600">
                <div className="flex items-center gap-2 font-bold text-zinc-900">
                  <Smartphone className="h-4 w-4 text-[#E52325]" />
                  Quick Installation Guide
                </div>
                <ol className="list-inside list-decimal space-y-1.5 leading-relaxed">
                  <li>Download <code>{latest.apk_filename}</code> on Android.</li>
                  <li>Open the APK from your notifications or Files app.</li>
                  <li>Allow &ldquo;Install unknown apps&rdquo; if prompted.</li>
                  <li>Tap Install and enjoy personalized onboarding.</li>
                </ol>
              </div>
            </div>
          </div>
        </GlassCard>

        {previous.length > 0 ? (
          <GlassCard className="p-6">
            <div className="mb-4 flex items-center gap-2">
              <History className="h-5 w-5 text-[#E52325]" />
              <h3 className="font-display text-lg font-bold text-zinc-900">
                Release History &amp; Previous Versions
              </h3>
            </div>
            <div className="divide-y divide-orange-200/50">
              {previous.map((rel) => (
                <div
                  key={rel.version}
                  className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5">
                      <span className="font-display text-sm font-bold text-zinc-900">
                        CasCade v{rel.version}
                      </span>
                      <span className="text-xs text-zinc-500">
                        Code {rel.version_code} &bull; {formatShortDate(rel.release_date)} &bull;{' '}
                        {formatFileSize(rel.file_size_bytes)}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-600">{rel.release_notes}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDownload(rel)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-orange-200 bg-white px-4 py-2 text-xs font-bold text-zinc-800 hover:bg-orange-50"
                  >
                    <Download className="h-3.5 w-3.5 text-[#E52325]" />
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
