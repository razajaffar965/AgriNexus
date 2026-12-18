import { CheckCircle2, ShieldCheck, AlertTriangle, HelpCircle, ImageOff } from 'lucide-react';
import { getDiseaseForCrop } from '@/data/diseaseInfo';
import { getCropById } from '@/data/crops';
import { useLanguage } from '@/context/LanguageContext';
import { StatusBadge } from '@/components/common/StatusBadge';
import type { PredictionResponse } from '@/types';
import type { LucideIcon } from 'lucide-react';

function ConfidenceBar({ value }: { value: number }) {
  const pct = Math.round(value * 100);
  const tone =
    pct >= 75 ? 'bg-leaf-500' : pct >= 50 ? 'bg-gold-500' : 'bg-charcoal-300';
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="text-[13px] font-medium text-charcoal-500">
          Confidence Score
        </span>
        <span className="font-display text-2xl font-semibold text-charcoal-900">
          {pct}%
        </span>
      </div>
      <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-charcoal-100">
        <div
          className={`h-full rounded-full ${tone} transition-[width] duration-700 ease-out`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="mt-2 text-[11px] leading-relaxed text-charcoal-400">
        This score reflects the model's certainty for this image, not verified
        real-world accuracy.
      </p>
    </div>
  );
}

function InfoList({
  icon: Icon,
  title,
  items,
}: {
  icon: LucideIcon;
  title: string;
  items?: string[];
}) {
  if (!items?.length) return null;
  return (
    <div className="rounded-2xl border border-charcoal-100 bg-white p-5 shadow-card">
      <div className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-50">
          <Icon className="h-4 w-4 text-primary-600" />
        </span>
        <h3 className="font-display text-[15px] font-semibold text-charcoal-900">
          {title}
        </h3>
      </div>
      <ul className="mt-3.5 space-y-2.5">
        {items.map((item, i) => (
          <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-charcoal-600">
            <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-primary-400" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function AnalysisResult({
  result,
  image,
  cropId,
}: {
  result: PredictionResponse;
  image?: string;
  cropId: string | null;
}) {
  const { t } = useLanguage();
  const status = result.status;
  const cropLabel =
    getCropById(cropId)?.name ?? result.crop ?? t('unknown_crop');

  const ref =
    status === 'recognized' && result.disease && cropId
      ? getDiseaseForCrop(cropId, result.disease)
      : null;

  const symptoms = result.symptoms?.length ? result.symptoms : ref?.symptoms;
  const causes = result.causes?.length ? result.causes : ref?.causes;
  const prevention = result.prevention?.length
    ? result.prevention
    : ref?.prevention;

  return (
    <div className="animate-fade-up space-y-5">
      <div className="card overflow-hidden">
        <div className="grid gap-0 md:grid-cols-2">
          <div className="flex min-h-[220px] items-center justify-center bg-charcoal-950">
            {image ? (
              <img
                src={image}
                alt="Analyzed crop photograph"
                className="h-full max-h-[340px] w-full object-contain"
              />
            ) : (
              <div className="flex max-w-xs flex-col items-center gap-2 px-6 py-10 text-center text-charcoal-300">
                <ImageOff className="h-8 w-8" />
                <p className="text-sm">Image preview is stored only on the device where the analysis was made.</p>
              </div>
            )}
          </div>

          <div className="flex flex-col justify-center gap-4 p-6 sm:p-8">
            <StatusBadge status={status} />

            {status === 'recognized' && (
              <>
                <div>
                  <p className="text-[13px] font-medium text-charcoal-500">
                    {t('recognition_status')}
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-semibold text-charcoal-900">
                    {result.disease}
                  </h2>
                  <p className="mt-1 text-sm text-charcoal-500">
                    {t('select_crop')}: {cropLabel}
                  </p>
                </div>
                {ref && (
                  <p className="text-sm leading-relaxed text-charcoal-600">
                    {ref.description}
                  </p>
                )}
              </>
            )}

            {status === 'healthy' && (
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-leaf-500" />
                <p className="text-[15px] leading-relaxed text-charcoal-700">
                  {t('healthy_message')}
                </p>
              </div>
            )}

            {result.confidence > 0 && (
              <ConfidenceBar value={result.confidence} />
            )}
          </div>
        </div>
      </div>

      {result.advisory && (
        <div className="space-y-4" dir={result.advisory.language === 'ur' ? 'rtl' : 'ltr'}>
          {result.advisory.notice && (
            <div className="rounded-2xl border border-gold-200 bg-gold-50/70 p-4 text-sm leading-relaxed text-charcoal-700">
              {result.advisory.notice}
            </div>
          )}
          {result.advisory.available && result.advisory.sections.length > 0 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-lg font-semibold text-charcoal-900">
                  {result.advisory.language === 'ur' ? 'زرعی معلومات اور رہنمائی' : 'Agricultural information and guidance'}
                </h3>
                <span className="rounded-full bg-charcoal-100 px-3 py-1 text-[11px] font-semibold text-charcoal-600">
                  {result.advisory.language === 'ur' ? 'علمی ذخیرے سے حاصل شدہ' : 'Retrieved from the knowledge base'}
                </span>
              </div>
              {result.advisory.sections.map((section, index) => (
                <section key={`${section.heading}-${index}`} className="rounded-2xl border border-charcoal-100 bg-white p-5 shadow-card dark:border-charcoal-700 dark:bg-charcoal-900">
                  <h4 className="font-display text-[15px] font-semibold text-charcoal-900 dark:text-white">{section.heading}</h4>
                  <p className="mt-3 whitespace-pre-line break-words text-sm leading-7 text-charcoal-600 dark:text-charcoal-200">{section.content
                    .replace(/<\/?div(?:\s+[^>]*)?>/gi, '')
                    .replace(/^\s*[-*]\s+/gm, '• ')
                    .replace(/\*\*(.*?)\*\*/g, '$1')
                    .trim()}</p>
                </section>
              ))}
            </div>
          )}
        </div>
      )}

      {status === 'unknown' && (
        <div className="card border-charcoal-300 p-6 sm:p-8">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-charcoal-100">
              <HelpCircle className="h-6 w-6 text-charcoal-500" />
            </span>
            <div>
              <h2 className="font-display text-lg font-semibold tracking-wide text-charcoal-900">
                {t('message_unknown_title')}
              </h2>
              <p className="mt-2 text-[15px] font-medium text-charcoal-700">
                {t('message_unknown_body')}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-charcoal-500">
                {t('message_unknown_sub')}
              </p>
              <p className="mt-3 text-sm font-medium leading-relaxed text-gold-800">
                {t('message_unknown_cta')}
              </p>
            </div>
          </div>
        </div>
      )}

      {status === 'low_confidence' && (
        <div className="card border-gold-300 p-6 sm:p-8">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gold-50">
              <AlertTriangle className="h-6 w-6 text-gold-600" />
            </span>
            <div>
              <h2 className="font-display text-lg font-semibold text-charcoal-900">
                {t('status_low_confidence')}
              </h2>
              <p className="mt-2 text-[15px] leading-relaxed text-charcoal-600">
                {t('message_low_confidence')}
              </p>
            </div>
          </div>
        </div>
      )}

      {status === 'recognized' && !result.advisory && (
        <>
          <div className="grid gap-5 md:grid-cols-2">
            <InfoList icon={CheckCircle2} title={t('symptoms')} items={symptoms} />
            <InfoList icon={AlertTriangle} title={t('causes')} items={causes} />
            <InfoList icon={ShieldCheck} title={t('prevention')} items={prevention} />
            {result.treatment?.length ? <InfoList icon={ShieldCheck} title={t('treatment')} items={result.treatment} /> : null}
          </div>
          {!result.treatment?.length && (
            <div className="rounded-2xl border border-gold-200 bg-gold-50/60 p-5 sm:p-6">
              <h3 className="font-display text-[15px] font-semibold text-charcoal-900">{t('treatment')}</h3>
              <p className="mt-2 flex items-start gap-2 text-sm leading-relaxed text-charcoal-600">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />
                {t('expert_disclaimer')}
              </p>
            </div>
          )}
        </>
      )}

      {(result.references?.length || ref?.references?.length) ? (
        <div className="card p-5 sm:p-6">
          <h3 className="font-display text-[15px] font-semibold text-charcoal-900">
            {t('references')}
          </h3>
          <ul className="mt-3 space-y-2">
            {(result.references?.length ? result.references : ref?.references ?? []).map((refItem) => (
              <li key={refItem.url}>
                <a
                  href={refItem.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-800"
                >
                  {refItem.title}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
