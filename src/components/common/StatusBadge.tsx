import type { PredictionStatus } from '@/types';
import { cn } from '@/utils/cn';

const STATUS_CONFIG: Record<
  PredictionStatus,
  { label: string; classes: string; icon: string }
> = {
  recognized: {
    label: 'Recognized Disease',
    classes: 'bg-gold-100 text-gold-800 border-gold-300',
    icon: 'bug',
  },
  healthy: {
    label: 'Healthy Crop',
    classes: 'bg-leaf-100 text-leaf-800 border-leaf-300',
    icon: 'sprout',
  },
  low_confidence: {
    label: 'Low Confidence',
    classes: 'bg-gold-50 text-gold-700 border-gold-300',
    icon: 'help',
  },
  unknown: {
    label: 'Disease Not Recognized',
    classes: 'bg-charcoal-100 text-charcoal-700 border-charcoal-300',
    icon: 'help',
  },
  invalid_image: {
    label: 'Invalid Image',
    classes: 'bg-red-50 text-red-700 border-red-200',
    icon: 'x',
  },
  error: {
    label: 'Analysis Failed',
    classes: 'bg-red-50 text-red-700 border-red-200',
    icon: 'x',
  },
};

export function StatusBadge({
  status,
  label,
  className,
}: {
  status: PredictionStatus;
  label?: string;
  className?: string;
}) {
  const cfg = STATUS_CONFIG[status];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold',
        cfg.classes,
        className
      )}
    >
      {label ?? cfg.label}
    </span>
  );
}
