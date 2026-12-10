# 台北大安・深夜享樂地圖 — Next.js 使用者定位存取權與即時定位後端規格

本文件定義 Next.js App Router 階段的 **使用者定位存取權控管（Consent-First Access Control）** 與 **即時定位後端 API**，確保：
- 唯有使用者於前端**明確同意分享定位**後，後端才簽發授權憑證並接收其即時定位；
- 未授權、憑證過期或已撤回同意時，後端**嚴格拒絕**接收與讀取座標；
- 撤回同意時**立即刪除**後端保存之定位座標，落實隱私最小留存原則。

---

## 1. 檔案架構總覽

所有檔案採純相對路徑 import，零外部套件依賴（僅使用 `next/server` 與 Node 內建 `node:crypto`），可直接於 Next.js 15/16 App Router（Node.js Runtime）編譯執行：

| 檔案路徑 | 職責說明 |
| --- | --- |
| `src/lib/location/types.ts` | 授權紀錄、即時定位點、API 回應與錯誤碼型別定義 |
| `src/lib/location/session.ts` | HMAC-SHA256 + `timingSafeEqual` `HttpOnly` Cookie 簽發與驗證 |
| `src/lib/location/store.ts` | 可抽換式 `LocationStore` 介面與記憶體 TTL 實作（預設 30 分鐘過期、1.5 秒節流） |
| `src/lib/location/client.ts` | 給 Next.js Client Component 呼叫的強型別前端封裝（含 `credentials: 'include'`） |
| `src/app/api/location/consent/route.ts` | `GET` / `POST` / `DELETE` 使用者定位授權狀態管理 |
| `src/app/api/location/update/route.ts` | `POST` 即時定位寫入端點（Consent-First 雙重閘門 + 嚴格座標驗證 + 限流） |
| `src/app/api/location/current/route.ts` | `GET` 本人最新即時定位讀取端點（預設嚴格 Self-Only，預留 RBAC 擴充點） |
| `.env.example` | `LOCATION_SESSION_SECRET`、`LOCATION_TTL_MINUTES` 等環境變數範本 |

---

## 2. 使用者存取權狀態機

```mermaid
stateDiagram-v2
    [*] --> unset: 首次造訪（無有效 Cookie）
    unset --> granted: POST /api/location/consent (consent: true)\n簽發 HttpOnly HMAC Cookie
    granted --> granted: POST /api/location/update\n驗證 Cookie + granted → 寫入並同步座標
    granted --> granted: GET /api/location/current\n頁面重整還原本人最新座標
    granted --> revoked: DELETE /api/location/consent\n立即清空後端座標 + 清除 Cookie
    granted --> unset: 超過 TTL（預設 30 分鐘）\n自動過期清除座標
    revoked --> granted: 使用者重新同意\nPOST /api/location/consent (consent: true)
    unset --> unset: POST /api/location/update → 403 LOCATION_CONSENT_REQUIRED
    revoked --> revoked: POST /api/location/update → 403 LOCATION_CONSENT_REQUIRED
```

---

## 3. 安全與隱私保護設計

1. **Consent-First 雙重存取閘門**：
   - `POST /api/location/update` 必須同時通過：(1) 有效的 HMAC-SHA256 簽章 `HttpOnly` Cookie (`daan_loc_session`)；(2) 後端儲存層該 Session 狀態為 `granted` 且未過期。任一不符一律回傳 `403 Forbidden`（`LOCATION_CONSENT_REQUIRED`）。
2. **防偽造與防時序攻擊 Cookie**：
   - Token 格式為 `<base64url(payload)>.<base64url(HMAC-SHA256)>`，使用 `crypto.timingSafeEqual` 比對簽章。
   - Cookie 強制設定 `HttpOnly: true`、`SameSite: 'lax'`、`Path: '/'`，正式環境（`NODE_ENV=production`）自動啟用 `Secure: true`。
   - 密鑰透過環境變數 `LOCATION_SESSION_SECRET`（建議 >= 32 字元隨機字串）注入；若未設定，於程序內動態產生高熵隨機密鑰並於 console 輸出警告（絕不硬編碼可猜測字串）。
3. **撤回即清空與 TTL 自動過期**：
   - 呼叫 `DELETE /api/location/consent` 時，立即將 `currentLocation` 設為 `null` 並失效 Cookie。
   - 未主動撤回時，授權與座標亦於 `LOCATION_TTL_MINUTES`（預設 30 分鐘）後自動過期並由背景惰性清理移除。
