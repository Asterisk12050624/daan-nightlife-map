/**
 * 台北大安・深夜享樂地圖 — 即時定位寫入端點
 *
 * 路徑：POST /api/location/update
 * 安全閘門（Consent-First Access Control）：
 * 1. 必須具備有效 HMAC-SHA256 簽章 HttpOnly Session Cookie。
 * 2. 後端儲存層中該 Session 的授權狀態必須為 `granted` 且未過期。
 *    未通過任一條件一律回傳 403 Forbidden（LOCATION_CONSENT_REQUIRED），絕不寫入座標。
 * 3. 嚴格驗證經緯度、精度、來源與時間戳，並進行單一 Session 1.5 秒節流限速。
 */

import { NextRequest, NextResponse } from 'next/server';
import { readSessionFromRequest } from '../../../../lib/location/session';
import {
  computeDistanceToDaanKm,
  getLocationStore,
  isCoordinateWithinTaiwan,
} from '../../../../lib/location/store';
import {
  ALLOWED_LOCATION_SOURCES,
  type LocationErrorResponse,
  type LocationPoint,
  type LocationSource,
  type LocationUpdateResponse,
} from '../../../../lib/location/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, private',
};

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isValidSource(value: unknown): value is LocationSource {
  return typeof value === 'string' && (ALLOWED_LOCATION_SOURCES as readonly string[]).includes(value);
}

function buildError(
  status: number,
  code: LocationErrorResponse['error']['code'],
  message: string,
  extraHeaders?: Record<string, string>,
  retryAfterMs?: number
): NextResponse<LocationErrorResponse> {
  return NextResponse.json<LocationErrorResponse>(
    {
      ok: false,
      error: {
        code,
        message,
        ...(retryAfterMs !== undefined ? { retryAfterMs } : {}),
      },
    },
    {
      status,
      headers: {
        ...NO_STORE_HEADERS,
        ...(extraHeaders || {}),
      },
    }
  );
}

