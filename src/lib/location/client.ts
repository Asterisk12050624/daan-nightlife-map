/**
 * 台北大安・深夜享樂地圖 — 前端定位存取權與即時同步 API 封裝（Client Component 專用）
 *
 * 供 Next.js Client Component（執行者 B）直接 import 呼叫：
 * - 自動附帶 `credentials: 'include'`（傳遞 HttpOnly 授權 Cookie）與 `cache: 'no-store'`
 * - 統一錯誤處理，網路失敗或非 2xx 回應皆轉為結構化 `LocationErrorResponse`，不拋出未捕捉例外
 */

import {
  CURRENT_CONSENT_VERSION,
  type LocationAccessStatusResponse,
  type LocationApiResult,
  type LocationCurrentResponse,
  type LocationErrorResponse,
  type LocationScope,
  type LocationUpdateInput,
  type LocationUpdateResponse,
} from './types';

export interface RequestOptions {
  signal?: AbortSignal;
  baseUrl?: string;
}

export interface GrantConsentClientOptions extends RequestOptions {
  consentVersion?: string;
  scope?: LocationScope;
}

function buildUrl(path: string, baseUrl?: string): string {
  if (!baseUrl) return path;
  return `${baseUrl.replace(/\/+$/, '')}${path}`;
}

function buildNetworkError(message: string): LocationErrorResponse {
  return {
    ok: false,
    error: {
      code: 'INTERNAL_ERROR',
      message,
    },
  };
}

async function requestJson<T>(
  path: string,
  init: RequestInit,
  options?: RequestOptions
): Promise<LocationApiResult<T>> {
  try {
    const response = await fetch(buildUrl(path, options?.baseUrl), {
      ...init,
      credentials: 'include',
      cache: 'no-store',
      signal: options?.signal,
      headers: {
        Accept: 'application/json',
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
        ...(init.headers || {}),
      },
    });

    let data: unknown = null;
    try {
      data = await response.json();
    } catch {
      return buildNetworkError(`後端回應格式異常（HTTP ${response.status}）。`);
    }

    if (data && typeof data === 'object' && 'ok' in data) {
      return data as LocationApiResult<T>;
    }

    return buildNetworkError(`後端回傳非預期結構（HTTP ${response.status}）。`);
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      return buildNetworkError('定位同步請求已取消。');
    }
    return buildNetworkError('無法連線至後端定位服務，請確認網路狀態。');
  }
}

/**
 * 1. 查詢目前使用者之定位存取授權狀態與最新後端定位（若有）
 */
export function getLocationAccessStatus(
  options?: RequestOptions
): Promise<LocationApiResult<LocationAccessStatusResponse>> {
  return requestJson<LocationAccessStatusResponse>(
    '/api/location/consent',
    { method: 'GET' },
    options
  );
}

/**
 * 2. 使用者明確同意分享定位後呼叫，向後端簽發 HttpOnly 授權 Cookie
 */
export function grantLocationConsent(
  options?: GrantConsentClientOptions
): Promise<LocationApiResult<LocationAccessStatusResponse>> {
  return requestJson<LocationAccessStatusResponse>(
    '/api/location/consent',
    {
      method: 'POST',
      body: JSON.stringify({
        consent: true,
        consentVersion: options?.consentVersion || CURRENT_CONSENT_VERSION,
        scope: options?.scope || 'realtime_map',
      }),
    },
    options
  );
}

/**
 * 3. 使用者撤回定位同意：立即清除後端座標並失效授權 Cookie
 */
export function revokeLocationConsent(
  options?: RequestOptions
): Promise<LocationApiResult<LocationAccessStatusResponse>> {
  return requestJson<LocationAccessStatusResponse>(
    '/api/location/consent',
    { method: 'DELETE' },
    options
  );
}

/**
 * 4. 推送即時定位至後端（需先完成 grantLocationConsent，否則後端回傳 403 LOCATION_CONSENT_REQUIRED）
 */
export function pushRealtimeLocation(
  coords: LocationUpdateInput,
  options?: RequestOptions
): Promise<LocationApiResult<LocationUpdateResponse>> {
  return requestJson<LocationUpdateResponse>(
    '/api/location/update',
    {
      method: 'POST',
      body: JSON.stringify(coords),
    },
    options
  );
}

/**
 * 5. 讀取後端保存之本人最新即時定位（頁面重整或跨頁切換時還原於地圖）
 */
export function fetchBackendCurrentLocation(
  options?: RequestOptions
): Promise<LocationApiResult<LocationCurrentResponse>> {
  return requestJson<LocationCurrentResponse>(
    '/api/location/current',
    { method: 'GET' },
    options
  );
}
