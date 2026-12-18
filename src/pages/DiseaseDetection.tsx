import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Camera,
  AlertCircle,
  Loader2,
  ScanSearch,
  Sprout,
  X,
  RefreshCcw,
  Download,
  Info,
} from 'lucide-react';
import { CROPS } from '@/data/crops';
import {
  loadModel,
  predictFromImage,
  makeImageElement,
  LOW_CONFIDENCE_THRESHOLD,
  type ModelLoadState,
  MODEL_SUPPORTED_CROP_IDS,
  getModelClassNames,
} from '@/services/diseaseModel';
import { useLanguage } from '@/context/LanguageContext';
import { ImageUploader } from '@/components/detection/ImageUploader';
import { AnalysisResult } from '@/components/results/AnalysisResult';
import type { PredictionResponse } from '@/types';
import { cn } from '@/utils/cn';
import { useAnalysisHistory } from '@/hooks/useAnalysisHistory';
import { fetchDiseaseAdvisory } from '@/services/advisoryApi';

const ANALYSIS_STAGES = [
  'Preparing photograph…',
  'Running on-device AI model…',
  'Comparing against disease classes…',
  'Preparing result…',
];

export default function DiseaseDetection() {
  const { t, language } = useLanguage();
  const { add: addHistoryRecord } = useAnalysisHistory();
  const location = useLocation();
  const stateCrop = (location.state as { cropId?: string } | null)?.cropId;

  const initialCrop = stateCrop && (MODEL_SUPPORTED_CROP_IDS as readonly string[]).includes(stateCrop) ? stateCrop : '';
  const [cropId, setCropId] = useState<string>(initialCrop);
  const [image, setImage] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [stage, setStage] = useState(0);
  const [result, setResult] = useState<PredictionResponse | null>(null);
  const [resultImage, setResultImage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [errorKind, setErrorKind] = useState<
    'network' | 'timeout' | 'invalid_response' | 'invalid_image' | 'server' | null
  >(null);
  const [modelState, setModelState] = useState<ModelLoadState | null>(null);
  const [modelLoading, setModelLoading] = useState(false);

  const resultRef = useRef<HTMLDivElement>(null);
  const stageTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (stateCrop && (MODEL_SUPPORTED_CROP_IDS as readonly string[]).includes(stateCrop)) setCropId(stateCrop);
  }, [stateCrop]);

  useEffect(() => {
    return () => {
      if (stageTimer.current) clearInterval(stageTimer.current);
    };
  }, []);

  // Load model when crop selection changes
  useEffect(() => {
    setResult(null);
    if (!cropId) {
      setModelState(null);
      return;
    }
    let cancelled = false;
    setModelState(null);
    setModelLoading(true);
    void loadModel(cropId).then((state) => {
      if (!cancelled) {
        setModelState(state);
        setModelLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [cropId]);

  const modelReady = modelState?.state === 'ready';

  const handleImageChange = useCallback(
    (dataUrl: string | null, f: File | null) => {
      setImage(dataUrl);
      setFile(f);
      setResult(null);
      setError(null);
      setErrorKind(null);
    },
    []
  );

  const analyze = async () => {
    if (!cropId) {
      setError(t('no_crop_selected'));
      return;
    }
    if (!image || !file) return;

    setAnalyzing(true);
    setError(null);
    setErrorKind(null);
    setResult(null);
    setStage(0);
    stageTimer.current = setInterval(
      () => setStage((s) => Math.min(s + 1, ANALYSIS_STAGES.length - 1)),
      1400
    );

    try {
      const imgEl = await makeImageElement(image);
      const pred = await predictFromImage(cropId, imgEl);
      await new Promise((r) => setTimeout(r, 100));

      // Retrieve crop- and language-specific knowledge only for an explicit model class.
      // Unknown and low-confidence outputs never trigger disease or medicine advice.
      const advisory = pred.className && (pred.status === 'recognized' || pred.status === 'healthy')
        ? await fetchDiseaseAdvisory({
            cropId,
            modelLabel: pred.className,
            language,
            confidence: pred.confidence,
          })
        : undefined;

      const response: PredictionResponse = {
        status: pred.status,
        crop: CROPS.find((c) => c.id === cropId)?.name ?? cropId,
        disease: pred.status === 'recognized'
          ? (advisory?.canonical_name ?? pred.className)
          : null,
        confidence: pred.confidence,
        modelLabel: pred.className ?? undefined,
        language,
        advisory,
        references: advisory?.references ?? [],
        message: pred.status === 'low_confidence'
          ? (language === 'ur'
              ? 'ماڈل اس تصویر کی قابلِ اعتماد شناخت نہیں کر سکا۔ براہِ کرم صاف تصویر دوبارہ اپ لوڈ کریں یا زرعی ماہر سے رابطہ کریں۔'
              : 'The model could not identify this image confidently. Please retake the photograph or ask an agriculture extension officer.')
          : pred.status === 'unknown'
            ? (language === 'ur'
                ? 'تصویر ماڈل کی معاون بیماریوں یا فصل کی کلاسوں سے مطابقت نہیں رکھتی۔ براہِ کرم منتخب فصل کی واضح تصویر اپ لوڈ کریں۔'
                : 'The image matched the model’s Unknown class. Upload a clear image of the selected crop and try again.')
            : advisory?.notice ?? undefined,
      };

      setResult(response);
      setResultImage(image);
      void addHistoryRecord({
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        image,
        cropId,
        crop: response.crop,
        status: response.status,
        disease: response.disease,
        confidence: response.confidence,
        modelLabel: response.modelLabel,
        language: response.language,
        advisoryDocumentId: response.advisory?.document_id ?? undefined,
        advisory: response.advisory,
        message: response.message,
        symptoms: response.symptoms,
        causes: response.causes,
        treatment: response.treatment,
        prevention: response.prevention,
        references: response.references,
      });
      setTimeout(
        () => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
        80
      );
    } catch (err) {
      setErrorKind('invalid_response');
      setError(err instanceof Error ? err.message : 'The model could not analyze this image. Please try another photograph.');
    } finally {
      if (stageTimer.current) clearInterval(stageTimer.current);
      setAnalyzing(false);
    }
  };

  const reset = () => handleImageChange(null, null);

  const selectedCrop = CROPS.find((c) => c.id === cropId) ?? null;
  const detectionCrops = CROPS.filter((crop) => (MODEL_SUPPORTED_CROP_IDS as readonly string[]).includes(crop.id));

  return (
    <div className="container-page py-8 sm:py-10">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50">
            <ScanSearch className="h-5 w-5 text-primary-600" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-semibold text-charcoal-900 sm:text-[1.7rem]">
              {t('detect_title')}
            </h1>
            <p className="mt-0.5 text-sm text-charcoal-500">{t('detect_sub')}</p>
          </div>
        </div>

        {/* Model setup guidance */}
        {cropId && modelState?.state === 'missing_model' && (
          <div className="card mt-5 border-gold-300 bg-gold-50/60 p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <Download className="mt-0.5 h-5 w-5 shrink-0 text-gold-600" />
              <div>
                <h2 className="font-display text-[15px] font-semibold text-charcoal-900">
                  {selectedCrop?.name} model not installed
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-charcoal-600">
                  AgriNexus runs disease detection directly in your browser using
                  TensorFlow.js models trained with Google Teachable Machine. No
                  trained model file for <strong>{selectedCrop?.name}</strong> was
                  found at <code className="rounded bg-gold-100 px-1.5 py-0.5 text-[12px]">/models/{cropId}/</code> yet,
                  so predictions are unavailable for this crop right now.
                </p>
                <div className="mt-3 space-y-2 rounded-xl bg-white p-4 text-[13px] leading-relaxed text-charcoal-600">
                  <p className="font-semibold text-charcoal-800">To enable detection:</p>
                  <ol className="list-inside list-decimal space-y-1">
                    <li>
                      Train a Teachable Machine image model with healthy and disease
                      classes for this crop (headings “Healthy” plus disease names).
                    </li>
                    <li>
                      Export as <strong>Tensorflow.js</strong> and copy{' '}
                      <code className="rounded bg-charcoal-100 px-1">model.json</code>,{' '}
                      <code className="rounded bg-charcoal-100 px-1">weights.bin</code>, and a{' '}
                      <code className="rounded bg-charcoal-100 px-1">metadata.json</code> label
                      file into{' '}
                      <code className="rounded bg-charcoal-100 px-1">public/models/{cropId}/</code>.
                    </li>
                    <li>Reload this page — the model loads automatically.</li>
                  </ol>
                  <p className="pt-1 text-xs text-charcoal-400">
                    Full step-by-step training instructions are in the README and on
                    the About page. Confidence below{' '}
                    {Math.round(LOW_CONFIDENCE_THRESHOLD * 100)}% is reported as
                    uncertain rather than forced into a diagnosis.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {modelState?.state === 'load_error' && (
          <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-red-50 px-4 py-3 text-[13px] font-medium text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            Model files found but failed to load: {modelState.detail}
            <button
              type="button"
              onClick={() => {
                setModelState(null);
                setModelLoading(true);
                void loadModel(cropId).then(setModelState).finally(() => setModelLoading(false));
              }}
              className="ml-auto font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        <div className="card mt-6 space-y-6 p-5 sm:p-7">
          <div>
            <label htmlFor="crop-select" className="label-text">
              {t('select_crop')}
            </label>
            <div className="relative mt-2">
              <select
                id="crop-select"
                value={cropId}
                onChange={(e) => {
                  setCropId(e.target.value);
                  setResult(null);
                }}
                disabled={analyzing}
                className="w-full appearance-none rounded-xl border border-charcoal-200 bg-white px-4 py-3 text-[15px] text-charcoal-800 shadow-sm transition-colors focus:border-primary-400 disabled:opacity-60"
              >
                <option value="">{t('select_crop_placeholder')}</option>
                {detectionCrops.map((crop) => (
                  <option key={crop.id} value={crop.id}>
                    {crop.name}
                  </option>
                ))}
              </select>
              <Sprout className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
            </div>
            {selectedCrop && (
              <p className="mt-2 text-xs text-charcoal-400">
                {selectedCrop.season} · {selectedCrop.description}
              </p>
            )}
            {cropId && modelLoading && (
              <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-primary-600">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Loading {selectedCrop?.name} AI model…
              </p>
            )}
            {cropId && modelReady && (
              <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-leaf-600">
                <Info className="h-3.5 w-3.5" />
                On-device AI model ready for {selectedCrop?.name}
              </p>
            )}
          </div>

          <ImageUploader image={image} onChange={handleImageChange} disabled={analyzing} />

          {error && (
            <div
              className={cn(
                'flex items-start gap-2.5 rounded-xl px-4 py-3 text-[13px] font-medium',
                errorKind
                  ? 'bg-red-50 text-red-700'
                  : 'bg-gold-50 text-gold-800'
              )}
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={() => void analyze()}
            disabled={analyzing || !image || !cropId}
            className="btn-primary w-full min-h-12 text-[15px] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {analyzing ? (
              <>
                <Loader2 className="h-4.5 w-4.5 animate-spin" />
                {t('btn_analyzing')}
              </>
            ) : (
              <>
                <ScanSearch className="h-4.5 w-4.5" />
                {t('btn_analyze')}
              </>
            )}
          </button>
        </div>

        {analyzing && (
          <div className="card mt-6 p-6 sm:p-8">
            <div className="flex items-center gap-4">
              <Loader2 className="h-7 w-7 animate-spin text-primary-500" />
              <div>
                <p className="text-[15px] font-semibold text-charcoal-800">
                  {ANALYSIS_STAGES[stage]}
                </p>
                <p className="mt-0.5 text-sm text-charcoal-500">
                  {t('analyzing_sub')}
                </p>
              </div>
            </div>
            <div className="mt-5 space-y-2.5">
              {ANALYSIS_STAGES.map((s, i) => (
                <div key={s} className="flex items-center gap-3">
                  <span
                    className={cn(
                      'flex h-5 w-5 items-center justify-center rounded-full border-2 text-[10px] font-bold transition-colors',
                      i < stage
                        ? 'border-leaf-500 bg-leaf-500 text-white'
                        : i === stage
                          ? 'border-primary-500 text-primary-600'
                          : 'border-charcoal-200 text-charcoal-300'
                    )}
                  >
                    {i + 1}
                  </span>
                  <span
                    className={cn(
                      'text-sm transition-colors',
                      i <= stage ? 'text-charcoal-700' : 'text-charcoal-300'
                    )}
                  >
                    {s}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div ref={resultRef} className="mt-8 scroll-mt-24">
          {result && (
            <div>
              <div className="mb-5 flex items-center justify-between gap-3">
                <h2 className="font-display text-xl font-semibold text-charcoal-900">
                  {t('results_heading')}
                </h2>
                <button
                  type="button"
                  onClick={reset}
                  className="btn-secondary min-h-10 px-4 text-[13px]"
                >
                  <X className="h-4 w-4" />
                  {t('new_detection')}
                </button>
              </div>
              <AnalysisResult result={result} image={resultImage} cropId={cropId} />
            </div>
          )}
        </div>

        {/* Reference: known disease classes for the selected crop */}
        {modelReady && getModelClassNames(cropId).length > 0 && (
          <div className="mt-10 rounded-2xl border border-charcoal-100 bg-white/70 p-5 sm:p-6">
            <h3 className="flex items-center gap-2 font-display text-[15px] font-semibold text-charcoal-900">
              <RefreshCcw className="h-4 w-4 text-primary-500" />
              Model classes for {selectedCrop?.name}
            </h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {getModelClassNames(cropId).map((label) => (
                <span
                  key={label}
                  className="rounded-full border border-charcoal-200 bg-charcoal-50 px-3 py-1 text-xs font-medium text-charcoal-600"
                >
                  {label}
                </span>
              ))}
            </div>
            <p className="mt-3 text-xs leading-relaxed text-charcoal-400">
              These labels are read directly from this crop's trained TensorFlow.js model metadata. The Unknown class is handled separately and never receives a medicine advisory.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
