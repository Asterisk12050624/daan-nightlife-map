# 共同創作指南（Contributing Guide）

歡迎加入「**台北大安・深夜享樂地圖（Daan After-Hours Map）**」的共同創作！為了讓多位協作者（Collaborators）能順暢平行開發、避免檔案衝突與金鑰外洩，請遵循以下簡明協作規範。

---

## 1. 取得專案並在本機啟動

```bash
git clone https://github.com/Asterisk12050624/daan-nightlife-map.git
cd daan-nightlife-map
python3 -m http.server 8000
```

開啟瀏覽器前往 `http://localhost:8000` 即可測試（macOS 也可直接雙擊 `啟動大安深夜地圖.command`）。

> 請避免直接雙擊 `index.html`（`file://`），否則瀏覽器會基於安全限制封鎖精確 GPS 定位授權。

---

## 2. 分支、階段式 Commit 與 Pull Request 工作流（保護 `main` 主線）

請**不要直接將修改推送至 `main`**，每次新增店家、修 Bug 或調整 UI，請開獨立分支並發起 Pull Request（PR）。

### 階段式 Commit 規範（Phased / Atomic Commits）
為讓 GitHub 歷史紀錄清晰可追溯、方便共同創作者審核與單獨回溯，**請勿將多個不相關的層級打包成單一 Commit**，請依職責與階段拆分提交：

- **資料層（`data/`）**：`feat(phase-X/data): ...` 或 `fix(data): ...`
- **後端與 API（`api/`、`src/app/api/`、`src/lib/location/`）**：`feat(phase-X/api): ...` / `feat(phase-X/backend): ...`
- **前端介面與地圖（`src/app/`、`src/components/`）**：`feat(phase-X/ui): ...` / `feat(phase-X/nextjs): ...`
- **文件與協作紀錄（`README.md`、`docs/`）**：`docs(phase-X/log): ...`

重大階段完成並通過 `npm run typecheck && npm run build` 驗證後，可加上版本標籤（例如 `v2.1-phase10`）再推送。

```bash
# 先同步最新主線
git checkout main
git pull origin main

# 建立功能或修正分支
git checkout -b feature/add-shida-supper

# 依階段分批提交（範例：先交資料、再交文件）
git add data/venues.js src/data/venues.ts research_notes.md
git commit -m "feat(phase-10/data): 新增師大夜市深夜宵夜場所"
git push -u origin feature/add-shida-supper
```

推送後至 GitHub 點擊 **Compare & pull request**，簡述修改重點並請專案管理者審核合併。

---

## 3. 零衝突分工邊界

為減少合併衝突，建議每位協作者在同一個 PR 內專注於單一模組：

| 修改目標 | 對應檔案 | 注意事項 |
| :--- | :--- | :--- |
| 新增／更新大安區店家 | `data/venues.js`、`research_notes.md` | 沿用全域 `window.DAAN_VENUES` 格式（勿用 ES Module `export`），跨夜 `closeHour` 請加 24（如凌晨 02:00 填 `26`），並核對地址與經緯度。 |
| 調整地圖、介面與定位 | `index.html`、`styles.css`、`app.js` | 保持純靜態零後端可運行，確保 DOM ID 對齊且無 JS 語法錯誤。 |
| 調整 Google 交通時間服務 | `api/routing-service.js`、`api/API_README.md` | 維持 `window.DaanRouting` 介面相容與無 Key 零報錯降級。 |

---

## 4. API 金鑰安全守則（極重要）

- **絕對不要將任何真實 Google Maps API Key 提交至 GitHub！**
- 本機測試 Google 真實路況時，請複製範本並填入個人金鑰：
  ```bash
  cp api/config.example.js api/config.js
  ```
- `api/config.js` 已列入 `.gitignore`，提交前可用 `git status` 確認該檔未出現在待提交清單中。
