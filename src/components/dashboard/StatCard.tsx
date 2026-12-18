import type { LucideIcon } from 'lucide-react';
import { cn } from '@/utils/cn';

export function StatCard({
  icon: Icon,
  label,
  value,
  accent = 'primary',
  hint,
}: {
  icon: LucideIcon;
  label: string;
  value: number | string;
  accent?: 'primary' | 'leaf' | 'gold' | 'charcoal';
  hint?: string;
}) {
  const accents = {
    primary: 'bg-primary-50 text-primary-600',
    leaf: 'bg-leaf-50 text-leaf-600',
    gold: 'bg-gold-50 text-gold-600',
    charcoal: 'bg-charcoal-100 text-charcoal-500',
  } as const;

  return (
    <div className="card p-5 transition-shadow duration-200 hover:shadow-card-hover">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[13px] font-medium text-charcoal-500">{label}</p>
          <p className="mt-2 font-display text-3xl font-semibold text-charcoal-900">
            {value}
          </p>
          {hint && <p className="mt-1 text-xs text-charcoal-400">{hint}</p>}
        </div>
        <span
          className={cn(
            'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl',
            accents[accent]
          )}
        >
          <Icon className="h-5 w-5" />
        </span>
      </div>
    </div>
  );
}
