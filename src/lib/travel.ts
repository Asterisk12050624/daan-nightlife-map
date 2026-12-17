/**
 * 台北大安・深夜享樂地圖 — 交通耗時估算、21:00–04:00 營業判斷、免 Key 圖磚與 OSRM／IP 輔助函式庫
 */

import type { PresetOrigin, Venue, VenueCategory } from '../data/venues';
import { stationName as localizeStationName, t, venueText, type Locale } from './i18n';

export type TravelMode = 'walking' | 'bicycling' | 'driving' | 'transit';
export type OriginSource = 'preset' | 'gps' | 'ip' | 'map-pin';
export type RouteDataSource = 'google' | 'osrm' | 'local';
export type SortMode = 'distance' | 'rating' | 'late';
export type BasemapMode = 'dark' | 'light';

export interface ActiveOrigin {
  id: string;
  name: string;
  lat: number;
  lng: number;
  source: OriginSource;
  accuracy: number | null;
}

export interface CategoryMetaInfo {
  key: VenueCategory;
  label: string;
  emoji: string;
  color: string;
  highlightLabel: string;
}

export interface TileProviderSpec {
  id: string;
  label: string;
  url: string;
  maxZoom: number;
  attribution: string;
  referrerPolicy?: ReferrerPolicy;
}

export interface VenueOpenState {
  isOpen: boolean;
  isClosingSoon: boolean;
  badgeText: string;
}

export interface TransitModeEstimate {
  mode: TravelMode;
  icon: string;
  title: string;
  shortLabel: string;
  minutes: number | null;
  etaText: string;
  distanceKm: number;
  note: string;
  inTraffic: boolean;
  lines: string[];
  unavailable: boolean;
  reason: string;
  isAfterMidnight: boolean;
  isGoogleLive: boolean;
  gmapsUrl: string;
  exitMinutes?: number;
}

export interface TravelEstimateResult {
  straightKm: number;
  roadKm: number;
  roadKmText: string;
  isAfterMidnight: boolean;
  modes: Record<TravelMode, TransitModeEstimate>;
}

export interface OsrmRouteResult {
  latlngs: Array<[number, number]>;
  roadKm: number;
  durationSeconds?: number;
}

export interface MetroStation {
  name: string;
  lat: number;
  lng: number;
}

export interface MetroLineSpec {
  name: string;
  color: string;
  toward: readonly [string, string];
  stops: ReadonlyArray<readonly [string, number, number]>;
}

export interface MetroTripSegment {
  line: MetroLineSpec;
  direction: -1 | 1;
  stops: MetroStation[];
}

export interface MetroTripPlan {
  origin: { lat: number; lng: number };
  start: MetroStation;
  end: MetroStation;
  segments: MetroTripSegment[];
  rideMinutes: number;
}

export interface YouBikeStation {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  availableRent: number;
  availableReturn: number;
  active: boolean;
  infoTime: string;
}

export interface YouBikeApiResponse {
  ok: boolean;
  count?: number;
  updatedAt?: string;
  stale?: boolean;
  stations?: YouBikeStation[];
  error?: {
    code: string;
    message: string;
  };
}

export interface IpApproxLocation {
  lat: number;
  lng: number;
  city: string;
  provider: string;
}

export interface GoogleModeOverride {
  minutes: number | null;
  distanceKm: number | null;
  text: string;
  inTraffic?: boolean;
  lines?: string[];
  unavailable?: boolean;
  reason?: string;
}

export interface RoutingOverride {
  source: 'google' | 'osrm';
  roadKm?: number;
  durationSeconds?: number;
  modes?: Partial<Record<TravelMode, GoogleModeOverride | null>>;
}

export const DAAN_MAP_CENTER: [number, number] = [25.0330, 121.5435];
export const DEFAULT_MAP_ZOOM = 14;
export const DAAN_GRID_DETOUR_FACTOR = 1.28;
export const TILE_ERROR_FALLBACK_THRESHOLD = 4;

