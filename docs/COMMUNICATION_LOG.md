# 多代理協作與各階段溝通紀錄（Communication & Iteration Log）

本文件完整記錄「**台北大安・深夜享樂地圖（Daan After-Hours Map）**」自 2026-12-03 啟動至 2026-12-10 發布至 GitHub 期間，使用者、管理者與三位專責執行者之間的各階段分工、決策、審核、退回重做與線上修繕歷程。

---

## 團隊角色與零衝突檔案邊界

| 角色 | 職責定位 | 專屬檔案邊界 |
| :--- | :--- | :--- |
| **管理者（Manager）** | 統籌系統架構、制定資料與 API 契約、平行派工、品質審核、根因診斷、跨模組整合驗收與對使用者回報（不直接修改業務程式碼） | 專案協作紀錄與發行管理（`README.md`、`docs/COMMUNICATION_LOG.md`） |
| **執行者 A（資料與地理研究）** | 透過 Google Maps 與公開資料查證大安區 21:00–04:00 營業中場所、門牌座標、公休日與商圈聚落 | `data/venues.js`、`research_notes.md` |
| **執行者 B（互動地圖與前端工程）** | 負責深夜暗色地圖 UI、時間軸篩選、定位與即時追蹤、多交通工具引擎、API 接線與線上熱修復 | `index.html`、`styles.css`、`app.js`、`啟動大安深夜地圖.command` |
| **API 負責人（Google Maps Platform）** | 查證最新 Google Maps Platform 規範、設計純前端可用之交通時間服務層與金鑰安全指南 | `api/routing-service.js`、`api/config.example.js`、`api/API_README.md`、`.gitignore` |

---

## 階段 0：角色確立與雙向通訊綁定（2026-12-03 14:43–14:51）

- **使用者指示**：指定目前視窗擔任「管理者」，僅負責工作拆解、安排與收受回報；另行綁定「執行者 A」與「執行者 B」兩組獨立對話視窗負責實作。
- **管理者動作**：
  - 透過內部代理通訊通道（`send_message`）向執行者 A 與執行者 B 發布協作與完工回報規範。
  - 確認兩位執行者皆回覆「已連線待命」，完成多代理通訊鏈路驗證。

---

## 階段 1：需求拆解、Schema 契約制定與平行派工（2026-12-03 15:00–15:17）

- **使用者需求**：打造統整台北市大安區晚間 21:00 至凌晨 04:00 的宵夜、酒吧與歌唱 KTV 互動地圖網站，並依使用者目前位置判斷各種交通工具到達指定場所所需時間。
- **管理者架構決策**：
  - 採零後端純靜態網頁架構（支援直接開啟與本地伺服器），訂定全域變數契約 `window.DAAN_VENUES` 與 `window.DAAN_PRESET_ORIGINS`（跨夜時間採用 `closeHour = 24 + 凌晨小時`，如 `04:00 = 28`），讓執行者 A 與執行者 B 可完全平行作業且零檔案衝突。
  - **派工執行者 A**：查證 21–24 間大安區深夜名店（宵夜 8、酒吧 8、KTV 5–6）與六大商圈分布筆記。
  - **派工執行者 B**：以 Leaflet 打造深夜暗色地圖、21:00–04:00 時間軸、三種起點設定、四種交通工具耗時比較（含 00:00 台北捷運末班車提示）與 Google Maps 導航串接。
- **交付進度**：
  - **15:14** 執行者 B 率先完成初版 `index.html`、`styles.css`、`app.js`，通過管理者初步審查。
  - **15:17** 執行者 A 產出初版 `data/venues.js`（22 間）與 `research_notes.md`，但尚未正式發送回報訊息。

---

## 階段 2：擴編 API 負責人、資料初審退件與環境排錯（2026-12-03 15:18–15:36）

- **團隊擴編（15:18）**：使用者新增第三位成員「API 負責人」，專責 Google Maps Platform 真實交通時間整合。
- **管理者派工 API 負責人（15:19）**：
  - 制定 `window.DaanRouting` 介面契約（`isEnabled`、`init`、`getTravelTimes`、`getRouteGeometry`、`getBatchTravelTimes`），要求處理跨夜出發時間、記憶體快取、4 秒逾時、無 Key 自動降級，並將真實金鑰透過 `.gitignore` 徹底隔離。
