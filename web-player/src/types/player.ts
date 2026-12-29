import type { Track } from './music';

export type QueueTier = 'USER_QUEUE' | 'CONTEXT' | 'AUTOPLAY';

export interface QueueItem {
  entryId: string;
  tier: QueueTier;
  track: Track;
}

export type RepeatMode = 'off' | 'all' | 'one';

export type EqPresetId = 'balanced' | 'bass' | 'vocal' | 'midnight';

export type ThemeMode = 'light' | 'dark';

export interface PersistedPlayerSession {
  queue: QueueItem[];
  currentIndex: number;
  positionSec: number;
  volume: number;
  muted: boolean;
  repeatMode: RepeatMode;
  shuffle: boolean;
  eqPreset: EqPresetId;
}
