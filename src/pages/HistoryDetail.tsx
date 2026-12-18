import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Calendar, Trash2, ScanSearch } from 'lucide-react';
import { useAnalysisHistory } from '@/hooks/useAnalysisHistory';
import { useLanguage } from '@/context/LanguageContext';
import { AnalysisResult } from '@/components/results/AnalysisResult';
import { StatusBadge } from '@/components/common/StatusBadge';
import { EmptyState } from '@/components/common/EmptyState';
import { getCropById } from '@/data/crops';
import type { AnalysisRecord, PredictionResponse } from '@/types';
import type { ReactNode } from 'react';

function fmtDate(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <p className="text-[13px] font-medium text-charcoal-500">{label}</p>
      <div className="mt-1 text-[15px] font-semibold text-charcoal-800">
        {children}
      </div>
    </div>
  );
}

function RecordDetail({ record }: { record: AnalysisRecord }) {
  const { t } = useLanguage();
  const { remove } = useAnalysisHistory();
  const navigate = useNavigate();

  const crop = getCropById(record.cropId);
  const asPrediction: PredictionResponse = {
    status: record.status,
    crop: record.crop,
    disease: record.disease,
    confidence: record.confidence,
    modelLabel: record.modelLabel,
    language: record.language,
    advisory: record.advisory,
    message: record.message,
    symptoms: record.symptoms,
    causes: record.causes,
    treatment: record.treatment,
    prevention: record.prevention,
    references: record.references,
  };



  return (
    <div className="space-y-6">
      <Link
        to="/history"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-charcoal-500 transition-colors hover:text-charcoal-800"
      >
        <ArrowLeft className="h-4 w-4 flip-rtl" />
        {t('history_title')}
      </Link>

      <div className="card p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50">
              <ScanSearch className="h-5 w-5 text-primary-600" />
            </span>
            <div>
              <StatusBadge status={record.status} />
              <h1 className="mt-2 font-display text-xl font-semibold text-charcoal-900 sm:text-2xl">
                {record.status === 'recognized'
                  ? record.disease
                  : t(`status_${record.status}` as never)}
              </h1>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              void remove(record.id).then((removed) => {
                if (removed) navigate('/history', { replace: true });
              });
            }}
            className="btn min-h-10 border border-red-200 bg-white px-4 text-[13px] text-red-600 hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" />
            {t('btn_delete')}
          </button>
        </div>

        <div className="mt-6 grid gap-5 border-t border-charcoal-100 pt-6 sm:grid-cols-3">
          <DetailRow label={t('select_crop')}>
            {crop?.name ?? record.crop}
          </DetailRow>
          <DetailRow label={t('confidence_label')}>
            {Math.round(record.confidence * 100)}%
          </DetailRow>
          <DetailRow label={t('history_title')}>
            <span className="flex items-center gap-1.5 text-sm font-normal text-charcoal-600">
              <Calendar className="h-4 w-4 text-charcoal-400" />
              {fmtDate(record.createdAt)}
            </span>
          </DetailRow>
        </div>
      </div>

      <AnalysisResult
        result={asPrediction}
        image={record.image}
        cropId={record.cropId}
      />

      <div className="text-center">
        <Link to="/detect" state={{ cropId: record.cropId }} className="btn-primary min-h-11">
          {t('btn_run_new')}
          <ArrowRight className="h-4 w-4 flip-rtl" />
        </Link>
      </div>
    </div>
  );
}

export default function HistoryDetail() {
  const { id } = useParams<{ id: string }>();
  const { t } = useLanguage();
  const { records, loading } = useAnalysisHistory();
  const record = records.find((r) => r.id === id);

  if (loading) return null;

  if (!record) {
    return (
      <div className="container-page py-10">
        <div className="mx-auto max-w-lg">
          <EmptyState
            icon={ScanSearch}
            title="Record not found"
            subtitle="This analysis may have been deleted from this device."
            action={
              <Link to="/history" className="btn-primary min-h-11">
                {t('btn_back')}
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-8 sm:py-10">
      <div className="mx-auto max-w-4xl">
        <RecordDetail record={record} />
      </div>
    </div>
  );
}