- **管理者審查執行者 A 初版資料（15:27）**：
  - 發現初版 KTV 中有 3 間不在大安區（松山區好樂迪中興店、信義區好樂迪通化店、信義區 ONCOR 信義店），且 VIVA Party Room 屬於派對空間而非正規歌唱 KTV。
  - 同時發現執行者 A 卡在環境沙盒禁止執行 `node` 的權限檢查點。
- **使用者指示重新派工（15:29）**：要求執行者 A 整份重新查證並覆寫；執行者 A 於 15:36 回覆啟動重做。

---

## 階段 3：系統重啟喚醒、三方交付與完整整合驗收（2026-12-05 00:14–00:26）

- **背景**：伺服器重啟導致先前背景工作暫停，使用者指示管理者重新喚醒全員並接續推進。
- **管理者動作（00:14）**：
  - 盤點磁碟檔案狀態，同步喚醒執行者 A、執行者 B 與 API 負責人，並明確提醒全員勿執行受沙盒阻擋的 `node` 指令（改用 `python3` 或 macOS 內建 `osascript -l JavaScript` 驗證語法）。
- **API 負責人交付與驗收通過（00:19–00:20）**：
  - 查證 2025–2026 Google Maps Platform 官方文件：因瀏覽器直打 Routes REST API 會遭 CORS 阻擋，且舊版 Directions / Distance Matrix 逐步對新專案停用，拍板採用「**Maps JS API `routes` 函式庫（`Route.computeRoutes` / `RouteMatrix.computeRouteMatrix`）為主 ＋ 舊版服務自動相容退回 ＋ 無 Key 靜默降級**」三層設計。
  - 產出 `api/routing-service.js`、`api/config.example.js`、`api/API_README.md`、`.gitignore`，通過管理者審查。
  - 管理者立即將確切介面與載入順序派發給執行者 B 進行接線。
- **執行者 A v2 重做交付與驗收通過（00:23）**：
  - 整份重新查證並覆寫 `data/venues.js` 與 `research_notes.md`，收錄 **21 間**（宵夜 8、酒吧 8、KTV 5；20 間位於大安區境內，僅保留 1 間緊鄰通化夜市邊界的好樂迪台北通化店並標註「鄰近大安」）。
  - 除移除初版 3 間非大安據點與派對空間外，更主動查證出原收錄的「Bar After Nine 九後餐酒館」已歇業，替換為永康金華街「去斯萬家 Chez Swann」，並同步剔除星聚點復興館、AHA Saloon、Fourplay 創始店等近年歇業名單，補齊 21 筆查證來源表與公休日。
- **執行者 B API 接線交付與整合驗收（00:25）**：
  - 完成 `index.html` 載入順序（`Leaflet → venues.js → config.example.js → config.js (onerror 靜默容錯) → routing-service.js → app.js`）。
  - 實作「**Google 實時路況 → OSRM 實時路網 → 本地估算**」三層降級、非同步請求競態防護與配額友善之手動批次同步按鈕。
  - 管理者以 macOS JavaScriptCore 引擎驗證全部 4 支 JS 腳本零語法錯誤，全專案第一版正式結案。

---

## 階段 4：緊急修繕 #1 — 解決底圖「API KEY Required」浮水印（2026-12-06 17:00–17:04）

- **使用者回報**：實測網頁時，地圖底圖出現「API KEY Required」通知。
- **管理者診斷**：查證發現 CARTO（`basemaps.cartocdn.com`）已全面改為強制要求 API Key，無帶金鑰會回傳浮水印圖磚。
- **派工與修繕（執行者 B）**：
  - 徹底清除 `cartocdn`，改用 **100% 免金鑰三層圖磚備援**：內政部國土測繪中心 **NLSC 臺灣通用電子地圖（`EMAP`）** 為主、**Esri World Street Map** 為自動備援（連續 4 次 `tileerror` 自動切換）、**OpenStreetMap**（附 `referrerPolicy`）為第三備援。
  - 於 `styles.css` 針對 `.leaflet-tile-pane` 套用精調深夜暗色 CSS 濾鏡，使上方發光標記與路徑不受變色，達成零閃爍秒切換暗色／明亮模式。
- **驗收結果**：確認專案內零殘留 `cartocdn`，JavaScriptCore 語法驗證通過。

---

## 階段 5：功能升級 #1 — 開站主動徵詢裝置定位授權（2026-12-07 22:30–22:35）