/** 100% 免 API Key 之三層備援底圖圖磚（NLSC 臺灣通用電子地圖 → Esri 全球 → OSM） */
export const TILE_PROVIDERS: readonly TileProviderSpec[] = [
  {
    id: 'nlsc-emap',
    label: '國土測繪中心臺灣通用電子地圖',
    url: 'https://wmts.nlsc.gov.tw/wmts/EMAP/default/GoogleMapsCompatible/{z}/{y}/{x}',
    maxZoom: 19,
    attribution:
      '&copy; <a href="https://maps.nlsc.gov.tw/" target="_blank" rel="noopener noreferrer">內政部國土測繪中心 (NLSC)</a>',
  },
  {
    id: 'esri-world-street',
    label: 'Esri World Street Map',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
    maxZoom: 19,
    attribution: 'Tiles &copy; Esri',
  },
  {
    id: 'osm-standard',
    label: 'OpenStreetMap',
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    maxZoom: 19,
    referrerPolicy: 'no-referrer-when-downgrade',
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>',
  },
];

export const CATEGORY_META: Record<VenueCategory, CategoryMetaInfo> = {
  supper: {
    key: 'supper',
    label: '宵夜',
    emoji: '🍜',
    color: '#FF9F43',
    highlightLabel: '招牌必點',
  },
  bar: {
    key: 'bar',
    label: '酒吧',
    emoji: '🍸',
    color: '#E84393',
    highlightLabel: '微醺亮點',
  },
  ktv: {
    key: 'ktv',
    label: 'KTV',
    emoji: '🎤',
    color: '#00D2D3',
    highlightLabel: '歡唱特色',
  },
};

/** 台北市中心捷運路網（站序參照臺北捷運官方路網圖，座標用於站內轉乘與路線示意） */
export const METRO_LINES: readonly MetroLineSpec[] = [
  {
    name: '板南線',
    color: '#2785df',
    toward: ['頂埔／亞東醫院', '南港展覽館'],
    stops: [
      ['忠孝新生', 25.0423, 121.5329],
      ['忠孝復興', 25.0416, 121.5438],
      ['忠孝敦化', 25.0415, 121.5511],
      ['國父紀念館', 25.0413, 121.5576],
    ],
  },
  {
    name: '文湖線',
    color: '#be8952',
    toward: ['動物園', '南港展覽館'],
    stops: [
      ['科技大樓', 25.0261, 121.5435],
      ['大安', 25.0330, 121.5435],
      ['忠孝復興', 25.0416, 121.5438],
      ['南京復興', 25.0520, 121.5440],
    ],
  },
  {
    name: '淡水信義線',
    color: '#ef5364',
    toward: ['淡水／北投', '象山／廣慈奉天宮'],
    stops: [
      ['中正紀念堂', 25.0327, 121.5183],
      ['東門', 25.0338, 121.5287],
      ['大安森林公園', 25.0334, 121.5348],
      ['大安', 25.0330, 121.5435],
      ['信義安和', 25.0333, 121.5535],
    ],
  },
  {
    name: '中和新蘆線',
    color: '#ff9f39',
    toward: ['南勢角', '迴龍／蘆洲'],
    stops: [
      ['古亭', 25.0264, 121.5228],
      ['東門', 25.0338, 121.5287],
      ['忠孝新生', 25.0423, 121.5329],
      ['松江南京', 25.0527, 121.5332],
    ],
  },
  {
    name: '松山新店線',
    color: '#30b980',
    toward: ['新店／台電大樓', '松山'],
    stops: [
      ['公館', 25.0149, 121.5342],
      ['台電大樓', 25.0207, 121.5282],
      ['古亭', 25.0264, 121.5228],
      ['中正紀念堂', 25.0327, 121.5183],
      ['小南門', 25.0353, 121.5100],
      ['西門', 25.0421, 121.5083],
      ['北門', 25.0499, 121.5100],
      ['中山', 25.0527, 121.5203],
      ['松江南京', 25.0527, 121.5332],
      ['南京復興', 25.0520, 121.5440],
    ],
  },
];

let lastStationRouteRequestAt = 0;

