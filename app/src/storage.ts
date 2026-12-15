import { useEffect, useState } from 'react';
import type { Progress } from './types';
const key = 'orbit-house-private-v1';
const empty: Progress = { saved: [], steps: {}, lessons: {}, notes: {}, habits: {}, projects: {}, draft: {}, interests: [] };
function read(): Progress {
  try {
    const data = JSON.parse(localStorage.getItem(key) || '{}');
    const next = { ...empty, ...data };
    for (const field of ['steps', 'lessons', 'notes', 'habits', 'projects', 'draft'])
      if (!next[field] || typeof next[field] !== 'object' || Array.isArray(next[field]))
        next[field] = {};
    for (const field of ['saved', 'interests'])
      if (!Array.isArray(next[field]))
        next[field] = [];
    return next;
  }
  catch {
    return { ...empty };
  }
}
export function useProgress() {
  const [progress, set] = useState<Progress>(read), [error, setError] = useState('');
  useEffect(() => { const sync = () => set(read()); addEventListener('storage', sync); addEventListener('orbit-progress', sync); return () => { removeEventListener('storage', sync); removeEventListener('orbit-progress', sync); }; }, []);
  function update(patch: Partial<Progress>) {
    const current = read(), next = { ...current, ...patch }; for (const field of ['steps', 'lessons', 'notes', 'habits', 'projects', 'draft'] as const)
      if (patch[field])
        next[field] = { ...current[field], ...patch[field] } as never; set(next); try {
          localStorage.setItem(key, JSON.stringify(next));
          dispatchEvent(new Event('orbit-progress'));
        }
    catch {
      setError('Storage is unavailable. Export your progress before leaving.');
    }
  }
  function download(name: string, body: string, type: string) { const url = URL.createObjectURL(new Blob([body], { type })); const a = document.createElement('a'); a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
  return { progress, update, error, download, backup: () => download('orbit-private-progress.json', JSON.stringify(read(), null, 2), 'application/json') };
}
