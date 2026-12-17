# 台北大安・深夜享樂地圖（Daan After-Hours Map）

> 統整**台北市大安區晚間 21:00 至凌晨 04:00** 的宵夜美食、特色酒吧與歌唱 KTV 互動式深夜地圖，支援裝置即時定位、四種交通工具到達時間比較與一鍵 Google Maps 導航。

---

## 核心特色

- **50 間大安區實地查證深夜場所**（`data/venues.js` 與 Next.js 強型別 `src/data/venues.ts`）
  - 🍸 **特色酒吧（24 間・重點加碼）**：100% 位於台北市大安區，涵蓋亞洲／世界 50 大調酒吧（Bar Mood、To Infinity & Beyond、INDULGE、unDer lab 等）、暗門 Speakeasy（BAR PUN、Mozi 墨子）、威士忌與琴酒專賣（後院、Kashoku、Sidebar）、精釀生啤（臺虎啜飲室）與永康茶酒沙龍（全數營業至凌晨 01:00–04:00）。
  - 🍜 **深夜宵夜（18 間）**：100% 位於台北市大安區，涵蓋 24H 港點與豆漿（京星、老漿家、瑞安豆漿大王）、深夜牛肉麵與拉麵、串燒居酒屋、通化夜市冷滷味甜品、復興南路清粥小菜、師大鹽酥雞與深夜咖啡食堂。
  - 🎤 **歌唱 KTV（8 間）**：正規大眾歌唱 KTV（4 間大安區境內 ＋ 4 間緊鄰大安邊界步行 5–10 分鐘內據點並明確標註「（鄰近大安）」）。
- **21:00–04:00 單一深夜時間軸與分類探索**
  - 採用單一 `21:00`～`04:00` 滑桿與整點按鈕（深夜自動鎖定台北當下整點、白天預設 `21:00`），店家清單與深夜推薦轉盤同步依所選時刻篩選。
  - 支援分類膠囊、多語關鍵字搜尋（店名、商圈、標籤、多語介紹與招牌亮點）與排序切換（距離最近／評分最高／營業最晚）。
- **極簡啟動定位與後端存取權閉環**
  - 首次開啟網站透過語意化 `<dialog>` 徵詢定位同意，已授權則直接自動取得目前位置並同步至後端；同意後於地圖居中顯示常駐位置膠囊與 `L.circle` 精準度半徑圈，並於搜尋列上方呈現精巧單行「後端同步中／一鍵撤回授權」膠囊（未授權時不佔空間）。
  - 內建右上角「我的位置」與「大安核心」一鍵切換、藍點拖曳微調，以及免權限網路 IP 約略定位備援。
- **四種交通工具耗時比較 ＋ 台北捷運路線規劃 ＋ YouBike 2.0 即時站點**
  - 原地圖內一鍵切換 🚶 **步行**（含步數）、🚲 **YouBike / 單車**、🛵 **機車 / 計程車**（含台北夜間加成車資估算）、🚇 **捷運＋步行**（內建板南／文湖／淡水信義／中和新蘆／松山新店線路網，顯示上車站、行駛方向、轉乘站、下車站與出站步行步驟，並附 00:00 末班車提醒）。
  - 右上角內建 **「🚲 YouBike 站點」** 開關，透過 Next.js 伺服器端代理（`GET /api/youbike`）即時載入大安區所有 YouBike 2.0 站點、可借車輛數與可還空位，無瀏覽器 CORS 限制。
  - 三層零報錯降級：**Google Maps Platform 實時路況（選配）→ OSRM / FOSSGIS 實時街道路網 → 本地棋盤路網估算**。
- **🎨 台北霓虹夜生活介面 ＋ 跨語言 SVG 地圖圖示 ＋ 全站 6 種語言 ＋ 🎰 深夜推薦轉盤**
  - 採用深紫夜空底色搭配粉紅／青藍霓虹視覺風格（保留明亮街道底圖一鍵切換），地圖標記與圖例全面採用跨語言 SVG 圖示（餐碗、酒杯、麥克風、自行車）並保留無障礙店名。
  - 完整支援 **繁體中文、English、日本語、한국어、Tiếng Việt、မြန်မာ** 6 種語言（頁首與定位授權彈窗同步切換並記憶於 `localStorage`），涵蓋全站介面、全部 50 間場所 750 筆翻譯（介紹／招牌亮點／營業時間）、32 座台北捷運站名與路線方向、YouBike 狀態以及後端定位授權控制。
  - 內建 **「今晚去哪？深夜推薦轉盤」**：可選喝酒／吃東西／唱歌並沿用時間與搜尋篩選隨機抽出店家，附 6 語系當晚趣味任務與一鍵飛至地圖功能（支援 `prefers-reduced-motion`）。
