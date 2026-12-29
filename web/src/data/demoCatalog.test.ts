import { describe, expect, it } from 'vitest';
import { DEMO_TRACKS, filterDemoTracks, formatPlaybackTime } from './demoCatalog';

describe('CasCade Try-App demo catalog & player helpers', () => {
  it('formats playback durations cleanly', () => {
    expect(formatPlaybackTime(0)).toBe('0:00');
    expect(formatPlaybackTime(48)).toBe('0:48');
    expect(formatPlaybackTime(125)).toBe('2:05');
  });

  it('filters demo tracks by language, mood, and search query', () => {
    const tamilTracks = filterDemoTracks(DEMO_TRACKS, '', 'Tamil');
    expect(tamilTracks.length).toBeGreaterThanOrEqual(3);
    expect(tamilTracks.every((t) => t.language === 'Tamil')).toBe(true);

    const searchMatches = filterDemoTracks(DEMO_TRACKS, 'Rahman', 'All');
    expect(searchMatches).toHaveLength(1);
    expect(searchMatches[0]?.id).toBe('sunlit-madras');

    const moodMatches = filterDemoTracks(DEMO_TRACKS, '', 'All', 'Midnight Lo-Fi');
    expect(moodMatches).toHaveLength(1);
    expect(moodMatches[0]?.id).toBe('rainy-yuvan');
  });
});
