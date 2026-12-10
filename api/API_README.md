# 台北大安・深夜享樂地圖 — Google Maps Platform API 服務說明

本目錄提供純前端可用的 **Google Maps Platform 真實交通時間與路線幾何服務層**（`window.DaanRouting`）。
當使用者設定有效 API Key 時，網站將取得 Google 真實步行、單車、汽車（含深夜路況）與大眾運輸（含台北捷運／公車時刻與 00:00 收班判斷）時間；若未設定 Key、離線、逾時或驗證失敗，系統會**自動靜默降級**回本地估算引擎與 OSRM，不影響基本功能。

---

## 1. 技術選型與官方依據（2025–2026）

### 為什麼不能在純前端直接呼叫 Routes REST API？
- 直接從瀏覽器以 `fetch()` 呼叫 `https://routes.googleapis.com/...` 或舊版 `https://maps.googleapis.com/maps/api/distancematrix/json` 會觸發 **CORS 跨來源阻擋**（Google 未對 Web Service REST 端點開放瀏覽器跨域標頭）。
- 因此在**無後端代理伺服器**的純前端架構下，官方唯一支援的瀏覽器端做法是動態載入 **Google Maps JavaScript API SDK**。

### 為什麼優先採用 Maps JS API `routes` 函式庫，並保留 Legacy 自動相容？
依據 Google Maps Platform 2025–2026 最新生命週期公告：
1. **舊版 API 退場時程**：傳統 `Directions API` / `Distance Matrix API` 與 JS 端的 `DirectionsService` / `DistanceMatrixService` 已於 2025 年 3 月列為 Legacy、2026 年 2 月標記 Deprecated，並於 2026 年 10 月停止對**新 Google Cloud 專案**開放啟用（End of Sale for new projects）。
2. **主引擎（Modern Routes Library）**：本模組透過 `google.maps.importLibrary('routes')` 載入新一代 **`Route.computeRoutes()`** 與 **`RouteMatrix.computeRouteMatrix()`**，新專案只需啟用 **Maps JavaScript API** 與 **Routes API** 即可使用，且強制使用 `fields` 欄位遮罩來降低延遲與費用。
3. **次引擎（Legacy 自動退回）**：若使用者持有的是早期既有 GCP 專案、僅啟用舊版 Directions / Distance Matrix 服務，本模組會自動偵測並無縫退回至 `DirectionsService` / `DistanceMatrixService`。
4. **純本地降級**：若完全未設定 Key、於 `file://` 遭 Referrer 限制、離線或單次請求超過 4 秒，所有方法一律優雅 resolve（`source: 'fallback'` / `null` / 空 `Map`），絕不拋出未捕捉例外。

---

## 2. 快速啟用步驟

1. 複製設定範本並建立本地私密設定檔（**`api/config.js` 已加入 `.gitignore`，切勿提交至 Git**）：
   ```bash
   cp api/config.example.js api/config.js
   ```
2. 編輯 `api/config.js`，填入你的 Google Maps API Key：
   ```javascript
   window.DAAN_API_CONFIG = {
     googleMapsApiKey: 'AIzaSy...你的真實金鑰...',
     language: 'zh-TW',
     region: 'TW',
   };
   ```
3. **建議透過本機 HTTP 伺服器開啟網站**（避免 `file://` 與 HTTP Referrer 限制衝突）：
   ```bash
   python3 -m http.server 8000
   ```
   接著以瀏覽器開啟 `http://localhost:8000/`。

> **關於 `file://` 開啟的限制**：Google Cloud Console 的 **HTTP Referrer 白名單無法匹配 `file://` 協定**。若你的 API Key 有設定網域限制（強烈建議），直接雙擊開啟 `index.html` 會觸發 `RefererNotAllowedMapError`，此時本模組會於 Console 輸出 `[DaanRouting]` 警告並自動降級為本地估算模式。

---

## 3. Google Cloud Console 申請與安全設定

