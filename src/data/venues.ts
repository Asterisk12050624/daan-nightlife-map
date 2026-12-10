/**
 * 台北市大安區深夜生活地圖 (21:00–04:00) — 強型別資料模組 (Next.js App Router)
 * 完整對應 data/venues.js（由執行者 A 實地查證）：
 * 收錄總數：21 間 — 宵夜 (supper) 8 間、酒吧 (bar) 8 間、歌唱 KTV (ktv) 5 間，以及 7 個捷運站預設起點。
 */

export type VenueCategory = 'supper' | 'bar' | 'ktv';

export interface PresetOrigin {
  id: string;
  name: string;
  lat: number;
  lng: number;
  area: string;
}

export interface Venue {
  id: string;
  name: string;
  category: VenueCategory;
  subCategory: string;
  area: string;
  address: string;
  lat: number;
  lng: number;
  openHour: number;
  closeHour: number;
  is24Hours: boolean;
  hoursText: string;
  priceLevel: string;
  rating: number;
  tags: string[];
  description: string;
  highlight: string;
  googleMapsUrl: string;
}

export const DAAN_PRESET_ORIGINS: readonly PresetOrigin[] = [
  { id: 'zhongxiao-fuxing', name: '捷運忠孝復興站', lat: 25.0416, lng: 121.5438, area: '東區核心' },
  { id: 'zhongxiao-dunhua', name: '捷運忠孝敦化站', lat: 25.0415, lng: 121.5511, area: '東區商圈' },
  { id: 'daan', name: '捷運大安站', lat: 25.0330, lng: 121.5435, area: '大安核心' },
  { id: 'xinyi-anhe', name: '捷運信義安和站', lat: 25.0333, lng: 121.5535, area: '通化 / 酒吧區' },
  { id: 'tech-building', name: '捷運科技大樓站', lat: 25.0261, lng: 121.5435, area: '復興南路' },
  { id: 'gongguan', name: '捷運公館站', lat: 25.0149, lng: 121.5342, area: '台大公館' },
  { id: 'dongmen', name: '捷運東門站', lat: 25.0338, lng: 121.5287, area: '永康商圈' },
];

