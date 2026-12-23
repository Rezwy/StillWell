export function StillWellLogo({
  compact = false,
  className = "",
}: {
  compact?: boolean;
  className?: string;
}) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        width="28"
        height="28"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Outer S+W continuous ribbon matching logo-final-warm-terracotta.jpg */}
        <path
          d="M14 34C14 19.6 22.1 10 32 10C41.9 10 50 19.6 50 32C50 40.2 44.8 46.8 38.6 46.8C35.2 46.8 33.1 44.7 32 42.1C30.9 44.7 28.8 46.8 25.4 46.8C19.2 46.8 14 41.2 14 34Z"
          stroke="#1C1917"
          strokeWidth="6.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M21 31C21 39.2 26.2 45.8 32 45.8C37.8 45.8 43 39.2 43 31"
          stroke="#FFFFFF"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M19 36.2C19 42.8 23.2 48.2 27.9 48.2C30.4 48.2 31.6 46.6 32 44.6C32.4 46.6 33.6 48.2 36.1 48.2C40.8 48.2 45 42.8 45 36.2"
          stroke="#1C1917"
          strokeWidth="5.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Warm terracotta droplet */}
        <path
          d="M32 20.5C32 20.5 25.5 28.2 25.5 32.8C25.5 36.4 28.4 39.3 32 39.3C35.6 39.3 38.5 36.4 38.5 32.8C38.5 28.2 32 20.5 32 20.5Z"
          fill="#C2410C"
        />
      </svg>
      {!compact && (
        <span className="font-display text-xl font-semibold tracking-tight text-stone-900">
          StillWell
        </span>
      )}
    </span>
  );
}
