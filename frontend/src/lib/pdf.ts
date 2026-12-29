import * as pdfjsLib from 'pdfjs-dist';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).toString();

const API_BASE_URL =
  (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/+$/, '') ||
  'http://127.0.0.1:8000';

export class PdfExtractionError extends Error {
  code: 'NO_TEXT_LAYER' | 'BACKEND_OFFLINE' | 'INVALID_PDF';

  constructor(message: string, code: 'NO_TEXT_LAYER' | 'BACKEND_OFFLINE' | 'INVALID_PDF') {
    super(message);
    this.name = 'PdfExtractionError';
    this.code = code;
  }
}

async function extractWithPdfJs(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: buffer });
  const pdf = await loadingTask.promise;
  const pages: string[] = [];

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum += 1) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();
    const pageText = content.items
      .map((item) => ('str' in item ? item.str : ''))
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (pageText) {
      pages.push(pageText);
    }
  }

  return pages.join('\n\n').trim();
}

async function extractWithPythonBackend(file: File): Promise<string> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 15000);

  try {
    const form = new FormData();
    form.append('file', file);

    const response = await fetch(`${API_BASE_URL}/extract-pdf`, {
      method: 'POST',
      body: form,
      signal: controller.signal,
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      throw new PdfExtractionError(
        detail || `Falha ao extrair PDF no servidor (HTTP ${response.status}).`,
        'INVALID_PDF',
      );
    }

    const data = (await response.json()) as { extracted_text?: string };
    return (data.extracted_text ?? '').trim();
  } catch (err) {
    if (err instanceof PdfExtractionError) throw err;
    throw new PdfExtractionError(
      'Não foi possível ler o PDF localmente nem conectar ao servidor Python (http://127.0.0.1:8000).',
      'BACKEND_OFFLINE',
    );
  } finally {
    window.clearTimeout(timer);
  }
}

export async function extractPdfText(file: File): Promise<string> {
  let localText = '';

  try {
    localText = await extractWithPdfJs(file);
    if (localText.length >= 20) {
      return localText;
    }
  } catch {
    // Segue para o fallback do backend Python
  }

  const backendText = await extractWithPythonBackend(file);
  if (backendText.length >= 20) {
    return backendText;
  }

  if (localText.length > 0) {
    return localText;
  }

  throw new PdfExtractionError(
    'Este PDF não possui texto selecionável (pode ser imagem/escaneado). Cole o texto manualmente.',
    'NO_TEXT_LAYER',
  );
}