- **使用者需求**：希望開啟網站時主動徵詢使用者定位同意，同意後直接使用該設備定位。
- **派工與實作（執行者 B）**：
  - 新增語意化原生 `<dialog id="geoConsentDialog">` 授權徵詢彈窗，清楚說明座標僅於本機瀏覽器計算、不上傳儲存。
  - 點擊「同意並使用我的位置」時，於該點擊手勢內同步呼叫 `navigator.geolocation.getCurrentPosition()`（符合 Safari / Chrome / iOS 安全互動規範），取得座標後即時重算 21 間場所交通時間；另保留「暫不使用」與隨時重新定位按鈕。
- **驗收結果**：確認同步手勢觸發邏輯與 53 個 DOM ID 完整對齊。

---

## 階段 6：緊急修繕 #2 — 解決開啟後仍出現「未授權定位」問題（2026-12-08 00:23–00:28）

- **使用者回報**：測試定位時仍遇到「未授權」問題。
- **管理者根因診斷**：
  1. 直接雙擊開啟 `index.html`（`file://` 協定）時，Chrome／Safari 會直接封鎖定位且不跳授權窗，而原程式僅判斷 `!window.isSecureContext` 未獨立偵測 `file://`。
  2. 瀏覽器先前快取封鎖或 macOS 系統「定位服務」未開啟該瀏覽器時，不會重複跳出授權對話框。
  3. 桌機在 `enableHighAccuracy: true` 下容易逾時失敗。
- **派工與修繕（執行者 B）**：
  - 明確分開偵測 `window.location.protocol === 'file:'` 與 `!window.isSecureContext`，於開站彈窗預先說明。
  - 新增 macOS 一鍵啟動腳本 **`啟動大安深夜地圖.command`**（自動找可用埠啟動 `http://localhost:8000` 並開啟瀏覽器，關閉視窗自動清理伺服器）。
  - 實作兩段式 GPS 重試（高精度失敗自動降級 Wi-Fi 定位）＋ 免權限 HTTPS IP 約略定位自動備援（`get.geojs.io` → `ipwho.is`），讓使用者同意後即使在受限環境仍可立即取得約略位置並拖曳藍點微調。
- **驗收結果**：驗證 `啟動大安深夜地圖.command` 具執行權限與 `bash -n` 零錯誤，`app.js` 通過 4 套模擬情境測試。

---

## 階段 7：功能升級 #2 — 全使用者精準定位標記與即時追蹤（2026-12-08 01:37–01:43）

- **使用者需求**：讓**所有使用者**在開啟並同意分享定位後，都能準確標誌在地圖上。
- **管理者深度盤點**：找出 5 項盲點——距大安區 > 18 km 時不移動視角、單次 `maximumAge: 60000` 易讀到舊粗糙座標、起點標籤僅 hover 可見且缺乏精準度圈、NLSC 台灣圖磚在台灣境外會空白、權限指引寫死 macOS。
- **派工與升級（執行者 B）**：
  1. 移除 18 km 視角限制：任何地區的使用者同意定位後必立即居中顯示於地圖，並於地圖工具列新增「**📍 我的位置**」高亮快跳鈕。
  2. 改為強制 `maximumAge: 0` ＋ **`watchPosition` 即時精準度收斂與移動追蹤**（且不搶奪使用者手動拖曳之視角，切換捷運站或拖曳藍點即自動 `clearWatch`）。
  3. 新增高辨識度**常駐膠囊標籤**（`📍 您目前的位置 (±XXm)`）與 **`L.circle` 精準度半徑光圈**。
  4. 實作 `isWithinTaiwanBounds()`：定位落於台灣境外時自動切換至全球免 Key 的 **Esri World Street Map**，返回大安區再切回 NLSC。
  5. 新增 `getPlatformLocationGuide()`，依 iOS / Android / macOS / Windows 動態提供對應授權引導。
- **驗收結果**：JavaScriptCore 驗證 `app.js`（99.5 KB）零錯誤，全 5 項跨地域／跨平台模擬實測過關。

---

## 階段 8：建立公開 GitHub 專案庫與完整發行推送（2026-12-10 14:47–15:08）