export function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function isWithinTaiwanBounds(lat: number, lng: number): boolean {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= 21.5 &&
    lat <= 26.5 &&
    lng >= 118.0 &&
    lng <= 123.0
  );
}

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function formatRoadKmText(km: number): string {
  if (!Number.isFinite(km)) return '--';
  return km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`;
}

export function formatHourLabel(hourNum: number): string {
  const normalized = ((Math.round(hourNum) % 24) + 24) % 24;
  return `${String(normalized).padStart(2, '0')}:00`;
}

export function formatSyncTimeLabel(isoString: string | null): string {
  if (!isoString) return '剛剛';
  try {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return '剛剛';
    return new Intl.DateTimeFormat('zh-TW', {
      timeZone: 'Asia/Taipei',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(date);
  } catch {
    return '剛剛';
  }
}

export function defaultNightHour(): number {
  const { nightHour } = getCurrentTaipeiClock();
  return nightHour >= 21 && nightHour <= 28 ? nightHour : 21;
}

export function getCurrentTaipeiClock(): { text: string; rawHour: number; nightHour: number } {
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
    const rawHour = hh % 24;
    return {
      text: `${String(rawHour).padStart(2, '0')}:${mm}`,
      rawHour,
      nightHour: rawHour < 5 ? rawHour + 24 : rawHour,
    };
  } catch {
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

export function evaluateVenueOpenState(
  venue: Venue,
  selectedHour: number,
  locale: Locale = 'zh-Hant'
): VenueOpenState {
  if (venue.is24Hours) {
    return { isOpen: true, isClosingSoon: false, badgeText: t(locale, 'allDay') };
  }

  const openH = venue.openHour;
  let closeH = venue.closeHour;
  if (closeH <= 12 && closeH <= openH) {
    closeH += 24;
  }

  let isOpen = openH <= selectedHour && selectedHour < closeH;

  if (!isOpen && openH < 12 && venue.closeHour <= 12 && selectedHour >= 24) {
    const postMidnight = selectedHour - 24;
    isOpen = openH <= postMidnight && postMidnight < venue.closeHour;
    if (isOpen) {
      const remain = venue.closeHour - postMidnight;
      return {
        isOpen: true,
        isClosingSoon: remain <= 1,
        badgeText: remain <= 1 ? t(locale, 'closing') : t(locale, 'open'),
      };
    }
  }

  if (!isOpen) {
    return { isOpen: false, isClosingSoon: false, badgeText: t(locale, 'closed') };
  }

  const remain = closeH - selectedHour;
  const isClosingSoon = remain > 0 && remain <= 1;
  return {
    isOpen: true,
    isClosingSoon,
    badgeText: isClosingSoon
      ? `${t(locale, 'closing')} (${formatHourLabel(closeH)})`
      : t(locale, 'open'),
  };
}

export function buildGoogleMapsDirUrl(
  origin: { lat: number; lng: number },
  venue: { lat: number; lng: number },
  travelMode: TravelMode
): string {
  const o = `${origin.lat.toFixed(6)},${origin.lng.toFixed(6)}`;
  const d = `${venue.lat.toFixed(6)},${venue.lng.toFixed(6)}`;
  return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(o)}&destination=${encodeURIComponent(d)}&travelmode=${travelMode}`;
}