4. **防快取與防越權存取**：
   - 所有 API 回應皆附帶 `Cache-Control: no-store, private`，避免 CDN 或瀏覽器快取敏感定位。
   - `GET /api/location/current` 預設嚴格鎖定「本人僅能存取本人座標」；若 query string 夾帶他人 `sessionId`，立即回傳 `403 LOCATION_ACCESS_FORBIDDEN`。
5. **單一 Session 寫入節流**：
   - `POST /api/location/update` 限制同一 Session 最小寫入間隔為 `1.5 秒`，超頻回傳 `429 Too Many Requests`（附 `Retry-After` 與 `retryAfterMs`）。

---

## 4. API 端點詳細規格

### 4.1 `GET /api/location/consent` — 查詢授權狀態與最新定位
- **回應 `200 OK`（未授權）**：
```json
{
  "ok": true,
  "status": "unset",
  "hasSession": false,
  "consentVersion": null,
  "scope": null,
  "grantedAt": null,
  "expiresAt": null,
  "revokedAt": null,
  "currentLocation": null
}
```
- **回應 `200 OK`（已授權且已有座標）**：
```json
{
  "ok": true,
  "status": "granted",
  "hasSession": true,
  "consentVersion": "2026-01",
  "scope": "realtime_map",
  "grantedAt": "2026-12-10T15:30:00.000Z",
  "expiresAt": "2026-12-10T16:00:00.000Z",
  "revokedAt": null,
  "currentLocation": {
    "lat": 25.033964,
    "lng": 121.543412,
    "accuracy": 18.5,
    "heading": null,
    "speed": null,
    "source": "gps",
    "capturedAt": "2026-12-10T15:31:02.000Z",
    "serverReceivedAt": "2026-12-10T15:31:02.418Z",
    "distanceToDaanKm": 0.81,
    "isWithinTaiwan": true
  }
}
```

### 4.2 `POST /api/location/consent` — 同意分享定位並簽發存取 Cookie
- **請求 Body**：
```json
{
  "consent": true,
  "consentVersion": "2026-01",
  "scope": "realtime_map"
}
```
  - `consent`：必須嚴格為布林值 `true`，否則回 `400 LOCATION_CONSENT_REQUIRED`。
  - `scope`：選填，僅允許 `'realtime_map'`（預設）｜`'session_only'`｜`'precise_routing'`。
- **回應 `200 OK`**：回傳 `LocationAccessStatusResponse` 並於 Response Header 寫入 `Set-Cookie: daan_loc_session=...; HttpOnly; SameSite=Lax; Path=/; Max-Age=1800`。

### 4.3 `DELETE /api/location/consent` — 撤回定位同意並清空座標
- **回應 `200 OK`**：立即刪除後端保存之定位座標、標記 `status: "revoked"`，並回傳 `Set-Cookie: daan_loc_session=; Max-Age=0`。

### 4.4 `POST /api/location/update` — 寫入即時定位
- **前置條件**：必須附帶有效 `daan_loc_session` Cookie 且授權狀態為 `granted`。
- **請求 Body**：
```json
{
  "lat": 25.033964,
  "lng": 121.543412,
  "accuracy": 18.5,
  "heading": null,
  "speed": null,
  "source": "gps",
  "capturedAt": "2026-12-10T15:31:02.000Z",
  "label": "我的目前位置"
}
```
  - 驗證規則：`lat ∈ [-90, 90]`、`lng ∈ [-180, 180]`、`accuracy ∈ [0, 100000]`、`source ∈ {'gps', 'ip', 'manual'}`。
- **回應 `200 OK`**：
```json
{
  "ok": true,
  "synced": true,
  "location": {
    "lat": 25.033964,
    "lng": 121.543412,
    "accuracy": 18.5,
    "heading": null,
    "speed": null,
    "source": "gps",
    "capturedAt": "2026-12-10T15:31:02.000Z",
    "serverReceivedAt": "2026-12-10T15:31:02.418Z",
    "distanceToDaanKm": 0.81,
    "isWithinTaiwan": true,
    "label": "我的目前位置"
  },
  "expiresAt": "2026-12-10T16:00:00.000Z"
}
```
- **錯誤回應**：
  - `403 LOCATION_CONSENT_REQUIRED` / `LOCATION_CONSENT_EXPIRED`：未授權或已過期
  - `400 LOCATION_INVALID_PAYLOAD`：座標或欄位不合法
  - `429 LOCATION_RATE_LIMITED`：1.5 秒內重複上報（附 `Retry-After` 與 `retryAfterMs`）

