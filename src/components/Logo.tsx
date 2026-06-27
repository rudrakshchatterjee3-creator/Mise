interface LogoProps {
  size?: number;
  className?: string;
}

/**
 * The jar: a glass jar catching steam, the same shape mise en place asks
 * you to set out before you cook. Doubles as favicon.svg (kept in sync).
 */
export function LogoMark({ size = 28, className = "" }: LogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M24 17c1.5-2 3-3 3-5M32 17c1.5-2.5 2.5-4 1.5-6.5M40 17c1.5-2 3-3 3-5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
        opacity="0.55"
      />
      <rect
        x="19"
        y="18"
        width="26"
        height="10"
        rx="3"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
      />
      <path
        d="M17 27h30l-2.4 22.4a4 4 0 0 1-4 3.6H23.4a4 4 0 0 1-4-3.6L17 27Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path d="M19 36h26" stroke="currentColor" strokeWidth="2" opacity="0.4" />
    </svg>
  );
}

export function Logo({ size = 22, className = "" }: LogoProps) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <LogoMark size={size} className="text-accent" />
      <span className="font-display text-lg font-semibold tracking-tight text-ink">Mise</span>
    </div>
  );
}
