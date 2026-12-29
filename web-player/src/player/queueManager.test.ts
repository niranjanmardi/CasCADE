import { describe, expect, it } from 'vitest';
import {
  BACK_RESTARTS_AFTER_SEC,
  buildContextQueue,
  clearUpcomingUserQueue,
  consumePlayedUserQueue,
  createQueueEntry,
  dedupeAndCapTracks,
  insertUserQueueItem,
} from './queueManager';
import type { Track } from '@/types/music';

function makeTrack(id: string, title = `Track ${id}`, artist = `Artist ${id}`): Track {
  return {
    id,
    title,
    artist,
    album: 'Test Album',
    artworkUrl: null,
    streamUrl: `https://example.com/${id}.mp3`,
    durationSec: 180,
    source: 'audius',
  };
}

describe('queueManager (BitChord-ported queue rules)', () => {
  it('defines 10-second back-restart threshold', () => {
    expect(BACK_RESTARTS_AFTER_SEC).toBe(10);
  });

  it('deduplicates tracks by title/artist and caps per-artist repeats', () => {
    const t1 = makeTrack('1', 'Song A', 'Artist X');
    const t1Dup = makeTrack('2', 'song a', 'artist x');
    const t2 = makeTrack('3', 'Song B', 'Artist X');
    const t3 = makeTrack('4', 'Song C', 'Artist X');
    const t4 = makeTrack('5', 'Song D', 'Artist Y');

    const result = dedupeAndCapTracks([t1, t1Dup, t2, t3, t4], 2);
    expect(result.map((t) => t.id)).toEqual(['1', '3', '5']);
  });

  it('preserves upcoming USER_QUEUE items when switching context queue', () => {
    const existing = [
      createQueueEntry(makeTrack('1'), 'CONTEXT'),
      createQueueEntry(makeTrack('u1'), 'USER_QUEUE'),
      createQueueEntry(makeTrack('2'), 'CONTEXT'),
    ];
    const next = buildContextQueue(existing, 0, [makeTrack('a'), makeTrack('b')], 1);
    expect(next.currentIndex).toBe(1);
    expect(next.queue.map((q) => `${q.track.id}:${q.tier}`)).toEqual([
      'a:CONTEXT',
      'b:CONTEXT',
      'u1:USER_QUEUE',
    ]);
  });

  it('inserts Play Next immediately after current and Add to Queue after USER_QUEUE block', () => {
    const q0 = [createQueueEntry(makeTrack('1'), 'CONTEXT'), createQueueEntry(makeTrack('2'), 'CONTEXT')];
    const afterAdd = insertUserQueueItem(q0, 0, makeTrack('u1'), false);
    const afterAdd2 = insertUserQueueItem(afterAdd.queue, 0, makeTrack('u2'), false);
    const afterNext = insertUserQueueItem(afterAdd2.queue, 0, makeTrack('uNext'), true);

    expect(afterNext.queue.map((q) => q.track.id)).toEqual(['1', 'uNext', 'u1', 'u2', '2']);
  });

  it('clears only upcoming USER_QUEUE items and prunes consumed USER_QUEUE entries', () => {
    const q = [
      createQueueEntry(makeTrack('uOld'), 'USER_QUEUE'),
      createQueueEntry(makeTrack('c1'), 'CONTEXT'),
      createQueueEntry(makeTrack('uUpcoming'), 'USER_QUEUE'),
      createQueueEntry(makeTrack('c2'), 'CONTEXT'),
    ];
    const pruned = consumePlayedUserQueue(q, 1);
    expect(pruned.currentIndex).toBe(0);
    expect(pruned.queue.map((x) => x.track.id)).toEqual(['c1', 'uUpcoming', 'c2']);

    const cleared = clearUpcomingUserQueue(pruned.queue, pruned.currentIndex);
    expect(cleared.map((x) => x.track.id)).toEqual(['c1', 'c2']);
  });
});
