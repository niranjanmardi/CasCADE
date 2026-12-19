import { Bug, Code2, Lightbulb, Mail } from 'lucide-react';
import { useState } from 'react';
import { GlassCard } from '@/components/GlassCard';
import { SITE_CONFIG } from '@/data/siteConfig';
import { submitBugReport, submitContactMessage, submitFeatureRequest } from '@/services/api';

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
  const [tab, setTab] = useState<'contact' | 'bug' | 'feature'>('contact');
  const [honeypot, setHoneypot] = useState('');

  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactSubject, setContactSubject] = useState('');
  const [contactMsg, setContactMsg] = useState('');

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

  async function handleContactSubmit(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    setSubmitting(true);
    try {
      const res = await submitContactMessage({
        name: contactName.trim(),
        email: contactEmail.trim(),
        subject: contactSubject.trim(),
        message: contactMsg.trim(),
        website: honeypot,
      });
      setNotice({ type: 'ok', text: res.message });
      setContactName('');
      setContactEmail('');
      setContactSubject('');
      setContactMsg('');
    } catch (err) {
      setNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to send message right now.',
      });
    } finally {
      setSubmitting(false);
    }
  }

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
    <section id="contact" className="px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <div className="space-y-3">
            <span className="text-xs font-bold uppercase tracking-widest text-purple-400">
              Contact &amp; Developer
            </span>
            <h2 className="font-display text-3xl font-extrabold text-white sm:text-4xl">
              Get in touch with {SITE_CONFIG.developerName}
            </h2>
            <p className="text-sm leading-relaxed text-zinc-400 sm:text-base">
              Send a message, report an issue in CasCade v1.5.0, or suggest an upcoming feature.
              Direct email and source access are available below.
            </p>
          </div>

          <GlassCard className="space-y-4 p-6">
            <a
              href={`mailto:${SITE_CONFIG.contactEmail}`}
              className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm font-semibold text-zinc-200 transition hover:border-purple-400/50 hover:text-white"
            >
              <Mail className="h-4 w-4 text-purple-400" />
              {SITE_CONFIG.contactEmail}
            </a>
            <a
              href={SITE_CONFIG.githubRepoUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm font-semibold text-zinc-200 transition hover:border-purple-400/50 hover:text-white"
            >
              <Code2 className="h-4 w-4 text-purple-400" />
              github.com/{SITE_CONFIG.githubUsername}/CasCADE
            </a>
          </GlassCard>
        </div>

        <GlassCard className="p-6 sm:p-8 lg:col-span-7">
          <div className="mb-6 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setTab('contact');
                setNotice(null);
              }}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition sm:text-sm ${
                tab === 'contact'
                  ? 'cascade-btn-primary'
                  : 'border border-white/10 bg-white/5 text-zinc-300'
              }`}
            >
              <Mail className="h-4 w-4" />
              Contact
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('bug');
                setNotice(null);
              }}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition sm:text-sm ${
                tab === 'bug'
                  ? 'cascade-btn-primary'
                  : 'border border-white/10 bg-white/5 text-zinc-300'
              }`}
            >
              <Bug className="h-4 w-4" />
              Report Bug
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('feature');
                setNotice(null);
              }}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition sm:text-sm ${
                tab === 'feature'
                  ? 'cascade-btn-primary'
                  : 'border border-white/10 bg-white/5 text-zinc-300'
              }`}
            >
              <Lightbulb className="h-4 w-4" />
              Suggest Feature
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

          {tab === 'contact' ? (
            <form onSubmit={handleContactSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-semibold text-zinc-300">
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    maxLength={60}
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Niranjan"
                    className="mt-1 w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-purple-400"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-xs font-semibold text-zinc-300">
                    Your Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    maxLength={160}
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1 w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-purple-400"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-subject" className="block text-xs font-semibold text-zinc-300">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  maxLength={120}
                  value={contactSubject}
                  onChange={(e) => setContactSubject(e.target.value)}
                  placeholder="How can we help?"
                  className="mt-1 w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-purple-400"
                />
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-semibold text-zinc-300">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  maxLength={1500}
                  value={contactMsg}
                  onChange={(e) => setContactMsg(e.target.value)}
                  placeholder="Write your message..."
                  className="mt-1 w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-purple-400"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="cascade-btn-primary w-full rounded-full py-3 text-sm font-bold disabled:opacity-60"
              >
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          ) : tab === 'bug' ? (
            <form onSubmit={handleBugSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="bug-cat" className="block text-xs font-semibold text-zinc-300">
                    Issue Category
                  </label>
                  <select
                    id="bug-cat"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-purple-400"
                  >
                    {BUG_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="bug-ver" className="block text-xs font-semibold text-zinc-300">
                    App Version
                  </label>
                  <input
                    id="bug-ver"
                    type="text"
                    required
                    value={appVersion}
                    onChange={(e) => setAppVersion(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-sm text-white outline-none focus:border-purple-400"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="bug-title" className="block text-xs font-semibold text-zinc-300">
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
                  className="mt-1 w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-purple-400"
                />
              </div>

              <div>
                <label htmlFor="bug-desc" className="block text-xs font-semibold text-zinc-300">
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
                  className="mt-1 w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-purple-400"
                />
              </div>

              <div>
                <label htmlFor="bug-email" className="block text-xs font-semibold text-zinc-300">
                  Optional Contact Email
                </label>
                <input
                  id="bug-email"
                  type="email"
                  value={bugEmail}
                  onChange={(e) => setBugEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1 w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-purple-400"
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
                <label htmlFor="feat-title" className="block text-xs font-semibold text-zinc-300">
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
                  className="mt-1 w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-purple-400"
                />
              </div>

              <div>
                <label htmlFor="feat-desc" className="block text-xs font-semibold text-zinc-300">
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
                  className="mt-1 w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-purple-400"
                />
              </div>

              <div>
                <label htmlFor="feat-email" className="block text-xs font-semibold text-zinc-300">
                  Optional Contact Email
                </label>
                <input
                  id="feat-email"
                  type="email"
                  value={featEmail}
                  onChange={(e) => setFeatEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1 w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-purple-400"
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
                notice.type === 'ok'
                  ? 'border border-emerald-500/30 bg-emerald-500/15 text-emerald-300'
                  : 'border border-red-500/30 bg-red-500/15 text-red-300'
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
