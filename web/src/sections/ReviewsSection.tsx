import { Flag, MessageSquarePlus, Star, ThumbsUp } from 'lucide-react';
import { useEffect, useState } from 'react';
import { GlassCard } from '@/components/GlassCard';
import {
  fetchReviews,
  reportReview,
  submitReview,
  voteReviewHelpful,
  type ReviewItem,
  type ReviewsResponse,
} from '@/services/api';
import { formatShortDate } from '@/utils/format';

export function ReviewsSection() {
  const [data, setData] = useState<ReviewsResponse>({
    reviews: [],
    page: 1,
    pageSize: 6,
    totalApproved: 0,
    averageRating: 0,
    distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
    liveFromApi: false,
  });
  const [allReviews, setAllReviews] = useState<ReviewItem[]>([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [displayName, setDisplayName] = useState('');
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [website, setWebsite] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [actionNotes, setActionNotes] = useState<Record<number, string>>({});

  useEffect(() => {
    let active = true;
    fetchReviews(1, 6)
      .then((res) => {
        if (!active) return;
        setData(res);
        setAllReviews(res.reviews);
      })
      .finally(() => {
        if (active) setInitialLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleLoadMore() {
    setLoadingMore(true);
    setLoadError(null);
    try {
      const nextPage = data.page + 1;
      const res = await fetchReviews(nextPage, data.pageSize);
      if (!res.liveFromApi) {
        setLoadError('Unable to reach review database right now.');
      } else {
        setData(res);
        setAllReviews((prev) => {
          const seen = new Set(prev.map((r) => r.id));
          return [...prev, ...res.reviews.filter((r) => !seen.has(r.id))];
        });
      }
    } finally {
      setLoadingMore(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatusMsg(null);
    if (displayName.trim().length < 2) {
      setStatusMsg({ type: 'err', text: 'Please enter a display name (at least 2 characters).' });
      return;
    }
    if (title.trim().length < 3) {
      setStatusMsg({ type: 'err', text: 'Please add a short review title.' });
      return;
    }
    if (body.trim().length < 10) {
      setStatusMsg({ type: 'err', text: 'Please write at least 10 characters in your review.' });
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitReview({
        displayName: displayName.trim(),
        rating,
        title: title.trim(),
        body: body.trim(),
        website,
      });
      setStatusMsg({ type: 'ok', text: res.message });
      setDisplayName('');
      setRating(5);
      setTitle('');
      setBody('');
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to submit review right now.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleHelpful(id: number) {
    try {
      await voteReviewHelpful(id);
      setAllReviews((prev) =>
        prev.map((item) => (item.id === id ? { ...item, helpful_count: item.helpful_count + 1 } : item)),
      );
      setActionNotes((prev) => ({ ...prev, [id]: 'Marked helpful' }));
    } catch (err) {
      setActionNotes((prev) => ({
        ...prev,
        [id]: err instanceof Error ? err.message : 'Already voted',
      }));
    }
  }

  async function handleReport(id: number) {
    try {
      await reportReview(id);
      setActionNotes((prev) => ({ ...prev, [id]: 'Reported to moderators' }));
    } catch (err) {
      setActionNotes((prev) => ({
        ...prev,
        [id]: err instanceof Error ? err.message : 'Already reported',
      }));
    }
  }

  return (
    <section id="reviews" className="px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="max-w-2xl space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-purple-400">
            Community Reviews
          </span>
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Verified listener feedback
          </h2>
          <p className="text-sm text-zinc-400">
            Reviews are persisted in PostgreSQL and approved by moderators before appearing publicly.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <GlassCard className="p-6">
              <div className="flex items-baseline justify-between">
                <div>
                  <div className="font-display text-4xl font-extrabold text-white">
                    {data.totalApproved > 0 ? data.averageRating.toFixed(1) : '—'}
                  </div>
                  <div className="mt-1 text-xs font-medium text-zinc-400">
                    {data.totalApproved} approved {data.totalApproved === 1 ? 'review' : 'reviews'}
                  </div>
                </div>
                <div className="flex items-center gap-1 text-purple-400">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`h-5 w-5 ${
                        data.totalApproved > 0 && star <= Math.round(data.averageRating)
                          ? 'fill-current'
                          : 'text-zinc-700'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="mt-5 space-y-2">
                {([5, 4, 3, 2, 1] as const).map((star) => {
                  const count = data.distribution[star] ?? 0;
                  const pct = data.totalApproved > 0 ? Math.round((count / data.totalApproved) * 100) : 0;
                  return (
                    <div key={star} className="flex items-center gap-2 text-xs">
                      <span className="w-7 font-semibold text-zinc-300">{star}★</span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-zinc-800">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-purple-500 to-purple-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="w-8 text-right text-zinc-400">{count}</span>
                    </div>
                  );
                })}
              </div>
            </GlassCard>

            <GlassCard className="p-6">
              <div className="mb-4 flex items-center gap-2">
                <MessageSquarePlus className="h-5 w-5 text-purple-400" />
                <h3 className="font-display text-lg font-bold text-white">Write a Review</h3>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <input
                  type="text"
                  name="website"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  className="hidden"
                  tabIndex={-1}
                  autoComplete="off"
                />

                <div>
                  <label htmlFor="review-name" className="block text-xs font-semibold text-zinc-300">
                    Display Name
                  </label>
                  <input
                    id="review-name"
                    type="text"
                    required
                    maxLength={40}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Your name"
                    className="mt-1 w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-purple-400"
                  />
                </div>

                <div>
                  <span className="block text-xs font-semibold text-zinc-300">Star Rating</span>
                  <div className="mt-1.5 flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setRating(value)}
                        aria-label={`Rate ${value} out of 5 stars`}
                        className="rounded-lg p-1 hover:bg-white/5"
                      >
                        <Star
                          className={`h-6 w-6 ${
                            value <= rating ? 'fill-purple-400 text-purple-400' : 'text-zinc-700'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="review-title" className="block text-xs font-semibold text-zinc-300">
                    Review Title
                  </label>
                  <input
                    id="review-title"
                    type="text"
                    required
                    maxLength={90}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Summarize your experience"
                    className="mt-1 w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-purple-400"
                  />
                </div>

                <div>
                  <label htmlFor="review-body" className="block text-xs font-semibold text-zinc-300">
                    Review Description
                  </label>
                  <textarea
                    id="review-body"
                    rows={3}
                    required
                    maxLength={800}
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder="Share what you like about CasCade..."
                    className="mt-1 w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-purple-400"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="cascade-btn-primary w-full rounded-full py-3 text-sm font-bold disabled:opacity-60"
                >
                  {submitting ? 'Submitting...' : 'Submit Review'}
                </button>

                {statusMsg ? (
                  <p
                    className={`rounded-xl px-3 py-2 text-xs font-semibold ${
                      statusMsg.type === 'ok'
                        ? 'border border-emerald-500/30 bg-emerald-500/15 text-emerald-300'
                        : 'border border-red-500/30 bg-red-500/15 text-red-300'
                    }`}
                  >
                    {statusMsg.text}
                  </p>
                ) : null}
              </form>
            </GlassCard>
          </div>

          <div className="space-y-4 lg:col-span-7">
            {initialLoading ? (
              <GlassCard className="p-8 text-center text-sm text-zinc-400">
                Loading community reviews...
              </GlassCard>
            ) : allReviews.length === 0 ? (
              <GlassCard className="p-8 text-center">
                <h3 className="font-display text-lg font-bold text-white">No approved reviews yet</h3>
                <p className="mt-2 text-sm text-zinc-400">
                  {data.liveFromApi
                    ? 'Be the first listener to share feedback on CasCade v1.5.0!'
                    : 'Connect your Render PostgreSQL backend API to load and publish moderated listener reviews.'}
                </p>
              </GlassCard>
            ) : (
              allReviews.map((review) => (
                <GlassCard key={review.id} className="p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-purple-600/30 text-xs font-extrabold text-purple-200 ring-1 ring-purple-500/40">
                        {review.display_name.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="text-sm font-bold text-white">{review.display_name}</div>
                        <div className="text-[11px] text-zinc-400">
                          {formatShortDate(review.created_at)}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-0.5 text-purple-400">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`h-4 w-4 ${star <= review.rating ? 'fill-current' : 'text-zinc-700'}`}
                        />
                      ))}
                    </div>
                  </div>

                  <h4 className="mt-3 font-display text-base font-bold text-white">{review.title}</h4>
                  <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">{review.body}</p>

                  <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-white/10 pt-3 text-xs">
                    <button
                      type="button"
                      onClick={() => handleHelpful(review.id)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 font-semibold text-zinc-300 hover:border-purple-400/50 hover:text-white"
                    >
                      <ThumbsUp className="h-3.5 w-3.5 text-purple-400" />
                      Helpful ({review.helpful_count})
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReport(review.id)}
                      className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-medium text-zinc-500 hover:text-red-300"
                    >
                      <Flag className="h-3.5 w-3.5" />
                      Report
                    </button>
                    {actionNotes[review.id] ? (
                      <span className="text-zinc-400">{actionNotes[review.id]}</span>
                    ) : null}
                  </div>
                </GlassCard>
              ))
            )}

            {loadError ? (
              <p className="rounded-xl border border-red-500/30 bg-red-500/15 px-3 py-2 text-xs font-semibold text-red-300">
                {loadError}
              </p>
            ) : null}

            {allReviews.length < data.totalApproved ? (
              <button
                type="button"
                onClick={handleLoadMore}
                disabled={loadingMore}
                className="w-full rounded-full border border-white/15 bg-white/5 py-3 text-sm font-bold text-zinc-200 hover:bg-white/10"
              >
                {loadingMore ? 'Loading more reviews...' : 'Load More Reviews'}
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
