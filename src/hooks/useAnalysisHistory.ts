import { useCallback, useEffect, useState } from 'react';
import type { AnalysisRecord } from '@/types';
import * as storage from '@/services/storageService';
import * as analysisApi from '@/services/analysisApi';
import { useAuth } from '@/context/AuthContext';

function withLocalPreview(uid: string, record: AnalysisRecord): AnalysisRecord {
  return {
    ...record,
    image: record.image || storage.getImagePreview(uid, record.id),
  };
}

function newestFirst(records: AnalysisRecord[]): AnalysisRecord[] {
  return [...records].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function useAnalysisHistory() {
  const { user } = useAuth();
  const uid = user?.uid ?? '';
  const [records, setRecords] = useState<AnalysisRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    if (!uid) {
      setRecords([]);
      setError(null);
      setLoading(false);
      return () => {
        active = false;
      };
    }

    const loadAndSync = async () => {
      setLoading(true);
      setError(null);

      // Older versions stored full records locally. Keep them as a retry queue and
      // migrate them to MongoDB using their existing IDs (the API upsert is idempotent).
      const pendingAtStart = storage.loadHistory(uid);
      if (active) setRecords(newestFirst(pendingAtStart.map((item) => withLocalPreview(uid, item))));

      let failedSyncs = 0;
      for (const pending of pendingAtStart) {
        try {
          const saved = await analysisApi.createAnalysis(pending);
          storage.markSynced(uid, pending.id);
          if (active) {
            setRecords((current) => newestFirst([
              ...current.filter((item) => item.id !== saved.id),
              withLocalPreview(uid, saved),
            ]));
          }
        } catch {
          failedSyncs += 1;
        }
      }

      try {
        const remoteRecords = await analysisApi.listAnalyses();
        const cachedNow = storage.loadCachedHistory(uid);
        const pendingNow = storage.loadHistory(uid);
        const remoteIds = new Set(remoteRecords.map((record) => record.id));
        const stillPending = pendingNow.filter((record) => !remoteIds.has(record.id));
        const localById = new Map(cachedNow.map((record) => [record.id, record]));
        if (active) {
          setRecords(newestFirst([
            ...remoteRecords.map((record) => withLocalPreview(uid, {
              ...record,
              image: localById.get(record.id)?.image,
            })),
            ...stillPending.map((record) => withLocalPreview(uid, record)),
          ]));
          setError(failedSyncs > 0
            ? 'Some older analyses are still waiting to sync. They remain saved on this device and will be retried.'
            : null);
        }
      } catch (err) {
        if (active) {
          const cachedNow = storage.loadCachedHistory(uid);
          setRecords(newestFirst(cachedNow.map((record) => withLocalPreview(uid, record))));
          setError(err instanceof Error
            ? `${err.message} Unsynced analyses remain saved on this device.`
            : 'Cloud history is unavailable. Unsynced analyses remain saved on this device.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadAndSync();
    return () => {
      active = false;
    };
  }, [uid]);

  const add = useCallback(async (record: AnalysisRecord) => {
    if (!uid) return;

    // Save locally first so a temporary backend outage does not discard the result.
    storage.addRecord(uid, record);
    setRecords((current) => newestFirst([
      record,
      ...current.filter((item) => item.id !== record.id),
    ]));

    try {
      const saved = await analysisApi.createAnalysis(record);
      storage.markSynced(uid, record.id);
      setRecords((current) => newestFirst([
        withLocalPreview(uid, saved),
        ...current.filter((item) => item.id !== saved.id),
      ]));
      setError(null);
    } catch (err) {
      setError(err instanceof Error
        ? `${err.message} This analysis is saved locally and will be retried.`
        : 'Could not sync this analysis. It is saved locally and will be retried.');
    }
  }, [uid]);

  const remove = useCallback(async (id: string): Promise<boolean> => {
    if (!uid) return false;

    const isPendingLocally = storage.loadHistory(uid).some((record) => record.id === id);
    try {
      if (!isPendingLocally) await analysisApi.deleteAnalysis(id);
      storage.deleteRecord(uid, id);
      setRecords((current) => current.filter((record) => record.id !== id));
      setError(null);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The analysis could not be deleted.');
      return false;
    }
  }, [uid]);

  return { records, loading, error, add, remove };
}
