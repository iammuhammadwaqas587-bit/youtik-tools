import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { ToolLayout, RelatedToolItem } from '../components/ToolLayout';
import { PASSPORT_PHOTO_CONFIG, PhotoUnit } from '../data/config';
import { TOOLS_SEO_9 } from '../data/toolsSeo9';
import { jsPDF } from 'jspdf';
import {
  Camera,
  Upload,
  RotateCcw,
  RotateCw,
  FlipHorizontal,
  Download,
  Sun,
  Moon,
  AlertTriangle,
  ShieldCheck,
  Printer,
  ZoomIn,
  ZoomOut,
  Loader2,
  X,
} from 'lucide-react';

interface PassportPhotoMakerPageProps {
  onNavigate: (path: string) => void;
}

function toPixels(val: number, unit: PhotoUnit, dpi: number): number {
  const safeVal = Math.max(1, val);
  const safeDpi = Math.max(72, dpi);
  if (unit === 'px') return Math.round(safeVal);
  if (unit === 'in') return Math.round(safeVal * safeDpi);
  if (unit === 'cm') return Math.round((safeVal / 2.54) * safeDpi);
  return Math.round((safeVal / 25.4) * safeDpi); // mm
}

function toInches(val: number, unit: PhotoUnit, dpi: number): number {
  if (unit === 'in') return val;
  if (unit === 'cm') return val / 2.54;
  if (unit === 'mm') return val / 25.4;
  return val / Math.max(72, dpi);
}

