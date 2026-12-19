interface WaveformBarsProps {
  compact?: boolean;
  className?: string;
}

const DEFAULT_HEIGHTS = [16, 28, 42, 54, 38, 26, 14];
const COMPACT_HEIGHTS = [10, 18, 26, 20, 12];

export function WaveformBars({ compact = false, className = '' }: WaveformBarsProps) {
  const bars = compact ? COMPACT_HEIGHTS : DEFAULT_HEIGHTS;
  return (
    <div
      className={`inline-flex items-center gap-[4px] ${className}`}
      aria-hidden="true"
    >
      {bars.map((height, idx) => (
        <span
          key={idx}
          className="animate-wave-bar block rounded-full bg-gradient-to-b from-[#FF9500] via-[#FF3B30] to-[#D62828]"
          style={{
            width: compact ? 3.5 : 5,
            height,
            animationDelay: `${idx * 110}ms`,
          }}
        />
      ))}
    </div>
  );
}
