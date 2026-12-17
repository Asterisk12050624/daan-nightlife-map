'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import { formatPlanTime, nightWeekday, listTwoStopPlans, type TwoStopMood } from '../lib/two-stops';
import {
  DAAN_PRESET_ORIGINS,
  DAAN_VENUES,
  type Venue,
  type VenueCategory,
} from '../data/venues';
import {
  fetchBackendCurrentLocation,
  getLocationAccessStatus,
  grantLocationConsent,
  pushRealtimeLocation,
  revokeLocationConsent,
} from '../lib/location/client';
import type {
  LocationConsentStatus,
  LocationPoint,
  LocationSource,
  LocationUpdateInput,
} from '../lib/location/types';
import {
  LANGUAGE_OPTIONS,
  metroDirection,
  metroLine,
  readSavedLocale,
  saveLocale,
  stationName,
  t,
  venueText,
  type Locale,
} from '../lib/i18n';
import {
  CATEGORY_META,
  DAAN_MAP_CENTER,
  DEFAULT_MAP_ZOOM,
  TILE_ERROR_FALLBACK_THRESHOLD,
  TILE_PROVIDERS,
  buildLocalFallbackLatLngs,
  computeTravelEstimates,
  defaultNightHour,
  escapeHtml,
  evaluateVenueOpenState,
  fetchApproximateLocationByIp,
  fetchOsrmRoute,
  findNearestPresetNote,
  formatHourLabel,
  formatRoadKmText,
  formatSyncTimeLabel,
  getCurrentTaipeiClock,
  getPlatformLocationGuide,
  haversineKm,
  isWithinTaiwanBounds,
  matchesVenueKeyword,
  planMetroTrip,
  stationWalkMode,
  type ActiveOrigin,
  type BasemapMode,
  type MetroTripPlan,
  type OsrmRouteResult,
  type RouteDataSource,
  type RoutingOverride,
  type SortMode,
  type TravelEstimateResult,
  type TravelMode,
  type VenueOpenState,
  type YouBikeApiResponse,
  type YouBikeStation,
} from '../lib/travel';

type MobileViewMode = 'split' | 'map' | 'list';
type CategoryFilter = 'all' | VenueCategory;

interface ProcessedVenueItem {
  venue: Venue;
  openState: VenueOpenState;
  travel: TravelEstimateResult;
}

interface StoredUserLocation {
  lat: number;
  lng: number;
  accuracy: number | null;
  source: 'gps' | 'ip';
  name: string;
}

interface ToastItem {
  id: number;
  message: string;
}

const DEFAULT_PRESET = DAAN_PRESET_ORIGINS[0];
const BACKEND_SYNC_MIN_INTERVAL_MS = 2000;
const TIME_TICKS = [21, 22, 23, 24, 25, 26, 27, 28] as const;
const ALL_TRAVEL_MODES: readonly TravelMode[] = ['walking', 'bicycling', 'driving', 'transit'];
const ROULETTE_COLORS = [
  '#623459',
  '#473965',
  '#315064',
  '#753f47',
  '#365c56',
  '#504064',
] as const;
const ROULETTE_TIP_KEYS: Record<VenueCategory, string> = {
  bar: 'wheelTipBar',
  supper: 'wheelTipSupper',
  ktv: 'wheelTipKtv',
};
const ROULETTE_MOOD_OPTIONS: ReadonlyArray<{ value: VenueCategory; labelKey: string }> = [
  { value: 'bar', labelKey: 'wheelDrink' },
  { value: 'supper', labelKey: 'wheelEat' },
  { value: 'ktv', labelKey: 'wheelSing' },
];

function mapSymbolSvg(category: VenueCategory | 'bike'): string {
  return `<svg class="map-symbol" aria-hidden="true"><use href="#map-icon-${category}"></use></svg>`;
}

function createDefaultOrigin(): ActiveOrigin {
  return {
    id: DEFAULT_PRESET.id,
    name: DEFAULT_PRESET.name,
    lat: DEFAULT_PRESET.lat,
    lng: DEFAULT_PRESET.lng,
    source: 'preset',
    accuracy: null,
  };
}

