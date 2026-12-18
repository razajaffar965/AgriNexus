import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ScanSearch,
  Trash2,
  Eye,
  ArrowLeft,
  Camera,
  Search,
  Filter,
  ArrowRight,
} from 'lucide-react';
import { useAnalysisHistory } from '@/hooks/useAnalysisHistory';
import { useLanguage } from '@/context/LanguageContext';
import { StatusBadge } from '@/components/common/StatusBadge';
import { EmptyState } from '@/components/common/EmptyState';
import { CROPS } from '@/data/crops';
import type { PredictionStatus } from '@/types';
import { cn } from '@/utils/cn';

function fmtDate(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function AnalysisHistory() {
  const { t } = useLanguage();
  const { records, loading, error, remove } = useAnalysisHistory();
  const [searchParams, setSearchParams] = useSearchParams();
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const cropFilter = searchParams.get('crop') ?? '';
  const query = (searchParams.get('q') ?? '').toLowerCase();

  const filtered = useMemo(
    () =>
      records.filter((r) => {
        if (cropFilter && r.cropId !== cropFilter) return false;
        if (query) {
          const hay = `${r.disease ?? ''} ${r.crop} ${r.status}`.toLowerCase();
          if (!hay.includes(query)) return false;
        }
        return true;
      }),
    [records, cropFilter, query]
  );

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next, { replace: true });
  };

  return (
    <div className="container-page py-8 sm:py-10">
      <div className="mx-auto max-w-4xl">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-charcoal-500 transition-colors hover:text-charcoal-800"
        >
          <ArrowLeft className="h-4 w-4 flip-rtl" />
          {t('btn_back_dashboard')}
        </Link>

        <div className="mt-4 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50">
            <ScanSearch className="h-5 w-5 text-primary-600" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-semibold text-charcoal-900 sm:text-3xl">
              {t('history_title')}
            </h1>
            <p className="mt-0.5 text-sm text-charcoal-500">{t('history_sub')}</p>
          </div>
        </div>

        {records.length > 0 && (
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
              <input
                type="search"
                value={searchParams.get('q') ?? ''}
                onChange={(e) => setParam('q', e.target.value)}
                placeholder="Search disease or crop…"
                className="w-full rounded-xl border border-charcoal-200 bg-white py-2.5 pl-10 pr-4 text-sm text-charcoal-800 shadow-sm focus:border-primary-400"
                aria-label="Search history"
              />
            </div>
            <div className="relative">
              <Filter className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
              <select
                value={cropFilter}
                onChange={(e) => setParam('crop', e.target.value)}
                className="w-full appearance-none rounded-xl border border-charcoal-200 bg-white py-2.5 pl-10 pr-9 text-sm text-charcoal-800 shadow-sm focus:border-primary-400 sm:w-48"
                aria-label="Filter by crop"
              >
                <option value="">All crops</option>
                {CROPS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {error && (
          <div role="status" className="mt-5 rounded-xl border border-gold-200 bg-gold-50 px-4 py-3 text-sm leading-relaxed text-gold-900">
            {error}
          </div>
        )}

        <div className="mt-6">
          {loading ? null : filtered.length === 0 ? (
            <EmptyState
              icon={ScanSearch}
              title={records.length === 0 ? t('history_empty') : 'No matching records'}
              subtitle={
                records.length === 0
                  ? t('history_empty_sub')
                  : 'Try a different search or crop filter.'
              }
              action={
                <Link to="/detect" className="btn-primary min-h-11">
                  <Camera className="h-4 w-4" />
                  {t('btn_run_new')}
                </Link>
              }
            />
          ) : (
            <div className="space-y-3">
              {filtered.map((rec) => (
                <article
                  key={rec.id}
                  id={rec.id}
                  className={cn(
                    'card p-4 transition-all hover:shadow-card-hover',
                    searchParams.get('highlight') === rec.id &&
                      'border-primary-400 bg-primary-50/30 ring-2 ring-primary-200'
                  )}
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                    {rec.image ? (
                      <img
                        src={rec.image}
                        alt=""
                        loading="lazy"
                        className="h-36 w-full rounded-xl object-cover sm:h-20 sm:w-20"
                      />
                    ) : (
                      <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-charcoal-100 text-charcoal-400">
                        <ScanSearch className="h-6 w-6" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={rec.status} />
                        <span className="text-xs text-charcoal-400">
                          {fmtDate(rec.createdAt)}
                        </span>
                      </div>
                      <h2 className="mt-1.5 font-display text-lg font-semibold text-charcoal-900">
                        {rec.status === 'recognized'
                          ? rec.disease
                          : t(`status_${rec.status}` as never)}
                      </h2>
                      <p className="text-sm text-charcoal-500">
                        {rec.crop} · {t('confidence_label')}:{' '}
                        {Math.round(rec.confidence * 100)}%
                      </p>
                    </div>
                    <div className="flex gap-2 sm:flex-col lg:flex-row">
                      {confirmId === rec.id ? (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              void remove(rec.id);
                              setConfirmId(null);
                            }}
                            className="btn min-h-10 flex-1 bg-red-600 px-3.5 text-[13px] text-white hover:bg-red-700"
                          >
                            Confirm Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmId(null)}
                            className="btn-ghost min-h-10 px-3.5 text-[13px]"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <Link
                            to={`/history/${rec.id}`}
                            state={{ record: rec }}
                            className="btn-secondary min-h-10 flex-1 px-3.5 text-[13px]"
                          >
                            <Eye className="h-4 w-4" />
                            {t('btn_view')}
                          </Link>
                          <button
                            type="button"
                            onClick={() => setConfirmId(rec.id)}
                            className="btn-ghost min-h-10 px-3.5 text-[13px] text-red-600 hover:bg-red-50"
                            aria-label={`${t('btn_delete')} analysis from ${fmtDate(rec.createdAt)}`}
                          >
                            <Trash2 className="h-4 w-4" />
                            {t('btn_delete')}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {records.length === 0 && !loading && (
          <div className="mt-6 text-center">
            <Link
              to="/detect"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary-700 hover:text-primary-800"
            >
              {t('btn_run_new')}
              <ArrowRight className="h-4 w-4 flip-rtl" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
