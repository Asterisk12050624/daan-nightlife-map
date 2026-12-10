/**
 * 台北大安・深夜享樂地圖 — Google Maps Platform API 設定範本
 *
 * 使用方式：
 * 1. 複製本檔案並重新命名為 `api/config.js`（該檔案已列入 .gitignore，不會被提交至 Git）。
 * 2. 將 `googleMapsApiKey` 填入你於 Google Cloud Console 申請的 API Key。
 * 3. 若未設定 Key（維持空字串），網站將自動降級使用本地估算引擎與 OSRM，不會產生任何錯誤。
 *
 * 詳情請參閱 `api/API_README.md`。
 */
(function (global) {
  'use strict';

  global.DAAN_API_CONFIG = {
    // 填入你的 Google Maps Platform API Key（請務必於 GCP 設定 HTTP Referrer 限制）
    googleMapsApiKey: '',

    // 語言與地區設定（影響路線文字、公車／捷運路線名稱與地名顯示）
    language: 'zh-TW',
    region: 'TW',

    // 選用設定：單次 API 請求逾時毫秒數（預設 4000ms）
    timeoutMs: 4000,

    // 選用設定：批次查詢時每批目的地上限（Google 單次上限為 25，預設 25）
    batchSize: 25,

    // 選用設定：是否於 console 輸出除錯訊息（預設 false，僅輸出警告）
    debug: false,
  };
})(window);
