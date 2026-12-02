import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { ToolLayout, RelatedToolItem } from '../components/ToolLayout';
import { TOOLS_SEO_9 } from '../data/toolsSeo9';
import { createWorker } from 'tesseract.js';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { Document, Packer, Paragraph, TextRun } from 'docx';
import {
  FileText,
  Upload,
  Camera,
  Copy,
  Check,
  Download,
  RotateCw,
  Sparkles,
  Sun,
  Moon,
  ShieldCheck,
  AlertTriangle,
  Loader2,
  Wand2,
  ClipboardPaste,
  FileType,
  X,
  RefreshCw,
} from 'lucide-react';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

interface ImageToTextPageProps {
  onNavigate: (path: string) => void;
}

type OcrLanguage = 'eng' | 'urd' | 'ara' | 'hin' | 'eng+urd';

interface PageSourceItem {
  id: string;
  label: string;
  dataUrl: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
}

const LANGUAGE_OPTIONS: { code: OcrLanguage; label: string; isRtl: boolean }[] = [
  { code: 'eng', label: 'English', isRtl: false },
  { code: 'urd', label: 'Urdu (اردو)', isRtl: true },
  { code: 'ara', label: 'Arabic (العربية)', isRtl: true },
  { code: 'hin', label: 'Hindi (हिन्दी)', isRtl: false },
  { code: 'eng+urd', label: 'Auto-detect (English + Urdu)', isRtl: false },
];

const RTL_CHAR_REGEX = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;

function cleanExtractedText(raw: string): string {
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/\u00AD/g, '') // soft hyphen
    .replace(/([a-zA-Z0-9])-\n([a-zA-Z0-9])/g, '$1$2') // unwrap hyphenated English breaks
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