- **使用者指示**：於 GitHub 建立新的公開專案庫 `Asterisk12050624/daan-nightlife-map`（便於開啟免費 GitHub Pages 取得 HTTPS 網址，讓所有使用者皆可順利授權精確 GPS），並將現行完整程式碼、協作指南（`CONTRIBUTING.md`）與各階段溝通紀錄一併推送保存。
- **安全確認與發行**：推送前核對 `.gitignore` 與目錄內容，確認不含任何真實 API Key 或私密設定檔（`api/config.js`），以 Commit `3f9fd83` 成功推送至 `main` 分支。

---

## 階段 9：Next.js App Router 全端遷移與使用者定位存取權後端實作（2026-12-10 15:18–15:32）

- **使用者最終目標**：將本網站遷移至 **Next.js** 運行，並透過 API 負責人建立「使用者存取權設定」，確保使用者確認同意分享定位後，後端即可合法取得即時定位並同步顯示於網站地圖上。
- **第一棒 — API 負責人（後端定位存取權與即時接收 API）**：
  - 建置零外部依賴之 HMAC-SHA256 + `timingSafeEqual` 簽章 `HttpOnly` Cookie Session 機制（`src/lib/location/session.ts`）與 30 分鐘 TTL 記憶體儲存層（`src/lib/location/store.ts`，預留切換 Redis／Firestore／PostgreSQL 介面）。
  - 實作三支 Next.js App Router API：`GET/POST/DELETE /api/location/consent`、`POST /api/location/update`（嚴格 Consent-First 雙重閘門＋1.5 秒限流）、`GET /api/location/current`（嚴格 Self-Only 隔離，防止跨 Session 窺探）。
  - 產出前端呼叫封裝 `src/lib/location/client.ts`、`.env.example`、更新 `.gitignore` 與安全規格文件 `docs/NEXTJS_LOCATION_ACCESS_SPEC.md`，通過管理者安全審查。
- **即時預覽與視覺檢查（15:22–15:24）**：
  - 管理者於本機啟動預覽伺服器並開啟瀏覽器實地檢查最新靜態版畫面，確認 NLSC 深色街道圖零浮水印、21 間場所與四種交通耗時卡正常顯示，同時捕捉到短距離（< 900m）路線時間膠囊微疊選中店名之細節，列入下一步優化。
- **第二棒 — 執行者 B（Next.js 15 App Router 前端遷移與串接）**：
  - 建置 `package.json`（Next.js 15 + React 19 + Leaflet 1.9.4 + TypeScript 5.7）、`tsconfig.json`、`next.config.ts`、`src/data/venues.ts`（21 場所＋7 捷運起點強型別）、`src/lib/travel.ts`、`src/app/layout.tsx`、`globals.css`、`page.tsx`、`NightlifeMapLoader.tsx`（`ssr: false` 動態載入）與 `NightlifeMapClient.tsx`。
  - 完整串接 `src/lib/location/client.ts`：開頁自動查詢與還原已授權位置、同意後同步取得裝置定位與後端 Cookie、節流推送即時座標並顯示後端同步狀態，以及新增一鍵「🔒 撤回定位授權」即時清空後端座標與停止 `watchPosition`。
  - 一併完成短距離路線膠囊防重疊修復，並保留原靜態版檔案完整可用。
- **管理者最終審查**：驗證 `package.json`／`tsconfig.json`、21 筆場所對齊、全數相對路徑 `import` 與零 `cartocdn` 殘留均全數通過，正式提交並推送至 GitHub `main` 分支，並於本機通過 `npm run typecheck` 與 `next build`（Next.js 15.5.29）零錯誤驗證，由使用者順利部署上線至 Vercel（`https://daan-nightlife-map.vercel.app/`）。

---

## 階段 10：GitHub 階段式歷史治理與 50 間深夜場所大規模擴充（2026-12-10 15:44–16:05）

- **階段式 Commit & Push 治理落地**：依使用者要求，將專案歷史整理為 6 個職責清晰的階段式 Commit 與里程碑標籤（`v1.0-static`、`v2.0-nextjs`），並於 `CONTRIBUTING.md` 正式納入階段式提交規範。
- **大規模資料層擴充（21 間 → 50 間，重點加碼特色酒吧）**：
  - **Phase 7-1（執行者 A）**：逐筆查證新增 29 間營業中場所（酒吧 +16 至 24 間、宵夜 +10 至 18 間、KTV +3 至 8 間，總計 50 間），主動剔除 Ounce Taipei、阿英海產粥、路上撿到一隻貓、艾莉森等已歇業名單，經管理者 JavaScriptCore 驗證零重複、零座標碰撞後獨立提交 `feat(phase-7/data)`。
  - **Phase 7-2（執行者 B）**：100% 同步 50 間強型別資料至 `src/data/venues.ts`，新增 `.venue-card` `content-visibility: auto` 捲動效能優化與窄螢幕兩位數計數排距微調；經管理者執行 `npm run typecheck`（0 錯誤）與 `npm run build`（957ms 編譯通過）後獨立提交 `feat(phase-7/nextjs)`。
  - **Phase 7-3（管理者）**：同步更新 `README.md` 與本溝通紀錄，獨立提交 `docs(phase-7/log)` 並標記 **`v2.1-50-venues`** 推送至 GitHub，觸發 Vercel 自動更新線上版本。

