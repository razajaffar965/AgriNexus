import { auth } from '@/services/firebase';
import type { AdvisoryContent } from '@/types';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)
  ?.trim()
  .replace(/\/+$/, '');

export interface AdvisoryRequest {
  cropId: string;
  modelLabel: string;
  language: 'en' | 'ur';
  confidence: number;
}

function unavailable(language: 'en' | 'ur', notice?: string): AdvisoryContent {
  return {
    available: false,
    language,
    no_medicine_recommendation: true,
    notice: notice ?? (language === 'ur'
      ? 'زرعی معلوماتی نظام سے رابطہ نہیں ہو سکا۔ فی الحال اس نتیجے کی بنیاد پر دوا تجویز نہیں کی جا سکتی۔'
      : 'The agricultural knowledge service could not be reached. No medicine recommendation can be made from this result.'),
    sections: [],
    references: [],
  };
}

export async function fetchDiseaseAdvisory(request: AdvisoryRequest): Promise<AdvisoryContent> {
  if (!API_BASE_URL) {
    return unavailable(request.language, request.language === 'ur'
      ? 'بیک اینڈ API کا پتہ مقرر نہیں ہے۔ اس لیے مستند مشورہ حاصل نہیں کیا جا سکا۔'
      : 'The backend API URL is not configured, so a source-backed advisory could not be retrieved.');
  }

  const user = auth?.currentUser;
  if (!user) {
    return unavailable(request.language, request.language === 'ur'
      ? 'مشورہ حاصل کرنے کے لیے دوبارہ لاگ اِن کریں۔'
      : 'Please sign in again to retrieve the agricultural advisory.');
  }

  try {
    const token = await user.getIdToken();
    const response = await fetch(`${API_BASE_URL}/api/v1/advisories`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        crop_id: request.cropId,
        model_label: request.modelLabel,
        language: request.language,
        confidence: request.confidence,
      }),
    });

    if (!response.ok) {
      let detail = `Advisory service returned ${response.status}.`;
      try {
        const body = await response.json() as { detail?: string };
        if (body.detail) detail = body.detail;
      } catch {
        // Keep the HTTP status message.
      }
      return unavailable(request.language, detail);
    }

    const data = await response.json() as AdvisoryContent;
    if (!data || typeof data.available !== 'boolean' || !Array.isArray(data.sections)) {
      return unavailable(request.language);
    }
    return {
      ...data,
      language: request.language,
      sections: data.sections,
      references: Array.isArray(data.references) ? data.references : [],
    };
  } catch {
    return unavailable(request.language, request.language === 'ur'
      ? 'زرعی معلوماتی نظام سے رابطہ نہیں ہو سکا۔ براہِ کرم بیک اینڈ اور انٹرنیٹ کنکشن چیک کریں۔'
      : 'Could not reach the agricultural knowledge service. Check the backend and internet connection.');
  }
}
