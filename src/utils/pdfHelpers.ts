import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorkerUrl;

export { pdfjsLib };

export function downloadUint8ArrayAsFile(data: Uint8Array, filename: string, mimeType = 'application/pdf') {
  const blob = new Blob([new Uint8Array(data)], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(sizes.length - 1, Math.floor(Math.log(bytes) / Math.log(k)));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

export { parsePageRanges } from './toolCalculations';

/**
 * Generates a realistic multi-page sample PDF completely offline for instant demos.
 */
export async function createSamplePdfBytes(
  title = 'ZapKitly Sample Document',
  pageCount = 3
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontReg = await doc.embedFont(StandardFonts.Helvetica);

  for (let i = 1; i <= pageCount; i++) {
    const page = doc.addPage([612, 792]);
    page.drawRectangle({
      x: 40,
      y: 700,
      width: 532,
      height: 52,
      color: rgb(0.95, 0.96, 1),
      borderColor: rgb(0.31, 0.27, 0.9),
      borderWidth: 1,
    });
    page.drawText(`${title} — Page ${i} of ${pageCount}`, {
      x: 56,
      y: 720,
      size: 16,
      font: fontBold,
      color: rgb(0.1, 0.12, 0.25),
    });
    page.drawText(
      `Generated 100% locally in your browser with ZapKitly PDF Engine.`,
      {
        x: 56,
        y: 660,
        size: 11,
        font: fontReg,
        color: rgb(0.3, 0.35, 0.45),
      }
    );
    page.drawRectangle({
      x: 56,
      y: 440,
      width: 500,
      height: 180,
      color: rgb(0.98, 0.98, 0.99),
      borderColor: rgb(0.85, 0.87, 0.92),
      borderWidth: 1,
    });
    page.drawText(`Section ${i}.1 — Client-Side Verification Sample Block`, {
      x: 74,
      y: 590,
      size: 12,
      font: fontBold,
      color: rgb(0.2, 0.25, 0.35),
    });
    page.drawText(
      `Zero server uploads. All PDF bytes stay inside your local browser memory.`,
      {
        x: 74,
        y: 560,
        size: 10,
        font: fontReg,
        color: rgb(0.35, 0.4, 0.5),
      }
    );
  }

  return doc.save();
}

export async function renderPdfPagesToDataUrls(
  pdfBytes: Uint8Array,
  dpi = 120,
  format: 'image/png' | 'image/jpeg' = 'image/png',
  quality = 0.85
): Promise<{ pageNumber: number; dataUrl: string; width: number; height: number }[]> {
  const scale = dpi / 72;
  const loadingTask = pdfjsLib.getDocument({ data: pdfBytes.slice() });
  const pdf = await loadingTask.promise;
  const results: { pageNumber: number; dataUrl: string; width: number; height: number }[] = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.floor(viewport.width));
    canvas.height = Math.max(1, Math.floor(viewport.height));
    const ctx = canvas.getContext('2d');
    if (!ctx) continue;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({ canvasContext: ctx, viewport, canvas }).promise;
    results.push({
      pageNumber: i,
      dataUrl: canvas.toDataURL(format, quality),
      width: canvas.width,
      height: canvas.height,
    });
  }

  return results;
}