## 2026-12-10｜捷運搭乘與 YouBike 站點（協作者 `lunlunyou` 貢獻）

- 交通方式改成在原地圖內切換。捷運模式顯示上車站、路線方向、站數、轉乘站、下車站和出站步行。市中心部分站點依臺北捷運官方路網圖建模，時間為估算。
- 在地圖工具列加入 YouBike 站點開關，讀取臺北市開放資料並列出大安區站點、借還車數量及更新時間。資料載入失敗時可重試。
- 驗證項目包含 JavaScript 語法、捷運直達與轉乘、同站步行，以及 YouBike 站點篩選、借還車數顯示與圖層開關。已確認本機瀏覽器顯示 YouBike 開關，正式資料端點在瀏覽器的載入仍待驗證。

---

## 階段 11：沿用協作者捷運與 YouBike 功能至 Next.js 並部署至 Vercel（2026-12-10 16:16–16:25）

- **整合背景**：協作者 `lunlunyou` 於 Commit `10e17b8` 將台北捷運站內規劃與 YouBike 2.0 站點實作於靜態版（`index.html`、`styles.css`、`app.js`）；為讓 Vercel 線上版（Next.js App Router）同步具備這兩項功能並徹底解決瀏覽器直抓開放資料的 CORS 與檔案體積問題，由管理者統籌移植與後端代理升級。
- **Phase 8-1（API 負責人，`feat(phase-8/api)`）**：新增 `src/app/api/youbike/route.ts`（`GET /api/youbike`），由 Next.js 伺服器端代理抓取臺北市開放資料、先篩選大安區瘦身正規化，內建 45 秒快取、併發去重、8 秒逾時與 5 分鐘 stale 優雅降級。
- **Phase 8-2（執行者 B，`feat(phase-8/nextjs)`）**：將協作者的台北捷運 5 線路網、Dijkstra 轉乘計算、FOSSGIS 出站步行、原地圖交通切換按鈕、`<ol class="metro-itinerary">` 搭乘步驟與 `🚲 YouBike 站點` 圖層開關（改串 `GET /api/youbike`）完整移植至 `src/lib/travel.ts`、`src/components/NightlifeMapClient.tsx` 與 `src/app/globals.css`，保留 50 間場所、後端定位存取權閉環與短距離膠囊避讓。
- **Phase 8-3（管理者，`docs(phase-8/log)`）**：通過 `npm run typecheck`（0 錯誤）與 `npm run build`（1.1s 編譯通過，確認 `/api/youbike` 正常產出），更新文件並標記 **`v2.2-metro-youbike`** 推送至 GitHub `main`，觸發 Vercel 自動重新部署至 `https://daan-nightlife-map.vercel.app/`。


## 2026-12-11｜霓虹夜生活介面

- 靜態地圖改用深紫底色、粉紅與青藍霓虹。更新標題、控制項、店家詳情及路線卡片的配色，保留分類色與明亮底圖切換。
- 在 Microsoft Edge 載入本機靜態版，以忠孝復興站為起點，確認地圖、50 間店家與 YouBike 開關正常顯示。

## 2026-12-11｜地圖標記與工具列簡化

- 將靜態地圖的店家標記改為「宵／酒／唱」描邊字牌，YouBike 站點使用「YB」。主要工具列與分類按鈕改用純文字，保留夜間分類色。
- JavaScript 語法檢查通過。已在 Edge 確認 50 間店家、具備店名的地圖標記與 YouBike 開關載入。

## 2026-12-11｜靜態地圖多語言

