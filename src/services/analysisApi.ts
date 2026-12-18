import { auth } from '@/services/firebase';
import type { AdvisoryContent, AnalysisRecord, PredictionStatus, SourceReference } from '@/types';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)
  ?.trim()
  .replace(/\/+$/, '');

interface AnalysisApiRecord {
  id: string;
  created_at: string;
  crop_id: string;
  crop: string;
  status: PredictionStatus;
  disease: string | null;
  confidence: number;
  model_label?: string;
  language?: 'en' | 'ur';
  advisory_document_id?: string;
  advisory?: AdvisoryContent;
  message?: string;
  symptoms?: string[];
  causes?: string[];
  treatment?: string[];
  prevention?: string[];
  references?: SourceReference[];
}

function getApiUrl(path: string): string {
  if (!API_BASE_URL) {
    throw new Error(
      'The backend URL is not configured. Add VITE_API_BASE_URL to the frontend .env.local file and restart Vite.'
    );
  }
  return `${API_BASE_URL}${path}`;
}

async function authorizedRequest(path: string, init: RequestInit = {}): Promise<Response> {
  const currentUser = auth?.currentUser;
  if (!currentUser) {
    throw new Error('Please sign in again before synchronizing your analysis history.');
  }

  const token = await currentUser.getIdToken();
  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${token}`);
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const url = getApiUrl(path);
  let response: Response;
  try {
    response = await fetch(url, { ...init, headers });
  } catch {
    throw new Error('Cannot reach the AgriNexus backend. Check that FastAPI is running and the API URL is correct.');
  }

  if (!response.ok) {
    let message = `Backend request failed (${response.status}).`;
    try {
      const body = (await response.json()) as { detail?: unknown };
      if (typeof body.detail === 'string') message = body.detail;
    } catch {
      // Keep the HTTP status message when the backend did not return JSON.
    }
    throw new Error(message);
  }

  return response;
}

function fromApiRecord(record: AnalysisApiRecord): AnalysisRecord {
  return {
    id: record.id,
    createdAt: record.created_at,
    image: undefined,
    cropId: record.crop_id,
    crop: record.crop,
    status: record.status,
    disease: record.disease,
    confidence: record.confidence,
    modelLabel: record.model_label,
    language: record.language,
    advisoryDocumentId: record.advisory_document_id,
    advisory: record.advisory,
    message: record.message,
    symptoms: record.symptoms,
    causes: record.causes,
    treatment: record.treatment,
    prevention: record.prevention,
    references: record.references,
  };
}

function toApiRecord(record: AnalysisRecord) {
  return {
    record_id: record.id,
    created_at: record.createdAt,
    crop_id: record.cropId,
    crop: record.crop,
    status: record.status,
    disease: record.disease,
    confidence: record.confidence,
    model_label: record.modelLabel,
    language: record.language,
    advisory_document_id: record.advisoryDocumentId,
    advisory: record.advisory,
    message: record.message,
    symptoms: record.symptoms,
    causes: record.causes,
    treatment: record.treatment,
    prevention: record.prevention,
    references: record.references,
  };
}

export async function listAnalyses(limit = 60): Promise<AnalysisRecord[]> {
  const response = await authorizedRequest(`/api/v1/analyses?limit=${limit}`);
  const data = (await response.json()) as AnalysisApiRecord[];
  return Array.isArray(data) ? data.map(fromApiRecord) : [];
}

export async function createAnalysis(record: AnalysisRecord): Promise<AnalysisRecord> {
  const response = await authorizedRequest('/api/v1/analyses', {
    method: 'POST',
    body: JSON.stringify(toApiRecord(record)),
  });
  const saved = (await response.json()) as AnalysisApiRecord;
  return fromApiRecord(saved);
}

export async function deleteAnalysis(id: string): Promise<void> {
  await authorizedRequest(`/api/v1/analyses/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export function isBackendConfigured(): boolean {
  return Boolean(API_BASE_URL);
}
