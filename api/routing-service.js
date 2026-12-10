/**
 * 台北大安・深夜享樂地圖 — Google Maps Platform 真實交通時間服務層
 *
 * 技術選型（依據 2025–2026 Google Maps Platform 官方文件）：
 * 1. 純前端瀏覽器直接以 fetch 呼叫 Routes REST API 或舊版 Distance Matrix / Directions
 *    Web Service 會遭 CORS 阻擋；因此採用動態載入 Google Maps JavaScript API SDK。
 * 2. 優先使用新一代 Maps JS API `routes` 函式庫（`Route.computeRoutes` /
 *    `RouteMatrix.computeRouteMatrix`），符合 2025–2026 新專案全面改用 Routes API
 *    之官方規範，並透過 `fields` 欄位遮罩控制成本與延遲。
 * 3. 若使用者的 GCP 專案為既有用戶且僅啟用舊版服務，則自動平滑退回至
 *    `DirectionsService` / `DistanceMatrixService`。
 * 4. 若未設定 API Key、於 `file://` 下遭 Referrer 限制、離線、逾時或超額，
 *    所有公開方法一律優雅降級（resolve 為 `source: 'fallback'` 或 `null` / 空 `Map`），
 *    絕不拋出未捕捉例外，確保現有本地估算與 OSRM 路線完全正常運作。
 */
