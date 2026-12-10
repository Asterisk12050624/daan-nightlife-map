#!/usr/bin/env bash
set -euo pipefail

# 切換至腳本所在專案目錄
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

# 於 8000–8010 間尋找第一個可用本機埠號
PORT="$(python3 -c '
import socket
for p in range(8000, 8011):
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        try:
            s.bind(("127.0.0.1", p))
            print(p)
            break
        except OSError:
            continue
')"

if [[ -z "${PORT:-}" ]]; then
  echo "❌ 8000–8010 埠皆已被佔用，請先關閉其他本機伺服器後再試。"
  read -r -p "按 Enter 鍵關閉視窗..."
  exit 1
fi

URL="http://localhost:${PORT}"

python3 -m http.server "$PORT" --bind 127.0.0.1 >/dev/null 2>&1 &
SERVER_PID=$!

cleanup() {
  if kill -0 "$SERVER_PID" 2>/dev/null; then
    kill "$SERVER_PID" 2>/dev/null || true
  fi
}
trap cleanup EXIT INT TERM

# 等候伺服器就緒後自動以預設瀏覽器開啟
python3 -c 'import time; time.sleep(0.5)'
open "$URL"

echo "============================================================"
echo "  台北大安・深夜享樂地圖 (Daan After-Hours Map)"
echo "============================================================"
echo "✅ 本機伺服器已於 ${URL} 啟動"
echo "📍 透過 localhost 安全環境開啟，瀏覽器可正常彈出精確 GPS 授權！"
echo "🛑 關閉此視窗或按 Ctrl+C 即可停止伺服器。"
echo ""

wait "$SERVER_PID"