export function estimateTaipeiTaxiFare(roadKm: number, effectiveHour: number): {
  low: number;
  high: number;
  isNightSurcharge: boolean;
  label: string;
} {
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

export function computeTravelEstimates(
  origin: { lat: number; lng: number },
  venue: { lat: number; lng: number },
  selectedHour: number,
  activeTravelMode: TravelMode,
  routingOverride: RoutingOverride | null = null,
  locale: Locale = 'zh-Hant'
): TravelEstimateResult {
  const straightKm = haversineKm(origin.lat, origin.lng, venue.lat, venue.lng);
  let roadKm = Math.max(0.06, straightKm * DAAN_GRID_DETOUR_FACTOR);

  if (routingOverride?.source === 'osrm' && Number.isFinite(routingOverride.roadKm)) {
    roadKm = Math.max(0.05, Number(routingOverride.roadKm));
  } else if (routingOverride?.source === 'google' && routingOverride.modes) {
    const gModes = routingOverride.modes;
    const preferred =
      gModes[activeTravelMode]?.distanceKm ??
      gModes.driving?.distanceKm ??
      gModes.walking?.distanceKm ??
      gModes.bicycling?.distanceKm ??
      gModes.transit?.distanceKm;
    if (typeof preferred === 'number' && Number.isFinite(preferred) && preferred > 0) {
      roadKm = Math.max(0.05, preferred);
    }
  }

  const effectiveHour = selectedHour;
  const isAfterMidnight = effectiveHour >= 24;

  const walkMin = Math.max(1, Math.round((roadKm / 4.6) * 60));
  const steps = Math.max(80, Math.round((roadKm * 1315) / 10) * 10);
  const bikeMin = Math.max(3, Math.round((roadKm / 13) * 60 + 2));
  const driveMin = Math.max(3, Math.round((roadKm / 26) * 60 + 2));
  const taxiFare = estimateTaipeiTaxiFare(roadKm, effectiveHour);
  const isZh = locale === 'zh-Hant';

  let transitMin: number;
  let transitNote: string;
  const isWalkFasterShort = straightKm < 0.75 || roadKm < 0.9;
  if (isWalkFasterShort) {
    transitMin = walkMin;
    transitNote = t(locale, 'walkFasterNote', { n: walkMin });
  } else {
    transitMin = Math.max(
      6,
      Math.round(4 + ((roadKm * 0.35) / 4.6) * 60 + ((roadKm * 0.65) / 30) * 60)
    );
    transitNote = isZh
      ? isAfterMidnight
        ? '台北捷運多數班次已收班，建議改搭深夜公車／計程車或 YouBike'
        : '含進站候車與出站步行預估時間'
      : isAfterMidnight
      ? t(locale, 'midnight')
      : t(locale, 'routeNote');
  }

  const modes: Record<TravelMode, TransitModeEstimate> = {
    walking: {
      mode: 'walking',
      icon: '🚶',
      title: t(locale, 'walk'),
      shortLabel: t(locale, 'walkShort', { n: walkMin }),
      minutes: walkMin,
      etaText: t(locale, 'minutes', { n: walkMin }),
      distanceKm: roadKm,
      note: isZh
        ? `約 ${steps.toLocaleString('zh-TW')} 步 · 4.6 km/h 散步速度`
        : `${formatRoadKmText(roadKm)} · 4.6 km/h`,
      inTraffic: false,
      lines: [],
      unavailable: false,
      reason: '',
      isAfterMidnight: false,
      isGoogleLive: false,
      gmapsUrl: buildGoogleMapsDirUrl(origin, venue, 'walking'),
    },
    bicycling: {
      mode: 'bicycling',
      icon: '🚲',
      title: t(locale, 'bike'),
      shortLabel: t(locale, 'bikeShort', { n: bikeMin }),
      minutes: bikeMin,
      etaText: t(locale, 'minutes', { n: bikeMin }),
      distanceKm: roadKm,
      note: t(locale, 'bikeNote', { dist: formatRoadKmText(roadKm) }),
      inTraffic: false,
      lines: [],
      unavailable: false,
      reason: '',
      isAfterMidnight: false,
      isGoogleLive: false,
      gmapsUrl: buildGoogleMapsDirUrl(origin, venue, 'bicycling'),
    },
    driving: {
      mode: 'driving',
      icon: '🛵',
      title: t(locale, 'drive'),
      shortLabel: t(locale, 'driveShort', { n: driveMin }),
      minutes: driveMin,
      etaText: t(locale, 'minutes', { n: driveMin }),
      distanceKm: roadKm,
      note: isZh
        ? `深夜均速 26 km/h · ${taxiFare.label}`
        : `26 km/h · NT$${taxiFare.low}–${taxiFare.high}`,
      inTraffic: false,
      lines: [],
      unavailable: false,
      reason: '',
      isAfterMidnight: false,
      isGoogleLive: false,
      gmapsUrl: buildGoogleMapsDirUrl(origin, venue, 'driving'),
    },
    transit: {
      mode: 'transit',
      icon: isWalkFasterShort ? '🚶' : '🚇',
      title: t(locale, 'transit'),
      shortLabel: `${isWalkFasterShort ? '🚶' : '🚇'} ${t(locale, 'minutes', { n: transitMin })}`,
      minutes: transitMin,
      etaText: isWalkFasterShort
        ? t(locale, 'aboutMinutes', { n: transitMin })
        : isAfterMidnight
        ? `${t(locale, 'aboutMinutes', { n: transitMin })}*`
        : t(locale, 'minutes', { n: transitMin }),
      distanceKm: roadKm,
      note: transitNote,
      inTraffic: false,
      lines: [],
      unavailable: false,
      reason: '',
      isAfterMidnight,
      isGoogleLive: false,
      gmapsUrl: buildGoogleMapsDirUrl(origin, venue, isWalkFasterShort ? 'walking' : 'transit'),
    },
  };

  if (routingOverride?.source === 'google' && routingOverride.modes) {
    const gModes = routingOverride.modes;

    const gw = gModes.walking;
    if (gw && typeof gw.minutes === 'number') {
      const wKm = typeof gw.distanceKm === 'number' ? gw.distanceKm : roadKm;
      const wSteps = Math.max(80, Math.round((wKm * 1315) / 10) * 10);
      modes.walking.minutes = gw.minutes;
      modes.walking.etaText = gw.text || t(locale, 'minutes', { n: gw.minutes });
      modes.walking.shortLabel = t(locale, 'walkShort', { n: gw.minutes });
      modes.walking.distanceKm = wKm;
      modes.walking.note = isZh
        ? `約 ${wSteps.toLocaleString('zh-TW')} 步 · Google 真實步行 (${formatRoadKmText(wKm)})`
        : `Google (${formatRoadKmText(wKm)})`;
      modes.walking.isGoogleLive = true;
    }

    const gb = gModes.bicycling;
    if (gb && typeof gb.minutes === 'number') {
      const bKm = typeof gb.distanceKm === 'number' ? gb.distanceKm : roadKm;
      modes.bicycling.minutes = gb.minutes;
      modes.bicycling.etaText = gb.text || t(locale, 'minutes', { n: gb.minutes });
      modes.bicycling.shortLabel = t(locale, 'bikeShort', { n: gb.minutes });
      modes.bicycling.distanceKm = bKm;
      modes.bicycling.note = isZh
        ? `Google 單車路線 ${formatRoadKmText(bKm)}（另建議預留 2 分鐘借還車）`
        : `Google (${formatRoadKmText(bKm)})`;
      modes.bicycling.isGoogleLive = true;
    }

    const gd = gModes.driving;
    if (gd && typeof gd.minutes === 'number') {
      const dKm = typeof gd.distanceKm === 'number' ? gd.distanceKm : roadKm;
      const gFare = estimateTaipeiTaxiFare(dKm, effectiveHour);
      modes.driving.minutes = gd.minutes;
      modes.driving.etaText = gd.text || t(locale, 'minutes', { n: gd.minutes });
      modes.driving.shortLabel = t(locale, 'driveShort', { n: gd.minutes });
      modes.driving.distanceKm = dKm;
      modes.driving.inTraffic = Boolean(gd.inTraffic);
      modes.driving.note = isZh
        ? `${gd.inTraffic ? 'Google 即時路況 · ' : 'Google 道路估算 · '}${gFare.label}`
        : `Google · NT$${gFare.low}–${gFare.high}`;
      modes.driving.isGoogleLive = true;
    }

    if (gModes.transit) {
      const gt = gModes.transit;
      const gLines = Array.isArray(gt.lines) ? gt.lines.filter(Boolean) : [];
      if (gt.unavailable) {
        modes.transit.minutes = null;
        modes.transit.etaText = gt.text || (isZh ? '無班次' : '—');
        modes.transit.shortLabel = isZh ? '🚇 無班次' : '🚇 —';
        modes.transit.unavailable = true;
        modes.transit.lines = [];
        modes.transit.reason =
          gt.reason ||
          (isZh
            ? '深夜時段（00:00 後）台北捷運多已收班，目前查無大眾運輸班次，建議改搭計程車、機車或 YouBike'
            : t(locale, 'midnight'));
        modes.transit.note = modes.transit.reason;
        modes.transit.isAfterMidnight = true;
        modes.transit.isGoogleLive = true;
      } else if (typeof gt.minutes === 'number') {
        const tKm = typeof gt.distanceKm === 'number' ? gt.distanceKm : roadKm;
        modes.transit.minutes = gt.minutes;
        modes.transit.etaText = gt.text || t(locale, 'minutes', { n: gt.minutes });
        modes.transit.shortLabel = `🚇 ${t(locale, 'minutes', { n: gt.minutes })}`;
        modes.transit.distanceKm = tKm;
        modes.transit.lines = gLines;
        modes.transit.note = isZh
          ? gLines.length
            ? 'Google 實時班次規劃（含進站候車與步行轉乘）'
            : 'Google 大眾運輸實時規劃（含步行銜接）'
          : t(locale, 'routeNote');
        modes.transit.isGoogleLive = true;
      }
    }
  }

  return {
    straightKm,
    roadKm,
    roadKmText: formatRoadKmText(roadKm),
    isAfterMidnight,
    modes,
  };
}

export function buildLocalFallbackLatLngs(
  origin: { lat: number; lng: number },
  venue: { lat: number; lng: number }
): Array<[number, number]> {
  const lat1 = origin.lat;
  const lng1 = origin.lng;
  const lat2 = venue.lat;
  const lng2 = venue.lng;
  const cornerLat = lat1 + (lat2 - lat1) * 0.68;
  const cornerLng = lng1 + (lng2 - lng1) * 0.32;
  const points: Array<[number, number]> = [];
  const steps = 18;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const lat = (1 - t) * (1 - t) * lat1 + 2 * (1 - t) * t * cornerLat + t * t * lat2;
    const lng = (1 - t) * (1 - t) * lng1 + 2 * (1 - t) * t * cornerLng + t * t * lng2;
    points.push([lat, lng]);
  }
  return points;
}

