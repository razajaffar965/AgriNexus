import { Link } from 'react-router-dom';
import {
  Camera,
  ScanSearch,
  Bug,
  Sprout,
  HelpCircle,
  ArrowRight,
  Clock,
  Sun,
  CloudRain,
  Tractor,
  BookOpen,
  MessageCircle,
} from 'lucide-react';
import { useAnalysisHistory } from '@/hooks/useAnalysisHistory';
import { CROPS } from '@/data/crops';
import { useLanguage } from '@/context/LanguageContext';
import { StatCard } from '@/components/dashboard/StatCard';
import { WeatherWidget } from '@/components/dashboard/WeatherWidget';
import { MarketWidget } from '@/components/dashboard/MarketWidget';
import { StatusBadge } from '@/components/common/StatusBadge';
import { EmptyState } from '@/components/common/EmptyState';
import { SectionHeading } from '@/components/common/SectionHeading';

const INSIGHTS = [
  {
    icon: Sun,
    title: 'Scout fields weekly',
    body: 'Walk a diagonal path across your field and check leaves on both sides of the plant. Early spots are much easier to manage than outbreaks.',
  },
  {
    icon: CloudRain,
    title: 'Watch the weather before spraying',
    body: 'Avoid spraying just before rain or heavy dew — most treatments wash off before they take effect. Rain-aware advice is coming to AgriNexus.',
  },
  {
    icon: Tractor,
    title: 'Rotate crops between seasons',
    body: 'Repeating the same crop in one field lets soil-borne diseases build up. Rotation breaks the cycle naturally and cheaply.',
  },
  {
    icon: BookOpen,
    title: 'Verify before you spend',
    body: 'Confirm any diagnosis with a local agriculture office before buying treatments. A wrong purchase costs more than a phone call.',
  },
];

function fmtDate(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function Dashboard() {
  const { t } = useLanguage();
  const { records, loading, error } = useAnalysisHistory();

  const total = records.length;
  const diseases = records.filter((r) => r.status === 'recognized').length;
  const healthy = records.filter((r) => r.status === 'healthy').length;
  const unrecognized = records.filter(
    (r) => r.status === 'unknown' || r.status === 'low_confidence'
  ).length;

  const perCrop = CROPS.map((crop) => ({
    ...crop,
    count: records.filter((r) => r.cropId === crop.id).length,
  }));

  return (
    <div className="container-page py-8 sm:py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-charcoal-900 sm:text-3xl">
            {t('dashboard_title')}
          </h1>
          <p className="mt-1.5 text-[15px] text-charcoal-500">
            {t('dashboard_sub')}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/assistant" className="btn-secondary min-h-11 shrink-0">
            <MessageCircle className="h-4 w-4" />
            {t('nav_assistant')}
          </Link>
          <Link to="/detect" className="btn-primary min-h-11 shrink-0">
            <Camera className="h-4 w-4" />
            {t('quick_action')}
          </Link>
        </div>
      </div>

      {error && (
        <div role="status" className="mt-5 rounded-xl border border-gold-200 bg-gold-50 px-4 py-3 text-sm leading-relaxed text-gold-900">
          {error}
        </div>
      )}

      <div className="mt-7 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={ScanSearch} label={t('stats_total')} value={total} accent="primary" />
        <StatCard icon={Bug} label={t('stats_diseases')} value={diseases} accent="gold" />
        <StatCard icon={Sprout} label={t('stats_healthy')} value={healthy} accent="leaf" />
        <StatCard icon={HelpCircle} label={t('stats_unrecognized')} value={unrecognized} accent="charcoal" />
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section>
            <SectionHeading icon={Clock} title={t('recent_activity')} />
            {loading ? null : records.length === 0 ? (
              <EmptyState
                className="mt-4"
                icon={ScanSearch}
                title={t('history_empty')}
                subtitle={t('history_empty_sub')}
                action={
                  <Link to="/detect" className="btn-primary min-h-11">
                    <Camera className="h-4 w-4" />
                    {t('btn_run_new')}
                  </Link>
                }
              />
            ) : (
              <div className="mt-4 space-y-3">
                {records.slice(0, 4).map((rec) => (
                  <Link
                    key={rec.id}
                    to={`/history?highlight=${rec.id}`}
                    className="card flex items-center gap-4 p-3.5 transition-all hover:-translate-y-0.5 hover:shadow-card-hover"
                  >
                    {rec.image ? (
                      <img
                        src={rec.image}
                        alt=""
                        className="h-14 w-14 shrink-0 rounded-xl object-cover"
                      />
                    ) : (
                      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-charcoal-100 text-charcoal-400">
                        <ScanSearch className="h-5 w-5" />
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-sm font-semibold text-charcoal-800">
                          {rec.disease ?? t(`status_${rec.status}` as never)}
                        </p>
                        <StatusBadge status={rec.status} className="!px-2 !py-0.5 !text-[10px]" />
                      </div>
                      <p className="mt-0.5 text-xs text-charcoal-500">
                        {rec.crop} · {fmtDate(rec.createdAt)}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-charcoal-300 flip-rtl" />
                  </Link>
                ))}
              </div>
            )}
          </section>

          <section>
            <SectionHeading icon={BookOpen} title={t('insights')} />
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {INSIGHTS.map(({ icon: Icon, title, body }) => (
                <div key={title} className="card p-5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-leaf-50">
                    <Icon className="h-4.5 w-4.5 text-leaf-600" />
                  </span>
                  <h3 className="mt-3 text-sm font-semibold text-charcoal-800">
                    {title}
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-charcoal-500">
                    {body}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <WeatherWidget />
          <MarketWidget />
          <section className="card p-5">
            <h3 className="font-display text-base font-semibold text-charcoal-900">
              {t('crop_summary')}
            </h3>
            <div className="mt-4 space-y-3">
              {perCrop.map((crop) => (
                <Link
                  key={crop.id}
                  to="/detect"
                  state={{ cropId: crop.id }}
                  className="flex items-center gap-3 rounded-xl border border-charcoal-100 p-2.5 transition-colors hover:border-primary-200 hover:bg-primary-50/40"
                >
                  <img
                    src={crop.image}
                    alt=""
                    loading="lazy"
                    className="h-10 w-10 rounded-lg object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-charcoal-800">
                      {crop.name}
                    </p>
                    <p className="text-xs text-charcoal-400">{crop.season}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-charcoal-300 flip-rtl" />
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
