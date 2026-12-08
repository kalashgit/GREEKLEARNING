import { useCallback, useEffect, useState } from 'react';
import {
  applyResult, emptyProgress, loadProgress, logSession, saveProgress,
  type ProgressData, type Result, type SessionLog,
} from '../lib/progress';

export function useProgress() {
  const [data, setData] = useState<ProgressData>(loadProgress);
  useEffect(() => { saveProgress(data); }, [data]);

  const record = useCallback((id: string, r: Result) => setData(d => applyResult(d, id, r)), []);
  const addSession = useCallback((log: SessionLog) => setData(d => logSession(d, log)), []);
  const reset = useCallback(() => setData(emptyProgress()), []);
  return { data, record, addSession, reset };
}
