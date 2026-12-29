import { afterEach, describe, expect, it, vi } from 'vitest';
import { isSupportedAudioFile, parseTrackTitleAndArtist } from './localFilesService';
import {
  mapAudiusTrack,
  mapItunesTrack,
  parseLrc,
  searchCatalog,
  upgradeItunesArtwork,
} from './musicApi';

describe('musicApi & localFilesService', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('maps Audius and iTunes track responses accurately', () => {
    const aud = mapAudiusTrack({
      id: 'abc123',
      title: 'Liquid Sunrise',
      duration: 215,
      genre: 'Electronic',
      artwork: { '480x480': 'https://cdn.example/art.jpg' },
      user: { id: 'u1', name: 'Synth Creator' },
    });
    expect(aud.id).toBe('audius:abc123');
    expect(aud.streamUrl).toContain('/v1/tracks/abc123/stream');
    expect(aud.isPreview).toBe(false);

    const itunes = mapItunesTrack({
      trackId: 99,
      artistId: 12,
      collectionId: 44,
      trackName: 'Melody One',
      artistName: 'Composer',
      collectionName: 'OST',
      artworkUrl100: 'https://is1-ssl.mzstatic.com/image/100x100bb.jpg',
      previewUrl: 'https://audio-ssl.mzstatic.com/preview.m4a',
      primaryGenreName: 'Tamil',
    });
    expect(itunes?.id).toBe('itunes:99');
    expect(itunes?.artworkUrl).toBe('https://is1-ssl.mzstatic.com/image/600x600bb.jpg');
    expect(itunes?.isPreview).toBe(true);
    expect(upgradeItunesArtwork('https://x/100x100bb.jpg')).toBe('https://x/600x600bb.jpg');
  });

  it('parses synced LRC timestamps cleanly', () => {
    const lines = parseLrc('[00:05.50] First line\n[01:12.00] Second line\ninvalid');
    expect(lines).toEqual([
      { timeSec: 5.5, text: 'First line' },
      { timeSec: 72, text: 'Second line' },
    ]);
  });

  it('handles network disconnection gracefully during search', async () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    const res = await searchCatalog('Anirudh', 'all');
    expect(res.tracks).toEqual([]);
    expect(res.warnings.length).toBeGreaterThan(0);
  });

  it('parses local audio filenames and supported extensions', () => {
    expect(parseTrackTitleAndArtist('A.R. Rahman - New York Nagaram.mp3')).toEqual({
      artist: 'A.R. Rahman',
      title: 'New York Nagaram',
    });
    const mp3 = new File([''], 'song.mp3', { type: 'audio/mpeg' });
    const txt = new File([''], 'notes.txt', { type: 'text/plain' });
    expect(isSupportedAudioFile(mp3)).toBe(true);
    expect(isSupportedAudioFile(txt)).toBe(false);
  });
});