export const DAAN_VENUES: readonly Venue[] = [
  // ==================== 宵夜 (supper) — 8 間 ====================
  {
    id: 'supper-01',
    name: '牛肉麵．雞湯',
    category: 'supper',
    subCategory: '深夜牛肉麵・燉雞湯',
    area: '東區忠孝',
    address: '台北市大安區敦化南路一段164號',
    lat: 25.0439,
    lng: 121.5488,
    openHour: 18,
    closeHour: 28,
    is24Hours: false,
    hoursText: '18:00–04:00（無固定公休，偶至 03:30）',
    priceLevel: '$$',
    rating: 4.2,
    tags: ['排隊名店', '剝皮辣椒雞湯', '東區續攤首選'],
    description:
      '東區最具代表性的深夜排隊名店，主打濃郁紅燒牛腱心牛肉麵與慢火精燉雞湯，是微醺後暖胃解酒的頭號救贖。',
    highlight: '必點紅燒半筋半肉麵配剝皮辣椒雞湯',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=%E7%89%9B%E8%82%89%E9%BA%B5%EF%BC%8E%E9%9B%9E%E6%B9%AF+%E5%8F%B0%E5%8C%97%E5%B8%82%E5%A4%A7%E5%AE%89%E5%8D%80%E6%95%A6%E5%8C%96%E5%8D%97%E8%B7%AF%E4%B8%80%E6%AE%B5164%E8%99%9F',
  },
  {
    id: 'supper-02',
    name: '老漿家',
    category: 'supper',
    subCategory: '24H 文青中式豆漿點心',
    area: '東區忠孝',
    address: '台北市大安區延吉街110號',
    lat: 25.0424,
    lng: 121.5543,
    openHour: 0,
    closeHour: 28,
    is24Hours: true,
    hoursText: '24 小時營業（週二下午偶有整備休息）',
    priceLevel: '$',
    rating: 4.4,
    tags: ['24小時營業', '河粉蛋餅', '名人造訪'],
    description:
      '延吉街全天候不打烊的質感中式豆漿店，空間明亮舒適，深夜隨時能享用現煎酥脆燒餅、小籠湯包與鹹豆漿。',
    highlight: '招牌起司河粉蛋餅搭配溫熱鹹豆漿加蛋',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=%E8%80%81%E6%BC%BF%E5%AE%B6+%E5%8F%B0%E5%8C%97%E5%B8%82%E5%A4%A7%E5%AE%89%E5%8D%80%E5%BB%B6%E5%90%89%E8%A1%97110%E8%99%9F',
  },
  {
    id: 'supper-03',
    name: '休憩 Ramen & Bar',
    category: 'supper',
    subCategory: '深夜雞白湯拉麵',
    area: '信義安和',
    address: '台北市大安區仁愛路四段417-1號',
    lat: 25.0380,
    lng: 121.5558,
    openHour: 19,
    closeHour: 27,
    is24Hours: false,
    hoursText: '19:00–03:00（五六至 04:00，週日不定休）',
    priceLevel: '$$',
    rating: 4.7,
    tags: ['深夜拉麵', '濃厚雞白湯', '拉麵配調酒'],
    description:
      '結合職人拉麵與微醺吧台的深夜食堂，濃醇不膩的雞白湯搭配軟嫩舒肥雞叉燒，一路營業至凌晨溫暖夜歸人。',
    highlight: '濃厚松露雞白湯拉麵搭配炙燒叉燒飯',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=%E4%BC%91%E6%86%A9+Ramen+%26+Bar+%E5%8F%B0%E5%8C%97%E5%B8%82%E5%A4%A7%E5%AE%89%E5%8D%80%E4%BB%81%E6%84%9B%E8%B7%AF%E5%9B%9B%E6%AE%B5417-1%E8%99%9F',
  },
  {
    id: 'supper-04',
    name: '梁記滷味',
    category: 'supper',
    subCategory: '米其林必比登冷滷味',
    area: '通化夜市',
    address: '台北市大安區通化街39巷50弄33號',
    lat: 25.0301,
    lng: 121.5552,
    openHour: 18,
    closeHour: 25,
    is24Hours: false,
    hoursText: '17:50–01:30（週二公休）',
    priceLevel: '$',
    rating: 3.5,
    tags: ['必比登推介', '廣式冷滷味', '下酒神物'],
    description:
      '臨江街通化夜市傳承數十年的必比登推介名攤，秘製中藥滷汁鹹甜入骨，拌入酸菜與特製辣油更是絕佳下酒宵夜。',
    highlight: '必夾入味豆干、鴨翅、雞腸與甜不辣',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=%E6%A2%81%E8%A8%98%E6%BB%B7%E5%91%B3+%E5%8F%B0%E5%8C%97%E5%B8%82%E5%A4%A7%E5%AE%89%E5%8D%80%E9%80%9A%E5%8C%96%E8%A1%9739%E5%B7%B750%E5%BC%8433%E8%99%9F',
  },
  {
    id: 'supper-05',
    name: '愛玉之夢遊仙草',
    category: 'supper',
    subCategory: '深夜手作仙草愛玉甜品',
    area: '通化夜市',
    address: '台北市大安區通化街56號',
    lat: 25.0315,
    lng: 121.5543,
    openHour: 12,
    closeHour: 27,
    is24Hours: false,
    hoursText: '12:00–03:00（週日公休）',
    priceLevel: '$',
    rating: 4.4,
    tags: ['營業至凌晨三點', '手工愛玉仙草', '夜市收尾甜品'],
    description:
      '創立於 1995 年的通化街傳奇深夜甜湯老店，堅持手洗天然愛玉與滑嫩仙草，是信義安和酒吧散場後的清爽首選。',
    highlight: '招牌仙草綜合冰淋上香濃奶油球最對味',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=%E6%84%9B%E7%8E%89%E4%B9%8B%E5%A4%A2%E9%81%8A%E4%BB%99%E8%8D%89+%E5%8F%B0%E5%8C%97%E5%B8%82%E5%A4%A7%E5%AE%89%E5%8D%80%E9%80%9A%E5%8C%96%E8%A1%9756%E8%99%9F',
  },
  {
    id: 'supper-06',
    name: '小李子清粥小菜',
    category: 'supper',
    subCategory: '台式清粥小菜・現炒熱菜',
    area: '大安站周邊',
    address: '台北市大安區復興南路二段326號',
    lat: 25.0226,
    lng: 121.5434,
    openHour: 17,
    closeHour: 30,
    is24Hours: false,
    hoursText: '17:00–06:00（週一公休）',
    priceLevel: '$$',
    rating: 3.7,
    tags: ['復興南路地標', '地瓜粥無限續', '營業至清晨六點'],
    description:
      '台北復興南路最具代表性的清粥小菜殿堂，2025 年遷至同路段新址，上百道台式家常小菜配溫熱地瓜稀飯超療癒。',
    highlight: '地瓜稀飯無限續碗配菜脯蛋與紅燒控肉',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=%E5%B0%8F%E6%9D%8E%E5%AD%90%E6%B8%85%E7%B2%A5%E5%B0%8F%E8%8F%9C+%E5%8F%B0%E5%8C%97%E5%B8%82%E5%A4%A7%E5%AE%89%E5%8D%80%E5%BE%A9%E8%88%88%E5%8D%97%E8%B7%AF%E4%BA%8C%E6%AE%B5326%E8%99%9F',
  },
  {
    id: 'supper-07',
    name: '師園鹽酥雞（師大總店）',
    category: 'supper',
    subCategory: '老字號蒜味台式鹽酥雞',
    area: '永康師大',
    address: '台北市大安區師大路39巷14號',
    lat: 25.0247,
    lng: 121.5290,
    openHour: 12,
    closeHour: 25,
    is24Hours: false,
    hoursText: '12:00–00:30（無固定公休）',
    priceLevel: '$',
    rating: 4.2,
    tags: ['海量生蒜末', '40年老店', '每日換新油'],
    description:
      '師大夜市屹立四十年的宵夜神話，每日更換新油酥炸，起鍋後拌入豪邁生蒜末與九層塔，香氣撲鼻令人欲罷不能。',
    highlight: '靈魂重蒜味無骨鹽酥雞配酥炸雞蛋豆腐',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=%E5%B8%AB%E5%9C%92%E9%B9%BD%E9%85%A5%E9%9B%9E+%E5%8F%B0%E5%8C%97%E5%B8%82%E5%A4%A7%E5%AE%89%E5%8D%80%E5%B8%AB%E5%A4%A7%E8%B7%AF39%E5%B7%B714%E8%99%9F',
  },
  {
    id: 'supper-08',
    name: 'Rebirth Cafe & Restaurant',
    category: 'supper',
    subCategory: '溫州街無菜單深夜食堂',
    area: '台大公館',
    address: '台北市大安區溫州街48巷2號',
    lat: 25.0205,
    lng: 121.5332,
    openHour: 15,
    closeHour: 26,
    is24Hours: false,
    hoursText: '15:00–02:00（無固定公休）',
    priceLevel: '$$',
    rating: 4.3,
    tags: ['台大深夜食堂', '無固定菜單', '不限時漫畫空間'],
    description:
      '隱身台大溫州街靜巷的解憂深夜食堂，燈光溫暖放鬆並藏有整牆漫畫，主廚依當日食材端出份量十足的手作家常菜。',
    highlight: '主廚當日限定無菜單熱食定食與手作甜點',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Rebirth+Cafe+%26+Restaurant+%E5%8F%B0%E5%8C%97%E5%B8%82%E5%A4%A7%E5%AE%89%E5%8D%80%E6%BA%AB%E5%B7%9E%E8%A1%9748%E5%B7%B72%E8%99%9F',
  },

  // ==================== 酒吧 (bar) — 8 間 ====================
  {
    id: 'bar-01',
    name: 'Bar Mood Taipei 吧沐',
    category: 'bar',
    subCategory: '亞洲 50 大創意調酒吧',
    area: '東區忠孝',
    address: '台北市大安區敦化南路一段160巷53號',
    lat: 25.0435,
    lng: 121.5471,
    openHour: 18,
    closeHour: 26,
    is24Hours: false,
    hoursText: '18:00–01:00（五六至 02:00，無固定公休）',
    priceLevel: '$$$',
    rating: 4.7,
    tags: ['亞洲50大酒吧', '世界調酒冠軍', '台灣茶果風味'],
    description:
      '由世界頂尖調酒冠軍主理的質感酒吧，前廳明亮摩登、內吧沉穩私密，擅長將台灣高山茶、草本與鮮果化為細膩酒體。',
    highlight: '台灣烏龍茶韻特調雞尾酒與松露薯條',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Bar+Mood+Taipei+%E5%90%A7%E6%B2%90+%E5%8F%B0%E5%8C%97%E5%B8%82%E5%A4%A7%E5%AE%89%E5%8D%80%E6%95%A6%E5%8C%96%E5%8D%97%E8%B7%AF%E4%B8%80%E6%AE%B5160%E5%B7%B753%E8%99%9F',
  },
  {
    id: 'bar-02',
    name: 'Draft Land 忠孝本店',
    category: 'bar',
    subCategory: '汲飲式雞尾酒立飲吧',
    area: '東區忠孝',
    address: '台北市大安區忠孝東路四段248巷2號',
    lat: 25.0414,
    lng: 121.5532,
    openHour: 18,
    closeHour: 25,
    is24Hours: false,
    hoursText: '18:00–01:00（二樓五六至 02:00，無固定公休）',
    priceLevel: '$$',
    rating: 4.3,
    tags: ['汲飲式調酒', '街頭立飲文化', '跑吧第一站'],
    description:
      '亞洲首創汲飲式雞尾酒指標名店，提供試飲服務與零拘束的街頭立飲氛圍，二樓更設有實驗性座位空間適合深度品飲。',
    highlight: '現拉烏龍茶柯林斯與每日精選汲飲調酒',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Draft+Land+%E5%8F%B0%E5%8C%97%E5%B8%82%E5%A4%A7%E5%AE%89%E5%8D%80%E5%BF%A0%E5%AD%9D%E6%9D%B1%E8%B7%AF%E5%9B%9B%E6%AE%B5248%E5%B7%B72%E8%99%9F',
  },
  {
    id: 'bar-03',
    name: 'The Public House',
    category: 'bar',
    subCategory: '英倫古典餐酒館・深夜酒吧',
    area: '信義安和',
    address: '台北市大安區信義路四段143號',
    lat: 25.0332,
    lng: 121.5503,
    openHour: 19,
    closeHour: 28,
    is24Hours: false,
    hoursText: '19:00–04:00（週一公休）',
    priceLevel: '$$$',
    rating: 4.7,
    tags: ['營業至凌晨四點', '英倫復古風', '神級下酒料理'],
    description:
      '深色胡桃木與暖黃燈光交織出倫敦紳士酒館氛圍，不僅經典與原創調酒水準極高，深夜熱食更被老饕譽為餐廳級美味。',
    highlight: '必點炭烤牛橫膈膜配招牌茶酒特調',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=The+Public+House+%E5%8F%B0%E5%8C%97%E5%B8%82%E5%A4%A7%E5%AE%89%E5%8D%80%E4%BF%A1%E7%BE%A9%E8%B7%AF%E5%9B%9B%E6%AE%B5143%E8%99%9F',
  },
  {
    id: 'bar-04',
    name: 'BAR PUN',
    category: 'bar',
    subCategory: '暗門機關 Speakeasy 調酒吧',
    area: '通化夜市',
    address: '台北市大安區信義路四段378巷5號',
    lat: 25.0331,
    lng: 121.5553,
    openHour: 18,
    closeHour: 26,
    is24Hours: false,
    hoursText: '18:30–02:00（五六至 03:00，週一公休）',
    priceLevel: '$$$',
    rating: 4.5,
    tags: ['Speakeasy暗門', '嗅覺聞香選酒', '約會秘境'],
    description:
      '藏身通化商圈靜巷的神秘地下風酒吧，須按壓防火警報器機關才能開啟暗門，以香氣引導點酒帶來滿滿儀式感。',
    highlight: '按壓消防警鈴解鎖暗門並體驗聞香棒選酒',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=BAR+PUN+%E5%8F%B0%E5%8C%97%E5%B8%82%E5%A4%A7%E5%AE%89%E5%8D%80%E4%BF%A1%E7%BE%A9%E8%B7%AF%E5%9B%9B%E6%AE%B5378%E5%B7%B75%E8%99%9F',
  },
  {
    id: 'bar-05',
    name: 'Drizzle by Fourplay',
    category: 'bar',
    subCategory: '無酒單客製森林系酒吧',
    area: '大安站周邊',
    address: '台北市大安區東豐街61號',
    lat: 25.0355,
    lng: 121.5462,
    openHour: 18,
    closeHour: 26,
    is24Hours: false,
    hoursText: '18:00–01:00（五六至 02:00，週日公休）',
    priceLevel: '$$$',
    rating: 4.3,
    tags: ['永續自然風味', '客製化調酒', '東豐街靜巷'],
    description:
      '鄰近大安站的知名調酒團隊力作，以台灣山林草木與永續食材為靈感，調酒師能依心情與酸甜偏好量身打造專屬微醺。',
    highlight: '體驗木質香料風味調酒與主廚客製特調',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Drizzle+by+Fourplay+%E5%8F%B0%E5%8C%97%E5%B8%82%E5%A4%A7%E5%AE%89%E5%8D%80%E6%9D%B1%E8%B1%90%E8%A1%9761%E8%99%9F',
  },
  {
    id: 'bar-06',
    name: '操場酒吧 Fucking Place',
    category: 'bar',
    subCategory: '傳奇獨立搖滾深夜酒吧',
    area: '大安站周邊',
    address: '台北市大安區和平東路二段169號2樓',
    lat: 25.0250,
    lng: 121.5446,
    openHour: 22,
    closeHour: 28,
    is24Hours: false,
    hoursText: '22:00–04:00（全年無休）',
    priceLevel: '$$',
    rating: 4.1,
    tags: ['台北獨立音樂聖地', '越夜越熱鬧', '營業至凌晨四點'],
    description:
      '屹立台北近三十年的地下搖滾傳奇酒吧，十點後才開門迎客，自由不羈的音樂選曲與親民酒價吸引無數創作者徹夜聚首。',
    highlight: '在經典獨立搖滾樂聲中暢飲平價調酒與生啤',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=%E6%93%8D%E5%A0%B4%E9%85%92%E5%90%A7+%E5%8F%B0%E5%8C%97%E5%B8%82%E5%A4%A7%E5%AE%89%E5%8D%80%E5%92%8C%E5%B9%B3%E6%9D%B1%E8%B7%AF%E4%BA%8C%E6%AE%B5169%E8%99%9F',
  },
  {
    id: 'bar-07',
    name: '去斯萬家 Chez Swann',
    category: 'bar',
    subCategory: '巴黎沙龍茶酒餐酒館',
    area: '永康師大',
    address: '台北市大安區金華街223-2號',
    lat: 25.0299,
    lng: 121.5292,
    openHour: 18,
    closeHour: 26,
    is24Hours: false,
    hoursText: '18:30–01:30（五六至 02:00，無固定公休）',
    priceLevel: '$$$',
    rating: 4.8,
    tags: ['永康街沙龍風', '台灣茶酒特調', '深夜冰花煎餃'],
    description:
      '藏身永康商圈金華街的優雅歐風沙龍酒吧，擅長將鐵觀音、金萱茶香與甜點意象入酒，並供應口碑極佳的深夜手作料理。',
    highlight: '鐵觀音 Negroni 搭配酥脆多汁冰花煎餃',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=%E5%8E%BB%E6%96%AF%E8%90%AC%E5%AE%B6+Chez+Swann+%E5%8F%B0%E5%8C%97%E5%B8%82%E5%A4%A7%E5%AE%89%E5%8D%80%E9%87%91%E8%8F%AF%E8%A1%97223-2%E8%99%9F',
  },
  {
    id: 'bar-08',
    name: '灰色可樂 Gray Coke Bar（大安店）',
    category: 'bar',
    subCategory: '電子飛鏢・深夜社交酒吧',
    area: '台大公館',
    address: '台北市大安區新生南路三段7號1樓',
    lat: 25.0254,
    lng: 121.5350,
    openHour: 21,
    closeHour: 27,
    is24Hours: false,
    hoursText: '21:30–03:00（週一公休）',
    priceLevel: '$$',
    rating: 4.5,
    tags: ['電子飛鏢機', '台大周邊續攤', '輕鬆社交氛圍'],
    description:
      '位於台大新生南路側的活力深夜酒吧，配備專業電子飛鏢機台與舒適吧台座位，九點半營業至凌晨三點適合好友對戰小酌。',
    highlight: '揪團挑戰電子飛鏢機搭配清爽果香特調',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=%E7%81%B0%E8%89%B2%E5%8F%AF%E6%A8%82+%E5%8F%B0%E5%8C%97%E5%B8%82%E5%A4%A7%E5%AE%89%E5%8D%80%E6%96%B0%E7%94%9F%E5%8D%97%E8%B7%AF%E4%B8%89%E6%AE%B57%E8%99%9F',
  },

  // ==================== 歌唱 KTV (ktv) — 5 間 ====================
  {
    id: 'ktv-01',
    name: '錢櫃 KTV 台北SOGO店',
    category: 'ktv',
    subCategory: '24H 連鎖旗艦 KTV',
    area: '東區忠孝',
    address: '台北市大安區忠孝東路四段22號',
    lat: 25.0414,
    lng: 121.5446,
    openHour: 0,
    closeHour: 28,
    is24Hours: true,
    hoursText: '24 小時營業（全年無休）',
    priceLevel: '$$',
    rating: 4.1,
    tags: ['24小時夜唱', '忠孝復興出口旁', '經典排骨飯水餃'],
    description:
      '坐落捷運忠孝復興站旁的東區不敗夜唱地標，全天候二十四小時營業、華語金曲歌庫最齊全，包廂熱食水準更是業界經典。',
    highlight: '深夜包廂歡唱必點錢櫃招牌水餃與牛肉麵',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=%E9%8C%A2%E6%AB%83+KTV+%E5%8F%B0%E5%8C%97SOGO%E5%BA%97+%E5%8F%B0%E5%8C%97%E5%B8%82%E5%A4%A7%E5%AE%89%E5%8D%80%E5%BF%A0%E5%AD%9D%E6%9D%B1%E8%B7%AF%E5%9B%9B%E6%AE%B522%E8%99%9F',
  },
  {
    id: 'ktv-02',
    name: '錢櫃 KTV 台北敦南店',
    category: 'ktv',
    subCategory: '東區核心深夜 KTV',
    area: '東區忠孝',
    address: '台北市大安區敦化南路一段205號2樓',
    lat: 25.0411,
    lng: 121.5488,
    openHour: 11,
    closeHour: 31,
    is24Hours: false,
    hoursText: '11:00–07:00（週末 24H，全年無休）',
    priceLevel: '$$',
    rating: 4.0,
    tags: ['忠孝敦化路口', '週末24小時', '東區續攤熱點'],
    description:
      '位於忠孝敦化核心地帶，緊鄰東區各大酒吧與深夜食堂，平日一路歡唱至清晨七點、週末全天候開放無縫接軌續攤。',
    highlight: '東區酒吧微醺後步行即達的徹夜歡唱據點',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=%E9%8C%A2%E6%AB%83+KTV+%E5%8F%B0%E5%8C%97%E6%95%A6%E5%8D%97%E5%BA%97+%E5%8F%B0%E5%8C%97%E5%B8%82%E5%A4%A7%E5%AE%89%E5%8D%80%E6%95%A6%E5%8C%96%E5%8D%97%E8%B7%AF%E4%B8%80%E6%AE%B5205%E8%99%9F',
  },
  {
    id: 'ktv-03',
    name: '星樂章88 歡樂唱',
    category: 'ktv',
    subCategory: '大安在地包廂 KTV 歡唱館',
    area: '大安站周邊',
    address: '台北市大安區復興南路二段88號B1',
    lat: 25.0303,
    lng: 121.5433,
    openHour: 18,
    closeHour: 25,
    is24Hours: false,
    hoursText: '夜間預約制（建議電洽 02-2703-0508 確認時段與公休）',
    priceLevel: '$$',
    rating: 4.2,
    tags: ['捷運大安站旁', '團體歡唱空間', '震撼音響設備'],
    description:
      '距離捷運大安站四號出口僅三分鐘步程的在地 KTV 歡唱館，空間隱密寬敞且音響設備紮實，適合親友團體聚會高歌。',
    highlight: '大安站旁隱密地下歡唱包廂與團體聚會熱唱',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=%E6%98%9F%E6%A8%82%E7%AB%A088+%E6%AD%A1%E6%A8%82%E5%94%B1+%E5%8F%B0%E5%8C%97%E5%B8%82%E5%A4%A7%E5%AE%89%E5%8D%80%E5%BE%A9%E8%88%88%E5%8D%97%E8%B7%AF%E4%BA%8C%E6%AE%B588%E8%99%9FB1',
  },
  {
    id: 'ktv-04',
    name: 'CoCoBar 電話亭KTV（東區地下廣場店）',
    category: 'ktv',
    subCategory: '自助式迷你電話亭 KTV',
    area: '東區忠孝',
    address: '台北市大安區大安路一段77號B1',
    lat: 25.0419,
    lng: 121.5463,
    openHour: 10,
    closeHour: 23,
    is24Hours: false,
    hoursText: '10:00–23:00（無固定公休，依地下街公告）',
    priceLevel: '$',
    rating: 4.2,
    tags: ['單人雙人開唱', '按曲彈性計費', '錄音室級耳機'],
    description:
      '設於東區地下街第二廣場的獨立玻璃屋電話亭 KTV，免揪團即可隨時進場開唱，支援單曲與包時計費超適合夜間練歌。',
    highlight: '不用湊人數即可獨享錄音室級耳機隨興飆歌',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=CoCoBar+%E6%9D%B1%E5%8D%80%E5%9C%B0%E4%B8%8B%E5%BB%A3%E5%A0%B4+%E5%8F%B0%E5%8C%97%E5%B8%82%E5%A4%A7%E5%AE%89%E5%8D%80%E5%A4%A7%E5%AE%89%E8%B7%AF%E4%B8%80%E6%AE%B577%E8%99%9FB1',
  },
  {
    id: 'ktv-05',
    name: '好樂迪 KTV 台北通化店',
    category: 'ktv',
    subCategory: '夜市生活圈深夜連鎖 KTV',
    area: '通化夜市（鄰近大安）',
    address: '台北市信義區基隆路二段111號',
    lat: 25.0303,
    lng: 121.5565,
    openHour: 12,
    closeHour: 30,
    is24Hours: false,
    hoursText: '12:00–06:00（五六至 08:00，全年無休）',
    priceLevel: '$$',
    rating: 4.3,
    tags: ['通化夜市正對面', '營業至清晨六點', '吃飽開唱零距離'],
    description:
      '位處基隆路與臨江街口、與大安區通化夜市僅一街之隔，逛完夜市買齊滷味小吃即可過馬路直奔包廂一路嗨唱到天亮。',
    highlight: '通化夜市覓食後過馬路三分鐘即達包廂夜唱',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=%E5%A5%BD%E6%A8%82%E8%BF%AA+KTV+%E5%8F%B0%E5%8C%97%E9%80%9A%E5%8C%96%E5%BA%97+%E5%8F%B0%E5%8C%97%E5%B8%82%E4%BF%A1%E7%BE%A9%E5%8D%80%E5%9F%BA%E9%9A%86%E8%B7%AF%E4%BA%8C%E6%AE%B5111%E8%99%9F',
  },
];
