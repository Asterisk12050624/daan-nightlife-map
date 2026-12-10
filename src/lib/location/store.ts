/**
 * 台北大安・深夜享樂地圖 — 可抽換式後端定位儲存層（LocationStore）
 *
 * 設計重點：
 * 1. 所有儲存操作皆定義為非同步 `LocationStore` 介面，目前以 `InMemoryTtlLocationStore`
 *    實作（適合單機部署與本機開發），未來可無痛替換為 Redis / Firestore / PostgreSQL，
 *    完全不需修改任何 API Route Handler。
 * 2. 內建自動 TTL 過期清理（預設 30 分鐘）與單一 Session 寫入限流（1.5 秒最小間隔）。
 * 3. 撤回同意（revokeConsent）時，立即刪除該 Session 的 `currentLocation`，落實隱私最小留存。
 */

import {
  DAAN_CENTER,
  TAIWAN_BOUNDS,
  type ConsentRecord,
  type LocationConsentStatus,
  type LocationPoint,
  type LocationScope,
  type SessionLocationRecord,
} from './types';

export const MIN_LOCATION_UPDATE_INTERVAL_MS = 1500;
const PRUNE_INTERVAL_MS = 60_000;
const MAX_IN_MEMORY_SESSIONS = 5000;

export interface GrantConsentStoreParams {
  sessionId: string;
  consentVersion: string;
  scope: LocationScope;
  ttlMinutes: number;
  userAgent?: string;
}

export type SaveLocationResult =
  | { ok: true; record: SessionLocationRecord }
  | { ok: false; reason: 'NOT_GRANTED' | 'EXPIRED' | 'RATE_LIMITED'; retryAfterMs?: number };

export interface CurrentLocationSnapshot {
  status: LocationConsentStatus;
  location: LocationPoint | null;
  expiresAt: string | null;
}

/**
 * 可抽換式定位儲存層介面。
 * 未來切換至外部資料庫時，僅需實作此介面並在 `getLocationStore()` 回傳新實例即可：
 * - Redis：使用 `SETEX daan:loc:<sessionId> <ttlSec> <json>`，撤回時直接更新狀態並刪除定位欄位。
 * - Firestore：寫入 `location_sessions/<sessionId>` 並設定 TTL Policy 欄位 `expireAt`。
 * - PostgreSQL：建立 `location_sessions` 資料表，搭配定期排程清除 `expires_at < NOW()`。
 */
export interface LocationStore {
  getRecord(sessionId: string): Promise<SessionLocationRecord | null>;
  grantConsent(params: GrantConsentStoreParams): Promise<ConsentRecord>;
  revokeConsent(sessionId: string): Promise<ConsentRecord | null>;
  saveLocation(
    sessionId: string,
    point: LocationPoint,
    nowMs?: number
  ): Promise<SaveLocationResult>;
  getCurrentLocation(sessionId: string): Promise<CurrentLocationSnapshot>;
  pruneExpired(): Promise<number>;
}

/* ========================================================================
   地理計算輔助函式（供 update route 正規化座標使用）
   ======================================================================== */

function toRadians(deg: number): number {
  return (deg * Math.PI) / 180;
}

/** 計算目標座標至大安區中心的直線距離（公里，四捨五入至小數第 2 位） */
export function computeDistanceToDaanKm(lat: number, lng: number): number {
  const earthRadiusKm = 6371;
  const dLat = toRadians(lat - DAAN_CENTER.lat);
  const dLng = toRadians(lng - DAAN_CENTER.lng);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(DAAN_CENTER.lat)) *
      Math.cos(toRadians(lat)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((earthRadiusKm * c).toFixed(2));
}

/** 判斷座標是否落於台灣本島／主要離島大略範圍內 */
export function isCoordinateWithinTaiwan(lat: number, lng: number): boolean {
  return (
    lat >= TAIWAN_BOUNDS.minLat &&
    lat <= TAIWAN_BOUNDS.maxLat &&
    lng >= TAIWAN_BOUNDS.minLng &&
    lng <= TAIWAN_BOUNDS.maxLng
  );
}

/* ========================================================================
   記憶體 TTL Store 實作（掛載於 globalThis 避免 Next.js HMR 清空資料）
   ======================================================================== */

const globalForStore = globalThis as typeof globalThis & {
  __daanLocationStoreMap?: Map<string, SessionLocationRecord>;
  __daanLocationStoreInstance?: LocationStore;
};

function isRecordExpired(record: SessionLocationRecord, nowMs: number): boolean {
  if (!record.consent.expiresAt) return false;
  const expMs = Date.parse(record.consent.expiresAt);
  return Number.isFinite(expMs) && expMs <= nowMs;
}

export class InMemoryTtlLocationStore implements LocationStore {
  private readonly records: Map<string, SessionLocationRecord>;
  private lastPruneMs: number;

  constructor() {
    if (!globalForStore.__daanLocationStoreMap) {
      globalForStore.__daanLocationStoreMap = new Map<string, SessionLocationRecord>();
    }
    this.records = globalForStore.__daanLocationStoreMap;
    this.lastPruneMs = Date.now();
  }