/**
 * 台北捷運站內最短路徑規劃（Dijkstra：每站 2 分鐘、換線轉乘 5 分鐘）
 */
export function planMetroTrip(
  origin: { lat: number; lng: number },
  venue: { lat: number; lng: number }
): MetroTripPlan | null {
  const directStraightKm = haversineKm(origin.lat, origin.lng, venue.lat, venue.lng);
  const directRoadKm = directStraightKm * DAAN_GRID_DETOUR_FACTOR;
  if (directStraightKm < 0.75 || directRoadKm < 0.9) {
    return null;
  }
  const directWalkMinutes = Math.max(1, Math.round((directRoadKm / 4.6) * 60));

  const stations = new Map<string, MetroStation>(
    METRO_LINES.flatMap(({ stops }) =>
      stops.map(([name, lat, lng]): [string, MetroStation] => [
        name,
        { name: `${name}站`, lat, lng },
      ])
    )
  );

  const findNearest = (point: { lat: number; lng: number }) => {
    let bestName = '';
    let bestStation: MetroStation | null = null;
    let bestKm = Infinity;
    for (const [name, station] of stations.entries()) {
      const km = haversineKm(point.lat, point.lng, station.lat, station.lng);
      if (km < bestKm) {
        bestKm = km;
        bestName = name;
        bestStation = station;
      }
    }
    return bestStation ? { name: bestName, station: bestStation, km: bestKm } : null;
  };

  const start = findNearest(origin);
  const end = findNearest(venue);
  if (!start || !end) return null;

  interface QueueLeg {
    line: MetroLineSpec;
    direction: -1 | 1;
    from: MetroStation;
    to: MetroStation;
  }

  interface QueueNode {
    name: string;
    line: MetroLineSpec | null;
    cost: number;
    legs: QueueLeg[];
  }

  const queue: QueueNode[] = [{ name: start.name, line: null, cost: 0, legs: [] }];
  const visited = new Set<string>();

  while (queue.length > 0) {
    queue.sort((a, b) => a.cost - b.cost);
    const current = queue.shift();
    if (!current) break;

    const key = `${current.name}:${current.line?.name ?? ''}`;
    if (visited.has(key)) continue;
    visited.add(key);

    if (current.name === end.name) {
      const segments: MetroTripSegment[] = [];
      for (const leg of current.legs) {
        const previous = segments[segments.length - 1];
        if (previous && previous.line === leg.line && previous.direction === leg.direction) {
          previous.stops.push(leg.to);
        } else {
          segments.push({
            line: leg.line,
            direction: leg.direction,
            stops: [leg.from, leg.to],
          });
        }
      }
      const entryMinutes = Math.ceil(((start.km * DAAN_GRID_DETOUR_FACTOR) / 4.6) * 60);
      const exitMinutes = Math.max(1, Math.round(((end.km * DAAN_GRID_DETOUR_FACTOR) / 4.6) * 60));
      const metroTotalMinutes =
        entryMinutes + (segments.length > 0 ? current.cost + 4 : 0) + exitMinutes;
      if (directWalkMinutes <= metroTotalMinutes) {
        return null;
      }

      return {
        origin,
        start: start.station,
        end: end.station,
        segments,
        rideMinutes: current.cost,
      };
    }

    for (const line of METRO_LINES) {
      const index = line.stops.findIndex(([name]) => name === current.name);
      if (index < 0) continue;
      for (const direction of [-1, 1] as const) {
        const neighborStop = line.stops[index + direction];
        if (!neighborStop) continue;
        const neighborName = neighborStop[0];
        const fromStation = stations.get(current.name);
        const toStation = stations.get(neighborName);
        if (!fromStation || !toStation) continue;

        const transferPenalty = current.line && current.line !== line ? 5 : 0;
        const cost = current.cost + 2 + transferPenalty;
        queue.push({
          name: neighborName,
          line,
          cost,
          legs: [
            ...current.legs,
            { line, direction, from: fromStation, to: toStation },
          ],
        });
      }
    }
  }

  return null;
}

