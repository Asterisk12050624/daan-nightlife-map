/**
 * 台北大安・深夜享樂地圖 — 使用者定位存取權與即時定位後端型別定義
 *
 * 適用環境：Next.js 15/16 App Router（Node.js Runtime）與前端 Client Components 共用。
 */

export const CURRENT_CONSENT_VERSION = '2026-01';

/** 台北市大安區地理中心（近大安森林公園／信義安和一帶） */
export const DAAN_CENTER = {
  lat: 25.0267,
  lng: 121.5435,
} as const;

/** 台灣本島與主要離島大略經緯度範圍（供後端標註參考） */
export const TAIWAN_BOUNDS = {
  minLat: 21.8,
  maxLat: 25.4,
  minLng: 119.3,
  maxLng: 122.1,
} as const;

export type LocationConsentStatus = 'unset' | 'granted' | 'revoked';

export type LocationScope = 'realtime_map' | 'session_only' | 'precise_routing';

export type LocationSource = 'gps' | 'ip' | 'manual';

export const ALLOWED_LOCATION_SCOPES: readonly LocationScope[] = [
  'realtime_map',
  'session_only',
  'precise_routing',
] as const;

export const ALLOWED_LOCATION_SOURCES: readonly LocationSource[] = [
  'gps',
  'ip',
  'manual',
] as const;

export type LocationAccessErrorCode =
  | 'LOCATION_CONSENT_REQUIRED'
  | 'LOCATION_SESSION_INVALID'
  | 'LOCATION_CONSENT_EXPIRED'
  | 'LOCATION_INVALID_PAYLOAD'
  | 'LOCATION_RATE_LIMITED'
  | 'LOCATION_NOT_FOUND'
  | 'LOCATION_ACCESS_FORBIDDEN'
  | 'INTERNAL_ERROR';

/** 後端保存之使用者同意書授權紀錄 */
export interface ConsentRecord {
  sessionId: string;
  status: LocationConsentStatus;
  consentVersion: string;
  scope: LocationScope;
  grantedAt: string | null;
  expiresAt: string | null;
  revokedAt: string | null;
  updatedAt: string;
  userAgent?: string;
}

/** 前端送入 POST /api/location/update 的原始座標 payload */
export interface LocationUpdateInput {
  lat: number;
  lng: number;
  accuracy?: number | null;
  heading?: number | null;
  speed?: number | null;
  source: LocationSource;
  capturedAt?: string;
  label?: string;
}

/** 後端驗證並正規化後保存之即時定位點 */
export interface LocationPoint {
  lat: number;
  lng: number;
  accuracy: number | null;
  heading: number | null;
  speed: number | null;
  source: LocationSource;
  capturedAt: string;
  serverReceivedAt: string;
  distanceToDaanKm: number;
  isWithinTaiwan: boolean;
  label?: string;
}

/** 儲存層單一 Session 完整紀錄 */
export interface SessionLocationRecord {
  consent: ConsentRecord;
  currentLocation: LocationPoint | null;
  lastUpdateAtMs: number | null;
}

/** POST /api/location/consent 請求格式 */
export interface GrantConsentInput {
  consent: true;
  consentVersion?: string;
  scope?: LocationScope;
}

/** GET / POST / DELETE /api/location/consent 成功回應 */
export interface LocationAccessStatusResponse {
  ok: true;
  status: LocationConsentStatus;
  hasSession: boolean;
  consentVersion: string | null;
  scope: LocationScope | null;
  grantedAt: string | null;
  expiresAt: string | null;
  revokedAt: string | null;
  currentLocation: LocationPoint | null;
}

/** POST /api/location/update 成功回應 */
export interface LocationUpdateResponse {
  ok: true;
  synced: true;
  location: LocationPoint;
  expiresAt: string | null;
}

/** GET /api/location/current 成功回應 */
export interface LocationCurrentResponse {
  ok: true;
  status: 'granted';
  location: LocationPoint | null;
  expiresAt: string | null;
}

/** 統一錯誤回應格式 */
export interface LocationErrorResponse {
  ok: false;
  error: {
    code: LocationAccessErrorCode;
    message: string;
    retryAfterMs?: number;
  };
}

export type LocationApiResult<T> = T | LocationErrorResponse;