- 新增繁體中文、英文、日文、韓文、越南文及緬甸文介面。地圖頁首和定位對話框共用語言設定，並儲存上次選擇。
- 核心地圖控制、分類與排序、交通方式和捷運步驟、YouBike 借還資訊可切換語言。店家原始介紹、站名和部分進階提示沿用既有資料。
- JavaScript 語法檢查通過。以模擬 DOM 驗證六種語言、設定儲存、兩個選單同步與動態文字。在 Edge 看到日文介面、50 間場所及新版地圖標記正常載入。

## 2026-12-11｜店家內容與捷運站名多語化

- 50 家店的介紹、推薦特色與營業時間提供英、日、韓、越、緬文。翻譯檔隨靜態版載入，店名與地址保留原文供搜尋及辨識。
- 營業時間依原始時段與例外規則逐項翻譯，保留跨午夜時間、公休日、末單和電話。捷運站名、路線名稱及行駛方向依語言顯示，英文站名參照臺北捷運路網圖。
- 已驗證五種新語言共 750 筆欄位、原始時間與電話、所有路網站點及方向，以及 JavaScript 語法。介紹與推薦內容採機器翻譯並抽樣校對。

## 2026-12-11｜跨語言地圖圖示

- 店家標記改用餐碗、酒杯及麥克風，YouBike 站點改用自行車圖示。圖例沿用相同圖案，分類名稱跟隨語言設定，地圖標記保留可供輔助技術辨識的店名。
- JavaScript 語法檢查通過，已驗證四種標記與圖例引用對應的圖示，以及選取店家名稱的跳脫處理。

## 2026-12-17｜今晚去哪推薦轉盤

- 新增喝酒、吃東西和唱歌三種選項。轉盤沿用地圖的時間與關鍵字篩選，抽出店家後提供營業時間、推薦特色、當晚提案及地圖入口。
- 提供六種介面語言並尊重減少動態效果設定。JavaScript 語法檢查通過，以模擬互動驗證分類、抽選、重抽、無符合店家、取消及地圖選取。

## 2026-12-17｜精簡起點與定位流程

- 移除靜態版頁首下方的起點設定區和手動選點控件，保留地圖上的「我的位置」。
- 已授權時直接取得目前位置。首次使用顯示定位詢問，拒絕或略過時仍可從預設的忠孝復興站瀏覽。
- 通過 JavaScript 語法檢查及五種定位權限路徑的模擬驗證，確認搜尋、語言切換和推薦轉盤入口仍在。

## 2026-12-17｜簡化營業時段篩選

- 移除任意時段及指定時刻的模式切換。保留 21:00 至 04:00 的滑桿與整點按鈕，店家清單和推薦轉盤都依所選時刻篩選。
- 啟動及重設時，深夜使用台北當下整點，白天預設 21:00。已驗證這兩個預設、跨午夜篩選及轉盤候選店家。


---

## 階段 12：沿用協作者霓虹介面、全站 6 語系、跨語言 SVG 圖示與深夜推薦轉盤至 Next.js（2026-12-17）

- **整合背景**：協作者 `lunlunyou` 連續於靜態版提交台北夜生活霓虹深紫配色、6 語系全站與 50 間場所 750 筆翻譯、32 座台北捷運站名多語化、跨語言 SVG 地圖圖示及「今晚去哪？深夜推薦轉盤」；為讓 Vercel 線上版（Next.js App Router）完整同步，由管理者統籌分階段移植與驗證。
- **Phase 9-1（執行者 B，`feat(phase-9/i18n)`）**：建置 `src/data/venue-translations.ts`（5 語 × 50 場所 ＝ 750 筆翻譯）與 `src/lib/i18n.ts`（含 Next.js 後端定位同步與撤回授權文案、32 座捷運站名與 5 條路線方向）。
- **Phase 9-2（執行者 B，`feat(phase-9/nextjs)`）**：更新 `src/app/globals.css`、`src/lib/travel.ts` 與 `src/components/NightlifeMapClient.tsx`，全面套用霓虹夜生活介面、4 組跨語言 SVG 地圖符號、雙處 6 語系同步選單與切換語系不重打 `/api/youbike`／不重飛鏡頭優化，並修復 `travel.ts` 6 處嚴格型別窄化。
- **Phase 9-3（執行者 B，`feat(phase-9/roulette)`）**：補齊 12 個 6 語系轉盤 key（72 句），於 Next.js 實作「今晚去哪？深夜推薦轉盤」（喝酒／吃東西／唱歌、沿用時間與關鍵字篩選、避免連抽重複、6 色轉盤動畫、`prefers-reduced-motion` 支援與一鍵飛至地圖）。
- **Phase 9-4（管理者，`docs(phase-9/log)`）**：通過 `npm run typecheck`（0 錯誤）與 `npm run build`（912ms 零警告），更新文件並推送至 GitHub `main`（Tag `v2.4.1-vercel-sync`），觸發 Vercel 自動更新 `https://daan-nightlife-map.vercel.app/`；協作者剛推送之兩項靜態版介面精簡（`21d7ac8`、`4f4bfde`）已完整保留於 `main`，待使用者確認是否同步套用至 Next.js。


