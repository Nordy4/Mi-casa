/** Logo "Casa" (mismo dibujo que public/favicon.svg, con fondo verde oscuro). */
export function AppLogo({ className = 'size-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={`shrink-0 ${className}`} aria-hidden="true">
      <rect width="120" height="120" rx="28" fill="#13221b" />
      <path d="M30 58 L60 32 L90 58 M39 52 V86 H81 V52" fill="none" stroke="#5fd4a0" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="60" cy="68" r="7" fill="#5fd4a0" />
    </svg>
  );
}