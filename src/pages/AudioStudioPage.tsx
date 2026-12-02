import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { ToolLayout, RelatedToolItem } from '../components/ToolLayout';
import { TOOLS_SEO_9 } from '../data/toolsSeo9';
import JSZip from 'jszip';
import {
  Music,
  Scissors,
  Upload,
  Play,
  Pause,
  Download,
  Trash2,
  Package,
  Sun,
  Moon,
  ShieldCheck,
  AlertTriangle,
  Loader2,
  RotateCcw,
  Volume2,
  Smartphone,
  ZoomIn,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import type {
  AudioEncodeProgress,
  AudioEncodeComplete,
  AudioEncodeError,
} from '../workers/audioEncoderWorker';

interface AudioStudioPageProps {
  initialMode: 'converter' | 'cutter';
  onNavigate: (path: string) => void;
}

type OutputFormat = 'mp3' | 'wav';

interface AudioQueueItem {
  id: string;
  file: File;
  name: string;
  sizeBytes: number;
  durationSec: number | null;
  status: 'ready' | 'decoding' | 'encoding' | 'done' | 'error';
  progress: number;
  errorMsg?: string;
  outputUrl?: string;
  outputBlob?: Blob;
  outputExt?: OutputFormat;
  outputName?: string;
  usedFallback?: boolean;
}

const MAX_FILE_SIZE_BYTES = 100 * 1024 * 1024; // ~100 MB browser safety cap
const BITRATE_OPTIONS = [64, 96, 128, 192, 256, 320];
const SAMPLE_RATE_OPTIONS = [
  { value: 0, label: 'Keep Original' },
  { value: 44100, label: '44,100 Hz (Standard CD)' },
  { value: 48000, label: '48,000 Hz (Video Standard)' },
  { value: 22050, label: '22,050 Hz (Small Voice)' },
];

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDuration(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00.0';
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  return `${mins}:${rem < 10 ? '0' : ''}${rem.toFixed(1)}`;
}

function stripExtension(name: string): string {
  return name.replace(/\.[^/.]+$/, '');
}

async function decodeWithFfmpegFallback(file: File): Promise<ArrayBuffer> {
  // Loaded strictly on demand from jsDelivr CDN (single-threaded core) only if browser Web Audio API fails
  const ffmpegUrl: string = 'https://cdn.jsdelivr.net/npm/@ffmpeg/ffmpeg@0.12.10/dist/esm/index.js';
  const utilUrl: string = 'https://cdn.jsdelivr.net/npm/@ffmpeg/util@0.12.1/dist/esm/index.js';
  const ffmpegMod = await import(/* @vite-ignore */ ffmpegUrl);
  const utilMod = await import(/* @vite-ignore */ utilUrl);
  const { FFmpeg } = ffmpegMod;
  const { fetchFile, toBlobURL } = utilMod;

  const ffmpeg = new FFmpeg();
  const baseURL = 'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/esm';
  await ffmpeg.load({
    coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
    wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
  });

  const extMatch = file.name.match(/\.[^/.]+$/);
  const inName = `input${extMatch ? extMatch[0] : '.bin'}`;
  const outName = 'decoded.wav';
  await ffmpeg.writeFile(inName, await fetchFile(file));
  await ffmpeg.exec(['-i', inName, '-acodec', 'pcm_s16le', '-ar', '44100', outName]);
  const data = await ffmpeg.readFile(outName);
  try {
    ffmpeg.terminate();
  } catch {
    // ignore cleanup issues
  }
  const bytes = data instanceof Uint8Array ? data : new Uint8Array(data);
  return bytes.slice().buffer;
}

async function decodeAudioFile(
  file: File
): Promise<{ audioBuffer: AudioBuffer; usedFallback: boolean }> {
  const rawBuffer = await file.arrayBuffer();
  const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
  if (!AudioCtx) {
    throw new Error('Your browser does not support Web Audio decoding.');
  }
  const ctx = new AudioCtx();
  try {
    const decoded = await ctx.decodeAudioData(rawBuffer.slice(0));
    return { audioBuffer: decoded, usedFallback: false };
  } catch {
    // Fallback to single-threaded ffmpeg.wasm decoder if browser couldn't natively decode OGG/M4A/exotic codecs
    try {
      const wavArrayBuffer = await decodeWithFfmpegFallback(file);
      const decoded = await ctx.decodeAudioData(wavArrayBuffer);
      return { audioBuffer: decoded, usedFallback: true };
    } catch {
      throw new Error(
        'Could not decode this file. It may be corrupted, DRM-protected, or have no audio track.'
      );
    }
  } finally {
    try {
      await ctx.close();
    } catch {
      // ignore close failures
    }
  }
}

async function resampleAudioBuffer(
  source: AudioBuffer,
  targetSampleRate: number
): Promise<AudioBuffer> {
  if (!targetSampleRate || targetSampleRate === source.sampleRate) {
    return source;
  }
  const targetLength = Math.max(1, Math.round(source.duration * targetSampleRate));
  const offline = new OfflineAudioContext(
    Math.min(2, source.numberOfChannels),
    targetLength,
    targetSampleRate
  );
  const srcNode = offline.createBufferSource();
  srcNode.buffer = source;
  srcNode.connect(offline.destination);
  srcNode.start(0);
  return await offline.startRendering();
}

export const AudioStudioPage: React.FC<AudioStudioPageProps> = ({ initialMode, onNavigate }) => {
  const [activeMode, setActiveMode] = useState<'converter' | 'cutter'>(initialMode);
  const seo = TOOLS_SEO_9[activeMode === 'cutter' ? '/mp3-cutter' : '/audio-converter'];

  useEffect(() => {
    setActiveMode(initialMode);
  }, [initialMode]);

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

  // Shared Worker ref
  const workerRef = useRef<Worker | null>(null);
  const pendingJobsRef = useRef<
    Map<
      string,
      {
        onProgress: (pct: number) => void;
        resolve: (data: { buffer: ArrayBuffer; mimeType: string }) => void;
        reject: (err: Error) => void;
      }
    >
  >(new Map());

  useEffect(() => {
    const worker = new Worker(new URL('../workers/audioEncoderWorker.ts', import.meta.url), {
      type: 'module',
    });
    worker.onmessage = (
      event: MessageEvent<AudioEncodeProgress | AudioEncodeComplete | AudioEncodeError>
    ) => {
      const msg = event.data;
      const job = pendingJobsRef.current.get(msg.id);
      if (!job) return;
      if (msg.type === 'progress') {
        job.onProgress(msg.percent);
      } else if (msg.type === 'complete') {
        pendingJobsRef.current.delete(msg.id);
        job.resolve({ buffer: msg.buffer, mimeType: msg.mimeType });
      } else if (msg.type === 'error') {
        pendingJobsRef.current.delete(msg.id);
        job.reject(new Error(msg.message));
      }
    };
    workerRef.current = worker;

    return () => {
      worker.terminate();
      workerRef.current = null;
      pendingJobsRef.current.clear();
    };
  }, []);

  const encodeInWorker = useCallback(
    (
      jobId: string,
      format: OutputFormat,
      sampleRate: number,
      bitrateKbps: number,
      channels: Float32Array[],
      onProgress: (pct: number) => void
    ): Promise<{ buffer: ArrayBuffer; mimeType: string }> => {
      return new Promise((resolve, reject) => {
        if (!workerRef.current) {
          reject(new Error('Audio encoder worker is not initialized.'));
          return;
        }
        pendingJobsRef.current.set(jobId, { onProgress, resolve, reject });
        const transferList = channels.map((c) => c.buffer);
        workerRef.current.postMessage(
          {
            id: jobId,
            format,
            sampleRate,
            bitrateKbps,
            channels,
          },
          transferList
        );
      });
    },
    []
  );

  // ----------------------------- CONVERTER STATE -----------------------------
  const [queue, setQueue] = useState<AudioQueueItem[]>([]);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [outputFormat, setOutputFormat] = useState<OutputFormat>('mp3');
  const [bitrateKbps, setBitrateKbps] = useState<number>(192);
  const [targetSampleRate, setTargetSampleRate] = useState<number>(0);
  const [isBatchProcessing, setIsBatchProcessing] = useState<boolean>(false);
  const [isDraggingConverter, setIsDraggingConverter] = useState<boolean>(false);

  // ----------------------------- CUTTER STATE --------------------------------
  const [cutterFile, setCutterFile] = useState<File | null>(null);
  const [cutterBuffer, setCutterBuffer] = useState<AudioBuffer | null>(null);
  const [cutterDecoding, setCutterDecoding] = useState<boolean>(false);
  const [cutterError, setCutterError] = useState<string | null>(null);
  const [cutterUsedFallback, setCutterUsedFallback] = useState<boolean>(false);
  const [startSec, setStartSec] = useState<number>(0);
  const [endSec, setEndSec] = useState<number>(0);
  const [fadeInSec, setFadeInSec] = useState<number>(0);
  const [fadeOutSec, setFadeOutSec] = useState<number>(0);
  const [ringtoneMode, setRingtoneMode] = useState<boolean>(false);
  const [showRingtoneHelp, setShowRingtoneHelp] = useState<boolean>(false);
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [cutFormat, setCutFormat] = useState<OutputFormat>('mp3');
  const [cutBitrate, setCutBitrate] = useState<number>(192);
  const [cutEncodingPct, setCutEncodingPct] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playheadSec, setPlayheadSec] = useState<number>(0);

  const waveformCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeDragHandleRef = useRef<'start' | 'end' | null>(null);
  const playCtxRef = useRef<AudioContext | null>(null);
  const playSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const playAnimRef = useRef<number | null>(null);

  // Clean up object URLs on queue reset
  const revokeItemUrl = (item: AudioQueueItem) => {
    if (item.outputUrl) URL.revokeObjectURL(item.outputUrl);
  };

  useEffect(() => {
    return () => {
      queue.forEach(revokeItemUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stopPlayback = useCallback(() => {
    if (playAnimRef.current) {
      cancelAnimationFrame(playAnimRef.current);
      playAnimRef.current = null;
    }
    if (playSourceRef.current) {
      try {
        playSourceRef.current.stop();
      } catch {
        // ignore if already stopped
      }
      playSourceRef.current.disconnect();
      playSourceRef.current = null;
    }
    if (playCtxRef.current) {
      playCtxRef.current.close().catch(() => {});
      playCtxRef.current = null;
    }
    setIsPlaying(false);
  }, []);

  useEffect(() => {
    return () => stopPlayback();
  }, [stopPlayback]);

  // Switch between Converter and Cutter modes
  const handleSwitchMode = (mode: 'converter' | 'cutter') => {
    stopPlayback();
    setActiveMode(mode);
    onNavigate(mode === 'cutter' ? '/mp3-cutter' : '/audio-converter');
  };

  // Add files to Converter queue
  const handleAddConverterFiles = (files: FileList | File[]) => {
    setGlobalError(null);
    const list = Array.from(files);
    const accepted: AudioQueueItem[] = [];
    const oversizedNames: string[] = [];

    for (const file of list) {
      if (file.size > MAX_FILE_SIZE_BYTES) {
        oversizedNames.push(`${file.name} (${formatBytes(file.size)})`);
        continue;
      }
      accepted.push({
        id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        name: file.name,
        sizeBytes: file.size,
        durationSec: null,
        status: 'ready',
        progress: 0,
      });
    }

    if (oversizedNames.length > 0) {
      setGlobalError(
        `Skipped files over the 100 MB browser safety limit: ${oversizedNames.join(', ')}. Very large files can slow down mobile devices.`
      );
    }

    if (accepted.length > 0) {
      setQueue((prev) => [...prev, ...accepted]);
    }
  };

  const convertSingleQueueItem = async (item: AudioQueueItem) => {
    setQueue((prev) =>
      prev.map((q) =>
        q.id === item.id ? { ...q, status: 'decoding', progress: 10, errorMsg: undefined } : q
      )
    );
    try {
      const { audioBuffer, usedFallback } = await decodeAudioFile(item.file);
      const finalRate =
        targetSampleRate > 0 ? targetSampleRate : audioBuffer.sampleRate;
      const prepared = await resampleAudioBuffer(audioBuffer, finalRate);

      setQueue((prev) =>
        prev.map((q) =>
          q.id === item.id
            ? {
                ...q,
                durationSec: prepared.duration,
                status: 'encoding',
                progress: 20,
                usedFallback,
              }
            : q
        )
      );

      const channelCopies: Float32Array[] = [];
      const count = Math.min(2, prepared.numberOfChannels);
      for (let c = 0; c < count; c++) {
        channelCopies.push(new Float32Array(prepared.getChannelData(c)));
      }

      const encoded = await encodeInWorker(
        item.id,
        outputFormat,
        prepared.sampleRate,
        bitrateKbps,
        channelCopies,
        (pct) => {
          setQueue((prev) =>
            prev.map((q) => (q.id === item.id ? { ...q, progress: pct } : q))
          );
        }
      );

      const outBlob = new Blob([encoded.buffer], { type: encoded.mimeType });
      const outUrl = URL.createObjectURL(outBlob);
      const outName = `${stripExtension(item.name)}.${outputFormat}`;

      setQueue((prev) =>
        prev.map((q) => {
          if (q.id !== item.id) return q;
          if (q.outputUrl) URL.revokeObjectURL(q.outputUrl);
          return {
            ...q,
            status: 'done',
            progress: 100,
            outputBlob: outBlob,
            outputUrl: outUrl,
            outputExt: outputFormat,
            outputName: outName,
          };
        })
      );
    } catch (err: any) {
      setQueue((prev) =>
        prev.map((q) =>
          q.id === item.id
            ? {
                ...q,
                status: 'error',
                progress: 0,
                errorMsg: err?.message || 'Conversion failed for this audio file.',
              }
            : q
        )
      );
    }
  };

  const handleConvertAll = async () => {
    if (queue.length === 0 || isBatchProcessing) return;
    setIsBatchProcessing(true);
    for (const item of queue) {
      if (item.status !== 'done' || item.outputExt !== outputFormat) {
        await convertSingleQueueItem(item);
      }
    }
    setIsBatchProcessing(false);
  };

  const handleDownloadZip = async () => {
    const completed = queue.filter((q) => q.status === 'done' && q.outputBlob && q.outputName);
    if (completed.length === 0) return;
    const zip = new JSZip();
    const usedNames = new Map<string, number>();

    for (const item of completed) {
      let name = item.outputName!;
      const count = usedNames.get(name) || 0;
      if (count > 0) {
        const ext = name.slice(name.lastIndexOf('.'));
        const base = name.slice(0, name.lastIndexOf('.'));
        name = `${base} (${count})${ext}`;
      }
      usedNames.set(item.outputName!, count + 1);
      zip.file(name, item.outputBlob!);
    }

    const zipBlob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(zipBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `youtiktools-converted-audio.zip`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  const handleClearQueue = () => {
    queue.forEach(revokeItemUrl);
    setQueue([]);
    setGlobalError(null);
  };

  // ----------------------------- CUTTER HANDLERS -----------------------------
  const loadFileIntoCutter = async (file: File) => {
    stopPlayback();
    setCutterError(null);
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setCutterError(
        `This file is ${formatBytes(file.size)}, which exceeds the ~100 MB browser safety limit. Large audio buffers can crash mobile browsers.`
      );
      return;
    }

    setCutterFile(file);
    setCutterDecoding(true);
    setCutterBuffer(null);
    setCutterUsedFallback(false);
    try {
      const { audioBuffer, usedFallback } = await decodeAudioFile(file);
      setCutterBuffer(audioBuffer);
      setCutterUsedFallback(usedFallback);
      const dur = audioBuffer.duration;
      setStartSec(0);
      setEndSec(ringtoneMode ? Math.min(30, dur) : dur);
      setPlayheadSec(0);
      setZoomLevel(1);
    } catch (err: any) {
      setCutterError(
        err?.message || 'Unable to read this audio file. It may be corrupted or DRM-protected.'
      );
      setCutterFile(null);
    } finally {
      setCutterDecoding(false);
    }
  };

  // Enforce 30s ringtone cap when Ringtone mode is toggled on
  useEffect(() => {
    if (!cutterBuffer) return;
    if (ringtoneMode && endSec - startSec > 30) {
      setEndSec(Math.min(cutterBuffer.duration, Number((startSec + 30).toFixed(2))));
    }
  }, [ringtoneMode, cutterBuffer, startSec, endSec]);

  // Compute waveform peaks for quick drawing
  const waveformPeaks = useMemo(() => {
    if (!cutterBuffer) return [];
    const data = cutterBuffer.getChannelData(0);
    const bucketCount = Math.min(2400, Math.max(300, Math.round(320 * zoomLevel)));
    const samplesPerBucket = Math.max(1, Math.floor(data.length / bucketCount));
    const peaks: number[] = new Array(bucketCount).fill(0);

    for (let i = 0; i < bucketCount; i++) {
      const startIdx = i * samplesPerBucket;
      const endIdx = Math.min(data.length, startIdx + samplesPerBucket);
      let maxVal = 0;
      const step = Math.max(1, Math.floor((endIdx - startIdx) / 60));
      for (let j = startIdx; j < endIdx; j += step) {
        const abs = Math.abs(data[j]);
        if (abs > maxVal) maxVal = abs;
      }
      peaks[i] = maxVal;
    }
    return peaks;
  }, [cutterBuffer, zoomLevel]);

  // Render waveform canvas + selection window + draggable handles + playhead
  useEffect(() => {
    const canvas = waveformCanvasRef.current;
    if (!canvas || !cutterBuffer || waveformPeaks.length === 0) return;

    const width = Math.max(640, Math.round(760 * zoomLevel));
    const height = 170;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dur = cutterBuffer.duration || 1;
    const startX = (startSec / dur) * width;
    const endX = (endSec / dur) * width;
    const playX = (playheadSec / dur) * width;

    // Background
    ctx.fillStyle = isDarkTheme ? '#090D16' : '#F8FAFC';
    ctx.fillRect(0, 0, width, height);

    // Selected region tint
    ctx.fillStyle = isDarkTheme ? 'rgba(99, 102, 241, 0.18)' : 'rgba(99, 102, 241, 0.14)';
    ctx.fillRect(startX, 0, Math.max(2, endX - startX), height);

    // Center baseline
    ctx.strokeStyle = isDarkTheme ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)';
    ctx.beginPath();
    ctx.moveTo(0, height / 2);
    ctx.lineTo(width, height / 2);
    ctx.stroke();

    // Waveform bars
    const barW = width / waveformPeaks.length;
    for (let i = 0; i < waveformPeaks.length; i++) {
      const x = i * barW;
      const barHeight = Math.max(4, waveformPeaks[i] * (height * 0.78));
      const inRegion = x >= startX && x <= endX;
      ctx.fillStyle = inRegion
        ? '#6366F1'
        : isDarkTheme
        ? '#334155'
        : '#CBD5E1';
      ctx.fillRect(x, (height - barHeight) / 2, Math.max(1.2, barW * 0.72), barHeight);
    }

    // Playhead line
    if (playheadSec >= startSec && playheadSec <= endSec) {
      ctx.strokeStyle = '#10B981';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(playX, 0);
      ctx.lineTo(playX, height);
      ctx.stroke();
    }

    // Start handle
    ctx.fillStyle = '#4F46E5';
    ctx.fillRect(Math.max(0, startX - 2), 0, 4, height);
    ctx.beginPath();
    ctx.roundRect?.(Math.max(0, startX - 9), 6, 18, 22, 4);
    if (!ctx.roundRect) ctx.rect(Math.max(0, startX - 9), 6, 18, 22);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('S', Math.max(9, startX), 21);

    // End handle
    ctx.fillStyle = '#E11D48';
    ctx.fillRect(Math.min(width - 4, endX - 2), 0, 4, height);
    ctx.beginPath();
    ctx.roundRect?.(Math.min(width - 18, endX - 9), height - 28, 18, 22, 4);
    if (!ctx.roundRect) ctx.rect(Math.min(width - 18, endX - 9), height - 28, 18, 22);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('E', Math.min(width - 9, endX), height - 13);
  }, [cutterBuffer, waveformPeaks, startSec, endSec, playheadSec, zoomLevel, isDarkTheme]);

  const timeFromClientX = (clientX: number): number => {
    const canvas = waveformCanvasRef.current;
    if (!canvas || !cutterBuffer) return 0;
    const rect = canvas.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    return Number((ratio * cutterBuffer.duration).toFixed(2));
  };

  const handleWaveformPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!cutterBuffer) return;
    const t = timeFromClientX(e.clientX);
    const distStart = Math.abs(t - startSec);
    const distEnd = Math.abs(t - endSec);
    activeDragHandleRef.current = distStart <= distEnd ? 'start' : 'end';
    e.currentTarget.setPointerCapture(e.pointerId);
    applyHandleMove(t, activeDragHandleRef.current);
  };

  const applyHandleMove = (t: number, handle: 'start' | 'end') => {
    if (!cutterBuffer) return;
    const dur = cutterBuffer.duration;
    if (handle === 'start') {
      const clamped = Math.max(0, Math.min(endSec - 0.1, t));
      if (ringtoneMode && endSec - clamped > 30) {
        setStartSec(clamped);
        setEndSec(Math.min(dur, Number((clamped + 30).toFixed(2))));
      } else {
        setStartSec(clamped);
      }
      setPlayheadSec(clamped);
    } else {
      let clamped = Math.min(dur, Math.max(startSec + 0.1, t));
      if (ringtoneMode && clamped - startSec > 30) {
        clamped = Math.min(dur, Number((startSec + 30).toFixed(2)));
      }
      setEndSec(clamped);
    }
  };

  const handleWaveformPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!activeDragHandleRef.current) return;
    applyHandleMove(timeFromClientX(e.clientX), activeDragHandleRef.current);
  };

  const handleWaveformPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    activeDragHandleRef.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  // Preview trimmed selection with fade envelopes
  const togglePlayRegion = async () => {
    if (!cutterBuffer) return;
    if (isPlaying) {
      stopPlayback();
      return;
    }

    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    const ctx = new AudioCtx();
    playCtxRef.current = ctx;

    const src = ctx.createBufferSource();
    src.buffer = cutterBuffer;

    const gainNode = ctx.createGain();
    const selDur = Math.max(0.1, endSec - startSec);
    const now = ctx.currentTime;
    const safeFadeIn = Math.min(fadeInSec, selDur * 0.45);
    const safeFadeOut = Math.min(fadeOutSec, selDur * 0.45);

    if (safeFadeIn > 0.02) {
      gainNode.gain.setValueAtTime(0.001, now);
      gainNode.gain.linearRampToValueAtTime(1, now + safeFadeIn);
    } else {
      gainNode.gain.setValueAtTime(1, now);
    }
    if (safeFadeOut > 0.02) {
      gainNode.gain.setValueAtTime(1, now + selDur - safeFadeOut);
      gainNode.gain.linearRampToValueAtTime(0.001, now + selDur);
    }

    src.connect(gainNode);
    gainNode.connect(ctx.destination);
    playSourceRef.current = src;

    src.onended = () => {
      stopPlayback();
      setPlayheadSec(startSec);
    };

    src.start(0, startSec, selDur);
    setIsPlaying(true);

    const startedAt = performance.now();
    const tick = () => {
      const elapsed = (performance.now() - startedAt) / 1000;
      const cur = Math.min(endSec, startSec + elapsed);
      setPlayheadSec(cur);
      if (elapsed < selDur && playCtxRef.current) {
        playAnimRef.current = requestAnimationFrame(tick);
      }
    };
    playAnimRef.current = requestAnimationFrame(tick);
  };

  // Slice + apply fade-in / fade-out + encode trimmed clip in worker
  const handleCutAndDownload = async () => {
    if (!cutterBuffer || !cutterFile) return;
    setCutterError(null);
    setCutEncodingPct(5);

    try {
      const sr = cutterBuffer.sampleRate;
      const startSample = Math.max(0, Math.floor(startSec * sr));
      const endSample = Math.min(cutterBuffer.length, Math.ceil(endSec * sr));
      const length = Math.max(1, endSample - startSample);
      const selDur = length / sr;

      const fadeInSamples = Math.min(Math.floor(length * 0.45), Math.floor(fadeInSec * sr));
      const fadeOutSamples = Math.min(Math.floor(length * 0.45), Math.floor(fadeOutSec * sr));

      const numChannels = Math.min(2, cutterBuffer.numberOfChannels);
      const slicedChannels: Float32Array[] = [];

      for (let c = 0; c < numChannels; c++) {
        const srcData = cutterBuffer.getChannelData(c);
        const slice = new Float32Array(length);
        for (let i = 0; i < length; i++) {
          let amp = srcData[startSample + i];
          if (fadeInSamples > 0 && i < fadeInSamples) {
            amp *= i / fadeInSamples;
          }
          if (fadeOutSamples > 0 && i >= length - fadeOutSamples) {
            amp *= (length - 1 - i) / fadeOutSamples;
          }
          slice[i] = amp;
        }
        slicedChannels.push(slice);
      }

      if (selDur < 0.05) {
        throw new Error('Selection must be at least 0.1 seconds long.');
      }

      const encoded = await encodeInWorker(
        `cut-${Date.now()}`,
        cutFormat,
        sr,
        cutBitrate,
        slicedChannels,
        (pct) => setCutEncodingPct(pct)
      );

      const blob = new Blob([encoded.buffer], { type: encoded.mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const suffix = ringtoneMode ? 'ringtone' : 'trimmed';
      a.download = `${stripExtension(cutterFile.name)}-${suffix}.${cutFormat}`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      setCutEncodingPct(null);
    } catch (err: any) {
      setCutEncodingPct(null);
      setCutterError(err?.message || 'Could not trim and encode this clip.');
    }
  };

  const relatedTools: RelatedToolItem[] = [
    {
      name: 'Video Converter',
      description: 'Convert MP4, WebM, and MOV video files locally in browser.',
      path: '/video-converter',
      icon: '🎬',
    },
    {
      name: 'YouTube to MP3',
      description: 'Extract authorized creator audio tracks cleanly in browser.',
      path: '/youtube-to-mp3',
      icon: '🎵',
    },
    {
      name: 'Video Trimmer',
      description: 'Cut video start and end timestamps before exporting clips.',
      path: '/video-trimmer',
      icon: '✂️',
    },
    {
      name: 'Video Compressor',
      description: 'Shrink large MP4 and WebM video clips locally in your browser.',
      path: '/video-compressor',
      icon: '🗜️',
    },
  ];

  const completedCount = queue.filter((q) => q.status === 'done').length;

  return (
    <div className={isDarkTheme ? 'dark' : ''}>
      <ToolLayout
        title={seo.h1}
        badgeText="🎵 Browser Audio Studio"
        description="Convert MP3, WAV, M4A, OGG, and FLAC audio files in batches or visually trim MP3s and ringtones locally in your browser."
        howItWorks={{
          heading: 'How to Convert or Cut Audio in Your Browser',
          text: 'All audio decoding, waveform rendering, MP3 encoding, and ZIP packaging run inside your browser Web Workers without uploading files.',
          steps: [
            {
              number: 1,
              title: 'Select Converter or MP3 Cutter',
              description: 'Drop audio files into the batch queue or load a single track into the visual waveform cutter.',
            },
            {
              number: 2,
              title: 'Choose Output Format, Bitrate or Trim Handles',
              description: 'Pick MP3, WAV, OGG, or M4A with custom kbps, or drag start/end handles with optional fade-in/out.',
            },
            {
              number: 3,
              title: 'Download Track or Batch ZIP',
              description: 'Save converted files individually, download everything as a ZIP archive, or export under-30s ringtones.',
            },
          ],
        }}
        tips={[
          'Voice notes and lectures stay clear at 128 kbps MP3 while music tracks sound cleanest at 192–320 kbps.',
          'Add a gentle 0.5-second fade-in and fade-out when creating phone ringtones to avoid sudden volume clicks.',
          'Keep individual browser conversions comfortable under ~100 MB per file for fast mobile memory performance.',
        ]}
        faqs={seo.faqs}
        relatedTools={relatedTools}
        onNavigate={onNavigate}
        showResponsibleUse={true}
        toolPath={activeMode === 'cutter' ? '/mp3-cutter' : '/audio-converter'}
      >
        <div className="space-y-6">
          {/* Privacy + Copyright Banner */}
          <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/20 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 text-xs sm:text-sm text-emerald-900 dark:text-emerald-200">
              <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <strong className="font-bold">Your files never leave your device.</strong> All decoding, waveform slicing, MP3 encoding, and ZIP bundling run locally inside browser Web Workers (~100 MB per-file safety cap).
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1.5">
                Only convert or cut audio you own or have rights to use.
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

          {/* Mode Tabs */}
          <div className="inline-flex rounded-2xl bg-slate-100 dark:bg-slate-800/80 p-1.5 border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => handleSwitchMode('converter')}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-all ${
                activeMode === 'converter'
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Music className="w-4 h-4" />
              Audio Converter
            </button>
            <button
              type="button"
              onClick={() => handleSwitchMode('cutter')}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-all ${
                activeMode === 'cutter'
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Scissors className="w-4 h-4" />
              MP3 Cutter &amp; Ringtone
            </button>
          </div>

          {/* ======================== MODE 1: CONVERTER ======================== */}
          {activeMode === 'converter' && (
            <div className="space-y-6">
              {/* Dropzone */}
              <label
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDraggingConverter(true);
                }}
                onDragLeave={() => setIsDraggingConverter(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDraggingConverter(false);
                  if (e.dataTransfer.files?.length) {
                    handleAddConverterFiles(e.dataTransfer.files);
                  }
                }}
                className={`block cursor-pointer rounded-3xl border-2 border-dashed p-8 text-center transition-colors ${
                  isDraggingConverter
                    ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/30'
                    : 'border-slate-300 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-950/40 hover:border-indigo-400'
                }`}
              >
                <input
                  type="file"
                  multiple
                  accept="audio/*,video/mp4,video/webm,video/quicktime,.mp3,.wav,.m4a,.aac,.ogg,.flac,.webm,.mp4,.mov"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files?.length) {
                      handleAddConverterFiles(e.target.files);
                      e.target.value = '';
                    }
                  }}
                />
                <div className="mx-auto w-12 h-12 rounded-2xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-3">
                  <Upload className="w-6 h-6" />
                </div>
                <p className="text-base font-bold text-slate-900 dark:text-white">
                  Drop multiple audio or video files here, or click to browse
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Supports MP3, WAV, M4A/AAC, OGG, FLAC, WebM &amp; extracts audio from MP4/MOV video (up to ~100 MB each)
                </p>
              </label>

              {globalError && (
                <div className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/30 p-3.5 text-sm text-rose-700 dark:text-rose-300 flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{globalError}</span>
                </div>
              )}

              {/* Settings Bar */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    Output Format
                  </label>
                  <select
                    value={outputFormat}
                    onChange={(e) => setOutputFormat(e.target.value as OutputFormat)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  >
                    <option value="mp3">MP3 (Compressed Audio)</option>
                    <option value="wav">WAV (Lossless Uncompressed PCM)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    Bitrate (MP3)
                  </label>
                  <select
                    value={bitrateKbps}
                    disabled={outputFormat !== 'mp3'}
                    onChange={(e) => setBitrateKbps(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white disabled:opacity-50"
                  >
                    {BITRATE_OPTIONS.map((b) => (
                      <option key={b} value={b}>
                        {b} kbps {b === 192 ? '(Recommended)' : b === 320 ? '(Studio Max)' : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    Sample Rate
                  </label>
                  <select
                    value={targetSampleRate}
                    onChange={(e) => setTargetSampleRate(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  >
                    {SAMPLE_RATE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* File Queue */}
              {queue.length > 0 && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                      Conversion Queue ({queue.length} {queue.length === 1 ? 'file' : 'files'})
                    </h2>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleClearQueue}
                        disabled={isBatchProcessing}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Reset
                      </button>
                      {completedCount > 1 && (
                        <button
                          type="button"
                          onClick={handleDownloadZip}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white shadow-sm"
                        >
                          <Package className="w-3.5 h-3.5" />
                          Download All as ZIP ({completedCount})
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleConvertAll}
                        disabled={isBatchProcessing}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 px-4 py-2 text-xs font-bold text-white shadow-sm disabled:opacity-60"
                      >
                        {isBatchProcessing ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Music className="w-3.5 h-3.5" />
                        )}
                        {isBatchProcessing ? 'Converting...' : `Convert All to ${outputFormat.toUpperCase()}`}
                      </button>
                    </div>
                  </div>

                  <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
                    {queue.map((item) => (
                      <div key={item.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                              {item.name}
                            </p>
                            <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 shrink-0">
                              {formatBytes(item.sizeBytes)}
                              {item.durationSec ? ` · ${formatDuration(item.durationSec)}` : ''}
                            </span>
                          </div>

                          {(item.status === 'decoding' || item.status === 'encoding') && (
                            <div className="mt-2">
                              <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                                <div
                                  className="h-full bg-indigo-600 transition-all duration-200"
                                  style={{ width: `${item.progress}%` }}
                                />
                              </div>
                              <p className="mt-1 text-[11px] font-medium text-indigo-600 dark:text-indigo-400">
                                {item.status === 'decoding'
                                  ? 'Decoding audio track...'
                                  : `Encoding ${outputFormat.toUpperCase()} in browser worker... ${item.progress}%`}
                              </p>
                            </div>
                          )}

                          {item.status === 'error' && item.errorMsg && (
                            <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                              {item.errorMsg}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {item.status === 'done' && item.outputUrl && (
                            <a
                              href={item.outputUrl}
                              download={item.outputName}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white"
                            >
                              <Download className="w-3.5 h-3.5" />
                              Download {item.outputExt?.toUpperCase()}
                            </a>
                          )}
                          {(item.status === 'ready' || item.status === 'error') && (
                            <button
                              type="button"
                              onClick={() => convertSingleQueueItem(item)}
                              disabled={isBatchProcessing}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 px-3 py-1.5 text-xs font-bold text-white disabled:opacity-50"
                            >
                              Convert
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              revokeItemUrl(item);
                              setQueue((prev) => prev.filter((q) => q.id !== item.id));
                            }}
                            disabled={item.status === 'decoding' || item.status === 'encoding'}
                            aria-label={`Remove ${item.name}`}
                            className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 disabled:opacity-40"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ========================= MODE 2: MP3 CUTTER ========================= */}
          {activeMode === 'cutter' && (
            <div className="space-y-6">
              {!cutterFile ? (
                <label className="block cursor-pointer rounded-3xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-950/40 hover:border-indigo-400 p-10 text-center transition-colors">
                  <input
                    type="file"
                    accept="audio/*,video/mp4,video/webm,.mp3,.wav,.m4a,.aac,.ogg,.flac,.webm"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) loadFileIntoCutter(file);
                      e.target.value = '';
                    }}
                  />
                  <div className="mx-auto w-12 h-12 rounded-2xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-3">
                    <Scissors className="w-6 h-6" />
                  </div>
                  <p className="text-base font-bold text-slate-900 dark:text-white">
                    Upload an audio file to trim on the waveform
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    MP3, WAV, M4A, OGG, FLAC, or video track · Up to ~100 MB · Processed locally
                  </p>
                </label>
              ) : (
                <div className="space-y-5">
                  {/* Loaded File Header */}
                  <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                        {cutterFile.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {formatBytes(cutterFile.size)}
                        {cutterBuffer
                          ? ` · Total: ${formatDuration(cutterBuffer.duration)} · ${cutterBuffer.sampleRate} Hz`
                          : ''}
                        {cutterUsedFallback ? ' · Decoded via fallback engine' : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        stopPlayback();
                        setCutterFile(null);
                        setCutterBuffer(null);
                        setCutterError(null);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Choose Another Track
                    </button>
                  </div>

                  {cutterDecoding && (
                    <div className="rounded-2xl border border-indigo-200 dark:border-indigo-900 bg-indigo-50/70 dark:bg-indigo-950/30 p-6 flex items-center justify-center gap-3 text-sm font-bold text-indigo-700 dark:text-indigo-300">
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Decoding waveform locally in browser...
                    </div>
                  )}

                  {cutterBuffer && (
                    <>
                      {/* Waveform Canvas + Horizontal Zoom Scroll */}
                      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            Drag Start (S) &amp; End (E) Handles on Waveform
                          </span>
                          <div className="flex items-center gap-2">
                            <ZoomIn className="w-4 h-4 text-slate-500" />
                            <input
                              type="range"
                              min={1}
                              max={8}
                              step={0.5}
                              value={zoomLevel}
                              onChange={(e) => setZoomLevel(Number(e.target.value))}
                              aria-label="Waveform zoom"
                              className="w-24 accent-indigo-600"
                            />
                            <span className="text-xs font-mono font-bold text-slate-600 dark:text-slate-300">
                              {zoomLevel}x
                            </span>
                          </div>
                        </div>

                        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                          <canvas
                            ref={waveformCanvasRef}
                            onPointerDown={handleWaveformPointerDown}
                            onPointerMove={handleWaveformPointerMove}
                            onPointerUp={handleWaveformPointerUp}
                            onPointerCancel={handleWaveformPointerUp}
                            className="block h-[170px] cursor-ew-resize touch-none"
                          />
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                          <button
                            type="button"
                            onClick={togglePlayRegion}
                            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 dark:bg-indigo-600 hover:bg-slate-800 dark:hover:bg-indigo-700 px-4 py-2 text-xs font-bold text-white"
                          >
                            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                            {isPlaying ? 'Stop Preview' : 'Play Selected Region'}
                          </button>

                          <div className="text-xs font-mono font-bold text-slate-700 dark:text-slate-200">
                            Selection: {formatDuration(startSec)} → {formatDuration(endSec)} (
                            <span className="text-indigo-600 dark:text-indigo-400">
                              {Math.max(0, endSec - startSec).toFixed(2)}s
                            </span>
                            )
                          </div>
                        </div>
                      </div>

                      {/* Numeric Trim + Fade + Ringtone Controls */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4">
                          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                            Trim &amp; Fade Controls
                          </h2>

                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">
                                Start Time (sec)
                              </label>
                              <input
                                type="number"
                                min={0}
                                max={Math.max(0, endSec - 0.1)}
                                step={0.1}
                                value={startSec}
                                onChange={(e) => {
                                  const v = Math.max(0, Number(e.target.value) || 0);
                                  applyHandleMove(v, 'start');
                                }}
                                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm font-mono font-bold text-slate-900 dark:text-white"
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">
                                End Time (sec)
                              </label>
                              <input
                                type="number"
                                min={startSec + 0.1}
                                max={cutterBuffer.duration}
                                step={0.1}
                                value={endSec}
                                onChange={(e) => {
                                  const v = Number(e.target.value) || 0;
                                  applyHandleMove(v, 'end');
                                }}
                                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm font-mono font-bold text-slate-900 dark:text-white"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <div className="flex justify-between text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                                <span className="inline-flex items-center gap-1">
                                  <Volume2 className="w-3.5 h-3.5 text-indigo-500" /> Fade In
                                </span>
                                <span>{fadeInSec.toFixed(1)}s</span>
                              </div>
                              <input
                                type="range"
                                min={0}
                                max={5}
                                step={0.5}
                                value={fadeInSec}
                                onChange={(e) => setFadeInSec(Number(e.target.value))}
                                className="w-full accent-indigo-600"
                              />
                            </div>
                            <div>
                              <div className="flex justify-between text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                                <span className="inline-flex items-center gap-1">
                                  <Volume2 className="w-3.5 h-3.5 text-rose-500" /> Fade Out
                                </span>
                                <span>{fadeOutSec.toFixed(1)}s</span>
                              </div>
                              <input
                                type="range"
                                min={0}
                                max={5}
                                step={0.5}
                                value={fadeOutSec}
                                onChange={(e) => setFadeOutSec(Number(e.target.value))}
                                className="w-full accent-rose-600"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4">
                          <div className="flex items-center justify-between gap-2">
                            <label className="inline-flex items-center gap-2 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={ringtoneMode}
                                onChange={(e) => setRingtoneMode(e.target.checked)}
                                className="w-4 h-4 rounded accent-indigo-600"
                              />
                              <span className="text-sm font-extrabold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
                                <Smartphone className="w-4 h-4 text-indigo-500" />
                                Ringtone Mode (max 30s)
                              </span>
                            </label>
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">
                                Export Format
                              </label>
                              <select
                                value={cutFormat}
                                onChange={(e) => setCutFormat(e.target.value as OutputFormat)}
                                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                              >
                                <option value="mp3">MP3</option>
                                <option value="wav">WAV</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">
                                MP3 Bitrate
                              </label>
                              <select
                                value={cutBitrate}
                                disabled={cutFormat !== 'mp3'}
                                onChange={(e) => setCutBitrate(Number(e.target.value))}
                                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white disabled:opacity-50"
                              >
                                {BITRATE_OPTIONS.map((b) => (
                                  <option key={b} value={b}>
                                    {b} kbps
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={handleCutAndDownload}
                            disabled={cutEncodingPct !== null}
                            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 px-4 py-3 text-sm font-extrabold text-white shadow-sm disabled:opacity-60"
                          >
                            {cutEncodingPct !== null ? (
                              <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Encoding Clip... {cutEncodingPct}%
                              </>
                            ) : (
                              <>
                                <Download className="w-4 h-4" />
                                Cut &amp; Download {cutFormat.toUpperCase()}
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => setShowRingtoneHelp((s) => !s)}
                            className="w-full flex items-center justify-between text-xs font-bold text-indigo-600 dark:text-indigo-400 pt-1"
                          >
                            <span>How to set as ringtone on Android &amp; iPhone</span>
                            {showRingtoneHelp ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </button>
                          {showRingtoneHelp && (
                            <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3 text-xs text-slate-600 dark:text-slate-300 space-y-1.5">
                              <p>
                                <strong>Android:</strong> Download the MP3 (30s or shorter), then open <em>Settings → Sound &amp; vibration → Phone ringtone → Add ringtone</em> and pick your saved file.
                              </p>
                              <p>
                                <strong>iPhone (iOS):</strong> Download WAV or MP3 (under 30s), open it in Apple’s free <strong>GarageBand</strong> app, long-press the project → <em>Share → Ringtone</em>.
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}

              {cutterError && (
                <div className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/30 p-3.5 text-sm text-rose-700 dark:text-rose-300 flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{cutterError}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </ToolLayout>
    </div>
  );
};