/**
 * 結合捷運站內搭乘與下車站出站步行時間，組裝「🚇 捷運＋步行」卡片資料
 */
export function stationWalkMode(
  station: MetroStation,
  venue: { lat: number; lng: number },
  selectedHour: number,
  route: RoutingOverride | null = null,
  trip: MetroTripPlan | null = null,
  locale: Locale = 'zh-Hant'
): TransitModeEstimate {
  const walkEstimate = computeTravelEstimates(
    station,
    venue,
    selectedHour,
    'walking',
    route,
    locale
  );
  const walk = walkEstimate.modes.walking;
  const exitMinutes =
    typeof route?.durationSeconds === 'number' && Number.isFinite(route.durationSeconds)
      ? Math.max(1, Math.round(route.durationSeconds / 60))
      : walk.minutes ?? 1;

  const arrivalName = localizeStationName(locale, station.name);
  const hasRide = Boolean(trip && trip.segments.length > 0);
  const entryMinutes =
    hasRide && trip
      ? Math.ceil(
          ((haversineKm(trip.origin.lat, trip.origin.lng, trip.start.lat, trip.start.lng) * 1.25) /
            4.6) *
            60
        )
      : 0;
  const rideMinutes = hasRide && trip ? trip.rideMinutes + 4 : 0;
  const totalMinutes = exitMinutes + entryMinutes + rideMinutes;

  return {
    ...walk,
    mode: 'transit',
    icon: '🚇',
    title: t(locale, 'metro'),
    minutes: totalMinutes,
    shortLabel: `🚇 ${t(locale, 'minutes', { n: totalMinutes })}`,
    etaText: t(locale, 'aboutMinutes', { n: totalMinutes }),
    note:
      hasRide && trip
        ? t(locale, 'stationPair', {
            start: localizeStationName(locale, trip.start.name),
            end: arrivalName,
          })
        : t(locale, 'sameStation', { station: arrivalName }),
    exitMinutes,
    isAfterMidnight: walkEstimate.isAfterMidnight,
    gmapsUrl:
      hasRide && trip
        ? buildGoogleMapsDirUrl(trip.origin, venue, 'transit')
        : walk.gmapsUrl,
  };
}

