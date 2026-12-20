export interface ScreenshotSpec {
  id: string;
  title: string;
  category: string;
  description: string;
  src: string;
}

export const APP_SCREENSHOTS: ScreenshotSpec[] = [
  {
    id: 'home',
    title: 'Dynamic Bento Home',
    category: 'Home Feed',
    description: 'Signature Light Theme with hero artwork, artist circles, and translucent Liquid Glass navigation.',
    src: '/screenshots/home.png',
  },
  {
    id: 'home-playing',
    title: 'Frosted Mini-Player',
    category: 'Now Playing',
    description: 'Floating backdrop-sampled mini-player layered right above the glass bottom tab bar.',
    src: '/screenshots/home_playing.png',
  },
  {
    id: 'artists',
    title: 'Personalized Artists',
    category: 'Artists',
    description: 'Favourite and language-matched artists sorted around Tamil and your custom picks.',
    src: '/screenshots/artists.png',
  },
  {
    id: 'explore',
    title: 'Explore Moods & Genres',
    category: 'Explore',
    description: 'Rich mood and genre tiles scrolling cleanly behind frosted glass navigation bars.',
    src: '/screenshots/explore.png',
  },
  {
    id: 'videos',
    title: 'Dedicated Videos Tab',
    category: 'Music Videos',
    description: 'Recommended, Official Videos, From Artists, and Trending video feeds in 16:9 cards.',
    src: '/screenshots/videos.png',
  },
  {
    id: 'library',
    title: 'Library & Offline Folders',
    category: 'Library',
    description: 'Access Downloads, Local Music, playlists, and quick library navigation.',
    src: '/screenshots/library.png',
  },
  {
    id: 'settings',
    title: 'Organized Settings',
    category: 'Customization',
    description: 'Seamless warm Light gradient covering every setting without dark patches.',
    src: '/screenshots/settings.png',
  },
  {
    id: 'startup',
    title: 'First-Time Onboarding',
    category: 'Onboarding',
    description: 'Animated first-launch welcome flow with CasCade waveform branding.',
    src: '/screenshots/startup.png',
  },
];
