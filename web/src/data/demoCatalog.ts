export type DemoLanguage = 'All' | 'Tamil' | 'English' | 'Hindi' | 'Malayalam';
export type DemoThemeMode = 'light' | 'dark' | 'amoled';
export type EqPresetId = 'balanced' | 'bass' | 'vocal' | 'midnight';

export interface TimedLyricLine {
  timeSec: number;
  text: string;
}

export interface DemoArtist {
  id: string;
  name: string;
  role: string;
  language: Exclude<DemoLanguage, 'All'>;
  accentFrom: string;
  accentTo: string;
  initials: string;
  followers: string;
}

export interface DemoTrack {
  id: string;
  title: string;
  artist: string;
  artistId: string;
  album: string;
  language: Exclude<DemoLanguage, 'All'>;
  mood: string;
  durationSec: number;
  bpm: number;
  rootMidi: number;
  scaleIntervals: number[];
  coverFrom: string;
  coverVia: string;
  coverTo: string;
  hasVideo: boolean;
  videoCategory: 'Recommended' | 'Official' | 'From Artists' | 'Trending';
  lyrics: TimedLyricLine[];
}

export interface DemoPlaylist {
  id: string;
  name: string;
  subtitle: string;
  trackIds: string[];
}

export const EQ_PRESETS: Array<{
  id: EqPresetId;
  label: string;
  lowDb: number;
  midDb: number;
  highDb: number;
}> = [
  { id: 'balanced', label: 'Balanced', lowDb: 0, midDb: 0, highDb: 0 },
  { id: 'bass', label: 'Bass Boost', lowDb: 7, midDb: -1, highDb: 2 },
  { id: 'vocal', label: 'Vocal Clarity', lowDb: -2, midDb: 5, highDb: 3 },
  { id: 'midnight', label: 'Late Night', lowDb: 4, midDb: 1, highDb: -3 },
];

export const DEMO_ARTISTS: DemoArtist[] = [
  {
    id: 'ar-rahman',
    name: 'A.R. Rahman',
    role: 'Composer & Producer',
    language: 'Tamil',
    accentFrom: '#FF6B00',
    accentTo: '#FF3B30',
    initials: 'AR',
    followers: '18.4M listeners',
  },
  {
    id: 'anirudh',
    name: 'Anirudh Ravichander',
    role: 'Composer & Vocalist',
    language: 'Tamil',
    accentFrom: '#FF8A3D',
    accentTo: '#E11D48',
    initials: 'AN',
    followers: '15.2M listeners',
  },
  {
    id: 'yuvan',
    name: 'Yuvan Shankar Raja',
    role: 'Melodic Maestro',
    language: 'Tamil',
    accentFrom: '#F97316',
    accentTo: '#7C3AED',
    initials: 'YS',
    followers: '11.8M listeners',
  },
  {
    id: 'weeknd',
    name: 'Synth Horizon',
    role: 'Electronic & R&B',
    language: 'English',
    accentFrom: '#FB7185',
    accentTo: '#EA580C',
    initials: 'SH',
    followers: '9.4M listeners',
  },
  {
    id: 'arijit',
    name: 'Arijit Melodies',
    role: 'Acoustic & Film',
    language: 'Hindi',
    accentFrom: '#F59E0B',
    accentTo: '#DC2626',
    initials: 'AM',
    followers: '14.1M listeners',
  },
  {
    id: 'sushin',
    name: 'Sushin Atmosphere',
    role: 'Indie & Cinema Score',
    language: 'Malayalam',
    accentFrom: '#FB923C',
    accentTo: '#0EA5E9',
    initials: 'SA',
    followers: '5.6M listeners',
  },
];

