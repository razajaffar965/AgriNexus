import { auth } from '@/services/firebase';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)
  ?.trim()
  .replace(/\/+$/, '');

export interface AssistantAnswer {
  found: boolean;
  answer: string;
  sources: { title: string; url: string }[];
}

export async function queryAgriculturalAssistant(
  question: string,
  language: 'en' | 'ur'
): Promise<AssistantAnswer> {
  if (!API_BASE_URL) throw new Error('The AgriNexus backend URL is not configured.');
  const user = auth?.currentUser;
  if (!user) throw new Error('Please sign in again to use the agricultural assistant.');

  const token = await user.getIdToken();
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/v1/assistant/query`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ question, language }),
    });
  } catch {
    throw new Error('Could not reach the AgriNexus knowledge service. Check that FastAPI is running.');
  }

  if (!response.ok) {
    let detail = `Knowledge service returned ${response.status}.`;
    try {
      const body = await response.json() as { detail?: string };
      if (body.detail) detail = body.detail;
    } catch {
      // Keep generic status.
    }
    throw new Error(detail);
  }
  const data = await response.json() as AssistantAnswer;
  if (typeof data.answer !== 'string' || !Array.isArray(data.sources)) {
    throw new Error('The knowledge service returned an invalid response.');
  }
  return data;
}
