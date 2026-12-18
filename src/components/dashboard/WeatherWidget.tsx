import { CloudOff, Droplets, Thermometer, Umbrella, Gauge } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import type { LucideIcon } from 'lucide-react';

interface Row {
  icon: LucideIcon;
  label: string;
  value: string;
}

export function WeatherWidget() {
  const { t } = useLanguage();

  const rows: Row[] = [
    { icon: Thermometer, label: 'Temperature', value: '—' },
    { icon: Droplets, label: 'Humidity', value: '—' },
    { icon: Umbrella, label: 'Rainfall Forecast', value: '—' },
    { icon: Gauge, label: 'Soil Moisture', value: '—' },
  ];

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-display text-base font-semibold text-charcoal-900">
          {t('weather_widget')}
        </h3>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-charcoal-100 px-2.5 py-1 text-[11px] font-semibold text-charcoal-500">
          <CloudOff className="h-3 w-3" />
          {t('weather_coming')}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        {rows.map(({ icon: Icon, label, value }) => (
          <div
            key={label}
            className="rounded-xl border border-charcoal-100 bg-charcoal-50/60 p-3.5"
          >
            <div className="flex items-center gap-2 text-charcoal-400">
              <Icon className="h-4 w-4" />
              <span className="text-[11px] font-medium uppercase tracking-wide">
                {label}
              </span>
            </div>
            <p className="mt-1.5 text-lg font-semibold text-charcoal-300">
              {value}
            </p>
          </div>
        ))}
      </div>

      <p className="mt-4 text-xs leading-relaxed text-charcoal-400">
        {t('weather_sub')}
      </p>
    </div>
  );
}
