import { Bug, Lightbulb } from 'lucide-react';
import { useState } from 'react';
import { GlassCard } from '@/components/GlassCard';
import { submitBugReport, submitFeatureRequest } from '@/services/api';

const BUG_CATEGORIES = [
  'Playback & Audio',
  'Home & Recommendations',
  'Artists & Videos',
  'UI & Animations',
  'Downloads & Offline',
  'Wrapped & Profile',
  'Other',
];

export function FeedbackSection() {
  const [tab, setTab] = useState<'bug' | 'feature'>('bug');
  const [honeypot, setHoneypot] = useState('');

  const [category, setCategory] = useState(BUG_CATEGORIES[0]);
  const [appVersion, setAppVersion] = useState('1.5.0');
  const [bugTitle, setBugTitle] = useState('');
  const [bugDesc, setBugDesc] = useState('');
  const [bugEmail, setBugEmail] = useState('');

  const [featTitle, setFeatTitle] = useState('');
  const [featDesc, setFeatDesc] = useState('');
  const [featEmail, setFeatEmail] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  async function handleBugSubmit(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    setSubmitting(true);
    try {
      const res = await submitBugReport({
        category,
        title: bugTitle.trim(),
        description: bugDesc.trim(),
        appVersion: appVersion.trim(),
        contactEmail: bugEmail.trim() || undefined,
        website: honeypot,
      });
      setNotice({ type: 'ok', text: res.message });
      setBugTitle('');
      setBugDesc('');
      setBugEmail('');
    } catch (err) {
      setNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to send bug report.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleFeatureSubmit(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    setSubmitting(true);
    try {
      const res = await submitFeatureRequest({
        title: featTitle.trim(),
        description: featDesc.trim(),
        contactEmail: featEmail.trim() || undefined,
        website: honeypot,
      });
      setNotice({ type: 'ok', text: res.message });
      setFeatTitle('');
      setFeatDesc('');
      setFeatEmail('');
    } catch (err) {
      setNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to send feature request.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="feedback" className="px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="text-center space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-[#E52325]">
            Community Feedback
          </span>
          <h2 className="font-display text-3xl font-extrabold text-zinc-950 sm:text-4xl">
            Report a Bug or Request a Feature
          </h2>
          <p className="text-sm text-zinc-600 sm:text-base">
            Send verified bug reports or feature ideas straight to the CasCade Official review queue.
          </p>
        </div>

        <GlassCard className="p-6 sm:p-8">
          <div className="mb-6 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setTab('bug');
                setNotice(null);
              }}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition ${
                tab === 'bug'
                  ? 'cascade-btn-primary'
                  : 'border border-orange-200 bg-white text-zinc-700'
              }`}
            >
              <Bug className="h-4 w-4" />
              Report a Bug
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('feature');
                setNotice(null);
              }}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition ${
                tab === 'feature'
                  ? 'cascade-btn-primary'
                  : 'border border-orange-200 bg-white text-zinc-700'
              }`}
            >
              <Lightbulb className="h-4 w-4" />
              Suggest a Feature
            </button>
          </div>

          <input
            type="text"
            name="website"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            className="hidden"
            tabIndex={-1}
            autoComplete="off"
          />

          {tab === 'bug' ? (
            <form onSubmit={handleBugSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="bug-cat" className="block text-xs font-semibold text-zinc-700">
                    Issue Category
                  </label>
                  <select
                    id="bug-cat"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-orange-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#E52325]"
                  >
                    {BUG_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="bug-ver" className="block text-xs font-semibold text-zinc-700">
                    App Version
                  </label>
                  <input
                    id="bug-ver"
                    type="text"
                    required
                    value={appVersion}
                    onChange={(e) => setAppVersion(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-orange-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#E52325]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="bug-title" className="block text-xs font-semibold text-zinc-700">
                  Short Title
                </label>
                <input
                  id="bug-title"
                  type="text"
                  required
                  maxLength={100}
                  value={bugTitle}
                  onChange={(e) => setBugTitle(e.target.value)}
                  placeholder="Brief summary of the issue"
                  className="mt-1 w-full rounded-xl border border-orange-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#E52325]"
                />
              </div>

              <div>
                <label htmlFor="bug-desc" className="block text-xs font-semibold text-zinc-700">
                  Description &amp; Steps to Reproduce
                </label>
                <textarea
                  id="bug-desc"
                  rows={4}
                  required
                  maxLength={1500}
                  value={bugDesc}
                  onChange={(e) => setBugDesc(e.target.value)}
                  placeholder="What happened, and what did you expect instead?"
                  className="mt-1 w-full rounded-xl border border-orange-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#E52325]"
                />
              </div>

              <div>
                <label htmlFor="bug-email" className="block text-xs font-semibold text-zinc-700">
                  Optional Contact Email
                </label>
                <input
                  id="bug-email"
                  type="email"
                  value={bugEmail}
                  onChange={(e) => setBugEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1 w-full rounded-xl border border-orange-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#E52325]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="cascade-btn-primary w-full rounded-full py-3 text-sm font-bold disabled:opacity-60"
              >
                {submitting ? 'Submitting Bug Report...' : 'Submit Bug Report'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleFeatureSubmit} className="space-y-4">
              <div>
                <label htmlFor="feat-title" className="block text-xs font-semibold text-zinc-700">
                  Feature Idea Title
                </label>
                <input
                  id="feat-title"
                  type="text"
                  required
                  maxLength={100}
                  value={featTitle}
                  onChange={(e) => setFeatTitle(e.target.value)}
                  placeholder="What should CasCade add next?"
                  className="mt-1 w-full rounded-xl border border-orange-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#E52325]"
                />
              </div>

              <div>
                <label htmlFor="feat-desc" className="block text-xs font-semibold text-zinc-700">
                  Details
                </label>
                <textarea
                  id="feat-desc"
                  rows={4}
                  required
                  maxLength={1200}
                  value={featDesc}
                  onChange={(e) => setFeatDesc(e.target.value)}
                  placeholder="Describe how this feature would improve your music discovery."
                  className="mt-1 w-full rounded-xl border border-orange-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#E52325]"
                />
              </div>

              <div>
                <label htmlFor="feat-email" className="block text-xs font-semibold text-zinc-700">
                  Optional Contact Email
                </label>
                <input
                  id="feat-email"
                  type="email"
                  value={featEmail}
                  onChange={(e) => setFeatEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1 w-full rounded-xl border border-orange-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#E52325]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="cascade-btn-primary w-full rounded-full py-3 text-sm font-bold disabled:opacity-60"
              >
                {submitting ? 'Submitting Feature Idea...' : 'Submit Feature Request'}
              </button>
            </form>
          )}

          {notice ? (
            <p
              className={`mt-4 rounded-xl px-4 py-2.5 text-xs font-semibold ${
                notice.type === 'ok' ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-700'
              }`}
            >
              {notice.text}
            </p>
          ) : null}
        </GlassCard>
      </div>
    </section>
  );
}
