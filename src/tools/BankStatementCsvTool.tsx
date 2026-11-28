import { useMemo, useState } from 'react';
import { Copy, Check, Download, Sparkles, BookmarkPlus, Trash2, Plus } from 'lucide-react';
import {
  parseBankStatementText,
  transactionsToCsv,
  type BankTransaction,
} from '../utils/toolCalculations';
import { clearToolHistory, loadToolHistory, saveToolHistory } from '../utils/historyStorage';
import { LocalHistoryPanel } from '../components/LocalHistoryPanel';

const SLUG = 'bank-statement-to-csv';

const SAMPLE_TEXT = `
01/14/2026 AWS Cloud Services -$48.90 $4,120.10
01/15/2026 Stripe Payout ACH Credit $1,240.00 $5,360.10
01/16/2026 GitHub Organization ($19.00) $5,341.10
01/18/2026 Whole Foods Market - $84.25
01/20/2026 Client Direct Deposit Payroll +$3,850.00
01/22/2026 OpenAI API Usage -$120.50
`;

export function BankStatementCsvTool() {
  const [rawText, setRawText] = useState<string>(SAMPLE_TEXT);
  const [transactions, setTransactions] = useState<BankTransaction[]>(() =>
    parseBankStatementText(SAMPLE_TEXT)
  );
  const [history, setHistory] = useState(() => loadToolHistory<BankTransaction[]>(SLUG));
  const [copied, setCopied] = useState(false);

  const handleParse = (text: string) => {
    setRawText(text);
    setTransactions(parseBankStatementText(text));
  };

  const handleLoadSample = () => {
    handleParse(SAMPLE_TEXT);
  };

  const handleUpdateTx = (id: string, field: keyof BankTransaction, val: string | number) => {
    setTransactions((prev) =>
      prev.map((tx) => {
        if (tx.id !== id) return tx;
        if (field === 'amount') {
          const num = typeof val === 'number' ? val : parseFloat(val);
          return { ...tx, amount: Number.isFinite(num) ? Math.max(0, num) : 0 };
        }
        return { ...tx, [field]: val };
      })
    );
  };

  const handleDeleteTx = (id: string) => {
    setTransactions((prev) => prev.filter((tx) => tx.id !== id));
  };

  const handleAddRow = () => {
    setTransactions((prev) => [
      ...prev,
      {
        id: `tx-${Date.now()}`,
        date: new Date().toISOString().slice(5, 10).replace('-', '/'),
        description: 'New Merchant Item',
        amount: 25.0,
        debitOrCredit: 'debit',
        type: 'debit',
      },
    ]);
  };

  const csvOutput = useMemo(() => transactionsToCsv(transactions), [transactions]);

  const totalDebits = useMemo(
    () => transactions.filter((t) => t.type === 'debit').reduce((sum, t) => sum + t.amount, 0),
    [transactions]
  );
  const totalCredits = useMemo(
    () => transactions.filter((t) => t.type === 'credit').reduce((sum, t) => sum + t.amount, 0),
    [transactions]
  );

  const handleSaveHistory = () => {
    const summary = `${transactions.length} transactions parsed ($${totalCredits.toFixed(2)} in, $${totalDebits.toFixed(2)} out)`;
    const next = saveToolHistory(SLUG, summary, transactions);
    setHistory(next);
  };

  const handleCopyCsv = async () => {
    try {
      await navigator.clipboard.writeText(csvOutput);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore
    }
  };

  const handleDownloadCsv = () => {
    const blob = new Blob([csvOutput], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'zapkitly-bank-statements-cleaned.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
          Parsed Transactions: <strong className="font-mono text-slate-900 dark:text-white">{transactions.length} rows</strong>
        </span>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleLoadSample}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Sparkles className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            <span>Load Sample Data</span>
          </button>
          <button
            type="button"
            onClick={handleSaveHistory}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <BookmarkPlus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Save to History</span>
          </button>
          <button
            type="button"
            onClick={handleCopyCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{copied ? 'Copied' : 'Copy CSV'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Download CSV</span>
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Raw Text Input */}
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-4 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Raw PDF or Bank Text
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Paste messy bank statement text or receipt items below. Our parser auto-extracts dates, descriptions, and amounts.
            </p>
          </div>

          <textarea
            value={rawText}
            onChange={(e) => handleParse(e.target.value)}
            placeholder="Paste raw bank statement text here..."
            rows={14}
            className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs tabular-nums text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-950">
            <div className="flex justify-between py-1">
              <span className="text-slate-500">Total Credits (Inflow):</span>
              <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                +${totalCredits.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-500">Total Debits (Outflow):</span>
              <span className="font-mono font-semibold text-rose-600 dark:text-rose-400">
                -${totalDebits.toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        {/* Editable Preview Table */}
        <div className="space-y-6 lg:col-span-8">
          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Live Editable Preview Table
              </h3>
              <button
                type="button"
                onClick={handleAddRow}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add Row</span>
              </button>
            </div>

            <div className="mt-4 overflow-x-auto">
              {transactions.length === 0 ? (
                <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
                  No transactions detected yet. Paste text on the left or click Load Sample Data.
                </div>
              ) : (
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                      <th className="pb-2.5 font-medium">Date</th>
                      <th className="pb-2.5 font-medium">Description</th>
                      <th className="pb-2.5 font-medium">Amount ($)</th>
                      <th className="pb-2.5 font-medium">Type</th>
                      <th className="pb-2.5 text-right font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {transactions.map((tx) => (
                      <tr key={tx.id}>
                        <td className="py-2.5 pr-3">
                          <input
                            type="text"
                            value={tx.date}
                            onChange={(e) => handleUpdateTx(tx.id, 'date', e.target.value)}
                            className="w-24 rounded border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                          />
                        </td>
                        <td className="py-2.5 pr-3">
                          <input
                            type="text"
                            value={tx.description}
                            onChange={(e) => handleUpdateTx(tx.id, 'description', e.target.value)}
                            className="w-full min-w-[200px] rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                          />
                        </td>
                        <td className="py-2.5 pr-3">
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            value={tx.amount}
                            onChange={(e) => handleUpdateTx(tx.id, 'amount', e.target.value)}
                            className="w-28 rounded border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-xs tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                          />
                        </td>
                        <td className="py-2.5 pr-3">
                          <select
                            value={tx.type}
                            onChange={(e) =>
                              handleUpdateTx(tx.id, 'type', e.target.value as 'debit' | 'credit')
                            }
                            className="rounded border border-slate-200 bg-slate-50 px-2 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                          >
                            <option value="debit">Debit</option>
                            <option value="credit">Credit</option>
                          </select>
                        </td>
                        <td className="py-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteTx(tx.id)}
                            aria-label="Delete transaction row"
                            className="rounded p-1 text-slate-400 transition-colors hover:text-rose-600 dark:hover:text-rose-400"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          <LocalHistoryPanel
            entries={history}
            onRestore={(payload) => setTransactions(payload)}
            onClear={() => {
              clearToolHistory(SLUG);
              setHistory([]);
            }}
          />
        </div>
      </div>
    </div>
  );
}
