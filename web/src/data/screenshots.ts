export interface ScreenshotSpec {
  id: string;
  title: string;
  category: string;
  description: string;
  src: string;
}

export const APP_SCREENSHOTS: ScreenshotSpec[] = [
  {
    id: 'splash',
    title: 'Splash Screen',
    category: 'Launch',
    description: 'Signature white, orange, and red gradient canvas with CasCade waveform identity.',
    src: '/screenshots/splash.png',
  },
  {
    id: 'startup',
    title: 'Personalized Startup Animation',
    category: 'Personalization',
    description: 'Staggered reveal of your saved display name, Listening Age, selected artists, and languages.',
    src: '/screenshots/startup.png',
  },
  {
    id: 'home',
    title: 'Dynamic Bento Home',
    category: 'Discovery',
    description: 'Continuous vertical Bento feed combining hero posters, trios, artist circles, and wide banners.',
    src: '/screenshots/home.png',
  },
  {
    id: 'explore',
    title: 'Explore',
    category: 'Catalog',
    description: 'Moods, genres, and trending collections tuned to your listening preferences.',
    src: '/screenshots/explore.png',
  },
  {
    id: 'artists',
    title: 'Artists',
    category: 'Artists',
    description: 'Circular artist portraits, language chips, favourite collections, and artist tracks.',
    src: '/screenshots/artists.png',
  },
  {
    id: 'videos',
    title: 'Videos',
    category: 'Visual Music',
    description: 'Dedicated music videos feed with widescreen artwork, categories, and video playback mode.',
    src: '/screenshots/videos.png',
  },
  {
    id: 'library',
    title: 'Library',
    category: 'Offline & Saved',
    description: 'Saved songs, playlists, downloaded releases, and local device audio in one place.',
    src: '/screenshots/library.png',
  },
  {
    id: 'settings',
    title: 'Settings',
    category: 'Customization',
    description: 'Signature Light, Dark, AMOLED, and System appearance along with audio and language controls.',
    src: '/screenshots/settings.png',
  },
  {
    id: 'wrapped',
    title: 'CasCade Wrapped',
    category: 'Insights',
    description: 'Personal listening timeline, top artists, language mix, and Music Age breakdown.',
    src: '/screenshots/wrapped.png',
  },
];
