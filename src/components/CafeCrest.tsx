interface CafeCrestProps {
  className?: string;
  dashedRing?: boolean;
  ariaLabel?: string;
}

export function CafeCrest({
  className = 'w-10 h-10 shrink-0',
  dashedRing = false,
  ariaLabel = 'Cafe #9 Official Logo',
}: CafeCrestProps) {
  return (
    <div
      className={`relative inline-flex items-center justify-center overflow-hidden rounded-full ${
        dashedRing ? 'border-2 border-secondary shadow-[0_0_24px_rgba(245,196,0,0.3)]' : ''
      } ${className}`}
      role="img"
      aria-label={ariaLabel}
    >
      <img
        src="/assets/aistudio/logo_499b0c36.jpg"
        alt="Cafe #9 Logo"
        className="w-full h-full object-cover"
      />
    </div>
  );
}