- **100% 免金鑰雙底圖與全球自動切換**
  - 預設採用內政部國土測繪中心 **NLSC 臺灣通用電子地圖**搭配純 CSS 深夜都會暗色濾鏡（僅作用於底圖層，不影響發光標記與路徑），並支援一鍵切換明亮街道模式；當定位位於台灣境外或主圖磚異常時，自動切換至全球免 Key 的 **Esri World Street Map**。

---

## 專案目錄結構

```text
daan-nightlife-map/
├── index.html                  # 主頁面與語意化定位授權彈窗
├── styles.css                  # 深夜都會玻璃擬態 UI、底圖暗色濾鏡與 RWD
├── app.js                      # 互動地圖、定位追蹤、時間軸篩選與交通引擎
├── data/
│   └── venues.js               # 50 間大安區深夜場所與 7 座捷運預設起點資料（靜態版）
├── src/
│   ├── app/                    # Next.js 15 App Router 頁面與 /api/location/* 端點
│   ├── components/             # 互動地圖主元件與 ssr:false 載入器
│   ├── data/venues.ts          # 50 間大安區深夜場所強型別資料（Next.js 版）
│   └── lib/                    # 定位存取權 Session/Store/Client 與交通時間引擎
├── api/
│   ├── routing-service.js      # Google Maps Platform 交通時間服務層（window.DaanRouting）
│   ├── config.example.js       # API Key 設定範本（實際金鑰請放 api/config.js，已忽略）
│   └── API_README.md           # GCP 申請、Referrer 鎖定與 SKU 免費額度指南
├── docs/
│   └── COMMUNICATION_LOG.md    # 多代理協作各階段溝通、決策與修繕完整紀錄
├── research_notes.md           # 大安區深夜六大商圈分析、查證來源表與排除名單
├── 啟動大安深夜地圖.command      # macOS 一鍵啟動本機 localhost 伺服器腳本
└── .gitignore                  # 排除私密 api/config.js 與系統暫存檔
```

---

## 快速啟動

### 方式一：Next.js App Router 全端模式（推薦 — 啟用後端定位存取權與即時同步 API）
1. 複製環境變數範本並設定簽章密鑰（`.env.local` 已列入 `.gitignore`，不會提交至 Git）：
   ```bash
   cp .env.example .env.local
   # 建議使用 openssl rand -hex 32 產生並填入 LOCATION_SESSION_SECRET
   ```
2. 安裝套件並啟動 Next.js 開發伺服器：
   ```bash
   npm install
   npm run dev
   ```
   開啟瀏覽器前往 `http://localhost:3000` 即可體驗完整 Next.js 全端地圖與後端定位存取權（支援同意授權寫入後端、重整自動還原與一鍵撤回清空；詳見 [`docs/NEXTJS_LOCATION_ACCESS_SPEC.md`](./docs/NEXTJS_LOCATION_ACCESS_SPEC.md)）。

### 方式二：靜態線上版（GitHub Pages HTTPS）
將本專案啟用 **GitHub Pages**（Settings → Pages → Branch: `main` / `/ (root)`）後，透過 `https://asterisk12050624.github.io/daan-nightlife-map/` 可直接使用純靜態版本。

### 方式三：本機純靜態伺服器（免安裝 Node 套件）
- **macOS 一鍵啟動**：於 Finder 雙擊 `啟動大安深夜地圖.command`。
- **通用指令**：
  ```bash
  python3 -m http.server 8000
  ```
  接著以瀏覽器開啟 `http://localhost:8000`。

### 選配：啟用 Google Maps 真實路況時間
若希望將交通時間升級為 Google 實時路況與捷運／公車班次，請參閱 [`api/API_README.md`](./api/API_README.md)，將 `api/config.example.js` 複製為 `api/config.js` 並填入您申請的 API Key（`api/config.js` 已列入 `.gitignore`，不會提交至 Git）。未設定金鑰時網站仍可透過 OSRM 與本地估算引擎完整運作。

---

## 多代理協作與溝通紀錄

本專案採用「**管理者統籌架構、驗收與排錯 ＋ 三位專責執行者平行開發**」模式完成（檔案邊界嚴格隔離、零衝突整合）。完整的各階段需求演進、審核退回、緊急修繕與驗證紀錄請參閱：

👉 **[`docs/COMMUNICATION_LOG.md`](./docs/COMMUNICATION_LOG.md)**
