import type { Track } from '@/types/music';
import type { QueueItem, QueueTier } from '@/types/player';

/**
 * Ported from BitChord `QueueSections.kt`:
 * Past 10 seconds into a track, Previous restarts the current track instead of skipping back.
 */
export const BACK_RESTARTS_AFTER_SEC = 10;

let entrySeq = 0;

export function createQueueEntry(track: Track, tier: QueueTier): QueueItem {
  entrySeq += 1;
  return {
    entryId: `q-${Date.now().toString(36)}-${entrySeq}`,
    tier,
    track,
  };
}

/**
 * Ported from BitChord `QueueBuilder.kt`:
 * Deduplicates tracks by normalized title+artist and caps consecutive artist repeats.
 */
export function dedupeAndCapTracks(
  tracks: Track[],
  perArtistLimit = 3,
): Track[] {
  const seenKeys = new Set<string>();
  const artistCounts = new Map<string, number>();
  const out: Track[] = [];

  for (const track of tracks) {
    const normKey = `${track.title.trim().toLowerCase()}::${track.artist.trim().toLowerCase()}`;
    if (seenKeys.has(normKey)) continue;
    const artistKey = track.artist.trim().toLowerCase();
    const count = artistCounts.get(artistKey) ?? 0;
    if (count >= perArtistLimit) continue;

    seenKeys.add(normKey);
    artistCounts.set(artistKey, count + 1);
    out.push(track);
  }
  return out;
}

/**
 * Builds a fresh context queue from a collection (album, playlist, artist, or feed),
 * preserving any explicit upcoming USER_QUEUE items right after the newly selected track
 * (matching BitChord's two-tier QueueTimeline policy).
 */
export function buildContextQueue(
  currentQueue: QueueItem[],
  currentIndex: number,
  newContextTracks: Track[],
  selectedIndex: number,
): { queue: QueueItem[]; currentIndex: number } {
  if (newContextTracks.length === 0) {
    return { queue: currentQueue, currentIndex };
  }
  const safeSelected = Math.max(0, Math.min(newContextTracks.length - 1, selectedIndex));
  const preservedUserQueue =
    currentIndex >= 0
      ? currentQueue.slice(currentIndex + 1).filter((item) => item.tier === 'USER_QUEUE')
      : [];

  const head = createQueueEntry(newContextTracks[safeSelected], 'CONTEXT');
  const before = newContextTracks
    .slice(0, safeSelected)
    .map((t) => createQueueEntry(t, 'CONTEXT'));
  const after = newContextTracks
    .slice(safeSelected + 1)
    .map((t) => createQueueEntry(t, 'CONTEXT'));

  return {
    queue: [...before, head, ...preservedUserQueue, ...after],
    currentIndex: before.length,
  };
}

/**
 * Ported from BitChord `QueueCoordinator`:
 * "Play Next" inserts right after `currentIndex`;
 * "Add to Queue" inserts after existing USER_QUEUE entries (and before AUTOPLAY).
 */
export function insertUserQueueItem(
  queue: QueueItem[],
  currentIndex: number,
  track: Track,
  playNext: boolean,
): { queue: QueueItem[]; currentIndex: number } {
  const newItem = createQueueEntry(track, 'USER_QUEUE');
  if (queue.length === 0 || currentIndex < 0) {
    return { queue: [newItem], currentIndex: 0 };
  }

  let insertAt = currentIndex + 1;
  if (!playNext) {
    while (insertAt < queue.length && queue[insertAt].tier === 'USER_QUEUE') {
      insertAt += 1;
    }
  }

  const nextQueue = [...queue.slice(0, insertAt), newItem, ...queue.slice(insertAt)];
  return { queue: nextQueue, currentIndex };
}

/**
 * Ported from BitChord `QueueCoordinator.clearUserQueue`:
 * Clears only upcoming USER_QUEUE items, leaving CONTEXT and AUTOPLAY untouched.
 */
export function clearUpcomingUserQueue(
  queue: QueueItem[],
  currentIndex: number,
): QueueItem[] {
  if (queue.length === 0) return queue;
  return queue.filter((item, idx) => idx <= currentIndex || item.tier !== 'USER_QUEUE');
}

/**
 * Ported from BitChord `QueueCoordinator.consumePlayedUserQueue`:
 * Once playback returns to CONTEXT, prunes already-played USER_QUEUE entries ahead of currentIndex.
 */
export function consumePlayedUserQueue(
  queue: QueueItem[],
  currentIndex: number,
): { queue: QueueItem[]; currentIndex: number } {
  if (currentIndex <= 0 || currentIndex >= queue.length) {
    return { queue, currentIndex };
  }
  if (queue[currentIndex].tier !== 'CONTEXT') {
    return { queue, currentIndex };
  }

  let removedBeforeCurrent = 0;
  const filtered = queue.filter((item, idx) => {
    if (idx < currentIndex && item.tier === 'USER_QUEUE') {
      removedBeforeCurrent += 1;
      return false;
    }
    return true;
  });

  return {
    queue: filtered,
    currentIndex: currentIndex - removedBeforeCurrent,
  };
}
