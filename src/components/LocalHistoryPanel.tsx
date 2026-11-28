import { History, Trash2, RotateCcw } from 'lucide-react';
import type { HistoryEntry } from '../utils/historyStorage';

interface LocalHistoryPanelProps<T> {
  entries: HistoryEntry<T>[];
  onRestore: (payload: T) => void;
  onClear: () => void;
}

export function LocalHistoryPanel<T>({ entries, onRestore, onClear }: LocalHistoryPanelProps<T>) {
  return (
    <section
      aria-label="Local calculation history"
      className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-slate-500 dark:text-slate-400" aria-hidden="true" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            LocalHistory (Saved on Device)
          </h3>
        </div>
        {entries.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 transition-colors hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear</span>
          </button>
        )}
      </div>

      {entries.length === 0 ? (
        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
          No saved runs yet. Click &ldquo;Save to History&rdquo; to store snapshots locally in your browser.
        </p>
      ) : (
        <ul className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
          {entries.map((entry) => (
            <li key={entry.id} className="flex items-center justify-between gap-3 py-2.5">
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium text-slate-800 dark:text-slate-200">
                  {entry.summary}
                </p>
                <p className="mt-0.5 text-[11px] tabular-nums text-slate-400">
                  {new Date(entry.timestamp).toLocaleString()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onRestore(entry.payload)}
                className="inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Restore</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
