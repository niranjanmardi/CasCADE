export interface FeatureShowcaseItem {
  id: string;
  label: string;
  headline: string;
  summary: string;
  highlights: string[];
}

export const FEATURE_SHOWCASE: FeatureShowcaseItem[] = [
  {
    id: 'home',
    label: 'Home Feed',
    headline: 'Dynamic Bento Music Discovery',
    summary:
      'A continuous vertical Bento feed built around large hero artwork, asymmetric album grids, circular artist portraits, and quick-play rows that keep your chosen artists and music languages consistent across refreshes.',
    highlights: [
      'Large Recommended For You hero cards with instant Play',
      'Elastic CasCade pull-to-refresh gesture without losing personalization',
      'Physical back button smoothly returns to the top of Home',
    ],
  },
  {
    id: 'artists',
    label: 'Artists & Albums',
    headline: 'Dedicated Artists, Albums & Playlists',
    summary:
      'Browse your favourite composers and vocalists, discover language-matched artists, and open full album, playlist, and artist detail pages tailored to Tamil, English, Hindi, and regional catalogues.',
    highlights: [
      'Dedicated Artists destination in 5-tab navigation',
      'Multi-language music filter controls with local privacy',
      'Direct access to artist collections and top tracks',
    ],
  },
  {
    id: 'videos',
    label: 'Videos',
    headline: 'Music Video Discovery & Separation',
    summary:
      'Dedicated Videos tab organized into Recommended, Official Videos, From Artists, and Trending with high-resolution thumbnails and separate audio-only / video playback handling.',
    highlights: [
      '16:9 visual cards with instant video playback',
      'Category chips & continuous pagination',
      'Switches cleanly between video and audio versions',
    ],
  },
  {
    id: 'player',
    label: 'Player & Library',
    headline: 'Responsive Playback, Queue & Local Library',
    summary:
      'Control Media3 / ExoPlayer playback from the frosted floating mini-player, full-screen Now Playing view, queue controls, downloads, and local on-device music folders.',
    highlights: [
      'Synchronized lyrics, 7-band equalizer & sleep timer',
      'Play next, add to queue, playlists & local favourites',
      'ListenBrainz / Last.fm scrobbling & CasCade Wrapped insights',
    ],
  },
  {
    id: 'appearance',
    label: 'Liquid Glass',
    headline: 'Signature Light Theme & Liquid Glass',
    summary:
      'Warm white-to-peach Signature Light appearance enabled by default alongside real backdrop-sampled frosted navigation bars, plus Dark, AMOLED, and System theme modes.',
    highlights: [
      'Light Theme & Liquid Glass active out of the box',
      'Four clean theme options: Light, Dark, AMOLED, System',
      '13 cleanly organized Settings categories + translucent home widget',
    ],
  },
];
