import {
  BarChart3,
  Compass,
  Film,
  Globe2,
  Library,
  ListMusic,
  Sparkles,
  Users,
} from 'lucide-react';
import { GlassCard } from '@/components/GlassCard';

const ABOUT_HIGHLIGHTS = [
  {
    icon: Sparkles,
    title: 'Personalized Music Discovery',
    description:
      'Every refresh keeps your selected favourites intact while rotating hero posters, trios, and banners.',
  },
  {
    icon: Users,
    title: 'Artist Recommendations',
    description:
      'Browse dedicated circular artist hubs, collections, and songs matched to the artists you pick.',
  },
  {
    icon: Globe2,
    title: 'Language-Based Discovery',
    description:
      'Tune recommendations across Tamil, English, Hindi, Malayalam, Telugu, Kannada, and more.',
  },
  {
    icon: Film,
    title: 'Music Videos',
    description:
      'Watch official videos and artist visual drops in a dedicated widescreen tab separate from audio mode.',
  },
  {
    icon: Library,
    title: 'Music Library',
    description:
      'Keep saved songs, favourites, downloaded albums, and device audio organized offline and locally.',
  },
  {
    icon: ListMusic,
    title: 'Playlist Exploration',
    description:
      'Browse curated mixes, mood collections, and release albums with clean glass chrome.',
  },
  {
    icon: BarChart3,
    title: 'Listening Statistics',
    description:
      'Count actual playback time locally without sending personal listening data to remote trackers.',
  },
  {
    icon: Compass,
    title: 'CasCade Wrapped',
    description:
      'Reveal your top artists, language mix, favourite music era, and calculated Music Age.',
  },
];

export function AboutSection() {
  return (
    <section id="about" className="px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-10">
        <div className="max-w-3xl space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-[#E52325]">
            About CasCade
          </span>
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-zinc-950 sm:text-4xl">
            Music, artists, playlists, and videos — unified around your taste.
          </h2>
          <p className="text-base leading-relaxed text-zinc-600 sm:text-lg">
            CasCade is a personalized Android music streaming and discovery application designed to keep your
            listening private, responsive, and visually expressive.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {ABOUT_HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <GlassCard key={item.title} className="p-6 transition hover:-translate-y-0.5">
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FF8A00]/20 to-[#E52325]/20 text-[#E52325]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-display text-base font-bold text-zinc-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600">{item.description}</p>
              </GlassCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
