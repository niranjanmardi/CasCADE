import { Check, EyeOff, Lock, LogOut, Plus, Trash2, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { GlassCard } from '@/components/GlassCard';
import type { ReleaseRecord } from '@/data/releasesFallback';
import { MainLayout } from '@/layouts/MainLayout';
import {
  adminLogin,
  createAdminRelease,
  deleteReview,
  fetchAdminFeedback,
  fetchAdminOverview,
  fetchAdminReleases,
  fetchAdminReviews,
  moderateReview,
  updateAdminRelease,
  updateBugStatus,
  updateContactStatus,
  updateFeatureStatus,
  type AdminOverview,
  type BugReportItem,
  type ContactMessageItem,
  type FeatureRequestItem,
  type ReviewItem,
} from '@/services/api';
import { formatFileSize } from '@/utils/format';

const TOKEN_KEY = 'cascade_admin_token';

export function AdminDashboardPage() {
  const [token, setToken] = useState<string | null>(() => sessionStorage.getItem(TOKEN_KEY));
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [bugs, setBugs] = useState<BugReportItem[]>([]);
  const [features, setFeatures] = useState<FeatureRequestItem[]>([]);
  const [messages, setMessages] = useState<ContactMessageItem[]>([]);
  const [releases, setReleases] = useState<ReleaseRecord[]>([]);
  const [tab, setTab] = useState<'reviews' | 'releases' | 'feedback'>('reviews');
  const [banner, setBanner] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [newVersion, setNewVersion] = useState('');
  const [newVersionCode, setNewVersionCode] = useState('');
  const [newFilename, setNewFilename] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newSize, setNewSize] = useState('');
  const [newChecksum, setNewChecksum] = useState('');
  const [newNotes, setNewNotes] = useState('');
  const [newIsLatest, setNewIsLatest] = useState(true);

  const loadAll = useCallback(async (authToken: string) => {
    setLoading(true);
    try {
      const [ov, rv, fb, rel] = await Promise.all([
        fetchAdminOverview(authToken),
        fetchAdminReviews(authToken),
        fetchAdminFeedback(authToken),
        fetchAdminReleases(authToken),
      ]);
      setOverview(ov);
      setReviews(rv);
      setBugs(fb.bugs);
      setFeatures(fb.features);
      setMessages(fb.messages || []);
      setReleases(rel);
      setAuthError(null);
    } catch (err) {
      sessionStorage.removeItem(TOKEN_KEY);
      setToken(null);
      setAuthError(err instanceof Error ? err.message : 'Session expired.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (token) {
      void loadAll(token);
    }
  }, [token, loadAll]);

  async function runAction(action: () => Promise<void>, successMessage?: string) {
    setBanner(null);
    try {
      await action();
      if (successMessage) setBanner({ type: 'ok', text: successMessage });
      if (token) await loadAll(token);
    } catch (err) {
      setBanner({
        type: 'err',
        text: err instanceof Error ? err.message : 'Operation failed.',
      });
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    setLoading(true);
    try {
      const issued = await adminLogin(password);
      sessionStorage.setItem(TOKEN_KEY, issued);
      setToken(issued);
      setPassword('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setLoading(false);
    }
  }

  function handleLogout() {
    sessionStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setOverview(null);
  }

  async function handleAddRelease(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    await runAction(async () => {
      await createAdminRelease(token, {
        version: newVersion.trim(),
        versionCode: Number(newVersionCode),
        architecture: 'arm64-v8a',
        apkFilename: newFilename.trim(),
        apkUrl: newUrl.trim(),
        fileSizeBytes: Number(newSize),
        sha256Checksum: newChecksum.trim(),
        releaseNotes: newNotes.trim(),
        releaseDate: new Date().toISOString().slice(0, 10),
        isPublished: true,
        isLatest: newIsLatest,
      });
      setNewVersion('');
      setNewVersionCode('');
      setNewFilename('');
      setNewUrl('');
      setNewSize('');
      setNewChecksum('');
      setNewNotes('');
    }, 'Release created cleanly.');
  }

  return (
    <MainLayout>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {!token ? (
          <GlassCard className="mx-auto max-w-md p-8">
            <div className="flex items-center gap-2 text-[#FF6B00]">
              <Lock className="h-5 w-5" />
              <span className="text-xs font-bold uppercase tracking-widest">Admin Access</span>
            </div>
            <h1 className="mt-2 font-display text-2xl font-extrabold text-[#1C1C1E]">
              CasCade Official Dashboard
            </h1>
            <p className="mt-1 text-xs text-[#5E5E64]">
              Authorized via server-side HMAC secrets (`ADMIN_PASSWORD_HASH` / `ADMIN_TOKEN_SECRET`).
            </p>

            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label htmlFor="admin-pass" className="block text-xs font-semibold text-zinc-700">
                  Administrator Password
                </label>
                <input
                  id="admin-pass"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-black/10 bg-white/85 px-3.5 py-2.5 text-sm text-[#1C1C1E] outline-none focus:border-[#FF6B00]"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="cascade-btn-primary w-full rounded-full py-3 text-sm font-bold disabled:opacity-60"
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
              {authError ? <p className="text-xs font-semibold text-red-600">{authError}</p> : null}
            </form>
          </GlassCard>
        ) : (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-display text-3xl font-extrabold text-[#1C1C1E]">
                  CasCade Admin Dashboard
                </h1>
                <p className="text-sm text-[#5E5E64]">
                  Manage APK releases, reviews, bug reports, feature requests, and contact messages.
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/85 px-4 py-2 text-xs font-bold text-[#1C1C1E] hover:bg-white"
              >
                <LogOut className="h-4 w-4 text-[#FF6B00]" />
                Sign Out
              </button>
            </div>

            {banner ? (
              <div
                className={`rounded-2xl border px-4 py-2.5 text-xs font-semibold ${
                  banner.type === 'ok'
                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700'
                    : 'border-red-500/30 bg-red-500/10 text-red-700'
                }`}
              >
                {banner.text}
              </div>
            ) : null}

            {overview ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <GlassCard className="p-5">
                  <div className="text-xs text-[#5E5E64]">Download Events</div>
                  <div className="mt-1 font-display text-2xl font-extrabold text-[#1C1C1E]">
                    {overview.totalDownloads} / {overview.totalClicks} clicks
                  </div>
                </GlassCard>
                <GlassCard className="p-5">
                  <div className="text-xs text-[#5E5E64]">Latest Version</div>
                  <div className="mt-1 font-display text-2xl font-extrabold text-[#1C1C1E]">
                    v{overview.latestVersion}
                  </div>
                </GlassCard>
                <GlassCard className="p-5">
                  <div className="text-xs text-[#5E5E64]">Reviews (Approved / Pending)</div>
                  <div className="mt-1 font-display text-2xl font-extrabold text-[#1C1C1E]">
                    {overview.approvedReviews} / {overview.pendingReviews}
                  </div>
                </GlassCard>
                <GlassCard className="p-5">
                  <div className="text-xs text-[#5E5E64]">Bugs / Features / Contact</div>
                  <div className="mt-1 font-display text-2xl font-extrabold text-[#1C1C1E]">
                    {overview.bugReports} / {overview.featureRequests} / {overview.contactMessages}
                  </div>
                </GlassCard>
              </div>
            ) : null}

            <div className="flex flex-wrap gap-2">
              {(['reviews', 'releases', 'feedback'] as const).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTab(key)}
                  className={`rounded-full px-5 py-2 text-xs font-bold uppercase tracking-wider ${
                    tab === key
                      ? 'cascade-btn-primary'
                      : 'border border-black/10 bg-white/75 text-zinc-700 hover:bg-white'
                  }`}
                >
                  {key}
                </button>
              ))}
            </div>

            {tab === 'reviews' ? (
              <div className="space-y-3">
                {reviews.length === 0 ? (
                  <GlassCard className="p-6 text-sm text-[#5E5E64]">No reviews submitted yet.</GlassCard>
                ) : (
                  reviews.map((rev) => (
                    <GlassCard
                      key={rev.id}
                      className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="rounded-full border border-orange-500/25 bg-orange-500/10 px-2.5 py-0.5 font-bold uppercase text-[#C83316]">
                            {rev.status}
                          </span>
                          <span className="font-bold text-[#1C1C1E]">{rev.display_name}</span>
                          <span className="text-[#5E5E64]">{rev.rating}★</span>
                        </div>
                        <div className="text-sm font-bold text-[#1C1C1E]">{rev.title}</div>
                        <p className="text-xs text-[#5E5E64]">{rev.body}</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            void runAction(() => moderateReview(token, rev.id, 'approved'))
                          }
                          className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-500/25"
                        >
                          <Check className="h-3.5 w-3.5" /> Approve
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void runAction(() => moderateReview(token, rev.id, 'rejected'))
                          }
                          className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-3 py-1.5 text-xs font-bold text-amber-800 hover:bg-amber-500/25"
                        >
                          <X className="h-3.5 w-3.5" /> Reject
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void runAction(() => moderateReview(token, rev.id, 'hidden'))
                          }
                          className="inline-flex items-center gap-1 rounded-full bg-zinc-200 px-3 py-1.5 text-xs font-bold text-zinc-800 hover:bg-zinc-300"
                        >
                          <EyeOff className="h-3.5 w-3.5" /> Hide
                        </button>
                        <button
                          type="button"
                          onClick={() => void runAction(() => deleteReview(token, rev.id))}
                          className="inline-flex items-center gap-1 rounded-full bg-red-500/15 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-500/25"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Delete
                        </button>
                      </div>
                    </GlassCard>
                  ))
                )}
              </div>
            ) : null}

            {tab === 'releases' ? (
              <div className="grid gap-6 lg:grid-cols-12">
                <GlassCard className="p-6 lg:col-span-5">
                  <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#1C1C1E]">
                    <Plus className="h-5 w-5 text-[#FF6B00]" /> Publish New Release
                  </h2>
                  <form onSubmit={handleAddRelease} className="mt-4 space-y-3 text-sm">
                    <input
                      type="text"
                      required
                      placeholder="Version (e.g. 1.5.1)"
                      value={newVersion}
                      onChange={(e) => setNewVersion(e.target.value)}
                      className="w-full rounded-xl border border-black/10 bg-white/85 px-3 py-2 text-[#1C1C1E] placeholder-zinc-400"
                    />
                    <input
                      type="number"
                      required
                      placeholder="Version code (e.g. 55)"
                      value={newVersionCode}
                      onChange={(e) => setNewVersionCode(e.target.value)}
                      className="w-full rounded-xl border border-black/10 bg-white/85 px-3 py-2 text-[#1C1C1E] placeholder-zinc-400"
                    />
                    <input
                      type="text"
                      required
                      placeholder="APK filename"
                      value={newFilename}
                      onChange={(e) => setNewFilename(e.target.value)}
                      className="w-full rounded-xl border border-black/10 bg-white/85 px-3 py-2 text-[#1C1C1E] placeholder-zinc-400"
                    />
                    <input
                      type="url"
                      required
                      placeholder="APK GitHub Release URL"
                      value={newUrl}
                      onChange={(e) => setNewUrl(e.target.value)}
                      className="w-full rounded-xl border border-black/10 bg-white/85 px-3 py-2 text-[#1C1C1E] placeholder-zinc-400"
                    />
                    <input
                      type="number"
                      required
                      placeholder="File size (bytes)"
                      value={newSize}
                      onChange={(e) => setNewSize(e.target.value)}
                      className="w-full rounded-xl border border-black/10 bg-white/85 px-3 py-2 text-[#1C1C1E] placeholder-zinc-400"
                    />
                    <input
                      type="text"
                      required
                      placeholder="SHA-256 checksum"
                      value={newChecksum}
                      onChange={(e) => setNewChecksum(e.target.value)}
                      className="w-full rounded-xl border border-black/10 bg-white/85 px-3 py-2 text-[#1C1C1E] placeholder-zinc-400"
                    />
                    <textarea
                      required
                      rows={3}
                      placeholder="Release notes"
                      value={newNotes}
                      onChange={(e) => setNewNotes(e.target.value)}
                      className="w-full rounded-xl border border-black/10 bg-white/85 px-3 py-2 text-[#1C1C1E] placeholder-zinc-400"
                    />
                    <label className="flex items-center gap-2 text-xs font-semibold text-zinc-700">
                      <input
                        type="checkbox"
                        checked={newIsLatest}
                        onChange={(e) => setNewIsLatest(e.target.checked)}
                      />
                      Mark as Latest Release
                    </label>
                    <button
                      type="submit"
                      className="cascade-btn-primary w-full rounded-full py-2.5 text-sm font-bold"
                    >
                      Save Release
                    </button>
                  </form>
                </GlassCard>

                <div className="space-y-3 lg:col-span-7">
                  {releases.map((rel) => (
                    <GlassCard key={rel.id} className="p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="font-display text-base font-bold text-[#1C1C1E]">
                            v{rel.version} (Code {rel.version_code}){' '}
                            {rel.is_latest === 1 ? '• LATEST' : ''}
                          </div>
                          <div className="text-xs text-[#5E5E64]">
                            {rel.apk_filename} &bull; {formatFileSize(rel.file_size_bytes)}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            void runAction(() =>
                              updateAdminRelease(token, rel.id, {
                                isPublished: rel.is_published !== 1,
                              }),
                            )
                          }
                          className="rounded-full border border-black/10 bg-white/85 px-3 py-1 text-xs font-bold text-[#1C1C1E] hover:bg-white"
                        >
                          {rel.is_published === 1 ? 'Unpublish' : 'Publish'}
                        </button>
                      </div>
                    </GlassCard>
                  ))}
                </div>
              </div>
            ) : null}

            {tab === 'feedback' ? (
              <div className="grid gap-6 lg:grid-cols-3">
                <div className="space-y-3">
                  <h2 className="font-display text-lg font-bold text-[#1C1C1E]">Contact Messages</h2>
                  {messages.length === 0 ? (
                    <GlassCard className="p-4 text-xs text-[#5E5E64]">No contact messages yet.</GlassCard>
                  ) : (
                    messages.map((msg) => (
                      <GlassCard key={msg.id} className="space-y-2 p-4">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-[#C83316]">{msg.name}</span>
                          <select
                            value={msg.status}
                            onChange={(e) =>
                              void runAction(() =>
                                updateContactStatus(
                                  token,
                                  msg.id,
                                  e.target.value as ContactMessageItem['status'],
                                ),
                              )
                            }
                            className="rounded-lg border border-black/10 bg-white px-2 py-1 text-xs text-[#1C1C1E]"
                          >
                            <option value="unread">Unread</option>
                            <option value="replied">Replied</option>
                            <option value="archived">Archived</option>
                          </select>
                        </div>
                        <div className="text-sm font-bold text-[#1C1C1E]">{msg.subject}</div>
                        <div className="text-[11px] text-zinc-500">{msg.email}</div>
                        <p className="text-xs text-[#5E5E64]">{msg.message}</p>
                      </GlassCard>
                    ))
                  )}
                </div>

                <div className="space-y-3">
                  <h2 className="font-display text-lg font-bold text-[#1C1C1E]">Bug Reports</h2>
                  {bugs.length === 0 ? (
                    <GlassCard className="p-4 text-xs text-[#5E5E64]">No bug reports yet.</GlassCard>
                  ) : (
                    bugs.map((bug) => (
                      <GlassCard key={bug.id} className="space-y-2 p-4">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-red-600">
                            {bug.category} (v{bug.app_version})
                          </span>
                          <select
                            value={bug.status}
                            onChange={(e) =>
                              void runAction(() =>
                                updateBugStatus(
                                  token,
                                  bug.id,
                                  e.target.value as BugReportItem['status'],
                                ),
                              )
                            }
                            className="rounded-lg border border-black/10 bg-white px-2 py-1 text-xs text-[#1C1C1E]"
                          >
                            <option value="open">Open</option>
                            <option value="in_review">In Review</option>
                            <option value="resolved">Resolved</option>
                            <option value="closed">Closed</option>
                          </select>
                        </div>
                        <div className="text-sm font-bold text-[#1C1C1E]">{bug.title}</div>
                        <p className="text-xs text-[#5E5E64]">{bug.description}</p>
                      </GlassCard>
                    ))
                  )}
                </div>

                <div className="space-y-3">
                  <h2 className="font-display text-lg font-bold text-[#1C1C1E]">Feature Requests</h2>
                  {features.length === 0 ? (
                    <GlassCard className="p-4 text-xs text-[#5E5E64]">No feature requests yet.</GlassCard>
                  ) : (
                    features.map((feat) => (
                      <GlassCard key={feat.id} className="space-y-2 p-4">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-[#FF6B00]">Feature Idea</span>
                          <select
                            value={feat.status}
                            onChange={(e) =>
                              void runAction(() =>
                                updateFeatureStatus(
                                  token,
                                  feat.id,
                                  e.target.value as FeatureRequestItem['status'],
                                ),
                              )
                            }
                            className="rounded-lg border border-black/10 bg-white px-2 py-1 text-xs text-[#1C1C1E]"
                          >
                            <option value="submitted">Submitted</option>
                            <option value="planned">Planned</option>
                            <option value="in_development">In Development</option>
                            <option value="released">Released</option>
                            <option value="declined">Declined</option>
                          </select>
                        </div>
                        <div className="text-sm font-bold text-[#1C1C1E]">{feat.title}</div>
                        <p className="text-xs text-[#5E5E64]">{feat.description}</p>
                      </GlassCard>
                    ))
                  )}
                </div>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
