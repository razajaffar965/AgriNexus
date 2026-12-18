import { cn } from '@/utils/cn';

interface LogoProps {
  className?: string;
  showText?: boolean;
}

export function Logo({ className, showText = true }: LogoProps) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <svg
        viewBox="0 0 64 64"
        className="h-9 w-9 shrink-0"
        role="img"
        aria-label="AgriNexus logo"
      >
        <rect width="64" height="64" rx="14" className="fill-primary-900" />
        <g fill="none" strokeLinecap="round" strokeWidth="4.5">
          <path d="M32 52V26" className="stroke-leaf-400" />
          <path
            d="M32 36c-1-8-6-13-14-14 1 8 6 13 14 14z"
            className="fill-leaf-400"
            stroke="none"
          />
          <path
            d="M32 28c1-8 6-13 14-14-1 8-6 13-14 14z"
            className="fill-gold-400"
            stroke="none"
          />
        </g>
      </svg>
      {showText && (
        <span className="font-display text-xl font-semibold tracking-tight text-charcoal-900">
          Agri<span className="text-primary-600">Nexus</span>
        </span>
      )}
    </span>
  );
}