function formatBytesKb(bytes: number): string {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

export const PassportPhotoMakerPage: React.FC<PassportPhotoMakerPageProps> = ({ onNavigate }) => {
  const seo = TOOLS_SEO_9['/passport-photo-maker'];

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

  // Image source state
  const [rawImageUrl, setRawImageUrl] = useState<string | null>(null);
  const [cutoutImageUrl, setCutoutImageUrl] = useState<string | null>(null);
  const [loadedImg, setLoadedImg] = useState<HTMLImageElement | null>(null);
  const [bgLoadingMsg, setBgLoadingMsg] = useState<string | null>(null);
  const [bgErrorMsg, setBgErrorMsg] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  // Camera capture modal state
  const [isCameraOpen, setIsCameraOpen] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Size & DPI settings
  const [selectedPresetId, setSelectedPresetId] = useState<string>('35x45mm');
  const [customWidth, setCustomWidth] = useState<number>(35);
  const [customHeight, setCustomHeight] = useState<number>(45);
  const [customUnit, setCustomUnit] = useState<PhotoUnit>('mm');
  const [dpi, setDpi] = useState<number>(PASSPORT_PHOTO_CONFIG.defaultDpi);

  // Framing / Adjustments
  const [zoom, setZoom] = useState<number>(1.15);
  const [panX, setPanX] = useState<number>(0);
  const [panY, setPanY] = useState<number>(0);
  const [rotationDeg, setRotationDeg] = useState<number>(0);
  const [flipH, setFlipH] = useState<boolean>(false);
  const [brightness, setBrightness] = useState<number>(100);
  const [contrast, setContrast] = useState<number>(100);
  const [showHeadGuide, setShowHeadGuide] = useState<boolean>(true);

  // Background settings
  const [bgColorId, setBgColorId] = useState<string>('original');
  const [customBgHex, setCustomBgHex] = useState<string>('#FFFFFF');
  const [refineEdges, setRefineEdges] = useState<number>(12); // 0 to 40 alpha softening

  // Output settings
  const [exportFormat, setExportFormat] = useState<'jpeg' | 'png'>('jpeg');
  const [targetMaxKb, setTargetMaxKb] = useState<string>('');
  const [lastExportMeta, setLastExportMeta] = useState<{
    width: number;
    height: number;
    bytes: number;
    format: string;
  } | null>(null);

  // Print sheet settings
  const [sheetPresetId, setSheetPresetId] = useState<string>('4x6');
  const [copiesChoice, setCopiesChoice] = useState<string>('auto');

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragStateRef = useRef<{ dragging: boolean; startX: number; startY: number; origPanX: number; origPanY: number }>({
    dragging: false,
    startX: 0,
    startY: 0,
    origPanX: 0,
    origPanY: 0,
  });

  const targetPixelDims = useMemo(() => {
    const w = toPixels(customWidth, customUnit, dpi);
    const h = toPixels(customHeight, customUnit, dpi);
    return {
      width: Math.max(60, Math.min(4000, w)),
      height: Math.max(60, Math.min(4000, h)),
    };
  }, [customWidth, customHeight, customUnit, dpi]);

  const activeBgHex = useMemo(() => {
    if (bgColorId === 'original') return null;
    if (bgColorId === 'custom') return customBgHex;
    return PASSPORT_PHOTO_CONFIG.backgroundOptions.find((b) => b.id === bgColorId)?.hex || null;
  }, [bgColorId, customBgHex]);

  // Apply preset dimensions
  const handleSelectPreset = (id: string) => {
    setSelectedPresetId(id);
    const found = PASSPORT_PHOTO_CONFIG.presets.find((p) => p.id === id);
    if (found) {
      setCustomWidth(found.width);
      setCustomHeight(found.height);
      setCustomUnit(found.unit);
    }
  };

  // Load selected image URL (cutout if background replacement active, else raw)
  useEffect(() => {
    const src = activeBgHex && cutoutImageUrl ? cutoutImageUrl : rawImageUrl;
    if (!src) {
      setLoadedImg(null);
      return;
    }
    const img = new Image();
    img.onload = () => setLoadedImg(img);
    img.src = src;
  }, [rawImageUrl, cutoutImageUrl, activeBgHex]);

  // Clean up object URLs on unmount
  useEffect(() => {
    return () => {
      if (rawImageUrl) URL.revokeObjectURL(rawImageUrl);
      if (cutoutImageUrl) URL.revokeObjectURL(cutoutImageUrl);
    };
  }, [rawImageUrl, cutoutImageUrl]);

  // Run in-browser background removal on demand when user picks a solid background
  const runBackgroundRemovalIfNeeded = useCallback(
    async (bgId: string) => {
      if (bgId === 'original' || !rawImageUrl || cutoutImageUrl) return;
      setBgErrorMsg(null);
      setBgLoadingMsg('Loading browser AI background model (runs locally on your device)...');
      try {
        const mod = await import('@imgly/background-removal');
        const removeBgFn = mod.removeBackground || (mod.default as any);
        if (typeof removeBgFn !== 'function') {
          throw new Error('Background removal function unavailable');
        }
        const blob = await removeBgFn(rawImageUrl, {
          progress: (_key: string, current: number, total: number) => {
            if (total > 0) {
              const pct = Math.min(99, Math.round((current / total) * 100));
              setBgLoadingMsg(`Processing background locally... ${pct}%`);
            }
          },
        });
        const outUrl = URL.createObjectURL(blob);
        setCutoutImageUrl(outUrl);
        setBgLoadingMsg(null);
      } catch (err: any) {
        setBgLoadingMsg(null);
        setBgErrorMsg(
          `Background removal model could not load (${err?.message || 'browser restriction'}). You can still crop, adjust, and download with the original background.`
        );
        setBgColorId('original');
      }
    },
    [rawImageUrl, cutoutImageUrl]
  );

  const handleSelectBgOption = (id: string) => {
    setBgColorId(id);
    if (id !== 'original') {
      runBackgroundRemovalIfNeeded(id);
    }
  };

  const handleFileUpload = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setFileError('Please select a valid image file (JPG, PNG, or WebP).');
      return;
    }
    setFileError(null);
    setBgErrorMsg(null);
    if (rawImageUrl) URL.revokeObjectURL(rawImageUrl);
    if (cutoutImageUrl) URL.revokeObjectURL(cutoutImageUrl);
    setCutoutImageUrl(null);
    const nextUrl = URL.createObjectURL(file);
    setRawImageUrl(nextUrl);
    setZoom(1.15);
    setPanX(0);
    setPanY(0);
    setRotationDeg(0);
    setFlipH(false);
    setBgColorId('original');
    setLastExportMeta(null);
  };

  // Camera controls
  const openCamera = async () => {
    setCameraError(null);
    setIsCameraOpen(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err: any) {
      setCameraError(
        err?.message || 'Camera permission denied or no webcam found on this device.'
      );
    }
  };

  const closeCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setIsCameraOpen(false);
  };

  const captureCameraPhoto = () => {
    const vid = videoRef.current;
    if (!vid || vid.videoWidth === 0) return;
    const temp = document.createElement('canvas');
    temp.width = vid.videoWidth;
    temp.height = vid.videoHeight;
    const ctx = temp.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(vid, 0, 0);
    temp.toBlob(
      (blob) => {
        if (blob) {
          handleFileUpload(new File([blob], 'camera-portrait.jpg', { type: 'image/jpeg' }));
          closeCamera();
        }
      },
      'image/jpeg',
      0.95
    );
  };

  // Render cropped output onto target-sized canvas
  const renderOutputCanvas = useCallback(
    (outWidth: number, outHeight: number): HTMLCanvasElement | null => {
      if (!loadedImg) return null;
      const canvas = document.createElement('canvas');
      canvas.width = outWidth;
      canvas.height = outHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;

      // Fill background
      if (activeBgHex) {
        ctx.fillStyle = activeBgHex;
        ctx.fillRect(0, 0, outWidth, outHeight);
      } else {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, outWidth, outHeight);
      }

      // Draw image transformed onto temporary canvas for refine-edges feathering if cutout active
      const imgLayer = document.createElement('canvas');
      imgLayer.width = outWidth;
      imgLayer.height = outHeight;
      const lctx = imgLayer.getContext('2d');
      if (!lctx) return null;

      const rad = (rotationDeg * Math.PI) / 180;
      const isRotated90 = Math.abs(rotationDeg % 180) === 90;
      const naturalW = isRotated90 ? loadedImg.height : loadedImg.width;
      const naturalH = isRotated90 ? loadedImg.width : loadedImg.height;
      const coverScale = Math.max(outWidth / naturalW, outHeight / naturalH) * zoom;

      lctx.save();
      lctx.filter = `brightness(${brightness}%) contrast(${contrast}%)`;
      lctx.translate(outWidth / 2 + panX * (outWidth / 320), outHeight / 2 + panY * (outHeight / 400));
      lctx.rotate(rad);
      lctx.scale(flipH ? -coverScale : coverScale, coverScale);
      lctx.drawImage(loadedImg, -loadedImg.width / 2, -loadedImg.height / 2);
      lctx.restore();

      if (activeBgHex && cutoutImageUrl && refineEdges > 0) {
        const imgData = lctx.getImageData(0, 0, outWidth, outHeight);
        const data = imgData.data;
        const threshold = refineEdges * 4;
        for (let i = 3; i < data.length; i += 4) {
          const a = data[i];
          if (a < threshold) {
            data[i] = 0;
          } else if (a < threshold + 45) {
            data[i] = Math.round(((a - threshold) / 45) * 255);
          }
        }
        lctx.putImageData(imgData, 0, 0);
      }

      ctx.drawImage(imgLayer, 0, 0);
      return canvas;
    },
    [loadedImg, activeBgHex, cutoutImageUrl, refineEdges, rotationDeg, zoom, panX, panY, flipH, brightness, contrast]
  );

  // Paint live interactive preview canvas
  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    const aspect = targetPixelDims.width / targetPixelDims.height;
    const previewH = 380;
    const previewW = Math.round(previewH * aspect);
    canvas.width = Math.max(180, Math.min(460, previewW));
    canvas.height = Math.round(canvas.width / aspect);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const rendered = renderOutputCanvas(canvas.width, canvas.height);
    if (rendered) {
      ctx.drawImage(rendered, 0, 0);
    } else {
      ctx.fillStyle = isDarkTheme ? '#1e293b' : '#f1f5f9';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // Head position overlay guide (not exported in final download)
    if (showHeadGuide) {
      const w = canvas.width;
      const h = canvas.height;
      ctx.save();
      ctx.strokeStyle = 'rgba(220, 38, 38, 0.72)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 4]);

      // Head oval guide
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.41, w * 0.25, h * 0.27, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Eye-line (~57% from bottom -> 43% from top)
      const eyeY = h * 0.43;
      ctx.beginPath();
      ctx.moveTo(w * 0.1, eyeY);
      ctx.lineTo(w * 0.9, eyeY);
      ctx.stroke();

      // Shoulder arc guide
      ctx.beginPath();
      ctx.moveTo(w * 0.14, h * 0.96);
      ctx.quadraticCurveTo(w * 0.5, h * 0.68, w * 0.86, h * 0.96);
      ctx.stroke();
      ctx.restore();
    }
  }, [renderOutputCanvas, targetPixelDims, showHeadGuide, isDarkTheme]);

  // Pointer drag handlers for pan
  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    dragStateRef.current = {
      dragging: true,
      startX: e.clientX,
      startY: e.clientY,
      origPanX: panX,
      origPanY: panY,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragStateRef.current.dragging) return;
    setPanX(dragStateRef.current.origPanX + (e.clientX - dragStateRef.current.startX));
    setPanY(dragStateRef.current.origPanY + (e.clientY - dragStateRef.current.startY));
  };
  const onPointerUp = () => {
    dragStateRef.current.dragging = false;
  };

  // Generate final single-photo Blob respecting optional Target KB size
  const buildSinglePhotoBlob = async (): Promise<{
    blob: Blob;
    width: number;
    height: number;
    mime: string;
  } | null> => {
    let w = targetPixelDims.width;
    let h = targetPixelDims.height;
    const maxKb = Number(targetMaxKb);
    const hasTargetLimit = targetMaxKb.trim() !== '' && !Number.isNaN(maxKb) && maxKb >= 10;
    const mime = exportFormat === 'png' ? 'image/png' : 'image/jpeg';

    const toBlobPromise = (canvas: HTMLCanvasElement, m: string, q?: number) =>
      new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, m, q));

    let canvas = renderOutputCanvas(w, h);
    if (!canvas) return null;

    if (!hasTargetLimit || exportFormat === 'png') {
      // If user sets a target KB on PNG, still try scaling if needed
      let blob = await toBlobPromise(canvas, mime, exportFormat === 'jpeg' ? 0.94 : undefined);
      if (hasTargetLimit && blob && blob.size > maxKb * 1024) {
        for (let scale = 0.85; scale >= 0.35; scale -= 0.15) {
          const nw = Math.max(80, Math.round(w * scale));
          const nh = Math.max(80, Math.round(h * scale));
          const scaled = renderOutputCanvas(nw, nh);
          if (!scaled) break;
          const b = await toBlobPromise(scaled, mime);
          if (b) {
            blob = b;
            w = nw;
            h = nh;
            if (b.size <= maxKb * 1024) break;
          }
        }
      }
      return blob ? { blob, width: w, height: h, mime } : null;
    }

    // Target KB JPEG search (quality then dimension scale if still above target)
    let bestBlob: Blob | null = null;
    for (let scale of [1, 0.85, 0.7, 0.55]) {
      const cw = Math.max(80, Math.round(targetPixelDims.width * scale));
      const ch = Math.max(80, Math.round(targetPixelDims.height * scale));
      const c = renderOutputCanvas(cw, ch);
      if (!c) break;

      let low = 0.15;
      let high = 0.95;
      for (let i = 0; i < 7; i++) {
        const mid = (low + high) / 2;
        const candidate = await toBlobPromise(c, 'image/jpeg', mid);
        if (!candidate) break;
        if (candidate.size <= maxKb * 1024) {
          bestBlob = candidate;
          w = cw;
          h = ch;
          low = mid;
        } else {
          high = mid;
        }
      }
      if (bestBlob && bestBlob.size <= maxKb * 1024) {
        return { blob: bestBlob, width: w, height: h, mime: 'image/jpeg' };
      }
    }

    const fallbackBlob = await toBlobPromise(canvas, 'image/jpeg', 0.2);
    return fallbackBlob ? { blob: fallbackBlob, width: w, height: h, mime: 'image/jpeg' } : null;
  };

  const handleDownloadSingle = async () => {
    const built = await buildSinglePhotoBlob();
    if (!built) return;
    setLastExportMeta({
      width: built.width,
      height: built.height,
      bytes: built.blob.size,
      format: exportFormat.toUpperCase(),
    });
    const url = URL.createObjectURL(built.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `passport-photo-${built.width}x${built.height}.${exportFormat === 'png' ? 'png' : 'jpg'}`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  // Print Sheet builder (4x6, 5x7, A4 at 300 DPI with thin cut lines)
  const handleDownloadSheet = async (format: 'jpg' | 'pdf') => {
    const sheet =
      PASSPORT_PHOTO_CONFIG.printSheets.find((s) => s.id === sheetPresetId) ||
      PASSPORT_PHOTO_CONFIG.printSheets[0];
    const sheetDpi = 300;
    const sheetW = Math.round(sheet.widthInches * sheetDpi);
    const sheetH = Math.round(sheet.heightInches * sheetDpi);

    const tileW = toPixels(customWidth, customUnit, sheetDpi);
    const tileH = toPixels(customHeight, customUnit, sheetDpi);
    const tileCanvas = renderOutputCanvas(tileW, tileH);
    if (!tileCanvas) return;

    const sheetCanvas = document.createElement('canvas');
    sheetCanvas.width = sheetW;
    sheetCanvas.height = sheetH;
    const sctx = sheetCanvas.getContext('2d');
    if (!sctx) return;

    sctx.fillStyle = '#FFFFFF';
    sctx.fillRect(0, 0, sheetW, sheetH);

    const gap = 24; // ~2mm spacing between tiles for clean scissors cut
    const margin = 48;
    const cols = Math.max(1, Math.floor((sheetW - margin * 2 + gap) / (tileW + gap)));
    const rows = Math.max(1, Math.floor((sheetH - margin * 2 + gap) / (tileH + gap)));
    const maxCapacity = cols * rows;
    const desiredCount =
      copiesChoice === 'auto' ? maxCapacity : Math.min(maxCapacity, Number(copiesChoice) || maxCapacity);

    const usedCols = Math.min(cols, desiredCount);
    const usedRows = Math.min(rows, Math.ceil(desiredCount / cols));
    const totalGridW = usedCols * tileW + (usedCols - 1) * gap;
    const totalGridH = usedRows * tileH + (usedRows - 1) * gap;
    const startX = Math.max(margin, Math.round((sheetW - totalGridW) / 2));
    const startY = Math.max(margin, Math.round((sheetH - totalGridH) / 2));

    let placed = 0;
    for (let r = 0; r < rows && placed < desiredCount; r++) {
      for (let c = 0; c < cols && placed < desiredCount; c++) {
        const x = startX + c * (tileW + gap);
        const y = startY + r * (tileH + gap);
        sctx.drawImage(tileCanvas, x, y, tileW, tileH);
        // Thin gray cut border
        sctx.strokeStyle = '#94A3B8';
        sctx.lineWidth = 2;
        sctx.strokeRect(x, y, tileW, tileH);
        placed++;
      }
    }

    if (format === 'jpg') {
      sheetCanvas.toBlob(
        (blob) => {
          if (!blob) return;
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `passport-sheet-${sheet.id}-${placed}x.jpg`;
          a.click();
          window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        },
        'image/jpeg',
        0.95
      );
    } else {
      const orientation = sheet.widthInches > sheet.heightInches ? 'landscape' : 'portrait';
      const pdf = new jsPDF({
        orientation,
        unit: 'in',
        format: [sheet.widthInches, sheet.heightInches],
      });
      const dataUrl = sheetCanvas.toDataURL('image/jpeg', 0.95);
      pdf.addImage(dataUrl, 'JPEG', 0, 0, sheet.widthInches, sheet.heightInches);
      pdf.save(`passport-sheet-${sheet.id}-${placed}x.pdf`);
    }
  };

  const handleResetEdits = () => {
    setZoom(1.15);
    setPanX(0);
    setPanY(0);
    setRotationDeg(0);
    setFlipH(false);
    setBrightness(100);
    setContrast(100);
    setBgColorId('original');
    setRefineEdges(12);
    setTargetMaxKb('');
    setLastExportMeta(null);
  };

  const photoPhysicalSummary = `${toInches(customWidth, customUnit, dpi).toFixed(2)} × ${toInches(
    customHeight,
    customUnit,
    dpi
  ).toFixed(2)} in (${targetPixelDims.width} × ${targetPixelDims.height} px @ ${dpi} DPI)`;

  const shellSurface = isDarkTheme
    ? 'bg-slate-900 text-slate-100 border-slate-700'
    : 'bg-slate-50/80 text-slate-900 border-slate-200';
  const cardSurface = isDarkTheme
    ? 'bg-slate-800/95 border-slate-700 text-slate-100'
    : 'bg-white border-slate-200 text-slate-900';
  const subSurface = isDarkTheme
    ? 'bg-slate-900/75 border-slate-700 text-slate-200'
    : 'bg-slate-50 border-slate-200 text-slate-800';
  const inputSurface = isDarkTheme
    ? 'bg-slate-950 border-slate-600 text-slate-100'
    : 'bg-white border-slate-300 text-slate-900';
  const subtleText = isDarkTheme ? 'text-slate-400' : 'text-slate-500';
  const focusRing =
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600';

  const relatedTools: RelatedToolItem[] = [
    {
      name: 'CNIC Number Decoder',
      path: '/cnic-decoder',
      description: 'Decode Pakistan 13-digit CNIC area code, serial & gender digit offline.',
      icon: '🪪',
    },
    {
      name: 'Image to Text (OCR)',
      path: '/image-to-text',
      description: 'Extract English, Urdu, Arabic & Hindi text from photos or PDFs offline.',
      icon: '📝',
    },
  ];

  return (
    <ToolLayout
      title={seo.h1}
      badgeText="300 DPI · Browser-Only Privacy"
      badgeIcon={<Camera className="h-3.5 w-3.5 text-red-600" />}
      description="Crop passport, visa, and CNIC photos with an eye-line positioning guide, optional local background replacement, KB file-size targeting, and 300 DPI printable JPG/PDF sheets."
      howItWorks={{
        heading: 'How to Make a Printable Passport or ID Photo in Your Browser',
        text: 'All image framing, local background segmentation, size compression, and 300 DPI multi-copy sheet generation happen inside your device browser with zero uploads.',
        steps: [
          {
            number: 1,
            title: 'Upload Photo or Use Camera',
            description:
              'Select a front-facing portrait against a plain wall or snap one live using your device webcam.',
          },
          {
            number: 2,
            title: 'Align Head Guide & Size Preset',
            description:
              'Choose 35×45 mm, 2×2 inch, or custom mm/in/px dimensions, drag to center eyes on the line, and swap background if needed.',
          },
          {
            number: 3,
            title: 'Save Digital Photo or 300 DPI Sheet',
            description:
              'Export a single JPG/PNG (even under a strict KB upload cap) or download a 4×6, 5×7, or A4 print sheet.',
          },
        ],
      }}
      tips={[
        'Stand 1 meter in front of a plain, evenly lit wall without harsh shadows behind your head or shoulders.',
        'Keep your face neutral with both ears visible and avoid beauty or reshaping filters for official documents.',
        'When printing a 4×6 or A4 sheet at a local photo lab, ask them to print at "Actual Size / 100%" without scaling.',
      ]}
      faqs={seo.faqs}
      relatedTools={relatedTools}
      relatedHeading="Related Tools"
      relatedSubheading="Explore companion identity structure and document OCR utilities."
      onNavigate={onNavigate}
      showResponsibleUse={false}
      toolPath="/passport-photo-maker"
    >
      <div className={`rounded-2xl border p-3.5 sm:p-6 space-y-5 transition-colors ${shellSurface}`}>
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-700 dark:text-emerald-400">
            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Your files never leave your device</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleResetEdits}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer min-h-[36px] ${cardSurface} ${focusRing}`}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
            <button
              type="button"
              onClick={() => setIsDarkTheme((prev) => !prev)}
              aria-label={isDarkTheme ? 'Switch to light mode' : 'Switch to dark mode'}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer min-h-[36px] ${cardSurface} ${focusRing}`}
            >
              {isDarkTheme ? <Sun className="h-3.5 w-3.5 text-amber-400" /> : <Moon className="h-3.5 w-3.5" />}
              <span>{isDarkTheme ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>

        {/* Official Compliance & Unedited Photo Disclaimers */}
        <div
          role="note"
          className={`rounded-xl border p-3.5 text-xs leading-relaxed flex items-start gap-2.5 ${
            isDarkTheme
              ? 'bg-amber-950/45 border-amber-700 text-amber-100'
              : 'bg-amber-50 border-amber-300 text-amber-950'
          }`}
        >
          <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            <strong>Important:</strong> Always check the exact photo requirements of the office or
            website you are applying to. Do not use edited or altered photos where an unedited
            photo is required.
          </p>
        </div>

        {/* Upload / Camera Controls */}
        <div className={`rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3 ${cardSurface}`}>
          <div className="flex flex-wrap items-center gap-2.5">
            <label
              htmlFor="passport-file-upload"
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold cursor-pointer min-h-[42px] ${focusRing}`}
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>{rawImageUrl ? 'Choose Another Photo' : 'Upload Portrait Photo'}</span>
              <input
                id="passport-file-upload"
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => handleFileUpload(e.target.files?.[0])}
              />
            </label>

            <button
              type="button"
              onClick={openCamera}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-bold cursor-pointer min-h-[42px] ${subSurface} ${focusRing}`}
            >
              <Camera className="h-4 w-4" aria-hidden="true" />
              <span>Take Photo With Camera</span>
            </button>
          </div>
          <span className={`text-[11px] font-mono ${subtleText}`}>{photoPhysicalSummary}</span>
        </div>

        {fileError && (
          <p role="alert" className="text-xs font-semibold text-red-600 dark:text-red-400">
            {fileError}
          </p>
        )}

        {/* Camera Modal */}
        {isCameraOpen && (
          <div className={`rounded-2xl border p-4 space-y-3 ${cardSurface}`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold">Camera Capture</span>
              <button type="button" onClick={closeCamera} className="p-1 cursor-pointer" aria-label="Close camera">
                <X className="h-4 w-4" />
              </button>
            </div>
            {cameraError ? (
              <p role="alert" className="text-xs text-red-600 dark:text-red-400">
                {cameraError}
              </p>
            ) : (
              <>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full max-h-72 rounded-xl bg-black object-contain"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={captureCameraPhoto}
                    className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                  >
                    Capture Photo
                  </button>
                  <button
                    type="button"
                    onClick={closeCamera}
                    className={`px-4 py-2 rounded-xl border text-xs font-bold cursor-pointer ${subSurface}`}
                  >
                    Cancel
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {/* Main Workspace: Preview Left + Controls Right */}
        <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-5 items-start">
          {/* Interactive Crop Canvas */}
          <div className={`rounded-2xl border p-4 space-y-3 flex flex-col items-center ${cardSurface}`}>
            <div className="w-full flex items-center justify-between text-xs">
              <span className="font-extrabold">Crop &amp; Head Alignment</span>
              <label className="inline-flex items-center gap-1.5 cursor-pointer text-[11px] font-semibold">
                <input
                  type="checkbox"
                  checked={showHeadGuide}
                  onChange={(e) => setShowHeadGuide(e.target.checked)}
                />
                <span>Eye-line guide</span>
              </label>
            </div>

            <div className="relative flex items-center justify-center w-full">
              <canvas
                ref={previewCanvasRef}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
                className="rounded-xl border border-slate-300 dark:border-slate-600 shadow-sm cursor-grab active:cursor-grabbing touch-none max-w-full"
              />
              {!rawImageUrl && (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center pointer-events-none">
                  <Upload className={`h-7 w-7 mb-2 ${subtleText}`} />
                  <p className="text-xs font-bold">Upload or capture a portrait photo</p>
                  <p className={`text-[11px] mt-1 ${subtleText}`}>
                    Drag photo to position eyes on the horizontal line (~55–60% from bottom).
                  </p>
                </div>
              )}
            </div>

            {/* Zoom + Rotate + Flip */}
            <div className="w-full space-y-2.5 pt-1">
              <div className="flex items-center gap-2">
                <ZoomOut className="h-3.5 w-3.5 shrink-0" />
                <input
                  type="range"
                  min="0.5"
                  max="3.0"
                  step="0.02"
                  value={zoom}
                  aria-label="Zoom level"
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="w-full"
                />
                <ZoomIn className="h-3.5 w-3.5 shrink-0" />
              </div>

              <div className="flex flex-wrap gap-2 justify-center">
                <button
                  type="button"
                  onClick={() => setRotationDeg((r) => (r - 90 + 360) % 360)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ${subSurface}`}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>-90°</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRotationDeg((r) => (r + 90) % 360)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ${subSurface}`}
                >
                  <RotateCw className="h-3.5 w-3.5" />
                  <span>+90°</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFlipH((f) => !f)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ${
                    flipH ? 'bg-slate-900 text-white dark:bg-red-600' : subSurface
                  }`}
                >
                  <FlipHorizontal className="h-3.5 w-3.5" />
                  <span>Flip</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Controls Column */}
          <div className="space-y-4">
            {/* 1. Size Presets & Custom Dimensions */}
            <section className={`rounded-2xl border p-4 space-y-3 ${cardSurface}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xs sm:text-sm font-extrabold">1. Size Preset &amp; DPI</h2>
                <span className={`text-[10px] font-mono ${subtleText}`}>
                  Config updated: {PASSPORT_PHOTO_CONFIG.lastUpdated}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {PASSPORT_PHOTO_CONFIG.presets.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPreset(preset.id)}
                    className={`p-2 rounded-xl border text-left text-[11px] font-bold cursor-pointer transition-colors ${
                      selectedPresetId === preset.id
                        ? 'bg-red-600 border-red-600 text-white'
                        : `${subSurface} hover:border-red-400`
                    } ${focusRing}`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
                <div>
                  <label htmlFor="photo-w" className="block text-[11px] font-bold mb-1">
                    Width
                  </label>
                  <input
                    id="photo-w"
                    type="number"
                    min="1"
                    step="any"
                    value={customWidth}
                    onChange={(e) => {
                      setSelectedPresetId('custom');
                      setCustomWidth(Math.max(1, Number(e.target.value) || 1));
                    }}
                    className={`w-full h-9 px-2.5 rounded-lg border text-xs font-mono ${inputSurface}`}
                  />
                </div>
                <div>
                  <label htmlFor="photo-h" className="block text-[11px] font-bold mb-1">
                    Height
                  </label>
                  <input
                    id="photo-h"
                    type="number"
                    min="1"
                    step="any"
                    value={customHeight}
                    onChange={(e) => {
                      setSelectedPresetId('custom');
                      setCustomHeight(Math.max(1, Number(e.target.value) || 1));
                    }}
                    className={`w-full h-9 px-2.5 rounded-lg border text-xs font-mono ${inputSurface}`}
                  />
                </div>
                <div>
                  <label htmlFor="photo-unit" className="block text-[11px] font-bold mb-1">
                    Unit
                  </label>
                  <select
                    id="photo-unit"
                    value={customUnit}
                    onChange={(e) => {
                      setSelectedPresetId('custom');
                      setCustomUnit(e.target.value as PhotoUnit);
                    }}
                    className={`w-full h-9 px-2 rounded-lg border text-xs font-bold ${inputSurface}`}
                  >
                    <option value="mm">mm</option>
                    <option value="cm">cm</option>
                    <option value="in">inches</option>
                    <option value="px">pixels</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="photo-dpi" className="block text-[11px] font-bold mb-1">
                    DPI
                  </label>
                  <input
                    id="photo-dpi"
                    type="number"
                    min="72"
                    max="600"
                    value={dpi}
                    onChange={(e) => setDpi(Math.max(72, Math.min(600, Number(e.target.value) || 300)))}
                    className={`w-full h-9 px-2.5 rounded-lg border text-xs font-mono ${inputSurface}`}
                  />
                </div>
              </div>
            </section>

            {/* 2. Background Replacement & Basic Exposure */}
            <section className={`rounded-2xl border p-4 space-y-3 ${cardSurface}`}>
              <h2 className="text-xs sm:text-sm font-extrabold">
                2. Background &amp; Basic Adjustments (No Beauty Filters)
              </h2>

              <div className="flex flex-wrap items-center gap-2">
                {PASSPORT_PHOTO_CONFIG.backgroundOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={!rawImageUrl && opt.id !== 'original'}
                    onClick={() => handleSelectBgOption(opt.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer disabled:opacity-50 ${
                      bgColorId === opt.id
                        ? 'border-red-600 ring-2 ring-red-500/30 bg-red-50 text-red-900 dark:bg-red-950/50 dark:text-red-100'
                        : subSurface
                    }`}
                  >
                    {opt.hex && (
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-slate-400"
                        style={{ backgroundColor: opt.hex }}
                      />
                    )}
                    <span>{opt.label}</span>
                  </button>
                ))}
                <label className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border text-xs font-bold cursor-pointer ${subSurface}`}>
                  <input
                    type="color"
                    value={customBgHex}
                    disabled={!rawImageUrl}
                    aria-label="Custom background color"
                    onChange={(e) => {
                      setCustomBgHex(e.target.value);
                      handleSelectBgOption('custom');
                    }}
                    className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent p-0"
                  />
                  <span>Custom</span>
                </label>
              </div>

              {bgLoadingMsg && (
                <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 dark:text-blue-400">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{bgLoadingMsg}</span>
                </div>
              )}
              {bgErrorMsg && (
                <p role="alert" className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                  {bgErrorMsg}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div>
                  <label htmlFor="edge-refine" className="block text-[11px] font-bold mb-1">
                    Refine Edges ({refineEdges})
                  </label>
                  <input
                    id="edge-refine"
                    type="range"
                    min="0"
                    max="40"
                    value={refineEdges}
                    disabled={bgColorId === 'original'}
                    onChange={(e) => setRefineEdges(Number(e.target.value))}
                    className="w-full"
                  />
                </div>
                <div>
                  <label htmlFor="adj-brightness" className="block text-[11px] font-bold mb-1">
                    Brightness ({brightness}%)
                  </label>
                  <input
                    id="adj-brightness"
                    type="range"
                    min="70"
                    max="130"
                    value={brightness}
                    onChange={(e) => setBrightness(Number(e.target.value))}
                    className="w-full"
                  />
                </div>
                <div>
                  <label htmlFor="adj-contrast" className="block text-[11px] font-bold mb-1">
                    Contrast ({contrast}%)
                  </label>
                  <input
                    id="adj-contrast"
                    type="range"
                    min="70"
                    max="130"
                    value={contrast}
                    onChange={(e) => setContrast(Number(e.target.value))}
                    className="w-full"
                  />
                </div>
              </div>
            </section>

            {/* 3. Single Export + Target File Size */}
            <section className={`rounded-2xl border p-4 space-y-3 ${cardSurface}`}>
              <h2 className="text-xs sm:text-sm font-extrabold">3. Download Single Photo</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-end">
                <div>
                  <label htmlFor="export-fmt" className="block text-[11px] font-bold mb-1">
                    Format
                  </label>
                  <select
                    id="export-fmt"
                    value={exportFormat}
                    onChange={(e) => setExportFormat(e.target.value as 'jpeg' | 'png')}
                    className={`w-full h-10 px-2.5 rounded-xl border text-xs font-bold ${inputSurface}`}
                  >
                    <option value="jpeg">JPG (Standard)</option>
                    <option value="png">PNG (Lossless)</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="target-kb" className="block text-[11px] font-bold mb-1">
                    Optional Max Size (KB)
                  </label>
                  <input
                    id="target-kb"
                    type="number"
                    min="10"
                    placeholder="e.g. 100 or 200"
                    value={targetMaxKb}
                    onChange={(e) => setTargetMaxKb(e.target.value)}
                    className={`w-full h-10 px-2.5 rounded-xl border text-xs font-mono ${inputSurface}`}
                  />
                </div>
                <button
                  type="button"
                  disabled={!loadedImg}
                  onClick={handleDownloadSingle}
                  className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-600 disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                  <span>Download Photo</span>
                </button>
              </div>
              {lastExportMeta && (
                <p className="text-xs font-mono text-emerald-700 dark:text-emerald-400">
                  Exported: {lastExportMeta.width} × {lastExportMeta.height} px ·{' '}
                  {formatBytesKb(lastExportMeta.bytes)} ({lastExportMeta.format})
                </p>
              )}
            </section>

            {/* 4. Printable Multi-Copy Sheet (300 DPI) */}
            <section className={`rounded-2xl border p-4 space-y-3 ${cardSurface}`}>
              <div className="flex items-center gap-2">
                <Printer className="h-4 w-4 text-red-600" />
                <h2 className="text-xs sm:text-sm font-extrabold">
                  4. Printable 300 DPI Sheet (With Cut Lines)
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="sheet-size" className="block text-[11px] font-bold mb-1">
                    Paper Size
                  </label>
                  <select
                    id="sheet-size"
                    value={sheetPresetId}
                    onChange={(e) => setSheetPresetId(e.target.value)}
                    className={`w-full h-10 px-2.5 rounded-xl border text-xs font-bold ${inputSurface}`}
                  >
                    {PASSPORT_PHOTO_CONFIG.printSheets.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="sheet-copies" className="block text-[11px] font-bold mb-1">
                    Number of Copies
                  </label>
                  <select
                    id="sheet-copies"
                    value={copiesChoice}
                    onChange={(e) => setCopiesChoice(e.target.value)}
                    className={`w-full h-10 px-2.5 rounded-xl border text-xs font-bold ${inputSurface}`}
                  >
                    <option value="auto">As many as fit cleanly</option>
                    <option value="4">4 copies</option>
                    <option value="6">6 copies</option>
                    <option value="8">8 copies</option>
                    <option value="12">12 copies</option>
                  </select>
                </div>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  disabled={!loadedImg}
                  onClick={() => handleDownloadSheet('jpg')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 dark:bg-red-600 disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download Sheet (JPG)</span>
                </button>
                <button
                  type="button"
                  disabled={!loadedImg}
                  onClick={() => handleDownloadSheet('pdf')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download Sheet (PDF)</span>
                </button>
              </div>
            </section>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
};
