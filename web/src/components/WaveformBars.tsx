interface WaveformBarsProps {
  compact?: boolean;
  className?: string;
}

const DEFAULT_HEIGHTS = [14, 24, 38, 48, 34, 22, 12];
const COMPACT_HEIGHTS = [9, 16, 22, 17, 11];

export function WaveformBars({ compact = false, className = '' }: WaveformBarsProps) {
  const bars = compact ? COMPACT_HEIGHTS : DEFAULT_HEIGHTS;
  return (
    <div className={`inline-flex items-center gap-[4px] ${className}`} aria-hidden="true">
      {bars.map((height, idx) => (
        <span
          key={idx}
          className="animate-wave-bar block rounded-full bg-gradient-to-b from-[#DDD6FE] via-[#8B5CF6] to-[#6D28D9]"
          style={{
            width: compact ? 3 : 4.5,
            height,
            animationDelay: `${idx * 110}ms`,
          }}
        />
      ))}
    </div>
  );
}
