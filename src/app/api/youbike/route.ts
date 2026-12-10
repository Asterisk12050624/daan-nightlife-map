/**
 * 台北大安・深夜享樂地圖 — 臺北市大安區 YouBike 2.0 即時站點代理 API
 *
 * 端點：GET /api/youbike
 * 設計重點：
 * 1. 由 Next.js 伺服器端代理抓取臺北市政府開放資料，徹底消除瀏覽器端 CORS 風險。
 * 2. 伺服器端僅篩選 `sarea === '大安區'` 並瘦身正規化欄位，大幅減少傳輸體積（全台北 >1MB → 大安區精簡 JSON）。
 * 3. 內建 45 秒記憶體快取 + 併發去重（in-flight deduplication）+ 8 秒上游逾時保護；
 *    若上游短暫失敗但仍有 5 分鐘內舊快取，自動優雅降級回傳舊快取並標註 `stale: true`。
 */

import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const YOUBIKE_UPSTREAM_URL =
  'https://tcgbusfs.blob.core.windows.net/dotapp/youbike/v2/youbike_immediate.json';
const TARGET_AREA = '大安區';
const UPSTREAM_TIMEOUT_MS = 8000;
const FRESH_CACHE_TTL_MS = 45_000;
const STALE_FALLBACK_MAX_AGE_MS = 5 * 60 * 1000;

const SUCCESS_HEADERS = {
  'Cache-Control': 'public, s-maxage=45, stale-while-revalidate=60',
};

const ERROR_HEADERS = {
  'Cache-Control': 'no-store',
};

export interface YouBikeStation {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  availableRent: number;
  availableReturn: number;
  active: boolean;
  infoTime: string;
}

export interface YouBikeSuccessResponse {
  ok: true;
  area: '大安區';
  count: number;
  updatedAt: string;
  stale: boolean;
  stations: YouBikeStation[];
}

export interface YouBikeErrorResponse {
  ok: false;
  error: {
    code: 'YOUBIKE_UPSTREAM_ERROR';
    message: string;
  };
}

interface RawYouBikeRow {
  sno?: unknown;
  sna?: unknown;
  sarea?: unknown;
  ar?: unknown;
  latitude?: unknown;
  longitude?: unknown;
  available_rent_bikes?: unknown;
  available_return_bikes?: unknown;
  act?: unknown;
  infoTime?: unknown;
  mday?: unknown;
}

interface YouBikeCacheEntry {
  stations: YouBikeStation[];
  updatedAt: string;
  fetchedAtMs: number;
}

const globalForYouBike = globalThis as typeof globalThis & {
  __daanYouBikeCache?: YouBikeCacheEntry;
  __daanYouBikeInFlight?: Promise<YouBikeCacheEntry>;
};

function toNonNegativeInt(value: unknown): number {
  if (value === null || value === undefined || value === '') return 0;
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.floor(num);
}

function parseCoordinate(value: unknown, min: number, max: number): number | null {
  if (value === null || value === undefined || value === '') return null;
  const num = Number(value);
  if (!Number.isFinite(num) || num < min || num > max) return null;
  return num;
}

function normalizeStations(rawRows: unknown): YouBikeStation[] {
  if (!Array.isArray(rawRows)) {
    throw new Error('Upstream payload is not an array');
  }

  const stations: YouBikeStation[] = [];

  for (let i = 0; i < rawRows.length; i += 1) {
    const row = rawRows[i] as RawYouBikeRow | null | undefined;
    if (!row || typeof row !== 'object') continue;
    if (row.sarea !== TARGET_AREA) continue;

    const lat = parseCoordinate(row.latitude, -90, 90);
    const lng = parseCoordinate(row.longitude, -180, 180);
    if (lat === null || lng === null) continue;

    const rawName = typeof row.sna === 'string' && row.sna.trim() ? row.sna.trim() : 'YouBike 站點';
    const cleanName = rawName.replace(/^YouBike2\.0_/, '').trim() || 'YouBike 站點';
    const rawInfoTime = row.infoTime || row.mday;

    stations.push({
      id: String(row.sno ?? '').trim(),
      name: cleanName,
      address: String(row.ar ?? '').trim(),
      lat,
      lng,
      availableRent: toNonNegativeInt(row.available_rent_bikes),
      availableReturn: toNonNegativeInt(row.available_return_bikes),
      active: String(row.act ?? '1') !== '0',
      infoTime: typeof rawInfoTime === 'string' && rawInfoTime.trim() ? rawInfoTime.trim() : '—',
    });
  }

  return stations;
}

