/**
 * 台北大安・深夜享樂地圖 — 讀取後端即時定位端點
 *
 * 路徑：GET /api/location/current
 * 權限原則（Self-Only Default）：
 * 1. 僅允許已授權之「本人 Session」讀取自己的最新即時定位，供頁面重整或跨頁切換時自動還原於地圖上。
 * 2. 未帶有效簽章 Cookie 回傳 401 Unauthorized；未授權或已撤回回傳 403 Forbidden。
 * 3. 若有人試圖透過 query string 指定他人 `sessionId`，一律回傳 403 Forbidden（絕不外洩他人座標）。
 *    （註：下方已預留未來多人共享／管理者檢視之 RBAC 權限擴充點。）
 */

import { NextRequest, NextResponse } from 'next/server';
import { readSessionFromRequest } from '../../../../lib/location/session';
import { getLocationStore } from '../../../../lib/location/store';
import type {
  LocationCurrentResponse,
  LocationErrorResponse,
} from '../../../../lib/location/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, private',
};

export async function GET(
  request: NextRequest
): Promise<NextResponse<LocationCurrentResponse | LocationErrorResponse>> {
  const session = readSessionFromRequest(request);
  if (!session) {
    return NextResponse.json<LocationErrorResponse>(
      {
        ok: false,
        error: {
          code: 'LOCATION_SESSION_INVALID',
          message: '找不到有效的定位授權憑證，請先於前端同意分享定位。',
        },
      },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  // [RBAC 擴充點] 預設嚴格鎖定「本人僅能讀取本人座標」。
  // 未來若需支援朋友同行共享或管理者檢視，可於此驗證獨立的 RBAC / ACL 授權憑證，
  // 確認呼叫者對 targetSessionId 具有明確讀取權限後才放行。
  const requestedSessionId = request.nextUrl.searchParams.get('sessionId');
  if (requestedSessionId && requestedSessionId !== session.sessionId) {
    return NextResponse.json<LocationErrorResponse>(
      {
        ok: false,
        error: {
          code: 'LOCATION_ACCESS_FORBIDDEN',
          message: '權限不足：僅允許存取本人之即時定位資料。',
        },
      },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  const store = getLocationStore();
  const snapshot = await store.getCurrentLocation(session.sessionId);

  if (snapshot.status !== 'granted') {
    return NextResponse.json<LocationErrorResponse>(
      {
        ok: false,
        error: {
          code: 'LOCATION_CONSENT_REQUIRED',
          message: '定位授權尚未啟用或已撤回，無法讀取後端定位。',
        },
      },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  return NextResponse.json<LocationCurrentResponse>(
    {
      ok: true,
      status: 'granted',
      location: snapshot.location,
      expiresAt: snapshot.expiresAt,
    },
    { status: 200, headers: NO_STORE_HEADERS }
  );
}
