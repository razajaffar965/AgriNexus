import type { LucideIcon } from 'lucide-react';
import { cn } from '@/utils/cn';

export function SectionHeading({
  icon: Icon,
  title,
  subtitle,
  className,
}: {
  icon?: LucideIcon;
  title: string;
  subtitle?: string;
  className?: string;
}) {
  return (
    <div className={cn('flex items-start gap-3', className)}>
      {Icon && (
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-50">
          <Icon className="h-4.5 w-4.5 text-primary-600" strokeWidth={2} />
        </span>
      )}
      <div>
        <h2 className="font-display text-lg font-semibold text-charcoal-900">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-0.5 text-sm leading-relaxed text-charcoal-500">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}
