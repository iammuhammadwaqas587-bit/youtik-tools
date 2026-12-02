import express from 'express';
import { GoogleGenAI } from '@google/genai';

const GEMINI_OCR_MODEL = 'gemini-4-hydrogen';
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000; // 1 hour
const MAX_REQUESTS_PER_HOUR = 10;
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_LANGUAGES = new Set(['eng', 'urd', 'ara', 'hin', 'eng+urd']);
const MAX_BASE64_CHARS = 10 * 1024 * 1024; // ~7.5 MB binary

// Per-IP sliding-window timestamps (in-memory; resets on server restart)
const ipRequestLog = new Map<string, number[]>();

function isGeminiConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim();
  return Boolean(key && key !== 'MY_GEMINI_API_KEY' && key.length > 10);
}

function getClientIp(req: express.Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim().length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || 'unknown';
}

function checkRateLimit(ip: string): { allowed: boolean; remaining: number; retryAfterSeconds: number } {
  const now = Date.now();
  const cutoff = now - RATE_LIMIT_WINDOW_MS;
  const existing = (ipRequestLog.get(ip) || []).filter((ts) => ts > cutoff);

  if (existing.length >= MAX_REQUESTS_PER_HOUR) {
    const oldest = existing[0];
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - now) / 1000));
    ipRequestLog.set(ip, existing);
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  return {
    allowed: true,
    remaining: MAX_REQUESTS_PER_HOUR - existing.length,
    retryAfterSeconds: 0,
  };
}

function recordRateLimitHit(ip: string): number {
  const now = Date.now();
  const cutoff = now - RATE_LIMIT_WINDOW_MS;
  const existing = (ipRequestLog.get(ip) || []).filter((ts) => ts > cutoff);
  existing.push(now);
  ipRequestLog.set(ip, existing);
  return Math.max(0, MAX_REQUESTS_PER_HOUR - existing.length);
}

function buildOcrPrompt(lang: string): string {
  const langLabel =
    lang === 'urd'
      ? 'Urdu'
      : lang === 'ara'
      ? 'Arabic'
      : lang === 'hin'
      ? 'Hindi'
      : lang === 'eng+urd'
      ? 'English and Urdu (mixed or bilingual)'
      : 'English';

  return (
    `Transcribe all readable text in this image accurately (${langLabel}). ` +
    'Preserve original paragraph breaks and right-to-left Urdu/Arabic/Hindi characters cleanly. ' +
    'Return ONLY the extracted text with no commentary, no introductory labels, and no markdown code fences.'
  );
}

export function registerOcrRoutes(app: express.Application): void {
  app.get('/api/ocr/gemini/status', (req, res) => {
    const configured = isGeminiConfigured();
    const ip = getClientIp(req);
    const rate = checkRateLimit(ip);
    res.json({
      configured,
      maxPerHour: MAX_REQUESTS_PER_HOUR,
      remaining: rate.remaining,
    });
  });

  app.post('/api/ocr/gemini', express.json({ limit: '12mb' }), async (req, res) => {
    if (!isGeminiConfigured()) {
      return res.status(503).json({
        error: 'Accurate AI OCR mode is not configured on this server.',
      });
    }

    const ip = getClientIp(req);
    const rateCheck = checkRateLimit(ip);
    if (!rateCheck.allowed) {
      res.setHeader('Retry-After', String(rateCheck.retryAfterSeconds));
      return res.status(429).json({
        error: 'Hourly limit reached (10 AI OCR pages per hour). Please wait or use offline browser OCR.',
        remaining: 0,
        retryAfterSeconds: rateCheck.retryAfterSeconds,
      });
    }

    const { imageBase64, mimeType, language, consentAccepted } = req.body || {};

    if (consentAccepted !== true) {
      return res.status(400).json({
        error: 'Explicit user consent is required before sending an image to AI OCR.',
      });
    }

    if (typeof mimeType !== 'string' || !ALLOWED_MIME_TYPES.has(mimeType)) {
      return res.status(400).json({
        error: 'Invalid image format. Only JPEG, PNG, and WebP images are supported.',
      });
    }

    if (typeof imageBase64 !== 'string' || imageBase64.trim().length === 0) {
      return res.status(400).json({
        error: 'Missing image data.',
      });
    }

    const cleanedBase64 = imageBase64.replace(/^data:image\/[a-zA-Z+.-]+;base64,/, '').trim();
    if (cleanedBase64.length > MAX_BASE64_CHARS || !/^[A-Za-z0-9+/=]+$/.test(cleanedBase64)) {
      return res.status(400).json({
        error: 'Image payload is invalid or exceeds the size limit.',
      });
    }

    const safeLang =
      typeof language === 'string' && ALLOWED_LANGUAGES.has(language) ? language : 'eng';

    try {
      const remaining = recordRateLimitHit(ip);
      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: { 'User-Agent': 'aistudio-build' },
        },
      });

      const response = await ai.models.generateContent({
        model: GEMINI_OCR_MODEL,
        contents: [
          {
            role: 'user',
            parts: [
              { text: buildOcrPrompt(safeLang) },
              {
                inlineData: {
                  mimeType,
                  data: cleanedBase64,
                },
              },
            ],
          },
        ],
      });

      const extractedText = (response.text || '').trim();
      return res.status(200).json({
        text: extractedText,
        remaining,
      });
    } catch (err: any) {
      console.error('Gemini OCR error:', err?.message || err);
      return res.status(502).json({
        error:
          'The AI OCR service could not process this image right now. You can retry or switch to offline browser OCR.',
      });
    }
  });
}