(function (global) {
  'use strict';

  var LOG_PREFIX = '[DaanRouting]';
  var DEFAULT_TIMEOUT_MS = 4000;
  var SDK_LOAD_TIMEOUT_MS = 8000;
  var MAX_DESTINATIONS_PER_BATCH = 25;
  var BATCH_THROTTLE_MS = 150;
  var MAX_CACHE_ENTRIES = 500;
  var TAIPEI_UTC_OFFSET_HOURS = 8;

  var ALL_MODES = ['walking', 'bicycling', 'driving', 'transit'];
  var MODE_TO_GOOGLE = {
    walking: 'WALKING',
    bicycling: 'BICYCLING',
    driving: 'DRIVING',
    transit: 'TRANSIT',
  };

  var state = {
    initialized: false,
    enabled: false,
    authFailed: false,
    apiKey: '',
    language: 'zh-TW',
    region: 'TW',
    timeoutMs: DEFAULT_TIMEOUT_MS,
    batchSize: MAX_DESTINATIONS_PER_BATCH,
    debug: false,
    initPromise: null,
    routesLib: null,
    directionsService: null,
    distanceMatrixService: null,
    preferLegacy: false,
    travelCache: new Map(),
    geometryCache: new Map(),
  };

  /* ========================================================================
     1. 日誌與工具函式
     ======================================================================== */

  function warn(message, detail) {
    if (typeof console !== 'undefined' && console.warn) {
      if (detail !== undefined) {
        console.warn(LOG_PREFIX + ' ' + message, detail);
      } else {
        console.warn(LOG_PREFIX + ' ' + message);
      }
    }
  }

  function debugLog(message, detail) {
    if (!state.debug) return;
    if (typeof console !== 'undefined' && console.info) {
      if (detail !== undefined) {
        console.info(LOG_PREFIX + ' ' + message, detail);
      } else {
        console.info(LOG_PREFIX + ' ' + message);
      }
    }
  }

  function isValidPoint(point) {
    if (!point || typeof point !== 'object') return false;
    if (point.lat === null || point.lat === undefined || point.lat === '') return false;
    if (point.lng === null || point.lng === undefined || point.lng === '') return false;
    var lat = Number(point.lat);
    var lng = Number(point.lng);
    return Number.isFinite(lat) && Number.isFinite(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
  }

  function toLatLngLiteral(point) {
    return {
      lat: Number(point.lat),
      lng: Number(point.lng),
    };
  }

  function round4(num) {
    return Number(num).toFixed(4);
  }

  function normalizeMode(mode) {
    var lower = String(mode || 'walking').toLowerCase();
    return MODE_TO_GOOGLE[lower] ? lower : 'walking';
  }

  function sleep(ms) {
    return new Promise(function (resolve) {
      global.setTimeout(resolve, ms);
    });
  }

  function withTimeout(promise, ms, label) {
    var timerId = null;
    var timeoutPromise = new Promise(function (_resolve, reject) {
      timerId = global.setTimeout(function () {
        reject(new Error('Request timeout after ' + ms + 'ms (' + label + ')'));
      }, ms);
    });

    return Promise.race([promise, timeoutPromise]).then(
      function (result) {
        if (timerId !== null) global.clearTimeout(timerId);
        return result;
      },
      function (err) {
        if (timerId !== null) global.clearTimeout(timerId);
        throw err;
      }
    );
  }

  function cacheSet(map, key, value) {
    if (map.size >= MAX_CACHE_ENTRIES) {
      var oldestKey = map.keys().next().value;
      if (oldestKey !== undefined) {
        map.delete(oldestKey);
      }
    }
    map.set(key, value);
  }

  function formatDurationText(minutes) {
    if (!Number.isFinite(minutes) || minutes < 0) return '--';
    var rounded = Math.max(1, Math.round(minutes));
    if (rounded < 60) {
      return rounded + ' 分鐘';
    }
    var hours = Math.floor(rounded / 60);
    var mins = rounded % 60;
    return mins > 0 ? hours + ' 小時 ' + mins + ' 分鐘' : hours + ' 小時';
  }

  function parseDurationSeconds(rawDuration, durationMillis) {
    if (Number.isFinite(durationMillis) && durationMillis >= 0) {
      return durationMillis / 1000;
    }
    if (typeof rawDuration === 'number' && Number.isFinite(rawDuration)) {
      return rawDuration;
    }
    if (typeof rawDuration === 'string') {
      var match = rawDuration.match(/^(\d+(?:\.\d+)?)s$/);
      if (match) return Number(match[1]);
    }
    if (rawDuration && typeof rawDuration === 'object') {
      if (Number.isFinite(rawDuration.value)) return rawDuration.value;
      if (Number.isFinite(rawDuration.seconds)) return rawDuration.seconds;
    }
    return null;
  }

  /* ========================================================================
     2. 台北深夜出發時間換算（支援 21–28 跨夜小時）
     ======================================================================== */

  /**
   * 取得目前台北時間（UTC+8）之基本欄位，避免受瀏覽器本地時區影響。
   */
  function getTaipeiNowParts(nowDate) {
    var shifted = new Date(nowDate.getTime() + TAIPEI_UTC_OFFSET_HOURS * 3600 * 1000);
    return {
      year: shifted.getUTCFullYear(),
      month: shifted.getUTCMonth(),
      day: shifted.getUTCDate(),
      hour: shifted.getUTCHours(),
      minute: shifted.getUTCMinutes(),
    };
  }

  /**
   * 將跨夜小時數（21–28，例如 24=00:00、25=01:00、28=04:00）換算為
   * 「今晚或明晨」的實際未來 Date 物件，確保 Google API 不會因過去時間拒收。
   */
  function resolveDepartureInfo(departureHour) {
    var now = new Date();
    var tp = getTaipeiNowParts(now);

    var normalizedHour;
    if (
      departureHour !== null &&
      departureHour !== undefined &&
      departureHour !== '' &&
      Number.isFinite(Number(departureHour))
    ) {
      normalizedHour = Math.round(Number(departureHour));
    } else {
      // 未指定時：若目前正值台北深夜（21:00–04:59）採用當下小時，否則預設 23:00
      if (tp.hour >= 21) {
        normalizedHour = tp.hour;
      } else if (tp.hour <= 4) {
        normalizedHour = tp.hour + 24;
      } else {
        normalizedHour = 23;
      }
    }

    var isAfterMidnight = normalizedHour >= 24 || (normalizedHour >= 0 && normalizedHour < 6);
    var targetClockHour = ((normalizedHour % 24) + 24) % 24;

    // 計算台北今日 00:00 對應的 UTC 時間戳
    var taipeiMidnightUtcMs =
      Date.UTC(tp.year, tp.month, tp.day, 0, 0, 0) - TAIPEI_UTC_OFFSET_HOURS * 3600 * 1000;

    var targetMs;
    if (normalizedHour >= 24) {
      // 若目前台北時間已在凌晨（00:00–05:59），24..28 指的是「今天凌晨」；否則為「明天凌晨」
      var dayOffset = tp.hour < 6 ? 0 : 1;
      targetMs = taipeiMidnightUtcMs + (dayOffset * 24 + targetClockHour) * 3600 * 1000;
    } else {
      targetMs = taipeiMidnightUtcMs + targetClockHour * 3600 * 1000;
    }

    // 若目標時刻落在目前所處的同一個小時內，微調為「現在 + 2 分鐘」以反映即時路況與班次
    if (tp.hour === targetClockHour && Math.abs(targetMs - now.getTime()) < 3600 * 1000) {
      targetMs = now.getTime() + 2 * 60 * 1000;
    } else if (targetMs < now.getTime() + 60 * 1000) {
      // Google API 要求 departureTime 不可早於現在；若該時段今日已過，自動推至下一個夜晚
      targetMs += 24 * 3600 * 1000;
    }

    return {
      hourKey: String(normalizedHour),
      normalizedHour: normalizedHour,
      isAfterMidnight: isAfterMidnight,
      departureDate: new Date(targetMs),
    };
  }

  function buildCacheKey(prefix, origin, venue, mode, hourKey) {
    return (
      prefix +
      '|' +
      round4(origin.lat) +
      ',' +
      round4(origin.lng) +
      '->' +
      round4(venue.lat) +
      ',' +
      round4(venue.lng) +
      '|' +
      mode +
      '|' +
      hourKey
    );
  }

  /* ========================================================================
     3. Google Maps JavaScript SDK 動態載入與認證錯誤偵測
     ======================================================================== */

  function installAuthFailureHook() {
    if (global.__daanRoutingAuthHooked) return;
    global.__daanRoutingAuthHooked = true;

    var prevHandler = global.gm_authFailure;
    global.gm_authFailure = function () {
      state.authFailed = true;
      state.enabled = false;
      warn(
        'Google Maps API 驗證失敗（常見原因：API Key 無效、尚未啟用帳單、或 HTTP Referrer 網域未加入白名單，例如使用 file:// 開啟）。已自動降級為本地估算模式。'
      );
      if (typeof prevHandler === 'function') {
        try {
          prevHandler.apply(this, arguments);
        } catch (_err) {
          // 忽略既有 callback 錯誤
        }
      }
    };
  }

  function loadGoogleMapsSdkScript(apiKey, language, region) {
    if (global.google && global.google.maps && typeof global.google.maps.importLibrary === 'function') {
      return Promise.resolve(true);
    }

    return new Promise(function (resolve, reject) {
      var callbackName = '__daanRoutingGmapsInit_' + Date.now();
      var scriptEl = document.createElement('script');
      var settled = false;

      function cleanup() {
        try {
          delete global[callbackName];
        } catch (_e) {
          global[callbackName] = undefined;
        }
      }

      global[callbackName] = function () {
        if (settled) return;
        settled = true;
        cleanup();
        resolve(true);
      };

      scriptEl.async = true;
      scriptEl.defer = true;
      scriptEl.src =
        'https://maps.googleapis.com/maps/api/js' +
        '?key=' +
        encodeURIComponent(apiKey) +
        '&v=weekly' +
        '&language=' +
        encodeURIComponent(language) +
        '&region=' +
        encodeURIComponent(region) +
        '&loading=async' +
        '&callback=' +
        encodeURIComponent(callbackName);

      scriptEl.onerror = function () {
        if (settled) return;
        settled = true;
        cleanup();
        reject(new Error('Failed to load Google Maps JavaScript API script'));
      };

      document.head.appendChild(scriptEl);
    });
  }

  async function init() {
    if (state.initPromise) {
      return state.initPromise;
    }

    state.initPromise = (async function () {
      var cfg = global.DAAN_API_CONFIG || {};
      var apiKey = typeof cfg.googleMapsApiKey === 'string' ? cfg.googleMapsApiKey.trim() : '';

      state.language = typeof cfg.language === 'string' && cfg.language.trim() ? cfg.language.trim() : 'zh-TW';
      state.region = typeof cfg.region === 'string' && cfg.region.trim() ? cfg.region.trim() : 'TW';
      state.timeoutMs =
        Number.isFinite(Number(cfg.timeoutMs)) && Number(cfg.timeoutMs) >= 1000
          ? Number(cfg.timeoutMs)
          : DEFAULT_TIMEOUT_MS;
      state.batchSize =
        Number.isFinite(Number(cfg.batchSize)) && Number(cfg.batchSize) >= 1
          ? Math.min(MAX_DESTINATIONS_PER_BATCH, Math.floor(Number(cfg.batchSize)))
          : MAX_DESTINATIONS_PER_BATCH;
      state.debug = Boolean(cfg.debug);

      if (!apiKey || apiKey === 'YOUR_GOOGLE_MAPS_API_KEY') {
        warn('未設定有效的 window.DAAN_API_CONFIG.googleMapsApiKey，維持本地估算模式。');
        state.initialized = true;
        state.enabled = false;
        return false;
      }

      if (global.location && global.location.protocol === 'file:') {
        warn(
          '偵測到目前以 file:// 協定開啟網頁。若你的 Google API Key 有設定 HTTP Referrer 限制，瀏覽器請求可能會被拒；建議改用本機伺服器（如 http://localhost:8000）。'
        );
      }

      state.apiKey = apiKey;
      installAuthFailureHook();

      try {
        await withTimeout(
          loadGoogleMapsSdkScript(apiKey, state.language, state.region),
          SDK_LOAD_TIMEOUT_MS,
          'loadGoogleMapsSdk'
        );

        if (state.authFailed || !global.google || !global.google.maps) {
          state.initialized = true;
          state.enabled = false;
          return false;
        }

        // 嘗試載入新一代 Maps JS API `routes` 函式庫（Route / RouteMatrix）
        if (typeof global.google.maps.importLibrary === 'function') {
          try {
            state.routesLib = await withTimeout(
              global.google.maps.importLibrary('routes'),
              state.timeoutMs,
              'importLibrary(routes)'
            );
          } catch (libErr) {
            warn('無法載入 Maps JS API routes 函式庫，將嘗試使用相容介面。', libErr);
          }
        }

        // 同時準備相容的 Legacy 服務實例（供既有用戶專案自動退回）
        var DirectionsCtor =
          (state.routesLib && state.routesLib.DirectionsService) ||
          global.google.maps.DirectionsService;
        var DistanceMatrixCtor =
          (state.routesLib && state.routesLib.DistanceMatrixService) ||
          global.google.maps.DistanceMatrixService;

        if (typeof DirectionsCtor === 'function') {
          state.directionsService = new DirectionsCtor();
        }
        if (typeof DistanceMatrixCtor === 'function') {
          state.distanceMatrixService = new DistanceMatrixCtor();
        }

        var hasModernRoutes = Boolean(
          state.routesLib &&
            state.routesLib.Route &&
            typeof state.routesLib.Route.computeRoutes === 'function'
        );
        var hasLegacyServices = Boolean(state.directionsService || state.distanceMatrixService);

        if (!hasModernRoutes && !hasLegacyServices) {
          warn('Google Maps SDK 已載入，但找不到可用的路線服務類別，維持本地估算模式。');
          state.initialized = true;
          state.enabled = false;
          return false;
        }

        state.preferLegacy = !hasModernRoutes;
        state.initialized = true;
        state.enabled = !state.authFailed;

        debugLog(
          '初始化成功，使用引擎：' + (state.preferLegacy ? 'Legacy Directions/DistanceMatrix' : 'Modern Routes Library')
        );
        return state.enabled;
      } catch (err) {
        warn('Google Maps SDK 載入失敗或逾時，已降級為本地估算模式。', err && err.message ? err.message : err);
        state.initialized = true;
        state.enabled = false;
        return false;
      }
    })();

    return state.initPromise;
  }

  function isEnabled() {
    return Boolean(state.enabled && !state.authFailed && state.apiKey);
  }

  /* ========================================================================
     4. 單一交通方式查詢（Modern Routes Library + Legacy Fallback）
     ======================================================================== */

  function extractTransitLinesFromModernRoute(route) {
    var lines = [];
    var seen = new Set();
    var legs = route && Array.isArray(route.legs) ? route.legs : [];
    for (var i = 0; i < legs.length; i++) {
      var steps = Array.isArray(legs[i].steps) ? legs[i].steps : [];
      for (var j = 0; j < steps.length; j++) {
        var td = steps[j].transitDetails;
        var line = td && td.transitLine;
        var label = (line && (line.nameShort || line.shortName || line.name)) || '';
        if (label && !seen.has(label)) {
          seen.add(label);
          lines.push(label);
        }
      }
    }
    return lines;
  }

  function extractTransitLinesFromLegacyLeg(leg) {
    var lines = [];
    var seen = new Set();
    var steps = leg && Array.isArray(leg.steps) ? leg.steps : [];
    for (var i = 0; i < steps.length; i++) {
      var transit = steps[i].transit;
      var line = transit && transit.line;
      var label = (line && (line.short_name || line.name)) || '';
      if (label && !seen.has(label)) {
        seen.add(label);
        lines.push(label);
      }
    }
    return lines;
  }

  function buildUnavailableTransitResult(isAfterMidnight) {
    return {
      minutes: null,
      distanceKm: null,
      text: '無班次',
      lines: [],
      unavailable: true,
      reason: isAfterMidnight
        ? '深夜時段（00:00 後）台北捷運多已收班，目前查無大眾運輸班次，建議改搭計程車、機車或 YouBike'
        : '目前時段查無合適的大眾運輸班次',
    };
  }

  function extractLatLngPathFromModernRoute(route) {
    if (!route) return null;
    var rawPath = route.path;
    if (!Array.isArray(rawPath) || !rawPath.length) {
      if (Array.isArray(route.legs) && route.legs[0] && Array.isArray(route.legs[0].path)) {
        rawPath = route.legs[0].path;
      }
    }
    if (!Array.isArray(rawPath) || rawPath.length < 2) return null;

    var coords = [];
    for (var i = 0; i < rawPath.length; i++) {
      var pt = rawPath[i];
      if (!pt) continue;
      var lat = typeof pt.lat === 'function' ? pt.lat() : Number(pt.lat);
      var lng = typeof pt.lng === 'function' ? pt.lng() : Number(pt.lng);
      if (Number.isFinite(lat) && Number.isFinite(lng)) {
        coords.push([lat, lng]);
      }
    }
    return coords.length >= 2 ? coords : null;
  }

  function extractLatLngPathFromLegacyRoute(route) {
    var overview = route && route.overview_path;
    if (!Array.isArray(overview) || overview.length < 2) return null;
    var coords = [];
    for (var i = 0; i < overview.length; i++) {
      var pt = overview[i];
      if (!pt) continue;
      var lat = typeof pt.lat === 'function' ? pt.lat() : Number(pt.lat);
      var lng = typeof pt.lng === 'function' ? pt.lng() : Number(pt.lng);
      if (Number.isFinite(lat) && Number.isFinite(lng)) {
        coords.push([lat, lng]);
      }
    }
    return coords.length >= 2 ? coords : null;
  }

  async function querySingleModeModern(origin, venue, mode, depInfo, needGeometry) {
    var RouteClass = state.routesLib && state.routesLib.Route;
    if (!RouteClass || typeof RouteClass.computeRoutes !== 'function') {
      throw new Error('Modern Route.computeRoutes unavailable');
    }

    var fields = ['durationMillis', 'distanceMeters'];
    if (mode === 'transit') {
      fields.push('legs');
    }
    if (needGeometry) {
      fields.push('path');
    }

    var request = {
      origin: toLatLngLiteral(origin),
      destination: toLatLngLiteral(venue),
      travelMode: MODE_TO_GOOGLE[mode],
      fields: fields,
    };

    if (mode === 'driving') {
      request.departureTime = depInfo.departureDate;
      request.routingPreference = 'TRAFFIC_AWARE';
    } else if (mode === 'transit') {
      request.departureTime = depInfo.departureDate;
    }

    var res = await withTimeout(
      RouteClass.computeRoutes(request),
      state.timeoutMs,
      'Route.computeRoutes:' + mode
    );

    var routes = res && Array.isArray(res.routes) ? res.routes : [];
    if (!routes.length) {
      if (mode === 'transit') {
        return {
          modeResult: buildUnavailableTransitResult(depInfo.isAfterMidnight),
          geometry: null,
        };
      }
      return { modeResult: null, geometry: null };
    }

    var route = routes[0];
    var durationSec = parseDurationSeconds(route.duration, route.durationMillis);
    var distanceMeters = Number(route.distanceMeters);
    var geometry = needGeometry ? extractLatLngPathFromModernRoute(route) : null;

    if (durationSec === null) {
      if (mode === 'transit') {
        return {
          modeResult: buildUnavailableTransitResult(depInfo.isAfterMidnight),
          geometry: null,
        };
      }
      return { modeResult: null, geometry: geometry };
    }

    var minutes = Math.max(1, Math.round(durationSec / 60));
    var distanceKm = Number.isFinite(distanceMeters) ? Number((distanceMeters / 1000).toFixed(2)) : null;

    var modeResult = {
      minutes: minutes,
      distanceKm: distanceKm,
      text: formatDurationText(minutes),
    };

    if (mode === 'driving') {
      modeResult.inTraffic = true;
    }

    if (mode === 'transit') {
      var lines = extractTransitLinesFromModernRoute(route);
      if (depInfo.isAfterMidnight && lines.length === 0) {
        return {
          modeResult: buildUnavailableTransitResult(true),
          geometry: geometry,
        };
      }
      modeResult.lines = lines;
      modeResult.unavailable = false;
    }

    return { modeResult: modeResult, geometry: geometry };
  }

  async function querySingleModeLegacy(origin, venue, mode, depInfo, needGeometry) {
    if (!state.directionsService) {
      throw new Error('Legacy DirectionsService unavailable');
    }

    var request = {
      origin: toLatLngLiteral(origin),
      destination: toLatLngLiteral(venue),
      travelMode: MODE_TO_GOOGLE[mode],
      region: state.region,
    };

    if (mode === 'driving') {
      request.drivingOptions = {
        departureTime: depInfo.departureDate,
        trafficModel: 'bestguess',
      };
    } else if (mode === 'transit') {
      request.transitOptions = {
        departureTime: depInfo.departureDate,
      };
    }

    var res = await withTimeout(
      new Promise(function (resolve, reject) {
        state.directionsService.route(request, function (result, status) {
          if (status === 'OK' || status === 'ZERO_RESULTS') {
            resolve({ result: result, status: status });
          } else {
            reject(new Error('DirectionsService status: ' + status));
          }
        });
      }),
      state.timeoutMs,
      'DirectionsService.route:' + mode
    );

    if (res.status === 'ZERO_RESULTS' || !res.result || !res.result.routes || !res.result.routes.length) {
      if (mode === 'transit') {
        return {
          modeResult: buildUnavailableTransitResult(depInfo.isAfterMidnight),
          geometry: null,
        };
      }
      return { modeResult: null, geometry: null };
    }

    var route = res.result.routes[0];
    var leg = route.legs && route.legs[0];
    if (!leg) {
      return { modeResult: null, geometry: null };
    }

    var hasTrafficDuration = Boolean(mode === 'driving' && leg.duration_in_traffic && Number.isFinite(leg.duration_in_traffic.value));
    var durationSec = hasTrafficDuration
      ? leg.duration_in_traffic.value
      : leg.duration && Number.isFinite(leg.duration.value)
      ? leg.duration.value
      : null;

    if (durationSec === null) {
      return { modeResult: null, geometry: null };
    }

    var minutes = Math.max(1, Math.round(durationSec / 60));
    var distanceKm =
      leg.distance && Number.isFinite(leg.distance.value)
        ? Number((leg.distance.value / 1000).toFixed(2))
        : null;
    var geometry = needGeometry ? extractLatLngPathFromLegacyRoute(route) : null;

    var modeResult = {
      minutes: minutes,
      distanceKm: distanceKm,
      text: (hasTrafficDuration ? leg.duration_in_traffic.text : leg.duration && leg.duration.text) || formatDurationText(minutes),
    };

    if (mode === 'driving') {
      modeResult.inTraffic = hasTrafficDuration;
    }

    if (mode === 'transit') {
      var lines = extractTransitLinesFromLegacyLeg(leg);
      if (depInfo.isAfterMidnight && lines.length === 0) {
        return {
          modeResult: buildUnavailableTransitResult(true),
          geometry: geometry,
        };
      }
      modeResult.lines = lines;
      modeResult.unavailable = false;
    }

    return { modeResult: modeResult, geometry: geometry };
  }

  async function querySingleModeWithFallback(origin, venue, mode, depInfo, needGeometry) {
    if (!state.preferLegacy && state.routesLib && state.routesLib.Route) {
      try {
        return await querySingleModeModern(origin, venue, mode, depInfo, needGeometry);
      } catch (modernErr) {
        var msg = modernErr && modernErr.message ? modernErr.message : String(modernErr);
        // 若 Routes API 未啟用或遭拒，且舊版服務存在，切換並重試一次
        if (state.directionsService && /not activated|not enabled|PERMISSION_DENIED|unavailable/i.test(msg)) {
          warn('Routes API 無法使用，自動嘗試相容舊版 DirectionsService。', msg);
          state.preferLegacy = true;
          return await querySingleModeLegacy(origin, venue, mode, depInfo, needGeometry);
        }
        throw modernErr;
      }
    }
    return await querySingleModeLegacy(origin, venue, mode, depInfo, needGeometry);
  }

  /* ========================================================================
     5. 公開方法：getTravelTimes / getRouteGeometry / getBatchTravelTimes
     ======================================================================== */

  function buildEmptyFallbackResult() {
    return {
      source: 'fallback',
      modes: {
        walking: null,
        bicycling: null,
        driving: null,
        transit: null,
      },
    };
  }

  /**
   * 取得起點至單一場所的多交通方式真實時間。
   * 任何錯誤皆優雅回傳 { source: 'fallback', modes: ... }，不拋出例外。
   */
  async function getTravelTimes(origin, venue, options) {
    if (!isEnabled() || !isValidPoint(origin) || !isValidPoint(venue)) {
      return buildEmptyFallbackResult();
    }

    var opts = options && typeof options === 'object' ? options : {};
    var depInfo = resolveDepartureInfo(opts.departureHour);
    var requestedModes =
      Array.isArray(opts.modes) && opts.modes.length
        ? opts.modes.map(normalizeMode)
        : ALL_MODES;

    var resultModes = {
      walking: null,
      bicycling: null,
      driving: null,
      transit: null,
    };

    var anyGoogleSuccess = false;

    await Promise.all(
      requestedModes.map(async function (mode) {
        var cacheKey = buildCacheKey('tt', origin, venue, mode, depInfo.hourKey);
        if (state.travelCache.has(cacheKey)) {
          var cached = state.travelCache.get(cacheKey);
          resultModes[mode] = cached;
          if (cached !== null) anyGoogleSuccess = true;
          return;
        }

        try {
          var queried = await querySingleModeWithFallback(origin, venue, mode, depInfo, false);
          if (queried && queried.modeResult) {
            cacheSet(state.travelCache, cacheKey, queried.modeResult);
            resultModes[mode] = queried.modeResult;
            anyGoogleSuccess = true;
          }
        } catch (err) {
          warn(
            '取得 ' + mode + ' 交通時間失敗（' + (venue.name || venue.id || 'venue') + '），此模式將降級估算。',
            err && err.message ? err.message : err
          );
        }
      })
    );

    if (!anyGoogleSuccess) {
      return buildEmptyFallbackResult();
    }

    return {
      source: 'google',
      modes: resultModes,
    };
  }

  /**
   * 取得起點至單一場所的真實道路折線座標（Leaflet 格式：Array<[lat, lng]>）。
   * 失敗或未啟用時回傳 null，不拋出例外。
   */
  async function getRouteGeometry(origin, venue, mode, options) {
    if (!isEnabled() || !isValidPoint(origin) || !isValidPoint(venue)) {
      return null;
    }

    var normalizedMode = normalizeMode(mode);
    var opts = options && typeof options === 'object' ? options : {};
    var depInfo = resolveDepartureInfo(opts.departureHour);
    var geomKey = buildCacheKey('geom', origin, venue, normalizedMode, depInfo.hourKey);

    if (state.geometryCache.has(geomKey)) {
      return state.geometryCache.get(geomKey);
    }

    try {
      var queried = await querySingleModeWithFallback(origin, venue, normalizedMode, depInfo, true);
      if (queried && queried.modeResult) {
        var ttKey = buildCacheKey('tt', origin, venue, normalizedMode, depInfo.hourKey);
        if (!state.travelCache.has(ttKey)) {
          cacheSet(state.travelCache, ttKey, queried.modeResult);
        }
      }
      if (queried && Array.isArray(queried.geometry) && queried.geometry.length >= 2) {
        cacheSet(state.geometryCache, geomKey, queried.geometry);
        return queried.geometry;
      }
      return null;
    } catch (err) {
      warn(
        '取得路線幾何失敗（' + normalizedMode + '），將退回既有路線繪製。',
        err && err.message ? err.message : err
      );
      return null;
    }
  }

  /**
   * 批次查詢單一批次（<= 25 個目的地）之交通時間與距離。
   */
  async function queryBatchModern(origin, batchVenues, mode, depInfo) {
    var RouteMatrixClass = state.routesLib && state.routesLib.RouteMatrix;
    if (!RouteMatrixClass || typeof RouteMatrixClass.computeRouteMatrix !== 'function') {
      throw new Error('Modern RouteMatrix.computeRouteMatrix unavailable');
    }

    var request = {
      origins: [toLatLngLiteral(origin)],
      destinations: batchVenues.map(toLatLngLiteral),
      travelMode: MODE_TO_GOOGLE[mode],
      fields: ['durationMillis', 'distanceMeters', 'condition'],
    };

    if (mode === 'driving') {
      request.departureTime = depInfo.departureDate;
      request.routingPreference = 'TRAFFIC_AWARE';
    } else if (mode === 'transit') {
      request.departureTime = depInfo.departureDate;
    }

    var res = await withTimeout(
      RouteMatrixClass.computeRouteMatrix(request),
      state.timeoutMs,
      'RouteMatrix.computeRouteMatrix:' + mode
    );

    var row = res && res.matrix && Array.isArray(res.matrix.rows) ? res.matrix.rows[0] : null;
    var items = row && Array.isArray(row.items) ? row.items : [];
    var parsed = [];

    for (var i = 0; i < batchVenues.length; i++) {
      var item = items[i];
      if (!item || (item.condition && item.condition !== 'ROUTE_EXISTS')) {
        parsed.push(null);
        continue;
      }
      var durationSec = parseDurationSeconds(item.duration, item.durationMillis);
      var distMeters = Number(item.distanceMeters);
      if (durationSec === null) {
        parsed.push(null);
        continue;
      }
      parsed.push({
        minutes: Math.max(1, Math.round(durationSec / 60)),
        distanceKm: Number.isFinite(distMeters) ? Number((distMeters / 1000).toFixed(2)) : null,
      });
    }
    return parsed;
  }

  async function queryBatchLegacy(origin, batchVenues, mode, depInfo) {
    if (!state.distanceMatrixService) {
      throw new Error('Legacy DistanceMatrixService unavailable');
    }

    var request = {
      origins: [toLatLngLiteral(origin)],
      destinations: batchVenues.map(toLatLngLiteral),
      travelMode: MODE_TO_GOOGLE[mode],
      region: state.region,
    };

    if (mode === 'driving') {
      request.drivingOptions = {
        departureTime: depInfo.departureDate,
        trafficModel: 'bestguess',
      };
    } else if (mode === 'transit') {
      request.transitOptions = {
        departureTime: depInfo.departureDate,
      };
    }

    var res = await withTimeout(
      new Promise(function (resolve, reject) {
        state.distanceMatrixService.getDistanceMatrix(request, function (response, status) {
          if (status === 'OK') {
            resolve(response);
          } else {
            reject(new Error('DistanceMatrixService status: ' + status));
          }
        });
      }),
      state.timeoutMs,
      'DistanceMatrixService:' + mode
    );

    var row = res && Array.isArray(res.rows) ? res.rows[0] : null;
    var elements = row && Array.isArray(row.elements) ? row.elements : [];
    var parsed = [];

    for (var i = 0; i < batchVenues.length; i++) {
      var el = elements[i];
      if (!el || el.status !== 'OK') {
        parsed.push(null);
        continue;
      }
      var hasTraffic = Boolean(mode === 'driving' && el.duration_in_traffic && Number.isFinite(el.duration_in_traffic.value));
      var durationSec = hasTraffic
        ? el.duration_in_traffic.value
        : el.duration && Number.isFinite(el.duration.value)
        ? el.duration.value
        : null;
      var distMeters = el.distance && Number.isFinite(el.distance.value) ? el.distance.value : null;

      if (durationSec === null) {
        parsed.push(null);
        continue;
      }
      parsed.push({
        minutes: Math.max(1, Math.round(durationSec / 60)),
        distanceKm: distMeters !== null ? Number((distMeters / 1000).toFixed(2)) : null,
      });
    }
    return parsed;
  }

  /**
   * 批次取得多個場所於指定交通方式的到達時間（供清單依交通時間排序用）。
   * 自動分批（每批 <= 25 個目的地）並節流，失敗時回傳已取得之部分結果或空 Map。
   */
  async function getBatchTravelTimes(origin, venues, mode, options) {
    var resultMap = new Map();
    if (!isEnabled() || !isValidPoint(origin) || !Array.isArray(venues) || !venues.length) {
      return resultMap;
    }

    var normalizedMode = normalizeMode(mode);
    var opts = options && typeof options === 'object' ? options : {};
    var depInfo = resolveDepartureInfo(opts.departureHour);

    var uncachedVenues = [];
    for (var i = 0; i < venues.length; i++) {
      var v = venues[i];
      if (!v || v.id === undefined || !isValidPoint(v)) continue;
      var cacheKey = buildCacheKey('tt', origin, v, normalizedMode, depInfo.hourKey);
      if (state.travelCache.has(cacheKey)) {
        var cached = state.travelCache.get(cacheKey);
        if (cached && Number.isFinite(cached.minutes)) {
          resultMap.set(v.id, {
            minutes: cached.minutes,
            distanceKm: cached.distanceKm,
          });
        }
      } else {
        uncachedVenues.push(v);
      }
    }

    if (!uncachedVenues.length) {
      return resultMap;
    }

    var batchSize = Math.max(1, Math.min(MAX_DESTINATIONS_PER_BATCH, state.batchSize));

    for (var start = 0; start < uncachedVenues.length; start += batchSize) {
      if (state.authFailed) break;
      var batch = uncachedVenues.slice(start, start + batchSize);

      try {
        var batchEntries;
        if (!state.preferLegacy && state.routesLib && state.routesLib.RouteMatrix) {
          try {
            batchEntries = await queryBatchModern(origin, batch, normalizedMode, depInfo);
          } catch (modernErr) {
            var msg = modernErr && modernErr.message ? modernErr.message : String(modernErr);
            if (state.distanceMatrixService && /not activated|not enabled|PERMISSION_DENIED|unavailable/i.test(msg)) {
              warn('RouteMatrix API 無法使用，自動切換至相容舊版 DistanceMatrixService。', msg);
              state.preferLegacy = true;
              batchEntries = await queryBatchLegacy(origin, batch, normalizedMode, depInfo);
            } else {
              throw modernErr;
            }
          }
        } else {
          batchEntries = await queryBatchLegacy(origin, batch, normalizedMode, depInfo);
        }

        for (var j = 0; j < batch.length; j++) {
          var item = batchEntries[j];
          var targetVenue = batch[j];
          if (item && Number.isFinite(item.minutes)) {
            resultMap.set(targetVenue.id, item);
            var key = buildCacheKey('tt', origin, targetVenue, normalizedMode, depInfo.hourKey);
            var cachedEntry = {
              minutes: item.minutes,
              distanceKm: item.distanceKm,
              text: formatDurationText(item.minutes),
            };
            if (normalizedMode === 'driving') {
              cachedEntry.inTraffic = true;
            }
            cacheSet(state.travelCache, key, cachedEntry);
          }
        }
      } catch (err) {
        warn(
          '批次交通時間查詢失敗（第 ' + (Math.floor(start / batchSize) + 1) + ' 批，mode=' + normalizedMode + '），其餘項目將維持本地估算。',
          err && err.message ? err.message : err
        );
      }

      if (start + batchSize < uncachedVenues.length) {
        await sleep(BATCH_THROTTLE_MS);
      }
    }

    return resultMap;
  }

  function clearCache() {
    state.travelCache.clear();
    state.geometryCache.clear();
  }

  /* ========================================================================
     6. 掛載全域介面 window.DaanRouting
     ======================================================================== */

  global.DaanRouting = {
    isEnabled: isEnabled,
    init: init,
    getTravelTimes: getTravelTimes,
    getRouteGeometry: getRouteGeometry,
    getBatchTravelTimes: getBatchTravelTimes,
    clearCache: clearCache,
  };
})(window);
