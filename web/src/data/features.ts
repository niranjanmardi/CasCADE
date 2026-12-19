export interface FeatureShowcaseItem {
  id: string;
  label: string;
  headline: string;
  summary: string;
  highlights: string[];
  accent: string;
}

export const FEATURE_SHOWCASE: FeatureShowcaseItem[] = [
  {
    id: 'home',
    label: 'Home',
    headline: 'Dynamic Bento Music Feed',
    summary:
      'Every pull-to-refresh preserves your chosen artists and music languages while laying out hero posters, asymmetric trios, dual albums, and compact track stacks.',
    highlights: [
      'Large Recommended For You hero artwork',
      'No repetitive identical cards — dynamic Bento shapes',
      'Android back-to-top scroll restoration',
    ],
    accent: 'from-orange-500 to-red-600',
  },
  {
    id: 'explore',
    label: 'Explore',
    headline: 'Moods, Genres & Trending Drops',
    summary:
      'Dive into mood-curated playlists, Tamil & multilingual releases, and new music collections without leaving your signature glass aesthetic.',
    highlights: [
      'Language-aware shelf discovery',
      'Quick mood and genre browsing',
      'Smooth transitions with frosted navigation',
    ],
    accent: 'from-amber-500 to-orange-600',
  },
  {
    id: 'artists',
    label: 'Artists',
    headline: 'Your Favourite & Matched Artists',
    summary:
      'A dedicated destination built around the composers and vocalists you love — Anirudh, A.R. Rahman, Yuvan, Santhosh Narayanan, and more.',
    highlights: [
      'Circular artist portraits & instant artist detail pages',
      'Editable favourite artists & language preference chips',
      'Curated collections and artist-led track recommendations',
    ],
    accent: 'from-red-500 to-rose-600',
  },
  {
    id: 'videos',
    label: 'Videos',
    headline: 'Official Music Videos & Visuals',
    summary:
      'Dedicated video discovery across Recommended, Official Videos, From Artists, and Trending categories with independent video playback handling.',
    highlights: [
      '16:9 high-resolution video thumbnails',
      'Infinite scroll pagination & category filters',
      'Keeps video playback separate from music-only mode',
    ],
    accent: 'from-orange-600 to-red-700',
  },
  {
    id: 'library',
    label: 'Library',
    headline: 'Saved Songs, Playlists & Downloads',
    summary:
      'Keep playlists, favourites, listening history, downloaded albums, and local music folders organized under fast responsive access.',
    highlights: [
      'Local profile data stays private on your phone',
      'Quick filters and local music playback support',
      'Liquid Glass home-screen widget sync',
    ],
    accent: 'from-rose-500 to-red-600',
  },
  {
    id: 'wrapped',
    label: 'CasCade Wrapped',
    headline: 'Listening Insights & Music Age',
    summary:
      'Track qualified listening minutes, top eras, language mix, and a stable Music Age calculated strictly from your real listening activity.',
    highlights: [
      'Accurate Listening Age stored locally',
      'Visual story cards & chapter breakdowns',
      'Multi-language insights including Tamil & regional music',
    ],
    accent: 'from-amber-600 to-red-600',
  },
];

export interface RoadmapItem {
  title: string;
  description: string;
  status: 'Released' | 'In Development' | 'Planned';
  target: string;
}

export const ROADMAP_ITEMS: RoadmapItem[] = [
  {
    title: 'CasCade v1.5.0 Bento UI, Artists & Videos',
    description:
      'Personalized animated launch reveal, dynamic Bento Home layout, dedicated Artists and Videos bottom tabs, and top-bar Search.',
    status: 'Released',
    target: 'v1.5.0',
  },
  {
    title: 'Official Web Download Center & Community Reviews',
    description:
      'Real D1-backed download analytics, moderated user reviews, bug reporting, and SHA-256 verification portal.',
    status: 'In Development',
    target: 'CasCade Official Web',
  },
  {
    title: 'Adaptive Tablet & Multi-Architecture Builds',
    description:
      'Broader device-architecture verification alongside ongoing listening-insight refinements for CasCade Wrapped.',
    status: 'Planned',
    target: 'Future Release',
  },
];

export const FAQ_ITEMS = [
  {
    question: 'What is CasCade?',
    answer:
      'CasCade is a personalized Android music streaming and discovery application created by Niranjan V. It brings dynamic Bento home recommendations, favourite artist hubs, music videos, saved library management, and CasCade Wrapped together.',
  },
  {
    question: 'Is CasCade free?',
    answer:
      'Yes. CasCade is completely free to download and use without paid tiers or mandatory remote account sign-in.',
  },
  {
    question: 'How can I download the app?',
    answer:
      'Click Download CasCade in the Download Center below to get the signed ARM64 APK directly, or scan the mobile QR code from your phone.',
  },
  {
    question: 'How do I install the APK?',
    answer:
      'Open the downloaded CasCade-v1.5.0-ARM64.apk file on your Android device. When prompted, allow "Install unknown apps" for your browser or file manager, then follow the Android installer prompt.',
  },
  {
    question: 'Which devices are supported?',
    answer:
      'The current v1.5.0 release targets Android devices using the ARM64 (arm64-v8a) architecture, which covers virtually all modern Android smartphones.',
  },
  {
    question: 'How can I report bugs?',
    answer:
      'Use the Report a Bug form in the Community Feedback section on this page with the issue category, app version, and a short description.',
  },
  {
    question: 'How can I submit reviews?',
    answer:
      'Scroll to the User Reviews section, select a 1 to 5 star rating, enter your display name, review title, and feedback, and submit. New reviews enter moderator approval before going live.',
  },
  {
    question: 'Where can I find new releases?',
    answer:
      'Every new CasCade version, checksum, and release note is published in the Official APK Download Center and synced with our GitHub Releases page.',
  },
  {
    question: 'How can I suggest features?',
    answer:
      'Switch to the Suggest Feature tab inside Community Feedback to send feature ideas directly to the developer dashboard.',
  },
] as const;
