import { CURRENCY_CONFIG } from '../data/config';

export interface ExchangeRatesResult {
  rates: Record<string, number>;
  lastUpdatedText: string;
  nextUpdateText?: string;
  isCached: boolean;
  isOfflineOrStale: boolean;
  errorMessage?: string;
}

interface StoredRateCache {
  rates: Record<string, number>;
  timeLastUpdateUtc: string;
  timeNextUpdateUtc?: string;
  fetchedAt: number;
}

function readCache(): StoredRateCache | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(CURRENCY_CONFIG.cacheKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredRateCache;
    if (parsed && parsed.rates && typeof parsed.rates === 'object' && parsed.rates.PKR) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function writeCache(payload: StoredRateCache): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(CURRENCY_CONFIG.cacheKey, JSON.stringify(payload));
  } catch {
    // Ignore quota/private-mode storage errors
  }
}

export async function fetchUsdExchangeRates(forceRefresh = false): Promise<ExchangeRatesResult> {
  const now = Date.now();
  const cached = readCache();

  if (!forceRefresh && cached && now - cached.fetchedAt < CURRENCY_CONFIG.cacheTtlMs) {
    return {
      rates: cached.rates,
      lastUpdatedText: cached.timeLastUpdateUtc,
      nextUpdateText: cached.timeNextUpdateUtc,
      isCached: true,
      isOfflineOrStale: false,
    };
  }

  try {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 8000);
    const response = await fetch(CURRENCY_CONFIG.apiEndpoint, {
      signal: controller.signal,
    });
    window.clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    if (data?.result !== 'success' || !data?.rates || typeof data.rates.PKR !== 'number') {
      throw new Error('Unexpected API payload format');
    }

    const nextCache: StoredRateCache = {
      rates: data.rates as Record<string, number>,
      timeLastUpdateUtc: String(data.time_last_update_utc || new Date().toUTCString()),
      timeNextUpdateUtc: data.time_next_update_utc ? String(data.time_next_update_utc) : undefined,
      fetchedAt: now,
    };

    writeCache(nextCache);

    return {
      rates: nextCache.rates,
      lastUpdatedText: nextCache.timeLastUpdateUtc,
      nextUpdateText: nextCache.timeNextUpdateUtc,
      isCached: false,
      isOfflineOrStale: false,
    };
  } catch (err: any) {
    if (cached) {
      return {
        rates: cached.rates,
        lastUpdatedText: cached.timeLastUpdateUtc,
        nextUpdateText: cached.timeNextUpdateUtc,
        isCached: true,
        isOfflineOrStale: true,
        errorMessage: `Live API unreachable (${err?.message || 'network error'}). Showing previously cached rates.`,
      };
    }

    return {
      rates: CURRENCY_CONFIG.fallbackUsdRates,
      lastUpdatedText: `${CURRENCY_CONFIG.lastUpdated} (offline fallback)`,
      isCached: false,
      isOfflineOrStale: true,
      errorMessage:
        'Live exchange rate feed could not be reached and no cached rates were found. Showing offline placeholder rates.',
    };
  }
}

export function convertViaUsd(
  amount: number,
  fromCode: string,
  toCode: string,
  usdRates: Record<string, number>
): number {
  const fromRate = usdRates[fromCode];
  const toRate = usdRates[toCode];
  if (!Number.isFinite(amount) || !fromRate || !toRate) return 0;
  return (amount / fromRate) * toRate;
}