class UpstreamTimeoutError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UpstreamTimeoutError';
  }
}

async function fetchFreshYouBikeData(): Promise<YouBikeCacheEntry> {
  const controller = new AbortController();
  const timerId = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);

  try {
    const res = await fetch(YOUBIKE_UPSTREAM_URL, {
      method: 'GET',
      cache: 'no-store',
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
      },
    });

    if (!res.ok) {
      throw new Error(`Upstream HTTP ${res.status}`);
    }

    const rawJson: unknown = await res.json();
    const stations = normalizeStations(rawJson);
    const fetchedAtMs = Date.now();
    const entry: YouBikeCacheEntry = {
      stations,
      updatedAt: new Date(fetchedAtMs).toISOString(),
      fetchedAtMs,
    };

    globalForYouBike.__daanYouBikeCache = entry;
    return entry;
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw new UpstreamTimeoutError(`YouBike upstream request timed out after ${UPSTREAM_TIMEOUT_MS}ms`);
    }
    throw err;
  } finally {
    clearTimeout(timerId);
  }
}

async function getOrFetchFreshData(): Promise<YouBikeCacheEntry> {
  if (!globalForYouBike.__daanYouBikeInFlight) {
    globalForYouBike.__daanYouBikeInFlight = fetchFreshYouBikeData().finally(() => {
      globalForYouBike.__daanYouBikeInFlight = undefined;
    });
  }
  return globalForYouBike.__daanYouBikeInFlight;
}

export async function GET(): Promise<NextResponse<YouBikeSuccessResponse | YouBikeErrorResponse>> {
  const nowMs = Date.now();
  const cached = globalForYouBike.__daanYouBikeCache;

  // 1. 命中 45 秒新鮮快取，直接回傳
  if (cached && nowMs - cached.fetchedAtMs <= FRESH_CACHE_TTL_MS) {
    return NextResponse.json<YouBikeSuccessResponse>(
      {
        ok: true,
        area: TARGET_AREA,
        count: cached.stations.length,
        updatedAt: cached.updatedAt,
        stale: false,
        stations: cached.stations,
      },
      { status: 200, headers: SUCCESS_HEADERS }
    );
  }

  // 2. 快取過期或尚未建立，向臺北市開放資料端點抓取（含併發去重）
  try {
    const fresh = await getOrFetchFreshData();
    return NextResponse.json<YouBikeSuccessResponse>(
      {
        ok: true,
        area: TARGET_AREA,
        count: fresh.stations.length,
        updatedAt: fresh.updatedAt,
        stale: false,
        stations: fresh.stations,
      },
      { status: 200, headers: SUCCESS_HEADERS }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.warn('[DaanYouBikeAPI] 上游資料抓取失敗：', message);

    // 3. 若有 5 分鐘內的舊快取，優雅降級回傳並標註 stale: true
    if (cached && Date.now() - cached.fetchedAtMs <= STALE_FALLBACK_MAX_AGE_MS) {
      return NextResponse.json<YouBikeSuccessResponse>(
        {
          ok: true,
          area: TARGET_AREA,
          count: cached.stations.length,
          updatedAt: cached.updatedAt,
          stale: true,
          stations: cached.stations,
        },
        { status: 200, headers: SUCCESS_HEADERS }
      );
    }

    const status = err instanceof UpstreamTimeoutError ? 504 : 502;
    return NextResponse.json<YouBikeErrorResponse>(
      {
        ok: false,
        error: {
          code: 'YOUBIKE_UPSTREAM_ERROR',
          message: 'YouBike 即時資料暫時無法取得，請稍後再試。',
        },
      },
      { status, headers: ERROR_HEADERS }
    );
  }
}
