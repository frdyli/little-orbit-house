import { useEffect,useRef,useState } from 'react';
import { emptyProgress,importProgress,mergeProgress,migrateProgress } from './domain/progress';
import type { Progress } from './types';
const key = 'orbit-house-private-v1';
function read(fallback = emptyProgress()): Progress {
  try {
    return migrateProgress(JSON.parse(localStorage.getItem(key) || '{}'));
  }
  catch {
    return fallback;
  }
}
export function useProgress() {
  const [progress, set] = useState<Progress>(() => read()), [error, setError] = useState('');
  const latest = useRef(progress), failed = useRef(false);
  latest.current = progress;
  useEffect(() => {
    const sync = () => {
      if (failed.current)
        return; const p = read(latest.current); latest.current = p; set(p);
    }; addEventListener('storage', sync); addEventListener('orbit-progress', sync); return () => { removeEventListener('storage', sync); removeEventListener('orbit-progress', sync); };
  }, []);
  function persist(next: Progress) {
    latest.current = next; set(next); try {
      localStorage.setItem(key, JSON.stringify(next));
      failed.current = false;
      setError('');
      dispatchEvent(new Event('orbit-progress'));
    }
      catch {
        failed.current = true;
        setError('Browser storage is unavailable. Your current work remains in memory; export a backup before leaving.');
      }
  }
  function update(patch: Partial<Progress>) { persist(mergeProgress(failed.current ? latest.current : read(latest.current), patch)); }
  function download(name: string, body: string, type: string) { const url = URL.createObjectURL(new Blob([body], { type })); const a = document.createElement('a'); a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
  return { progress, update, error, download, backup: () => download('orbit-private-progress.json', JSON.stringify(latest.current, null, 2), 'application/json'), restore: (raw: string) => persist(importProgress(raw, latest.current)) };
}