export const ImageToTextPage: React.FC<ImageToTextPageProps> = ({ onNavigate }) => {
  const seo = TOOLS_SEO_9['/image-to-text'];

  const [isDarkTheme, setIsDarkTheme] = useState<boolean>(() => {
    try {
      return (
        typeof window !== 'undefined' &&
        Boolean(window.matchMedia?.('(prefers-color-scheme: dark)').matches)
      );
    } catch {
      return false;
    }
  });

  // Loaded pages (from single image, clipboard paste, camera, or PDF pages)
  const [pages, setPages] = useState<PageSourceItem[]>([]);
  const [activePageIndex, setActivePageIndex] = useState<number>(0);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isLoadingFile, setIsLoadingFile] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  // Camera state
  const [isCameraOpen, setIsCameraOpen] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // OCR settings & pre-processing
  const [language, setLanguage] = useState<OcrLanguage>('eng');
  const [grayscale, setGrayscale] = useState<boolean>(true);
  const [highContrast, setHighContrast] = useState<boolean>(true);
  const [upscaleSmall, setUpscaleSmall] = useState<boolean>(true);
  const [rotate90Steps, setRotate90Steps] = useState<number>(0);
  const [deskewDeg, setDeskewDeg] = useState<number>(0);
  const [processedDataUrl, setProcessedDataUrl] = useState<string | null>(null);

  // Engine 1 (Tesseract.js) state
  const [isRunningOcr, setIsRunningOcr] = useState<boolean>(false);
  const [ocrProgressPct, setOcrProgressPct] = useState<number>(0);
  const [ocrStatusText, setOcrStatusText] = useState<string>('');
  const [confidenceScore, setConfidenceScore] = useState<number | null>(null);
  const [ocrError, setOcrError] = useState<string | null>(null);

  // Engine 2 (Accurate AI mode - only shown if server reports configured: true)
  const [aiStatus, setAiStatus] = useState<{
    checked: boolean;
    configured: boolean;
    maxPerHour: number;
    remaining: number;
  }>({ checked: false, configured: false, maxPerHour: 10, remaining: 10 });
  const [aiConsentChecked, setAiConsentChecked] = useState<boolean>(false);
  const [isRunningAi, setIsRunningAi] = useState<boolean>(false);

  // Output text state
  const [extractedText, setExtractedText] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  const activePage = pages[activePageIndex] || null;

  // Check if Gemini AI OCR is configured on server
  useEffect(() => {
    let cancelled = false;
    fetch('/api/ocr/gemini/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        setAiStatus({
          checked: true,
          configured: Boolean(data.configured),
          maxPerHour: Number(data.maxPerHour) || 10,
          remaining: Number(data.remaining ?? 10),
        });
      })
      .catch(() => {
        if (!cancelled) {
          setAiStatus({ checked: true, configured: false, maxPerHour: 10, remaining: 0 });
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Generate pre-processed canvas image whenever activePage or preprocessing toggles change
  useEffect(() => {
    if (!activePage) {
      setProcessedDataUrl(null);
      return;
    }

    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (cancelled) return;
      const totalRad = ((rotate90Steps * 90 + deskewDeg) * Math.PI) / 180;
      const scaleFactor = upscaleSmall && img.naturalWidth < 1100 ? Math.min(2, 1600 / Math.max(1, img.naturalWidth)) : 1;

      const baseW = Math.round(img.naturalWidth * scaleFactor);
      const baseH = Math.round(img.naturalHeight * scaleFactor);

      const cos = Math.abs(Math.cos(totalRad));
      const sin = Math.abs(Math.sin(totalRad));
      const outW = Math.max(1, Math.round(baseW * cos + baseH * sin));
      const outH = Math.max(1, Math.round(baseW * sin + baseH * cos));

      const canvas = document.createElement('canvas');
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, outW, outH);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      ctx.save();
      ctx.translate(outW / 2, outH / 2);
      ctx.rotate(totalRad);
      ctx.filter = `${grayscale ? 'grayscale(100%) ' : ''}${highContrast ? 'contrast(138%) brightness(104%)' : ''}`.trim() || 'none';
      ctx.drawImage(img, -baseW / 2, -baseH / 2, baseW, baseH);
      ctx.restore();

      const outMime = activePage.mimeType === 'image/png' ? 'image/png' : 'image/jpeg';
      setProcessedDataUrl(canvas.toDataURL(outMime, 0.92));
    };
    img.src = activePage.dataUrl;

    return () => {
      cancelled = true;
    };
  }, [activePage, grayscale, highContrast, upscaleSmall, rotate90Steps, deskewDeg]);

  // Load Image or Multi-page PDF
  const handleLoadFiles = useCallback(async (files: FileList | File[]) => {
    const file = files[0];
    if (!file) return;
    setLoadError(null);
    setOcrError(null);
    setConfidenceScore(null);

    if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
      setIsLoadingFile(true);
      try {
        const buf = await file.arrayBuffer();
        const pdfDoc = await pdfjsLib.getDocument({ data: buf }).promise;
        const maxPages = Math.min(pdfDoc.numPages, 15);
        const renderedPages: PageSourceItem[] = [];

        for (let p = 1; p <= maxPages; p++) {
          const page = await pdfDoc.getPage(p);
          const viewport = page.getViewport({ scale: 2.0 });
          const canvas = document.createElement('canvas');
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          const ctx = canvas.getContext('2d');
          if (!ctx) continue;
          await page.render({ canvasContext: ctx, viewport, canvas }).promise;
          renderedPages.push({
            id: `pdf-p${p}-${Date.now()}`,
            label: `Page ${p}${pdfDoc.numPages > 15 && p === 15 ? ' (first 15 shown)' : ''}`,
            dataUrl: canvas.toDataURL('image/png'),
            mimeType: 'image/png',
          });
        }

        if (renderedPages.length === 0) {
          throw new Error('Could not render any pages from this PDF.');
        }
        setPages(renderedPages);
        setActivePageIndex(0);
      } catch (err: any) {
        setLoadError(err?.message || 'Unable to read this PDF document.');
      } finally {
        setIsLoadingFile(false);
      }
      return;
    }

    if (!file.type.startsWith('image/')) {
      setLoadError('Please upload a JPG, PNG, WebP image or a PDF document.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const mimeType: 'image/jpeg' | 'image/png' | 'image/webp' =
        file.type === 'image/png'
          ? 'image/png'
          : file.type === 'image/webp'
          ? 'image/webp'
          : 'image/jpeg';
      setPages([
        {
          id: `img-${Date.now()}`,
          label: file.name,
          dataUrl: reader.result,
          mimeType,
        },
      ]);
      setActivePageIndex(0);
      setRotate90Steps(0);
      setDeskewDeg(0);
    };
    reader.readAsDataURL(file);
  }, []);

  // Global clipboard paste support (Ctrl+V)
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of Array.from(items)) {
        if (item.type.startsWith('image/')) {
          const blob = item.getAsFile();
          if (blob) {
            handleLoadFiles([blob]);
            break;
          }
        }
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [handleLoadFiles]);

  // Camera controls
  const closeCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setIsCameraOpen(false);
  }, []);

  useEffect(() => {
    return () => closeCamera();
  }, [closeCamera]);

  const openCamera = async () => {
    setCameraError(null);
    setIsCameraOpen(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1600 }, height: { ideal: 1200 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err: any) {
      setCameraError(err?.message || 'Camera permission denied or no camera detected.');
    }
  };

  const captureFromCamera = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    setPages([
      {
        id: `cam-${Date.now()}`,
        label: 'Camera Capture',
        dataUrl,
        mimeType: 'image/jpeg',
      },
    ]);
    setActivePageIndex(0);
    setRotate90Steps(0);
    setDeskewDeg(0);
    closeCamera();
  };

  // Run Engine 1: Local Tesseract.js OCR
  const runTesseractOnImages = async (targetUrls: { label: string; url: string }[]) => {
    if (targetUrls.length === 0) return;
    setIsRunningOcr(true);
    setOcrError(null);
    setConfidenceScore(null);
    setOcrProgressPct(2);
    setOcrStatusText('Initializing offline OCR engine...');

    let worker: Awaited<ReturnType<typeof createWorker>> | null = null;
    try {
      worker = await createWorker(language, 1, {
        logger: (m) => {
          if (typeof m.progress === 'number') {
            setOcrProgressPct(Math.max(4, Math.round(m.progress * 100)));
          }
          if (m.status) {
            setOcrStatusText(m.status);
          }
        },
      });

      const chunks: string[] = [];
      let totalConf = 0;

      for (let i = 0; i < targetUrls.length; i++) {
        if (targetUrls.length > 1) {
          setOcrStatusText(`Scanning ${targetUrls[i].label} (${i + 1}/${targetUrls.length})...`);
        }
        const res = await worker.recognize(targetUrls[i].url);
        const pageText = (res.data.text || '').trim();
        totalConf += res.data.confidence || 0;
        if (targetUrls.length > 1) {
          chunks.push(`--- ${targetUrls[i].label} ---\n${pageText}`);
        } else {
          chunks.push(pageText);
        }
      }

      setExtractedText(chunks.join('\n\n'));
      setConfidenceScore(Math.round(totalConf / targetUrls.length));
      setOcrProgressPct(100);
      setOcrStatusText('Complete');
    } catch (err: any) {
      setOcrError(
        err?.message ||
          'Browser OCR encountered an issue downloading language data or reading this image.'
      );
    } finally {
      if (worker) {
        try {
          await worker.terminate();
        } catch {
          // ignore
        }
      }
      setIsRunningOcr(false);
    }
  };

  const handleExtractActivePage = () => {
    const src = processedDataUrl || activePage?.dataUrl;
    if (!src || !activePage) return;
    runTesseractOnImages([{ label: activePage.label, url: src }]);
  };

  const handleExtractAllPdfPages = () => {
    if (pages.length === 0) return;
    runTesseractOnImages(pages.map((p) => ({ label: p.label, url: p.dataUrl })));
  };

  // Run Engine 2: Optional Server Gemini AI OCR
  const handleRunAiOcr = async () => {
    const src = processedDataUrl || activePage?.dataUrl;
    if (!src || !activePage || !aiConsentChecked) return;

    setIsRunningAi(true);
    setOcrError(null);
    try {
      const mimeType = src.startsWith('data:image/png') ? 'image/png' : 'image/jpeg';
      const resp = await fetch('/api/ocr/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: src,
          mimeType,
          language,
          consentAccepted: true,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        if (typeof data.remaining === 'number') {
          setAiStatus((prev) => ({ ...prev, remaining: data.remaining }));
        }
        throw new Error(data.error || 'AI OCR failed.');
      }
      setExtractedText(data.text || '');
      setConfidenceScore(null);
      if (typeof data.remaining === 'number') {
        setAiStatus((prev) => ({ ...prev, remaining: data.remaining }));
      }
    } catch (err: any) {
      setOcrError(err?.message || 'AI OCR failed. Try offline browser OCR below.');
    } finally {
      setIsRunningAi(false);
    }
  };

  // Export & clipboard helpers
  const handleCopyText = async () => {
    if (!extractedText) return;
    try {
      await navigator.clipboard.writeText(extractedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDownloadTxt = () => {
    if (!extractedText) return;
    const blob = new Blob([extractedText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'youtiktools-extracted-text.txt';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  const handleDownloadDocx = async () => {
    if (!extractedText) return;
    const paragraphs = extractedText.split(/\n/).map(
      (line) =>
        new Paragraph({
          children: [
            new TextRun({
              text: line,
              size: 24, // 12pt
            }),
          ],
          bidirectional: isRtlActive,
        })
    );
    const doc = new Document({
      sections: [{ children: paragraphs }],
    });
    const blob = await Packer.toBlob(doc);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'youtiktools-extracted-text.docx';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  const isRtlActive = useMemo(() => {
    const selectedOpt = LANGUAGE_OPTIONS.find((l) => l.code === language);
    if (selectedOpt?.isRtl) return true;
    return RTL_CHAR_REGEX.test(extractedText);
  }, [language, extractedText]);

  const stats = useMemo(() => {
    const chars = extractedText.length;
    const words = extractedText.trim() ? extractedText.trim().split(/\s+/).length : 0;
    return { chars, words };
  }, [extractedText]);

  // Exact pairing: /images-to-pdf and /pdf-to-images do not exist yet, so skip them per spec
  const relatedTools: RelatedToolItem[] = [
    {
      name: 'Passport Photo Maker',
      description: 'Crop ID portraits to exact millimeter sizes and 300 DPI print sheets.',
      path: '/passport-photo-maker',
      icon: '📷',
    },
    {
      name: 'Image Converter',
      description: 'Convert JPG, PNG, WebP, AVIF, and HEIC images privately in browser.',
      path: '/image-converter',
      icon: '🖼️',
    },
  ];

  return (
    <div className={isDarkTheme ? 'dark' : ''}>
      <ToolLayout
        title={seo.h1}
        badgeText="📝 Private OCR & PDF Text"
        description="Extract editable English, Urdu, Arabic, and Hindi text from photos, screenshots, camera scans, or multi-page PDFs cleanly in your browser."
        howItWorks={{
          heading: 'How to Extract Editable Text from Images & PDFs',
          text: 'Default OCR processing runs locally in your browser using Tesseract.js and pdf.js so sensitive scans, IDs, and documents never leave your device.',
          steps: [
            {
              number: 1,
              title: 'Upload, Paste (Ctrl+V), or Snap Photo',
              description: 'Drop JPG/PNG/WebP images or PDF pages, paste a screenshot directly, or capture a page with your camera.',
            },
            {
              number: 2,
              title: 'Select Language & Enhance Contrast',
              description: 'Pick English, Urdu, Arabic, Hindi, or Auto-Detect, and rotate or boost contrast for clean scan clarity.',
            },
            {
              number: 3,
              title: 'Clean Up & Export TXT or Word (.docx)',
              description: 'Extract editable text, fix stray line breaks in one click, and copy or export directly to .txt or .docx.',
            },
          ],
        }}
        tips={[
          'Use Rotate 90° and Contrast Boost + 2x Upscale before scanning faint or low-resolution mobile photos.',
          'Press Ctrl+V immediately after taking a screenshot on Windows or macOS to load it without saving temporary files.',
          'Proofread complex Urdu Nastaliq ligatures or handwritten text carefully after OCR extraction.',
        ]}
        faqs={seo.faqs}
        relatedTools={relatedTools}
        onNavigate={onNavigate}
        showResponsibleUse={false}
        toolPath="/image-to-text"
      >
        <div className="space-y-6">
          {/* Privacy + Honest Accuracy Banner */}
          <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/20 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 text-xs sm:text-sm text-emerald-900 dark:text-emerald-200">
              <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <strong className="font-bold">Your files never leave your device.</strong> Browser OCR (Tesseract.js) and PDF rendering run locally in memory.
                <span className="block text-[11px] text-emerald-800/80 dark:text-emerald-300/80 mt-0.5">
                  Note: Browser OCR works best on clear printed English text. Complex Urdu Nastaliq or handwriting may require proofreading.
                </span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5">
                <ClipboardPaste className="w-3.5 h-3.5 text-indigo-500" />
                Supports Ctrl+V Paste
              </span>
              <button
                type="button"
                onClick={() => setIsDarkTheme((d) => !d)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 shadow-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                aria-label="Toggle color theme"
              >
                {isDarkTheme ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-indigo-600" />}
                {isDarkTheme ? 'Light' : 'Dark'}
              </button>
            </div>
          </div>

          {/* Input Bar: Dropzone + Camera */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                if (e.dataTransfer.files?.length) handleLoadFiles(e.dataTransfer.files);
              }}
              className={`lg:col-span-9 cursor-pointer rounded-3xl border-2 border-dashed p-6 text-center transition-colors ${
                isDragging
                  ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/30'
                  : 'border-slate-300 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-950/40 hover:border-indigo-400'
              }`}
            >
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf,.jpg,.jpeg,.png,.webp,.pdf"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.length) handleLoadFiles(e.target.files);
                  e.target.value = '';
                }}
              />
              {isLoadingFile ? (
                <div className="flex items-center justify-center gap-2 py-4 text-sm font-bold text-indigo-600 dark:text-indigo-400">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Rendering PDF pages in browser...
                </div>
              ) : (
                <>
                  <Upload className="w-7 h-7 mx-auto text-indigo-600 dark:text-indigo-400 mb-2" />
                  <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                    Upload Image (JPG, PNG, WebP) or PDF · Drag &amp; Drop · Press Ctrl+V
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Multi-page PDFs are converted to high-DPI page canvases locally for text extraction
                  </p>
                </>
              )}
            </label>

            <button
              type="button"
              onClick={openCamera}
              className="lg:col-span-3 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 p-6 flex flex-col items-center justify-center gap-2 text-center shadow-sm transition-colors"
            >
              <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <Camera className="w-5 h-5" />
              </div>
              <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                Use Camera
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Snap document or receipt
              </span>
            </button>
          </div>

          {loadError && (
            <div className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/30 p-3.5 text-sm text-rose-700 dark:text-rose-300 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{loadError}</span>
            </div>
          )}

          {/* Language & Pre-Processing Controls */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  Document Language
                </label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as OcrLanguage)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-sm font-bold text-slate-900 dark:text-white"
                >
                  {LANGUAGE_OPTIONS.map((opt) => (
                    <option key={opt.code} value={opt.code}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleExtractActivePage}
                  disabled={!activePage || isRunningOcr || isRunningAi}
                  className="flex-1 min-w-[180px] inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 px-4 py-2.5 text-sm font-extrabold text-white shadow-sm disabled:opacity-50"
                >
                  {isRunningOcr ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <FileText className="w-4 h-4" />
                  )}
                  {isRunningOcr ? `Extracting ${ocrProgressPct}%` : 'Extract Text (Browser)'}
                </button>

                {pages.length > 1 && (
                  <button
                    type="button"
                    onClick={handleExtractAllPdfPages}
                    disabled={isRunningOcr || isRunningAi}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/50 hover:bg-indigo-100 px-3.5 py-2.5 text-xs font-extrabold text-indigo-700 dark:text-indigo-300 disabled:opacity-50"
                  >
                    Scan All {pages.length} Pages
                  </button>
                )}
              </div>
            </div>

            {/* Pre-processing toggles */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={grayscale}
                  onChange={(e) => setGrayscale(e.target.checked)}
                  className="rounded accent-indigo-600"
                />
                Grayscale
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={highContrast}
                  onChange={(e) => setHighContrast(e.target.checked)}
                  className="rounded accent-indigo-600"
                />
                Increase contrast
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={upscaleSmall}
                  onChange={(e) => setUpscaleSmall(e.target.checked)}
                  className="rounded accent-indigo-600"
                />
                Upscale small images
              </label>
              <button
                type="button"
                onClick={() => setRotate90Steps((r) => (r + 1) % 4)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <RotateCw className="w-3.5 h-3.5" />
                Rotate 90°
              </button>
              <div className="inline-flex items-center gap-2">
                <span>Deskew ({deskewDeg > 0 ? `+${deskewDeg}` : deskewDeg}°):</span>
                <input
                  type="range"
                  min={-5}
                  max={5}
                  step={0.5}
                  value={deskewDeg}
                  onChange={(e) => setDeskewDeg(Number(e.target.value))}
                  aria-label="Fine deskew rotation"
                  className="w-24 accent-indigo-600"
                />
              </div>
            </div>

            {/* Optional Engine 2: Accurate mode (AI) — hidden unless server confirms Gemini configured */}
            {aiStatus.checked && aiStatus.configured && (
              <div className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/20 p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                      Optional: Accurate Mode (AI) — Recommended for Urdu Nastaliq &amp; Handwriting
                    </span>
                  </div>
                  <span className="text-[11px] font-bold text-amber-800 dark:text-amber-300">
                    {aiStatus.remaining} / {aiStatus.maxPerHour} uses left this hour
                  </span>
                </div>

                <label className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={aiConsentChecked}
                    onChange={(e) => setAiConsentChecked(e.target.checked)}
                    className="mt-0.5 rounded accent-amber-600"
                  />
                  <span>
                    I understand clicking this sends the current image to an external AI OCR service for higher accuracy (not stored on YouTikTools).
                  </span>
                </label>

                <button
                  type="button"
                  onClick={handleRunAiOcr}
                  disabled={!activePage || !aiConsentChecked || isRunningAi || isRunningOcr || aiStatus.remaining <= 0}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 px-3.5 py-2 text-xs font-extrabold text-white disabled:opacity-50"
                >
                  {isRunningAi ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                  {isRunningAi ? 'Running AI OCR...' : 'Run Accurate Mode (AI)'}
                </button>
              </div>
            )}
          </div>

          {/* Progress Bar */}
          {isRunningOcr && (
            <div className="rounded-2xl border border-indigo-200 dark:border-indigo-900 bg-indigo-50/60 dark:bg-indigo-950/30 p-4 space-y-2">
              <div className="flex justify-between text-xs font-bold text-indigo-800 dark:text-indigo-200">
                <span className="capitalize">{ocrStatusText || 'Scanning text...'}</span>
                <span>{ocrProgressPct}%</span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-indigo-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-indigo-600 transition-all duration-200"
                  style={{ width: `${ocrProgressPct}%` }}
                />
              </div>
            </div>
          )}

          {ocrError && (
            <div className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/30 p-3.5 text-sm text-rose-700 dark:text-rose-300 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{ocrError}</span>
            </div>
          )}

          {/* Split Workspace: Pre-processed Image Preview + Editable Extracted Text */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: Source Preview + Multi-Page Tabs */}
            <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Input Preview {activePage ? `(${activePage.label})` : ''}
                </h2>
                {pages.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setPages([]);
                      setProcessedDataUrl(null);
                      setExtractedText('');
                      setConfidenceScore(null);
                    }}
                    className="text-xs font-bold text-slate-500 hover:text-rose-600 inline-flex items-center gap-1"
                  >
                    <RefreshCw className="w-3 h-3" /> Reset
                  </button>
                )}
              </div>

              {pages.length > 1 && (
                <div className="flex flex-wrap gap-1.5">
                  {pages.map((p, idx) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setActivePageIndex(idx)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-bold border ${
                        idx === activePageIndex
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              )}

              <div className="min-h-[260px] rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex items-center justify-center overflow-hidden p-2">
                {processedDataUrl || activePage?.dataUrl ? (
                  <img
                    src={processedDataUrl || activePage?.dataUrl}
                    alt="Pre-processed document preview"
                    className="max-h-[380px] w-auto object-contain rounded-lg"
                  />
                ) : (
                  <p className="text-xs text-slate-400 text-center px-6">
                    Upload an image/PDF, paste a screenshot (Ctrl+V), or snap via camera to preview it here.
                  </p>
                )}
              </div>
            </div>

            {/* Right: Extracted Text Output */}
            <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    Extracted Text (Editable)
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Words: <strong>{stats.words}</strong> · Characters: <strong>{stats.chars}</strong>
                    {confidenceScore !== null ? ` · Confidence: ${confidenceScore}%` : ''}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setExtractedText((t) => cleanExtractedText(t))}
                    disabled={!extractedText}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40"
                  >
                    <Wand2 className="w-3.5 h-3.5 text-indigo-500" />
                    Clean Up Text
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyText}
                    disabled={!extractedText}
                    className="inline-flex items-center gap-1 rounded-xl bg-slate-900 dark:bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white disabled:opacity-40"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadTxt}
                    disabled={!extractedText}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40"
                  >
                    <Download className="w-3.5 h-3.5" />
                    .TXT
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadDocx}
                    disabled={!extractedText}
                    className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-2.5 py-1.5 text-xs font-bold text-white disabled:opacity-40"
                  >
                    <FileType className="w-3.5 h-3.5" />
                    .DOCX
                  </button>
                </div>
              </div>

              <textarea
                value={extractedText}
                onChange={(e) => setExtractedText(e.target.value)}
                dir={isRtlActive ? 'rtl' : 'ltr'}
                placeholder="Extracted text will appear here after scanning..."
                rows={13}
                style={
                  isRtlActive
                    ? { fontFamily: "'Noto Nastaliq Urdu', 'Amiri', serif", lineHeight: 2.1 }
                    : undefined
                }
                className="w-full flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Camera Modal */}
        {isCameraOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
            <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4 shadow-2xl">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Capture Document Photo
                </h3>
                <button
                  type="button"
                  onClick={closeCamera}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {cameraError ? (
                <p className="text-sm text-rose-600 dark:text-rose-400">{cameraError}</p>
              ) : (
                <>
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full rounded-2xl bg-black aspect-[4/3] object-cover"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={closeCamera}
                      className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-bold text-slate-700 dark:text-slate-200"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={captureFromCamera}
                      className="rounded-xl bg-indigo-600 hover:bg-indigo-700 px-5 py-2 text-xs font-bold text-white"
                    >
                      Capture Frame
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </ToolLayout>
    </div>
  );
};