export async function POST(
  request: NextRequest
): Promise<NextResponse<LocationUpdateResponse | LocationErrorResponse>> {
  // 閘門 1：檢查有效簽章 Cookie
  const session = readSessionFromRequest(request);
  if (!session) {
    return buildError(
      403,
      'LOCATION_CONSENT_REQUIRED',
      '尚未取得使用者定位存取授權或憑證已失效，請先確認同意分享定位。'
    );
  }

  // 閘門 2：驗證後端授權狀態必須為 granted 且未過期（先擋掉再解析座標）
  const store = getLocationStore();
  const existingRecord = await store.getRecord(session.sessionId);
  if (!existingRecord || existingRecord.consent.status !== 'granted') {
    return buildError(
      403,
      'LOCATION_CONSENT_REQUIRED',
      '定位授權已撤回或尚未生效，後端拒絕接收即時座標。'
    );
  }

  // 解析並嚴格驗證請求 JSON
  let body: Record<string, unknown>;
  try {
    const parsed = (await request.json()) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('Body must be a JSON object');
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return buildError(400, 'LOCATION_INVALID_PAYLOAD', '請求內容必須為有效的 JSON 物件。');
  }

  const { lat, lng, accuracy, heading, speed, source, capturedAt, label } = body;

  if (!isFiniteNumber(lat) || lat < -90 || lat > 90) {
    return buildError(400, 'LOCATION_INVALID_PAYLOAD', '緯度 lat 必須為介於 -90 至 90 的有限數字。');
  }

  if (!isFiniteNumber(lng) || lng < -180 || lng > 180) {
    return buildError(400, 'LOCATION_INVALID_PAYLOAD', '經度 lng 必須為介於 -180 至 180 的有限數字。');
  }

  let normalizedAccuracy: number | null = null;
  if (accuracy !== undefined && accuracy !== null) {
    if (!isFiniteNumber(accuracy) || accuracy < 0 || accuracy > 100_000) {
      return buildError(400, 'LOCATION_INVALID_PAYLOAD', '定位精度 accuracy 必須為 >= 0 且 <= 100000 的數字。');
    }
    normalizedAccuracy = Math.round(accuracy * 10) / 10;
  }

  let normalizedHeading: number | null = null;
  if (heading !== undefined && heading !== null) {
    if (!isFiniteNumber(heading) || heading < 0 || heading > 360) {
      return buildError(400, 'LOCATION_INVALID_PAYLOAD', '方向角 heading 必須介於 0 至 360 之間。');
    }
    normalizedHeading = Math.round(heading * 10) / 10;
  }

  let normalizedSpeed: number | null = null;
  if (speed !== undefined && speed !== null) {
    if (!isFiniteNumber(speed) || speed < 0 || speed > 500) {
      return buildError(400, 'LOCATION_INVALID_PAYLOAD', '移動速度 speed 必須為 >= 0 的有效數字。');
    }
    normalizedSpeed = Math.round(speed * 100) / 100;
  }

  if (!isValidSource(source)) {
    return buildError(
      400,
      'LOCATION_INVALID_PAYLOAD',
      `定位來源 source 無效，僅允許：${ALLOWED_LOCATION_SOURCES.join(', ')}。`
    );
  }

  const nowMs = Date.now();
  const serverReceivedAt = new Date(nowMs).toISOString();

  let normalizedCapturedAt = serverReceivedAt;
  if (capturedAt !== undefined && capturedAt !== null) {
    if (typeof capturedAt !== 'string' || !Number.isFinite(Date.parse(capturedAt))) {
      return buildError(400, 'LOCATION_INVALID_PAYLOAD', 'capturedAt 必須為有效的 ISO 8601 時間字串。');
    }
    normalizedCapturedAt = new Date(Date.parse(capturedAt)).toISOString();
  }

  let normalizedLabel: string | undefined;
  if (label !== undefined && label !== null) {
    if (typeof label !== 'string') {
      return buildError(400, 'LOCATION_INVALID_PAYLOAD', 'label 必須為字串。');
    }
    const trimmed = label.trim().slice(0, 80);
    if (trimmed.length > 0) {
      normalizedLabel = trimmed;
    }
  }

  const roundedLat = Number(lat.toFixed(6));
  const roundedLng = Number(lng.toFixed(6));

  const point: LocationPoint = {
    lat: roundedLat,
    lng: roundedLng,
    accuracy: normalizedAccuracy,
    heading: normalizedHeading,
    speed: normalizedSpeed,
    source,
    capturedAt: normalizedCapturedAt,
    serverReceivedAt,
    distanceToDaanKm: computeDistanceToDaanKm(roundedLat, roundedLng),
    isWithinTaiwan: isCoordinateWithinTaiwan(roundedLat, roundedLng),
    ...(normalizedLabel ? { label: normalizedLabel } : {}),
  };

  const saveResult = await store.saveLocation(session.sessionId, point, nowMs);

  if (!saveResult.ok) {
    if (saveResult.reason === 'RATE_LIMITED') {
      const retrySec = Math.max(1, Math.ceil((saveResult.retryAfterMs || 1500) / 1000));
      return buildError(
        429,
        'LOCATION_RATE_LIMITED',
        '定位更新頻率過高，請稍候再試。',
        { 'Retry-After': String(retrySec) },
        saveResult.retryAfterMs
      );
    }
    if (saveResult.reason === 'EXPIRED') {
      return buildError(
        403,
        'LOCATION_CONSENT_EXPIRED',
        '定位存取授權已過期，請重新確認分享定位。'
      );
    }
    return buildError(
      403,
      'LOCATION_CONSENT_REQUIRED',
      '尚未取得使用者定位存取授權，後端拒絕接收即時座標。'
    );
  }

  return NextResponse.json<LocationUpdateResponse>(
    {
      ok: true,
      synced: true,
      location: point,
      expiresAt: saveResult.record.consent.expiresAt,
    },
    { status: 200, headers: NO_STORE_HEADERS }
  );
}