export const DEMO_TRACKS: DemoTrack[] = [
  {
    id: 'sunlit-madras',
    title: 'Sunlit Marina Breeze',
    artist: 'A.R. Rahman',
    artistId: 'ar-rahman',
    album: 'Coastal Frequencies',
    language: 'Tamil',
    mood: 'Feel Good',
    durationSec: 48,
    bpm: 98,
    rootMidi: 60, // C4
    scaleIntervals: [0, 2, 4, 7, 9, 12],
    coverFrom: '#FF9A5A',
    coverVia: '#FF5E3A',
    coverTo: '#C83316',
    hasVideo: true,
    videoCategory: 'Recommended',
    lyrics: [
      { timeSec: 0, text: 'Golden light across the morning tide' },
      { timeSec: 8, text: 'Waves keep rhythm with the city hum' },
      { timeSec: 16, text: 'Warm breeze drifting through the glass' },
      { timeSec: 24, text: 'Every note feels closer than before' },
      { timeSec: 32, text: 'Sing the chorus while the skyline glows' },
      { timeSec: 40, text: 'CasCade carries every beat home' },
    ],
  },
  {
    id: 'neon-kuthu',
    title: 'Midnight Pulse Drive',
    artist: 'Anirudh Ravichander',
    artistId: 'anirudh',
    album: 'Nightshift Sessions',
    language: 'Tamil',
    mood: 'Workout Energy',
    durationSec: 44,
    bpm: 122,
    rootMidi: 62, // D4
    scaleIntervals: [0, 3, 5, 7, 10, 12],
    coverFrom: '#FF453A',
    coverVia: '#FF6B00',
    coverTo: '#9A1B12',
    hasVideo: true,
    videoCategory: 'Trending',
    lyrics: [
      { timeSec: 0, text: 'Engines hum under amber streetlamps' },
      { timeSec: 7, text: 'Bassline drops as the avenues open' },
      { timeSec: 15, text: 'Turn the volume up and catch the spark' },
      { timeSec: 23, text: 'No brakes on this midnight frequency' },
      { timeSec: 31, text: 'Lights blur past like liquid glass' },
      { timeSec: 38, text: 'Hold the tempo till the dawn breaks' },
    ],
  },
  {
    id: 'rainy-yuvan',
    title: 'Monsoon Velvet Echo',
    artist: 'Yuvan Shankar Raja',
    artistId: 'yuvan',
    album: 'Late Rain Diaries',
    language: 'Tamil',
    mood: 'Midnight Lo-Fi',
    durationSec: 52,
    bpm: 84,
    rootMidi: 57, // A3
    scaleIntervals: [0, 2, 3, 7, 8, 12],
    coverFrom: '#FB923C',
    coverVia: '#EC4899',
    coverTo: '#6D28D9',
    hasVideo: true,
    videoCategory: 'From Artists',
    lyrics: [
      { timeSec: 0, text: 'Raindrops tapping on the frosted pane' },
      { timeSec: 9, text: 'Soft keys lingering in quiet rooms' },
      { timeSec: 18, text: 'Memories replay in warm acoustic tone' },
      { timeSec: 27, text: 'Every chord slows down the rush of time' },
      { timeSec: 36, text: 'Stay a little longer in this melody' },
      { timeSec: 44, text: 'Fading softly into peaceful night' },
    ],
  },
  {
    id: 'glass-horizon',
    title: 'Amber Glass Horizon',
    artist: 'Synth Horizon',
    artistId: 'weeknd',
    album: 'Prism Echoes',
    language: 'English',
    mood: 'Chill Synth',
    durationSec: 46,
    bpm: 108,
    rootMidi: 65, // F4
    scaleIntervals: [0, 2, 4, 7, 9, 12],
    coverFrom: '#FDA4AF',
    coverVia: '#FF6B00',
    coverTo: '#BE123C',
    hasVideo: true,
    videoCategory: 'Official',
    lyrics: [
      { timeSec: 0, text: 'Refracted sunlight on a quiet shore' },
      { timeSec: 8, text: 'Floating chords in crystal stereo' },
      { timeSec: 16, text: 'Follow where the orange horizon bends' },
      { timeSec: 24, text: 'Weightless motion through the afternoon' },
      { timeSec: 32, text: 'Every pulse shimmers bright and clear' },
      { timeSec: 39, text: 'Lost inside the liquid glass glow' },
    ],
  },
  {
    id: 'saffron-acoustic',
    title: 'Saffron Evening Strings',
    artist: 'Arijit Melodies',
    artistId: 'arijit',
    album: 'Acoustic Courtyard',
    language: 'Hindi',
    mood: 'Acoustic',
    durationSec: 50,
    bpm: 90,
    rootMidi: 64, // E4
    scaleIntervals: [0, 2, 4, 7, 9, 12],
    coverFrom: '#FBBF24',
    coverVia: '#F97316',
    coverTo: '#B91C1C',
    hasVideo: false,
    videoCategory: 'Recommended',
    lyrics: [
      { timeSec: 0, text: 'Warm strings echoing through courtyard air' },
      { timeSec: 9, text: 'Lantern light across the marble steps' },
      { timeSec: 18, text: 'Gentle harmonies begin to rise' },
      { timeSec: 27, text: 'Carrying a story in every breath' },
      { timeSec: 36, text: 'Peaceful resonance beneath the stars' },
      { timeSec: 43, text: 'Stillness lingers on the final chord' },
    ],
  },
  {
    id: 'backwater-mist',
    title: 'Emerald Mist Prelude',
    artist: 'Sushin Atmosphere',
    artistId: 'sushin',
    album: 'Southern Drift',
    language: 'Malayalam',
    mood: 'Focus & Study',
    durationSec: 48,
    bpm: 94,
    rootMidi: 59, // B3
    scaleIntervals: [0, 2, 3, 7, 10, 12],
    coverFrom: '#FB923C',
    coverVia: '#0EA5E9',
    coverTo: '#1E3A8A',
    hasVideo: true,
    videoCategory: 'Official',
    lyrics: [
      { timeSec: 0, text: 'Morning fog above calm backwaters' },
      { timeSec: 8, text: 'Ripples carry subtle synth textures' },
      { timeSec: 16, text: 'Clear focus with every steady pulse' },
      { timeSec: 24, text: 'Breathe in rhythm with the gentle breeze' },
      { timeSec: 33, text: 'Open skies and effortless flow' },
      { timeSec: 41, text: 'Drifting smoothly through the day' },
    ],
  },
];