### 步驟 A：建立專案與啟用 API
1. 前往 [Google Cloud Console](https://console.cloud.google.com/) 建立或選擇專案，並連結結帳帳戶（Google Maps Platform 需綁定帳單才能使用每月免費額度）。
2. 前往 **APIs & Services → Library**，搜尋並啟用以下 **2 個 API**：
   - **Maps JavaScript API**（載入瀏覽器端 SDK）
   - **Routes API**（提供 `Route.computeRoutes` 與 `RouteMatrix.computeRouteMatrix`）

### 步驟 B：建立並鎖定 API Key（極重要！）
前往 **APIs & Services → Credentials → Create Credentials → API key**，建立後立刻點進該 Key 設定以下兩項限制：

1. **Application restrictions（應用程式限制）→ 選擇「Websites (HTTP referrers)」**：
   - 本機開發加入：
     - `http://localhost:*/*`
     - `http://127.0.0.1:*/*`
   - 正式部署加入你的網域（例如 `https://yourdomain.com/*`）。
2. **API restrictions（API 限制）→ 選擇「Restrict key」**：
   - 僅勾選 **Maps JavaScript API** 與 **Routes API**，避免金鑰外洩時被拿去呼叫昂貴的其他 GCP 服務。

### 步驟 C：設定預算與配額保護
- 前往 **Billing → Budgets & alerts** 設定每月預算警示（例如 USD $1 或 $5）。
- 前往 **APIs & Services → Routes API → Quotas & System Limits** 設定每日請求上限，避免惡意刷流量。

---

## 4. 免費額度與計費注意事項

Google Maps Platform 已於 2025 年將舊制「每月 $200 通用抵免額」改為**依個別 SKU 計算每月免費額度**：

| 服務 / 功能 | SKU 等級 | 每月免費額度（約） | 超額參考定價（每 1,000 次 / 元素） |
| --- | --- | --- | --- |
| Routes API 基本路線 / 矩陣（步行、單車、大眾運輸、無即時路況駕車） | Essentials | 10,000 次 / 元素 | 約 USD $5.00 |
| Routes API 含即時／預測路況（`TRAFFIC_AWARE` 深夜路況駕車） | Pro | 5,000 次 / 元素 | 約 USD $10.00 |

> 實際免費額度與價格請以 [Google Maps Platform Pricing 官方頁面](https://mapsplatform.google.com/pricing/) 最新公告為準。

### 本模組內建的省費與限流機制
1. **欄位遮罩（Field Mask）**：僅要求 `durationMillis`、`distanceMeters`（以及必要時的 `legs` / `path`），避免觸發更高階的 Enterprise SKU。
2. **記憶體快取**：以「起終點四捨五入至小數第 4 位（約 11 公尺精度）+ 交通模式 + 出發小時」作為快取鍵（上限 500 筆），同一場次重複切換卡片或排序不重複計費。
3. **批次節流**：`getBatchTravelTimes()` 每批最多查詢 25 個目的地（符合 Google 上限），批次間間隔 `150ms`，且結果會自動寫入單筆快取供詳情卡複用。
4. **注意元素數計費**：`RouteMatrix` 以 `起點數 × 目的地數` 計費（例如 1 起點 × 25 場所 = 25 elements），建議僅在「使用者切換起點或主動選擇依真實交通時間排序」時呼叫批次 API。

---

## 5. 全域介面規格（`window.DaanRouting`）

本模組採傳統 IIFE 掛載全域物件（非 ES Module），與現有純靜態 HTML 架構一致：

```javascript
window.DaanRouting = {
  // 1. 是否已有可用 API Key 並完成 SDK 載入
  isEnabled(): boolean,

  // 2. 讀取 window.DAAN_API_CONFIG 並動態載入 Google SDK（可重複呼叫，具冪等性）
  //    成功回傳 true；無 Key / 失敗 / 逾時回傳 false（絕不 throw）
  init(): Promise<boolean>,

  // 3. 取得單一場所 4 種交通方式真實時間
  //    options: { departureHour?: number (21–28), modes?: string[] }
  getTravelTimes(origin, venue, options): Promise<{
    source: 'google' | 'fallback',
    modes: {
      walking:   { minutes: number, distanceKm: number | null, text: string } | null,
      bicycling: { minutes: number, distanceKm: number | null, text: string } | null,
      driving:   { minutes: number, distanceKm: number | null, text: string, inTraffic?: boolean } | null,
      transit:   {
        minutes: number | null,
        distanceKm: number | null,
        text: string,
        lines?: string[],
        unavailable?: boolean,
        reason?: string
      } | null
    }
  }>,

  // 4. 取得起終點真實道路折線（Leaflet 格式 Array<[lat, lng]>），失敗回傳 null
  getRouteGeometry(origin, venue, mode, options?): Promise<Array<[number, number]> | null>,

  // 5. 批次查詢多場所單一模式交通時間（自動分批 <= 25、節流、共用快取）
  getBatchTravelTimes(origin, venues, mode, options?): Promise<Map<string, { minutes: number, distanceKm: number | null }>>,

  // 6. 清除記憶體快取（選用）
  clearCache(): void
};
```

### 跨夜時間（`departureHour`: 21–28）換算規則
- `21`–`23` → 換算為台北時間今晚 `21:00`–`23:00`（若今日該時段已過，自動順延至下一個夜晚，確保 Google API 不會因過去時間報錯）。
- `24`–`28` → 換算為台北時間凌晨 `00:00`–`04:00`。
- 若目標時刻正好落在當下所處小時，自動微調為「現在 + 2 分鐘」以套用即時路況與班次。
- **00:00 後捷運收班判斷**：當 `departureHour >= 24` 且 Google 回傳無班次（或全程僅剩純步行無搭乘路線）時，`modes.transit` 會回傳 `unavailable: true` 與中文提示 `reason`。

---

## 6. 前端接線指南（給執行者 B）

### 1. `index.html` `<script>` 載入順序
請將 `config.js` 與 `routing-service.js` 放在 `data/venues.js` 之後、`app.js` 之前。
由於未設定 Key 的開發者可能沒有建立 `api/config.js`，建議對 `config.js` 加上 `onerror` 靜默忽略（或先載入 `config.example.js` 再由 `config.js` 覆蓋）：

```html
  <!-- 資料層 -->
  <script src="./data/venues.js"></script>

  <!-- Google Maps Platform API 設定（若未建立 config.js 則靜默降級） -->
  <script src="./api/config.example.js"></script>
  <script src="./api/config.js" onerror="void 0"></script>

  <!-- Google Maps 真實交通時間服務層（掛載 window.DaanRouting） -->
  <script src="./api/routing-service.js"></script>

  <!-- 應用邏輯 -->
  <script src="./app.js"></script>
```

### 2. `app.js` 呼叫範例

```javascript
// (A) 應用啟動時初始化（不阻塞首次畫面渲染）
async function bootRoutingService() {
  if (window.DaanRouting) {
    const ok = await window.DaanRouting.init();
    if (ok) {
      // 可選擇性地觸發一次目前選中場所更新或清單批次排序
    }
  }
}

// (B) 選中場所時：先繪製本地估算（零延遲），再非同步升級為 Google 真實時間與路線
async function upgradeSelectedVenueWithGoogle(origin, venue, selectedHour, activeMode) {
  if (!window.DaanRouting || !window.DaanRouting.isEnabled()) return null;

  const [travelRes, geom] = await Promise.all([
    window.DaanRouting.getTravelTimes(origin, venue, { departureHour: selectedHour }),
    window.DaanRouting.getRouteGeometry(origin, venue, activeMode, { departureHour: selectedHour }),
  ]);

  if (travelRes.source === 'google') {
    // 依 travelRes.modes.walking / bicycling / driving / transit 更新詳情卡
    // 若 travelRes.modes.transit?.unavailable === true，顯示 travelRes.modes.transit.reason
  }
  if (geom) {
    // 直接交給 Leaflet drawRouteOnMap(geom, venue, ...) 繪製真實路徑
  }
}

// (C) 清單依交通時間排序時批次查詢
async function fetchBatchTimesForList(origin, venues, activeMode, selectedHour) {
  if (!window.DaanRouting || !window.DaanRouting.isEnabled()) return new Map();
  return await window.DaanRouting.getBatchTravelTimes(origin, venues, activeMode, {
    departureHour: selectedHour,
  });
}
```
