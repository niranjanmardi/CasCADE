import { Disc3 } from 'lucide-react';
import type { DemoTrack } from '@/data/demoCatalog';

interface TryAppArtworkProps {
  track: DemoTrack;
  isPlaying?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function TryAppArtwork({
  track,
  isPlaying = false,
  size = 'md',
  className = '',
}: TryAppArtworkProps) {
  const sizeClass =
    size === 'sm'
      ? 'h-11 w-11 rounded-xl'
      : size === 'lg'
        ? 'h-44 w-44 rounded-[28px] sm:h-48 sm:w-48'
        : 'h-14 w-14 rounded-2xl';

  return (
    <div
      className={`relative shrink-0 overflow-hidden shadow-md ${sizeClass} ${className}`}
      style={{
        background: `linear-gradient(135deg, ${track.coverFrom} 0%, ${track.coverVia} 55%, ${track.coverTo} 100%)`,
      }}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_20%,rgba(255,255,255,0.45),transparent_55%)]" />
      <div className="relative flex h-full w-full items-center justify-center">
        <Disc3
          className={`text-white/90 drop-shadow ${
            size === 'lg' ? 'h-16 w-16' : size === 'sm' ? 'h-5 w-5' : 'h-6 w-6'
          } ${isPlaying ? 'animate-spin' : ''}`}
          style={isPlaying ? { animationDuration: '6s' } : undefined}
        />
      </div>
    </div>
  );
}
