import { Link } from 'react-router';
import { ArtworkCover } from './ArtworkCover';

interface MediaCardProps {
  to: string;
  title: string;
  subtitle: string;
  artworkUrl: string | null;
  circular?: boolean;
  badge?: string;
}

export function MediaCard({
  to,
  title,
  subtitle,
  artworkUrl,
  circular = false,
  badge,
}: MediaCardProps) {
  return (
    <Link
      to={to}
      className="glass-surface group flex flex-col gap-3 rounded-[24px] p-3.5 transition-all duration-300 hover:-translate-y-1 hover:border-[#FF6B00]/45"
    >
      <div className="relative flex justify-center">
        <ArtworkCover
          src={artworkUrl}
          alt={title}
          size="lg"
          rounded={circular ? 'full' : 'xl'}
          className="!h-auto !w-full aspect-square group-hover:scale-[1.02] transition-transform duration-300"
        />
        {badge ? (
          <span className="glass-strong absolute right-2 top-2 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#FF6B00]">
            {badge}
          </span>
        ) : null}
      </div>
      <div className={circular ? 'text-center' : 'text-left'}>
        <div className="truncate font-display text-sm font-bold text-[var(--cc-ink)] group-hover:text-[#FF6B00]">
          {title}
        </div>
        <div className="mt-0.5 truncate text-xs text-[var(--cc-muted)]">{subtitle}</div>
      </div>
    </Link>
  );
}
