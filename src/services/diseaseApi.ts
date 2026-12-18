import type { PredictionResponse } from '@/types';

/**
 * Optional server-side prediction path.
 *
 * Used only when VITE_API_BASE_URL is configured. When the Python (FastAPI)
 * backend is not deployed, the app uses in-browser TensorFlow.js models via
 * src/services/diseaseModel.ts instead. No mock responses are produced here.
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL as string | undefined;
const TIMEOUT_MS = 30000;

export const backendConfigured = Boolean(API_BASE_URL);

export class ApiClientError extends Error {
  constructor(
    message: string,
    public code: 'network' | 'timeout' | 'invalid_response' | 'invalid_image' | 'server'
  ) {
    super(message);
  }
}

export interface PredictParams {
  file: File;
  cropId?: string;
}

function isPredictionResponse(value: unknown): value is PredictionResponse {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  const allowed = [
    'recognized',
    'healthy',
    'low_confidence',
    'unknown',
    'invalid_image',
    'error',
  ];
  return (
    typeof v.status === 'string' &&
    allowed.includes(v.status) &&
    typeof v.confidence === 'number' &&
    typeof v.crop === 'string'
  );
}

function validateResponse(value: unknown): PredictionResponse {
  if (!isPredictionResponse(value)) {
    throw new ApiClientError(
      'Unexpected response shape from analysis service',
      'invalid_response'
    );
  }
  return value;
}

export async function predictDisease({
  file,
}: PredictParams): Promise<PredictionResponse> {
  if (!API_BASE_URL) {
    throw new ApiClientError('No backend URL configured', 'network');
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const formData = new FormData();
    formData.append('image', file);
    if (file.name) formData.append('filename', file.name);

    const res = await fetch(`${API_BASE_URL}/api/v1/predict`, {
      method: 'POST',
      body: formData,
      signal: controller.signal,
    });

    if (!res.ok) {
      throw new ApiClientError(
        `Analysis service returned ${res.status}`,
        'server'
      );
    }

    const data = await res.json();
    return validateResponse(data);
  } catch (err) {
    if (err instanceof ApiClientError) throw err;
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiClientError('Request timed out', 'timeout');
    }
    throw new ApiClientError('Network request failed', 'network');
  } finally {
    clearTimeout(timeout);
  }
}
