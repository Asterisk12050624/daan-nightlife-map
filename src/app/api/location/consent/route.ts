/**
 * 台北大安・深夜享樂地圖 — 使用者定位存取權管理端點
 *
 * 路徑：/api/location/consent
 * - GET    ：查詢目前使用者之授權狀態（unset / granted / revoked）、時間與最新後端定位
 * - POST   ：記錄使用者明確同意，簽發／續簽 HttpOnly HMAC-SHA256 存取 Cookie
 * - DELETE ：撤回定位同意，立即標記 revoked、清空後端保存之定位座標並清除 Cookie
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  attachSessionCookie,
  clearSessionCookie,
  createSessionToken,
  generateSessionId,
  getLocationTtlMinutes,
  readSessionFromRequest,
} from '../../../../lib/location/session';
import { getLocationStore } from '../../../../lib/location/store';
import {
  ALLOWED_LOCATION_SCOPES,
  CURRENT_CONSENT_VERSION,
  type LocationAccessStatusResponse,
  type LocationErrorResponse,
  type LocationScope,
} from '../../../../lib/location/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, private',
};

function isValidScope(value: unknown): value is LocationScope {
  return typeof value === 'string' && (ALLOWED_LOCATION_SCOPES as readonly string[]).includes(value);
}

/**
 * GET /api/location/consent
 * 查詢目前瀏覽器 Session 的定位存取權狀態與最新一筆後端定位（若有）。
 */
export async function GET(request: NextRequest): Promise<NextResponse<LocationAccessStatusResponse>> {
  const session = readSessionFromRequest(request);
  if (!session) {
    return NextResponse.json<LocationAccessStatusResponse>(
      {
        ok: true,
        status: 'unset',
        hasSession: false,
        consentVersion: null,
        scope: null,
        grantedAt: null,
        expiresAt: null,
        revokedAt: null,
        currentLocation: null,
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  }

  const store = getLocationStore();
  const record = await store.getRecord(session.sessionId);

  if (!record) {
    return NextResponse.json<LocationAccessStatusResponse>(
      {
        ok: true,
        status: 'unset',
        hasSession: false,
        consentVersion: null,
        scope: null,
        grantedAt: null,
        expiresAt: null,
        revokedAt: null,
        currentLocation: null,
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  }

  return NextResponse.json<LocationAccessStatusResponse>(
    {
      ok: true,
      status: record.consent.status,
      hasSession: record.consent.status === 'granted',
      consentVersion: record.consent.consentVersion,
      scope: record.consent.scope,
      grantedAt: record.consent.grantedAt,
      expiresAt: record.consent.expiresAt,
      revokedAt: record.consent.revokedAt,
      currentLocation: record.consent.status === 'granted' ? record.currentLocation : null,
    },
    { status: 200, headers: NO_STORE_HEADERS }
  );
}

/**
 * POST /api/location/consent
 * 使用者於前端明確確認同意分享定位後呼叫。
 * 必須明確傳入 `{ consent: true }`，才簽發 HttpOnly 存取 Cookie 並寫入後端授權紀錄。
 */
export async function POST(
  request: NextRequest
): Promise<NextResponse<LocationAccessStatusResponse | LocationErrorResponse>> {
  let body: Record<string, unknown>;
  try {
    const parsed = (await request.json()) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('Body must be a JSON object');
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json<LocationErrorResponse>(
      {
        ok: false,
        error: {
          code: 'LOCATION_INVALID_PAYLOAD',
          message: '請求內容必須為有效的 JSON 物件。',
        },
      },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  if (body.consent !== true) {
    return NextResponse.json<LocationErrorResponse>(
      {
        ok: false,
        error: {
          code: 'LOCATION_CONSENT_REQUIRED',
          message: '必須明確傳入 consent: true 才能啟用後端定位存取權。',
        },
      },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const consentVersion =
    typeof body.consentVersion === 'string' && body.consentVersion.trim().length > 0
      ? body.consentVersion.trim().slice(0, 32)
      : CURRENT_CONSENT_VERSION;

  let scope: LocationScope = 'realtime_map';
  if (body.scope !== undefined) {
    if (!isValidScope(body.scope)) {
      return NextResponse.json<LocationErrorResponse>(
        {
          ok: false,
          error: {
            code: 'LOCATION_INVALID_PAYLOAD',
            message: `不支援的授權範圍 scope，僅允許：${ALLOWED_LOCATION_SCOPES.join(', ')}。`,
          },
        },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    scope = body.scope;
  }

  const existingSession = readSessionFromRequest(request);
  const sessionId = existingSession ? existingSession.sessionId : generateSessionId();
  const ttlMinutes = getLocationTtlMinutes();
  const userAgent = request.headers.get('user-agent')?.slice(0, 200) || undefined;

  const store = getLocationStore();
  const consentRecord = await store.grantConsent({
    sessionId,
    consentVersion,
    scope,
    ttlMinutes,
    userAgent,
  });

  const existingRecord = await store.getRecord(sessionId);
  const { token } = createSessionToken(sessionId, ttlMinutes);

  const response = NextResponse.json<LocationAccessStatusResponse>(
    {
      ok: true,
      status: consentRecord.status,
      hasSession: true,
      consentVersion: consentRecord.consentVersion,
      scope: consentRecord.scope,
      grantedAt: consentRecord.grantedAt,
      expiresAt: consentRecord.expiresAt,
      revokedAt: consentRecord.revokedAt,
      currentLocation: existingRecord ? existingRecord.currentLocation : null,
    },
    { status: 200, headers: NO_STORE_HEADERS }
  );

  attachSessionCookie(response, token, ttlMinutes);
  return response;
}

/**
 * DELETE /api/location/consent
 * 使用者撤回定位同意：立即標記 revoked、清空後端定位座標，並清除 HttpOnly Cookie。
 */
export async function DELETE(
  request: NextRequest
): Promise<NextResponse<LocationAccessStatusResponse>> {
  const session = readSessionFromRequest(request);
  const nowIso = new Date().toISOString();

  let consentVersion: string | null = null;
  let scope: LocationScope | null = null;
  let grantedAt: string | null = null;
  let revokedAt: string | null = nowIso;

  if (session) {
    const store = getLocationStore();
    const revoked = await store.revokeConsent(session.sessionId);
    if (revoked) {
      consentVersion = revoked.consentVersion;
      scope = revoked.scope;
      grantedAt = revoked.grantedAt;
      revokedAt = revoked.revokedAt;
    }
  }

  const response = NextResponse.json<LocationAccessStatusResponse>(
    {
      ok: true,
      status: 'revoked',
      hasSession: false,
      consentVersion,
      scope,
      grantedAt,
      expiresAt: null,
      revokedAt,
      currentLocation: null,
    },
    { status: 200, headers: NO_STORE_HEADERS }
  );

  clearSessionCookie(response);
  return response;
}
