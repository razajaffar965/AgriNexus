import * as tf from '@tensorflow/tfjs';
import type { PredictionStatus } from '@/types';
import { CROPS, type Crop } from '@/data/crops';

/**
 * Browser-based crop disease classification using TensorFlow.js.
 *
 * Expects Teachable Machine-exported TFJS models at:
 *   /models/<cropId>/model.json  (+ weights and metadata files)
 *
 * If model files are absent the service reports a clean "setup required"
 * state — it never fabricates predictions.
 */

const MODEL_BASE = '/models';
export const LOW_CONFIDENCE_THRESHOLD = 0.55;
export const MODEL_SUPPORTED_CROP_IDS = ['wheat', 'rice', 'cotton', 'tomato', 'potato'] as const;
const INPUT_SIZE = 224;

export interface ModelClassInfo {
  className: string;
  isHealthy: boolean;
}

export interface ModelPrediction {
  status: PredictionStatus;
  className: string | null;
  confidence: number;
  topAlternatives: { className: string; confidence: number }[];
}

export type ModelLoadState =
  | { state: 'ready' }
  | { state: 'missing_model'; cropId: string; classes: string[] }
  | { state: 'load_error'; cropId: string; detail: string };

const modelCache = new Map<string, tf.GraphModel | tf.LayersModel>();
const classCache = new Map<string, ModelClassInfo[]>();

function parseMetadata(cropId: string): ModelClassInfo[] {
  const cached = classCache.get(cropId);
  if (cached) return cached;
  const el = document.getElementById(`tm-metadata-${cropId}`);
  if (!el?.textContent) return [];
  try {
    const labels: string[] = JSON.parse(el.textContent);
    const parsed = labels.map((className) => ({
      className,
      isHealthy: /healthy/i.test(className),
    }));
    classCache.set(cropId, parsed);
    return parsed;
  } catch {
    return [];
  }
}

async function fetchClassLabels(cropId: string): Promise<ModelClassInfo[] | null> {
  try {
    const res = await fetch(`${MODEL_BASE}/${cropId}/metadata.json`);
    if (!res.ok) return null;
    const data = (await res.json()) as { labels?: string[] };
    if (!Array.isArray(data.labels) || data.labels.length < 2) return null;
    const parsed = data.labels.map((className) => ({
      className,
      isHealthy: /healthy/i.test(className),
    }));
    classCache.set(cropId, parsed);
    return parsed;
  } catch {
    return null;
  }
}

export async function loadModel(cropId: string): Promise<ModelLoadState> {
  if (modelCache.has(cropId)) {
    return classCache.has(cropId)
      ? { state: 'ready' }
      : { state: 'missing_model', cropId, classes: [] };
  }

  const labels = await fetchClassLabels(cropId);
  if (!labels) {
    return {
      state: 'missing_model',
      cropId,
      classes: [],
    };
  }

  try {
    const model = await tf.loadLayersModel(
      `${MODEL_BASE}/${cropId}/model.json`
    );
    modelCache.set(cropId, model);
    return { state: 'ready' };
  } catch (err) {
    return {
      state: 'load_error',
      cropId,
      detail: err instanceof Error ? err.message : 'Unknown loading failure',
    };
  }
}

export function isModelReady(cropId: string): boolean {
  return modelCache.has(cropId) && classCache.has(cropId);
}

export function getModelClassNames(cropId: string): string[] {
  return (classCache.get(cropId) ?? [])
    .map((item) => item.className)
    .filter((name) => name.trim().toLowerCase() !== 'unknown');
}

function preprocess(img: HTMLImageElement): tf.Tensor {
  return tf.tidy(() => {
    const tensor = tf.browser
      .fromPixels(img)
      .resizeBilinear([INPUT_SIZE, INPUT_SIZE])
      .toFloat()
      .div(127.5)
      .sub(1)
      .expandDims(0);
    return tensor;
  });
}

export async function predictFromImage(
  cropId: string,
  img: HTMLImageElement
): Promise<ModelPrediction> {
  const model = modelCache.get(cropId);
  const classes = classCache.get(cropId);
  if (!model || !classes) {
    throw new Error('Model not loaded for this crop');
  }

  const tensor = preprocess(img);
  let output: tf.Tensor;
  try {
    output = model.predict(tensor) as tf.Tensor;
  } finally {
    tensor.dispose();
  }

  const probs = Array.from((await output.data()) as Float32Array);
  output.dispose();
  if (probs.length !== classes.length || probs.length === 0 || probs.some((p) => !Number.isFinite(p) || p < 0 || p > 1)) {
    return { status: 'unknown', className: null, confidence: 0, topAlternatives: [] };
  }

  const ranked = probs
    .map((p, i) => ({
      className: classes[i].className,
      isHealthy: classes[i].isHealthy,
      confidence: p,
    }))
    .sort((a, b) => b.confidence - a.confidence);

  const top = ranked[0];
  if (!top || !top.className) return { status: 'unknown', className: null, confidence: 0, topAlternatives: [] };
  const alternatives = ranked
    .slice(1, 4)
    .map(({ className, confidence }) => ({ className, confidence }));

  let status: PredictionStatus;
  if (top.confidence < LOW_CONFIDENCE_THRESHOLD) {
    status = 'low_confidence';
  } else if (top.className.trim().toLowerCase() === 'unknown') {
    // Teachable Machine's explicit Unknown class must never be treated as a disease.
    status = 'unknown';
  } else if (top.isHealthy) {
    status = 'healthy';
  } else {
    status = 'recognized';
  }

  return {
    status,
    className: top.className,
    confidence: top.confidence,
    topAlternatives: alternatives,
  };
}

export function makeImageElement(dataUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode image'));
    img.src = dataUrl;
  });
}

/** Crops that currently have trained model files available. */
export async function detectAvailableModelCrops(): Promise<Crop[]> {
  const checks = await Promise.all(
    CROPS.filter((crop) => (MODEL_SUPPORTED_CROP_IDS as readonly string[]).includes(crop.id)).map(async (crop) => {
      try {
        const res = await fetch(`${MODEL_BASE}/${crop.id}/metadata.json`);
        return res.ok ? crop : null;
      } catch {
        return null;
      }
    })
  );
  return checks.filter((c): c is Crop => c !== null);
}
