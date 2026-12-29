interface CasCadeLogoProps {
  compact?: boolean;
  className?: string;
}

export function CasCadeLogo({ compact = false, className = '' }: CasCadeLogoProps) {
  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <span
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF8A3D] via-[#FF6B00] to-[#FF3B30] shadow-md shadow-orange-500/25"
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className="h-4.5 w-4.5 fill-white">
          <rect x="3" y="9" width="2.4" height="6" rx="1.2" opacity="0.82" />
          <rect x="7" y="6" width="2.4" height="12" rx="1.2" opacity="0.92" />
          <rect x="11" y="3" width="2.4" height="18" rx="1.2" />
          <rect x="15" y="7" width="2.4" height="10" rx="1.2" opacity="0.92" />
          <rect x="19" y="10" width="2.4" height="4" rx="1.2" opacity="0.82" />
        </svg>
      </span>
      {!compact ? (
        <span className="font-display text-lg font-extrabold tracking-tight text-[var(--cc-ink)]">
          Cas<span className="text-[#FF6B00]">Cade</span>
        </span>
      ) : null}
    </div>
  );
}
