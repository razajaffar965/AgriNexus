/**
 * n8n workflow integration layer (Phase 2).
 *
 * All workflow hooks are optional and driven by the
 * VITE_N8N_WEBHOOK_BASE_URL environment variable. When unconfigured,
 * every call is a silent no-op so the app runs fully offline.
 *
 * Security note: webhook secrets must never be embedded in frontend code.
 * Any authenticated workflows should be proxied through the Python backend.
 */

const BASE_URL = import.meta.env.VITE_N8N_WEBHOOK_BASE_URL as
  | string
  | undefined

interface TriggerResult {
  ok: boolean
  skipped?: boolean
  error?: unknown
}

export const workflowsAvailable = Boolean(BASE_URL)

export async function triggerWorkflow(
  path: string,
  payload: Record<string, unknown>
): Promise<TriggerResult> {
  if (!BASE_URL) return { ok: true, skipped: true }

  try {
    const res = await fetch(`${BASE_URL}/${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    return { ok: res.ok }
  } catch (error) {
    return { ok: false, error }
  }
}

// Example future hooks (no-ops until VITE_N8N_WEBHOOK_BASE_URL is set):
// - saveAnalysisRecord
// - notifyFarmer
// - fetchRainfallBeforeSpraying
// - generateReport
// - compareMandiPrices