export async function fetchOsrmRoute(
  origin: { lat: number; lng: number },
  venue: { lat: number; lng: number },
  travelMode: TravelMode,
  cache: Map<string, OsrmRouteResult>,
  options?: { stationWalk?: boolean }
): Promise<OsrmRouteResult | null> {
  const stationWalk = Boolean(options?.stationWalk);
  if (travelMode === 'transit' && !stationWalk) return null;

  const osrmProfile =
    travelMode === 'walking' ? 'foot' : travelMode === 'bicycling' ? 'bike' : 'driving';
  const cacheKey = `${origin.lat.toFixed(4)},${origin.lng.toFixed(4)}->${venue.lat.toFixed(4)},${venue.lng.toFixed(4)}:${stationWalk ? 'station-foot' : osrmProfile}`;

  const cached = cache.get(cacheKey);
  if (cached) return cached;

  // FOSSGIS 出站步行路徑 1 秒節流保護
  if (stationWalk) {
    const now = Date.now();
    if (now - lastStationRouteRequestAt < 1000) return null;
    lastStationRouteRequestAt = now;
  }

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? window.setTimeout(() => controller.abort(), 2400) : null;

  try {
    const baseUrl = stationWalk
      ? 'https://routing.openstreetmap.de/routed-foot/route/v1/driving'
      : `https://router.project-osrm.org/route/v1/${osrmProfile}`;
    const url = `${baseUrl}/${origin.lng},${origin.lat};${venue.lng},${venue.lat}?overview=full&geometries=geojson`;
    const res = await fetch(url, controller ? { signal: controller.signal } : {});
    if (timer !== null) window.clearTimeout(timer);
    if (!res.ok) return null;

    const data = (await res.json()) as {
      routes?: Array<{
        distance?: number;
        duration?: number;
        geometry?: { coordinates?: Array<[number, number]> };
      }>;
    };
    const route = data.routes?.[0];
    const coords = route?.geometry?.coordinates;
    if (!Array.isArray(coords) || coords.length < 2) return null;

    const latlngs: Array<[number, number]> = coords.map(([lng, lat]) => [lat, lng]);
    const roadKm = Number(route?.distance ?? 0) / 1000;
    const durationSeconds =
      typeof route?.duration === 'number' && Number.isFinite(route.duration)
        ? route.duration
        : undefined;
    const result: OsrmRouteResult = { latlngs, roadKm, durationSeconds };
    cache.set(cacheKey, result);
    return result;
  } catch {
    if (timer !== null) window.clearTimeout(timer);
    return null;
  }
}

