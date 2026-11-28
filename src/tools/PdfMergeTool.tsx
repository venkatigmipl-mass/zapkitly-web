import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { Upload, ArrowUp, ArrowDown, Trash2, Download, Sparkles, FileText } from 'lucide-react';
import { createSamplePdfBytes, downloadUint8ArrayAsFile, formatBytes } from '../utils/pdfHelpers';

interface PdfFileEntry {
  id: string;
  name: string;
  size: number;
  pageCount: number;
  bytes: Uint8Array;
}

export function PdfMergeTool() {
  const [files, setFiles] = useState<PdfFileEntry[]>([]);
  const [isMerging, setIsMerging] = useState(false);
  const [error, setError] = useState('');

  const addPdfBytes = async (name: string, bytes: Uint8Array) => {
    try {
      const doc = await PDFDocument.load(bytes);
      setFiles((prev) => [
        ...prev,
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name,
          size: bytes.byteLength,
          pageCount: doc.getPageCount(),
          bytes,
        },
      ]);
      setError('');
    } catch {
      setError(`Could not parse "${name}". Make sure it is a valid, unencrypted PDF file.`);
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files;
    if (!selected) return;
    for (const file of Array.from(selected)) {
      const buffer = await file.arrayBuffer();
      await addPdfBytes(file.name, new Uint8Array(buffer));
    }
    e.target.value = '';
  };

  const handleLoadSample = async () => {
    const pdf1 = await createSamplePdfBytes('Client Proposal Q4', 2);
    const pdf2 = await createSamplePdfBytes('Service Agreement Appendix', 2);
    setFiles([]);
    await addPdfBytes('01-client-proposal.pdf', pdf1);
    await addPdfBytes('02-service-appendix.pdf', pdf2);
  };

  const moveItem = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= files.length) return;
    setFiles((prev) => {
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const handleMergeAndDownload = async () => {
    if (files.length === 0) return;
    setIsMerging(true);
    setError('');
    try {
      const merged = await PDFDocument.create();
      for (const entry of files) {
        const src = await PDFDocument.load(entry.bytes);
        const copiedPages = await merged.copyPages(src, src.getPageIndices());
        copiedPages.forEach((p) => merged.addPage(p));
      }
      const outBytes = await merged.save();
      downloadUint8ArrayAsFile(outBytes, 'zapkitly-merged.pdf');
    } catch {
      setError('Failed to merge one of the PDF documents. Please verify none are password-protected.');
    } finally {
      setIsMerging(false);
    }
  };

  const totalPages = files.reduce((sum, f) => sum + f.pageCount, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
          Combine multiple PDF files in-browser with zero server uploads
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleLoadSample}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Sparkles className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>Load Sample PDFs</span>
          </button>
          <button
            type="button"
            disabled={files.length === 0 || isMerging}
            onClick={handleMergeAndDownload}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{isMerging ? 'Merging...' : `Merge & Download (${totalPages} pages)`}</span>
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center transition-colors hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-950">
          <Upload className="h-8 w-8 text-indigo-500" />
          <span className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">
            Click to upload multiple PDF files
          </span>
          <span className="mt-1 text-xs text-slate-500">
            Reorder files below before merging into one PDF
          </span>
          <input
            type="file"
            accept="application/pdf"
            multiple
            onChange={handleUpload}
            className="sr-only"
          />
        </label>

        {error && (
          <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300">
            {error}
          </div>
        )}

        {files.length > 0 && (
          <div className="mt-6 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
              <span>Merge Queue ({files.length} files · {totalPages} total pages)</span>
              <button
                type="button"
                onClick={() => setFiles([])}
                className="text-rose-600 hover:underline"
              >
                Clear Queue
              </button>
            </div>

            {files.map((file, idx) => (
              <div
                key={file.id}
                className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-950"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-indigo-100 font-mono text-xs font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                    {idx + 1}
                  </span>
                  <FileText className="h-4 w-4 shrink-0 text-slate-400" />
                  <div className="truncate">
                    <p className="truncate text-sm font-medium text-slate-900 dark:text-white">{file.name}</p>
                    <p className="font-mono text-xs text-slate-500">
                      {file.pageCount} {file.pageCount === 1 ? 'page' : 'pages'} · {formatBytes(file.size)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    aria-label={`Move ${file.name} up`}
                    disabled={idx === 0}
                    onClick={() => moveItem(idx, -1)}
                    className="rounded p-1.5 text-slate-500 hover:bg-slate-200 disabled:opacity-30 dark:hover:bg-slate-800"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Move ${file.name} down`}
                    disabled={idx === files.length - 1}
                    onClick={() => moveItem(idx, 1)}
                    className="rounded p-1.5 text-slate-500 hover:bg-slate-200 disabled:opacity-30 dark:hover:bg-slate-800"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove ${file.name}`}
                    onClick={() => setFiles((prev) => prev.filter((f) => f.id !== file.id))}
                    className="rounded p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