---

## 階段 13：沿用協作者精簡起點面板與單一深夜時間軸至 Next.js（2026-12-17）

- **Phase 10-1（執行者 B，`feat(phase-10/nextjs)`）**：完整沿用協作者 Commits `21d7ac8` 與 `4f4bfde` 至 Next.js 前端（`src/lib/travel.ts`、`src/lib/i18n.ts`、`src/app/globals.css`、`src/components/NightlifeMapClient.tsx`）：
  - 移除側欄厚重 `.origin-box` 與地圖手動選點橫幅，改由地圖右上角「我的位置」操作，並保留精巧單行 `.backend-sync-panel`（僅於後端已授權或過期提醒時顯示，維持完整撤回授權閉環）。
  - 移除「任意時段／指定時刻」雙模式切換，改為單一 `21:00–04:00` 滑桿與整點鈕（新增 `defaultNightHour()`：深夜自動選台北當下整點、白天預設 `21:00`），店家清單與深夜推薦轉盤統一依所選時刻即時過濾，淨精簡 220 行冗餘 CSS。
- **Phase 10-2（管理者，`docs(phase-10/log)`）**：通過 `npm run typecheck`（0 錯誤）與 `npm run build`（951ms 零警告），更新 `README.md` 與本紀錄，標記 **`v2.5-simplified-ux`** 推送至 GitHub `main`，觸發 Vercel 自動更新 `https://daan-nightlife-map.vercel.app/`。

## 2026-12-17｜朋友匿名投票選店

- 在「今晚去哪？」加入投票。開場者用目前的地圖篩選建立候選店家清單，朋友透過同一連結選店，送出新選擇可取代自己原本的一票。
- 所有人從同一房間讀取票數與結果。只有開場者能結束投票。最高票直接獲選，多間同票時轉盤只從並列店家抽選。房間 24 小時後到期，投票資料包含隨機選票識別碼與選擇。
- GitHub Pages 的入口會開啟 Next.js 投票介面。Vercel 需設定伺服器端環境變數 `UPSTASH_REDIS_REST_URL` 與 `UPSTASH_REDIS_REST_TOKEN`，讓不同執行實例共用房間。單一本機程序可使用記憶體測試。
- 已以實際 API handler 模擬驗證同時投票、改票、主辦權限、最高票、平票、結束後鎖定與公開結果。


---

## 階段 14：移除多人匿名投票功能（保留單人版深夜推薦轉盤）（2026-12-17）

- **決策背景**：使用者決定免除 Vercel 外部 Upstash Redis 環境變數設定負擔，移除「多人匿名投票選店」功能，保留單人版「今晚去哪？」深夜推薦轉盤與所有其他核心功能。
- **Phase 11-1（API 負責人，`refactor(phase-11/api)`）**：刪除 `src/app/api/polls/route.ts` 並自 `.env.example` 清除 `UPSTASH_REDIS_REST_URL` 與 `UPSTASH_REDIS_REST_TOKEN`。
- **Phase 11-2（執行者 B，`refactor(phase-11/ui)`）**：清理 `src/components/NightlifeMapClient.tsx`、`src/app/globals.css`、`src/lib/i18n.ts`、`index.html` 與 `i18n.js` 中全部群組投票相關介面、樣式、14 個多語 key 與壞連結入口，100% 完整保留單人推薦轉盤、50 間場所 6 語翻譯、霓虹介面、SVG 圖示、台北捷運、YouBike 代理與後端定位存取權。
- **Phase 11-3（管理者，`docs(phase-11/log)`）**：清除 `.next` 舊快取後通過 `npm run build`（含完整型別與 Lint 檢查零錯誤），更新本紀錄並標記 **`v2.6-remove-polls`** 推送至 GitHub `main`，觸發 Vercel 自動更新 `https://daan-nightlife-map.vercel.app/`。

