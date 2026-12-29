import { Trash2 } from 'lucide-react';
import { ArtworkCover } from '@/components/ArtworkCover';
import { usePlayer } from '@/hooks/usePlayer';

export function QueuePage() {
  const { queue, currentIndex, playQueueIndex, removeFromQueue, clearUserQueue } = usePlayer();

  const currentItem = currentIndex >= 0 ? queue[currentIndex] : null;
  const upcoming = currentIndex >= 0 ? queue.slice(currentIndex + 1) : queue;
  const userQueueItems = upcoming.filter((item) => item.tier === 'USER_QUEUE');
  const contextItems = upcoming.filter((item) => item.tier !== 'USER_QUEUE');

  return (
    <div className="animate-page-in space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-[var(--cc-ink)]">
            Playback Queue
          </h1>
          <p className="text-sm text-[var(--cc-muted)]">
            Two-tier BitChord-style queue: explicit User Queue plays before Context tracks.
          </p>
        </div>
        {userQueueItems.length > 0 ? (
          <button
            type="button"
            onClick={clearUserQueue}
            className="glass-pill rounded-full px-4 py-2 text-xs font-bold text-[#FF3B30]"
          >
            Clear User Queue ({userQueueItems.length})
          </button>
        ) : null}
      </div>

      {queue.length === 0 ? (
        <div className="glass-surface rounded-[28px] p-8 text-sm text-[var(--cc-muted)]">
          The queue is empty. Play a song from Home or Search to get started.
        </div>
      ) : (
        <div className="space-y-6">
          {currentItem ? (
            <section className="space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#FF6B00]">
                Now Playing
              </h2>
              <div className="glass-strong flex items-center gap-3 rounded-2xl p-3 ring-2 ring-[#FF6B00]/50">
                <ArtworkCover src={currentItem.track.artworkUrl} alt={currentItem.track.title} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-bold text-[var(--cc-ink)]">
                    {currentItem.track.title}
                  </div>
                  <div className="truncate text-xs text-[var(--cc-muted)]">
                    {currentItem.track.artist}
                  </div>
                </div>
              </div>
            </section>
          ) : null}

          {userQueueItems.length > 0 ? (
            <section className="space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--cc-muted)]">
                Next in Queue (Added by You)
              </h2>
              <div className="space-y-2">
                {userQueueItems.map((item) => {
                  const fullIdx = queue.findIndex((q) => q.entryId === item.entryId);
                  return (
                    <div
                      key={item.entryId}
                      className="glass-inset flex items-center gap-3 rounded-2xl p-2.5"
                    >
                      <button
                        type="button"
                        onClick={() => playQueueIndex(fullIdx)}
                        className="flex min-w-0 flex-1 items-center gap-3 text-left"
                      >
                        <ArtworkCover src={item.track.artworkUrl} alt={item.track.title} size="xs" />
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-bold text-[var(--cc-ink)]">
                            {item.track.title}
                          </div>
                          <div className="truncate text-xs text-[var(--cc-muted)]">
                            {item.track.artist}
                          </div>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFromQueue(item.entryId)}
                        aria-label={`Remove ${item.track.title}`}
                        className="rounded-full p-2 text-[var(--cc-muted)] hover:text-red-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          ) : null}

          {contextItems.length > 0 ? (
            <section className="space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--cc-muted)]">
                Up Next from Collection
              </h2>
              <div className="space-y-2">
                {contextItems.map((item) => {
                  const fullIdx = queue.findIndex((q) => q.entryId === item.entryId);
                  return (
                    <div
                      key={item.entryId}
                      className="glass-inset flex items-center gap-3 rounded-2xl p-2.5"
                    >
                      <button
                        type="button"
                        onClick={() => playQueueIndex(fullIdx)}
                        className="flex min-w-0 flex-1 items-center gap-3 text-left"
                      >
                        <ArtworkCover src={item.track.artworkUrl} alt={item.track.title} size="xs" />
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-bold text-[var(--cc-ink)]">
                            {item.track.title}
                          </div>
                          <div className="truncate text-xs text-[var(--cc-muted)]">
                            {item.track.artist}
                          </div>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFromQueue(item.entryId)}
                        aria-label={`Remove ${item.track.title}`}
                        className="rounded-full p-2 text-[var(--cc-muted)] hover:text-red-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          ) : null}
        </div>
      )}
    </div>
  );
}
