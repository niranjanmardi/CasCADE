import { Disc3 } from 'lucide-react';

interface ArtworkCoverProps {
  src: string | null;
  alt: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  rounded?: 'xl' | 'full';
  spinning?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<ArtworkCoverProps['size']>, string> = {
  xs: 'h-10 w-10',
  sm: 'h-12 w-12',
  md: 'h-16 w-16',
  lg: 'h-36 w-36 sm:h-44 sm:w-44',
  xl: 'h-60 w-60 sm:h-72 sm:w-72',
};

export function ArtworkCover({
  src,
  alt,
  size = 'sm',
  rounded = 'xl',
  spinning = false,
  className = '',
}: ArtworkCoverProps) {
  const radiusClass = rounded === 'full' ? 'rounded-full' : size === 'xl' ? 'rounded-[32px]' : 'rounded-2xl';
  return (
    <div
      className={`relative shrink-0 overflow-hidden bg-gradient-to-br from-[#FF8A3D] via-[#FF5E3A] to-[#C83316] shadow-md ${SIZE_CLASSES[size]} ${radiusClass} ${className}`}
    >
      {src ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center">
          <Disc3
            className={`text-white/90 ${
              size === 'xl' ? 'h-20 w-20' : size === 'lg' ? 'h-12 w-12' : 'h-5 w-5'
            } ${spinning ? 'animate-spin' : ''}`}
            style={spinning ? { animationDuration: '7s' } : undefined}
          />
        </div>
      )}
    </div>
  );
}