## 2026-12-17｜今晚兩站

- 在「今晚去哪？」加入「吃完去唱歌」和「小酌後吃宵夜」，依起點、出發整點、步行時間和第一站停留時間推薦兩站。
- 用分鐘比較預估抵達時刻與店家表定營業時間，納入可解析的固定公休、延長時段和最後點餐。靜態版提供 Next.js 行程入口。
- 通過 TypeScript 檢查，並驗證兩種行程、跨午夜、半點打烊、固定公休、週末延長與最後點餐。

## 2026-12-17｜今晚兩站隨機抽籤

- 選擇行程後，從符合抵達營業時間的店家組合中隨機抽選。有多組時可再抽，避開目前這一組。
- 依行程顯示小任務，支援六種語言。
- 通過 TypeScript 檢查，並使用現有店家資料驗證兩類候選、抵達時間和跨午夜打烊篩選。

## 2026-12-17｜自訂兩站行程停留時間

- 第一站停留時間預設 90 分鐘，可選 15 至 240 分鐘，每 15 分鐘一級。變更後重新檢查第一站能否停留到預定離開時刻，以及第二站抵達時是否營業。
- 通過 TypeScript 檢查，驗證預設值、延長停留後的抵達時刻、跨午夜以及第二站打烊篩選。

## 2026-12-17｜出發時間與私人意見箱

- 「今晚兩站」可設定出發時、分，跨午夜依同一晚的營業時間計算，並保留第一站停留時間設定。
- 意見箱位於 /feedback。訪客可匿名提交類別與內容，團隊透過 /feedback?admin 登入查看，並匯出可用 Excel 開啟的 CSV。意見保存在私人 Redis。
- 部署時設定 FEEDBACK_REDIS_URL、FEEDBACK_REDIS_TOKEN 與 FEEDBACK_ADMIN_PASSWORD（至少 24 字元，建議用隨機值）。設定完成前不顯示投稿入口。後台帳號為 admin，僅在 HTTPS 上使用。
- 通過型別檢查，以及分鐘抵達、打烊邊界、匿名投稿、未授權存取、後台 HTML 跳脫與 CSV 公式防護測試。儲存測試使用模擬服務。

---

## 階段 15：線上全流程操作檢核、7 項 QA 修繕與協作者最新功能合併（2026-12-17）

- **實測結果**：於瀏覽器對 `https://daan-nightlife-map.vercel.app/` 進行全流程互動檢核，確認 Console 0 錯誤、HTTP 0 失敗、`/api/youbike` 成功載入大安區 218 站，並找出 7 項可優化之操作與多語細節。
- **Phase 12-1（執行者 B，`fix(phase-12/routing)`）**：
  - `src/lib/travel.ts`：短距離（`< 0.75km` / 步行路程 `< 0.9km` 或步行更快）自動建議直接步行，避免短距繞行雙線捷運。
  - `src/lib/two-stops.ts`：結合協作者的 `listTwoStops`（支援自訂出發分鐘與第一站停留時間供隨機重抽），並加上兩站步行優先上限 `15 分鐘`（次選 `25 分鐘`）排序。
  - `src/lib/i18n.ts`：修復英文 `1 stop` 單複數、日文 YouBike 殘留英文、英／日文簡介缺主詞自動補上店名與頁首城市名 6 語化。
- **Phase 12-2（執行者 B，`fix(phase-12/ui)`）**：
  - `src/components/NightlifeMapClient.tsx`、`src/app/globals.css`：桌面版 `flyToBounds` 扣除右側詳情卡寬度（`paddingBottomRight: [445, 64]`）防遮擋、兩站店名改為可點擊跳轉地圖並保留自訂出發時間／停留時間／再抽一次與 `feedbackEnabled` 入口、瀏覽器已授權但後端未授權時提供一鍵後端同步膠囊、分離一般 OSRM 與捷運出站步行避免切換估算跳動、底部 Google Maps 導航鈕改 `position: sticky` 不裁切、以及轉盤開窗即預覽 6 間候選店名。
- **Phase 12-3（管理者）**：合併協作者最新 11 筆提交（`6aeb4b5`）與 7 項 QA 修繕，通過 `npm run typecheck` 與 `npm run build` 零錯誤驗證後推送至 GitHub `main`（Tag `v2.7.1-qa-merged`），觸發 Vercel 自動更新線上網站。