export default function NightlifeMapClient({ feedbackEnabled }: { feedbackEnabled: boolean }) {
  /* ========================================================================
     1. 核心 UI、篩選、起點與後端定位授權狀態
     ======================================================================== */

  const [locale, setLocale] = useState<Locale>(() => readSavedLocale());
  const [clockTime, setClockTime] = useState<string>(() => getCurrentTaipeiClock().text);
  const [origin, setOriginState] = useState<ActiveOrigin>(createDefaultOrigin);
  const [lastUserLocation, setLastUserLocation] = useState<StoredUserLocation | null>(null);
  const [locatingPhase, setLocatingPhase] = useState<'gps' | 'ip' | null>(null);
  const [originStatus, setOriginStatus] = useState<{ text: string; isWarn: boolean } | null>(null);

  // 後端定位存取權與同步狀態
  const [backendConsentStatus, setBackendConsentStatus] = useState<LocationConsentStatus>('unset');
  const [backendOffline, setBackendOffline] = useState<boolean>(false);
  const [backendSyncing, setBackendSyncing] = useState<boolean>(false);
  const [backendExpiredNotice, setBackendExpiredNotice] = useState<boolean>(false);
  const [localGpsSyncDismissed, setLocalGpsSyncDismissed] = useState<boolean>(false);
  const [enablingBackendSync, setEnablingBackendSync] = useState<boolean>(false);
  const [lastBackendSyncAt, setLastBackendSyncAt] = useState<string | null>(null);
  const [revokingConsent, setRevokingConsent] = useState<boolean>(false);
  const [consentDialogOpen, setConsentDialogOpen] = useState<boolean>(false);

  // 篩選、搜尋、單一深夜時間軸與排序
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [keyword, setKeyword] = useState<string>('');
  const [selectedHour, setSelectedHour] = useState<number>(() => defaultNightHour());
  const [sortBy, setSortBy] = useState<SortMode>('distance');

  // 選中場所、路線（一般 3 模式 OSRM 與捷運出站步行 FOSSGIS 完全隔離）、YouBike 圖層與視角控制
  const [selectedVenueId, setSelectedVenueId] = useState<string | null>(null);
  const [activeTravelMode, setActiveTravelMode] = useState<TravelMode>('driving');
  const [directRouteSource, setDirectRouteSource] = useState<RouteDataSource>('local');
  const [directRouteOverride, setDirectRouteOverride] = useState<RoutingOverride | null>(null);
  const [metroWalkSource, setMetroWalkSource] = useState<RouteDataSource>('local');
  const [metroWalkOverride, setMetroWalkOverride] = useState<RoutingOverride | null>(null);
  const [basemapMode, setBasemapMode] = useState<BasemapMode>('dark');
  const [mobileView, setMobileView] = useState<MobileViewMode>('split');
  const [youBikeVisible, setYouBikeVisible] = useState<boolean>(false);
  const [youBikeStatusText, setYouBikeStatusText] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // 今晚去哪？深夜推薦轉盤狀態
  const [rouletteOpen, setRouletteOpen] = useState<boolean>(false);
  const [rouletteMood, setRouletteMood] = useState<VenueCategory>('bar');
  const [rouletteEntries, setRouletteEntries] = useState<Venue[]>([]);
  const [rouletteSlices, setRouletteSlices] = useState<string | null>(null);
  const [rouletteTurnDeg, setRouletteTurnDeg] = useState<number>(0);
  const [rouletteAnimated, setRouletteAnimated] = useState<boolean>(false);
  const [rouletteSpinning, setRouletteSpinning] = useState<boolean>(false);
  const [roulettePicked, setRoulettePicked] = useState<Venue | null>(null);
  const [rouletteEmpty, setRouletteEmpty] = useState<boolean>(false);
  const [twoStopsMood, setTwoStopsMood] = useState<TwoStopMood | null>(null);
  const [twoStopsDeparture, setTwoStopsDeparture] = useState<string | null>(null);
  const [twoStopsStay, setTwoStopsStay] = useState(90);
  const [twoStopsIndex, setTwoStopsIndex] = useState(0);
  const [twoStopsOpen, setTwoStopsOpen] = useState(false);
  useEffect(() => {
    if (window.location.hash === '#two-stops') {
      setRouletteOpen(true);
      setTwoStopsOpen(true);
    }
  }, []);

  /* ========================================================================
     2. Leaflet 實例與非同步競態／節流 Refs
     ======================================================================== */

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const tileProviderIdxRef = useRef<number>(0);
  const nlscFailedRef = useRef<boolean>(false);
  const autoOverseasRef = useRef<boolean>(false);

  const originMarkerRef = useRef<L.Marker | null>(null);
  const originCircleRef = useRef<L.Circle | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const routeLayerRef = useRef<L.LayerGroup | null>(null);
  const youBikeLayerRef = useRef<L.LayerGroup | null>(null);
  const youBikeAbortRef = useRef<AbortController | null>(null);
  const youBikeDataRef = useRef<{
    stations: YouBikeStation[];
    updatedAt?: string;
    stale?: boolean;
  } | null>(null);
  const youBikeErrorRef = useRef<boolean>(false);
  const youBikeVisibleRef = useRef<boolean>(false);
  youBikeVisibleRef.current = youBikeVisible;
  const consentDialogRef = useRef<HTMLDialogElement | null>(null);
  const rouletteDialogRef = useRef<HTMLDialogElement | null>(null);
  const rouletteTimerRef = useRef<number | null>(null);
  const rouletteRafRef = useRef<number | null>(null);
  const rouletteLastIdRef = useRef<string | null>(null);

  const localeRef = useRef<Locale>(locale);
  localeRef.current = locale;
  const lastCameraRouteKeyRef = useRef<string>('');

  const originRef = useRef<ActiveOrigin>(origin);
  originRef.current = origin;
  const selectedVenueIdRef = useRef<string | null>(selectedVenueId);
  selectedVenueIdRef.current = selectedVenueId;
  const activeTravelModeRef = useRef<TravelMode>(activeTravelMode);
  activeTravelModeRef.current = activeTravelMode;
  const backendConsentRef = useRef<LocationConsentStatus>(backendConsentStatus);
  backendConsentRef.current = backendConsentStatus;

  const geoWatchIdRef = useRef<number | null>(null);
  const bestGeoAccuracyRef = useRef<number>(Infinity);
  const userPannedMapRef = useRef<boolean>(false);

  const osrmCacheRef = useRef<Map<string, OsrmRouteResult>>(new Map());
  const routeReqSeqRef = useRef<number>(0);
  const activeRouteLatLngsRef = useRef<Array<[number, number]> | null>(null);
  const directRouteOverrideRef = useRef<RoutingOverride | null>(null);
  directRouteOverrideRef.current = directRouteOverride;
  const metroWalkOverrideRef = useRef<RoutingOverride | null>(null);
  metroWalkOverrideRef.current = metroWalkOverride;

  // 後端同步節流與 429 退避控制
  const lastSyncSentMsRef = useRef<number>(0);
  const syncBackoffUntilMsRef = useRef<number>(0);
  const pendingBackendPayloadRef = useRef<LocationUpdateInput | null>(null);
  const syncTimerRef = useRef<number | null>(null);
  const toastSeqRef = useRef<number>(0);

  const showToast = useCallback((message: string, durationMs = 3400) => {
    const id = ++toastSeqRef.current;
    setToasts((prev) => [...prev.slice(-2), { id, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, durationMs);
  }, []);

  /* ========================================================================
     3. 免 API Key 三層備援底圖與台灣／全球自動切換
     ======================================================================== */

  const mountTileProvider = useCallback((providerIndex: number) => {
    const map = mapRef.current;
    const provider = TILE_PROVIDERS[providerIndex];
    if (!map || !provider) return;

    tileProviderIdxRef.current = providerIndex;

    if (tileLayerRef.current) {
      tileLayerRef.current.off();
      map.removeLayer(tileLayerRef.current);
      tileLayerRef.current = null;
    }

    let consecutiveErrors = 0;
    let fallbackTriggered = false;

    const tileOpts: L.TileLayerOptions & { referrerPolicy?: ReferrerPolicy } = {
      maxZoom: provider.maxZoom,
      attribution: provider.attribution,
      className: 'daan-basemap-tiles',
      ...(provider.referrerPolicy ? { referrerPolicy: provider.referrerPolicy } : {}),
    };
    const layer = L.tileLayer(provider.url, tileOpts);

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
        if (providerIndex === 0) nlscFailedRef.current = true;
        mountTileProvider(providerIndex + 1);
      }
    });

    tileLayerRef.current = layer.addTo(map);
  }, []);

  const ensureTileProviderForCoords = useCallback(
    (lat: number, lng: number) => {
      if (!mapRef.current) return;
      const inTaiwan = isWithinTaiwanBounds(lat, lng);
      if (!inTaiwan) {
        if (tileProviderIdxRef.current === 0) {
          autoOverseasRef.current = true;
          mountTileProvider(1);
        }
      } else if (
        autoOverseasRef.current &&
        !nlscFailedRef.current &&
        tileProviderIdxRef.current !== 0
      ) {
        autoOverseasRef.current = false;
        mountTileProvider(0);
      }
    },
    [mountTileProvider]
  );

  const focusMapForLocatedOrigin = useCallback(
    (lat: number, lng: number, isApproximate: boolean) => {
      ensureTileProviderForCoords(lat, lng);
      const map = mapRef.current;
      if (!map) return;
      userPannedMapRef.current = false;
      map.flyTo([lat, lng], isApproximate ? 14 : 16, { duration: 0.75 });
    },
    [ensureTileProviderForCoords]
  );

  /* ========================================================================
     4. 停止定位追蹤與後端即時同步（含 2 秒節流、429 退避、403 自動停追蹤）
     ======================================================================== */

  const stopGeoWatch = useCallback(() => {
    if (
      geoWatchIdRef.current !== null &&
      typeof navigator !== 'undefined' &&
      navigator.geolocation &&
      typeof navigator.geolocation.clearWatch === 'function'
    ) {
      try {
        navigator.geolocation.clearWatch(geoWatchIdRef.current);
      } catch {
        // 忽略瀏覽器清理例外
      }
    }
    geoWatchIdRef.current = null;
  }, []);

  const clearPendingBackendSync = useCallback(() => {
    pendingBackendPayloadRef.current = null;
    if (syncTimerRef.current !== null) {
      window.clearTimeout(syncTimerRef.current);
      syncTimerRef.current = null;
    }
  }, []);

  const flushBackendLocationSync = useCallback(async () => {
    const payload = pendingBackendPayloadRef.current;
    if (!payload) return;
    if (backendConsentRef.current !== 'granted') {
      pendingBackendPayloadRef.current = null;
      return;
    }

    const now = Date.now();
    const earliestAllowed = Math.max(
      lastSyncSentMsRef.current + BACKEND_SYNC_MIN_INTERVAL_MS,
      syncBackoffUntilMsRef.current
    );

    if (now < earliestAllowed) {
      if (syncTimerRef.current === null) {
        syncTimerRef.current = window.setTimeout(() => {
          syncTimerRef.current = null;
          void flushBackendLocationSync();
        }, earliestAllowed - now + 40);
      }
      return;
    }

    pendingBackendPayloadRef.current = null;
    lastSyncSentMsRef.current = now;
    setBackendSyncing(true);

    const syncRes = await pushRealtimeLocation(payload);
    setBackendSyncing(false);

    if (syncRes.ok) {
      setBackendOffline(false);
      setLastBackendSyncAt(syncRes.location.serverReceivedAt);
      return;
    }

    const errCode = syncRes.error.code;
    if (
      errCode === 'LOCATION_CONSENT_REQUIRED' ||
      errCode === 'LOCATION_CONSENT_EXPIRED' ||
      errCode === 'LOCATION_SESSION_INVALID'
    ) {
      stopGeoWatch();
      clearPendingBackendSync();
      backendConsentRef.current = 'unset';
      setBackendConsentStatus('unset');
      setBackendExpiredNotice(true);
      setLastBackendSyncAt(null);
      setOriginStatus({
        text: t(localeRef.current, 'backendExpired'),
        isWarn: true,
      });
      showToast(`🔒 ${t(localeRef.current, 'backendExpired')}`);
      return;
    }

    if (errCode === 'LOCATION_RATE_LIMITED') {
      const retryMs = Math.max(1600, syncRes.error.retryAfterMs ?? 2000);
      syncBackoffUntilMsRef.current = Date.now() + retryMs;
      pendingBackendPayloadRef.current = payload;
      if (syncTimerRef.current === null) {
        syncTimerRef.current = window.setTimeout(() => {
          syncTimerRef.current = null;
          void flushBackendLocationSync();
        }, retryMs + 60);
      }
      return;
    }

    if (errCode === 'INTERNAL_ERROR') {
      setBackendOffline(true);
    }
  }, [clearPendingBackendSync, showToast, stopGeoWatch]);

  const queueBackendLocationSync = useCallback(
    (payload: LocationUpdateInput) => {
      pendingBackendPayloadRef.current = payload;
      if (backendConsentRef.current === 'granted') {
        void flushBackendLocationSync();
      }
    },
    [flushBackendLocationSync]
  );

  const updateOrigin = useCallback(
    (nextOrigin: ActiveOrigin, options?: { fly?: boolean; syncBackend?: boolean }) => {
      if (nextOrigin.source !== 'gps') {
        stopGeoWatch();
      }

      setOriginState(nextOrigin);
      originRef.current = nextOrigin;

      if (nextOrigin.source === 'gps' || nextOrigin.source === 'ip') {
        setLastUserLocation({
          lat: nextOrigin.lat,
          lng: nextOrigin.lng,
          accuracy: nextOrigin.accuracy,
          source: nextOrigin.source,
          name: nextOrigin.name,
        });
      }

      ensureTileProviderForCoords(nextOrigin.lat, nextOrigin.lng);

      if (options?.syncBackend) {
        const backendSource: LocationSource =
          nextOrigin.source === 'gps'
            ? 'gps'
            : nextOrigin.source === 'ip'
            ? 'ip'
            : 'manual';
        queueBackendLocationSync({
          lat: nextOrigin.lat,
          lng: nextOrigin.lng,
          accuracy: nextOrigin.accuracy,
          source: backendSource,
          capturedAt: new Date().toISOString(),
          label: nextOrigin.name,
        });
      }

      if (options?.fly && mapRef.current && !selectedVenueIdRef.current) {
        mapRef.current.flyTo(
          [nextOrigin.lat, nextOrigin.lng],
          Math.max(mapRef.current.getZoom(), 14),
          { duration: 0.6 }
        );
      }
    },
    [ensureTileProviderForCoords, queueBackendLocationSync, stopGeoWatch]
  );

  /* ========================================================================
     5. 高精度即時追蹤（maximumAge: 0 + watchPosition）＋ 兩段式 GPS ＋ IP 備援
     ======================================================================== */

  const startGeoWatch = useCallback(() => {
    stopGeoWatch();
    if (
      typeof navigator === 'undefined' ||
      !navigator.geolocation ||
      typeof navigator.geolocation.watchPosition !== 'function'
    ) {
      return;
    }

    try {
      geoWatchIdRef.current = navigator.geolocation.watchPosition(
        (pos) => {
          if (originRef.current.source !== 'gps') return;
          const { latitude, longitude, accuracy, heading, speed } = pos.coords;
          if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return;

          const newAcc =
            Number.isFinite(accuracy) && accuracy > 0 ? Number(accuracy) : null;
          const movedMeters =
            haversineKm(originRef.current.lat, originRef.current.lng, latitude, longitude) * 1000;
          const isMoreAccurate =
            newAcc !== null && newAcc < bestGeoAccuracyRef.current - 1;
          const hasMeaningfulMove = movedMeters >= 12;

          if (!isMoreAccurate && !hasMeaningfulMove) return;

          if (newAcc !== null && newAcc < bestGeoAccuracyRef.current) {
            bestGeoAccuracyRef.current = newAcc;
          }

          const nearNote = findNearestPresetNote(latitude, longitude, DAAN_PRESET_ORIGINS);
          const name = nearNote ? `我的目前位置（${nearNote}）` : '我的目前設備位置';

          updateOrigin(
            {
              id: 'user-gps',
              name,
              lat: latitude,
              lng: longitude,
              source: 'gps',
              accuracy: newAcc,
            },
            { fly: false, syncBackend: false }
          );

          queueBackendLocationSync({
            lat: latitude,
            lng: longitude,
            accuracy: newAcc,
            heading: Number.isFinite(heading ?? NaN) ? heading : null,
            speed: Number.isFinite(speed ?? NaN) ? speed : null,
            source: 'gps',
            capturedAt: new Date(pos.timestamp || Date.now()).toISOString(),
            label: name,
          });
        },
        () => {
          // 背景收斂失敗時維持現有座標，不干擾瀏覽
        },
        {
          enableHighAccuracy: true,
          maximumAge: 0,
          timeout: 12000,
        }
      );
    } catch {
      geoWatchIdRef.current = null;
    }
  }, [queueBackendLocationSync, stopGeoWatch, updateOrigin]);

  const startDeviceGeolocation = useCallback(
    (options?: { ensureBackendConsent?: boolean }) => {
      const isFileProtocol =
        typeof window !== 'undefined' && window.location.protocol === 'file:';
      const isInsecureContext =
        typeof window !== 'undefined' &&
        typeof window.isSecureContext === 'boolean' &&
        !window.isSecureContext;

      // 若尚未取得後端授權且為使用者主動觸發定位，於背景簽發 HttpOnly Cookie 授權
      if (options?.ensureBackendConsent && backendConsentRef.current !== 'granted') {
        void grantLocationConsent({ scope: 'realtime_map' }).then((consentRes) => {
          if (consentRes.ok && consentRes.status === 'granted') {
            backendConsentRef.current = 'granted';
            setBackendConsentStatus('granted');
            setBackendExpiredNotice(false);
            setBackendOffline(false);
            void flushBackendLocationSync();
          } else {
            setBackendOffline(true);
          }
        });
      }

      let detectedPermState = 'unknown';
      if (
        typeof navigator !== 'undefined' &&
        navigator.permissions &&
        typeof navigator.permissions.query === 'function'
      ) {
        try {
          navigator.permissions
            .query({ name: 'geolocation' as PermissionName })
            .then((status) => {
              if (status?.state) detectedPermState = status.state;
            })
            .catch(() => {});
        } catch {
          // 忽略瀏覽器不支援
        }
      }

      const onGpsSuccess = (pos: GeolocationPosition) => {
        setLocatingPhase(null);
        const { latitude, longitude, accuracy, heading, speed } = pos.coords;
        const validAcc =
          Number.isFinite(accuracy) && accuracy > 0 ? Number(accuracy) : null;
        const distFromDaan = haversineKm(latitude, longitude, DAAN_MAP_CENTER[0], DAAN_MAP_CENTER[1]);
        const nearNote = findNearestPresetNote(latitude, longitude, DAAN_PRESET_ORIGINS);
        const inTaiwan = isWithinTaiwanBounds(latitude, longitude);
        const name = nearNote ? `我的目前位置（${nearNote}）` : '我的目前設備位置';

        bestGeoAccuracyRef.current = validAcc !== null ? validAcc : Infinity;

        updateOrigin(
          {
            id: 'user-gps',
            name,
            lat: latitude,
            lng: longitude,
            source: 'gps',
            accuracy: validAcc,
          },
          { fly: false, syncBackend: false }
        );

        queueBackendLocationSync({
          lat: latitude,
          lng: longitude,
          accuracy: validAcc,
          heading: Number.isFinite(heading ?? NaN) ? heading : null,
          speed: Number.isFinite(speed ?? NaN) ? speed : null,
          source: 'gps',
          capturedAt: new Date(pos.timestamp || Date.now()).toISOString(),
          label: name,
        });

        focusMapForLocatedOrigin(latitude, longitude, false);
        startGeoWatch();

        const accText = validAcc !== null ? `（誤差約 ±${Math.round(validAcc)} 公尺）` : '';
        if (distFromDaan > 18) {
          setOriginStatus({
            text: `已標記您的設備位置${accText}，距大安區約 ${distFromDaan.toFixed(1)} km${inTaiwan ? '' : '（已自動切換全球街道底圖）'}；已重算全部 ${DAAN_VENUES.length} 間場所交通時間，點右上「🎯 大安核心」可隨時跳回大安區。`,
            isWarn: false,
          });
        } else {
          setOriginStatus({
            text: `已準確標記您的設備位置${accText}！地圖藍點與全部 ${DAAN_VENUES.length} 間場所的四種交通時間已即時更新。`,
            isWarn: false,
          });
        }
        showToast('📍 已準確標記您的位置！所有場所抵達時間已更新');
      };

      const tryIpFallback = async (errCode: number) => {
        const isDeniedLike = errCode === 1 || detectedPermState === 'denied';
        const gpsReasonTag = isFileProtocol
          ? '目前以本機檔案 file:// 開啟'
          : isDeniedLike || isInsecureContext
          ? '瀏覽器網站權限或系統定位服務未開啟'
          : '精確 GPS 逾時或暫無訊號';

        setLocatingPhase('ip');
        setOriginStatus({
          text: `${gpsReasonTag}，正在為您嘗試免權限網路約略定位…`,
          isWarn: false,
        });

        const ipLoc = await fetchApproximateLocationByIp();
        setLocatingPhase(null);
        const platformGuide = getPlatformLocationGuide();

        if (ipLoc) {
          const distFromDaan = haversineKm(ipLoc.lat, ipLoc.lng, DAAN_MAP_CENTER[0], DAAN_MAP_CENTER[1]);
          const approxName = '我的約略位置（網路定位，可拖曳藍點微調）';

          updateOrigin(
            {
              id: 'user-ip-approx',
              name: approxName,
              lat: ipLoc.lat,
              lng: ipLoc.lng,
              source: 'ip',
              accuracy: null,
            },
            { fly: false, syncBackend: true }
          );

          focusMapForLocatedOrigin(ipLoc.lat, ipLoc.lng, true);

          const cityHint = ipLoc.city ? `（${ipLoc.city}周邊` : '（';
          const distHint = distFromDaan > 18 ? `，距大安區約 ${distFromDaan.toFixed(1)} km）` : '）';

          setOriginStatus({
            text: `瀏覽器未授予精確 GPS（原因：${gpsReasonTag}），已標記網路約略位置${cityHint}${distHint}並重算全部 ${DAAN_VENUES.length} 間場所時間，可直接拖曳藍點微調。如需精確 GPS：${platformGuide}。`,
            isWarn: true,
          });
          showToast('🌐 已標記網路約略位置，可直接拖曳藍點精準微調');
          return;
        }

        const msg =
          isDeniedLike || isInsecureContext
            ? `尚未取得裝置定位權限，已維持「${originRef.current.name}」為起點；${platformGuide}，亦可先使用捷運站快選或點擊地圖自訂起點。`
            : `裝置定位逾時或暫無訊號，且網路約略定位無法連線，已維持「${originRef.current.name}」為起點；請稍後重試，或點擊地圖設定起點。`;

        setOriginStatus({ text: msg, isWarn: true });
        showToast('💡 暫無法取得定位，可開啟定位權限或改選捷運站起點');
      };

      if (typeof navigator === 'undefined' || !navigator.geolocation) {
        void tryIpFallback(2);
        return;
      }

      stopGeoWatch();
      setLocatingPhase('gps');
      setOriginStatus({
        text: '正在向瀏覽器請求您的設備精確定位座標…',
        isWarn: false,
      });

      // 兩段式 GPS（強制 maximumAge: 0）：高精度逾時或無訊號時自動降級 Wi-Fi 定位重試
      navigator.geolocation.getCurrentPosition(
        onGpsSuccess,
        (firstErr) => {
          const code = firstErr?.code ?? 0;
          if (code === 2 || code === 3) {
            setOriginStatus({
              text: '精確 GPS 訊號較弱，正改用 Wi-Fi／基地台定位重試中…',
              isWarn: false,
            });
            navigator.geolocation.getCurrentPosition(
              onGpsSuccess,
              (secondErr) => {
                void tryIpFallback(secondErr?.code ?? code);
              },
              { enableHighAccuracy: false, timeout: 9000, maximumAge: 0 }
            );
            return;
          }
          void tryIpFallback(code);
        },
        { enableHighAccuracy: true, timeout: 7000, maximumAge: 0 }
      );
    },
    [
      flushBackendLocationSync,
      focusMapForLocatedOrigin,
      queueBackendLocationSync,
      showToast,
      startGeoWatch,
      stopGeoWatch,
      updateOrigin,
    ]
  );

  /* ========================================================================
     6. 同意授權 / 撤回授權（完整後端隱私閉環）
     ======================================================================== */

  const handleAcceptLocationConsent = useCallback(() => {
    // 1. 於使用者點擊手勢內直接同步呼叫瀏覽器定位，避免 Safari/Chrome 阻擋
    startDeviceGeolocation({ ensureBackendConsent: true });
    // 2. 關閉徵詢視窗
    setConsentDialogOpen(false);
  }, [startDeviceGeolocation]);

  const handleDeclineLocationConsent = useCallback(() => {
    setConsentDialogOpen(false);
    showToast(`🚇 已先以「${originRef.current.name}」為起點，隨時可點擊地圖上的「我的位置」啟用定位`);
  }, [showToast]);

  const handleEnableBackendSync = useCallback(async () => {
    setEnablingBackendSync(true);
    const consentRes = await grantLocationConsent({ scope: 'realtime_map' });
    setEnablingBackendSync(false);

    if (consentRes.ok && consentRes.status === 'granted') {
      backendConsentRef.current = 'granted';
      setBackendConsentStatus('granted');
      setBackendExpiredNotice(false);
      setLocalGpsSyncDismissed(false);
      setBackendOffline(false);

      const cur = originRef.current;
      const backendSource: LocationSource =
        cur.source === 'gps' ? 'gps' : cur.source === 'ip' ? 'ip' : 'manual';
      queueBackendLocationSync({
        lat: cur.lat,
        lng: cur.lng,
        accuracy: cur.accuracy,
        source: backendSource,
        capturedAt: new Date().toISOString(),
        label: cur.name,
      });
      showToast(`🟢 ${t(localeRef.current, 'backendGranted')}`);
    } else {
      setBackendOffline(true);
      showToast(`🟡 ${t(localeRef.current, 'backendOffline')}`);
    }
  }, [queueBackendLocationSync, showToast]);

  const handleRevokeLocationConsent = useCallback(async () => {
    setRevokingConsent(true);
    stopGeoWatch();
    clearPendingBackendSync();

    const res = await revokeLocationConsent();
    setRevokingConsent(false);

    backendConsentRef.current = 'revoked';
    setBackendConsentStatus('revoked');
    setBackendExpiredNotice(false);
    setLastBackendSyncAt(null);
    setLastUserLocation(null);
    setBackendOffline(!res.ok);

    const presetOrigin = createDefaultOrigin();
    updateOrigin(presetOrigin, { fly: false, syncBackend: false });

    if (mapRef.current) {
      ensureTileProviderForCoords(DAAN_MAP_CENTER[0], DAAN_MAP_CENTER[1]);
      mapRef.current.flyTo(DAAN_MAP_CENTER, DEFAULT_MAP_ZOOM, { duration: 0.6 });
    }

    setOriginStatus({
      text: t(localeRef.current, 'revokedToast'),
      isWarn: false,
    });
    showToast(`🔒 ${t(localeRef.current, 'revokedToast')}`);
  }, [clearPendingBackendSync, ensureTileProviderForCoords, showToast, stopGeoWatch, updateOrigin]);

  /* ========================================================================
     7. 篩選、排序與詳情運算
     ======================================================================== */

  const { processedVenues, categoryCounts, timeAndSearchVenues } = useMemo(() => {
    const matched: ProcessedVenueItem[] = [];

    for (const venue of DAAN_VENUES) {
      if (!matchesVenueKeyword(venue, keyword, locale)) continue;

      const openState = evaluateVenueOpenState(venue, selectedHour, locale);
      if (!openState.isOpen) continue;

      const travel = computeTravelEstimates(
        origin,
        venue,
        selectedHour,
        activeTravelMode,
        null,
        locale
      );
      matched.push({ venue, openState, travel });
    }

    const counts: Record<CategoryFilter, number> = {
      all: matched.length,
      supper: 0,
      bar: 0,
      ktv: 0,
    };
    for (const item of matched) {
      counts[item.venue.category] += 1;
    }

    const filtered =
      category === 'all' ? matched : matched.filter((item) => item.venue.category === category);

    filtered.sort((a, b) => {
      if (sortBy === 'rating') {
        if (b.venue.rating !== a.venue.rating) return b.venue.rating - a.venue.rating;
        return a.travel.roadKm - b.travel.roadKm;
      }
      if (sortBy === 'late') {
        const sA = a.venue.is24Hours
          ? 99
          : a.venue.closeHour <= 12
          ? a.venue.closeHour + 24
          : a.venue.closeHour;
        const sB = b.venue.is24Hours
          ? 99
          : b.venue.closeHour <= 12
          ? b.venue.closeHour + 24
          : b.venue.closeHour;
        if (sB !== sA) return sB - sA;
        return a.travel.roadKm - b.travel.roadKm;
      }
      return a.travel.roadKm - b.travel.roadKm;
    });

    return {
      processedVenues: filtered,
      categoryCounts: counts,
      timeAndSearchVenues: matched,
    };
  }, [activeTravelMode, category, keyword, locale, origin, selectedHour, sortBy]);

  const selectedVenue = useMemo(
    () => (selectedVenueId ? DAAN_VENUES.find((v) => v.id === selectedVenueId) ?? null : null),
    [selectedVenueId]
  );

  const selectedMetroTrip = useMemo(
    () => (selectedVenue ? planMetroTrip(origin, selectedVenue) : null),
    [origin, selectedVenue]
  );

  const isStationWalk = activeTravelMode === 'transit' && Boolean(selectedMetroTrip);

  const selectedVenueTravel = useMemo(() => {
    if (!selectedVenue) return null;
    const travel = computeTravelEstimates(
      origin,
      selectedVenue,
      selectedHour,
      activeTravelMode,
      directRouteOverride,
      locale
    );
    if (selectedMetroTrip) {
      travel.modes.transit = stationWalkMode(
        selectedMetroTrip.end,
        selectedVenue,
        selectedHour,
        metroWalkOverride,
        selectedMetroTrip,
        locale
      );
    } else if (travel.roadKm < 2.2) {
      const walkMin = travel.modes.walking.minutes ?? 1;
      travel.modes.transit = {
        ...travel.modes.transit,
        icon: '🚶',
        minutes: walkMin,
        shortLabel: `🚶 ${t(locale, 'minutes', { n: walkMin })}`,
        etaText: t(locale, 'aboutMinutes', { n: walkMin }),
        note: t(locale, 'walkFasterNote', { n: walkMin }),
        gmapsUrl: travel.modes.walking.gmapsUrl,
      };
    }
    return travel;
  }, [
    activeTravelMode,
    directRouteOverride,
    locale,
    metroWalkOverride,
    origin,
    selectedHour,
    selectedMetroTrip,
    selectedVenue,
  ]);

  const selectedVenueOpenState = useMemo(() => {
    if (!selectedVenue) return null;
    return evaluateVenueOpenState(selectedVenue, selectedHour, locale);
  }, [locale, selectedHour, selectedVenue]);

  /* ========================================================================
     8. Leaflet 地圖生命週期、標記同步與短距離路線膠囊防重疊繪製
     ======================================================================== */

  const drawRouteOnMap = useCallback(
    (
      latlngs: Array<[number, number]>,
      venue: Venue,
      travel: TravelEstimateResult,
      mode: TravelMode,
      source: RouteDataSource,
      isEstimated = false,
      trip: MetroTripPlan | null = null,
      currentLocale: Locale = 'zh-Hant'
    ) => {
      const map = mapRef.current;
      const routeGroup = routeLayerRef.current;
      if (!map || !routeGroup) return;

      routeGroup.clearLayers();

      const meta = CATEGORY_META[venue.category];
      const modeObj = travel.modes[mode];
      const station = trip?.end ?? null;
      const routeColor = source === 'google' ? '#34d399' : '#4285f4';

      // 三段式捷運路徑：(1) 起點 → 上車站步行虛線 ＋ (2) 各色捷運線路與上車／轉乘站圓點
      if (trip && trip.segments.length > 0) {
        L.polyline(
          [
            [trip.origin.lat, trip.origin.lng],
            [trip.start.lat, trip.start.lng],
          ],
          {
            color: '#4285f4',
            weight: 4,
            dashArray: '4 7',
            interactive: false,
          }
        ).addTo(routeGroup);

        for (const segment of trip.segments) {
          L.polyline(
            segment.stops.map(({ lat, lng }): [number, number] => [lat, lng]),
            {
              color: segment.line.color,
              weight: 6,
              interactive: false,
            }
          ).addTo(routeGroup);

          const boarding = segment.stops[0];
          if (boarding) {
            L.circleMarker([boarding.lat, boarding.lng], {
              radius: 6,
              color: '#ffffff',
              fillColor: segment.line.color,
              fillOpacity: 1,
            })
              .bindTooltip(escapeHtml(stationName(currentLocale, boarding.name)), {
                className: 'daan-tooltip',
              })
              .addTo(routeGroup);
          }
        }
      }

      // (3) 主路線／下車站出站步行外層深色護邊
      L.polyline(latlngs, {
        color: '#090d18',
        weight: 8,
        opacity: 0.78,
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(routeGroup);

      // 主路線／出站步行內層筆畫（估算路徑、捷運出站步行、純步行或步行更快大眾運輸皆以虛線區分）
      L.polyline(latlngs, {
        color: routeColor,
        weight: 4.5,
        opacity: 0.95,
        dashArray:
          isEstimated || Boolean(trip) || mode === 'walking' || mode === 'transit'
            ? '6 9'
            : undefined,
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(routeGroup);

      L.circleMarker([venue.lat, venue.lng], {
        radius: 22,
        color: meta.color,
        weight: 2,
        fillColor: meta.color,
        fillOpacity: 0.14,
        interactive: false,
      }).addTo(routeGroup);

      // 捷運下車站常駐圓點與站名標籤（加 offset 避免短距離出站膠囊重疊）
      if (station) {
        L.circleMarker([station.lat, station.lng], {
          radius: 7,
          color: '#ffffff',
          fillColor: routeColor,
          fillOpacity: 1,
        })
          .bindTooltip(escapeHtml(stationName(currentLocale, station.name)), {
            permanent: true,
            direction: 'top',
            offset: [0, -10],
            className: 'daan-tooltip',
          })
          .addTo(routeGroup);
      }

      // 短距離防重疊演算法：當步行／主線段起訖距離 < 900m 時，依是否為捷運出站步行與相對方位動態偏移，避開站名標籤與選中店名膠囊
      const segStart = station ?? originRef.current;
      const segStraightKm = haversineKm(segStart.lat, segStart.lng, venue.lat, venue.lng);
      const isShortDistance = segStraightKm < 0.9 || modeObj.distanceKm < 0.95;
      const anchorRatio = isShortDistance ? (trip ? 0.54 : 0.28) : 0.5;
      const anchorIdx = Math.min(
        latlngs.length - 1,
        Math.max(0, Math.floor(latlngs.length * anchorRatio))
      );
      const anchorPoint =
        latlngs[anchorIdx] ?? [
          (segStart.lat + venue.lat) / 2,
          (segStart.lng + venue.lng) / 2,
        ];

      let anchorX = 80;
      let anchorY = 14;
      if (isShortDistance) {
        const dLat = segStart.lat - venue.lat;
        const dLng = segStart.lng - venue.lng;
        if (trip) {
          anchorY = dLat >= 0 ? -18 : 38;
        } else if (dLat >= -0.0005) {
          anchorY = 44;
        } else {
          anchorY = -20;
        }
        if (Math.abs(dLng) > Math.abs(dLat) * 0.8) {
          anchorX = dLng < 0 ? 116 : 44;
        }
      }

      const modeDistText = Number.isFinite(modeObj.distanceKm)
        ? formatRoadKmText(modeObj.distanceKm)
        : travel.roadKmText;
      const primaryEtaLabel = trip
        ? escapeHtml(
            t(currentLocale, 'exitWalkShort', {
              n: modeObj.exitMinutes ?? modeObj.minutes ?? 1,
            })
          )
        : `${modeObj.icon} ${escapeHtml(modeObj.etaText)}`;

      const badge = L.divIcon({
        className: 'route-midpoint-icon',
        iconSize: [168, 28],
        iconAnchor: [anchorX, anchorY],
        html: `
          <div class="route-eta-pill" style="border-color:${routeColor};">
            <span>${primaryEtaLabel}</span>
            <span style="opacity:0.5;">|</span>
            <span>${isEstimated ? `${escapeHtml(t(currentLocale, 'estimate'))} · ` : ''}${escapeHtml(modeDistText)}</span>
          </div>
        `,
      });

      L.marker(anchorPoint, {
        icon: badge,
        interactive: false,
        zIndexOffset: 920,
      }).addTo(routeGroup);
    },
    []
  );

  // 初始化 Leaflet 地圖（只執行一次）
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || mapRef.current) return;

    const map = L.map(container, {
      center: DAAN_MAP_CENTER,
      zoom: DEFAULT_MAP_ZOOM,
      zoomControl: false,
      preferCanvas: false,
    });
    mapRef.current = map;

    L.control.zoom({ position: 'bottomright' }).addTo(map);
    mountTileProvider(0);

    routeLayerRef.current = L.layerGroup().addTo(map);
    markersLayerRef.current = L.layerGroup().addTo(map);

    map.on('dragstart', () => {
      userPannedMapRef.current = true;
    });

    map.on('moveend', () => {
      const c = map.getCenter();
      if (c && Number.isFinite(c.lat) && Number.isFinite(c.lng)) {
        ensureTileProviderForCoords(c.lat, c.lng);
      }
    });

    const handleResize = () => map.invalidateSize();
    const handlePageHide = () => {
      stopGeoWatch();
      clearPendingBackendSync();
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('pagehide', handlePageHide);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pagehide', handlePageHide);
      stopGeoWatch();
      clearPendingBackendSync();
      youBikeAbortRef.current?.abort();
      youBikeAbortRef.current = null;
      youBikeLayerRef.current?.remove();
      youBikeLayerRef.current = null;
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      originMarkerRef.current = null;
      originCircleRef.current = null;
      markersLayerRef.current = null;
      routeLayerRef.current = null;
    };
  }, [
    clearPendingBackendSync,
    ensureTileProviderForCoords,
    mountTileProvider,
    stopGeoWatch,
  ]);

  // 同步 6 語系持久化、html lang 與頁面標題
  useEffect(() => {
    saveLocale(locale);
    document.documentElement.lang = locale;
    document.title = t(locale, 'title');
  }, [locale]);

  // 同步台北時鐘與 body 屬性（basemapMode / mobileView）
  useEffect(() => {
    const id = window.setInterval(() => {
      setClockTime(getCurrentTaipeiClock().text);
    }, 30000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    document.body.setAttribute('data-basemap', basemapMode);
  }, [basemapMode]);

  useEffect(() => {
    document.body.setAttribute('data-mobile-view', mobileView);
    if (mapRef.current && mobileView !== 'list') {
      const timer = window.setTimeout(() => mapRef.current?.invalidateSize(), 60);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [mobileView]);

  // 同步原生 <dialog> 開關狀態與 Esc cancel 事件（相容各版本 @types/react 19 嚴格型別）
  useEffect(() => {
    const dlg = consentDialogRef.current;
    if (!dlg) return;

    const handleCancel = () => {
      setConsentDialogOpen(false);
      showToast(`🚇 已維持預設起點「${originRef.current.name}」，隨時可點擊地圖上的「我的位置」啟用定位`);
    };
    dlg.addEventListener('cancel', handleCancel);

    if (consentDialogOpen) {
      try {
        if (typeof dlg.showModal === 'function') {
          if (!dlg.open) dlg.showModal();
        } else {
          dlg.setAttribute('open', '');
        }
      } catch {
        dlg.setAttribute('open', '');
      }
    } else {
      try {
        if (typeof dlg.close === 'function' && dlg.open) {
          dlg.close();
        } else {
          dlg.removeAttribute('open');
        }
      } catch {
        dlg.removeAttribute('open');
      }
    }

    return () => {
      dlg.removeEventListener('cancel', handleCancel);
    };
  }, [consentDialogOpen, showToast]);

  // 頁面掛載時查詢後端定位存取權狀態（GET /api/location/consent）並還原座標或彈出授權徵詢
  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    const hydrateBackendConsent = async () => {
      const statusRes = await getLocationAccessStatus({ signal: controller.signal });
      if (cancelled) return;

      if (statusRes.ok && statusRes.status === 'granted') {
        backendConsentRef.current = 'granted';
        setBackendConsentStatus('granted');
        setBackendOffline(false);

        let point: LocationPoint | null = statusRes.currentLocation;
        if (!point) {
          const curRes = await fetchBackendCurrentLocation({ signal: controller.signal });
          if (!cancelled && curRes.ok && curRes.location) {
            point = curRes.location;
          }
        }
        if (cancelled) return;

        if (point) {
          const restoredSource: 'gps' | 'ip' = point.source === 'ip' ? 'ip' : 'gps';
          const nearNote = findNearestPresetNote(point.lat, point.lng, DAAN_PRESET_ORIGINS);
          const restoredName =
            point.label ||
            (restoredSource === 'ip'
              ? '我的約略位置（網路定位，可拖曳藍點微調）'
              : nearNote
              ? `我的目前位置（${nearNote}）`
              : '我的目前設備位置');

          bestGeoAccuracyRef.current =
            typeof point.accuracy === 'number' && point.accuracy > 0 ? point.accuracy : Infinity;

          updateOrigin(
            {
              id: restoredSource === 'gps' ? 'user-gps' : 'user-ip-approx',
              name: restoredName,
              lat: point.lat,
              lng: point.lng,
              source: restoredSource,
              accuracy: restoredSource === 'gps' ? point.accuracy : null,
            },
            { fly: false, syncBackend: false }
          );

          setLastBackendSyncAt(point.serverReceivedAt);
          focusMapForLocatedOrigin(point.lat, point.lng, restoredSource === 'ip');
          setOriginStatus({
            text: `已從後端還原您的授權定位（距大安中心約 ${point.distanceToDaanKm.toFixed(1)} km），並持續背景同步中。`,
            isWarn: false,
          });
        }

        // 既已取得後端授權，不重複彈出徵詢視窗，並於背景啟動 watchPosition 持續同步最新座標
        startGeoWatch();
        return;
      }

      if (!statusRes.ok) {
        setBackendOffline(true);
      } else {
        backendConsentRef.current = statusRes.status;
        setBackendConsentStatus(statusRes.status);
        if (statusRes.status === 'revoked') {
          // 尊重使用者先前主動撤回的授權決定，維持預設起點並不重複彈窗
          return;
        }
      }

      // 查詢瀏覽器既有定位權限：已授權時直接定位、已拒絕則靜默維持預設起點、首次才顯示授權彈窗
      let browserPermState: PermissionState | undefined;
      try {
        if (
          typeof navigator !== 'undefined' &&
          navigator.permissions &&
          typeof navigator.permissions.query === 'function'
        ) {
          const permission = await navigator.permissions.query({
            name: 'geolocation' as PermissionName,
          });
          if (cancelled) return;
          browserPermState = permission.state;
        }
      } catch {
        // 不支援 Permissions API 的瀏覽器改以定位徵詢彈窗引導
      }

      if (browserPermState === 'granted') {
        startDeviceGeolocation({ ensureBackendConsent: false });
      } else if (browserPermState !== 'denied') {
        setConsentDialogOpen(true);
      }
    };

    void hydrateBackendConsent();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [focusMapForLocatedOrigin, startDeviceGeolocation, startGeoWatch, updateOrigin]);

  // 同步使用者起點脈衝藍點、常駐標籤與真實 GPS 精準度半徑圈 (L.circle)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    let badgeHtml = '';
    if (origin.source === 'gps') {
      const accSuffix =
        typeof origin.accuracy === 'number' && origin.accuracy > 0
          ? ` (±${Math.round(origin.accuracy)}m)`
          : '';
      badgeHtml = `<span class="user-origin-badge">📍 ${escapeHtml(
        t(locale, 'yourLocation')
      )}${escapeHtml(accSuffix)}</span>`;
    } else if (origin.source === 'ip') {
      badgeHtml = `<span class="user-origin-badge user-origin-badge--ip">🌐 ${escapeHtml(
        t(locale, 'approxLocation')
      )}</span>`;
    }

    const icon = L.divIcon({
      className: 'user-origin-marker',
      iconSize: [40, 40],
      iconAnchor: [20, 20],
      html: `
        <div class="user-blue-dot-wrap" title="${escapeHtml(t(locale, 'dragHint'))}">
          ${badgeHtml}
          <span class="user-blue-pulse"></span>
          <span class="user-blue-core"></span>
        </div>
      `,
    });

    if (!originMarkerRef.current) {
      const marker = L.marker([origin.lat, origin.lng], {
        icon,
        draggable: true,
        zIndexOffset: 1000,
      }).addTo(map);

      marker.bindTooltip('', {
        direction: 'bottom',
        offset: [0, 14],
        className: 'daan-tooltip',
      });

      marker.on('dragend', () => {
        const pos = marker.getLatLng();
        const nearHint = findNearestPresetNote(pos.lat, pos.lng, DAAN_PRESET_ORIGINS);
        stopGeoWatch();
        updateOrigin(
          {
            id: 'custom-drag-pin',
            name: nearHint ? `拖曳自訂起點（${nearHint}）` : '自訂拖曳起點',
            lat: pos.lat,
            lng: pos.lng,
            source: 'map-pin',
            accuracy: null,
          },
          { fly: false, syncBackend: backendConsentRef.current === 'granted' }
        );
        showToast('📍 已依拖曳位置重新計算所有交通時間');
      });

      originMarkerRef.current = marker;
    } else {
      originMarkerRef.current.setLatLng([origin.lat, origin.lng]);
      originMarkerRef.current.setIcon(icon);
    }

    originMarkerRef.current.setTooltipContent(
      `<strong>${escapeHtml(
        t(locale, 'from', { station: stationName(locale, origin.name) })
      )}</strong><br/><span style="color:#bcaecc;font-size:11px;">${escapeHtml(
        t(locale, 'dragHint')
      )}</span>`
    );

    // GPS 精準度半徑圈（<= 1500m）
    const shouldShowCircle =
      origin.source === 'gps' &&
      typeof origin.accuracy === 'number' &&
      origin.accuracy > 0 &&
      origin.accuracy <= 1500;

    if (shouldShowCircle && origin.accuracy !== null) {
      const radius = Math.min(origin.accuracy, 1500);
      if (!originCircleRef.current) {
        originCircleRef.current = L.circle([origin.lat, origin.lng], {
          radius,
          color: '#60a5fa',
          weight: 1.5,
          opacity: 0.78,
          fillColor: '#3b82f6',
          fillOpacity: 0.14,
          interactive: false,
        }).addTo(map);
      } else {
        originCircleRef.current.setLatLng([origin.lat, origin.lng]);
        originCircleRef.current.setRadius(radius);
      }
    } else if (originCircleRef.current) {
      map.removeLayer(originCircleRef.current);
      originCircleRef.current = null;
    }
  }, [locale, origin, showToast, stopGeoWatch, updateOrigin]);

  // 同步全部深夜場所發光標記（支援 50 間以上順暢篩選與點選）
  const handleSelectVenue = useCallback((venueId: string, scrollCard: boolean) => {
    setSelectedVenueId(venueId);
    if (window.innerWidth <= 960) {
      setMobileView((curr) => (curr === 'list' ? 'map' : curr));
    }
    if (scrollCard) {
      const cardEl = document.querySelector<HTMLElement>(`[data-venue-id="${venueId}"]`);
      cardEl?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, []);

  useEffect(() => {
    const markersLayer = markersLayerRef.current;
    if (!markersLayer) return;

    markersLayer.clearLayers();

    for (const item of processedVenues) {
      const { venue, openState, travel } = item;
      const meta = CATEGORY_META[venue.category];
      const isSelected = venue.id === selectedVenueId;
      const pinClasses = [
        'daan-pin',
        `daan-pin--${meta.key}`,
        isSelected ? 'is-selected' : '',
        !openState.isOpen ? 'is-closed-at-hour' : '',
      ]
        .filter(Boolean)
        .join(' ');

      const labelHtml = isSelected
        ? `<span class="daan-pin-label">${escapeHtml(venue.name)}</span>`
        : '';

      const icon = L.divIcon({
        className: 'daan-marker-wrapper',
        iconSize: [36, 36],
        iconAnchor: [18, 18],
        html: `<div class="${pinClasses}">${mapSymbolSvg(meta.key)}${labelHtml}</div>`,
      });

      const marker = L.marker([venue.lat, venue.lng], {
        icon,
        title: venue.name,
        zIndexOffset: isSelected ? 800 : 100,
      });

      marker.bindTooltip(
        `<div>
          <strong>${escapeHtml(venue.name)}</strong>
          <div style="color:#bcaecc;font-size:11px;margin-top:2px;">
            ${escapeHtml(venue.area)} · ★ ${venue.rating.toFixed(1)} · ${escapeHtml(
          t(locale, 'distanceFrom', { dist: travel.roadKmText })
        )}
          </div>
        </div>`,
        { direction: 'top', offset: [0, -18], className: 'daan-tooltip' }
      );

      marker.on('click', () => {
        handleSelectVenue(venue.id, true);
      });

      marker.addTo(markersLayer);
      marker.getElement()?.setAttribute('aria-label', venue.name);
    }
  }, [handleSelectVenue, locale, processedVenues, selectedVenueId]);

  // 僅於切換店家或起點座標變更時清空兩套獨立路由快取狀態（切換交通模式時絕不互蓋）
  useEffect(() => {
    setDirectRouteSource('local');
    setDirectRouteOverride(null);
    directRouteOverrideRef.current = null;
    setMetroWalkSource('local');
    setMetroWalkOverride(null);
    metroWalkOverrideRef.current = null;
  }, [origin.lat, origin.lng, selectedVenueId]);

  // 選中場所、起點或交通方式變更時繪製路線（隔離一般 3 模式 OSRM 與捷運出站步行 FOSSGIS）
  useEffect(() => {
    const routeGroup = routeLayerRef.current;
    if (!selectedVenue) {
      routeGroup?.clearLayers();
      activeRouteLatLngsRef.current = null;
      lastCameraRouteKeyRef.current = '';
      return;
    }

    const reqSeq = ++routeReqSeqRef.current;
    const originSnap = { lat: origin.lat, lng: origin.lng };
    const trip = activeTravelMode === 'transit' ? planMetroTrip(originSnap, selectedVenue) : null;
    const station = trip?.end ?? null;
    const routeOrigin = station ?? originSnap;

    const fallbackLatLngs = buildLocalFallbackLatLngs(routeOrigin, selectedVenue);
    const localTravel = computeTravelEstimates(
      originSnap,
      selectedVenue,
      selectedHour,
      activeTravelMode,
      directRouteOverrideRef.current,
      locale
    );
    if (station) {
      localTravel.modes.transit = stationWalkMode(
        station,
        selectedVenue,
        selectedHour,
        metroWalkOverrideRef.current,
        trip,
        locale
      );
    } else if (activeTravelMode === 'transit' && localTravel.roadKm < 2.2) {
      const walkMin = localTravel.modes.walking.minutes ?? 1;
      localTravel.modes.transit = {
        ...localTravel.modes.transit,
        icon: '🚶',
        minutes: walkMin,
        shortLabel: `🚶 ${t(locale, 'minutes', { n: walkMin })}`,
        etaText: t(locale, 'aboutMinutes', { n: walkMin }),
        note: t(locale, 'walkFasterNote', { n: walkMin }),
        gmapsUrl: localTravel.modes.walking.gmapsUrl,
      };
    }

    activeRouteLatLngsRef.current = fallbackLatLngs;
    drawRouteOnMap(
      fallbackLatLngs,
      selectedVenue,
      localTravel,
      activeTravelMode,
      'local',
      true,
      trip,
      locale
    );

    const cameraKey = `${selectedVenue.id}|${originSnap.lat.toFixed(5)}|${originSnap.lng.toFixed(
      5
    )}|${activeTravelMode}`;
    if (mapRef.current && lastCameraRouteKeyRef.current !== cameraKey) {
      lastCameraRouteKeyRef.current = cameraKey;
      const boundPoints: Array<[number, number]> = [
        [routeOrigin.lat, routeOrigin.lng],
        [selectedVenue.lat, selectedVenue.lng],
      ];
      if (trip && trip.segments.length > 0) {
        boundPoints.push([originSnap.lat, originSnap.lng]);
        for (const seg of trip.segments) {
          for (const stop of seg.stops) {
            boundPoints.push([stop.lat, stop.lng]);
          }
        }
      }
      const bounds = L.latLngBounds(boundPoints);
      const isDesktop = window.innerWidth > 960;
      mapRef.current.flyToBounds(bounds, {
        paddingTopLeft: isDesktop ? [48, 86] : [36, 72],
        paddingBottomRight: isDesktop ? [445, 64] : [36, 220],
        maxZoom: 16,
        duration: 0.65,
      });
    }

    let cancelled = false;
    const osrmMode: TravelMode = activeTravelMode === 'transit' ? 'walking' : activeTravelMode;
    const routePromise = station
      ? fetchOsrmRoute(station, selectedVenue, 'walking', osrmCacheRef.current, {
          stationWalk: true,
        })
      : fetchOsrmRoute(originSnap, selectedVenue, osrmMode, osrmCacheRef.current);

    void routePromise.then((osrmRes) => {
      if (cancelled || reqSeq !== routeReqSeqRef.current) return;
      if (!osrmRes) return;
      const override: RoutingOverride = {
        source: 'osrm',
        roadKm: osrmRes.roadKm,
        durationSeconds: osrmRes.durationSeconds,
      };
      if (station) {
        metroWalkOverrideRef.current = override;
        setMetroWalkSource('osrm');
        setMetroWalkOverride(override);
      } else {
        directRouteOverrideRef.current = override;
        setDirectRouteSource('osrm');
        setDirectRouteOverride(override);
      }
      const updatedTravel = computeTravelEstimates(
        originSnap,
        selectedVenue,
        selectedHour,
        activeTravelMode,
        directRouteOverrideRef.current,
        locale
      );
      if (station) {
        updatedTravel.modes.transit = stationWalkMode(
          station,
          selectedVenue,
          selectedHour,
          metroWalkOverrideRef.current,
          trip,
          locale
        );
      } else if (activeTravelMode === 'transit' && updatedTravel.roadKm < 2.2) {
        const walkMin = updatedTravel.modes.walking.minutes ?? 1;
        updatedTravel.modes.transit = {
          ...updatedTravel.modes.transit,
          icon: '🚶',
          minutes: walkMin,
          shortLabel: `🚶 ${t(locale, 'minutes', { n: walkMin })}`,
          etaText: t(locale, 'aboutMinutes', { n: walkMin }),
          note: t(locale, 'walkFasterNote', { n: walkMin }),
          gmapsUrl: updatedTravel.modes.walking.gmapsUrl,
        };
      }
      activeRouteLatLngsRef.current = osrmRes.latlngs;
      drawRouteOnMap(
        osrmRes.latlngs,
        selectedVenue,
        updatedTravel,
        activeTravelMode,
        'osrm',
        false,
        trip,
        locale
      );
    });

    return () => {
      cancelled = true;
    };
  }, [
    activeTravelMode,
    drawRouteOnMap,
    locale,
    origin.lat,
    origin.lng,
    selectedHour,
    selectedVenue,
  ]);

  // 深夜推薦轉盤重置、原生 <dialog> 同步與計時器卸載清理
  const resetRoulette = useCallback(() => {
    if (rouletteTimerRef.current !== null) {
      window.clearTimeout(rouletteTimerRef.current);
      rouletteTimerRef.current = null;
    }
    if (rouletteRafRef.current !== null) {
      window.cancelAnimationFrame(rouletteRafRef.current);
      rouletteRafRef.current = null;
    }
    setRoulettePicked(null);
    setRouletteEmpty(false);
    setRouletteSpinning(false);
    setRouletteAnimated(false);
    setRouletteTurnDeg(0);
    setRouletteEntries([]);
    setRouletteSlices(null);
  }, []);

  useEffect(() => {
    const dlg = rouletteDialogRef.current;
    if (!dlg) return;

    const handleDialogClose = () => {
      setRouletteOpen(false);
      resetRoulette();
    };
    dlg.addEventListener('close', handleDialogClose);
    dlg.addEventListener('cancel', handleDialogClose);

    if (rouletteOpen) {
      try {
        if (typeof dlg.showModal === 'function') {
          if (!dlg.open) dlg.showModal();
        } else {
          dlg.setAttribute('open', '');
        }
      } catch {
        dlg.setAttribute('open', '');
      }
    } else {
      try {
        if (typeof dlg.close === 'function' && dlg.open) {
          dlg.close();
        } else {
          dlg.removeAttribute('open');
        }
      } catch {
        dlg.removeAttribute('open');
      }
    }

    return () => {
      dlg.removeEventListener('close', handleDialogClose);
      dlg.removeEventListener('cancel', handleDialogClose);
    };
  }, [resetRoulette, rouletteOpen]);

  useEffect(() => {
    return () => {
      if (rouletteTimerRef.current !== null) {
        window.clearTimeout(rouletteTimerRef.current);
        rouletteTimerRef.current = null;
      }
      if (rouletteRafRef.current !== null) {
        window.cancelAnimationFrame(rouletteRafRef.current);
        rouletteRafRef.current = null;
      }
    };
  }, []);

  // Esc 鍵關閉詳情卡
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (consentDialogOpen || rouletteOpen) return;
      if (selectedVenueId) {
        setSelectedVenueId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [consentDialogOpen, rouletteOpen, selectedVenueId]);

  /* ========================================================================
     9. 工具列操作處理器
     ======================================================================== */

  const handleFocusMyLocation = useCallback(() => {
    if (lastUserLocation && !backendExpiredNotice) {
      if (originRef.current.source !== lastUserLocation.source) {
        updateOrigin(
          {
            id: lastUserLocation.source === 'gps' ? 'user-gps' : 'user-ip-approx',
            name: lastUserLocation.name,
            lat: lastUserLocation.lat,
            lng: lastUserLocation.lng,
            source: lastUserLocation.source,
            accuracy: lastUserLocation.accuracy,
          },
          { fly: false, syncBackend: false }
        );
        if (lastUserLocation.source === 'gps') startGeoWatch();
      }
      focusMapForLocatedOrigin(
        lastUserLocation.lat,
        lastUserLocation.lng,
        lastUserLocation.source === 'ip'
      );
      return;
    }
    startDeviceGeolocation({ ensureBackendConsent: true });
  }, [
    backendExpiredNotice,
    focusMapForLocatedOrigin,
    lastUserLocation,
    startDeviceGeolocation,
    startGeoWatch,
    updateOrigin,
  ]);

  const handleResetView = useCallback(() => {
    ensureTileProviderForCoords(DAAN_MAP_CENTER[0], DAAN_MAP_CENTER[1]);
    mapRef.current?.flyTo(DAAN_MAP_CENTER, DEFAULT_MAP_ZOOM, { duration: 0.6 });
  }, [ensureTileProviderForCoords]);

  const handleFitBounds = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    if (!processedVenues.length) {
      map.flyTo(DAAN_MAP_CENTER, DEFAULT_MAP_ZOOM, { duration: 0.6 });
      return;
    }
    const pts: Array<[number, number]> = processedVenues.map((it) => [it.venue.lat, it.venue.lng]);
    pts.push([origin.lat, origin.lng]);
    map.flyToBounds(L.latLngBounds(pts), { padding: [42, 42], maxZoom: 16, duration: 0.65 });
  }, [origin.lat, origin.lng, processedVenues]);

  const handleResetAllFilters = useCallback(() => {
    setCategory('all');
    setKeyword('');
    setSelectedHour(defaultNightHour());
    setSortBy('distance');
  }, []);

  const departureTime = twoStopsDeparture ?? formatPlanTime(selectedHour * 60);
  const [departureHour, departureMinute] = departureTime.split(':').map(Number);
  const departureMinutes =
    ((Number.isFinite(departureHour) ? departureHour : selectedHour) < 5
      ? (Number.isFinite(departureHour) ? departureHour : selectedHour) + 24
      : Number.isFinite(departureHour)
      ? departureHour
      : selectedHour) *
      60 +
    (Number.isFinite(departureMinute) ? departureMinute : 0);

  const twoStopsPlans = useMemo(
    () =>
      twoStopsMood
        ? listTwoStopPlans(
            DAAN_VENUES,
            origin,
            departureMinutes,
            twoStopsMood,
            nightWeekday(),
            twoStopsStay
          )
        : [],
    [departureMinutes, origin, twoStopsMood, twoStopsStay]
  );

  const twoStopsPlan =
    twoStopsPlans.length > 0 ? twoStopsPlans[twoStopsIndex % twoStopsPlans.length] ?? null : null;

  const drawTwoStops = useCallback(
    (mood: TwoStopMood) => {
      const sameMood = mood === twoStopsMood;
      const count = sameMood
        ? twoStopsPlans.length
        : listTwoStopPlans(
            DAAN_VENUES,
            origin,
            departureMinutes,
            mood,
            nightWeekday(),
            twoStopsStay
          ).length;
      if (count === 0) {
        setTwoStopsIndex(0);
      } else if (sameMood && count > 1) {
        const offset = 1 + Math.floor(Math.random() * (count - 1));
        setTwoStopsIndex((prev) => (prev + offset) % count);
      } else {
        setTwoStopsIndex(Math.floor(Math.random() * count));
      }
      setTwoStopsMood(mood);
    },
    [departureMinutes, origin, twoStopsMood, twoStopsPlans.length, twoStopsStay]
  );

  // 開啟轉盤尚未旋轉前即預載最多 6 間候選店名至扇形區塊（告別空白 3 色塊）
  const previewRouletteEntries = useMemo(
    () =>
      timeAndSearchVenues
        .filter((item) => item.venue.category === rouletteMood)
        .slice(0, 6)
        .map((item) => item.venue),
    [rouletteMood, timeAndSearchVenues]
  );

  const displayedRouletteEntries =
    rouletteEntries.length > 0 ? rouletteEntries : previewRouletteEntries;

  const displayedRouletteSlices = useMemo(() => {
    if (rouletteSlices) return rouletteSlices;
    if (!displayedRouletteEntries.length) return null;
    const slice = 360 / displayedRouletteEntries.length;
    return displayedRouletteEntries
      .map(
        (_, index) =>
          `${ROULETTE_COLORS[index % ROULETTE_COLORS.length]} ${index * slice}deg ${
            (index + 1) * slice
          }deg`
      )
      .join(', ');
  }, [displayedRouletteEntries, rouletteSlices]);

  const handleSpinRoulette = useCallback(() => {
    setTwoStopsOpen(false);
    resetRoulette();
    const pool = timeAndSearchVenues
      .filter((item) => item.venue.category === rouletteMood)
      .map((item) => item.venue);

    if (!pool.length) {
      setRouletteEmpty(true);
      return;
    }

    // 不放回抽樣至多 6 間店家，讓轉盤扇形與店名保持清晰
    const entries: Venue[] = [];
    while (pool.length > 0 && entries.length < 6) {
      const index = Math.floor(Math.random() * pool.length);
      const removed = pool.splice(index, 1)[0];
      if (removed) entries.push(removed);
    }

    const choices = entries
      .map((venue, index) => ({ venue, index }))
      .filter(({ venue }) => entries.length === 1 || venue.id !== rouletteLastIdRef.current);
    const winner = choices[Math.floor(Math.random() * choices.length)];
    if (!winner) return;

    const slice = 360 / entries.length;
    const slicesCss = entries
      .map(
        (_, index) =>
          `${ROULETTE_COLORS[index % ROULETTE_COLORS.length]} ${index * slice}deg ${
            (index + 1) * slice
          }deg`
      )
      .join(', ');

    setRouletteEntries(entries);
    setRouletteSlices(slicesCss);

    const reduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const turnDeg = 1800 - (winner.index + 0.5) * slice;

    if (reduced) {
      setRouletteAnimated(false);
      setRouletteTurnDeg(turnDeg);
      rouletteLastIdRef.current = winner.venue.id;
      setRoulettePicked(winner.venue);
      setRouletteSpinning(false);
      return;
    }

    setRouletteAnimated(false);
    setRouletteTurnDeg(0);
    setRouletteSpinning(true);

    // 等待雙幀以確保 0deg 狀態提交後再套用 1.2s 旋轉動畫
    rouletteRafRef.current = window.requestAnimationFrame(() => {
      rouletteRafRef.current = window.requestAnimationFrame(() => {
        rouletteRafRef.current = null;
        setRouletteAnimated(true);
        setRouletteTurnDeg(turnDeg);
      });
    });

    rouletteTimerRef.current = window.setTimeout(() => {
      rouletteTimerRef.current = null;
      rouletteLastIdRef.current = winner.venue.id;
      setRoulettePicked(winner.venue);
      setRouletteSpinning(false);
    }, 1250);
  }, [resetRoulette, rouletteMood, timeAndSearchVenues]);

  const handleJumpToVenue = useCallback(
    (venue: Venue) => {
      setRouletteOpen(false);
      resetRoulette();
      setCategory(venue.category);
      setSelectedVenueId(venue.id);
      if (window.innerWidth <= 960) {
        setMobileView((curr) => (curr === 'list' ? 'map' : curr));
      }
      window.requestAnimationFrame(() => {
        const cardEl = document.querySelector<HTMLElement>(`[data-venue-id="${venue.id}"]`);
        cardEl?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    },
    [resetRoulette]
  );

  const handleShowRouletteWinner = useCallback(() => {
    if (!roulettePicked) return;
    handleJumpToVenue(roulettePicked);
  }, [handleJumpToVenue, roulettePicked]);

  /**
   * 依當前語系渲染 YouBike 2.0 標記（SVG 單車圖示＋多語可借／可還彈出視窗）
   */
  const renderYouBikeLayer = useCallback(
    (
      stations: YouBikeStation[],
      updatedAt: string | undefined,
      stale: boolean | undefined,
      currentLocale: Locale
    ) => {
      const map = mapRef.current;
      if (!map) return;

      youBikeLayerRef.current?.remove();
      const layer = L.layerGroup();
      const icon = L.divIcon({
        className: 'youbike-marker',
        html: mapSymbolSvg('bike'),
        iconSize: [24, 24],
        iconAnchor: [12, 12],
        popupAnchor: [0, -10],
      });

      for (const station of stations) {
        if (!Number.isFinite(station.lat) || !Number.isFinite(station.lng)) continue;
        const cleanName = String(station.name || 'YouBike').replace(/^YouBike2\.0_/, '');
        const availText = station.active
          ? t(currentLocale, 'availability', {
              rent: station.availableRent,
              free: station.availableReturn,
            })
          : t(currentLocale, 'inactive');
        const timeStr = station.infoTime || updatedAt || '—';

        L.marker([station.lat, station.lng], {
          icon,
          title: cleanName,
          alt: `YouBike ${cleanName}`,
        })
          .bindPopup(
            `<strong>${escapeHtml(cleanName)}</strong><br/>${escapeHtml(availText)}<br/>${escapeHtml(
              station.address || ''
            )}<br/><small>${escapeHtml(t(currentLocale, 'updated'))} ${escapeHtml(timeStr)}</small>`
          )
          .addTo(layer);
      }

      youBikeLayerRef.current = layer.addTo(map);
      setYouBikeStatusText(
        `${t(currentLocale, 'bikeCount', { n: stations.length })}${
          stale ? t(currentLocale, 'bikeStale') : ''
        }`
      );
    },
    []
  );

  // 切換語系時即時更新已開啟的 YouBike 圖層與狀態文字（無需重複打 API）
  useEffect(() => {
    if (youBikeVisibleRef.current && youBikeDataRef.current) {
      const { stations, updatedAt, stale } = youBikeDataRef.current;
      renderYouBikeLayer(stations, updatedAt, stale, locale);
    } else if (youBikeErrorRef.current) {
      setYouBikeStatusText(t(locale, 'bikeError'));
    }
  }, [locale, renderYouBikeLayer]);

  /**
   * 切換大安區 YouBike 2.0 即時站點圖層（透過 Next.js 後端代理 GET /api/youbike，免 CORS 與大檔延遲）
   */
  const handleToggleYouBike = useCallback(async () => {
    const map = mapRef.current;
    if (!map) return;

    const nextVisible = !youBikeVisibleRef.current;
    youBikeVisibleRef.current = nextVisible;
    setYouBikeVisible(nextVisible);
    youBikeErrorRef.current = false;

    if (!nextVisible) {
      youBikeAbortRef.current?.abort();
      youBikeAbortRef.current = null;
      youBikeLayerRef.current?.remove();
      youBikeLayerRef.current = null;
      setYouBikeStatusText(null);
      return;
    }

    setYouBikeStatusText(t(localeRef.current, 'loadingBike'));
    youBikeAbortRef.current?.abort();
    const controller = new AbortController();
    youBikeAbortRef.current = controller;
    const timeoutId = window.setTimeout(() => controller.abort(), 10000);

    try {
      const response = await fetch('/api/youbike', {
        signal: controller.signal,
        cache: 'no-store',
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) {
        throw new Error(`YouBike HTTP ${response.status}`);
      }
      const data = (await response.json()) as YouBikeApiResponse;
      if (youBikeAbortRef.current !== controller || !youBikeVisibleRef.current) return;

      const stations = Array.isArray(data.stations) ? data.stations : [];
      if (!data.ok || stations.length === 0) {
        throw new Error(data.error?.message || 'No YouBike stations');
      }

      youBikeDataRef.current = {
        stations,
        updatedAt: data.updatedAt,
        stale: data.stale,
      };
      renderYouBikeLayer(stations, data.updatedAt, data.stale, localeRef.current);
    } catch {
      if (youBikeAbortRef.current !== controller) return;
      youBikeVisibleRef.current = false;
      youBikeErrorRef.current = true;
      setYouBikeVisible(false);
      setYouBikeStatusText(t(localeRef.current, 'bikeError'));
    } finally {
      window.clearTimeout(timeoutId);
      if (youBikeAbortRef.current === controller) {
        youBikeAbortRef.current = null;
      }
    }
  }, [renderYouBikeLayer]);

  /* ========================================================================
     10. 衍生顯示文字與 JSX 渲染
     ======================================================================== */

  const backendBadgeInfo = useMemo(() => {
    if (backendExpiredNotice && backendConsentStatus !== 'granted') {
      return {
        cls: 'backend-sync-badge--offline',
        text: `🔒 ${t(locale, 'backendExpired')}`,
      };
    }
    if (backendOffline) {
      return {
        cls: 'backend-sync-badge--offline',
        text: `🟡 ${t(locale, 'backendOffline')}`,
      };
    }
    if (backendSyncing) {
      return {
        cls: 'backend-sync-badge--syncing',
        text: `🔄 ${t(locale, 'backendSyncing')}`,
      };
    }
    return {
      cls: 'backend-sync-badge--granted',
      text: lastBackendSyncAt
        ? `🟢 ${t(locale, 'backendSynced', { time: formatSyncTimeLabel(lastBackendSyncAt) })}`
        : `🟢 ${t(locale, 'backendGranted')}`,
    };
  }, [
    backendConsentStatus,
    backendExpiredNotice,
    backendOffline,
    backendSyncing,
    lastBackendSyncAt,
    locale,
  ]);

  const activeModeObj = selectedVenueTravel ? selectedVenueTravel.modes[activeTravelMode] : null;
  const displayedRouteSource = isStationWalk ? metroWalkSource : directRouteSource;
  const sourceBadgeMeta =
    displayedRouteSource === 'google'
      ? { cls: 'route-source-badge--google', label: '⚡ Google Live' }
      : displayedRouteSource === 'osrm'
      ? { cls: 'route-source-badge--osrm', label: `OSRM · ${t(locale, 'road')}` }
      : { cls: 'route-source-badge--local', label: t(locale, 'estimate') };

  const myLocationBtnText =
    locatingPhase === 'ip'
      ? t(locale, 'locatingIp')
      : locatingPhase === 'gps'
      ? t(locale, 'locating')
      : t(locale, 'myLocation');

  const localizedOriginName = stationName(locale, origin.name);
  const consentDeclineLabel =
    locale === 'zh-Hant'
      ? `暫不使用（先用${origin.name.replace(/（.*?）|\(.*?\)/g, '').trim() || '捷運忠孝復興站'}）`
      : t(locale, 'consentNo');
  const showLocalGpsSyncPrompt =
    (origin.source === 'gps' || origin.source === 'ip') &&
    backendConsentStatus === 'unset' &&
    !backendExpiredNotice &&
    !localGpsSyncDismissed;
  const showBackendSyncPill =
    backendConsentStatus === 'granted' || backendExpiredNotice || showLocalGpsSyncPrompt;

  return (
    <>
      {/* 跨語系中性 SVG 地圖圖示庫（宵夜／酒吧／KTV／YouBike） */}
      <svg
        className="map-icon-library"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        width="0"
        height="0"
      >
        <symbol id="map-icon-supper" viewBox="0 0 24 24">
          <path d="M3 12h18a7 7 0 0 1-7 7h-4a7 7 0 0 1-7-7ZM9 21h6M7 9l2-5m3 5 2-6m3 6 2-5" />
        </symbol>
        <symbol id="map-icon-bar" viewBox="0 0 24 24">
          <path d="M3 4h18l-9 10L3 4Zm3 4h12m-6 6v6m-4 0h8" />
        </symbol>
        <symbol id="map-icon-ktv" viewBox="0 0 24 24">
          <rect x="9" y="3" width="6" height="12" rx="3" />
          <path d="M6 11v1a6 6 0 0 0 12 0v-1m-6 7v3m-3 0h6" />
        </symbol>
        <symbol id="map-icon-bike" viewBox="0 0 24 24">
          <circle cx="5" cy="17" r="4" />
          <circle cx="19" cy="17" r="4" />
          <path d="m5 17 4-7 4 7H5m8 0 4-9m2 9-3-12h3M7 10h4" />
        </symbol>
      </svg>

      <div className="app-shell">
        {/* 左側主控與探索清單面板 */}
        <aside className="sidebar-panel" id="sidebarPanel" aria-label={t(locale, 'list')}>
          <header className="brand-header">
            <div className="brand-title-group">
              <span className="brand-kicker">TAIPEI DAAN · AFTER HOURS 21:00–04:00</span>
              <h1 className="brand-title">{t(locale, 'title')}</h1>
            </div>
            <div className="brand-controls">
              <select
                id="languageSelect"
                className="language-select"
                aria-label={t(locale, 'language')}
                value={locale}
                onChange={(e) => setLocale(e.target.value as Locale)}
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value} lang={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <div className="live-clock-pill" id="liveClockPill" title="Taipei Time (UTC+8)">
                <span className="live-dot" aria-hidden="true" />
                <span>
                  {t(locale, 'cityTaipei')} {clockTime}
                </span>
              </div>
            </div>
          </header>

          <p className="sr-only" id="originStatusMsg" role="status" aria-live="polite">
            {originStatus?.text ?? ''}
          </p>

          {/* 極簡後端定位存取權單行膠囊：已授權同步、過期提醒、或本機定位一鍵開啟同步時顯示 */}
          {showBackendSyncPill ? (
            <div
              className={`backend-sync-panel ${
                backendExpiredNotice && backendConsentStatus !== 'granted'
                  ? 'backend-sync-panel--warn'
                  : ''
              }`}
              id="backendSyncPanel"
              aria-live="polite"
            >
              {showLocalGpsSyncPrompt ? (
                <>
                  <span className="backend-sync-badge backend-sync-badge--syncing">
                    📍 {t(locale, 'localGpsActive')}
                  </span>
                  <div className="backend-sync-actions">
                    <button
                      type="button"
                      className="btn-enable-sync"
                      id="btnEnableBackendSync"
                      disabled={enablingBackendSync}
                      onClick={() => void handleEnableBackendSync()}
                    >
                      {t(locale, 'enableBackendSync')}
                    </button>
                    <button
                      type="button"
                      className="btn-dismiss-sync"
                      aria-label={t(locale, 'dismissNotice')}
                      onClick={() => setLocalGpsSyncDismissed(true)}
                    >
                      ✕
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <span className={`backend-sync-badge ${backendBadgeInfo.cls}`}>
                    {backendBadgeInfo.text}
                  </span>
                  {backendConsentStatus === 'granted' ? (
                    <button
                      type="button"
                      className="btn-revoke-consent"
                      id="btnRevokeConsent"
                      disabled={revokingConsent}
                      onClick={() => void handleRevokeLocationConsent()}
                      title={t(locale, 'revokeConsent')}
                    >
                      {revokingConsent ? t(locale, 'revoking') : `🔒 ${t(locale, 'revokeConsent')}`}
                    </button>
                  ) : null}
                </>
              )}
            </div>
          ) : null}

          {/* 搜尋、分類與 21:00–04:00 單一時間軸控制 */}
          <search className="filter-controls" aria-label={t(locale, 'search')}>
            <div className="search-input-wrap">
              <svg
                className="search-icon"
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <line x1="20" y1="20" x2="16.2" y2="16.2" />
              </svg>
              <input
                type="search"
                id="searchInput"
                className="search-input"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder={t(locale, 'search')}
                autoComplete="off"
                aria-label={t(locale, 'search')}
              />
              {keyword ? (
                <button
                  type="button"
                  className="btn-clear-search"
                  aria-label={t(locale, 'clearSearch')}
                  onClick={() => setKeyword('')}
                >
                  ✕
                </button>
              ) : null}
            </div>

            <div className="category-pills" role="tablist" aria-label={t(locale, 'all')}>
              {(
                [
                  { key: 'all', label: t(locale, 'all'), extra: '' },
                  { key: 'supper', label: t(locale, 'supper'), extra: 'cat-supper' },
                  { key: 'bar', label: t(locale, 'bar'), extra: 'cat-bar' },
                  { key: 'ktv', label: t(locale, 'ktv'), extra: 'cat-ktv' },
                ] as const
              ).map((pill) => {
                const active = category === pill.key;
                return (
                  <button
                    key={pill.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={`cat-pill ${pill.extra} ${active ? 'is-active' : ''}`}
                    onClick={() => setCategory(pill.key)}
                  >
                    <span>{pill.label}</span>
                    <span className="cat-count">{categoryCounts[pill.key]}</span>
                  </button>
                );
              })}
            </div>

            <div className="time-filter-card">
              <div className="time-card-header">
                <div className="time-title-wrap">
                  <span aria-hidden="true">🕘</span>
                  <span>{t(locale, 'hours')}</span>
                  <strong className="time-current-badge">{formatHourLabel(selectedHour)}</strong>
                </div>
              </div>

              <input
                type="range"
                className="time-range-input"
                min={21}
                max={28}
                step={1}
                value={selectedHour}
                onChange={(e) => setSelectedHour(Number(e.target.value))}
                aria-label={t(locale, 'hours')}
              />
              <div className="time-ticks" role="group" aria-label={t(locale, 'specific')}>
                {TIME_TICKS.map((hour) => (
                  <button
                    key={hour}
                    type="button"
                    className={`time-tick ${selectedHour === hour ? 'is-selected' : ''}`}
                    onClick={() => setSelectedHour(hour)}
                  >
                    {formatHourLabel(hour)}
                  </button>
                ))}
              </div>

              {selectedHour >= 24 ? (
                <div className="time-transit-notice">
                  <span>{t(locale, 'midnight')}</span>
                </div>
              ) : null}
            </div>
          </search>

          {/* 結果統計與排序切換列 */}
          <div className="list-toolbar">
            <button
              type="button"
              className="map-ctrl-btn wheel-launch"
              onClick={() => setRouletteOpen(true)}
            >
              {t(locale, 'wheelTitle')}
            </button>
            {feedbackEnabled && <a className="map-ctrl-btn" href="/feedback">{t(locale, 'feedbackBox')}</a>}
            <div className="result-summary">
              <strong>{processedVenues.length}</strong> {t(locale, 'results')}
            </div>
            <div className="sort-control">
              <label htmlFor="sortSelect" className="sort-label">
                {t(locale, 'sort')}
              </label>
              <select
                id="sortSelect"
                className="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortMode)}
                aria-label={t(locale, 'sort')}
              >
                <option value="distance">{t(locale, 'nearest')}</option>
                <option value="rating">{t(locale, 'rating')}</option>
                <option value="late">{t(locale, 'latest')}</option>
              </select>
            </div>
          </div>

          {/* 場所卡片捲動清單 */}
          <div className="venue-list-container" role="list" aria-label={t(locale, 'list')}>
            {processedVenues.length === 0 ? (
              <div className="empty-state">
                <div style={{ fontSize: 28 }}>🔍</div>
                <h3>{t(locale, 'emptyTitle')}</h3>
                <p>{t(locale, 'emptyDesc')}</p>
                <button
                  type="button"
                  className="btn-reset-filters"
                  onClick={handleResetAllFilters}
                >
                  {t(locale, 'resetFilters')}
                </button>
              </div>
            ) : (
              processedVenues.map(({ venue, openState, travel }) => {
                const meta = CATEGORY_META[venue.category];
                const isSelected = venue.id === selectedVenueId;
                const statusClass = !openState.isOpen
                  ? 'status-pill--closed'
                  : openState.isClosingSoon
                  ? 'status-pill--closing'
                  : 'status-pill--open';
                const summaryLine =
                  venueText(locale, venue, 'highlight') ||
                  venueText(locale, venue, 'description') ||
                  venue.address;

                return (
                  <article
                    key={venue.id}
                    className={`venue-card ${isSelected ? 'is-selected' : ''}`}
                    data-venue-id={venue.id}
                    role="listitem"
                    tabIndex={0}
                    aria-label={`${venue.name}, ${t(locale, 'distanceFrom', {
                      dist: travel.roadKmText,
                    })}`}
                    onClick={() => handleSelectVenue(venue.id, false)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleSelectVenue(venue.id, false);
                      }
                    }}
                  >
                    <div className="venue-card-top">
                      <div className="venue-title-wrap">
                        <div className="venue-cat-row">
                          <span className={`cat-badge cat-badge--${meta.key}`}>
                            {venue.subCategory}
                          </span>
                          <span className="venue-area-chip">📍 {venue.area}</span>
                        </div>
                        <h2 className="venue-name">{venue.name}</h2>
                      </div>
                      <div className="venue-rating-box">
                        <span className="rating-pill">★ {venue.rating.toFixed(1)}</span>
                        <span className="price-text">{venue.priceLevel}</span>
                      </div>
                    </div>

                    <div className="venue-hours-row">
                      <span className={`status-pill ${statusClass}`}>● {openState.badgeText}</span>
                      <span className="hours-text">{venueText(locale, venue, 'hoursText')}</span>
                    </div>

                    <p className="venue-highlight-line">{summaryLine}</p>

                    {venue.tags.length > 0 ? (
                      <div className="venue-tags-row">
                        {venue.tags.slice(0, 4).map((tag) => (
                          <span key={tag} className="tag-chip">
                            #{tag}
                          </span>
                        ))}
                      </div>
                    ) : null}

                    <div className="venue-eta-strip">
                      <span className="distance-badge">
                        {t(locale, 'distanceFrom', { dist: travel.roadKmText })}
                      </span>
                      <div className="eta-mini-pills">
                        <span className="eta-mini">{travel.modes.walking.shortLabel}</span>
                        <span className="eta-mini">{travel.modes.bicycling.shortLabel}</span>
                        <span className="eta-mini">{travel.modes.driving.shortLabel}</span>
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </aside>

        {/* 右側全螢幕互動地圖區 */}
        <main className="map-stage" aria-label={t(locale, 'map')}>
          <div ref={mapContainerRef} id="nightlifeMap" className="map-canvas" />

          {/* 右上角浮動地圖工具列 */}
          <div className="map-top-controls">
            <button
              type="button"
              className="map-ctrl-btn wheel-launch"
              onClick={() => setRouletteOpen(true)}
            >
              {t(locale, 'wheelTitle')}
            </button>
            <button
              type="button"
              className={`map-ctrl-btn ${lastUserLocation ? 'is-located' : ''}`}
              id="btnFocusMyLocation"
              disabled={locatingPhase !== null}
              onClick={handleFocusMyLocation}
              title={t(locale, 'locate')}
            >
              <span>{myLocationBtnText}</span>
            </button>
            <button
              type="button"
              className="map-ctrl-btn"
              id="btnToggleBasemap"
              onClick={() => setBasemapMode((m) => (m === 'dark' ? 'light' : 'dark'))}
              title={basemapMode === 'dark' ? t(locale, 'light') : t(locale, 'dark')}
            >
              <span>{basemapMode === 'dark' ? t(locale, 'light') : t(locale, 'dark')}</span>
            </button>
            <button
              type="button"
              className="map-ctrl-btn"
              id="btnResetView"
              onClick={handleResetView}
              title={t(locale, 'center')}
            >
              <span>{t(locale, 'center')}</span>
            </button>
            <button
              type="button"
              className="map-ctrl-btn"
              id="btnFitBounds"
              onClick={handleFitBounds}
              title={t(locale, 'overview')}
            >
              <span>{t(locale, 'overview')}</span>
            </button>
            <button
              type="button"
              className="map-ctrl-btn"
              id="btnYouBike"
              aria-pressed={youBikeVisible}
              onClick={() => void handleToggleYouBike()}
              title={t(locale, 'youbike')}
            >
              <span>{t(locale, 'youbike')}</span>
            </button>
            {youBikeStatusText ? (
              <span id="youBikeStatus" className="youbike-status" role="status">
                {youBikeStatusText}
              </span>
            ) : null}
          </div>

          {/* 跨語系 SVG 圖示地圖圖例（開啟 YouBike 時動態顯示 YouBike 圖例項） */}
          <div className="map-legend-pill" aria-label={t(locale, 'map')}>
            <span className="legend-item">
              <i className="legend-dot dot-origin" />
              <span>{t(locale, 'origin')}</span>
            </span>
            <span className="legend-item legend-supper">
              <svg className="map-symbol" aria-hidden="true">
                <use href="#map-icon-supper" />
              </svg>
              <span>{t(locale, 'supper')}</span>
            </span>
            <span className="legend-item legend-bar">
              <svg className="map-symbol" aria-hidden="true">
                <use href="#map-icon-bar" />
              </svg>
              <span>{t(locale, 'bar')}</span>
            </span>
            <span className="legend-item legend-ktv">
              <svg className="map-symbol" aria-hidden="true">
                <use href="#map-icon-ktv" />
              </svg>
              <span>{t(locale, 'ktv')}</span>
            </span>
            <span className="legend-item legend-bike" id="youBikeLegend" hidden={!youBikeVisible}>
              <svg className="map-symbol" aria-hidden="true">
                <use href="#map-icon-bike" />
              </svg>
              <span>{t(locale, 'youbike')}</span>
            </span>
          </div>

          {/* 浮動場所詳情與 4 種交通方式比較面板 */}
          {selectedVenue && selectedVenueTravel && selectedVenueOpenState && activeModeObj ? (
            <section
              className="detail-sheet"
              id="detailSheet"
              aria-label={selectedVenue.name}
            >
              <div className="detail-drag-handle" aria-hidden="true" />
              <button
                type="button"
                className="btn-close-detail"
                aria-label={t(locale, 'closeDetail')}
                onClick={() => setSelectedVenueId(null)}
              >
                ✕
              </button>

              <div className="detail-content">
                <div className="detail-header">
                  <div className="venue-cat-row">
                    <span className={`cat-badge cat-badge--${selectedVenue.category}`}>
                      {selectedVenue.subCategory}
                    </span>
                    <span
                      className={`status-pill ${
                        !selectedVenueOpenState.isOpen
                          ? 'status-pill--closed'
                          : selectedVenueOpenState.isClosingSoon
                          ? 'status-pill--closing'
                          : 'status-pill--open'
                      }`}
                    >
                      ● {selectedVenueOpenState.badgeText}
                    </span>
                    <span className="rating-pill">★ {selectedVenue.rating.toFixed(1)}</span>
                    <span className="price-text">{selectedVenue.priceLevel}</span>
                  </div>
                  <h2 className="detail-title">{selectedVenue.name}</h2>
                  <div className="detail-meta-row">
                    <span>📍 {selectedVenue.area}</span>
                    <span>·</span>
                    <span>🕒 {venueText(locale, selectedVenue, 'hoursText')}</span>
                  </div>
                </div>

                <div className="detail-address">
                  <span aria-hidden="true">🗺️</span>
                  <span>{selectedVenue.address}</span>
                </div>

                {selectedVenue.description ? (
                  <p className="detail-desc">{venueText(locale, selectedVenue, 'description')}</p>
                ) : null}

                {selectedVenue.highlight ? (
                  <div
                    className={`detail-highlight-box detail-highlight-box--${selectedVenue.category}`}
                  >
                    <strong>
                      {locale === 'zh-Hant'
                        ? CATEGORY_META[selectedVenue.category].highlightLabel
                        : t(locale, 'highlight')}
                      {' · '}
                    </strong>
                    {venueText(locale, selectedVenue, 'highlight')}
                  </div>
                ) : null}

                {selectedVenue.tags.length > 0 ? (
                  <div className="venue-tags-row">
                    {selectedVenue.tags.map((tag) => (
                      <span key={tag} className="tag-chip">
                        #{tag}
                      </span>
                    ))}
                  </div>
                ) : null}

                <div className="transit-section-header">
                  <h3 className="transit-section-title">
                    {isStationWalk
                      ? t(locale, 'route')
                      : t(locale, 'from', { station: localizedOriginName })}
                  </h3>
                  <span className={`route-source-badge ${sourceBadgeMeta.cls}`}>
                    {sourceBadgeMeta.label} · {formatRoadKmText(activeModeObj.distanceKm)}
                  </span>
                </div>

                {selectedVenueTravel.isAfterMidnight ||
                selectedVenueTravel.modes.transit.unavailable ? (
                  <div className="transit-mrt-alert" role="note">
                    ⚠️{' '}
                    {selectedVenueTravel.modes.transit.unavailable &&
                    selectedVenueTravel.modes.transit.reason
                      ? selectedVenueTravel.modes.transit.reason
                      : t(locale, 'midnight')}
                  </div>
                ) : null}

                <div className="transit-grid">
                  {ALL_TRAVEL_MODES.map((modeKey) => {
                    const m = selectedVenueTravel.modes[modeKey];
                    const isActive = activeTravelMode === modeKey;
                    const cardClasses = [
                      'transit-mode-card',
                      isActive ? 'is-active-mode' : '',
                      m.isAfterMidnight ? 'is-after-midnight' : '',
                      m.unavailable ? 'is-unavailable' : '',
                    ]
                      .filter(Boolean)
                      .join(' ');

                    return (
                      <button
                        key={modeKey}
                        type="button"
                        className={cardClasses}
                        data-travel-mode={modeKey}
                        aria-pressed={isActive}
                        onClick={() => setActiveTravelMode(modeKey)}
                        title={m.title}
                      >
                        <span className="transit-top-line">
                          <span className="transit-mode-name">
                            {m.title}
                            {modeKey === 'driving' && m.inTraffic ? (
                              <span className="transit-traffic-pill">Live</span>
                            ) : null}
                          </span>
                          <span className="transit-eta-value">{m.etaText}</span>
                        </span>
                        <span className="transit-sub-note">{m.note}</span>
                        {modeKey === 'transit' && m.lines.length > 0 ? (
                          <span className="transit-lines-row">
                            {m.lines.slice(0, 4).map((line) => (
                              <span key={line} className="transit-line-chip">
                                🚏 {line}
                              </span>
                            ))}
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>

                {isStationWalk && selectedMetroTrip ? (
                  <div className="metro-itinerary-box">
                    <ol className="metro-itinerary" aria-label={t(locale, 'route')}>
                      {selectedMetroTrip.segments.length > 0 ? (
                        <li>
                          {t(locale, 'boarding', {
                            station: stationName(locale, selectedMetroTrip.start.name),
                          })}
                        </li>
                      ) : null}
                      {selectedMetroTrip.segments.map((segment, index) => {
                        const firstStop = segment.stops[0];
                        const lastStop = segment.stops[segment.stops.length - 1];
                        return (
                          <li
                            key={`${segment.line.name}-${index}`}
                            style={{
                              borderInlineStart: `2px solid ${segment.line.color}`,
                              paddingInlineStart: 6,
                            }}
                          >
                            {index > 0 ? (
                              <>
                                <strong>{t(locale, 'transfer')}</strong> ·{' '}
                              </>
                            ) : null}
                            {t(locale, 'ride', {
                              line: metroLine(locale, segment.line.name),
                              direction: metroDirection(
                                locale,
                                segment.line.toward[segment.direction > 0 ? 1 : 0]
                              ),
                              start: stationName(locale, firstStop?.name ?? ''),
                              end: stationName(locale, lastStop?.name ?? ''),
                              stops: segment.stops.length - 1,
                            })}
                          </li>
                        );
                      })}
                      <li>
                        {t(locale, 'exit', {
                          station: stationName(locale, selectedMetroTrip.end.name),
                          n: activeModeObj.exitMinutes ?? activeModeObj.minutes ?? 1,
                        })}
                      </li>
                    </ol>
                    <p className="transit-sub-note">{t(locale, 'routeNote')}</p>
                    {metroWalkSource === 'osrm' ? (
                      <p className="transit-sub-note">
                        Routing by{' '}
                        <a
                          href="https://routing.openstreetmap.de/about.html"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          FOSSGIS
                        </a>{' '}
                        · Map data ©{' '}
                        <a
                          href="https://www.openstreetmap.org/copyright"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          OpenStreetMap contributors
                        </a>
                      </p>
                    ) : null}
                  </div>
                ) : null}

                <div className="detail-cta-row">
                  <a
                    href={activeModeObj.gmapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-gmaps-primary"
                  >
                    <span>{t(locale, 'maps')}</span>
                  </a>
                  <a
                    href={selectedVenue.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-gmaps-secondary"
                  >
                    <span>{t(locale, 'place')} ↗</span>
                  </a>
                </div>
              </div>
            </section>
          ) : null}
        </main>

        {/* 手機版底部檢視切換浮動膠囊 */}
        <nav className="mobile-view-switcher" aria-label={t(locale, 'split')}>
          {(
            [
              { key: 'split', icon: '🌗', label: t(locale, 'split') },
              { key: 'map', icon: '🗺️', label: t(locale, 'map') },
              { key: 'list', icon: '📋', label: `${t(locale, 'list')} (${processedVenues.length})` },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              className={`mobile-switch-btn ${mobileView === item.key ? 'is-active' : ''}`}
              onClick={() => setMobileView(item.key)}
            >
              <span aria-hidden="true">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* 開啟網站之裝置定位授權徵詢視窗（整合後端 Consent-First 授權與同步 6 語切換） */}
      <dialog
        ref={consentDialogRef}
        className="geo-consent-dialog"
        id="geoConsentDialog"
        aria-labelledby="geoConsentTitle"
        aria-describedby="geoConsentDesc"
        onClick={(e) => {
          if (e.target === consentDialogRef.current) {
            setConsentDialogOpen(false);
          }
        }}
      >
        <div className="geo-consent-card">
          <div className="geo-consent-lang-row">
            <select
              id="consentLanguageSelect"
              className="language-select"
              aria-label={t(locale, 'language')}
              value={locale}
              onChange={(e) => setLocale(e.target.value as Locale)}
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value} lang={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="geo-consent-icon-wrap" aria-hidden="true">
            <span className="geo-consent-ring" />
            <span className="geo-consent-core">📍</span>
          </div>

          <span className="geo-consent-kicker">CONSENT-FIRST · LOCATION ACCESS</span>
          <h2 className="geo-consent-title" id="geoConsentTitle">
            {t(locale, 'consentTitle')}
          </h2>
          <p className="geo-consent-desc" id="geoConsentDesc">
            {t(locale, 'consentDesc')}
          </p>

          <div className="geo-consent-features" aria-hidden="true">
            <span className="geo-feature-pill">🚶 {t(locale, 'walk')}</span>
            <span className="geo-feature-pill">🚲 YouBike</span>
            <span className="geo-feature-pill">🚇 {t(locale, 'metro')}</span>
            <span className="geo-feature-pill">🔒 {t(locale, 'revokeConsent')}</span>
          </div>

          <div className="geo-consent-actions">
            <button
              type="button"
              className="btn-geo-accept"
              id="btnGeoConsentAccept"
              autoFocus
              onClick={handleAcceptLocationConsent}
            >
              📍 {t(locale, 'consentYes')}
            </button>
            <button
              type="button"
              className="btn-geo-decline"
              id="btnGeoConsentDecline"
              onClick={handleDeclineLocationConsent}
            >
              {consentDeclineLabel}
            </button>
          </div>

          <p className="geo-consent-footnote">{t(locale, 'consentFootnote')}</p>
        </div>
      </dialog>

      {/* 今晚去哪？深夜推薦轉盤（原生語意化 <dialog>） */}
      <dialog
        ref={rouletteDialogRef}
        className={`roulette-dialog ${twoStopsOpen ? 'is-two-stops-open' : ''}`}
        id="rouletteDialog"
        aria-labelledby="rouletteTitle"
        onClick={(e) => {
          if (e.target === rouletteDialogRef.current) {
            setRouletteOpen(false);
            resetRoulette();
          }
        }}
      >
        <button
          type="button"
          className="btn-close-detail"
          aria-label={t(locale, 'wheelClose')}
          onClick={() => {
            setRouletteOpen(false);
            resetRoulette();
          }}
        >
          ✕
        </button>
        <h2 id="rouletteTitle">{t(locale, 'wheelTitle')}</h2>
        <details
          className="two-stops-panel"
          open={twoStopsOpen}
          onToggle={(event) => setTwoStopsOpen(event.currentTarget.open)}
        >
          <summary>{t(locale, 'twoStops')}</summary>
          <div className="roulette-choices">
            {(['eatSing', 'drinkEat'] as const).map((mood) => (
              <button
                key={mood}
                type="button"
                className="map-ctrl-btn"
                aria-pressed={twoStopsMood === mood}
                onClick={() => drawTwoStops(mood)}
              >
                {t(locale, mood)}
              </button>
            ))}
          </div>
          <div className="roulette-choices">
            <label htmlFor="twoStopsDeparture">{t(locale, 'twoStopsDeparture')}</label>
            <input
              id="twoStopsDeparture"
              className="map-ctrl-btn"
              type="time"
              value={departureTime}
              onChange={(event) => setTwoStopsDeparture(event.currentTarget.value || null)}
            />
            <label htmlFor="twoStopsStay">{t(locale, 'twoStopsStay')}</label>
            <select
              id="twoStopsStay"
              className="map-ctrl-btn"
              value={twoStopsStay}
              onChange={(event) => {
                const stay = Number(event.currentTarget.value);
                setTwoStopsStay(stay);
                if (!twoStopsMood) return;
                const options = listTwoStopPlans(
                  DAAN_VENUES,
                  origin,
                  departureMinutes,
                  twoStopsMood,
                  nightWeekday(),
                  stay
                );
                const current = options.findIndex(
                  ({ first, second }) =>
                    first.id === twoStopsPlan?.first.id && second.id === twoStopsPlan?.second.id
                );
                setTwoStopsIndex(
                  current >= 0
                    ? current
                    : options.length > 0
                    ? Math.floor(Math.random() * options.length)
                    : 0
                );
              }}
            >
              {Array.from({ length: 16 }, (_, index) => (index + 1) * 15).map((minutes) => (
                <option key={minutes} value={minutes}>
                  {t(locale, 'twoStopsDuration', { minutes })}
                </option>
              ))}
            </select>
          </div>
          {twoStopsMood ? (
            <div className="roulette-result two-stops-result" aria-live="polite">
              {twoStopsPlan ? (
                <>
                  <p className="two-stop-row">
                    <span className="two-stop-time">{formatPlanTime(twoStopsPlan.firstArrival)}</span>
                    <button
                      type="button"
                      className="two-stop-link"
                      onClick={() => handleJumpToVenue(twoStopsPlan.first)}
                    >
                      <span>{twoStopsPlan.first.name}</span>
                      <span aria-hidden="true">↗</span>
                    </button>
                  </p>
                  <p>
                    {t(locale, 'twoStopsRoute', {
                      walk: twoStopsPlan.between,
                      stay: twoStopsPlan.stay,
                    })}
                  </p>
                  <p className="two-stop-row">
                    <span className="two-stop-time">
                      {formatPlanTime(twoStopsPlan.secondArrival)}
                    </span>
                    <button
                      type="button"
                      className="two-stop-link"
                      onClick={() => handleJumpToVenue(twoStopsPlan.second)}
                    >
                      <span>{twoStopsPlan.second.name}</span>
                      <span aria-hidden="true">↗</span>
                    </button>
                  </p>
                  <p>
                    {t(locale, 'twoStopsOpen')} · {venueText(locale, twoStopsPlan.second, 'hoursText')}
                  </p>
                  <p>
                    {t(locale, twoStopsMood === 'eatSing' ? 'twoStopsSingTip' : 'twoStopsSupperTip')}
                  </p>
                  <p className="two-stops-footnote">{t(locale, 'twoStopsNote')}</p>
                  {twoStopsPlans.length > 1 ? (
                    <button
                      type="button"
                      className="map-ctrl-btn roulette-spin"
                      onClick={() => drawTwoStops(twoStopsMood)}
                    >
                      {t(locale, 'twoStopsReroll')}
                    </button>
                  ) : null}
                </>
              ) : (
                <p>{t(locale, 'twoStopsEmpty')}</p>
              )}
            </div>
          ) : null}
        </details>
        <fieldset className="roulette-choices">
          <legend>{t(locale, 'wheelQuestion')}</legend>
          {ROULETTE_MOOD_OPTIONS.map((opt) => (
            <label key={opt.value}>
              <input
                type="radio"
                name="rouletteMood"
                value={opt.value}
                checked={rouletteMood === opt.value}
                onChange={() => {
                  setRouletteMood(opt.value);
                  resetRoulette();
                }}
              />
              <span>{t(locale, opt.labelKey)}</span>
            </label>
          ))}
        </fieldset>
        <div
          className={`roulette-stage ${twoStopsOpen && twoStopsMood ? 'is-compact-hidden' : ''}`}
          aria-hidden="true"
        >
          <div
            id="rouletteDisk"
            className={`roulette-disk ${rouletteAnimated ? 'is-spinning' : ''}`}
            style={
              {
                ...(displayedRouletteSlices ? { '--wheel-slices': displayedRouletteSlices } : {}),
                '--wheel-turn': `${rouletteTurnDeg}deg`,
              } as React.CSSProperties
            }
          >
            {displayedRouletteEntries.map((entry, index) => {
              const slice = 360 / displayedRouletteEntries.length;
              return (
                <span
                  key={entry.id}
                  className="roulette-wedge-label"
                  style={
                    {
                      '--wedge-angle': `${(index + 0.5) * slice - 90}deg`,
                    } as React.CSSProperties
                  }
                >
                  {entry.name}
                </span>
              );
            })}
          </div>
        </div>
        <button
          type="button"
          className="map-ctrl-btn roulette-spin"
          id="rouletteSpin"
          disabled={rouletteSpinning}
          onClick={handleSpinRoulette}
        >
          {t(locale, 'wheelSpin')}
        </button>
        <div className="roulette-result" id="rouletteResult" role="status">
          {rouletteEmpty ? (
            t(locale, 'wheelEmpty')
          ) : roulettePicked ? (
            <>
              <strong>{roulettePicked.name}</strong>
              <p>
                {[
                  venueText(locale, roulettePicked, 'hoursText'),
                  venueText(locale, roulettePicked, 'highlight'),
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
              <p>{t(locale, ROULETTE_TIP_KEYS[roulettePicked.category])}</p>
            </>
          ) : null}
        </div>
        <button
          type="button"
          className="map-ctrl-btn"
          id="rouletteShow"
          hidden={!roulettePicked}
          onClick={handleShowRouletteWinner}
        >
          {t(locale, 'wheelShow')}
        </button>
      </dialog>

      {/* Toast 浮動提示 */}
      <div className="toast-container" aria-live="polite" aria-atomic="true">
        {toasts.map((toast) => (
          <div key={toast.id} className="toast-msg">
            {toast.message}
          </div>
        ))}
      </div>
    </>
  );
}