  private maybePrune(nowMs: number): void {
    if (
      nowMs - this.lastPruneMs >= PRUNE_INTERVAL_MS ||
      this.records.size > MAX_IN_MEMORY_SESSIONS
    ) {
      this.pruneExpiredSync(nowMs);
    }
  }

  private pruneExpiredSync(nowMs: number): number {
    let removed = 0;
    for (const [sid, rec] of this.records.entries()) {
      if (isRecordExpired(rec, nowMs)) {
        this.records.delete(sid);
        removed += 1;
      }
    }
    // 防護記憶體無上限增長：若仍超過上限，移除最舊的項目
    while (this.records.size > MAX_IN_MEMORY_SESSIONS) {
      const oldestKey = this.records.keys().next().value;
      if (oldestKey === undefined) break;
      this.records.delete(oldestKey);
      removed += 1;
    }
    this.lastPruneMs = nowMs;
    return removed;
  }

  async pruneExpired(): Promise<number> {
    return this.pruneExpiredSync(Date.now());
  }

  async getRecord(sessionId: string): Promise<SessionLocationRecord | null> {
    const nowMs = Date.now();
    this.maybePrune(nowMs);

    const record = this.records.get(sessionId);
    if (!record) return null;

    if (isRecordExpired(record, nowMs)) {
      this.records.delete(sessionId);
      return null;
    }
    return record;
  }

  async grantConsent(params: GrantConsentStoreParams): Promise<ConsentRecord> {
    const nowMs = Date.now();
    this.maybePrune(nowMs);

    const nowIso = new Date(nowMs).toISOString();
    const expiresAt = new Date(nowMs + params.ttlMinutes * 60 * 1000).toISOString();
    const existing = this.records.get(params.sessionId);

    const consent: ConsentRecord = {
      sessionId: params.sessionId,
      status: 'granted',
      consentVersion: params.consentVersion,
      scope: params.scope,
      grantedAt: nowIso,
      expiresAt,
      revokedAt: null,
      updatedAt: nowIso,
      userAgent: params.userAgent,
    };

    const nextRecord: SessionLocationRecord = {
      consent,
      currentLocation:
        existing && existing.consent.status === 'granted' && !isRecordExpired(existing, nowMs)
          ? existing.currentLocation
          : null,
      lastUpdateAtMs:
        existing && existing.consent.status === 'granted' && !isRecordExpired(existing, nowMs)
          ? existing.lastUpdateAtMs
          : null,
    };

    this.records.set(params.sessionId, nextRecord);
    return consent;
  }

  async revokeConsent(sessionId: string): Promise<ConsentRecord | null> {
    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();
    const existing = this.records.get(sessionId);

    if (!existing) {
      return null;
    }

    // 撤回同意時，立即清空後端保存之定位座標，並保留短暫撤回稽核狀態（5 分鐘後自動清除）
    const revokedConsent: ConsentRecord = {
      ...existing.consent,
      status: 'revoked',
      revokedAt: nowIso,
      updatedAt: nowIso,
      expiresAt: new Date(nowMs + 5 * 60 * 1000).toISOString(),
    };

    this.records.set(sessionId, {
      consent: revokedConsent,
      currentLocation: null,
      lastUpdateAtMs: null,
    });

    return revokedConsent;
  }

  async saveLocation(
    sessionId: string,
    point: LocationPoint,
    nowMs: number = Date.now()
  ): Promise<SaveLocationResult> {
    this.maybePrune(nowMs);

    const existing = this.records.get(sessionId);
    if (!existing) {
      return { ok: false, reason: 'NOT_GRANTED' };
    }

    if (isRecordExpired(existing, nowMs)) {
      this.records.delete(sessionId);
      return { ok: false, reason: 'EXPIRED' };
    }

    if (existing.consent.status !== 'granted') {
      return { ok: false, reason: 'NOT_GRANTED' };
    }

    if (
      existing.lastUpdateAtMs !== null &&
      nowMs - existing.lastUpdateAtMs < MIN_LOCATION_UPDATE_INTERVAL_MS
    ) {
      const retryAfterMs = MIN_LOCATION_UPDATE_INTERVAL_MS - (nowMs - existing.lastUpdateAtMs);
      return { ok: false, reason: 'RATE_LIMITED', retryAfterMs };
    }

    const updated: SessionLocationRecord = {
      consent: {
        ...existing.consent,
        updatedAt: new Date(nowMs).toISOString(),
      },
      currentLocation: point,
      lastUpdateAtMs: nowMs,
    };

    this.records.set(sessionId, updated);
    return { ok: true, record: updated };
  }

  async getCurrentLocation(sessionId: string): Promise<CurrentLocationSnapshot> {
    const record = await this.getRecord(sessionId);
    if (!record) {
      return { status: 'unset', location: null, expiresAt: null };
    }
    return {
      status: record.consent.status,
      location: record.consent.status === 'granted' ? record.currentLocation : null,
      expiresAt: record.consent.expiresAt,
    };
  }
}

/** 取得後端定位儲存層單例（未來可依環境變數切換 Redis / Firestore / PostgreSQL） */
export function getLocationStore(): LocationStore {
  if (!globalForStore.__daanLocationStoreInstance) {
    globalForStore.__daanLocationStoreInstance = new InMemoryTtlLocationStore();
  }
  return globalForStore.__daanLocationStoreInstance;
}
