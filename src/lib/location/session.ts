/**
 * 台北大安・深夜享樂地圖 — 使用者定位存取權 Session 憑證模組
 *
 * 設計重點：
 * 1. 零外部套件依賴，直接使用 Node.js 內建 `node:crypto`（HMAC-SHA256 + timingSafeEqual）。
 * 2. 透過 HttpOnly + SameSite=Lax Cookie（正式環境自動啟用 Secure）保存已簽章 Session Token，
 *    前端 JS 無法讀取密鑰或偽造 Session ID。
 * 3. 若未設定 `process.env.LOCATION_SESSION_SECRET`，使用程序內動態隨機密鑰作為安全降級
 *    （絕不使用可猜測的硬編碼字串），並輸出明確警告。
 */

import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import type { NextRequest, NextResponse } from 'next/server';

export const LOCATION_SESSION_COOKIE_NAME = 'daan_loc_session';

const DEFAULT_TTL_MINUTES = 30;
const MIN_TTL_MINUTES = 5;
const MAX_TTL_MINUTES = 1440;
const MIN_SECRET_LENGTH = 32;

export interface VerifiedSessionPayload {
  sessionId: string;
  iat: number;
  exp: number;
  ver: 1;
}

interface RawTokenPayload {
  sid: string;
  iat: number;
  exp: number;
  ver: 1;
}

const globalForSession = globalThis as typeof globalThis & {
  __daanLocationEphemeralSecret?: string;
  __daanLocationSecretWarned?: boolean;
};

/**
 * 讀取簽章密鑰。
 * 正式環境請務必設定 32 字元以上的隨機環境變數 `LOCATION_SESSION_SECRET`。
 */
function getSigningSecret(): string {
  const envSecret = process.env.LOCATION_SESSION_SECRET?.trim();
  if (envSecret && envSecret.length >= MIN_SECRET_LENGTH) {
    return envSecret;
  }

  if (!globalForSession.__daanLocationEphemeralSecret) {
    globalForSession.__daanLocationEphemeralSecret = randomBytes(32).toString('hex');
  }

  if (!globalForSession.__daanLocationSecretWarned) {
    globalForSession.__daanLocationSecretWarned = true;
    const isProd = process.env.NODE_ENV === 'production';
    const level = isProd ? console.error : console.warn;
    level(
      `[DaanLocationSession] ${
        isProd ? '嚴重警告' : '開發環境提示'
      }：未設定有效長度（>= ${MIN_SECRET_LENGTH} 字元）的環境變數 LOCATION_SESSION_SECRET，已暫時使用本程序隨機密鑰（伺服器重啟後既有定位授權 Cookie 將自動失效）。請於 .env.local 設定 LOCATION_SESSION_SECRET。`
    );
  }

  return globalForSession.__daanLocationEphemeralSecret;
}

/** 取得定位授權與座標 TTL（分鐘，預設 30 分鐘） */
export function getLocationTtlMinutes(): number {
  const raw = process.env.LOCATION_TTL_MINUTES;
  if (!raw) return DEFAULT_TTL_MINUTES;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return DEFAULT_TTL_MINUTES;
  return Math.max(MIN_TTL_MINUTES, Math.min(MAX_TTL_MINUTES, Math.floor(parsed)));
}

/** 產生高熵值不可預測之 Session ID（144 bits） */
export function generateSessionId(): string {
  return randomBytes(18).toString('base64url');
}

function signBase64Url(payloadB64: string, secret: string): string {
  return createHmac('sha256', secret).update(payloadB64).digest('base64url');
}

/** 簽發 HMAC-SHA256 Session Token */
export function createSessionToken(
  sessionId: string,
  ttlMinutes: number = getLocationTtlMinutes()
): { token: string; expiresAt: string } {
  const nowSec = Math.floor(Date.now() / 1000);
  const expSec = nowSec + ttlMinutes * 60;

  const payload: RawTokenPayload = {
    sid: sessionId,
    iat: nowSec,
    exp: expSec,
    ver: 1,
  };

  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sigB64 = signBase64Url(payloadB64, getSigningSecret());

  return {
    token: `${payloadB64}.${sigB64}`,
    expiresAt: new Date(expSec * 1000).toISOString(),
  };
}

/** 驗證 HMAC-SHA256 Session Token（防偽造、防時序攻擊、檢查過期） */
export function verifySessionToken(token: string | undefined | null): VerifiedSessionPayload | null {
  if (!token || typeof token !== 'string') return null;

  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [payloadB64, receivedSig] = parts;
  if (!payloadB64 || !receivedSig) return null;

  const expectedSig = signBase64Url(payloadB64, getSigningSecret());
  const receivedBuf = Buffer.from(receivedSig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');

  if (receivedBuf.length !== expectedBuf.length) {
    return null;
  }

  if (!timingSafeEqual(receivedBuf, expectedBuf)) {
    return null;
  }

  try {
    const decoded = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as Partial<RawTokenPayload>;
    if (
      decoded.ver !== 1 ||
      typeof decoded.sid !== 'string' ||
      decoded.sid.length < 16 ||
      typeof decoded.iat !== 'number' ||
      typeof decoded.exp !== 'number'
    ) {
      return null;
    }

    const nowSec = Math.floor(Date.now() / 1000);
    if (decoded.exp <= nowSec) {
      return null;
    }

    return {
      sessionId: decoded.sid,
      iat: decoded.iat,
      exp: decoded.exp,
      ver: 1,
    };
  } catch {
    return null;
  }
}

/** 從 NextRequest Cookie 讀取並驗證使用者定位 Session */
export function readSessionFromRequest(request: NextRequest): VerifiedSessionPayload | null {
  const rawCookie = request.cookies.get(LOCATION_SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(rawCookie);
}

/** 將已簽章 HttpOnly Session Cookie 寫入 NextResponse */
export function attachSessionCookie(
  response: NextResponse,
  token: string,
  ttlMinutes: number = getLocationTtlMinutes()
): void {
  response.cookies.set({
    name: LOCATION_SESSION_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: ttlMinutes * 60,
  });
}

/** 立即清除／失效定位存取權 Cookie */
export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set({
    name: LOCATION_SESSION_COOKIE_NAME,
    value: '',
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
}
