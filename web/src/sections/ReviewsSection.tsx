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
  const [loadingMore, setLoadingMore] = useState(false);

  const [displayName, setDisplayName] = useState('');
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [website, setWebsite] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [actionNotes, setActionNotes] = useState<Record<number, string>>({});

  useEffect(() => {
    fetchReviews(1, 6).then((res) => {
      setData(res);
      setAllReviews(res.reviews);
    });
  }, []);

  async function handleLoadMore() {
    setLoadingMore(true);
    const nextPage = data.page + 1;
    const res = await fetchReviews(nextPage, data.pageSize);
    setData(res);
    setAllReviews((prev) => {
      const seen = new Set(prev.map((r) => r.id));
      return [...prev, ...res.reviews.filter((r) => !seen.has(r.id))];
    });
    setLoadingMore(false);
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
      <div className="mx-auto max-w-7xl space-y-10">
        <div className="max-w-2xl space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-[#E52325]">
            Community Reviews
          </span>
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-zinc-950 sm:text-4xl">
            Real listener reviews &amp; ratings
          </h2>
          <p className="text-sm text-zinc-600 sm:text-base">
            Every review is stored in PostgreSQL and goes through moderator approval before public display.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Summary + Submission Form */}
          <div className="space-y-6 lg:col-span-5">
            <GlassCard className="p-6">
              <div className="flex items-baseline justify-between">
                <div>
                  <div className="font-display text-4xl font-extrabold text-zinc-950">
                    {data.totalApproved > 0 ? data.averageRating.toFixed(1) : '—'}
                  </div>
                  <div className="mt-1 text-xs font-medium text-zinc-500">
                    {data.totalApproved} approved {data.totalApproved === 1 ? 'review' : 'reviews'}
                  </div>
                </div>
                <div className="flex items-center gap-1 text-[#FF8A00]">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`h-5 w-5 ${
                        data.totalApproved > 0 && star <= Math.round(data.averageRating)
                          ? 'fill-current'
                          : 'text-orange-200'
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
                      <span className="w-7 font-semibold text-zinc-700">{star}★</span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-orange-100">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#FF8A00] to-[#E52325]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="w-8 text-right text-zinc-500">{count}</span>
                    </div>
                  );
                })}
              </div>
            </GlassCard>

            <GlassCard className="p-6">
              <div className="mb-4 flex items-center gap-2">
                <MessageSquarePlus className="h-5 w-5 text-[#E52325]" />
                <h3 className="font-display text-lg font-bold text-zinc-900">Write a Review</h3>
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
                  <label htmlFor="review-name" className="block text-xs font-semibold text-zinc-700">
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
                    className="mt-1 w-full rounded-xl border border-orange-200 bg-white/90 px-3.5 py-2.5 text-sm outline-none focus:border-[#E52325]"
                  />
                </div>

                <div>
                  <span className="block text-xs font-semibold text-zinc-700">Star Rating</span>
                  <div className="mt-1.5 flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setRating(value)}
                        aria-label={`Rate ${value} out of 5 stars`}
                        className="rounded-lg p-1 hover:bg-orange-50"
                      >
                        <Star
                          className={`h-6 w-6 ${
                            value <= rating ? 'fill-[#FF8A00] text-[#FF8A00]' : 'text-zinc-300'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="review-title" className="block text-xs font-semibold text-zinc-700">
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
                    className="mt-1 w-full rounded-xl border border-orange-200 bg-white/90 px-3.5 py-2.5 text-sm outline-none focus:border-[#E52325]"
                  />
                </div>

                <div>
                  <label htmlFor="review-body" className="block text-xs font-semibold text-zinc-700">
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
                    className="mt-1 w-full rounded-xl border border-orange-200 bg-white/90 px-3.5 py-2.5 text-sm outline-none focus:border-[#E52325]"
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
                        ? 'bg-emerald-50 text-emerald-800'
                        : 'bg-red-50 text-red-700'
                    }`}
                  >
                    {statusMsg.text}
                  </p>
                ) : null}
              </form>
            </GlassCard>
          </div>

          {/* Approved Review List */}
          <div className="space-y-4 lg:col-span-7">
            {allReviews.length === 0 ? (
              <GlassCard className="p-8 text-center">
                <h3 className="font-display text-lg font-bold text-zinc-900">
                  No approved reviews yet
                </h3>
                <p className="mt-2 text-sm text-zinc-600">
                  {data.liveFromApi
                    ? 'Be the first listener to share feedback on CasCade v1.5.0!'
                    : 'Reviews load from the live PostgreSQL API once connected. Submit the form once deployed and approved in Admin.'}
                </p>
              </GlassCard>
            ) : (
              allReviews.map((review) => (
                <GlassCard key={review.id} className="p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#FF8A00] to-[#E52325] text-xs font-extrabold text-white">
                        {review.display_name.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="text-sm font-bold text-zinc-900">{review.display_name}</div>
                        <div className="text-[11px] text-zinc-500">
                          {formatShortDate(review.created_at)}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-0.5 text-[#FF8A00]">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`h-4 w-4 ${star <= review.rating ? 'fill-current' : 'text-zinc-300'}`}
                        />
                      ))}
                    </div>
                  </div>

                  <h4 className="mt-3 font-display text-base font-bold text-zinc-900">{review.title}</h4>
                  <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">{review.body}</p>

                  <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-orange-100 pt-3 text-xs">
                    <button
                      type="button"
                      onClick={() => handleHelpful(review.id)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-white px-3 py-1 font-semibold text-zinc-700 hover:bg-orange-50"
                    >
                      <ThumbsUp className="h-3.5 w-3.5 text-[#E52325]" />
                      Helpful ({review.helpful_count})
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReport(review.id)}
                      className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-medium text-zinc-500 hover:text-[#E52325]"
                    >
                      <Flag className="h-3.5 w-3.5" />
                      Report
                    </button>
                    {actionNotes[review.id] ? (
                      <span className="text-zinc-500">{actionNotes[review.id]}</span>
                    ) : null}
                  </div>
                </GlassCard>
              ))
            )}

            {allReviews.length < data.totalApproved ? (
              <button
                type="button"
                onClick={handleLoadMore}
                disabled={loadingMore}
                className="w-full rounded-full border border-orange-200 bg-white/85 py-3 text-sm font-bold text-zinc-800 hover:bg-white"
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
