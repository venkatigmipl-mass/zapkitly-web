export interface HistoryEntry<T = Record<string, unknown>> {
  id: string;
  timestamp: string;
  summary: string;
  payload: T;
}

const PREFIX = 'zapkitly_history_v1_';
const MAX_ITEMS = 8;

export function loadToolHistory<T = Record<string, unknown>>(toolSlug: string): HistoryEntry<T>[] {
  if (typeof window === 'undefined' || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(`${PREFIX}${toolSlug}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveToolHistory<T = Record<string, unknown>>(
  toolSlug: string,
  summary: string,
  payload: T
): HistoryEntry<T>[] {
  const existing = loadToolHistory<T>(toolSlug);
  const newEntry: HistoryEntry<T> = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    summary,
    payload,
  };
  const next = [newEntry, ...existing].slice(0, MAX_ITEMS);
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(`${PREFIX}${toolSlug}`, JSON.stringify(next));
    } catch {
      // Ignore quota errors cleanly
    }
  }
  return next;
}

export function clearToolHistory(toolSlug: string): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.removeItem(`${PREFIX}${toolSlug}`);
  } catch {
    // Ignore storage errors
  }
}
