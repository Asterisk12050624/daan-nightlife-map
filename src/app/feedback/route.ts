import { createHash, timingSafeEqual } from 'node:crypto';

export const dynamic = 'force-dynamic';
const key = 'daan:feedback:v1';
const categories = ['店家資料', '地圖或路線', '今晚兩站', '其他'];
type Entry = { time: string; category: string; message: string };

const headers = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex', 'Referrer-Policy': 'no-referrer' };

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char] ?? char);
}

function page(title: string, content: string, status = 200) {
  return new Response(`<!doctype html><html lang="zh-Hant"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
<style>body{margin:0;background:#11111c;color:#f7f2ff;font:1rem system-ui}main{max-width:46rem;margin:auto;padding:2rem 1.25rem}a{color:#fda9f4}label{display:block;margin:1rem 0 .4rem}select,textarea,button{font:inherit;border:1px solid #9a81b5;border-radius:.4rem;padding:.55rem;color:inherit;background:#20192c}textarea{box-sizing:border-box;width:100%;min-height:9rem}button{margin-top:1rem;cursor:pointer}article{border-bottom:1px solid #574472;padding:1rem 0}article p{white-space:pre-wrap;overflow-wrap:anywhere}</style>
<main><a href="/">返回地圖</a><h1>${title}</h1>${content}</main></html>`, {
    status, headers: { ...headers, 'Content-Type': 'text/html; charset=utf-8',
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'" },
  });
}

async function redis<T>(...command: Array<string | number>): Promise<T> {
  const url = process.env.FEEDBACK_REDIS_URL;
  const token = process.env.FEEDBACK_REDIS_TOKEN;
  if (!url || !token) throw new Error('Feedback storage unavailable');
  const response = await fetch(url, { method: 'POST', cache: 'no-store',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(command), signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw new Error('Feedback storage unavailable');
  const data = await response.json() as { result: T; error?: string };
  if (data.error) throw new Error('Feedback storage unavailable');
  return data.result;
}

function ready() {
  return Boolean(process.env.FEEDBACK_REDIS_URL && process.env.FEEDBACK_REDIS_TOKEN &&
    (process.env.FEEDBACK_ADMIN_PASSWORD?.length ?? 0) >= 24);
}

function authorized(request: Request) {
  const auth = request.headers.get('Authorization') ?? '';
  const expected = Buffer.from(`admin:${process.env.FEEDBACK_ADMIN_PASSWORD}`).toString('base64');
  const digest = (value: string) => createHash('sha256').update(value).digest();
  return timingSafeEqual(digest(auth), digest(`Basic ${expected}`));
}

function csvCell(value: string) {
  const text = /^[\s\uFEFF]*[=+@-]|^[\t\r\n]/.test(value) ? "'" + value : value;
  return '"' + text.replaceAll('"', '""') + '"';
}

function showForm(message = '', status = 200) {
  return page('大安深夜地圖意見箱', `${message ? `<p role="status">${message}</p>` : ''}
<p>意見只有管理團隊能查看。請勿填寫個人資料。</p>
<form method="post" action="/feedback">
<label for="category">意見類別</label><select id="category" name="category">${categories.map((value) => `<option>${value}</option>`).join('')}</select>
<label for="message">意見內容</label><textarea id="message" name="message" maxlength="1000" required></textarea>
<button>送出意見</button></form>`, status);
}

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  const admin = query.has('admin') || query.has('export');
  if (!ready()) return page('大安深夜地圖意見箱', '<p>意見箱尚未開放。</p>', 503);
  if (!admin) return showForm(query.has('sent') ? '已收到，謝謝你的意見！' : '');
  if (!authorized(request)) {
    return new Response('需要管理員登入', { status: 401,
      headers: { ...headers, 'WWW-Authenticate': 'Basic realm="Feedback admin", charset="UTF-8"' } });
  }

  try {
    if (query.has('export')) {
      const items = await redis<string[]>('LRANGE', key, 0, -1);
      const rows = items.map((item) => JSON.parse(item) as Entry)
        .map(({ time, category, message }) => [time, category, message].map(csvCell).join(','));
      return new Response('\uFEFF' + ['投稿時間（UTC）,意見類別,意見內容', ...rows].join('\r\n'), {
        headers: { ...headers, 'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': 'attachment; filename="daan-feedback.csv"' },
      });
    }
    const rawOffset = Number(query.get('offset') ?? 0);
    const offset = Number.isSafeInteger(rawOffset) && rawOffset >= 0 ? rawOffset : 0;
    const items = await redis<string[]>('LRANGE', key, offset, offset + 49);
    const entries = items.map((item) => JSON.parse(item) as Entry).map(({ time, category, message }) =>
      `<article><strong>${escapeHtml(category)}</strong> <time>${escapeHtml(time)}</time><p>${escapeHtml(message)}</p></article>`);
    return page('意見箱管理後台', `<p><a href="/feedback?export">下載 Excel 可開啟的 CSV</a></p>
${entries.join('') || '<p>這一頁沒有意見。</p>'}
${offset >= 50 ? `<a href="?admin&amp;offset=${offset - 50}">上一頁</a>` : ''}
${entries.length === 50 ? `<a href="?admin&amp;offset=${offset + 50}">下一頁</a>` : ''}`);
  } catch {
    return page('意見箱管理後台', '<p>暫時無法讀取，請稍後再試。</p>', 503);
  }
}

export async function POST(request: Request) {
  if (!ready()) return page('大安深夜地圖意見箱', '<p>意見箱尚未開放。</p>', 503);
  if (request.headers.get('Origin') !== new URL(request.url).origin ||
    request.headers.get('Content-Type')?.split(';')[0] !== 'application/x-www-form-urlencoded') {
    return showForm('請從地圖的意見箱送出。', 403);
  }
  const reader = request.body?.getReader();
  let body = '';
  let size = 0;
  const decoder = new TextDecoder();
  while (reader) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 16000) {
      await reader.cancel();
      return showForm('意見內容太長。', 413);
    }
    body += decoder.decode(value, { stream: true });
  }
  const fields = new URLSearchParams(body + decoder.decode());
  const category = fields.get('category') ?? '';
  const message = fields.get('message')?.trim() ?? '';
  if (!categories.includes(category) || !message || message.length > 1000) {
    return showForm('請選擇類別並輸入 1 到 1000 字。', 400);
  }
  try {
    const entry: Entry = { time: new Date().toISOString(), category, message };
    await redis<number>('LPUSH', key, JSON.stringify(entry));
    return new Response(null, { status: 303, headers: { ...headers, Location: '/feedback?sent' } });
  } catch {
    return showForm('暫時無法儲存，請稍後再試。', 503);
  }
}

