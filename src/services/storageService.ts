import type { AnalysisRecord } from '@/types';

const STORAGE_PREFIX = 'agrinexus-history:';
const MAX_RECORDS = 60;
const keyFor = (uid: string) => `${STORAGE_PREFIX}${encodeURIComponent(uid)}`;

type StoredAnalysis = AnalysisRecord & { _synced?: boolean };

function loadStoredHistory(uid: string): StoredAnalysis[] {
  if (!uid) return [];
  try {
    const raw = localStorage.getItem(keyFor(uid));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as StoredAnalysis[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveStoredHistory(uid: string, records: StoredAnalysis[]): void {
  if (!uid) return;
  try {
    localStorage.setItem(keyFor(uid), JSON.stringify(records.slice(0, MAX_RECORDS)));
  } catch {
    // MongoDB remains the authoritative history store after a successful sync.
  }
}

/** All records cached on this device, including records already synced to MongoDB. */
export function loadCachedHistory(uid: string): AnalysisRecord[] {
  return loadStoredHistory(uid).map(({ _synced: _ignored, ...record }) => record);
}

/** Unsynced local records are retained as an outbox and retried when the API returns. */
export function loadHistory(uid: string): AnalysisRecord[] {
  return loadStoredHistory(uid)
    .filter((record) => record._synced !== true)
    .map(({ _synced: _ignored, ...record }) => record);
}

export function addRecord(uid: string, record: AnalysisRecord): AnalysisRecord[] {
  const updated: StoredAnalysis[] = [
    { ...record, _synced: false },
    ...loadStoredHistory(uid).filter((item) => item.id !== record.id),
  ].slice(0, MAX_RECORDS);
  saveStoredHistory(uid, updated);
  return loadHistory(uid);
}

export function markSynced(uid: string, id: string): void {
  const updated = loadStoredHistory(uid).map((record) =>
    record.id === id ? { ...record, _synced: true } : record
  );
  saveStoredHistory(uid, updated);
}

export function deleteRecord(uid: string, id: string): AnalysisRecord[] {
  const updated = loadStoredHistory(uid).filter((record) => record.id !== id);
  saveStoredHistory(uid, updated);
  return loadHistory(uid);
}

export function clearHistory(uid: string): void {
  saveStoredHistory(uid, []);
}

/** Image previews are cached only on this device and are never uploaded to MongoDB. */
export function getImagePreview(uid: string, recordId: string): string | undefined {
  if (!uid || !recordId) return undefined;
  return loadStoredHistory(uid).find((record) => record.id === recordId)?.image;
}

export function deleteImagePreview(uid: string, recordId: string): void {
  const updated = loadStoredHistory(uid).map((record) => {
    if (record.id !== recordId) return record;
    const { image: _image, ...withoutImage } = record;
    return withoutImage as StoredAnalysis;
  });
  saveStoredHistory(uid, updated);
}