export async function fetchApproximateLocationByIp(): Promise<IpApproxLocation | null> {
  const endpoints = [
    {
      name: 'geojs',
      url: 'https://get.geojs.io/v1/ip/geo.json',
      parse: (data: Record<string, unknown>) => {
        const lat = Number(data.latitude);
        const lng = Number(data.longitude);
        if (!Number.isFinite(lat) || !Number.isFinite(lng) || (lat === 0 && lng === 0)) return null;
        return { lat, lng, city: String(data.city || data.region || '') };
      },
    },
    {
      name: 'ipwho',
      url: 'https://ipwho.is/',
      parse: (data: Record<string, unknown>) => {
        if (data.success === false) return null;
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
      const res = await fetch(ep.url, controller ? { signal: controller.signal } : {});
      if (timer !== null) window.clearTimeout(timer);
      if (!res.ok) continue;
      const data = (await res.json()) as Record<string, unknown>;
      const parsed = ep.parse(data);
      if (parsed && Math.abs(parsed.lat) <= 90 && Math.abs(parsed.lng) <= 180) {
        return { ...parsed, provider: ep.name };
      }
    } catch {
      if (timer !== null) window.clearTimeout(timer);
    }
  }

  return null;
}

export function findNearestPresetNote(
  lat: number,
  lng: number,
  presets: readonly PresetOrigin[]
): string {
  if (!presets.length) return '';
  let best: PresetOrigin | null = null;
  let bestDist = Infinity;
  for (const p of presets) {
    const d = haversineKm(lat, lng, p.lat, p.lng);
    if (d < bestDist) {
      bestDist = d;
      best = p;
    }
  }
  if (!best || bestDist > 2.5) return '';
  const cleanName = best.name.replace(/（.*?）|\(.*?\)/g, '');
  return bestDist < 0.35 ? `鄰近${cleanName}` : `距${cleanName}約 ${(bestDist * 1.25).toFixed(1)} km`;
}

export function getPlatformLocationGuide(): string {
  if (typeof navigator === 'undefined') {
    return '請點網址列左側網站權限將「位置」改為允許，並確認裝置系統定位服務已開啟';
  }
  const ua = navigator.userAgent || '';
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

export function matchesVenueKeyword(
  venue: Venue,
  rawKeyword: string,
  locale: Locale = 'zh-Hant'
): boolean {
  if (!rawKeyword.trim()) return true;
  const tokens = rawKeyword.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!tokens.length) return true;

  const haystack = [
    venue.name,
    venue.area,
    venue.subCategory,
    venue.address,
    venue.highlight,
    venue.description,
    venueText(locale, venue, 'description'),
    venueText(locale, venue, 'highlight'),
    ...venue.tags,
  ]
    .join(' ')
    .toLowerCase();

  return tokens.every((tk) => haystack.includes(tk));
}
