interface FairmarkLogoProps {
  className?: string;
}

/**
 * Renders the official Fairmark brand wordmark and slogan logo asset
 * with preserved aspect ratio and transparent background.
 */
export function FairmarkLogo({ className = 'h-10 sm:h-12 w-auto' }: FairmarkLogoProps) {
  return (
    <img
      src="/assets/fairmark-logo.png"
      alt="Fairmark"
      width={3200}
      height={2432}
      className={`object-contain select-none shrink-0 ${className}`}
    />
  );
}
