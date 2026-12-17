/**
 * 台北大安・深夜享樂地圖 (Daan After-Hours Map)
 * 核心互動邏輯：Leaflet 深夜地圖、21:00–04:00 營業判斷、三種起點定位與四種交通工具耗時比較引擎
 */
(function () {
  'use strict';

  /* ========================================================================
     1. 常數、分類設定與後備預設起點
     ======================================================================== */

  const DAAN_CENTER = [25.0330, 121.5435];
  const DEFAULT_ZOOM = 14;
  const DAAN_GRID_DETOUR_FACTOR = 1.28; // 大安區棋盤式幹道折線距離係數

  // 100% 免 API Key、相容 file:// 與 localhost 之多層備援底圖圖磚
  const TILE_PROVIDERS = [
    {
      id: 'nlsc-emap',
      label: '國土測繪中心臺灣通用電子地圖',
      url: 'https://wmts.nlsc.gov.tw/wmts/EMAP/default/GoogleMapsCompatible/{z}/{y}/{x}',
      options: {
        maxZoom: 19,
        attribution:
          '&copy; <a href="https://maps.nlsc.gov.tw/" target="_blank" rel="noopener">內政部國土測繪中心 (NLSC)</a>',
        className: 'daan-basemap-tiles',
      },
    },
    {
      id: 'esri-world-street',
      label: 'Esri World Street Map',
      url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
      options: {
        maxZoom: 19,
        attribution: 'Tiles &copy; Esri',
        className: 'daan-basemap-tiles',
      },
    },
    {
      id: 'osm-standard',
      label: 'OpenStreetMap',
      url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
      options: {
        maxZoom: 19,
        referrerPolicy: 'no-referrer-when-downgrade',
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>',
        className: 'daan-basemap-tiles',
      },
    },
  ];

  const BASEMAP_MODES = {
    dark: {
      toggleLabel: 'light',
    },
    light: {
      toggleLabel: 'dark',
    },
  };

  const TILE_ERROR_FALLBACK_THRESHOLD = 4;

  const CATEGORY_META = {
    supper: {
      key: 'supper',
      label: '宵夜',
      color: '#FF9F43',
      highlightLabel: '招牌必點',
    },
    bar: {
      key: 'bar',
      label: '酒吧',
      color: '#E84393',
      highlightLabel: '微醺亮點',
    },
    ktv: {
      key: 'ktv',
      label: 'KTV',
      color: '#00D2D3',
      highlightLabel: '歡唱特色',
    },
  };

  // 當 window.DAAN_PRESET_ORIGINS 尚未載入時使用的安全後備大安區捷運站點
  const FALLBACK_PRESET_ORIGINS = [
    { id: 'zhongxiao-fuxing', name: '捷運忠孝復興站（東區SOGO）', lat: 25.0416, lng: 121.5438, note: '板南線／文湖線交會' },
    { id: 'zhongxiao-dunhua', name: '捷運忠孝敦化站（東區商圈）', lat: 25.0415, lng: 121.5511, note: '東區酒吧一級戰區' },
    { id: 'sun-yat-sen', name: '捷運國父紀念館站（延吉街口）', lat: 25.0413, lng: 121.5576, note: '延吉街／市民大道宵夜圈' },
    { id: 'daan-station', name: '捷運大安站（信義復興口）', lat: 25.0330, lng: 121.5435, note: '大安區核心雙捷運交會' },
    { id: 'xinyi-anhe', name: '捷運信義安和站（通化夜市口）', lat: 25.0331, lng: 121.5527, note: '安和路酒吧／臨江街夜市' },
    { id: 'technology-bldg', name: '捷運科技大樓站（復興南路）', lat: 25.0261, lng: 121.5436, note: '清粥小菜一條街／台大後門' },
    { id: 'dongmen', name: '捷運東門站（永康街口）', lat: 25.0339, lng: 121.5287, note: '永康商圈／金山南路' },
    { id: 'taipower-shida', name: '捷運台電大樓站（師大夜市口）', lat: 25.0207, lng: 121.5282, note: '師大路／羅斯福路生活圈' },
  ];

  /* ========================================================================
     2. 應用狀態 (Single Source of State)
     ======================================================================== */

  const state = {
    venues: [],
    presets: [],
    dataLoaded: false,

    // 起點與使用者即時定位追蹤狀態
    origin: {
      id: 'zhongxiao-fuxing',
      name: '捷運忠孝復興站（東區SOGO）',
      lat: 25.0416,
      lng: 121.5438,
      source: 'preset', // 'preset' | 'gps' | 'ip' | 'map-pin'
      accuracy: null, // GPS 精準度半徑 (公尺)
    },
    lastUserLocation: null, // { lat, lng, accuracy, source, name }
    geoWatchId: null,
    bestGeoAccuracy: Infinity,
    userPannedMap: false,
    isPickingOrigin: false,

    // 篩選與排序狀態
    category: 'all', // 'all' | 'supper' | 'bar' | 'ktv'
    keyword: '',
    timeMode: 'any', // 'any' | 'hour'
    selectedHour: 23, // 21 ~ 28 (代表 21:00 ~ 04:00)
    sortBy: 'distance', // 'distance' | 'rating' | 'late'

    // 選取場所與路線狀態（支援 Google 實時路況 → OSRM 實時路網 → 本地估算三層降級）
    selectedVenueId: null,
    activeTravelMode: 'driving', // 'walking' | 'bicycling' | 'driving' | 'transit'
    googleRoutingReady: false,
    activeRouteSource: 'local', // 'google' | 'osrm' | 'local'
    activeRoutingOverride: null, // { source: 'google'|'osrm', modes?, roadKm? }
    routeRequestSeq: 0,
    lastStationRouteRequestAt: 0,
    osrmRouteCache: new Map(),
    osrmAbortCtrl: null,

    // 清單 Google 批次交通時間快取（僅於使用者明確同步時啟用，節省 API 配額）
    batchTravelMap: new Map(),
    batchMeta: null, // { originKey, mode, departureHour }
    batchSyncOptIn: false,
    batchSyncInFlight: false,
    batchRequestSeq: 0,
    batchOriginTimer: null,

    // 地圖實例與圖層
    basemapMode: 'dark', // 'dark' | 'light'
    tileProviderIndex: 0,
    nlscTileFailed: false,
    autoSwitchedForOverseas: false,
    map: null,
    tileLayer: null,
    originMarker: null,
    originAccuracyCircle: null,
    markersLayer: null,
    markerMap: new Map(),
    routeLayerGroup: null,
    youBikeLayer: null,
    youBikeVisible: false,
    youBikeRequest: null,
  };

  /* ========================================================================
     3. DOM 節點快取與安全跳脫工具
     ======================================================================== */

  const dom = {};
  const { t, stationName, metroLine, metroDirection, venueText } = window.DaanLanguage;

  function cacheDom() {
    dom.liveClockText = document.getElementById('liveClockText');
    dom.currentOriginName = document.getElementById('currentOriginName');
    dom.currentOriginCoords = document.getElementById('currentOriginCoords');
    dom.btnLocateMe = document.getElementById('btnLocateMe');
    dom.btnLocateMeLabel = document.getElementById('btnLocateMeLabel');
    dom.btnPickOnMap = document.getElementById('btnPickOnMap');
    dom.btnPickOnMapLabel = document.getElementById('btnPickOnMapLabel');
    dom.presetOriginSelect = document.getElementById('presetOriginSelect');
    dom.originStatusMsg = document.getElementById('originStatusMsg');

    dom.searchInput = document.getElementById('searchInput');
    dom.btnClearSearch = document.getElementById('btnClearSearch');
    dom.categoryPills = document.getElementById('categoryPills');
    dom.countAll = document.getElementById('countAll');
    dom.countSupper = document.getElementById('countSupper');
    dom.countBar = document.getElementById('countBar');
    dom.countKtv = document.getElementById('countKtv');

    dom.timeCurrentBadge = document.getElementById('timeCurrentBadge');
    dom.btnAnyTime = document.getElementById('btnAnyTime');
    dom.btnNowTime = document.getElementById('btnNowTime');
    dom.timeSliderWrap = document.getElementById('timeSliderWrap');
    dom.timeRangeInput = document.getElementById('timeRangeInput');
    dom.timeTicks = document.getElementById('timeTicks');
    dom.sidebarMrtNotice = document.getElementById('sidebarMrtNotice');

    dom.resultCountNum = document.getElementById('resultCountNum');
    dom.sortSelect = document.getElementById('sortSelect');
    dom.googleSyncBar = document.getElementById('googleSyncBar');
    dom.googleSyncStatus = document.getElementById('googleSyncStatus');
    dom.btnSyncGoogleBatch = document.getElementById('btnSyncGoogleBatch');
    dom.venueListContainer = document.getElementById('venueListContainer');

    dom.mapCanvas = document.getElementById('nightlifeMap');
    dom.mapPickBanner = document.getElementById('mapPickBanner');
    dom.btnCancelPick = document.getElementById('btnCancelPick');
    dom.btnFocusMyLocation = document.getElementById('btnFocusMyLocation');
    dom.btnToggleBasemap = document.getElementById('btnToggleBasemap');
    dom.basemapLabel = document.getElementById('basemapLabel');
    dom.btnResetView = document.getElementById('btnResetView');
    dom.btnFitBounds = document.getElementById('btnFitBounds');
    dom.btnYouBike = document.getElementById('btnYouBike');
    dom.youBikeStatus = document.getElementById('youBikeStatus');
    dom.youBikeLegend = document.getElementById('youBikeLegend');

    dom.detailSheet = document.getElementById('detailSheet');
    dom.btnCloseDetail = document.getElementById('btnCloseDetail');
    dom.detailContent = document.getElementById('detailContent');

    dom.mobileCountBadge = document.getElementById('mobileCountBadge');
    dom.toastContainer = document.getElementById('toastContainer');

    dom.geoConsentDialog = document.getElementById('geoConsentDialog');
    dom.geoConsentContextHint = document.getElementById('geoConsentContextHint');
    dom.btnGeoConsentAccept = document.getElementById('btnGeoConsentAccept');
    dom.btnGeoConsentDecline = document.getElementById('btnGeoConsentDecline');
  }

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(message, durationMs = 3200) {
    if (!dom.toastContainer) return;
    const el = document.createElement('div');
    el.className = 'toast-msg';
    el.textContent = message;
    dom.toastContainer.appendChild(el);
    window.setTimeout(() => {
      el.remove();
    }, durationMs);
  }

  function setOriginStatus(message, isWarn = false) {
    if (!dom.originStatusMsg) return;
    if (!message) {
      dom.originStatusMsg.hidden = true;
      dom.originStatusMsg.textContent = '';
      dom.originStatusMsg.classList.remove('is-warn');
      return;
    }
    dom.originStatusMsg.hidden = false;
    dom.originStatusMsg.textContent = message;
    dom.originStatusMsg.classList.toggle('is-warn', Boolean(isWarn));
  }

  /* ========================================================================
     4. 資料契約正規化與安全防呆
     ======================================================================== */

  function normalizePresetOrigins(rawPresets) {
    let list = [];
    if (Array.isArray(rawPresets)) {
      list = rawPresets;
    } else if (rawPresets && typeof rawPresets === 'object') {
      list = Object.entries(rawPresets).map(([key, val]) => ({
        id: key,
        ...(val && typeof val === 'object' ? val : {}),
      }));
    }

    const normalized = list
      .map((item, idx) => {
        if (!item || typeof item !== 'object') return null;
        const lat = Number(item.lat ?? item.latitude);
        const lng = Number(item.lng ?? item.lon ?? item.longitude);
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
        return {
          id: String(item.id ?? `preset-${idx}`),
          name: String(item.name ?? item.label ?? item.title ?? `預設起點 ${idx + 1}`),
          lat,
          lng,
          note: String(item.note ?? item.line ?? item.area ?? item.description ?? ''),
        };
      })
      .filter(Boolean);

    return normalized.length > 0 ? normalized : FALLBACK_PRESET_ORIGINS;
  }

  function formatPriceLevel(rawPrice) {
    if (rawPrice === null || rawPrice === undefined || rawPrice === '') return '$$';
    if (typeof rawPrice === 'number' && Number.isFinite(rawPrice)) {
      const count = Math.min(4, Math.max(1, Math.round(rawPrice)));
      return '$'.repeat(count);
    }
    const str = String(rawPrice).trim();
    if (/^[1-4]$/.test(str)) {
      return '$'.repeat(Number(str));
    }
    return str;
  }

  function formatHourLabel(hourNum) {
    const normalized = ((Math.round(hourNum) % 24) + 24) % 24;
    return `${String(normalized).padStart(2, '0')}:00`;
  }

  function buildFallbackMapsPlaceUrl(name, address, lat, lng) {
    const query = encodeURIComponent(`${name} ${address || '台北市大安區'}`.trim());
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      return `https://www.google.com/maps/search/?api=1&query=${query}`;
    }
    return `https://www.google.com/maps/search/?api=1&query=${query}`;
  }

  function normalizeVenues(rawVenues) {
    if (!Array.isArray(rawVenues)) return [];

    return rawVenues
      .map((item, idx) => {
        if (!item || typeof item !== 'object') return null;
        const lat = Number(item.lat ?? item.latitude);
        const lng = Number(item.lng ?? item.lon ?? item.longitude);
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;

        const rawCat = String(item.category ?? 'supper').toLowerCase().trim();
        const category = CATEGORY_META[rawCat] ? rawCat : 'supper';
        const is24Hours = Boolean(item.is24Hours);
        const openHour = Number.isFinite(Number(item.openHour)) ? Number(item.openHour) : 21;
        const closeHour = Number.isFinite(Number(item.closeHour)) ? Number(item.closeHour) : 26;

        let tags = [];
        if (Array.isArray(item.tags)) {
          tags = item.tags.map((t) => String(t).trim()).filter(Boolean);
        } else if (typeof item.tags === 'string') {
          tags = item.tags.split(/[、,，/]+/).map((t) => t.trim()).filter(Boolean);
        }

        const name = String(item.name ?? `大安深夜場所 ${idx + 1}`);
        const address = String(item.address ?? '台北市大安區');

        return {
          id: String(item.id ?? `venue-${idx + 1}`),
          name,
          category,
          subCategory: String(item.subCategory ?? CATEGORY_META[category].label),
          area: String(item.area ?? '大安區'),
          address,
          lat,
          lng,
          openHour,
          closeHour,
          is24Hours,
          hoursText: String(
            item.hoursText ??
              (is24Hours ? '24 小時營業' : `${formatHourLabel(openHour)} – ${formatHourLabel(closeHour)}`)
          ),
          priceLevel: formatPriceLevel(item.priceLevel),
          rating: Number.isFinite(Number(item.rating)) ? Number(item.rating) : 4.4,
          tags,
          description: String(item.description ?? ''),
          highlight: String(item.highlight ?? ''),
          googleMapsUrl:
            item.googleMapsUrl && /^https?:\/\//i.test(String(item.googleMapsUrl))
              ? String(item.googleMapsUrl)
              : buildFallbackMapsPlaceUrl(name, address, lat, lng),
        };
      })
      .filter(Boolean);
  }

  /* ========================================================================
     5. 時間判斷 (21:00 – 04:00 跨日營業邏輯) 與台北即時時鐘
     ======================================================================== */

  /**
   * 判斷場所在指定深夜時段 (21 ~ 28，對應 21:00 ~ 04:00) 是否營業中
   */
  function evaluateVenueOpenState(venue, selectedHour) {
    if (venue.is24Hours === true) {
      return { isOpen: true, isClosingSoon: false, badgeText: t('allDay') };
    }

    const openH = venue.openHour;
    let closeH = venue.closeHour;

    // 防禦性跨日正規化：若資料將凌晨 02:00 記為 2 而非 26，自動補 +24
    if (closeH <= 12 && closeH <= openH) {
      closeH += 24;
    }

    let isOpen = openH <= selectedHour && selectedHour < closeH;

    // 若店家凌晨才開門（例如 01:00–05:00 且記為 1–5）
    if (!isOpen && openH < 12 && venue.closeHour <= 12 && selectedHour >= 24) {
      const postMidnightHour = selectedHour - 24;
      isOpen = openH <= postMidnightHour && postMidnightHour < venue.closeHour;
      if (isOpen) {
        const remain = venue.closeHour - postMidnightHour;
        return {
          isOpen: true,
          isClosingSoon: remain <= 1,
          badgeText: remain <= 1 ? t('closing') : t('open'),
        };
      }
    }

    if (!isOpen) {
      return { isOpen: false, isClosingSoon: false, badgeText: t('closed') };
    }

    const hoursRemaining = closeH - selectedHour;
    const isClosingSoon = hoursRemaining > 0 && hoursRemaining <= 1;

    return {
      isOpen: true,
      isClosingSoon,
      badgeText: isClosingSoon ? `${t('closing')} (${formatHourLabel(closeH)})` : t('open'),
    };
  }

  /**
   * 取得目前台北時間對應的深夜小時值（若在 00:00~04:59 轉為 24~28）
   */
  function getCurrentTaipeiClock() {
    try {
      const fmt = new Intl.DateTimeFormat('zh-TW', {
        timeZone: 'Asia/Taipei',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });
      const parts = fmt.formatToParts(new Date());
      const hh = Number(parts.find((p) => p.type === 'hour')?.value ?? new Date().getHours());
      const mm = parts.find((p) => p.type === 'minute')?.value ?? '00';
      const nightHour = hh < 5 ? hh + 24 : hh;
      return {
        text: `${String(hh % 24).padStart(2, '0')}:${mm}`,
        rawHour: hh % 24,
        nightHour,
      };
    } catch (_err) {
      const now = new Date();
      const hh = now.getHours();
      const mm = String(now.getMinutes()).padStart(2, '0');
      return {
        text: `${String(hh).padStart(2, '0')}:${mm}`,
        rawHour: hh,
        nightHour: hh < 5 ? hh + 24 : hh,
      };
    }
  }

  function updateLiveClock() {
    const clock = getCurrentTaipeiClock();
    if (dom.liveClockText) {
      dom.liveClockText.textContent = `台北 ${clock.text}`;
    }
  }

  /* ========================================================================
     6. 距離與四種交通工具到達時間引擎 (Haversine × 1.28 棋盤折線 ＋ 車資/步數/收班邏輯)
     ======================================================================== */

  function haversineKm(lat1, lng1, lat2, lng2) {
    const R = 6371;
    const toRad = (deg) => (deg * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  function estimateTaipeiTaxiFare(roadKm, effectiveHour) {
    // 台北市計程車費率參考：起跳 1.25km NT$85（23:00–06:00 夜間加成 +NT$20 = NT$105），續跳每 200m NT$5 ＋ 停等緩衝
    const isNightSurcharge = effectiveHour >= 23 || effectiveHour < 6;
    const baseFare = isNightSurcharge ? 105 : 85;
    const extraKm = Math.max(0, roadKm - 1.25);
    const distanceTicks = Math.ceil(extraKm / 0.2) * 5;
    const low = Math.round((baseFare + distanceTicks) / 5) * 5;
    const high = Math.round((low + 15 + roadKm * 4) / 5) * 5;
    return {
      low,
      high,
      isNightSurcharge,
      label: `預估車資 NT$${low}–${high}${isNightSurcharge ? ' (夜間加成)' : ''}`,
    };
  }

  function isGoogleRoutingReady() {
    return Boolean(
      state.googleRoutingReady &&
        window.DaanRouting &&
        typeof window.DaanRouting.isEnabled === 'function' &&
        window.DaanRouting.isEnabled()
    );
  }

  function getDepartureOptions() {
    return {
      departureHour: state.timeMode === 'hour' ? state.selectedHour : null,
    };
  }

  function formatRoadKmText(km) {
    if (!Number.isFinite(km)) return '--';
    return km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`;
  }

  function resetBatchTravelState() {
    state.batchTravelMap.clear();
    state.batchMeta = null;
    state.batchRequestSeq += 1;
    state.batchSyncInFlight = false;
    updateGoogleSyncBarUI();
  }

  function updateGoogleSyncBarUI() {
    if (!dom.googleSyncBar) return;
    const ready = isGoogleRoutingReady();
    dom.googleSyncBar.hidden = !ready;
    if (!ready) return;

    if (dom.btnSyncGoogleBatch) {
      dom.btnSyncGoogleBatch.disabled = state.batchSyncInFlight;
      if (state.batchSyncInFlight) {
        dom.btnSyncGoogleBatch.textContent = '⏳ 同步 Google 時間中…';
      } else if (state.batchTravelMap.size > 0) {
        dom.btnSyncGoogleBatch.textContent = '🔄 重新同步 Google 時間';
      } else {
        dom.btnSyncGoogleBatch.textContent = '✨ 同步 Google 真實時間';
      }
    }

    if (dom.googleSyncStatus) {
      if (state.batchTravelMap.size > 0 && state.batchMeta) {
        const modeLabelMap = {
          walking: '步行',
          bicycling: '單車',
          driving: '汽機車',
          transit: '大眾運輸',
        };
        const mLabel = modeLabelMap[state.batchMeta.mode] || '駕車';
        dom.googleSyncStatus.innerHTML = `<i class="google-live-dot" aria-hidden="true"></i>已同步 ${state.batchTravelMap.size} 間（${escapeHtml(mLabel)}）`;
      } else {
        dom.googleSyncStatus.innerHTML = `<i class="google-live-dot" aria-hidden="true"></i>Google 實時路況就緒`;
      }
    }
  }

  /**
   * 計算從起點至目標場所的道路距離與 4 種交通方式預估時間
   * 支援三層來源：Google 實時路況 (routingOverride.source==='google') -> OSRM 路網 -> 本地估算
   */
  function computeTravelEstimates(origin, venue, routingOverride = null, batchEntry = null) {
    const straightKm = haversineKm(origin.lat, origin.lng, venue.lat, venue.lng);
    let roadKm = Math.max(0.06, straightKm * DAAN_GRID_DETOUR_FACTOR);

    if (
      routingOverride &&
      routingOverride.source === 'osrm' &&
      Number.isFinite(routingOverride.roadKm)
    ) {
      roadKm = Math.max(0.05, routingOverride.roadKm);
    } else if (
      routingOverride &&
      routingOverride.source === 'google' &&
      routingOverride.modes
    ) {
      const gModes = routingOverride.modes;
      const preferredDist =
        gModes[state.activeTravelMode]?.distanceKm ??
        gModes.driving?.distanceKm ??
        gModes.walking?.distanceKm ??
        gModes.bicycling?.distanceKm ??
        gModes.transit?.distanceKm;
      if (Number.isFinite(preferredDist) && preferredDist > 0) {
        roadKm = Math.max(0.05, preferredDist);
      }
    } else if (batchEntry && Number.isFinite(batchEntry.distanceKm) && batchEntry.distanceKm > 0) {
      roadKm = Math.max(0.05, batchEntry.distanceKm);
    }

    // 決定目前評估的深夜時刻（若為任意時段，參考台北當下時間或預設 23:00）
    const clock = getCurrentTaipeiClock();
    const effectiveHour =
      state.timeMode === 'hour'
        ? state.selectedHour
        : clock.nightHour >= 21 && clock.nightHour <= 28
        ? clock.nightHour
        : 23;

    const isAfterMidnight =
      (state.timeMode === 'hour' && state.selectedHour >= 24) ||
      (state.timeMode === 'any' && clock.rawHour >= 0 && clock.rawHour < 6);

    // 1. 步行：平均 4.6 km/h ＋ 預估步數
    const walkMin = Math.max(1, Math.round((roadKm / 4.6) * 60));
    const steps = Math.max(80, Math.round((roadKm * 1315) / 10) * 10);

    // 2. YouBike / 單車：平均 13 km/h ＋ 2 分鐘借還車緩衝
    const bikeMin = Math.max(3, Math.round((roadKm / 13) * 60 + 2));

    // 3. 機車 / 計程車（深夜路況）：平均 26 km/h ＋ 2 分鐘停等/叫車緩衝 ＋ 車資區間
    const driveMin = Math.max(3, Math.round((roadKm / 26) * 60 + 2));
    const taxiFare = estimateTaipeiTaxiFare(roadKm, effectiveHour);

    // 4. 大眾運輸（捷運＋步行）：含進站候車與出站步行；00:00 後主動提示捷運收班
    let transitMin;
    let transitNote;
    if (roadKm < 0.75) {
      transitMin = walkMin;
      transitNote = isAfterMidnight
        ? '00:00 後捷運已收班 · 距離極近建議直接步行'
        : '距離極近（<750m），直接步行比進站更快';
    } else {
      transitMin = Math.max(6, Math.round(4 + ((roadKm * 0.35) / 4.6) * 60 + ((roadKm * 0.65) / 30) * 60));
      transitNote = isAfterMidnight
        ? '台北捷運多數班次已收班，建議改搭深夜公車／計程車或 YouBike'
        : '含進站候車與出站步行預估時間';
    }

    const modes = {
      walking: {
        mode: 'walking',
        icon: '步',
        title: t('walk'),
        shortLabel: `步行 ${walkMin}分`,
        minutes: walkMin,
        etaText: t('minutes', { n: walkMin }),
        distanceKm: roadKm,
        note: `約 ${steps.toLocaleString('zh-TW')} 步 · 4.6 km/h 散步速度`,
        inTraffic: false,
        lines: [],
        unavailable: false,
        isGoogleLive: false,
        gmapsUrl: buildGoogleMapsDirUrl(origin, venue, 'walking'),
      },
      bicycling: {
        mode: 'bicycling',
        icon: '騎',
        title: t('bike'),
        shortLabel: `單車 ${bikeMin}分`,
        minutes: bikeMin,
        etaText: t('minutes', { n: bikeMin }),
        distanceKm: roadKm,
        note: '平均 13 km/h · 含 2 分鐘站點借還車緩衝',
        inTraffic: false,
        lines: [],
        unavailable: false,
        isGoogleLive: false,
        gmapsUrl: buildGoogleMapsDirUrl(origin, venue, 'bicycling'),
      },
      driving: {
        mode: 'driving',
        icon: '車',
        title: t('drive'),
        shortLabel: `乘車 ${driveMin}分`,
        minutes: driveMin,
        etaText: t('minutes', { n: driveMin }),
        distanceKm: roadKm,
        note: `深夜均速 26 km/h · ${taxiFare.label}`,
        inTraffic: false,
        lines: [],
        unavailable: false,
        isGoogleLive: false,
        gmapsUrl: buildGoogleMapsDirUrl(origin, venue, 'driving'),
      },
      transit: {
        mode: 'transit',
        icon: '捷',
        title: t('transit'),
        shortLabel: `捷運 ${transitMin}分`,
        minutes: transitMin,
        etaText: isAfterMidnight ? t('aboutMinutes', { n: transitMin }) + '*' : t('minutes', { n: transitMin }),
        distanceKm: roadKm,
        note: transitNote,
        inTraffic: false,
        lines: [],
        unavailable: false,
        reason: '',
        isAfterMidnight,
        isGoogleLive: false,
        gmapsUrl: buildGoogleMapsDirUrl(origin, venue, 'transit'),
      },
    };

    // 若清單有批次同步的 Google 真實時間，優先反映至對應交通方式
    let hasBatchGoogle = false;
    if (
      batchEntry &&
      Number.isFinite(batchEntry.minutes) &&
      state.batchMeta &&
      modes[state.batchMeta.mode]
    ) {
      const bm = modes[state.batchMeta.mode];
      bm.minutes = batchEntry.minutes;
      bm.etaText = t('minutes', { n: batchEntry.minutes });
      bm.shortLabel = `${bm.icon} ${batchEntry.minutes}分`;
      if (Number.isFinite(batchEntry.distanceKm)) {
        bm.distanceKm = batchEntry.distanceKm;
      }
      bm.isGoogleLive = true;
      hasBatchGoogle = true;
    }

    // 若單一場所已有 Google 實時四模式資料，精準覆寫各模式結果（單一模式為 null 時維持本地估算）
    if (routingOverride && routingOverride.source === 'google' && routingOverride.modes) {
      const gModes = routingOverride.modes;

      if (gModes.walking && Number.isFinite(gModes.walking.minutes)) {
        const gw = gModes.walking;
        const wKm = Number.isFinite(gw.distanceKm) ? gw.distanceKm : roadKm;
        const wSteps = Math.max(80, Math.round((wKm * 1315) / 10) * 10);
        modes.walking.minutes = gw.minutes;
        modes.walking.etaText = t('minutes', { n: gw.minutes });
        modes.walking.shortLabel = `步行 ${gw.minutes}分`;
        modes.walking.distanceKm = wKm;
        modes.walking.note = `約 ${wSteps.toLocaleString('zh-TW')} 步 · Google 真實步行路徑 (${formatRoadKmText(wKm)})`;
        modes.walking.isGoogleLive = true;
      }

      if (gModes.bicycling && Number.isFinite(gModes.bicycling.minutes)) {
        const gb = gModes.bicycling;
        const bKm = Number.isFinite(gb.distanceKm) ? gb.distanceKm : roadKm;
        modes.bicycling.minutes = gb.minutes;
        modes.bicycling.etaText = t('minutes', { n: gb.minutes });
        modes.bicycling.shortLabel = `單車 ${gb.minutes}分`;
        modes.bicycling.distanceKm = bKm;
        modes.bicycling.note = `Google 單車路線 ${formatRoadKmText(bKm)}（另建議預留 2 分鐘借還車）`;
        modes.bicycling.isGoogleLive = true;
      }

      if (gModes.driving && Number.isFinite(gModes.driving.minutes)) {
        const gd = gModes.driving;
        const dKm = Number.isFinite(gd.distanceKm) ? gd.distanceKm : roadKm;
        const gFare = estimateTaipeiTaxiFare(dKm, effectiveHour);
        modes.driving.minutes = gd.minutes;
        modes.driving.etaText = t('minutes', { n: gd.minutes });
        modes.driving.shortLabel = `乘車 ${gd.minutes}分`;
        modes.driving.distanceKm = dKm;
        modes.driving.inTraffic = Boolean(gd.inTraffic);
        modes.driving.note = `${gd.inTraffic ? 'Google 即時路況 · ' : 'Google 道路估算 · '}${gFare.label}`;
        modes.driving.isGoogleLive = true;
      }

      if (gModes.transit) {
        const gt = gModes.transit;
        const gLines = Array.isArray(gt.lines) ? gt.lines.filter(Boolean) : [];
        if (gt.unavailable === true) {
          modes.transit.minutes = null;
          modes.transit.etaText = gt.text || '無班次';
          modes.transit.shortLabel = '捷運 無班次';
          modes.transit.unavailable = true;
          modes.transit.lines = [];
          modes.transit.reason =
            gt.reason ||
            '深夜時段（00:00 後）台北捷運多已收班，目前查無大眾運輸班次，建議改搭計程車、機車或 YouBike';
          modes.transit.note = modes.transit.reason;
          modes.transit.isAfterMidnight = true;
          modes.transit.isGoogleLive = true;
        } else if (Number.isFinite(gt.minutes)) {
          const tKm = Number.isFinite(gt.distanceKm) ? gt.distanceKm : roadKm;
          modes.transit.minutes = gt.minutes;
          modes.transit.etaText = t('minutes', { n: gt.minutes });
          modes.transit.shortLabel = `捷運 ${gt.minutes}分`;
          modes.transit.distanceKm = tKm;
          modes.transit.unavailable = false;
          modes.transit.lines = gLines;
          modes.transit.reason = '';
          modes.transit.note = gLines.length
            ? 'Google 實時班次規劃（含進站候車與步行轉乘）'
            : isAfterMidnight
            ? 'Google 規劃以步行／深夜路線為主，請留意末班車時間'
            : 'Google 大眾運輸實時規劃（含步行銜接）';
          modes.transit.isGoogleLive = true;
        }
      }
    }

    return {
      straightKm,
      roadKm,
      roadKmText: formatRoadKmText(roadKm),
      isAfterMidnight,
      hasBatchGoogle,
      modes,
    };
  }

  function buildGoogleMapsDirUrl(origin, venue, travelMode) {
    const validMode = ['walking', 'bicycling', 'driving', 'transit'].includes(travelMode)
      ? travelMode
      : 'driving';
    const o = `${origin.lat.toFixed(6)},${origin.lng.toFixed(6)}`;
    const d = `${venue.lat.toFixed(6)},${venue.lng.toFixed(6)}`;
    return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(o)}&destination=${encodeURIComponent(d)}&travelmode=${validMode}`;
  }

  function findNearestPreset(lat, lng) {
    let best = null;
    let bestDist = Infinity;
    for (const p of state.presets) {
      const d = haversineKm(lat, lng, p.lat, p.lng);
      if (d < bestDist) {
        bestDist = d;
        best = p;
      }
    }
    return best ? { station: best, distanceKm: bestDist } : null;
  }

  function findNearestPresetNote(lat, lng) {
    const nearest = findNearestPreset(lat, lng);
    if (!nearest || nearest.distanceKm > 2.5) return '';
    const { station, distanceKm: bestDist } = nearest;
    const cleanName = station.name.replace(/（.*?）|\(.*?\)/g, '');
    return bestDist < 0.35 ? `鄰近${cleanName}` : `距${cleanName}約 ${(bestDist * 1.25).toFixed(1)} km`;
  }

  // 市中心捷運路網，站序參照臺北捷運官方路網圖。座標用於路線示意。
  const METRO_LINES = [
    { name: '板南線', color: '#2785df', toward: ['頂埔／亞東醫院', '南港展覽館'], stops: [
      ['忠孝新生', 25.0423, 121.5329], ['忠孝復興', 25.0416, 121.5438],
      ['忠孝敦化', 25.0415, 121.5511], ['國父紀念館', 25.0413, 121.5576],
    ] },
    { name: '文湖線', color: '#be8952', toward: ['動物園', '南港展覽館'], stops: [
      ['科技大樓', 25.0261, 121.5435], ['大安', 25.0330, 121.5435],
      ['忠孝復興', 25.0416, 121.5438], ['南京復興', 25.0520, 121.5440],
    ] },
    { name: '淡水信義線', color: '#ef5364', toward: ['淡水／北投', '象山／廣慈奉天宮'], stops: [
      ['中正紀念堂', 25.0327, 121.5183], ['東門', 25.0338, 121.5287],
      ['大安森林公園', 25.0334, 121.5348], ['大安', 25.0330, 121.5435],
      ['信義安和', 25.0333, 121.5535],
    ] },
    { name: '中和新蘆線', color: '#ff9f39', toward: ['南勢角', '迴龍／蘆洲'], stops: [
      ['古亭', 25.0264, 121.5228], ['東門', 25.0338, 121.5287],
      ['忠孝新生', 25.0423, 121.5329], ['松江南京', 25.0527, 121.5332],
    ] },
    { name: '松山新店線', color: '#30b980', toward: ['新店／台電大樓', '松山'], stops: [
      ['公館', 25.0149, 121.5342], ['台電大樓', 25.0207, 121.5282],
      ['古亭', 25.0264, 121.5228], ['中正紀念堂', 25.0327, 121.5183],
      ['小南門', 25.0353, 121.5100], ['西門', 25.0421, 121.5083],
      ['北門', 25.0499, 121.5100], ['中山', 25.0527, 121.5203],
      ['松江南京', 25.0527, 121.5332], ['南京復興', 25.0520, 121.5440],
    ] },
  ];

  function planMetroTrip(origin, venue) {
    const stations = new Map(METRO_LINES.flatMap(({ stops }) => stops.map(([name, lat, lng]) =>
      [name, { name: `${name}站`, lat, lng }]
    )));
    const nearest = (point) => [...stations].reduce((best, [name, station]) => {
      const km = haversineKm(point.lat, point.lng, station.lat, station.lng);
      return km < best.km ? { name, station, km } : best;
    }, { km: Infinity });
    const start = nearest(origin);
    const end = nearest(venue);
    const queue = [{ name: start.name, line: null, cost: 0, legs: [] }];
    const visited = new Set();
    while (queue.length) {
      queue.sort((a, b) => a.cost - b.cost);
      const current = queue.shift();
      const key = `${current.name}:${current.line?.name || ''}`;
      if (visited.has(key)) continue;
      visited.add(key);
      if (current.name === end.name) {
        const segments = [];
        for (const leg of current.legs) {
          const previous = segments.at(-1);
          if (previous?.line === leg.line && previous.direction === leg.direction) {
            previous.stops.push(leg.to);
          } else {
            segments.push({ line: leg.line, direction: leg.direction, stops: [leg.from, leg.to] });
          }
        }
        return { origin, start: start.station, end: end.station, segments, rideMinutes: current.cost };
      }
      for (const line of METRO_LINES) {
        const index = line.stops.findIndex(([name]) => name === current.name);
        if (index < 0) continue;
        for (const direction of [-1, 1]) {
          const neighbor = line.stops[index + direction]?.[0];
          if (!neighbor) continue;
          const cost = current.cost + 2 + (current.line && current.line !== line ? 5 : 0);
          queue.push({ name: neighbor, line, cost, legs: [...current.legs, {
            line, direction, from: stations.get(current.name), to: stations.get(neighbor),
          }] });
        }
      }
    }
    return null;
  }

  function stationWalkMode(station, venue, route = null, trip = null) {
    const walk = computeTravelEstimates(station, venue, route).modes.walking;
    const minutes = Number.isFinite(route?.durationSeconds)
      ? Math.max(1, Math.round(route.durationSeconds / 60))
      : walk.minutes;
    const arrivalName = stationName(station.name);
    const entryMinutes = trip?.segments.length
      ? Math.ceil(haversineKm(trip.origin.lat, trip.origin.lng, trip.start.lat, trip.start.lng) * 1.25 / 4.6 * 60)
      : 0;
    const rideMinutes = trip?.segments.length ? trip.rideMinutes + 4 : 0;
    return {
      ...walk,
      icon: '捷',
      title: t('metro'),
      etaText: t('aboutMinutes', { n: minutes + entryMinutes + rideMinutes }),
      note: rideMinutes
        ? t('stationPair', { start: stationName(trip.start.name), end: arrivalName })
        : t('sameStation', { station: arrivalName }),
      exitMinutes: minutes,
      gmapsUrl: rideMinutes ? buildGoogleMapsDirUrl(trip.origin, venue, 'transit') : walk.gmapsUrl,
    };
  }

  /* ========================================================================
     7. Leaflet 互動地圖初始化、自訂標記與動態路徑繪製
     ======================================================================== */

  function isWithinTaiwanBounds(lat, lng) {
    return (
      Number.isFinite(lat) &&
      Number.isFinite(lng) &&
      lat >= 21.5 &&
      lat <= 26.5 &&
      lng >= 118.0 &&
      lng <= 123.0
    );
  }

  function ensureTileProviderForCoords(lat, lng) {
    if (!state.map) return;
    const inTaiwan = isWithinTaiwanBounds(lat, lng);
    if (!inTaiwan) {
      // 超出 NLSC 台灣圖磚涵蓋範圍（如海外或 VPN 定位）時，自動切換至全球免 Key 之 Esri World Street Map
      if (state.tileProviderIndex === 0) {
        state.autoSwitchedForOverseas = true;
        mountTileProvider(1);
      }
    } else if (
      state.autoSwitchedForOverseas &&
      !state.nlscTileFailed &&
      state.tileProviderIndex !== 0
    ) {
      // 回到台灣／大安區境內時自動切回繁中街道最清晰的 NLSC 圖磚
      state.autoSwitchedForOverseas = false;
      mountTileProvider(0);
    }
  }

  function applyBasemapMode(mode) {
    state.basemapMode = mode === 'light' ? 'light' : 'dark';
    const cfg = BASEMAP_MODES[state.basemapMode];
    document.body.setAttribute('data-basemap', state.basemapMode);
    if (dom.basemapLabel) dom.basemapLabel.textContent = t(cfg.toggleLabel);
  }

  function mountTileProvider(providerIndex) {
    if (!state.map || !window.L) return;
    const provider = TILE_PROVIDERS[providerIndex];
    if (!provider) return;

    state.tileProviderIndex = providerIndex;

    if (state.tileLayer) {
      state.tileLayer.off();
      state.map.removeLayer(state.tileLayer);
      state.tileLayer = null;
    }

    let consecutiveErrors = 0;
    let fallbackTriggered = false;

    const layer = L.tileLayer(provider.url, provider.options);

    layer.on('tileload', () => {
      consecutiveErrors = 0;
    });

    layer.on('tileerror', () => {
      if (fallbackTriggered) return;
      consecutiveErrors += 1;
      if (
        consecutiveErrors >= TILE_ERROR_FALLBACK_THRESHOLD &&
        providerIndex + 1 < TILE_PROVIDERS.length
      ) {
        fallbackTriggered = true;
        if (providerIndex === 0) {
          state.nlscTileFailed = true;
        }
        const nextProvider = TILE_PROVIDERS[providerIndex + 1];
        if (typeof console !== 'undefined' && console.warn) {
          console.warn(
            `[DaanMap] 底圖「${provider.label}」連續載入異常（${consecutiveErrors} 次），自動切換至備援底圖「${nextProvider.label}」。`
          );
        }
        mountTileProvider(providerIndex + 1);
      }
    });

    state.tileLayer = layer.addTo(state.map);
  }

  async function toggleYouBikeStations() {
    if (!state.map) return;
    const visible = !state.youBikeVisible;
    state.youBikeVisible = visible;
    dom.btnYouBike.setAttribute('aria-pressed', String(visible));
    dom.youBikeStatus.hidden = !visible;
    if (!visible) {
      dom.youBikeLegend.hidden = true;
      state.youBikeRequest?.abort();
      state.youBikeRequest = null;
      if (state.youBikeLayer) state.youBikeLayer.remove();
      return;
    }

    dom.youBikeStatus.textContent = t('loadingBike');
    const request = new AbortController();
    state.youBikeRequest = request;
    const timeout = window.setTimeout(() => request.abort(), 10000);
    try {
      const response = await fetch(
        'https://tcgbusfs.blob.core.windows.net/dotapp/youbike/v2/youbike_immediate.json',
        { signal: request.signal, cache: 'no-cache' }
      );
      if (!response.ok) throw new Error(`YouBike HTTP ${response.status}`);
      const rows = await response.json();
      if (state.youBikeRequest !== request) return;

      const stations = rows.filter((row) =>
        row.sarea === '大安區' &&
        row.latitude && row.longitude &&
        Number.isFinite(Number(row.latitude)) && Number.isFinite(Number(row.longitude))
      );
      if (!stations.length) throw new Error('No YouBike stations in Daan');

      const layer = L.layerGroup();
      const icon = L.divIcon({
        className: 'youbike-marker',
        html: mapSymbol('bike'),
        iconSize: [24, 24],
        iconAnchor: [12, 12],
        popupAnchor: [0, -10],
      });
      for (const station of stations) {
        const name = String(station.sna || 'YouBike 站點').replace(/^YouBike2\.0_/, '');
        const active = String(station.act) !== '0';
        const available = active
          ? t('availability', { rent: station.available_rent_bikes ?? '—', free: station.available_return_bikes ?? '—' })
          : t('inactive');
        L.marker([Number(station.latitude), Number(station.longitude)], {
          icon, title: name, alt: `YouBike ${name}`,
        }).bindPopup(`
          <strong>${escapeHtml(name)}</strong><br>
          ${escapeHtml(available)}<br>
          ${escapeHtml(String(station.ar || ''))}<br>
          <small>${t('updated')} ${escapeHtml(String(station.infoTime || station.mday || '—'))}</small>
        `).addTo(layer);
      }
      state.youBikeLayer = layer.addTo(state.map);
      dom.youBikeLegend.hidden = false;
      dom.youBikeStatus.textContent = t('bikeCount', { n: stations.length });
    } catch (_error) {
      if (state.youBikeRequest !== request) return;
      state.youBikeVisible = false;
      dom.btnYouBike.setAttribute('aria-pressed', 'false');
      dom.youBikeStatus.textContent = t('bikeError');
    } finally {
      window.clearTimeout(timeout);
      if (state.youBikeRequest === request) state.youBikeRequest = null;
    }
  }

  function initMap() {
    applyBasemapMode(state.basemapMode);
    if (!window.L || !dom.mapCanvas) return;

    state.map = L.map(dom.mapCanvas, {
      center: DAAN_CENTER,
      zoom: DEFAULT_ZOOM,
      zoomControl: false,
      preferCanvas: false,
    });

    L.control.zoom({ position: 'bottomright' }).addTo(state.map);

    mountTileProvider(0);

    state.routeLayerGroup = L.layerGroup().addTo(state.map);
    state.markersLayer = L.layerGroup().addTo(state.map);

    renderOriginMarker();

    // 使用者主動拖曳地圖時標記狀態，避免 watchPosition 後續收斂搶走視角
    state.map.on('dragstart', () => {
      state.userPannedMap = true;
    });

    // 視角移出或返回台灣範圍時，自動切換最適免費全球／台灣圖磚，避免白圖
    state.map.on('moveend', () => {
      if (!state.map || typeof state.map.getCenter !== 'function') return;
      const center = state.map.getCenter();
      if (center && Number.isFinite(center.lat) && Number.isFinite(center.lng)) {
        ensureTileProviderForCoords(center.lat, center.lng);
      }
    });

    // 支援點擊地圖任意處設定自訂起點
    state.map.on('click', (e) => {
      if (!state.isPickingOrigin) return;
      const { lat, lng } = e.latlng;
      const nearHint = findNearestPresetNote(lat, lng);
      setOrigin(
        {
          id: 'custom-map-pin',
          name: nearHint ? `自訂地圖起點（${nearHint}）` : '自訂地圖點擊位置',
          lat,
          lng,
          source: 'map-pin',
          accuracy: null,
        },
        { fly: false }
      );
      togglePickOriginMode(false);
      setOriginStatus(`已將出發點設為地圖點擊位置 (${lat.toFixed(4)}, ${lng.toFixed(4)})，已重算所有場所時間！`);
      showToast('📌 已更新地圖自訂出發點，到達時間已同步重算');
    });
  }

  function buildOriginMarkerIcon() {
    const src = state.origin.source;
    const acc = state.origin.accuracy;
    let badgeHtml = '';

    if (src === 'gps') {
      const accSuffix =
        Number.isFinite(acc) && acc > 0 ? ` (±${Math.round(acc)}m)` : '';
      badgeHtml = `<span class="user-origin-badge">📍 您目前的位置${escapeHtml(accSuffix)}</span>`;
    } else if (src === 'ip') {
      badgeHtml =
        '<span class="user-origin-badge user-origin-badge--ip">🌐 約略位置（可拖曳微調）</span>';
    }

    return L.divIcon({
      className: 'user-origin-marker',
      iconSize: [40, 40],
      iconAnchor: [20, 20],
      html: `
        <div class="user-blue-dot-wrap" title="可拖曳調整出發點">
          ${badgeHtml}
          <span class="user-blue-pulse"></span>
          <span class="user-blue-core"></span>
        </div>
      `,
    });
  }

  function syncOriginAccuracyCircle() {
    if (!state.map || !window.L) return;

    const acc = state.origin.accuracy;
    const shouldShowCircle =
      state.origin.source === 'gps' &&
      Number.isFinite(acc) &&
      acc > 0 &&
      acc <= 1500 &&
      typeof L.circle === 'function';

    if (shouldShowCircle) {
      const radius = Math.min(acc, 1500);
      if (!state.originAccuracyCircle) {
        state.originAccuracyCircle = L.circle([state.origin.lat, state.origin.lng], {
          radius,
          color: '#60a5fa',
          weight: 1.5,
          opacity: 0.78,
          fillColor: '#3b82f6',
          fillOpacity: 0.14,
          interactive: false,
        }).addTo(state.map);
      } else {
        state.originAccuracyCircle.setLatLng([state.origin.lat, state.origin.lng]);
        if (typeof state.originAccuracyCircle.setRadius === 'function') {
          state.originAccuracyCircle.setRadius(radius);
        }
      }
    } else if (state.originAccuracyCircle) {
      state.map.removeLayer(state.originAccuracyCircle);
      state.originAccuracyCircle = null;
    }
  }

  function renderOriginMarker() {
    if (!state.map) return;

    const icon = buildOriginMarkerIcon();

    if (!state.originMarker) {
      state.originMarker = L.marker([state.origin.lat, state.origin.lng], {
        icon,
        draggable: true,
        zIndexOffset: 1000,
      }).addTo(state.map);

      state.originMarker.bindTooltip('', {
        direction: 'bottom',
        offset: [0, 14],
        className: 'daan-tooltip',
      });

      state.originMarker.on('dragend', () => {
        const pos = state.originMarker.getLatLng();
        const nearHint = findNearestPresetNote(pos.lat, pos.lng);
        stopGeoWatch();
        setOrigin(
          {
            id: 'custom-drag-pin',
            name: nearHint ? `拖曳自訂起點（${nearHint}）` : '自訂拖曳起點',
            lat: pos.lat,
            lng: pos.lng,
            source: 'map-pin',
            accuracy: null,
          },
          { fly: false }
        );
        showToast('📍 已依拖曳位置重新計算所有交通時間');
      });
    } else {
      state.originMarker.setLatLng([state.origin.lat, state.origin.lng]);
      if (typeof state.originMarker.setIcon === 'function') {
        state.originMarker.setIcon(icon);
      }
    }

    syncOriginAccuracyCircle();

    if (dom.btnFocusMyLocation) {
      dom.btnFocusMyLocation.classList.toggle('is-located', Boolean(state.lastUserLocation));
    }

    state.originMarker.setTooltipContent(
      `<strong>${escapeHtml(t('from', { station: stationName(state.origin.name) }))}</strong><br/><span style="color:#94a3b8;font-size:11px;">可拖曳藍點微調位置</span>`
    );
  }

  function mapSymbol(category) {
    return `<svg class="map-symbol" aria-hidden="true"><use href="#map-icon-${category}"></use></svg>`;
  }

  function createVenueDivIcon(venue, isSelected, isOpenAtFilter) {
    const meta = CATEGORY_META[venue.category] || CATEGORY_META.supper;
    const classes = [
      'daan-pin',
      `daan-pin--${meta.key}`,
      isSelected ? 'is-selected' : '',
      !isOpenAtFilter ? 'is-closed-at-hour' : '',
    ]
      .filter(Boolean)
      .join(' ');

    const labelHtml = isSelected
      ? `<span class="daan-pin-label">${escapeHtml(venue.name)}</span>`
      : '';

    return L.divIcon({
      className: 'daan-marker-wrapper',
      iconSize: [36, 36],
      iconAnchor: [18, 18],
      html: `<div class="${classes}">${mapSymbol(meta.key)}${labelHtml}</div>`,
    });
  }

  function renderMapMarkers(filteredVenues) {
    if (!state.map || !state.markersLayer) return;

    state.markersLayer.clearLayers();
    state.markerMap.clear();

    filteredVenues.forEach((item) => {
      const { venue, openState } = item;
      const isSelected = venue.id === state.selectedVenueId;
      const marker = L.marker([venue.lat, venue.lng], {
        icon: createVenueDivIcon(venue, isSelected, openState.isOpen),
        title: venue.name,
        zIndexOffset: isSelected ? 800 : 100,
      });

      const meta = CATEGORY_META[venue.category] || CATEGORY_META.supper;
      const tooltipHtml = `
        <div>
          <strong>${escapeHtml(venue.name)}</strong>
          <div style="color:#94a3b8;font-size:11px;margin-top:2px;">
            ${escapeHtml(venue.area)} · ★ ${venue.rating.toFixed(1)} · 距離 ${escapeHtml(item.travel.roadKmText)}
          </div>
        </div>
      `;
      marker.bindTooltip(tooltipHtml, {
        direction: 'top',
        offset: [0, -18],
        className: 'daan-tooltip',
      });

      marker.on('click', () => {
        selectVenue(venue.id, { scrollCard: true, flyMap: true });
      });

      marker.addTo(state.markersLayer);
      marker.getElement()?.setAttribute('aria-label', venue.name);
      state.markerMap.set(venue.id, marker);
    });
  }

  /**
   * 建立本地平滑大安棋盤風格過渡曲線（作為即時渲染與 OSRM 離線優雅降級路徑）
   */
  function buildLocalFallbackLatLngs(origin, venue) {
    const lat1 = origin.lat;
    const lng1 = origin.lng;
    const lat2 = venue.lat;
    const lng2 = venue.lng;

    const dLat = lat2 - lat1;
    const dLng = lng2 - lng1;

    // 模擬台北市南北向與東西向幹道微幅轉折（帶圓角插值）
    const cornerLat = lat1 + dLat * 0.68;
    const cornerLng = lng1 + dLng * 0.32;

    const points = [];
    const steps = 18;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      // 二階貝茲平滑路徑
      const lat = (1 - t) * (1 - t) * lat1 + 2 * (1 - t) * t * cornerLat + t * t * lat2;
      const lng = (1 - t) * (1 - t) * lng1 + 2 * (1 - t) * t * cornerLng + t * t * lng2;
      points.push([lat, lng]);
    }
    return points;
  }

  function drawRouteOnMap(latlngs, venue, travel, isEstimated = false, trip = null) {
    if (!state.map || !state.routeLayerGroup) return;
    state.routeLayerGroup.clearLayers();

    const meta = CATEGORY_META[venue.category] || CATEGORY_META.supper;
    const modeObj = travel.modes[state.activeTravelMode] || travel.modes.driving;
    const station = trip?.end;

    if (trip?.segments.length) {
      const { origin, start } = trip;
      L.polyline([[origin.lat, origin.lng], [start.lat, start.lng]], {
        color: '#4285f4', weight: 4, dashArray: '4 7', interactive: false,
      }).addTo(state.routeLayerGroup);
      for (const segment of trip.segments) {
        L.polyline(segment.stops.map(({ lat, lng }) => [lat, lng]), {
          color: segment.line.color, weight: 6, interactive: false,
        }).addTo(state.routeLayerGroup);
        const boarding = segment.stops[0];
        L.circleMarker([boarding.lat, boarding.lng], {
          radius: 6, color: '#fff', fillColor: segment.line.color, fillOpacity: 1,
        }).bindTooltip(escapeHtml(stationName(boarding.name))).addTo(state.routeLayerGroup);
      }
    }

    // 外層深色護邊
    L.polyline(latlngs, {
      color: '#090d18',
      weight: 8,
      opacity: 0.78,
      lineCap: 'round',
      lineJoin: 'round',
    }).addTo(state.routeLayerGroup);

    // 藍色主路線，估算路線以虛線區分
    const routeColor = '#4285f4';
    L.polyline(latlngs, {
      color: routeColor,
      weight: 4.5,
      opacity: 0.95,
      dashArray: isEstimated || Boolean(trip) || state.activeTravelMode === 'walking' ? '6 9' : null,
      lineCap: 'round',
      lineJoin: 'round',
    }).addTo(state.routeLayerGroup);

    // 起點與終點微光端點
    L.circleMarker([venue.lat, venue.lng], {
      radius: 22,
      color: meta.color,
      weight: 2,
      fillColor: meta.color,
      fillOpacity: 0.14,
      interactive: false,
    }).addTo(state.routeLayerGroup);

    if (station) {
      L.circleMarker([station.lat, station.lng], {
        radius: 7,
        color: '#ffffff',
        fillColor: routeColor,
        fillOpacity: 1,
      })
        .bindTooltip(escapeHtml(stationName(station.name)), { permanent: true, direction: 'top' })
        .addTo(state.routeLayerGroup);
    }

    // 路線中點距離與預計時間標籤
    const midIdx = Math.floor(latlngs.length / 2);
    const midPoint = latlngs[midIdx] || [(state.origin.lat + venue.lat) / 2, (state.origin.lng + venue.lng) / 2];
    const modeDistText = Number.isFinite(modeObj.distanceKm)
      ? formatRoadKmText(modeObj.distanceKm)
      : travel.roadKmText;

    const midBadge = L.divIcon({
      className: 'route-midpoint-icon',
      iconSize: [160, 28],
      iconAnchor: [80, 14],
      html: `
        <div class="route-eta-pill" style="border-color:${routeColor};">
          <span>${trip ? `步行 出站 ${modeObj.exitMinutes} 分` : `${modeObj.icon} ${escapeHtml(modeObj.etaText)}`}</span>
          <span style="opacity:0.5;">|</span>
          <span>${isEstimated ? '估算 · ' : ''}${escapeHtml(modeDistText)}</span>
        </div>
      `,
    });

    L.marker(midPoint, {
      icon: midBadge,
      interactive: false,
      zIndexOffset: 920,
    }).addTo(state.routeLayerGroup);
  }

  /**
   * 非同步嘗試抓取 OSRM 公開道路幾何路線，失敗或離線時零報錯維持本地路線
   */
  async function fetchOsrmRouteIfAvailable(origin, venue, mode, stationWalk = false) {
    if (state.osrmAbortCtrl) {
      state.osrmAbortCtrl.abort();
      state.osrmAbortCtrl = null;
    }

    if (mode === 'transit') return null;

    const osrmProfile =
      mode === 'walking'
        ? 'foot'
        : mode === 'bicycling'
        ? 'bike'
        : 'driving';

    const cacheKey = `${origin.lat.toFixed(4)},${origin.lng.toFixed(4)}->${venue.lat.toFixed(4)},${venue.lng.toFixed(4)}:${stationWalk ? 'station-foot' : osrmProfile}`;
    if (state.osrmRouteCache.has(cacheKey)) {
      return state.osrmRouteCache.get(cacheKey);
    }

    if (stationWalk) {
      const now = Date.now();
      if (now - state.lastStationRouteRequestAt < 1000) return null;
      state.lastStationRouteRequestAt = now;
    }

    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    state.osrmAbortCtrl = controller;
    const timer = controller ? window.setTimeout(() => controller.abort(), 2400) : null;

    try {
      const baseUrl = stationWalk
        ? 'https://routing.openstreetmap.de/routed-foot/route/v1/driving'
        : `https://router.project-osrm.org/route/v1/${osrmProfile}`;
      const url = `${baseUrl}/${origin.lng},${origin.lat};${venue.lng},${venue.lat}?overview=full&geometries=geojson`;
      const fetchOpts = controller ? { signal: controller.signal } : {};
      const res = await window.fetch(url, fetchOpts);
      if (timer !== null) window.clearTimeout(timer);
      if (!res.ok) return null;

      const data = await res.json();
      const route = data?.routes?.[0];
      if (!route?.geometry?.coordinates?.length) return null;

      const latlngs = route.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
      const roadKm = Number(route.distance) / 1000;
      const result = { latlngs, roadKm, durationSeconds: route.duration };
      state.osrmRouteCache.set(cacheKey, result);
      return result;
    } catch (_err) {
      if (timer !== null) window.clearTimeout(timer);
      return null;
    }
  }

  /* ========================================================================
     8. 篩選、排序與主渲染管線
     ======================================================================== */

  function matchesKeyword(venue, rawKeyword) {
    if (!rawKeyword) return true;
    const tokens = rawKeyword.toLowerCase().trim().split(/\s+/).filter(Boolean);
    if (!tokens.length) return true;

    const haystack = [
      venue.name,
      venue.area,
      venue.subCategory,
      venue.address,
      venue.highlight,
      venue.description,
      venueText(venue, 'description'),
      venueText(venue, 'highlight'),
      ...(venue.tags || []),
    ]
      .join(' ')
      .toLowerCase();

    return tokens.every((tk) => haystack.includes(tk));
  }

  function getProcessedVenues(category = state.category) {
    // 先依「關鍵字 ＋ 時間軸」過濾，以便計算各分類即時符合數量
    const timeAndSearchMatched = [];

    for (const venue of state.venues) {
      if (!matchesKeyword(venue, state.keyword)) continue;

      let openState;
      if (state.timeMode === 'hour') {
        openState = evaluateVenueOpenState(venue, state.selectedHour);
        if (!openState.isOpen) continue;
      } else {
        // 任意時段：依據目前台北時間若落在 21:00–04:00 提供參考狀態，否則顯示深夜營業標記
        const clock = getCurrentTaipeiClock();
        if (clock.nightHour >= 21 && clock.nightHour <= 28) {
          openState = evaluateVenueOpenState(venue, clock.nightHour);
        } else {
          openState = {
            isOpen: true,
            isClosingSoon: false,
            badgeText: venue.is24Hours ? '24H 全天候' : '深夜營業',
          };
        }
      }

      const batchEntry = state.batchTravelMap.get(venue.id) || null;
      const travel = computeTravelEstimates(state.origin, venue, null, batchEntry);
      timeAndSearchMatched.push({ venue, openState, travel });
    }

    // 更新四大分類膠囊計數
    const counts = { all: timeAndSearchMatched.length, supper: 0, bar: 0, ktv: 0 };
    for (const item of timeAndSearchMatched) {
      if (counts[item.venue.category] !== undefined) {
        counts[item.venue.category] += 1;
      }
    }
    if (dom.countAll) dom.countAll.textContent = String(counts.all);
    if (dom.countSupper) dom.countSupper.textContent = String(counts.supper);
    if (dom.countBar) dom.countBar.textContent = String(counts.bar);
    if (dom.countKtv) dom.countKtv.textContent = String(counts.ktv);

    // 套用分類篩選
    const filtered =
      category === 'all'
        ? timeAndSearchMatched
        : timeAndSearchMatched.filter((item) => item.venue.category === category);

    // 套用排序
    filtered.sort((a, b) => {
      if (state.sortBy === 'rating') {
        if (b.venue.rating !== a.venue.rating) return b.venue.rating - a.venue.rating;
        return a.travel.roadKm - b.travel.roadKm;
      }
      if (state.sortBy === 'late') {
        const scoreA = a.venue.is24Hours ? 99 : a.venue.closeHour <= 12 ? a.venue.closeHour + 24 : a.venue.closeHour;
        const scoreB = b.venue.is24Hours ? 99 : b.venue.closeHour <= 12 ? b.venue.closeHour + 24 : b.venue.closeHour;
        if (scoreB !== scoreA) return scoreB - scoreA;
        return a.travel.roadKm - b.travel.roadKm;
      }
      // 預設：距離最近
      return a.travel.roadKm - b.travel.roadKm;
    });

    return filtered;
  }

  function renderVenueList(filteredItems) {
    if (!dom.venueListContainer) return;

    if (dom.resultCountNum) dom.resultCountNum.textContent = String(filteredItems.length);
    if (dom.mobileCountBadge) dom.mobileCountBadge.textContent = String(filteredItems.length);

    if (!state.dataLoaded) {
      dom.venueListContainer.innerHTML = `
        <div class="empty-state">
          <div style="font-size:28px;">🌙</div>
          <h3>正在等待場所資料載入</h3>
          <p>尚未偵測到 <code>data/venues.js</code>（<code>window.DAAN_VENUES</code>），系統持續自動偵測中，載入完成後將立即呈現所有深夜好去處。</p>
          <button type="button" class="btn-reset-filters" id="btnRetryLoadVenues">🔄 立即重新檢查資料</button>
        </div>
      `;
      const retryBtn = document.getElementById('btnRetryLoadVenues');
      if (retryBtn) {
        retryBtn.addEventListener('click', () => {
          if (tryHydrateVenueData()) {
            showToast('✅ 成功載入大安區深夜場所資料！');
          } else {
            showToast('⏳ 尚未偵測到 window.DAAN_VENUES，請確認 data/venues.js 是否就緒');
          }
        });
      }
      return;
    }

    if (filteredItems.length === 0) {
      dom.venueListContainer.innerHTML = `
        <div class="empty-state">
          <div style="font-size:28px;">🔍</div>
          <h3>此篩選條件下暫無符合場所</h3>
          <p>試試切換至「任意時段」、調整分類或清除搜尋關鍵字，探索更多大安深夜聚點。</p>
          <button type="button" class="btn-reset-filters" id="btnResetAllFilters">重設所有篩選條件</button>
        </div>
      `;
      const resetBtn = document.getElementById('btnResetAllFilters');
      if (resetBtn) {
        resetBtn.addEventListener('click', resetAllFilters);
      }
      return;
    }

    const html = filteredItems
      .map(({ venue, openState, travel }) => {
        const meta = CATEGORY_META[venue.category] || CATEGORY_META.supper;
        const isSelected = venue.id === state.selectedVenueId;
        const statusClass = !openState.isOpen
          ? 'status-pill--closed'
          : openState.isClosingSoon
          ? 'status-pill--closing'
          : 'status-pill--open';

        const tagsHtml = (venue.tags || [])
          .slice(0, 4)
          .map((t) => `<span class="tag-chip">#${escapeHtml(t)}</span>`)
          .join('');

        const summaryLine = venueText(venue, 'highlight') || venueText(venue, 'description') || venue.address;

        return `
          <article
            class="venue-card ${isSelected ? 'is-selected' : ''}"
            data-venue-id="${escapeHtml(venue.id)}"
            role="listitem"
            tabindex="0"
            aria-label="${escapeHtml(venue.name)}，距離 ${escapeHtml(travel.roadKmText)}"
          >
            <div class="venue-card-top">
              <div class="venue-title-wrap">
                <div class="venue-cat-row">
                  <span class="cat-badge cat-badge--${meta.key}">${escapeHtml(venue.subCategory)}</span>
                  <span class="venue-area-chip">📍 ${escapeHtml(venue.area)}</span>
                </div>
                <h2 class="venue-name">${escapeHtml(venue.name)}</h2>
              </div>
              <div class="venue-rating-box">
                <span class="rating-pill">★ ${venue.rating.toFixed(1)}</span>
                <span class="price-text">${escapeHtml(venue.priceLevel)}</span>
              </div>
            </div>

            <div class="venue-hours-row">
              <span class="status-pill ${statusClass}">● ${escapeHtml(openState.badgeText)}</span>
              <span class="hours-text">${escapeHtml(venueText(venue, 'hoursText'))}</span>
            </div>

            <p class="venue-highlight-line">${escapeHtml(summaryLine)}</p>

            ${tagsHtml ? `<div class="venue-tags-row">${tagsHtml}</div>` : ''}

            <div class="venue-eta-strip">
              <span class="distance-badge">
                距起點 ${escapeHtml(travel.roadKmText)}
                ${travel.hasBatchGoogle ? '<span class="batch-google-tag">⚡ Google</span>' : ''}
              </span>
              <div class="eta-mini-pills">
                <span class="eta-mini">${escapeHtml(travel.modes.walking.shortLabel)}</span>
                <span class="eta-mini">${escapeHtml(travel.modes.bicycling.shortLabel)}</span>
                <span class="eta-mini">${escapeHtml(travel.modes.driving.shortLabel)}</span>
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    dom.venueListContainer.innerHTML = html;
  }

  function renderDetailSheet() {
    if (!dom.detailSheet || !dom.detailContent) return;

    if (!state.selectedVenueId) {
      dom.detailSheet.hidden = true;
      if (state.routeLayerGroup) state.routeLayerGroup.clearLayers();
      return;
    }

    const venue = state.venues.find((v) => v.id === state.selectedVenueId);
    if (!venue) {
      dom.detailSheet.hidden = true;
      return;
    }

    const meta = CATEGORY_META[venue.category] || CATEGORY_META.supper;
    const evalHour = state.timeMode === 'hour' ? state.selectedHour : getCurrentTaipeiClock().nightHour;
    const openState =
      state.timeMode === 'hour' || (evalHour >= 21 && evalHour <= 28)
        ? evaluateVenueOpenState(venue, evalHour)
        : { isOpen: true, isClosingSoon: false, badgeText: t(venue.is24Hours ? 'allDay' : 'open') };

    const metroTrip = planMetroTrip(state.origin, venue);
    const isStationWalk = state.activeTravelMode === 'transit' && Boolean(metroTrip);
    const travel = computeTravelEstimates(
      state.origin,
      venue,
      isStationWalk ? null : state.activeRoutingOverride,
      state.batchTravelMap.get(venue.id) || null
    );
    if (metroTrip) {
      travel.modes.transit = stationWalkMode(
        metroTrip.end, venue, isStationWalk ? state.activeRoutingOverride : null, metroTrip
      );
    }
    const activeModeObj = travel.modes[state.activeTravelMode] || travel.modes.driving;
    const statusClass = !openState.isOpen
      ? 'status-pill--closed'
      : openState.isClosingSoon
      ? 'status-pill--closing'
      : 'status-pill--open';

    const tagsHtml = (venue.tags || [])
      .map((t) => `<span class="tag-chip">#${escapeHtml(t)}</span>`)
      .join('');

    const transitMode = travel.modes.transit;
    const showTransitAlert = travel.isAfterMidnight || Boolean(transitMode && transitMode.unavailable);
    const transitAlertText =
      transitMode && transitMode.unavailable && transitMode.reason
        ? transitMode.reason
        : '台北捷運多數班次已收班（00:00 後），建議改搭深夜公車／計程車或 YouBike！';

    const mrtAlertHtml = showTransitAlert
      ? `
        <div class="transit-mrt-alert" role="note">
          ⚠️ <strong>${transitMode && transitMode.unavailable ? '大眾運輸班次提醒：' : '午夜收班提醒：'}</strong>${escapeHtml(transitAlertText)}
        </div>
      `
      : '';

    const sourceBadgeMeta =
      state.activeRouteSource === 'google'
        ? { cls: 'route-source-badge--google', label: '⚡ Google 實時路況' }
        : state.activeRouteSource === 'osrm'
        ? { cls: 'route-source-badge--osrm', label: `OSRM · ${t('road')}` }
        : { cls: 'route-source-badge--local', label: t('estimate') };

    const activeDistText = Number.isFinite(activeModeObj.distanceKm)
      ? formatRoadKmText(activeModeObj.distanceKm)
      : travel.roadKmText;

    const modeCardsHtml = ['walking', 'bicycling', 'driving', 'transit']
      .map((modeKey) => {
        const m = travel.modes[modeKey];
        const isActive = state.activeTravelMode === modeKey;
        const extraClass = [
          isActive ? 'is-active-mode' : '',
          m.isAfterMidnight ? 'is-after-midnight' : '',
          m.unavailable ? 'is-unavailable' : '',
        ]
          .filter(Boolean)
          .join(' ');

        const trafficPillHtml =
          modeKey === 'driving' && m.inTraffic
            ? '<span class="transit-traffic-pill">即時路況</span>'
            : '';

        const transitLinesHtml =
          modeKey === 'transit' && Array.isArray(m.lines) && m.lines.length > 0
            ? `<span class="transit-lines-row">${m.lines
                .slice(0, 4)
                .map((line) => `<span class="transit-line-chip">🚏 ${escapeHtml(line)}</span>`)
                .join('')}</span>`
            : '';

        return `
          <button
            type="button"
            class="transit-mode-card ${extraClass}"
            data-travel-mode="${modeKey}"
            aria-pressed="${isActive}"
          >
            <span class="transit-top-line">
              <span class="transit-mode-name">${escapeHtml(m.title)}${trafficPillHtml}</span>
              <span class="transit-eta-value">${escapeHtml(m.etaText)}</span>
            </span>
            <span class="transit-sub-note">${escapeHtml(m.note)}</span>
            ${transitLinesHtml}
          </button>
        `;
      })
      .join('');

    const focusedMode = dom.detailContent.contains(document.activeElement)
      ? document.activeElement.dataset.travelMode
      : null;
    dom.detailContent.innerHTML = `
      <div class="detail-header">
        <div class="venue-cat-row">
          <span class="cat-badge cat-badge--${meta.key}">${escapeHtml(venue.subCategory)}</span>
          <span class="status-pill ${statusClass}">● ${escapeHtml(openState.badgeText)}</span>
          <span class="rating-pill">★ ${venue.rating.toFixed(1)}</span>
          <span class="price-text">${escapeHtml(venue.priceLevel)}</span>
        </div>
        <h2 class="detail-title">${escapeHtml(venue.name)}</h2>
        <div class="detail-meta-row">
          <span>📍 ${escapeHtml(venue.area)}</span>
          <span>·</span>
          <span>🕒 ${escapeHtml(venueText(venue, 'hoursText'))}</span>
        </div>
      </div>

      <div class="detail-address">
        <span aria-hidden="true">🗺️</span>
        <span>${escapeHtml(venue.address)}</span>
      </div>

      ${venue.description ? `<p class="detail-desc">${escapeHtml(venueText(venue, 'description'))}</p>` : ''}

      ${
        venue.highlight
          ? `<div class="detail-highlight-box detail-highlight-box--${meta.key}">
              <strong>${escapeHtml(window.DaanLanguage.locale === 'zh-Hant' ? meta.highlightLabel : t('highlight'))} · </strong>${escapeHtml(venueText(venue, 'highlight'))}
             </div>`
          : ''
      }

      ${tagsHtml ? `<div class="venue-tags-row">${tagsHtml}</div>` : ''}

      <div class="transit-section-header">
        <h3 class="transit-section-title">${escapeHtml(isStationWalk ? t('route') : t('from', { station: stationName(state.origin.name) }))}</h3>
        <span class="route-source-badge ${sourceBadgeMeta.cls}">
          ${sourceBadgeMeta.label} · ${escapeHtml(activeDistText)}
        </span>
      </div>

      ${mrtAlertHtml}

      <div class="transit-grid">
        ${modeCardsHtml}
      </div>
      ${isStationWalk ? `
        <ol class="metro-itinerary" aria-label="捷運搭乘步驟">
          ${metroTrip.segments.length ? `<li>${escapeHtml(t('boarding', { station: stationName(metroTrip.start.name) }))}</li>` : ''}
          ${metroTrip.segments.map((segment, index) => `
            <li style="border-inline-start: 2px solid ${segment.line.color}; padding-inline-start: 6px">
              ${index ? `<strong>${t('transfer')}</strong> · ` : ''}
              ${escapeHtml(t('ride', {
                line: metroLine(segment.line.name), direction: metroDirection(segment.line.toward[segment.direction > 0 ? 1 : 0]),
                start: stationName(segment.stops[0].name), end: stationName(segment.stops.at(-1).name), stops: segment.stops.length - 1,
              }))}
            </li>`).join('')}
          <li>${escapeHtml(t('exit', { station: stationName(metroTrip.end.name), n: activeModeObj.exitMinutes }))}</li>
        </ol>
        <p class="transit-sub-note">${t('routeNote')}</p>
      ` : ''}
      ${isStationWalk && state.activeRouteSource === 'osrm'
        ? '<p class="transit-sub-note">步行路線由 <a href="https://routing.openstreetmap.de/about.html">FOSSGIS</a> 提供，地圖資料 © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap 貢獻者</a> · <a href="https://www.openstreetmap.org/fixthemap">回報地圖問題</a></p>'
        : ''}

      <div class="detail-cta-row">
        <a
          href="${escapeHtml(activeModeObj.gmapsUrl)}"
          target="_blank"
          rel="noopener noreferrer"
          class="btn-gmaps-primary"
          id="btnPrimaryDirections"
        >
          <span>${t('maps')}</span>
        </a>
        <a
          href="${escapeHtml(venue.googleMapsUrl)}"
          target="_blank"
          rel="noopener noreferrer"
          class="btn-gmaps-secondary"
        >
          <span>${t('place')} ↗</span>
        </a>
      </div>
    `;

    dom.detailSheet.hidden = false;
    if (focusedMode) {
      dom.detailContent.querySelector(`[data-travel-mode="${focusedMode}"]`)?.focus({ preventScroll: true });
    }
  }

  async function updateSelectedRouteAndSheet(options = { flyMap: false }) {
    const venue = state.venues.find((v) => v.id === state.selectedVenueId);
    if (!venue) {
      renderDetailSheet();
      return;
    }

    // 請求序號競態防護：連續快速點選不同場所、切換起點或調整時間時，忽略過期回傳
    const reqSeq = ++state.routeRequestSeq;
    const venueId = venue.id;
    const originSnapshot = { ...state.origin };
    const modeSnapshot = state.activeTravelMode;
    const trip = modeSnapshot === 'transit' ? planMetroTrip(originSnapshot, venue) : null;
    const station = trip?.end;
    const routeOrigin = station || originSnapshot;
    const depOpts = getDepartureOptions();

    state.activeRouteSource = 'local';
    state.activeRoutingOverride = null;

    // 1. 0 延遲立即繪製本地平滑路線並渲染詳情卡
    const initialTravel = computeTravelEstimates(
      originSnapshot,
      venue,
      null,
      state.batchTravelMap.get(venueId) || null
    );
    if (station) initialTravel.modes.transit = stationWalkMode(station, venue, null, trip);
    const fallbackLatLngs = buildLocalFallbackLatLngs(routeOrigin, venue);
    drawRouteOnMap(fallbackLatLngs, venue, initialTravel, true, trip);
    renderDetailSheet();

    if (options.flyMap && state.map) {
      const bounds = L.latLngBounds([
        [routeOrigin.lat, routeOrigin.lng],
        [venue.lat, venue.lng],
        ...(trip?.segments.length ? [
          [originSnapshot.lat, originSnapshot.lng],
          ...trip.segments.flatMap(({ stops }) => stops.map(({ lat, lng }) => [lat, lng])),
        ] : []),
      ]);
      const isDesktop = window.innerWidth > 960;
      state.map.flyToBounds(bounds, {
        paddingTopLeft: [48, 48],
        paddingBottomRight: isDesktop ? [460, 60] : [48, 220],
        maxZoom: 16,
        duration: 0.65,
      });
    }

    if (station) {
      const route = await fetchOsrmRouteIfAvailable(station, venue, 'walking', true);
      if (!route || reqSeq !== state.routeRequestSeq || state.selectedVenueId !== venueId) return;

      state.activeRouteSource = 'osrm';
      state.activeRoutingOverride = { ...route, source: 'osrm' };
      initialTravel.modes.transit = stationWalkMode(station, venue, state.activeRoutingOverride, trip);
      drawRouteOnMap(route.latlngs, venue, initialTravel, false, trip);
      renderDetailSheet();
      return;
    }

    // 2. 第一層升級：若 window.DaanRouting 已啟用，並行查詢 Google 四模式真實時間與路線幾何
    if (isGoogleRoutingReady()) {
      try {
        const [travelRes, googleGeom] = await Promise.all([
          window.DaanRouting.getTravelTimes(originSnapshot, venue, depOpts),
          window.DaanRouting.getRouteGeometry(originSnapshot, venue, modeSnapshot, depOpts),
        ]);

        if (reqSeq !== state.routeRequestSeq || state.selectedVenueId !== venueId) {
          return;
        }

        if (travelRes && travelRes.source === 'google') {
          state.activeRouteSource = 'google';
          state.activeRoutingOverride = travelRes;

          const hasGoogleGeom = Array.isArray(googleGeom) && googleGeom.length >= 2;
          const immediateLatLngs = hasGoogleGeom ? googleGeom : fallbackLatLngs;

          const googleTravel = computeTravelEstimates(originSnapshot, venue, travelRes);
          drawRouteOnMap(immediateLatLngs, venue, googleTravel, !hasGoogleGeom);
          renderDetailSheet();

          // 若 Google 時間成功但該模式未回傳幾何（如無大眾運輸班次），背景靜默嘗試以 OSRM 補齊道路折線，不阻塞時間卡渲染
          if (!hasGoogleGeom) {
            const osrmGeomFallback = await fetchOsrmRouteIfAvailable(originSnapshot, venue, modeSnapshot);
            if (
              osrmGeomFallback &&
              reqSeq === state.routeRequestSeq &&
              state.selectedVenueId === venueId
            ) {
              drawRouteOnMap(osrmGeomFallback.latlngs, venue, googleTravel);
            }
          }
          return;
        }
      } catch (_err) {
        // 任何非預期錯誤皆靜默降級至第二層 OSRM 與第三層本地估算
        if (reqSeq !== state.routeRequestSeq || state.selectedVenueId !== venueId) {
          return;
        }
      }
    }

    // 3. 第二層降級：無 Key、未啟用或 Google 回傳 fallback 時，使用既有 OSRM 實時路網（失敗則維持第三層本地估算）
    const osrmResult = await fetchOsrmRouteIfAvailable(originSnapshot, venue, modeSnapshot);
    if (reqSeq !== state.routeRequestSeq || state.selectedVenueId !== venueId) {
      return;
    }

    if (osrmResult) {
      state.activeRouteSource = 'osrm';
      state.activeRoutingOverride = { source: 'osrm', roadKm: osrmResult.roadKm };
      const osrmTravel = computeTravelEstimates(originSnapshot, venue, state.activeRoutingOverride);
      drawRouteOnMap(osrmResult.latlngs, venue, osrmTravel);
      renderDetailSheet();
    }
  }

  /**
   * 配額友善：透過 window.DaanRouting.getBatchTravelTimes 批次同步清單真實交通時間
   */
  async function syncGoogleBatchTravelTimes(options = { silent: false }) {
    if (!isGoogleRoutingReady() || !state.venues.length) return;

    const batchSeq = ++state.batchRequestSeq;
    const originSnapshot = { ...state.origin };
    const modeSnapshot = state.activeTravelMode;
    const depOpts = getDepartureOptions();
    const originKey = `${originSnapshot.lat.toFixed(4)},${originSnapshot.lng.toFixed(4)}`;

    state.batchSyncOptIn = true;
    state.batchSyncInFlight = true;
    updateGoogleSyncBarUI();

    try {
      const resultMap = await window.DaanRouting.getBatchTravelTimes(
        originSnapshot,
        state.venues,
        modeSnapshot,
        depOpts
      );

      if (batchSeq !== state.batchRequestSeq) return;

      state.batchSyncInFlight = false;
      if (resultMap instanceof Map && resultMap.size > 0) {
        state.batchTravelMap = resultMap;
        state.batchMeta = {
          originKey,
          mode: modeSnapshot,
          departureHour: depOpts.departureHour,
        };
        updateGoogleSyncBarUI();

        const filteredItems = getProcessedVenues();
        renderVenueList(filteredItems);
        renderMapMarkers(filteredItems);

        if (!options.silent) {
          showToast(`✨ 已同步 ${resultMap.size} 間場所的 Google 真實交通時間`);
        }
      } else {
        updateGoogleSyncBarUI();
        if (!options.silent) {
          showToast('💡 Google 批次時間暫無可用結果，維持本地即時估算');
        }
      }
    } catch (_err) {
      if (batchSeq !== state.batchRequestSeq) return;
      state.batchSyncInFlight = false;
      updateGoogleSyncBarUI();
      if (!options.silent) {
        showToast('💡 Google 批次同步失敗，已維持本地即時估算');
      }
    }
  }

  /**
   * 啟動後背景非同步初始化 window.DaanRouting，絕不阻塞首屏渲染
   */
  async function initGoogleRoutingInBackground() {
    if (!window.DaanRouting || typeof window.DaanRouting.init !== 'function') {
      state.googleRoutingReady = false;
      updateGoogleSyncBarUI();
      return;
    }

    try {
      const enabled = await window.DaanRouting.init();
      state.googleRoutingReady = Boolean(enabled && window.DaanRouting.isEnabled());
      updateGoogleSyncBarUI();

      // 若背景初始化完成時已有選中場所，立即無縫升級為 Google 實時路況與路線
      if (state.googleRoutingReady && state.selectedVenueId) {
        updateSelectedRouteAndSheet({ flyMap: false });
      }
    } catch (_err) {
      state.googleRoutingReady = false;
      updateGoogleSyncBarUI();
    }
  }

  function refreshUI() {
    // 同步時間軸 UI 狀態
    const isHourMode = state.timeMode === 'hour';
    if (dom.btnAnyTime) dom.btnAnyTime.classList.toggle('is-active', !isHourMode);
    if (dom.btnNowTime) dom.btnNowTime.classList.toggle('is-active', isHourMode);
    if (dom.timeSliderWrap) dom.timeSliderWrap.classList.toggle('is-anytime', !isHourMode);
    if (dom.timeCurrentBadge) {
      dom.timeCurrentBadge.textContent = isHourMode
        ? `${formatHourLabel(state.selectedHour)} · ${t('open')}`
        : `${t('anytime')} (21:00–04:00)`;
    }

    if (dom.timeTicks) {
      dom.timeTicks.querySelectorAll('.time-tick').forEach((btn) => {
        const h = Number(btn.getAttribute('data-hour'));
        btn.classList.toggle('is-selected', isHourMode && h === state.selectedHour);
      });
    }

    if (dom.sidebarMrtNotice) {
      dom.sidebarMrtNotice.hidden = !(isHourMode && state.selectedHour >= 24);
    }

    // 同步起點顯示
    if (dom.currentOriginName) dom.currentOriginName.textContent = stationName(state.origin.name);
    if (dom.currentOriginCoords) {
      dom.currentOriginCoords.textContent = `${state.origin.lat.toFixed(4)}, ${state.origin.lng.toFixed(4)}`;
    }
    renderOriginMarker();

    // 計算篩選與排序清單
    const filteredItems = getProcessedVenues();
    renderVenueList(filteredItems);
    renderMapMarkers(filteredItems);

    // 若目前有選中場所，同步更新路線與詳情面板
    if (state.selectedVenueId) {
      updateSelectedRouteAndSheet({ flyMap: false });
    }
  }

  /* ========================================================================
     9. 互動操作處理器（選取場所、設定起點、GPS 定位、RWD 切換）
     ======================================================================== */

  function selectVenue(venueId, options = { scrollCard: false, flyMap: true }) {
    state.selectedVenueId = venueId;

    // 更新左側清單選取高亮
    if (dom.venueListContainer) {
      dom.venueListContainer.querySelectorAll('.venue-card').forEach((card) => {
        const isMatch = card.getAttribute('data-venue-id') === venueId;
        card.classList.toggle('is-selected', isMatch);
        if (isMatch && options.scrollCard) {
          card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });
    }

    // 更新地圖標記選取放大狀態
    const filteredItems = getProcessedVenues();
    renderMapMarkers(filteredItems);

    // 手機版若在純清單模式點擊卡片，自動切回雙欄或地圖方便看路線與詳情抽屜
    if (window.innerWidth <= 960 && document.body.getAttribute('data-mobile-view') === 'list') {
      setMobileView('map');
    }

    updateSelectedRouteAndSheet({ flyMap: Boolean(options.flyMap) });
  }

  function closeDetailSheet() {
    state.selectedVenueId = null;
    state.routeRequestSeq += 1;
    state.activeRouteSource = 'local';
    state.activeRoutingOverride = null;
    if (dom.detailSheet) dom.detailSheet.hidden = true;
    if (state.routeLayerGroup) state.routeLayerGroup.clearLayers();
    if (dom.venueListContainer) {
      dom.venueListContainer.querySelectorAll('.venue-card.is-selected').forEach((el) => {
        el.classList.remove('is-selected');
      });
    }
    const filteredItems = getProcessedVenues();
    renderMapMarkers(filteredItems);
  }

  function stopGeoWatch() {
    if (
      state.geoWatchId !== null &&
      navigator.geolocation &&
      typeof navigator.geolocation.clearWatch === 'function'
    ) {
      try {
        navigator.geolocation.clearWatch(state.geoWatchId);
      } catch (_err) {
        // 忽略清理例外
      }
    }
    state.geoWatchId = null;
  }

  function setOrigin(newOrigin, options = { fly: true }) {
    const nextSource = newOrigin.source || 'preset';
    const nextAcc =
      Number.isFinite(Number(newOrigin.accuracy)) && Number(newOrigin.accuracy) > 0
        ? Number(newOrigin.accuracy)
        : null;

    // 切換至捷運預設起點、地圖自訂起點或網路約略位置時，立即停止 watchPosition 追蹤，絕不與使用者搶控制權
    if (nextSource !== 'gps') {
      stopGeoWatch();
    }

    state.origin = {
      id: newOrigin.id || 'custom',
      name: newOrigin.name || '自訂出發點',
      lat: Number(newOrigin.lat),
      lng: Number(newOrigin.lng),
      source: nextSource,
      accuracy: nextSource === 'gps' ? nextAcc : null,
    };

    if (nextSource === 'gps' || nextSource === 'ip') {
      state.lastUserLocation = {
        lat: state.origin.lat,
        lng: state.origin.lng,
        accuracy: state.origin.accuracy,
        source: nextSource,
        name: state.origin.name,
      };
    }

    ensureTileProviderForCoords(state.origin.lat, state.origin.lng);
    resetBatchTravelState();

    if (dom.presetOriginSelect) {
      if (state.origin.source === 'preset') {
        dom.presetOriginSelect.value = state.origin.id;
      } else {
        dom.presetOriginSelect.value = '';
      }
    }

    refreshUI();

    // 若使用者先前已主動開啟 Google 批次同步，切換起點時節流重同步一次
    if (state.batchSyncOptIn && isGoogleRoutingReady()) {
      if (state.batchOriginTimer) window.clearTimeout(state.batchOriginTimer);
      state.batchOriginTimer = window.setTimeout(() => {
        syncGoogleBatchTravelTimes({ silent: true });
      }, 450);
    }

    if (options.fly && state.map && !state.selectedVenueId) {
      state.map.flyTo([state.origin.lat, state.origin.lng], Math.max(state.map.getZoom(), 14), {
        duration: 0.6,
      });
    }
  }

  function togglePickOriginMode(forceState) {
    const next = typeof forceState === 'boolean' ? forceState : !state.isPickingOrigin;
    state.isPickingOrigin = next;

    if (dom.btnPickOnMap) {
      dom.btnPickOnMap.setAttribute('aria-pressed', String(next));
      dom.btnPickOnMap.classList.toggle('is-active', next);
    }
    if (dom.btnPickOnMapLabel) {
      dom.btnPickOnMapLabel.textContent = next ? '點擊地圖中…' : '地圖自訂起點';
    }
    if (dom.mapPickBanner) {
      dom.mapPickBanner.hidden = !next;
    }
    if (dom.mapCanvas) {
      dom.mapCanvas.classList.toggle('is-picking-origin', next);
    }

    // 手機版若在清單模式開啟地圖選點，自動切到地圖檢視
    if (next && window.innerWidth <= 960 && document.body.getAttribute('data-mobile-view') === 'list') {
      setMobileView('map');
    }
  }

  function getLocationContextInfo() {
    const protocol = window.location && window.location.protocol ? String(window.location.protocol) : '';
    const isFileProtocol = protocol === 'file:';
    const isInsecureContext = typeof window.isSecureContext === 'boolean' && !window.isSecureContext;
    return { isFileProtocol, isInsecureContext };
  }

  function openGeoConsentModal() {
    if (!dom.geoConsentDialog) return;

    // 同步次按鈕的預設捷運起點名稱（預設：捷運忠孝復興站）
    if (window.DaanLanguage.locale === 'zh-Hant' && dom.btnGeoConsentDecline && state.origin && state.origin.name) {
      const cleanPresetName = state.origin.name.replace(/（.*?）|\(.*?\)/g, '').trim() || '捷運忠孝復興站';
      dom.btnGeoConsentDecline.textContent = `暫不使用（先用${cleanPresetName}）`;
    }

    // 明確區分 file:// 本機檔案協定與非 HTTPS 環境，預先給予清晰引導
    if (dom.geoConsentContextHint) {
      const { isFileProtocol, isInsecureContext } = getLocationContextInfo();
      if (isFileProtocol) {
        dom.geoConsentContextHint.textContent =
          '💡 偵測到您以本機檔案（file://）開啟，瀏覽器會封鎖精確 GPS 授權；按同意將嘗試以網路約略定位（可拖曳藍點微調）。如需精確 GPS，請雙擊資料夾內的「啟動大安深夜地圖.command」以 http://localhost:8000 開啟。';
        dom.geoConsentContextHint.hidden = false;
      } else if (isInsecureContext) {
        dom.geoConsentContextHint.textContent =
          '💡 偵測到目前為非安全連線環境，瀏覽器可能限制精確 GPS；按同意將嘗試定位並於受限時改用網路約略定位（可拖曳藍點微調），或改雙擊「啟動大安深夜地圖.command」以 http://localhost:8000 開啟。';
        dom.geoConsentContextHint.hidden = false;
      } else {
        dom.geoConsentContextHint.hidden = true;
      }
    }

    try {
      if (typeof dom.geoConsentDialog.showModal === 'function') {
        if (!dom.geoConsentDialog.open) {
          dom.geoConsentDialog.showModal();
        }
      } else {
        dom.geoConsentDialog.setAttribute('open', '');
      }
    } catch (_err) {
      dom.geoConsentDialog.setAttribute('open', '');
    }
  }

  function closeGeoConsentModal() {
    if (!dom.geoConsentDialog) return;
    try {
      if (typeof dom.geoConsentDialog.close === 'function' && dom.geoConsentDialog.open) {
        dom.geoConsentDialog.close();
      } else {
        dom.geoConsentDialog.removeAttribute('open');
      }
    } catch (_err) {
      dom.geoConsentDialog.removeAttribute('open');
    }
  }

  /**
   * 依使用者裝置平台動態提供精準的 1 行定位開啟指引（跨 iOS / Android / macOS / Windows）
   */
  function getPlatformLocationGuide() {
    const ua = (navigator && navigator.userAgent) ? navigator.userAgent : '';
    if (/iPhone|iPad|iPod/i.test(ua)) {
      return '請至「設定 → 隱私權與安全性 → 定位服務 → Safari（或本瀏覽器）」開啟「使用 App 期間」並允許準確位置';
    }
    if (/Android/i.test(ua)) {
      return '請點網址列左側鎖頭／權限圖示 → 權限 →「位置」改為允許，並確認手機已開啟「位置資訊」';
    }
    if (/Windows/i.test(ua)) {
      return '請點網址列左側權限圖示將「位置」改為允許，並確認「Windows 設定 → 隱私權與安全性 → 位置」已開啟';
    }
    if (/Macintosh|Mac OS X/i.test(ua)) {
      return '請點網址列左側權限圖示將「位置」改為允許，並確認「macOS 系統設定 → 隱私權與安全性 → 定位服務」已開啟本瀏覽器';
    }
    return '請點網址列左側網站權限將「位置」改為允許，並確認裝置系統定位服務已開啟';
  }

  /**
   * 無論使用者身在何處（大安區內、外縣市或海外／VPN），取得定位後立即飛至該位置並清楚標記
   */
  function focusMapForLocatedOrigin(latitude, longitude, isApproximate) {
    ensureTileProviderForCoords(latitude, longitude);
    if (!state.map) return;

    const targetZoom = isApproximate ? 14 : 16;
    state.userPannedMap = false;
    state.map.flyTo([latitude, longitude], targetZoom, { duration: 0.75 });
  }

  /**
   * 啟動高精度即時定位追蹤（watchPosition），自動收斂更準確的座標或隨移動更新標記，但不搶奪使用者已拖曳的視角
   */
  function startGeoWatch() {
    stopGeoWatch();
    if (!navigator.geolocation || typeof navigator.geolocation.watchPosition !== 'function') {
      return;
    }

    try {
      state.geoWatchId = navigator.geolocation.watchPosition(
        (pos) => {
          if (state.origin.source !== 'gps' || !pos || !pos.coords) return;

          const { latitude, longitude, accuracy } = pos.coords;
          if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return;

          const newAcc = Number.isFinite(Number(accuracy)) && Number(accuracy) > 0 ? Number(accuracy) : null;
          const movedMeters = haversineKm(state.origin.lat, state.origin.lng, latitude, longitude) * 1000;
          const isMoreAccurate = newAcc !== null && newAcc < state.bestGeoAccuracy - 1;
          const hasMeaningfulMove = movedMeters >= 12;

          if (!isMoreAccurate && !hasMeaningfulMove) return;

          if (newAcc !== null && newAcc < state.bestGeoAccuracy) {
            state.bestGeoAccuracy = newAcc;
          }

          const nearNote = findNearestPresetNote(latitude, longitude);
          setOrigin(
            {
              id: 'user-gps',
              name: nearNote ? `我的目前位置（${nearNote}）` : '我的目前設備位置',
              lat: latitude,
              lng: longitude,
              source: 'gps',
              accuracy: newAcc,
            },
            { fly: false }
          );
        },
        () => {
          // 背景收斂偶發錯誤時靜默保留目前定位，不干擾使用者瀏覽
        },
        {
          enableHighAccuracy: true,
          maximumAge: 0,
          timeout: 12000,
        }
      );
    } catch (_err) {
      state.geoWatchId = null;
    }
  }

  /**
   * 免 API Key、支援 HTTPS + CORS 的網路 IP 約略定位備援（僅在使用者明確點擊同意後呼叫）
   */
  async function fetchApproximateLocationByIp() {
    if (typeof window.fetch !== 'function') return null;

    const endpoints = [
      {
        name: 'geojs',
        url: 'https://get.geojs.io/v1/ip/geo.json',
        parse: (data) => {
          const lat = Number(data && data.latitude);
          const lng = Number(data && data.longitude);
          if (!Number.isFinite(lat) || !Number.isFinite(lng) || (lat === 0 && lng === 0)) return null;
          return { lat, lng, city: String((data && (data.city || data.region)) || '') };
        },
      },
      {
        name: 'ipwho',
        url: 'https://ipwho.is/',
        parse: (data) => {
          if (!data || data.success === false) return null;
          const lat = Number(data.latitude);
          const lng = Number(data.longitude);
          if (!Number.isFinite(lat) || !Number.isFinite(lng) || (lat === 0 && lng === 0)) return null;
          return { lat, lng, city: String(data.city || data.region || '') };
        },
      },
    ];

    for (const ep of endpoints) {
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = controller ? window.setTimeout(() => controller.abort(), 4000) : null;
      try {
        const res = await window.fetch(ep.url, controller ? { signal: controller.signal } : {});
        if (timer !== null) window.clearTimeout(timer);
        if (!res || !res.ok) continue;
        const data = await res.json();
        const parsed = ep.parse(data);
        if (parsed && Math.abs(parsed.lat) <= 90 && Math.abs(parsed.lng) <= 180) {
          return { ...parsed, provider: ep.name };
        }
      } catch (_err) {
        if (timer !== null) window.clearTimeout(timer);
      }
    }

    return null;
  }

  function handleGeolocationRequest() {
    const { isFileProtocol, isInsecureContext } = getLocationContextInfo();

    const setLocateButtonBusy = (busy, labelText) => {
      if (dom.btnLocateMe) dom.btnLocateMe.disabled = Boolean(busy);
      if (dom.btnLocateMeLabel) {
        dom.btnLocateMeLabel.textContent = labelText || (busy ? '定位偵測中…' : '使用目前位置');
      }
    };

    // Step A：非同步檢查瀏覽器權限狀態作為診斷參考，絕不阻塞點擊手勢內的 getCurrentPosition() 同步呼叫
    let detectedPermState = 'unknown';
    if (navigator.permissions && typeof navigator.permissions.query === 'function') {
      try {
        navigator.permissions
          .query({ name: 'geolocation' })
          .then((status) => {
            if (status && status.state) {
              detectedPermState = status.state;
            }
          })
          .catch(() => {});
      } catch (_err) {
        // 忽略部分瀏覽器不支援 permissions.query('geolocation')
      }
    }

    const onGpsSuccess = (pos) => {
      setLocateButtonBusy(false);

      const { latitude, longitude, accuracy } = pos.coords;
      const validAcc = Number.isFinite(Number(accuracy)) && Number(accuracy) > 0 ? Number(accuracy) : null;
      const distFromDaan = haversineKm(latitude, longitude, DAAN_CENTER[0], DAAN_CENTER[1]);
      const nearNote = findNearestPresetNote(latitude, longitude);
      const inTaiwan = isWithinTaiwanBounds(latitude, longitude);

      state.bestGeoAccuracy = validAcc !== null ? validAcc : Infinity;

      setOrigin(
        {
          id: 'user-gps',
          name: nearNote ? `我的目前位置（${nearNote}）` : '我的目前設備位置',
          lat: latitude,
          lng: longitude,
          source: 'gps',
          accuracy: validAcc,
        },
        { fly: false }
      );

      // 不論距離大安區多遠皆立即飛至使用者精準位置，確保第一眼就在地圖中央看到自己
      focusMapForLocatedOrigin(latitude, longitude, false);

      // 啟動高精度即時收斂與移動追蹤（若使用者稍後拖曳地圖瀏覽大安區，絕不搶走視角）
      startGeoWatch();

      const accText = validAcc !== null ? `（誤差約 ±${Math.round(validAcc)} 公尺）` : '';
      if (distFromDaan > 18) {
        setOriginStatus(
          `已標記您的設備位置${accText}，距大安區約 ${distFromDaan.toFixed(1)} km${inTaiwan ? '' : '（已自動切換全球街道底圖）'}；已依真實座標重算全部 ${state.venues.length} 間場所交通時間，點右上「🎯 大安核心」可隨時跳回大安區。`
        );
      } else {
        setOriginStatus(
          `已準確標記您的設備位置${accText}！地圖藍點與全部 ${state.venues.length} 間場所的四種交通時間已即時更新。`
        );
      }
      showToast('📍 已準確標記您的位置！所有場所抵達時間已更新');
    };

    // Step C：當精確 GPS 受限（file://、拒絕權限或訊號失敗）時，於使用者已同意前提下自動嘗試免 Key 網路 IP 約略定位備援
    const tryIpFallbackAfterGpsFailure = async (err) => {
      const errCode = err && typeof err.code === 'number' ? err.code : 0;
      const isDeniedLike = errCode === 1 || detectedPermState === 'denied';
      const gpsReasonTag = isFileProtocol
        ? '目前以本機檔案 file:// 開啟'
        : isDeniedLike || isInsecureContext
        ? '瀏覽器網站權限或系統定位服務未開啟'
        : '精確 GPS 逾時或暫無訊號';

      setLocateButtonBusy(true, '網路定位中…');
      setOriginStatus(`${gpsReasonTag}，正在為您嘗試免權限網路約略定位…`);

      const ipLoc = await fetchApproximateLocationByIp();
      setLocateButtonBusy(false);

      const platformGuide = getPlatformLocationGuide();

      if (ipLoc) {
        const distFromDaan = haversineKm(ipLoc.lat, ipLoc.lng, DAAN_CENTER[0], DAAN_CENTER[1]);
        setOrigin(
          {
            id: 'user-ip-approx',
            name: '我的約略位置（網路定位，可拖曳藍點微調）',
            lat: ipLoc.lat,
            lng: ipLoc.lng,
            source: 'ip',
            accuracy: null,
          },
          { fly: false }
        );

        // 無論使用者所在地區皆立即飛至約略位置並顯示常駐標籤，方便直接拖曳藍點精準微調
        focusMapForLocatedOrigin(ipLoc.lat, ipLoc.lng, true);

        const cityHint = ipLoc.city ? `（${ipLoc.city}周邊` : '（';
        const distHint = distFromDaan > 18 ? `，距大安區約 ${distFromDaan.toFixed(1)} km）` : '）';
        const enableTip = isFileProtocol
          ? '如需精確 GPS，請雙擊資料夾內的「啟動大安深夜地圖.command」以 http://localhost:8000 開啟。'
          : `如需精確 GPS：${platformGuide}。`;

        setOriginStatus(
          `瀏覽器未授予精確 GPS（原因：${gpsReasonTag}），已標記網路約略位置${cityHint}${distHint}並重算全部 ${state.venues.length} 間場所時間，可直接拖曳藍點微調。${enableTip}`,
          true
        );
        showToast('🌐 已標記網路約略位置，可直接拖曳藍點精準微調');
        return;
      }

      // GPS 與網路 IP 定位皆失敗：依 3 種原因給予跨平台清晰指引
      let statusMsg;
      let toastMsg;

      if (isFileProtocol) {
        statusMsg = `目前以本機檔案（file://）開啟，瀏覽器已封鎖精確 GPS 且無法連線網路定位，維持「${state.origin.name}」為起點；請雙擊資料夾內的「啟動大安深夜地圖.command」以 http://localhost:8000 開啟，或直接點擊地圖自訂起點。`;
        toastMsg = '💡 請雙擊「啟動大安深夜地圖.command」以 localhost 開啟精確定位';
      } else if (isDeniedLike || isInsecureContext) {
        statusMsg = `尚未取得裝置定位權限，已維持「${state.origin.name}」為起點；${platformGuide}，亦可先使用捷運站快選或點擊地圖自訂起點。`;
        toastMsg = '💡 請開啟瀏覽器／系統定位權限，或先點地圖自訂起點';
      } else {
        statusMsg = `裝置定位逾時或暫無訊號，且網路約略定位無法連線，已維持「${state.origin.name}」為起點；請稍後重試，或改選捷運站快選／點擊地圖設定起點。`;
        toastMsg = '⏳ 定位逾時或無訊號，可稍後重試或點擊地圖自訂起點';
      }

      setOriginStatus(statusMsg, true);
      showToast(toastMsg);
    };

    if (!navigator.geolocation) {
      tryIpFallbackAfterGpsFailure({ code: 2 });
      return;
    }

    stopGeoWatch();
    setLocateButtonBusy(true, '定位偵測中…');
    setOriginStatus(
      isFileProtocol
        ? '偵測到本機檔案模式，正在嘗試裝置定位（受限時將自動切換網路約略定位）…'
        : '正在向瀏覽器請求您的設備精確定位座標…'
    );

    // Step B（兩段式精確定位，強制 maximumAge: 0 避免讀到過期快取座標）：
    // 先試高精度 GPS；若遇訊號不可用 (2) 或逾時 (3) 自動改以 Wi-Fi 低精度重試一次
    navigator.geolocation.getCurrentPosition(
      onGpsSuccess,
      (firstErr) => {
        const code = firstErr && typeof firstErr.code === 'number' ? firstErr.code : 0;
        if (code === 2 || code === 3) {
          setOriginStatus('精確 GPS 訊號較弱，正改用 Wi-Fi／基地台定位重試中…');
          navigator.geolocation.getCurrentPosition(
            onGpsSuccess,
            (secondErr) => {
              tryIpFallbackAfterGpsFailure(secondErr || firstErr);
            },
            {
              enableHighAccuracy: false,
              timeout: 9000,
              maximumAge: 0,
            }
          );
          return;
        }

        // file:// 或 PERMISSION_DENIED (1) 立即進入網路 IP 約略定位備援
        tryIpFallbackAfterGpsFailure(firstErr);
      },
      {
        enableHighAccuracy: true,
        timeout: 7000,
        maximumAge: 0,
      }
    );
  }

  function resetAllFilters() {
    state.category = 'all';
    state.keyword = '';
    state.timeMode = 'any';
    state.sortBy = 'distance';

    if (dom.searchInput) dom.searchInput.value = '';
    if (dom.btnClearSearch) dom.btnClearSearch.hidden = true;
    if (dom.sortSelect) dom.sortSelect.value = 'distance';

    if (dom.categoryPills) {
      dom.categoryPills.querySelectorAll('.cat-pill').forEach((btn) => {
        const isAll = btn.getAttribute('data-category') === 'all';
        btn.classList.toggle('is-active', isAll);
        btn.setAttribute('aria-selected', String(isAll));
      });
    }

    refreshUI();
  }

  function setMobileView(viewMode) {
    document.body.setAttribute('data-mobile-view', viewMode);
    document.querySelectorAll('.mobile-switch-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-view') === viewMode);
    });
    if (state.map && viewMode !== 'list') {
      window.setTimeout(() => {
        state.map.invalidateSize();
      }, 60);
    }
  }

  /* ========================================================================
     10. 事件綁定與資料掛載偵測
     ======================================================================== */

  function populatePresetSelect() {
    if (!dom.presetOriginSelect) return;
    const optionsHtml = [
      `<option value="">— ${t('preset')} —</option>`,
      ...state.presets.map((p) => {
        const suffix = window.DaanLanguage.locale === 'zh-Hant' && p.note ? ` · ${p.note}` : '';
        return `<option value="${escapeHtml(p.id)}">${escapeHtml(stationName(p.name))}${escapeHtml(suffix)}</option>`;
      }),
    ].join('');
    dom.presetOriginSelect.innerHTML = optionsHtml;

    if (state.origin.source === 'preset') {
      dom.presetOriginSelect.value = state.origin.id;
    }
  }

  function bindEvents() {
    // 0. 開啟網站之裝置定位授權徵詢彈窗（同意時於點擊手勢內直接同步觸發設備定位）
    if (dom.btnGeoConsentAccept) {
      dom.btnGeoConsentAccept.addEventListener('click', () => {
        // 必須於使用者點擊事件內直接同步呼叫，避免 Safari / Chrome 視為非互動觸發而阻擋
        handleGeolocationRequest();
        closeGeoConsentModal();
      });
    }
    if (dom.btnGeoConsentDecline) {
      dom.btnGeoConsentDecline.addEventListener('click', () => {
        closeGeoConsentModal();
        showToast(`捷運 已先以「${state.origin.name}」為起點，隨時可按左側「使用目前位置」定位`);
      });
    }
    if (dom.geoConsentDialog) {
      // 支援按 Esc（原生 cancel 事件）關閉並維持預設捷運起點
      dom.geoConsentDialog.addEventListener('cancel', () => {
        showToast(`捷運 已維持預設起點「${state.origin.name}」，可隨時點擊左側重新定位`);
      });
      // 點擊遮罩背景亦可輕量關閉
      dom.geoConsentDialog.addEventListener('click', (e) => {
        if (e.target === dom.geoConsentDialog) {
          closeGeoConsentModal();
        }
      });
    }

    // 1. GPS 定位與地圖自訂選點
    if (dom.btnLocateMe) {
      dom.btnLocateMe.addEventListener('click', handleGeolocationRequest);
    }
    if (dom.btnPickOnMap) {
      dom.btnPickOnMap.addEventListener('click', () => togglePickOriginMode());
    }
    if (dom.btnCancelPick) {
      dom.btnCancelPick.addEventListener('click', () => togglePickOriginMode(false));
    }
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (dom.geoConsentDialog && dom.geoConsentDialog.open) {
          return;
        }
        if (state.isPickingOrigin) {
          togglePickOriginMode(false);
        } else if (state.selectedVenueId) {
          closeDetailSheet();
        }
      }
    });

    // 2. 預設起點下拉快選
    if (dom.presetOriginSelect) {
      dom.presetOriginSelect.addEventListener('change', (e) => {
        const chosenId = e.target.value;
        const found = state.presets.find((p) => p.id === chosenId);
        if (!found) return;
        togglePickOriginMode(false);
        setOriginStatus('');
        setOrigin({
          id: found.id,
          name: found.name,
          lat: found.lat,
          lng: found.lng,
          source: 'preset',
        });
        showToast(`捷運 起點已切換至「${found.name}」`);
      });
    }

    // 3. 關鍵字搜尋
    if (dom.searchInput) {
      dom.searchInput.addEventListener('input', (e) => {
        state.keyword = e.target.value || '';
        if (dom.btnClearSearch) {
          dom.btnClearSearch.hidden = state.keyword.length === 0;
        }
        refreshUI();
      });
    }
    if (dom.btnClearSearch) {
      dom.btnClearSearch.addEventListener('click', () => {
        state.keyword = '';
        if (dom.searchInput) {
          dom.searchInput.value = '';
          dom.searchInput.focus();
        }
        dom.btnClearSearch.hidden = true;
        refreshUI();
      });
    }

    // 4. 分類膠囊切換
    if (dom.categoryPills) {
      dom.categoryPills.addEventListener('click', (e) => {
        const pill = e.target.closest('.cat-pill');
        if (!pill) return;
        const cat = pill.getAttribute('data-category') || 'all';
        state.category = cat;
        dom.categoryPills.querySelectorAll('.cat-pill').forEach((btn) => {
          const active = btn === pill;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-selected', String(active));
        });
        refreshUI();
      });
    }

    // 5. 深夜時間軸控制 (21:00 ~ 04:00，對應數值 21 ~ 28)
    if (dom.btnAnyTime) {
      dom.btnAnyTime.addEventListener('click', () => {
        state.timeMode = 'any';
        resetBatchTravelState();
        refreshUI();
      });
    }
    if (dom.btnNowTime) {
      dom.btnNowTime.addEventListener('click', () => {
        state.timeMode = 'hour';
        const clock = getCurrentTaipeiClock();
        if (clock.nightHour >= 21 && clock.nightHour <= 28) {
          state.selectedHour = clock.nightHour;
          if (dom.timeRangeInput) dom.timeRangeInput.value = String(state.selectedHour);
        } else if (dom.timeRangeInput) {
          state.selectedHour = Number(dom.timeRangeInput.value) || 23;
        }
        resetBatchTravelState();
        refreshUI();
      });
    }
    if (dom.timeRangeInput) {
      dom.timeRangeInput.addEventListener('input', (e) => {
        state.timeMode = 'hour';
        state.selectedHour = Number(e.target.value);
        resetBatchTravelState();
        refreshUI();
      });
    }
    if (dom.timeTicks) {
      dom.timeTicks.addEventListener('click', (e) => {
        const tick = e.target.closest('.time-tick');
        if (!tick) return;
        const hourVal = Number(tick.getAttribute('data-hour'));
        if (!Number.isFinite(hourVal)) return;
        state.timeMode = 'hour';
        state.selectedHour = hourVal;
        if (dom.timeRangeInput) dom.timeRangeInput.value = String(hourVal);
        resetBatchTravelState();
        refreshUI();
      });
    }

    // 6. 排序切換與 Google 批次真實時間同步按鈕
    if (dom.sortSelect) {
      dom.sortSelect.addEventListener('change', (e) => {
        state.sortBy = e.target.value || 'distance';
        refreshUI();
      });
    }
    if (dom.btnSyncGoogleBatch) {
      dom.btnSyncGoogleBatch.addEventListener('click', () => {
        syncGoogleBatchTravelTimes({ silent: false });
      });
    }

    // 7. 清單場所卡片點擊與鍵盤 Enter 選取（事件委派）
    if (dom.venueListContainer) {
      dom.venueListContainer.addEventListener('click', (e) => {
        const card = e.target.closest('.venue-card');
        if (!card) return;
        const id = card.getAttribute('data-venue-id');
        if (id) selectVenue(id, { scrollCard: false, flyMap: true });
      });

      dom.venueListContainer.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        const card = e.target.closest('.venue-card');
        if (!card) return;
        e.preventDefault();
        const id = card.getAttribute('data-venue-id');
        if (id) selectVenue(id, { scrollCard: false, flyMap: true });
      });
    }

    // 8. 場所詳情面板關閉與交通卡片預覽互動
    if (dom.btnCloseDetail) {
      dom.btnCloseDetail.addEventListener('click', closeDetailSheet);
    }
    if (dom.detailContent) {
      dom.detailContent.addEventListener('click', (e) => {
        const modeCard = e.target.closest('.transit-mode-card');
        if (!modeCard) return;
        const mode = modeCard.getAttribute('data-travel-mode');
        if (mode && mode !== state.activeTravelMode) {
          state.activeTravelMode = mode;
          updateSelectedRouteAndSheet({ flyMap: true });
        }
      });
    }

    // 9. 地圖控制按鈕（我的位置、深夜暗色／街道明亮、大安核心視角、總覽標記）
    if (dom.btnFocusMyLocation) {
      dom.btnFocusMyLocation.addEventListener('click', () => {
        if (state.lastUserLocation) {
          const loc = state.lastUserLocation;
          // 若目前起點曾切至捷運站，點「我的位置」時同步恢復為使用者位置並立刻飛回標記
          if (state.origin.source !== loc.source) {
            setOrigin(
              {
                id: loc.source === 'gps' ? 'user-gps' : 'user-ip-approx',
                name: loc.name,
                lat: loc.lat,
                lng: loc.lng,
                source: loc.source,
                accuracy: loc.accuracy,
              },
              { fly: false }
            );
            if (loc.source === 'gps') startGeoWatch();
          }
          focusMapForLocatedOrigin(loc.lat, loc.lng, loc.source === 'ip');
          return;
        }
        // 尚未定位時，直接於點擊手勢內觸發設備定位
        handleGeolocationRequest();
      });
    }

    if (dom.btnToggleBasemap) {
      dom.btnToggleBasemap.addEventListener('click', () => {
        applyBasemapMode(state.basemapMode === 'dark' ? 'light' : 'dark');
      });
    }

    if (dom.btnResetView) {
      dom.btnResetView.addEventListener('click', () => {
        if (!state.map) return;
        ensureTileProviderForCoords(DAAN_CENTER[0], DAAN_CENTER[1]);
        state.map.flyTo(DAAN_CENTER, DEFAULT_ZOOM, { duration: 0.6 });
      });
    }

    if (dom.btnFitBounds) {
      dom.btnFitBounds.addEventListener('click', () => {
        if (!state.map) return;
        const items = getProcessedVenues();
        if (!items.length) {
          state.map.flyTo(DAAN_CENTER, DEFAULT_ZOOM, { duration: 0.6 });
          return;
        }
        const pts = items.map((it) => [it.venue.lat, it.venue.lng]);
        pts.push([state.origin.lat, state.origin.lng]);
        state.map.flyToBounds(L.latLngBounds(pts), {
          padding: [42, 42],
          maxZoom: 16,
          duration: 0.65,
        });
      });
    }
    if (dom.btnYouBike) {
      dom.btnYouBike.addEventListener('click', toggleYouBikeStations);
    }

    // 離開頁面時自動清理 watchPosition，避免持續耗電
    window.addEventListener('pagehide', stopGeoWatch);

    // 10. 手機版底部檢視模式切換
    document.querySelectorAll('.mobile-switch-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const view = btn.getAttribute('data-view') || 'split';
        setMobileView(view);
      });
    });

    window.addEventListener('resize', () => {
      if (state.map) state.map.invalidateSize();
    });
  }

  /**
   * 嘗試載入執行者 A 產出的 window.DAAN_VENUES 與 window.DAAN_PRESET_ORIGINS
   */
  function tryHydrateVenueData() {
    state.presets = normalizePresetOrigins(window.DAAN_PRESET_ORIGINS);

    // 若起點仍為預設且載入了新的 DAAN_PRESET_ORIGINS，對齊第一筆預設站點
    if (state.origin.source === 'preset' && state.presets.length > 0) {
      const matched = state.presets.find((p) => p.id === state.origin.id) || state.presets[0];
      state.origin = {
        id: matched.id,
        name: matched.name,
        lat: matched.lat,
        lng: matched.lng,
        source: 'preset',
      };
    }
    populatePresetSelect();

    if (Array.isArray(window.DAAN_VENUES) && window.DAAN_VENUES.length > 0) {
      state.venues = normalizeVenues(window.DAAN_VENUES);
      state.dataLoaded = state.venues.length > 0;
      refreshUI();
      return state.dataLoaded;
    }

    state.dataLoaded = false;
    refreshUI();
    return false;
  }

  /* ========================================================================
     11. 啟動入口
     ======================================================================== */

  function bindRoulette() {
    const dialog = document.getElementById('rouletteDialog');
    const disk = document.getElementById('rouletteDisk');
    const spin = document.getElementById('rouletteSpin');
    const result = document.getElementById('rouletteResult');
    const show = document.getElementById('rouletteShow');
    const tips = { bar: 'wheelTipBar', supper: 'wheelTipSupper', ktv: 'wheelTipKtv' };
    let picked = null;
    let lastId = null;
    let timer = null;

    function reset() {
      window.clearTimeout(timer);
      picked = null;
      spin.disabled = false;
      show.hidden = true;
      result.replaceChildren();
      disk.replaceChildren();
      disk.style.removeProperty('--wheel-slices');
      disk.style.removeProperty('--wheel-turn');
      disk.classList.remove('is-spinning');
    }

    document.querySelectorAll('[data-open-wheel]').forEach((button) => {
      button.addEventListener('click', () => dialog.showModal());
    });
    dialog.addEventListener('close', reset);
    dialog.addEventListener('change', reset);

    spin.addEventListener('click', () => {
      reset();
      const category = dialog.querySelector('input:checked').value;
      const pool = getProcessedVenues(category).map(({ venue }) => venue);
      if (!pool.length) {
        result.textContent = t('wheelEmpty');
        return;
      }

      // Draw a sample without replacement so the wheel stays legible.
      const entries = [];
      while (pool.length && entries.length < 6) {
        const index = Math.floor(Math.random() * pool.length);
        entries.push(pool.splice(index, 1)[0]);
      }
      const choices = entries.map((venue, index) => ({ venue, index }))
        .filter(({ venue }) => entries.length === 1 || venue.id !== lastId);
      const winner = choices[Math.floor(Math.random() * choices.length)];
      const slice = 360 / entries.length;
      const colors = ['#623459', '#473965', '#315064', '#753f47', '#365c56', '#504064'];
      disk.style.setProperty('--wheel-slices', entries.map((_, index) =>
        `${colors[index]} ${index * slice}deg ${(index + 1) * slice}deg`).join(', '));
      entries.forEach((venue, index) => {
        const label = document.createElement('span');
        label.className = 'roulette-wedge-label';
        label.textContent = venue.name;
        label.style.setProperty('--wedge-angle', `${(index + 0.5) * slice - 90}deg`);
        disk.append(label);
      });
      spin.disabled = true;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!reduced) {
        // Commit the reset angle before starting the next transition.
        disk.getBoundingClientRect();
        disk.classList.add('is-spinning');
      }
      disk.style.setProperty('--wheel-turn', `${1800 - (winner.index + 0.5) * slice}deg`);
      timer = window.setTimeout(() => {
        picked = winner.venue;
        lastId = picked.id;
        const name = document.createElement('strong');
        name.textContent = picked.name;
        const note = document.createElement('p');
        note.textContent = t(tips[category]);
        const details = document.createElement('p');
        details.textContent = [
          venueText(picked, 'hoursText'), venueText(picked, 'highlight'),
        ].filter(Boolean).join(' · ');
        result.replaceChildren(name, details, note);
        show.hidden = false;
        spin.disabled = false;
      }, reduced ? 0 : 1250);
    });

    show.addEventListener('click', () => {
      const venue = picked;
      if (!venue) return;
      dialog.close();
      dom.categoryPills.querySelector(`[data-category="${venue.category}"]`)?.click();
      selectVenue(venue.id, { scrollCard: true, flyMap: true });
    });
  }

  function bootstrap() {
    cacheDom();
    window.DaanLanguage.bind(() => {
      applyBasemapMode(state.basemapMode);
      populatePresetSelect();
      refreshUI();
      if (state.selectedVenueId) updateSelectedRouteAndSheet();
      if (state.youBikeVisible) {
        toggleYouBikeStations();
        toggleYouBikeStations();
      }
    });
    updateLiveClock();
    window.setInterval(updateLiveClock, 30000);

    initMap();
    bindEvents();
    bindRoulette();

    const loadedImmediately = tryHydrateVenueData();
    if (!loadedImmediately) {
      // 安全輪詢防呆：若 venues.js 稍晚非同步完成，偵測到即無縫渲染
      let attempts = 0;
      const pollId = window.setInterval(() => {
        attempts += 1;
        if (tryHydrateVenueData() || attempts >= 30) {
          window.clearInterval(pollId);
        }
      }, 1000);
    }

    // 背景非同步初始化 Google Maps Platform 交通時間服務（絕不阻塞首屏渲染）
    initGoogleRoutingInBackground();

    // 開啟網站時主動彈出質感定位授權徵詢視窗，同意後即使用設備定位
    openGeoConsentModal();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})();