### 4.5 `GET /api/location/current` — 讀取本人最新即時定位
- **回應 `200 OK`**：
```json
{
  "ok": true,
  "status": "granted",
  "location": { "...LocationPoint 或 null..." },
  "expiresAt": "2026-12-10T16:00:00.000Z"
}
```
- **錯誤回應**：
  - `401 LOCATION_SESSION_INVALID`：未帶 Cookie 或憑證無效／過期
  - `403 LOCATION_CONSENT_REQUIRED`：授權已撤回或未生效
  - `403 LOCATION_ACCESS_FORBIDDEN`：嘗試讀取非本人 `sessionId`

---

## 5. 前端串接指南（給執行者 B）

請在 Next.js Client Component（`'use client'`）直接引用 `src/lib/location/client.ts`：

```typescript
'use client';

import {
  getLocationAccessStatus,
  grantLocationConsent,
  revokeLocationConsent,
  pushRealtimeLocation,
  fetchBackendCurrentLocation,
} from '../lib/location/client';

// 1. 頁面掛載時：檢查既有授權並還原後端座標到地圖
async function hydrateLocationOnMount() {
  const statusRes = await getLocationAccessStatus();
  if (statusRes.ok && statusRes.status === 'granted') {
    if (statusRes.currentLocation) {
      // 直接更新地圖起點標記，並顯示「已同步至後端」徽章
    } else {
      const currentRes = await fetchBackendCurrentLocation();
      if (currentRes.ok && currentRes.location) {
        // 還原座標
      }
    }
  }
}

// 2. 使用者點擊「同意分享即時定位」按鈕後：
async function handleUserAcceptLocation() {
  const consentRes = await grantLocationConsent({ scope: 'realtime_map' });
  if (!consentRes.ok) {
    // 顯示錯誤提示 consentRes.error.message
    return;
  }

  // 啟動瀏覽器 Geolocation 並將即時座標推送至後端（建議前端也搭配 >= 2 秒節流）
  const watchId = navigator.geolocation.watchPosition(
    async (pos) => {
      const syncRes = await pushRealtimeLocation({
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
        accuracy: pos.coords.accuracy,
        heading: pos.coords.heading,
        speed: pos.coords.speed,
        source: 'gps',
        capturedAt: new Date(pos.timestamp).toISOString(),
        label: '我的即時位置',
      });

      if (syncRes.ok) {
        // 使用 syncRes.location 更新 Leaflet 標記與「已同步至後端」狀態
        // 可顯示 syncRes.location.distanceToDaanKm（距大安區中心公里數）
      } else if (syncRes.error.code === 'LOCATION_CONSENT_REQUIRED') {
        // 授權已失效或過期，停止 watchPosition 並引導重新授權
        navigator.geolocation.clearWatch(watchId);
      }
    },
    (geoErr) => {
      // 使用者於瀏覽器系統彈窗拒絕定位，可自動切換預設捷運站起點
      console.warn('Geolocation error:', geoErr.message);
    },
    { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
  );
}

// 3. 使用者點擊「停止分享並清除後端定位」：
async function handleUserRevokeLocation(watchId: number | null) {
  if (watchId !== null) navigator.geolocation.clearWatch(watchId);
  await revokeLocationConsent();
  // UI 狀態切回「未分享定位」，地圖退回預設大安站起點
}
```

---

## 6. 未來擴充：切換外部儲存層（Redis / Firestore / PostgreSQL）

`src/lib/location/store.ts` 已將所有儲存行為抽象為非同步 `LocationStore` 介面。
多實例或 Serverless 部署（例如 Vercel / Cloud Run）時，僅需實作 `LocationStore` 並在 `getLocationStore()` 回傳對應實例，所有 API Route Handler 與前端完全不需修改：
- **Redis / Upstash**：以 `SETEX daan:loc:<sessionId> <ttlSec> <json>` 儲存，TTL 由 Redis 原生管理。
- **Cloud Firestore**：寫入 `location_sessions/<sessionId>` 並啟用 `expireAt` TTL Policy。
- **PostgreSQL**：建立 `location_sessions` 資料表，搭配定期排程清除過期列。
