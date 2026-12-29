export type TrackSourceKind = 'audius' | 'itunes' | 'local';

export interface Track {
  id: string;
  title: string;
  artist: string;
  artistId?: string;
  album: string;
  albumId?: string;
  artworkUrl: string | null;
  streamUrl: string;
  durationSec: number;
  genre?: string;
  source: TrackSourceKind;
  isPreview?: boolean;
}

export interface ArtistSummary {
  id: string;
  name: string;
  subtitle?: string;
  artworkUrl: string | null;
  source: Exclude<TrackSourceKind, 'local'>;
}

export interface AlbumSummary {
  id: string;
  title: string;
  artist: string;
  artistId?: string;
  artworkUrl: string | null;
  year?: string;
  genre?: string;
  source: Exclude<TrackSourceKind, 'local'>;
}

export interface LyricLine {
  timeSec: number;
  text: string;
}

export interface LyricsData {
  synced: LyricLine[];
  plain: string | null;
  sourceLabel: string;
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  tracks: Track[];
  createdAt: number;
  updatedAt: number;
}
