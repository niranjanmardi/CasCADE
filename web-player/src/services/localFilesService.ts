import type { Track } from '@/types/music';

const AUDIO_EXTENSIONS = new Set(['mp3', 'm4a', 'wav', 'flac', 'ogg', 'opus', 'aac', 'webm']);

export function parseTrackTitleAndArtist(filename: string): { title: string; artist: string } {
  const withoutExt = filename.replace(/\.[^/.]+$/, '').trim();
  const parts = withoutExt.split(/\s+-\s+/);
  if (parts.length >= 2) {
    return {
      artist: parts[0].trim() || 'Local Artist',
      title: parts.slice(1).join(' - ').trim() || withoutExt,
    };
  }
  return {
    title: withoutExt || 'Local Audio Track',
    artist: 'Local Device File',
  };
}

export function isSupportedAudioFile(file: File): boolean {
  if (file.type.startsWith('audio/')) return true;
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  return AUDIO_EXTENSIONS.has(ext);
}

export function importLocalAudioFiles(files: FileList | File[]): Track[] {
  const list = Array.from(files).filter(isSupportedAudioFile);
  return list.map((file, idx) => {
    const { title, artist } = parseTrackTitleAndArtist(file.name);
    const objectUrl = URL.createObjectURL(file);
    return {
      id: `local:${file.name}:${file.size}:${file.lastModified}:${idx}`,
      title,
      artist,
      album: 'Local Audio Library',
      artworkUrl: null,
      streamUrl: objectUrl,
      durationSec: 0,
      genre: 'Local File',
      source: 'local',
      isPreview: false,
    };
  });
}
