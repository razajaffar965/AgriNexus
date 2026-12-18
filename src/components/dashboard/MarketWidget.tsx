import { TrendingUp, LineChart } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export function MarketWidget() {
  const { t } = useLanguage();

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between gap-2 border-b border-charcoal-100 p-5 pb-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gold-50">
            <TrendingUp className="h-4.5 w-4.5 text-gold-600" />
          </span>
          <h3 className="font-display text-base font-semibold text-charcoal-900">
            {t('market_widget')}
          </h3>
        </div>
        <span className="rounded-full bg-gold-50 px-2.5 py-1 text-[11px] font-semibold text-gold-700">
          {t('market_coming')}
        </span>
      </div>

      <div className="p-5 pt-4">
        <div className="flex h-32 items-end justify-between gap-2 opacity-30">
          {[38, 52, 44, 63, 58, 74, 66, 82, 71, 88, 79, 95].map((h, i) => (
            <div
              key={i}
              className="flex-1 rounded-t-md bg-charcoal-300"
              style={{ height: `${h}%` }}
              aria-hidden="true"
            />
          ))}
        </div>

        <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-charcoal-50 p-3.5">
          <LineChart className="mt-0.5 h-4 w-4 shrink-0 text-charcoal-400" />
          <p className="text-xs leading-relaxed text-charcoal-500">
            {t('market_sub')}
          </p>
        </div>
      </div>
    </div>
  );
}
