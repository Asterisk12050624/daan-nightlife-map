'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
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
  CATEGORY_META,
  DAAN_MAP_CENTER,
  DEFAULT_MAP_ZOOM,
  TILE_ERROR_FALLBACK_THRESHOLD,
  TILE_PROVIDERS,
  buildLocalFallbackLatLngs,
  computeTravelEstimates,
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
  type TimeFilterMode,
  type TravelEstimateResult,
  type TravelMode,
  type VenueOpenState,
  type YouBikeApiResponse,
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

export default function NightlifeMapClient() {
  /* ========================================================================
     1. 核心 UI、篩選、起點與後端定位授權狀態
     ======================================================================== */

  const [clockText, setClockText] = useState<string>(() => `台北 ${getCurrentTaipeiClock().text}`);
  const [origin, setOriginState] = useState<ActiveOrigin>(createDefaultOrigin);
  const [lastUserLocation, setLastUserLocation] = useState<StoredUserLocation | null>(null);
  const [isPickingOrigin, setIsPickingOrigin] = useState<boolean>(false);
  const [locatingLabel, setLocatingLabel] = useState<string | null>(null);
  const [originStatus, setOriginStatus] = useState<{ text: string; isWarn: boolean } | null>(null);

  // 後端定位存取權與同步狀態
  const [backendConsentStatus, setBackendConsentStatus] = useState<LocationConsentStatus>('unset');
  const [backendOffline, setBackendOffline] = useState<boolean>(false);
  const [backendSyncing, setBackendSyncing] = useState<boolean>(false);
  const [lastBackendSyncAt, setLastBackendSyncAt] = useState<string | null>(null);
  const [revokingConsent, setRevokingConsent] = useState<boolean>(false);
  const [consentDialogOpen, setConsentDialogOpen] = useState<boolean>(false);

  // 篩選、搜尋、時間軸與排序
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [keyword, setKeyword] = useState<string>('');
  const [timeMode, setTimeMode] = useState<TimeFilterMode>('any');
  const [selectedHour, setSelectedHour] = useState<number>(23);
  const [sortBy, setSortBy] = useState<SortMode>('distance');

  // 選中場所、路線、YouBike 圖層與視角控制
  const [selectedVenueId, setSelectedVenueId] = useState<string | null>(null);
  const [activeTravelMode, setActiveTravelMode] = useState<TravelMode>('driving');
  const [activeRouteSource, setActiveRouteSource] = useState<RouteDataSource>('local');
  const [activeRoutingOverride, setActiveRoutingOverride] = useState<RoutingOverride | null>(null);
  const [basemapMode, setBasemapMode] = useState<BasemapMode>('dark');
  const [mobileView, setMobileView] = useState<MobileViewMode>('split');
  const [youBikeVisible, setYouBikeVisible] = useState<boolean>(false);
  const [youBikeStatusText, setYouBikeStatusText] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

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
  const youBikeVisibleRef = useRef<boolean>(false);
  youBikeVisibleRef.current = youBikeVisible;
  const consentDialogRef = useRef<HTMLDialogElement | null>(null);

  const originRef = useRef<ActiveOrigin>(origin);
  originRef.current = origin;
  const isPickingOriginRef = useRef<boolean>(isPickingOrigin);
  isPickingOriginRef.current = isPickingOrigin;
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
      setLastBackendSyncAt(null);
      setOriginStatus({
        text: '後端定位授權已過期或失效，已停止背景追蹤；點擊「使用目前位置」即可重新同意授權。',
        isWarn: true,
      });
      showToast('🔒 後端定位授權已失效，請重新授權定位');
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
        setLocatingLabel(null);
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

        setLocatingLabel('網路定位中…');
        setOriginStatus({
          text: `${gpsReasonTag}，正在為您嘗試免權限網路約略定位…`,
          isWarn: false,
        });

        const ipLoc = await fetchApproximateLocationByIp();
        setLocatingLabel(null);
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
      setLocatingLabel('定位偵測中…');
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
    showToast(`🚇 已先以「${originRef.current.name}」為起點，隨時可按左側「使用目前位置」啟用定位`);
  }, [showToast]);

  const handleRevokeLocationConsent = useCallback(async () => {
    setRevokingConsent(true);
    stopGeoWatch();
    clearPendingBackendSync();

    const res = await revokeLocationConsent();
    setRevokingConsent(false);

    backendConsentRef.current = 'revoked';
    setBackendConsentStatus('revoked');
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
      text: '已撤回定位授權並清除後端保存之即時座標，起點已退回預設「捷運忠孝復興站」。',
      isWarn: false,
    });
    showToast('🔒 已撤回定位授權並清除後端保存之即時座標');
  }, [clearPendingBackendSync, ensureTileProviderForCoords, showToast, stopGeoWatch, updateOrigin]);

  /* ========================================================================
     7. 篩選、排序與詳情運算
     ======================================================================== */

  const { processedVenues, categoryCounts } = useMemo(() => {
    const matched: ProcessedVenueItem[] = [];
    const clock = getCurrentTaipeiClock();

    for (const venue of DAAN_VENUES) {
      if (!matchesVenueKeyword(venue, keyword)) continue;

      let openState: VenueOpenState;
      if (timeMode === 'hour') {
        openState = evaluateVenueOpenState(venue, selectedHour);
        if (!openState.isOpen) continue;
      } else if (clock.nightHour >= 21 && clock.nightHour <= 28) {
        openState = evaluateVenueOpenState(venue, clock.nightHour);
      } else {
        openState = {
          isOpen: true,
          isClosingSoon: false,
          badgeText: venue.is24Hours ? '24H 全天候' : '深夜營業',
        };
      }

      const travel = computeTravelEstimates(
        origin,
        venue,
        timeMode,
        selectedHour,
        activeTravelMode,
        null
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

    return { processedVenues: filtered, categoryCounts: counts };
  }, [activeTravelMode, category, keyword, origin, selectedHour, sortBy, timeMode]);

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
      timeMode,
      selectedHour,
      activeTravelMode,
      isStationWalk ? null : activeRoutingOverride
    );
    if (selectedMetroTrip) {
      travel.modes.transit = stationWalkMode(
        selectedMetroTrip.end,
        selectedVenue,
        timeMode,
        selectedHour,
        isStationWalk ? activeRoutingOverride : null,
        selectedMetroTrip
      );
    }
    return travel;
  }, [
    activeRoutingOverride,
    activeTravelMode,
    isStationWalk,
    origin,
    selectedHour,
    selectedMetroTrip,
    selectedVenue,
    timeMode,
  ]);

  const selectedVenueOpenState = useMemo(() => {
    if (!selectedVenue) return null;
    const clock = getCurrentTaipeiClock();
    const evalHour = timeMode === 'hour' ? selectedHour : clock.nightHour;
    if (timeMode === 'hour' || (evalHour >= 21 && evalHour <= 28)) {
      return evaluateVenueOpenState(selectedVenue, evalHour);
    }
    return {
      isOpen: true,
      isClosingSoon: false,
      badgeText: selectedVenue.is24Hours ? '24H 營業中' : '深夜營業',
    };
  }, [selectedHour, selectedVenue, timeMode]);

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
      trip: MetroTripPlan | null = null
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
              .bindTooltip(escapeHtml(boarding.name), { className: 'daan-tooltip' })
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

      // 主路線／出站步行內層筆畫（估算路徑、捷運出站步行或純步行以虛線區分）
      L.polyline(latlngs, {
        color: routeColor,
        weight: 4.5,
        opacity: 0.95,
        dashArray: isEstimated || Boolean(trip) || mode === 'walking' ? '6 9' : undefined,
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

      // 捷運下車站常駐圓點與站名標籤
      if (station) {
        L.circleMarker([station.lat, station.lng], {
          radius: 7,
          color: '#ffffff',
          fillColor: routeColor,
          fillOpacity: 1,
        })
          .bindTooltip(escapeHtml(station.name), {
            permanent: true,
            direction: 'top',
            className: 'daan-tooltip',
          })
          .addTo(routeGroup);
      }

      // 短距離防重疊演算法：當步行／主線段起訖距離 < 900m 時，將路線時間膠囊靠向起點外側並依相對方位動態偏移，絕不壓到選中店名膠囊
      const segStart = station ?? originRef.current;
      const segStraightKm = haversineKm(segStart.lat, segStart.lng, venue.lat, venue.lng);
      const isShortDistance = segStraightKm < 0.9 || modeObj.distanceKm < 0.95;
      const anchorRatio = isShortDistance ? 0.28 : 0.5;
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
        if (dLat >= -0.0005) {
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
        ? `🚶 出站 ${modeObj.exitMinutes ?? modeObj.minutes ?? 1} 分`
        : `${modeObj.icon} ${escapeHtml(modeObj.etaText)}`;

      const badge = L.divIcon({
        className: 'route-midpoint-icon',
        iconSize: [168, 28],
        iconAnchor: [anchorX, anchorY],
        html: `
          <div class="route-eta-pill" style="border-color:${routeColor};">
            <span>${primaryEtaLabel}</span>
            <span style="opacity:0.5;">|</span>
            <span>${isEstimated ? '估算 · ' : ''}${escapeHtml(modeDistText)}</span>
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

    map.on('click', (e: L.LeafletMouseEvent) => {
      if (!isPickingOriginRef.current) return;
      const { lat, lng } = e.latlng;
      const nearHint = findNearestPresetNote(lat, lng, DAAN_PRESET_ORIGINS);
      updateOrigin(
        {
          id: 'custom-map-pin',
          name: nearHint ? `自訂地圖起點（${nearHint}）` : '自訂地圖點擊位置',
          lat,
          lng,
          source: 'map-pin',
          accuracy: null,
        },
        { fly: false, syncBackend: backendConsentRef.current === 'granted' }
      );
      setIsPickingOrigin(false);
      setOriginStatus({
        text: `已將出發點設為地圖點擊位置 (${lat.toFixed(4)}, ${lng.toFixed(4)})，已重算所有場所時間！`,
        isWarn: false,
      });
      showToast('📌 已更新地圖自訂出發點，到達時間已同步重算');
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
    showToast,
    stopGeoWatch,
    updateOrigin,
  ]);

  // 同步台北時鐘與 body 屬性（basemapMode / mobileView）
  useEffect(() => {
    const id = window.setInterval(() => {
      setClockText(`台北 ${getCurrentTaipeiClock().text}`);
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
      showToast(`🚇 已維持預設起點「${originRef.current.name}」，可隨時點擊左側重新定位`);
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
      }
      // 未授權（unset）、已撤回（revoked）或離線時，開啟網站主動彈出定位授權徵詢視窗
      setConsentDialogOpen(true);
    };

    void hydrateBackendConsent();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [focusMapForLocatedOrigin, startGeoWatch, updateOrigin]);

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
      badgeHtml = `<span class="user-origin-badge">📍 您目前的位置${escapeHtml(accSuffix)}</span>`;
    } else if (origin.source === 'ip') {
      badgeHtml =
        '<span class="user-origin-badge user-origin-badge--ip">🌐 約略位置（可拖曳微調）</span>';
    }

    const icon = L.divIcon({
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
      `<strong>出發點：${escapeHtml(origin.name)}</strong><br/><span style="color:#94a3b8;font-size:11px;">可拖曳藍點微調位置</span>`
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
  }, [origin, showToast, stopGeoWatch, updateOrigin]);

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
        html: `<div class="${pinClasses}"><span>${meta.emoji}</span>${labelHtml}</div>`,
      });

      const marker = L.marker([venue.lat, venue.lng], {
        icon,
        zIndexOffset: isSelected ? 800 : 100,
      });

      marker.bindTooltip(
        `<div>
          <strong>${meta.emoji} ${escapeHtml(venue.name)}</strong>
          <div style="color:#94a3b8;font-size:11px;margin-top:2px;">
            ${escapeHtml(venue.area)} · ★ ${venue.rating.toFixed(1)} · 距離 ${escapeHtml(travel.roadKmText)}
          </div>
        </div>`,
        { direction: 'top', offset: [0, -18], className: 'daan-tooltip' }
      );

      marker.on('click', () => {
        handleSelectVenue(venue.id, true);
      });

      marker.addTo(markersLayer);
    }
  }, [handleSelectVenue, processedVenues, selectedVenueId]);

  // 選中場所、起點或交通方式變更時繪製路線（支援台北捷運三段式路線＋FOSSGIS 步行與 OSRM 街道路徑）
  useEffect(() => {
    const routeGroup = routeLayerRef.current;
    if (!selectedVenue) {
      routeGroup?.clearLayers();
      setActiveRouteSource('local');
      setActiveRoutingOverride(null);
      activeRouteLatLngsRef.current = null;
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
      timeMode,
      selectedHour,
      activeTravelMode,
      null
    );
    if (station) {
      localTravel.modes.transit = stationWalkMode(
        station,
        selectedVenue,
        timeMode,
        selectedHour,
        null,
        trip
      );
    }

    setActiveRouteSource('local');
    setActiveRoutingOverride(null);
    activeRouteLatLngsRef.current = fallbackLatLngs;
    drawRouteOnMap(fallbackLatLngs, selectedVenue, localTravel, activeTravelMode, 'local', true, trip);

    if (mapRef.current) {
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
        paddingTopLeft: [48, 48],
        paddingBottomRight: isDesktop ? [460, 60] : [48, 220],
        maxZoom: 16,
        duration: 0.65,
      });
    }

    let cancelled = false;
    const routePromise = station
      ? fetchOsrmRoute(station, selectedVenue, 'walking', osrmCacheRef.current, {
          stationWalk: true,
        })
      : fetchOsrmRoute(originSnap, selectedVenue, activeTravelMode, osrmCacheRef.current);

    void routePromise.then((osrmRes) => {
      if (cancelled || reqSeq !== routeReqSeqRef.current) return;
      if (!osrmRes) return;
      const override: RoutingOverride = {
        source: 'osrm',
        roadKm: osrmRes.roadKm,
        durationSeconds: osrmRes.durationSeconds,
      };
      const updatedTravel = computeTravelEstimates(
        originSnap,
        selectedVenue,
        timeMode,
        selectedHour,
        activeTravelMode,
        station ? null : override
      );
      if (station) {
        updatedTravel.modes.transit = stationWalkMode(
          station,
          selectedVenue,
          timeMode,
          selectedHour,
          override,
          trip
        );
      }
      setActiveRouteSource('osrm');
      setActiveRoutingOverride(override);
      activeRouteLatLngsRef.current = osrmRes.latlngs;
      drawRouteOnMap(
        osrmRes.latlngs,
        selectedVenue,
        updatedTravel,
        activeTravelMode,
        'osrm',
        false,
        trip
      );
    });

    return () => {
      cancelled = true;
    };
  }, [activeTravelMode, drawRouteOnMap, origin.lat, origin.lng, selectedHour, selectedVenue, timeMode]);

  // Esc 鍵關閉選點模式或詳情卡
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (consentDialogOpen) return;
      if (isPickingOrigin) {
        setIsPickingOrigin(false);
      } else if (selectedVenueId) {
        setSelectedVenueId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [consentDialogOpen, isPickingOrigin, selectedVenueId]);

  /* ========================================================================
     9. 工具列操作處理器
     ======================================================================== */

  const handleFocusMyLocation = useCallback(() => {
    if (lastUserLocation) {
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
  }, [focusMapForLocatedOrigin, lastUserLocation, startDeviceGeolocation, startGeoWatch, updateOrigin]);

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
    setTimeMode('any');
    setSortBy('distance');
  }, []);

  /**
   * 切換大安區 YouBike 2.0 即時站點圖層（透過 Next.js 後端代理 GET /api/youbike，免 CORS 與大檔延遲）
   */
  const handleToggleYouBike = useCallback(async () => {
    const map = mapRef.current;
    if (!map) return;

    const nextVisible = !youBikeVisibleRef.current;
    youBikeVisibleRef.current = nextVisible;
    setYouBikeVisible(nextVisible);

    if (!nextVisible) {
      youBikeAbortRef.current?.abort();
      youBikeAbortRef.current = null;
      youBikeLayerRef.current?.remove();
      youBikeLayerRef.current = null;
      setYouBikeStatusText(null);
      return;
    }

    setYouBikeStatusText('載入 YouBike 站點…');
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

      youBikeLayerRef.current?.remove();
      const layer = L.layerGroup();
      const icon = L.divIcon({
        className: 'youbike-marker',
        html: '<span aria-hidden="true">🚲</span>',
        iconSize: [24, 24],
        iconAnchor: [12, 12],
        popupAnchor: [0, -10],
      });

      for (const station of stations) {
        if (!Number.isFinite(station.lat) || !Number.isFinite(station.lng)) continue;
        const cleanName = String(station.name || 'YouBike 站點').replace(/^YouBike2\.0_/, '');
        const availText = station.active
          ? `可借 ${escapeHtml(station.availableRent)} 輛 · 可還 ${escapeHtml(station.availableReturn)} 格`
          : '暫停營運';
        const timeStr = station.infoTime || data.updatedAt || '—';

        L.marker([station.lat, station.lng], {
          icon,
          title: cleanName,
          alt: `YouBike ${cleanName}`,
        })
          .bindPopup(
            `<strong>${escapeHtml(cleanName)}</strong><br/>${availText}<br/>${escapeHtml(
              station.address || ''
            )}<br/><small>更新 ${escapeHtml(timeStr)}</small>`
          )
          .addTo(layer);
      }

      youBikeLayerRef.current = layer.addTo(map);
      setYouBikeStatusText(
        `大安區 ${stations.length} 個 YouBike 站點${data.stale ? '（快取）' : ''}`
      );
    } catch {
      if (youBikeAbortRef.current !== controller) return;
      youBikeVisibleRef.current = false;
      setYouBikeVisible(false);
      setYouBikeStatusText('YouBike 資料暫時無法載入，請再按一次重試。');
    } finally {
      window.clearTimeout(timeoutId);
      if (youBikeAbortRef.current === controller) {
        youBikeAbortRef.current = null;
      }
    }
  }, []);

  /* ========================================================================
     10. 衍生顯示文字與 JSX 渲染
     ======================================================================== */

  const backendBadgeInfo = useMemo(() => {
    if (backendOffline) {
      return {
        cls: 'backend-sync-badge--offline',
        text: '🟡 後端離線（本機定位仍可運作）',
      };
    }
    if (backendSyncing) {
      return {
        cls: 'backend-sync-badge--syncing',
        text: '🔄 正在同步即時座標至後端…',
      };
    }
    if (backendConsentStatus === 'granted') {
      return {
        cls: 'backend-sync-badge--granted',
        text: lastBackendSyncAt
          ? `🟢 已同步至後端（${formatSyncTimeLabel(lastBackendSyncAt)}）`
          : '🟢 後端已授權同步',
      };
    }
    if (backendConsentStatus === 'revoked') {
      return {
        cls: 'backend-sync-badge--revoked',
        text: '🔒 已撤回定位授權（後端無座標）',
      };
    }
    return {
      cls: 'backend-sync-badge--unset',
      text: '⚪ 尚未授權後端定位同步',
    };
  }, [backendConsentStatus, backendOffline, backendSyncing, lastBackendSyncAt]);

  const activeModeObj = selectedVenueTravel ? selectedVenueTravel.modes[activeTravelMode] : null;
  const sourceBadgeMeta =
    activeRouteSource === 'google'
      ? { cls: 'route-source-badge--google', label: '⚡ Google 實時路況' }
      : activeRouteSource === 'osrm'
      ? { cls: 'route-source-badge--osrm', label: '🗺️ OSRM 實時路網' }
      : { cls: 'route-source-badge--local', label: '📐 本地估算' };

  return (
    <>
      <div className="app-shell">
        {/* 左側主控與探索清單面板 */}
        <aside className="sidebar-panel" id="sidebarPanel" aria-label="探索篩選與場所清單">
          <header className="brand-header">
            <div className="brand-title-group">
              <span className="brand-kicker">TAIPEI DAAN · AFTER HOURS 21:00–04:00</span>
              <h1 className="brand-title">台北大安・深夜享樂地圖</h1>
            </div>
            <div className="live-clock-pill" id="liveClockPill" title="目前台北時間">
              <span className="live-dot" aria-hidden="true" />
              <span>{clockText}</span>
            </div>
          </header>

          {/* 出發點定位、後端同步狀態與一鍵撤回授權 */}
          <section className="origin-box" aria-label="出發起點與後端定位授權設定">
            <div className="origin-current-row">
              <div className="origin-pin-badge" aria-hidden="true">
                <span className="origin-pulse-dot" />
              </div>
              <div className="origin-info">
                <span className="origin-label">目前出發起點</span>
                <strong className="origin-name" id="currentOriginName">
                  {origin.name}
                </strong>
              </div>
              <span className="origin-coords" id="currentOriginCoords">
                {origin.lat.toFixed(4)}, {origin.lng.toFixed(4)}
              </span>
            </div>

            <div className="origin-actions-row">
              <button
                type="button"
                className="btn-origin-action"
                id="btnLocateMe"
                disabled={locatingLabel !== null}
                onClick={() => startDeviceGeolocation({ ensureBackendConsent: true })}
                title="使用裝置 GPS 取得目前位置並同步至後端"
              >
                <span aria-hidden="true">📍</span>
                <span>{locatingLabel ?? '使用目前位置'}</span>
              </button>
              <button
                type="button"
                className={`btn-origin-action ${isPickingOrigin ? 'is-active' : ''}`}
                id="btnPickOnMap"
                aria-pressed={isPickingOrigin}
                onClick={() => {
                  const next = !isPickingOrigin;
                  setIsPickingOrigin(next);
                  if (next && window.innerWidth <= 960 && mobileView === 'list') {
                    setMobileView('map');
                  }
                }}
                title="點擊地圖任意位置設定自訂起點"
              >
                <span aria-hidden="true">📌</span>
                <span>{isPickingOrigin ? '點擊地圖中…' : '地圖自訂起點'}</span>
              </button>
            </div>

            <div className="origin-preset-row">
              <label htmlFor="presetOriginSelect" className="sr-only">
                快速切換大安區捷運站預設起點
              </label>
              <div className="select-wrapper">
                <span className="select-prefix" aria-hidden="true">
                  🚇 起點快選：
                </span>
                <select
                  id="presetOriginSelect"
                  className="preset-select"
                  aria-label="快速切換大安區預設起點"
                  value={origin.source === 'preset' ? origin.id : ''}
                  onChange={(e) => {
                    const chosen = DAAN_PRESET_ORIGINS.find((p) => p.id === e.target.value);
                    if (!chosen) return;
                    setIsPickingOrigin(false);
                    setOriginStatus(null);
                    updateOrigin(
                      {
                        id: chosen.id,
                        name: chosen.name,
                        lat: chosen.lat,
                        lng: chosen.lng,
                        source: 'preset',
                        accuracy: null,
                      },
                      { fly: true, syncBackend: false }
                    );
                    showToast(`🚇 起點已切換至「${chosen.name}」`);
                  }}
                >
                  <option value="">— 選擇大安區捷運站／商圈預設起點 —</option>
                  {DAAN_PRESET_ORIGINS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} · {p.area}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* 後端定位存取權狀態列 ＋ 一鍵撤回定位授權 */}
            <div className="backend-sync-panel" id="backendSyncPanel" aria-live="polite">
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
                  title="撤回後端定位授權並立即清除後端保存之座標"
                >
                  {revokingConsent ? '撤回中…' : '🔒 撤回定位授權'}
                </button>
              ) : null}
            </div>

            {originStatus ? (
              <p
                className={`origin-status-msg ${originStatus.isWarn ? 'is-warn' : ''}`}
                role="status"
                aria-live="polite"
              >
                {originStatus.text}
              </p>
            ) : null}
          </section>

          {/* 搜尋、分類與 21:00–04:00 時間軸控制 */}
          <search className="filter-controls" aria-label="搜尋與篩選深夜場所">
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
                placeholder="搜尋店名、商圈（東區/通化/師大）、調酒、清粥…"
                autoComplete="off"
                aria-label="關鍵字搜尋店名、區域、子分類或標籤"
              />
              {keyword ? (
                <button
                  type="button"
                  className="btn-clear-search"
                  aria-label="清除搜尋關鍵字"
                  onClick={() => setKeyword('')}
                >
                  ✕
                </button>
              ) : null}
            </div>

            <div className="category-pills" role="tablist" aria-label="場所分類篩選">
              {(
                [
                  { key: 'all', label: '全部', extra: '' },
                  { key: 'supper', label: '🍜 宵夜', extra: 'cat-supper' },
                  { key: 'bar', label: '🍸 酒吧', extra: 'cat-bar' },
                  { key: 'ktv', label: '🎤 KTV', extra: 'cat-ktv' },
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
                  <span>深夜營業時段</span>
                  <strong className="time-current-badge">
                    {timeMode === 'hour'
                      ? `${formatHourLabel(selectedHour)} 營業中`
                      : '任意時段 (21:00–04:00)'}
                  </strong>
                </div>
                <div className="time-mode-btns">
                  <button
                    type="button"
                    className={`btn-time-chip ${timeMode === 'any' ? 'is-active' : ''}`}
                    onClick={() => setTimeMode('any')}
                  >
                    任意時段
                  </button>
                  <button
                    type="button"
                    className={`btn-time-chip ${timeMode === 'hour' ? 'is-active' : ''}`}
                    onClick={() => {
                      const clk = getCurrentTaipeiClock();
                      if (clk.nightHour >= 21 && clk.nightHour <= 28) {
                        setSelectedHour(clk.nightHour);
                      }
                      setTimeMode('hour');
                    }}
                  >
                    指定時刻
                  </button>
                </div>
              </div>

              <div className={`time-slider-wrap ${timeMode === 'any' ? 'is-anytime' : ''}`}>
                <input
                  type="range"
                  className="time-range-input"
                  min={21}
                  max={28}
                  step={1}
                  value={selectedHour}
                  onChange={(e) => {
                    setTimeMode('hour');
                    setSelectedHour(Number(e.target.value));
                  }}
                  aria-label="選擇深夜時段（21:00 至 04:00）"
                />
                <div className="time-ticks" role="group" aria-label="快速選擇整點時刻">
                  {TIME_TICKS.map((hour) => (
                    <button
                      key={hour}
                      type="button"
                      className={`time-tick ${
                        timeMode === 'hour' && selectedHour === hour ? 'is-selected' : ''
                      }`}
                      onClick={() => {
                        setTimeMode('hour');
                        setSelectedHour(hour);
                      }}
                    >
                      {formatHourLabel(hour)}
                    </button>
                  ))}
                </div>
              </div>

              {timeMode === 'hour' && selectedHour >= 24 ? (
                <div className="time-transit-notice">
                  <span aria-hidden="true">🚇</span>
                  <span>
                    午夜 00:00 後台北捷運多數班次已收班，建議改搭計程車、深夜公車或 YouBike。
                  </span>
                </div>
              ) : null}
            </div>
          </search>

          {/* 結果統計與排序切換列 */}
          <div className="list-toolbar">
            <div className="result-summary">
              共找到 <strong>{processedVenues.length}</strong> 間深夜好去處
            </div>
            <div className="sort-control">
              <label htmlFor="sortSelect" className="sort-label">
                排序
              </label>
              <select
                id="sortSelect"
                className="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortMode)}
                aria-label="場所清單排序方式"
              >
                <option value="distance">距離最近</option>
                <option value="rating">評分最高</option>
                <option value="late">營業最晚</option>
              </select>
            </div>
          </div>

          {/* 場所卡片捲動清單 */}
          <div className="venue-list-container" role="list" aria-label="深夜場所清單">
            {processedVenues.length === 0 ? (
              <div className="empty-state">
                <div style={{ fontSize: 28 }}>🔍</div>
                <h3>此篩選條件下暫無符合場所</h3>
                <p>試試切換至「任意時段」、調整分類或清除搜尋關鍵字，探索更多大安深夜聚點。</p>
                <button
                  type="button"
                  className="btn-reset-filters"
                  onClick={handleResetAllFilters}
                >
                  重設所有篩選條件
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

                return (
                  <article
                    key={venue.id}
                    className={`venue-card ${isSelected ? 'is-selected' : ''}`}
                    data-venue-id={venue.id}
                    role="listitem"
                    tabIndex={0}
                    aria-label={`${venue.name}，距離 ${travel.roadKmText}`}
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
                            {meta.emoji} {venue.subCategory}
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
                      <span className="hours-text">{venue.hoursText}</span>
                    </div>

                    <p className="venue-highlight-line">{venue.highlight || venue.description}</p>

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
                      <span className="distance-badge">距起點 {travel.roadKmText}</span>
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
        <main className="map-stage" aria-label="大安區深夜互動地圖">
          <div
            ref={mapContainerRef}
            id="nightlifeMap"
            className={`map-canvas ${isPickingOrigin ? 'is-picking-origin' : ''}`}
          />

          {isPickingOrigin ? (
            <div className="map-pick-banner" role="status" aria-live="polite">
              <span className="pick-banner-dot" aria-hidden="true" />
              <span>請直接點擊地圖上任意位置設定出發起點，系統將即時重算所有交通耗時</span>
              <button
                type="button"
                className="btn-cancel-pick"
                onClick={() => setIsPickingOrigin(false)}
              >
                取消 (Esc)
              </button>
            </div>
          ) : null}

          {/* 右上角浮動地圖工具列 */}
          <div className="map-top-controls">
            <button
              type="button"
              className={`map-ctrl-btn ${lastUserLocation ? 'is-located' : ''}`}
              id="btnFocusMyLocation"
              onClick={handleFocusMyLocation}
              title="飛至我的目前位置（若尚未定位將立即定位）"
            >
              <span aria-hidden="true">📍</span>
              <span>我的位置</span>
            </button>
            <button
              type="button"
              className="map-ctrl-btn"
              id="btnToggleBasemap"
              onClick={() => setBasemapMode((m) => (m === 'dark' ? 'light' : 'dark'))}
              title="切換深夜暗色與街道明亮底圖"
            >
              <span aria-hidden="true">{basemapMode === 'dark' ? '☀️' : '🌙'}</span>
              <span>{basemapMode === 'dark' ? '街道明亮' : '深夜暗色'}</span>
            </button>
            <button
              type="button"
              className="map-ctrl-btn"
              id="btnResetView"
              onClick={handleResetView}
              title="回到大安區預設中心視角"
            >
              <span aria-hidden="true">🎯</span>
              <span>大安核心</span>
            </button>
            <button
              type="button"
              className="map-ctrl-btn"
              id="btnFitBounds"
              onClick={handleFitBounds}
              title="縮放地圖以顯示目前所有篩選場所"
            >
              <span aria-hidden="true">🗺️</span>
              <span>總覽標記</span>
            </button>
            <button
              type="button"
              className="map-ctrl-btn"
              id="btnYouBike"
              aria-pressed={youBikeVisible}
              onClick={() => void handleToggleYouBike()}
              title="顯示或隱藏大安區 YouBike 2.0 即時站點與可借車數"
            >
              <span aria-hidden="true">🚲</span>
              <span>YouBike 站點</span>
            </button>
            {youBikeStatusText ? (
              <span id="youBikeStatus" className="youbike-status" role="status">
                {youBikeStatusText}
              </span>
            ) : null}
          </div>

          <div className="map-legend-pill" aria-label="地圖標記圖例">
            <span className="legend-item">
              <i className="legend-dot dot-origin" />
              起點
            </span>
            <span className="legend-item">
              <i className="legend-dot dot-supper" />
              宵夜
            </span>
            <span className="legend-item">
              <i className="legend-dot dot-bar" />
              酒吧
            </span>
            <span className="legend-item">
              <i className="legend-dot dot-ktv" />
              KTV
            </span>
          </div>

          {/* 浮動場所詳情與 4 種交通方式比較面板 */}
          {selectedVenue && selectedVenueTravel && selectedVenueOpenState && activeModeObj ? (
            <section
              className="detail-sheet"
              id="detailSheet"
              aria-label="場所詳細資訊與交通時間比較"
            >
              <div className="detail-drag-handle" aria-hidden="true" />
              <button
                type="button"
                className="btn-close-detail"
                aria-label="關閉場所詳情"
                onClick={() => setSelectedVenueId(null)}
              >
                ✕
              </button>

              <div className="detail-content">
                <div className="detail-header">
                  <div className="venue-cat-row">
                    <span className={`cat-badge cat-badge--${selectedVenue.category}`}>
                      {CATEGORY_META[selectedVenue.category].emoji} {selectedVenue.subCategory}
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
                    <span>🕒 {selectedVenue.hoursText}</span>
                  </div>
                </div>

                <div className="detail-address">
                  <span aria-hidden="true">🗺️</span>
                  <span>{selectedVenue.address}</span>
                </div>

                {selectedVenue.description ? (
                  <p className="detail-desc">{selectedVenue.description}</p>
                ) : null}

                {selectedVenue.highlight ? (
                  <div
                    className={`detail-highlight-box detail-highlight-box--${selectedVenue.category}`}
                  >
                    <strong>✨ {CATEGORY_META[selectedVenue.category].highlightLabel}：</strong>
                    {selectedVenue.highlight}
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
                    {isStationWalk ? '🚇 捷運搭乘與步行路線' : `🚀 從「${origin.name}」出發耗時比較`}
                  </h3>
                  <span className={`route-source-badge ${sourceBadgeMeta.cls}`}>
                    {sourceBadgeMeta.label} · {formatRoadKmText(activeModeObj.distanceKm)}
                  </span>
                </div>

                {selectedVenueTravel.isAfterMidnight ||
                selectedVenueTravel.modes.transit.unavailable ? (
                  <div className="transit-mrt-alert" role="note">
                    ⚠️{' '}
                    <strong>
                      {selectedVenueTravel.modes.transit.unavailable
                        ? '大眾運輸班次提醒：'
                        : '午夜收班提醒：'}
                    </strong>
                    {selectedVenueTravel.modes.transit.unavailable &&
                    selectedVenueTravel.modes.transit.reason
                      ? selectedVenueTravel.modes.transit.reason
                      : '台北捷運多數班次已收班（00:00 後），建議改搭深夜公車／計程車或 YouBike！'}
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
                        title={`切換地圖預覽：${m.title}`}
                      >
                        <span className="transit-top-line">
                          <span className="transit-mode-name">
                            {m.icon} {m.title}
                            {modeKey === 'driving' && m.inTraffic ? (
                              <span className="transit-traffic-pill">即時路況</span>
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
                    <ol className="metro-itinerary" aria-label="捷運搭乘步驟">
                      {selectedMetroTrip.segments.length > 0 ? (
                        <li>
                          從起點前往 <strong>{selectedMetroTrip.start.name}</strong>
                          （地圖上為步行示意）
                        </li>
                      ) : null}
                      {selectedMetroTrip.segments.map((segment, index) => {
                        const firstStop = segment.stops[0];
                        const lastStop = segment.stops[segment.stops.length - 1];
                        return (
                          <li key={`${segment.line.name}-${index}`}>
                            <strong style={{ color: segment.line.color }}>
                              {segment.line.name}
                            </strong>{' '}
                            往 {segment.line.toward[segment.direction > 0 ? 1 : 0]}方向。在{' '}
                            {firstStop?.name}
                            {index > 0 ? '轉乘' : '上車'}，搭 {segment.stops.length - 1} 站到{' '}
                            {lastStop?.name}。
                          </li>
                        );
                      })}
                      <li>
                        從 <strong>{selectedMetroTrip.end.name}</strong> 出站，步行約{' '}
                        {activeModeObj.exitMinutes ?? activeModeObj.minutes ?? 1} 分鐘到店家。
                      </li>
                    </ol>
                    <p className="transit-sub-note">
                      市中心路網示意 · 時間含估算候車與轉乘，請確認末班車。
                    </p>
                    {activeRouteSource === 'osrm' ? (
                      <p className="transit-sub-note">
                        步行路線由{' '}
                        <a
                          href="https://routing.openstreetmap.de/about.html"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          FOSSGIS
                        </a>{' '}
                        提供，地圖資料 ©{' '}
                        <a
                          href="https://www.openstreetmap.org/copyright"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          OpenStreetMap 貢獻者
                        </a>{' '}
                        ·{' '}
                        <a
                          href="https://www.openstreetmap.org/fixthemap"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          回報地圖問題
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
                    <span>🧭 開啟 Google Maps 導航（{activeModeObj.icon}）</span>
                  </a>
                  <a
                    href={selectedVenue.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-gmaps-secondary"
                  >
                    <span>店家地標頁 ↗</span>
                  </a>
                </div>
              </div>
            </section>
          ) : null}
        </main>

        {/* 手機版底部檢視切換浮動膠囊 */}
        <nav className="mobile-view-switcher" aria-label="切換手機版檢視模式">
          {(
            [
              { key: 'split', icon: '🌗', label: '雙欄預覽' },
              { key: 'map', icon: '🗺️', label: '全幅地圖' },
              { key: 'list', icon: '📋', label: `場所清單 (${processedVenues.length})` },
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

      {/* 開啟網站之裝置定位授權徵詢視窗（整合後端 Consent-First 授權說明） */}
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
          <div className="geo-consent-icon-wrap" aria-hidden="true">
            <span className="geo-consent-ring" />
            <span className="geo-consent-core">📍</span>
          </div>

          <span className="geo-consent-kicker">CONSENT-FIRST · 裝置與後端定位授權</span>
          <h2 className="geo-consent-title" id="geoConsentTitle">
            開啟即時定位並同步至深夜地圖？
          </h2>
          <p className="geo-consent-desc" id="geoConsentDesc">
            開啟裝置定位後，地圖會自動以您的目前位置為起點，即時計算前往大安區宵夜、酒吧與 KTV
            的步行、YouBike、計程車與大眾運輸時間；同意後將同時啟用裝置即時定位並授權同步至網站後端（以
            HttpOnly 簽章 Cookie 保護，預設 30 分鐘過期），隨時可一鍵撤回並立即清除後端座標。
          </p>

          <div className="geo-consent-features" aria-hidden="true">
            <span className="geo-feature-pill">🚶 步行步數</span>
            <span className="geo-feature-pill">🚲 YouBike</span>
            <span className="geo-feature-pill">🛵 深夜車資</span>
            <span className="geo-feature-pill">🔒 隨時一鍵撤回</span>
          </div>

          <div className="geo-consent-actions">
            <button
              type="button"
              className="btn-geo-accept"
              id="btnGeoConsentAccept"
              autoFocus
              onClick={handleAcceptLocationConsent}
            >
              📍 同意並使用我的位置
            </button>
            <button
              type="button"
              className="btn-geo-decline"
              id="btnGeoConsentDecline"
              onClick={handleDeclineLocationConsent}
            >
              暫不使用（先用捷運忠孝復興站）
            </button>
          </div>

          <p className="geo-consent-footnote">
            按 <kbd>Esc</kbd> 或點選暫不使用皆可立即瀏覽，之後隨時可於左側「使用目前位置」重新開啟。
          </p>
        </div>
      </dialog>

      {/* Toast 浮動提示 */}
      <div className="toast-container" aria-live="polite" aria-atomic="true">
        {toasts.map((t) => (
          <div key={t.id} className="toast-msg">
            {t.message}
          </div>
        ))}
      </div>
    </>
  );
}