export const INITIAL_PLAYLISTS: DemoPlaylist[] = [
  {
    id: 'morning-glass',
    name: 'Signature Morning Mix',
    subtitle: 'Warm sunlit grooves',
    trackIds: ['sunlit-madras', 'glass-horizon', 'saffron-acoustic'],
  },
  {
    id: 'late-night-drive',
    name: 'Midnight Glass Drive',
    subtitle: 'Deep bass & lo-fi echoes',
    trackIds: ['neon-kuthu', 'rainy-yuvan', 'backwater-mist'],
  },
];

export const EXPLORE_MOODS = [
  { id: 'Feel Good', label: 'Feel Good', gradient: 'from-[#FF9F5A] to-[#FF3B30]' },
  { id: 'Workout Energy', label: 'Workout Energy', gradient: 'from-[#FF453A] to-[#C83316]' },
  { id: 'Midnight Lo-Fi', label: 'Midnight Lo-Fi', gradient: 'from-[#F97316] to-[#7C3AED]' },
  { id: 'Chill Synth', label: 'Chill Synth', gradient: 'from-[#FB7185] to-[#FF6B00]' },
  { id: 'Acoustic', label: 'Acoustic', gradient: 'from-[#FBBF24] to-[#EA580C]' },
  { id: 'Focus & Study', label: 'Focus & Study', gradient: 'from-[#FB923C] to-[#0EA5E9]' },
];

export function formatPlaybackTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function filterDemoTracks(
  tracks: DemoTrack[],
  query: string,
  language: DemoLanguage,
  moodFilter?: string | null,
): DemoTrack[] {
  const q = query.trim().toLowerCase();
  return tracks.filter((track) => {
    if (language !== 'All' && track.language !== language) return false;
    if (moodFilter && track.mood !== moodFilter) return false;
    if (!q) return true;
    return (
      track.title.toLowerCase().includes(q) ||
      track.artist.toLowerCase().includes(q) ||
      track.album.toLowerCase().includes(q) ||
      track.mood.toLowerCase().includes(q) ||
      track.language.toLowerCase().includes(q)
    );
  });
}
