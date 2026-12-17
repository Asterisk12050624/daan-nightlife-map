/**
 * 台北大安・深夜享樂地圖 — 6 種語言完整多語系引擎（繁中／English／日本語／한국어／Tiếng Việt／မြန်မာ）
 * 完整沿用 i18n.js 的 6 語字串表、32 座台北捷運站名、5 條捷運路線與 50 間店家翻譯，
 * 並補齊 Next.js 後端定位存取權與撤回授權等專屬介面 6 語文案。
 */

import type { Venue } from '../data/venues';
import {
  DAAN_VENUE_TRANSLATIONS,
  type TranslationLocale,
  type VenueTranslatableField,
} from '../data/venue-translations';

export const SUPPORTED_LOCALES = ['zh-Hant', 'en', 'ja', 'ko', 'vi', 'my'] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];

export const LANGUAGE_STORAGE_KEY = 'daan-map-language';

export const LANGUAGE_OPTIONS: ReadonlyArray<{ value: Locale; label: string }> = [
  { value: 'zh-Hant', label: '繁體中文' },
  { value: 'en', label: 'English' },
  { value: 'ja', label: '日本語' },
  { value: 'ko', label: '한국어' },
  { value: 'vi', label: 'Tiếng Việt' },
  { value: 'my', label: 'မြန်မာ' },
];

type LocalizedTuple = readonly [string, string, string, string, string, string];
type ForeignTuple = readonly [string, string, string, string, string];

const MESSAGES: Record<string, LocalizedTuple> = {
  title: [
    '台北大安・深夜享樂地圖',
    'Daan After-Hours Map',
    '台北・大安ナイトマップ',
    '타이베이 다안 심야 지도',
    'Bản đồ đêm Đại An',
    'တာအန်း ညပိုင်းမြေပုံ',
  ],
  language: ['語言', 'Language', '言語', '언어', 'Ngôn ngữ', 'ဘာသာစကား'],
  cityTaipei: ['台北', 'Taipei', '台北', '타이베이', 'Đài Bắc', 'ထိုင်ပေ'],
  bikeNote: [
    '平均 13 km/h · 含 2 分鐘站點借還車緩衝',
    '{dist} · 13 km/h (+2 min dock)',
    '{dist} · 平均 13 km/h・貸出/返却 +2分',
    '{dist} · 평균 13 km/h (대여·반납 +2분)',
    '{dist} · 13 km/h (+2 phút mượn/trả)',
    '{dist} · 13 km/h (ငှား/ပြန် +၂ မိနစ်)',
  ],
  walkFasterNote: [
    '直接步行更快，約 {n} 分鐘',
    'Faster on foot, about {n} min',
    '徒歩のほうが早いです（約{n}分）',
    '직접 걷는 게 더 빨라요 (약 {n}분)',
    'Đi bộ nhanh hơn, khoảng {n} phút',
    'လမ်းလျှောက်တာ ပိုမြန်ပါတယ် ({n} မိနစ်ခန့်)',
  ],
  localGpsActive: [
    '已使用本機定位',
    'Using local location',
    '端末の位置情報を使用中',
    '로컬 위치 사용 중',
    'Đang dùng vị trí thiết bị',
    'စက်တည်နေရာ သုံးနေသည်',
  ],
  enableBackendSync: [
    '開啟後端同步',
    'Enable sync',
    'サーバー同期',
    '서버 동기화',
    'Bật đồng bộ',
    'ဆာဗာချိတ်ဆက်ရန်',
  ],
  dismissNotice: ['隱藏提示', 'Dismiss', '閉じる', '닫기', 'Ẩn', 'ပိတ်ရန်'],
  twoStops: ['今晚兩站','Two stops tonight','今夜の2軒','오늘 밤 두 곳','Hai điểm tối nay','ဒီည သွားစရာ နှစ်နေရာ'],
  eatSing: ['吃完去唱歌','Food then karaoke','食事のあとにカラオケ','먹고 노래방 가기','Ăn rồi hát karaoke','စားပြီး ကာရာအိုကေဆိုမယ်'],
  drinkEat: ['小酌後吃宵夜','Drinks then late-night food','一杯飲んでから夜食','한잔하고 야식 먹기','Uống rồi ăn khuya','သောက်ပြီး ညစာစားမယ်'],
  twoStopsReroll: ['再抽一次','Draw again','もう一度引く','다시 뽑기','Bốc lại','ထပ်မဲနှိုက်မယ်'],
  twoStopsSingTip: ['今晚小任務：第一首歌點一首全桌都會唱的。','Tonight’s challenge: Pick a first song everyone can sing.','今夜のミッション：最初はみんなが歌える曲を選ぼう。','오늘의 미션: 첫 곡은 모두 따라 부를 수 있는 노래로 골라 보세요.','Thử thách tối nay: Chọn bài mở màn mà cả nhóm đều hát được.','ဒီည စိန်ခေါ်မှု — အားလုံးလိုက်ဆိုနိုင်တဲ့ သီချင်းနဲ့ စလိုက်ပါ။'],
  twoStopsSupperTip: ['今晚小任務：每人挑一樣宵夜，點來大家分著吃。','Tonight’s challenge: Have everyone pick a late-night dish to share.','今夜のミッション：一人一品ずつ選んで、みんなでシェアしよう。','오늘의 미션: 한 사람당 야식 하나씩 골라 함께 나눠 먹어 보세요.','Thử thách tối nay: Mỗi người chọn một món ăn khuya để cùng chia sẻ.','ဒီည စိန်ခေါ်မှု — တစ်ယောက်တစ်မျိုး ရွေးပြီး ညစာကို အတူမျှစားပါ။'],
  twoStopsDeparture: ['出發時間','Departure time','出発時刻','출발 시간','Giờ khởi hành','ထွက်ခွာချိန်'],
  feedbackBox: ['意見箱','Feedback','ご意見箱','의견함','Góp ý','အကြံပြုချက်'],
  twoStopsStay: ['第一站停留時間','Time at the first stop','1軒目の滞在時間','첫 장소 체류 시간','Thời gian ở điểm đầu','ပထမနေရာတွင် နေမည့်ကြာချိန်'],
  twoStopsDuration: ['{minutes} 分鐘','{minutes} min','{minutes}分','{minutes}분','{minutes} phút','{minutes} မိနစ်'],
  twoStopsRoute: ['站間步行約 {walk} 分鐘 · 第一站停留 {stay} 分鐘','About {walk} min on foot between stops · {stay} min at the first stop','2軒の間は徒歩約{walk}分 · 1軒目は{stay}分滞在','두 곳 사이 도보 약 {walk}분 · 첫 장소에 {stay}분 체류','Đi bộ giữa hai điểm khoảng {walk} phút · Dừng {stay} phút ở điểm đầu','နှစ်နေရာကြား လမ်းလျှောက် {walk} မိနစ်ခန့် · ပထမနေရာတွင် {stay} မိနစ်'],
  twoStopsOpen: ['依表定時間，抵達時仍營業','Scheduled to be open at arrival','到着時は営業時間内の予定','도착 예정 시각에 영업 예정','Dự kiến còn mở khi đến','ရောက်ချိန်တွင် ဖွင့်ထားရန် စီစဉ်ထားသည်'],
  twoStopsEmpty: ['這個時刻找不到符合營業時間的兩站組合。試試提早出發、縮短第一站停留時間，或換個行程。','No pair fits the opening hours. Try leaving earlier, spending less time at the first stop, or choosing the other plan.','営業時間に合う2軒がありません。早めに出発するか、1軒目の滞在を短くするか、別のプランをお試しください。','영업시간에 맞는 두 곳이 없어요. 더 일찍 출발하거나 첫 장소 체류 시간을 줄이거나 다른 코스를 선택하세요.','Không có cặp quán phù hợp. Hãy đi sớm hơn, rút ngắn thời gian ở điểm đầu hoặc đổi hành trình.','ဖွင့်ချိန်နှင့် ကိုက်ညီသော နှစ်နေရာ မတွေ့ပါ။ စောစောထွက်ပါ၊ ပထမနေရာတွင် နေချိန်လျှော့ပါ သို့မဟုတ် အစီအစဉ် ပြောင်းပါ။'],
  twoStopsNote: ['時間為步行估算。公休、臨時變更和現場最後收客以店家公告為準。','Walking times are estimates. Check with each venue for closures, schedule changes and last admission.','徒歩時間は目安です。休業や変更、最終受付はお店にご確認ください。','도보 시간은 예상치입니다. 휴무, 변경 및 마지막 입장은 가게에 확인하세요.','Thời gian đi bộ chỉ là ước tính. Hãy kiểm tra lịch nghỉ, thay đổi và giờ nhận khách cuối.','လမ်းလျှောက်ချိန်မှာ ခန့်မှန်းချက်ဖြစ်သည်။ အပိတ်ရက်၊ အပြောင်းအလဲနှင့် နောက်ဆုံးဝင်ခွင့်ကို ဆိုင်တွင် စစ်ဆေးပါ။'],
  wheelTitle: [
    '今晚去哪？',
    'Where to tonight?',
    '今夜はどこへ？',
    '오늘 밤 어디 갈까?',
    'Tối nay đi đâu?',
    'ဒီည ဘယ်သွားမလဲ။',
  ],
  wheelQuestion: [
    '今晚想做什麼？',
    'What are you in the mood for?',
    '今夜は何をしたい？',
    '오늘 밤 뭐 하고 싶어요?',
    'Tối nay bạn muốn làm gì?',
    'ဒီည ဘာလုပ်ချင်လဲ။',
  ],
  wheelDrink: ['喝點酒', 'Get a drink', 'お酒を飲む', '한잔하기', 'Đi uống', 'သောက်မယ်'],
  wheelEat: ['吃點東西', 'Grab a bite', '何か食べる', '먹으러 가기', 'Đi ăn', 'စားမယ်'],
  wheelSing: ['唱首歌', 'Sing karaoke', 'カラオケに行く', '노래 부르기', 'Hát karaoke', 'ကာရာအိုကေဆိုမယ်'],
  wheelClose: ['關閉轉盤', 'Close roulette', 'ルーレットを閉じる', '룰렛 닫기', 'Đóng vòng quay', 'ဘီးကို ပိတ်ရန်'],
  wheelSpin: ['轉一下', 'Spin the wheel', 'ルーレットを回す', '룰렛 돌리기', 'Quay thử', 'ဘီးလှည့်ရန်'],
  wheelShow: ['在地圖上看', 'Show on map', '地図で見る', '지도에서 보기', 'Xem trên bản đồ', 'မြေပုံပေါ်တွင် ကြည့်ရန်'],
  wheelEmpty: [
    '目前的時間或搜尋條件沒有符合的店家，試試別的類別或調整篩選。',
    'No places match the time or search. Try another category or adjust the filters.',
    '時間帯や検索条件に合うお店がありません。分類や絞り込みを変えてみましょう。',
    '시간이나 검색 조건에 맞는 가게가 없어요. 다른 분류나 필터를 선택해 보세요.',
    'Không có quán phù hợp với giờ hoặc từ khóa. Hãy đổi danh mục hoặc bộ lọc.',
    'အချိန် သို့မဟုတ် ရှာဖွေချက်နှင့် ကိုက်ညီသောဆိုင် မရှိပါ။ အမျိုးအစား သို့မဟုတ် စစ်ထုတ်မှုကို ပြောင်းကြည့်ပါ။',
  ],
  wheelTipBar: [
    '今晚的任務：用三個詞形容想喝的口味，請店員配一杯。',
    'Tonight’s challenge: describe your ideal drink in three words and ask for a recommendation.',
    '今夜のお題：飲みたい味を3語で伝えて、おすすめの一杯を聞いてみよう。',
    '오늘의 미션. 원하는 맛을 세 단어로 설명하고 추천을 받아 보세요.',
    'Thử thách tối nay: mô tả vị bạn muốn bằng ba từ rồi hỏi nhân viên gợi ý.',
    'ဒီည စိန်ခေါ်မှုက သောက်ချင်တဲ့အရသာကို စကားသုံးလုံးနဲ့ ပြောပြီး အကြံတောင်းကြည့်ပါ။',
  ],
  wheelTipSupper: [
    '今晚的任務：點一道招牌，再加一道平常不會點的菜。',
    'Tonight’s challenge: order a signature dish and something you wouldn’t usually try.',
    '今夜のお題：看板メニューと、普段は頼まない一品を選んでみよう。',
    '오늘의 미션. 대표 메뉴와 평소에 주문하지 않는 메뉴를 하나씩 골라 보세요.',
    'Thử thách tối nay: gọi một món đặc trưng và một món bạn ít khi chọn.',
    'ဒီည စိန်ခေါ်မှုက ဆိုင်ရဲ့ နာမည်ကြီးဟင်းနဲ့ ပုံမှန်မမှာဖြစ်တဲ့ ဟင်းတစ်ပွဲ မှာကြည့်ပါ။',
  ],
  wheelTipKtv: [
    '今晚的任務：第一首唱一首大家都會接副歌的歌。',
    'Tonight’s challenge: start with a song everyone can join in on the chorus.',
    '今夜のお題：最初はみんなでサビを歌える曲にしよう。',
    '오늘의 미션. 첫 곡은 모두 후렴을 따라 부를 수 있는 노래로 골라 보세요.',
    'Thử thách tối nay: mở màn bằng bài mà ai cũng hát được điệp khúc.',
    'ဒီည စိန်ခေါ်မှုက အားလုံး သံပြိုင်ဆိုနိုင်တဲ့ သီချင်းနဲ့ စတင်ပါ။',
  ],
  origin: ['目前出發起點', 'Starting point', '出発地', '출발지', 'Điểm xuất phát', 'ထွက်ခွာရာ'],
  locate: [
    '使用目前位置',
    'Use my location',
    '現在地を使う',
    '현재 위치 사용',
    'Dùng vị trí hiện tại',
    'လက်ရှိတည်နေရာကို သုံးရန်',
  ],
  myLocation: [
    '我的位置',
    'My location',
    '現在地へ',
    '내 위치',
    'Vị trí của tôi',
    'ကျွန်ုပ်၏တည်နေရာ',
  ],
  locating: [
    '定位偵測中…',
    'Locating…',
    '現在地を取得中…',
    '위치 확인 중…',
    'Đang định vị…',
    'တည်နေရာ ရှာဖွေနေသည်…',
  ],
  locatingIp: [
    '網路定位中…',
    'Estimating via IP…',
    'IPから推定中…',
    'IP 위치 추정 중…',
    'Đang ước tính qua IP…',
    'IP ဖြင့် ခန့်မှန်းနေသည်…',
  ],
  pick: [
    '地圖自訂起點',
    'Pick on map',
    '地図から選ぶ',
    '지도에서 선택',
    'Chọn trên bản đồ',
    'မြေပုံပေါ်တွင် ရွေးရန်',
  ],
  pickActive: [
    '點擊地圖中…',
    'Tap map…',
    '地図をタップ…',
    '지도를 클릭…',
    'Chạm vào bản đồ…',
    'မြေပုံကို နှိပ်ပါ…',
  ],
  pickBanner: [
    '請直接點擊地圖上任意位置設定出發起點，系統將即時重算所有交通耗時',
    'Tap anywhere on the map to set your starting point and recalculate routes',
    '地図上の任意の場所をクリックして出発地を設定してください',
    '지도의 원하는 위치를 클릭해 출발지를 설정하세요',
    'Chạm bất kỳ vị trí nào trên bản đồ để đặt điểm xuất phát',
    'ထွက်ခွာရာသတ်မှတ်ရန် မြေပုံပေါ်ရှိ မည်သည့်နေရာကိုမဆို နှိပ်ပါ',
  ],
  cancelEsc: ['取消 (Esc)', 'Cancel (Esc)', 'キャンセル (Esc)', '취소 (Esc)', 'Hủy (Esc)', 'ပယ်ဖျက် (Esc)'],
  preset: ['起點快選', 'Choose a station', '駅を選択', '역 선택', 'Chọn ga', 'ဘူတာရွေးရန်'],
  search: [
    '搜尋店名、商圈或標籤…',
    'Search names, areas or tags…',
    '店名・エリア・タグを検索…',
    '가게, 지역, 태그 검색…',
    'Tìm tên quán, khu vực hoặc thẻ…',
    'ဆိုင်၊ နေရာ သို့မဟုတ် တဂ် ရှာရန်…',
  ],
  clearSearch: ['清除搜尋', 'Clear search', '検索をクリア', '검색 지우기', 'Xóa tìm kiếm', 'ရှာဖွေမှု ရှင်းရန်'],
  all: ['全部', 'All', 'すべて', '전체', 'Tất cả', 'အားလုံး'],
  supper: ['宵夜', 'Late-night food', '夜食', '야식', 'Ăn khuya', 'ညစာ'],
  bar: ['酒吧', 'Bars', 'バー', '바', 'Quán bar', 'ဘား'],
  ktv: ['KTV', 'Karaoke', 'カラオケ', '노래방', 'Karaoke', 'ကာရာအိုကေ'],
  hours: [
    '深夜營業時段',
    'Late-night hours',
    '深夜営業時間',
    '심야 영업시간',
    'Giờ mở cửa đêm',
    'ညပိုင်းဖွင့်ချိန်',
  ],
  anytime: ['任意時段', 'Any time', '全時間帯', '전체 시간', 'Mọi giờ', 'အချိန်မရွေး'],
  specific: ['指定時刻', 'Select time', '時間を指定', '시간 선택', 'Chọn giờ', 'အချိန်ရွေးရန်'],
  results: ['間深夜好去處', 'places found', '件のスポット', '곳', 'địa điểm', 'နေရာ တွေ့ရှိသည်'],
  sort: ['排序', 'Sort', '並べ替え', '정렬', 'Sắp xếp', 'အစီအစဉ်'],
  nearest: ['距離最近', 'Nearest', '距離が近い順', '가까운 순', 'Gần nhất', 'အနီးဆုံး'],
  rating: ['評分最高', 'Top rated', '評価が高い順', '평점 높은 순', 'Điểm cao nhất', 'အဆင့်အမြင့်ဆုံး'],
  latest: ['營業最晚', 'Open latest', '閉店が遅い順', '늦게 닫는 순', 'Đóng cửa muộn nhất', 'အပိတ်နောက်အကျဆုံး'],
  light: ['街道明亮', 'Light map', '明るい地図', '밝은 지도', 'Bản đồ sáng', 'အလင်းမြေပုံ'],
  dark: ['深夜暗色', 'Dark map', '暗い地図', '어두운 지도', 'Bản đồ tối', 'အမှောင်မြေပုံ'],
  center: ['大安核心', 'Center on Daan', '大安の中心', '다안 중심', 'Về trung tâm Đại An', 'တာအန်းဗဟို'],
  overview: ['總覽標記', 'Show all pins', 'ピンをすべて表示', '모든 핀 표시', 'Hiện mọi điểm', 'အမှတ်အားလုံးပြရန်'],
  youbike: [
    'YouBike 站點',
    'YouBike stations',
    'YouBike ステーション',
    'YouBike 대여소',
    'Trạm YouBike',
    'YouBike စခန်းများ',
  ],
  split: ['雙欄預覽', 'Split view', '分割表示', '분할 보기', 'Xem hai cột', 'နှစ်ပိုင်းပြရန်'],
  map: ['全幅地圖', 'Map', '地図', '지도', 'Bản đồ', 'မြေပုံ'],
  list: ['場所清單', 'Places', 'スポット一覧', '장소 목록', 'Địa điểm', 'နေရာများ'],
  consentTitle: [
    '使用您的裝置位置規劃路線？',
    'Use your location to plan routes?',
    '現在地を使ってルートを検索しますか？',
    '현재 위치로 경로를 찾을까요?',
    'Dùng vị trí của bạn để tìm đường?',
    'လမ်းကြောင်းရှာရန် သင့်တည်နေရာကို သုံးမလား။',
  ],
  consentDesc: [
    '允許定位後，地圖會以您的目前位置計算前往店家的路線，並授權同步至網站後端（以 HttpOnly Cookie 保護），隨時可一鍵撤回並清除後端座標。',
    'Allow location access to calculate routes from your current location and sync securely with our backend (HttpOnly cookie). You can revoke access and clear stored coordinates anytime.',
    '位置情報を許可すると現在地からお店までのルートを計算し、安全な Cookie でサーバー同期します。いつでもワンクリックで取り消し・削除できます。',
    '위치 접근을 허용하면 현재 위치 기준 경로를 계산하고 보안 쿠키로 서버와 동기화합니다. 언제든 한 번의 클릭으로 철회하고 삭제할 수 있습니다.',
    'Cho phép truy cập vị trí để tính đường từ nơi bạn đứng và đồng bộ an toàn với máy chủ (cookie HttpOnly). Bạn có thể thu hồi và xóa tọa độ bất cứ lúc nào.',
    'လက်ရှိနေရာမှ ဆိုင်သို့ လမ်းကြောင်းတွက်ပြီး ဆာဗာသို့ လုံခြုံစွာ ချိတ်ဆက်ရန် တည်နေရာခွင့်ပြုချက် ပေးပါ။ အချိန်မရွေး တစ်ချက်နှိပ်၍ ရုပ်သိမ်းဖျက်ပစ်နိုင်ပါသည်။',
  ],
  consentYes: [
    '同意並使用我的位置',
    'Allow location access',
    '現在地の利用を許可',
    '위치 접근 허용',
    'Cho phép truy cập vị trí',
    'တည်နေရာအသုံးပြုခွင့်ပေးရန်',
  ],
  consentNo: [
    '暫不使用（採用預設起點）',
    'Skip and use the default start',
    'スキップして既定の出発地を使用',
    '건너뛰고 기본 출발지 사용',
    'Bỏ qua và dùng điểm mặc định',
    'ကျော်ပြီး မူလထွက်ခွာရာကို သုံးရန်',
  ],
  consentFootnote: [
    '按 Esc 或點選暫不使用皆可立即瀏覽，之後隨時可於地圖上的「我的位置」重新開啟。',
    'Press Esc or skip to browse right away. You can enable location anytime from "My location" on the map.',
    'Esc キーまたはスキップですぐに閲覧できます。後で地図上の「現在地へ」からいつでも有効にできます。',
    'Esc 키 또는 건너뛰기로 바로 둘러볼 수 있으며, 지도의 「내 위치」에서 언제든 다시 켤 수 있습니다.',
    'Nhấn Esc hoặc bỏ qua để xem ngay. Bạn luôn có thể bật lại vị trí từ nút "Vị trí của tôi" trên bản đồ.',
    'Esc နှိပ်၍ သို့မဟုတ် ကျော်၍ ချက်ချင်းကြည့်နိုင်ပြီး မြေပုံပေါ်ရှိ "ကျွန်ုပ်၏တည်နေရာ" မှ အချိန်မရွေး ပြန်ဖွင့်နိုင်သည်။',
  ],
  walk: ['步行前往', 'Walking', '徒歩', '도보', 'Đi bộ', 'လမ်းလျှောက်'],
  bike: ['YouBike / 單車', 'YouBike / Cycling', 'YouBike／自転車', 'YouBike / 자전거', 'YouBike / Xe đạp', 'YouBike / စက်ဘီး'],
  drive: ['機車 / 計程車', 'Scooter / Taxi', 'バイク／タクシー', '스쿠터 / 택시', 'Xe máy / Taxi', 'ဆိုင်ကယ် / တက္ကစီ'],
  transit: [
    '大眾運輸',
    'Public transit',
    '公共交通機関',
    '대중교통',
    'Giao thông công cộng',
    'အများသုံးသယ်ယူပို့ဆောင်ရေး',
  ],
  metro: ['捷運＋步行', 'Metro + walking', '地下鉄＋徒歩', '지하철＋도보', 'Metro + đi bộ', 'မက်ထရိုနှင့် လမ်းလျှောက်'],
  walkShort: ['步行 {n}分', 'Walk {n}m', '徒歩 {n}分', '도보 {n}분', 'Bộ {n}p', 'လျှောက် {n}မိ'],
  bikeShort: ['單車 {n}分', 'Bike {n}m', '自転車 {n}分', '자전거 {n}분', 'Đạp {n}p', 'စက်ဘီး {n}မိ'],
  driveShort: ['乘車 {n}分', 'Ride {n}m', '車 {n}分', '차량 {n}분', 'Xe {n}p', 'ကား {n}မိ'],
  minutes: ['{n} 分鐘', '{n} min', '{n} 分', '{n}분', '{n} phút', '{n} မိနစ်'],
  aboutMinutes: ['約 {n} 分鐘', 'About {n} min', '約 {n} 分', '약 {n}분', 'Khoảng {n} phút', '{n} မိနစ်ခန့်'],
  exitWalkShort: ['出站 {n} 分', 'Exit walk {n}m', '出口から {n}分', '출구 도보 {n}분', 'Đi bộ {n}p', 'ထွက်လျှောက် {n}မိ'],
  distanceFrom: ['距起點 {dist}', '{dist} away', '出発地から {dist}', '출발지에서 {dist}', 'Cách {dist}', 'အကွာအဝေး {dist}'],
  open: ['營業中', 'Open', '営業中', '영업 중', 'Đang mở', 'ဖွင့်နေသည်'],
  closing: ['即將打烊', 'Closing soon', 'まもなく閉店', '곧 영업 종료', 'Sắp đóng cửa', 'မကြာမီပိတ်မည်'],
  closed: ['已打烊', 'Closed', '閉店', '영업 종료', 'Đã đóng cửa', 'ပိတ်ထားသည်'],
  allDay: ['24H 營業中', 'Open 24 hours', '24時間営業', '24시간 영업', 'Mở 24 giờ', '၂၄ နာရီဖွင့်သည်'],
  route: [
    '捷運搭乘與步行路線',
    'Metro and walking directions',
    '地下鉄と徒歩のルート',
    '지하철 및 도보 경로',
    'Lộ trình metro và đi bộ',
    'မက်ထရိုနှင့် လမ်းလျှောက်လမ်းကြောင်း',
  ],
  from: ['從「{station}」出發', 'From {station}', '{station}から出発', '{station}에서 출발', 'Xuất phát từ {station}', '{station} မှ ထွက်ခွာရန်'],
  boarding: ['先前往 {station}', 'Walk to {station}', '{station}まで歩く', '{station}까지 걷기', 'Đi bộ đến {station}', '{station} သို့ လမ်းလျှောက်ပါ'],
  ride: [
    '在 {start} 搭 {line} 往 {direction}，搭 {stops} 站到 {end}。',
    'Take the {line} from {start} toward {direction} for {stops} stops to {end}.',
    '{start}から{line}の{direction}方面に乗り、{stops}駅先の{end}で下車。',
    '{start}에서 {line} {direction} 방면으로 {stops}정거장 이동해 {end}에 도착합니다.',
    'Tại {start}, đi tuyến {line} hướng {direction} qua {stops} ga đến {end}.',
    '{start} မှ {line} ကို {direction} ဘက်သို့ {stops} ဘူတာစီးပြီး {end} တွင် ဆင်းပါ။',
  ],
  transfer: ['轉乘', 'Transfer', '乗り換え', '환승', 'Đổi tuyến', 'လိုင်းပြောင်းရန်'],
  exit: [
    '從 {station} 出站，步行約 {n} 分鐘到店家。',
    'Exit at {station} and walk about {n} min to the venue.',
    '{station}で降り、お店まで約{n}分歩く。',
    '{station}에서 나와 가게까지 약 {n}분 걸으세요.',
    'Ra khỏi ga {station} và đi bộ khoảng {n} phút đến quán.',
    '{station} မှထွက်ပြီး ဆိုင်အထိ {n} မိနစ်ခန့် လမ်းလျှောက်ပါ။',
  ],
  maps: [
    '開啟 Google Maps 導航',
    'Directions in Google Maps',
    'Google マップで経路を開く',
    'Google 지도에서 길찾기',
    'Chỉ đường trong Google Maps',
    'Google Maps တွင် လမ်းညွှန်ကြည့်ရန်',
  ],
  place: [
    '店家地標頁',
    'Place in Google Maps',
    'Google マップでお店を見る',
    'Google 지도에서 장소 보기',
    'Xem quán trên Google Maps',
    'Google Maps တွင် ဆိုင်ကြည့်ရန်',
  ],
  loadingBike: [
    '載入 YouBike 站點…',
    'Loading YouBike stations…',
    'YouBike ステーションを読み込み中…',
    'YouBike 대여소 불러오는 중…',
    'Đang tải trạm YouBike…',
    'YouBike စခန်းများ ရယူနေသည်…',
  ],
  bikeCount: [
    '大安區 {n} 個 YouBike 站點',
    '{n} YouBike stations in Daan',
    '大安区の YouBike ステーション {n} 件',
    '다안구 YouBike 대여소 {n}개',
    '{n} trạm YouBike ở Đại An',
    'တာအန်းရှိ YouBike စခန်း {n} ခု',
  ],
  bikeStale: ['（快取）', ' (cached)', '（キャッシュ）', ' (캐시)', ' (bộ nhớ đệm)', ' (ကက်ရှ်)'],
  bikeError: [
    'YouBike 資料暫時無法載入，請再按一次重試。',
    'Could not load YouBike stations. Select again to retry.',
    'YouBike を読み込めませんでした。もう一度お試しください。',
    'YouBike를 불러올 수 없습니다. 다시 눌러 주세요.',
    'Không tải được trạm YouBike. Chọn lại để thử lại.',
    'YouBike စခန်းများ မရယူနိုင်ပါ။ ထပ်မံနှိပ်ပါ။',
  ],
  availability: [
    '可借 {rent} 輛 · 可還 {free} 格',
    '{rent} bikes · {free} open docks',
    '貸出 {rent} 台 · 返却 {free} 枠',
    '대여 {rent}대 · 반납 {free}자리',
    '{rent} xe · {free} chỗ trống',
    'စက်ဘီး {rent} စီး · နေရာလွတ် {free} ခု',
  ],
  inactive: ['暫停營運', 'Out of service', '休止中', '운영 중단', 'Tạm ngừng', 'ယာယီရပ်နားထားသည်'],
  updated: ['更新', 'Updated', '更新', '업데이트', 'Cập nhật', 'အပ်ဒိတ်'],
  routeNote: [
    '路線與時間為估算，請確認末班車。',
    'Route and duration are estimates. Check the last train.',
    'ルートと所要時間は目安です。終電をご確認ください。',
    '경로와 시간은 예상치입니다. 막차를 확인하세요.',
    'Lộ trình và thời gian chỉ là ước tính. Hãy kiểm tra chuyến cuối.',
    'လမ်းကြောင်းနှင့် အချိန်မှာ ခန့်မှန်းချက်ဖြစ်သည်။ နောက်ဆုံးရထားကို စစ်ဆေးပါ။',
  ],
  stationPair: [
    '{start}上車 · {end}下車',
    'Board at {start} · Exit at {end}',
    '{start}で乗車 · {end}で下車',
    '{start}에서 승차 · {end}에서 하차',
    'Lên tại {start} · Xuống tại {end}',
    '{start} မှစီးပါ · {end} တွင် ဆင်းပါ',
  ],
  sameStation: [
    '{station}出站步行 · 同站免搭乘',
    'Walk from {station} · No train needed',
    '{station}から徒歩 · 乗車不要',
    '{station}에서 도보 · 탑승 불필요',
    'Đi bộ từ {station} · Không cần đi tàu',
    '{station} မှ လမ်းလျှောက်ပါ · ရထားစီးရန် မလိုပါ',
  ],
  highlight: ['店家特色', 'What to try', 'おすすめ', '추천 메뉴 및 특징', 'Gợi ý trải nghiệm', 'အကြံပြုချက်'],
  midnight: [
    '午夜後許多捷運班次已收班。',
    'Many metro services end after midnight.',
    '深夜0時以降は多くの地下鉄が運行を終了します。',
    '자정 이후에는 많은 지하철 운행이 종료됩니다.',
    'Nhiều tuyến metro ngừng chạy sau nửa đêm.',
    'သန်းခေါင်ကျော်လျှင် မက်ထရိုလိုင်းအများစု ရပ်နားသည်။',
  ],
  estimate: ['估算', 'Estimate', '目安', '예상', 'Ước tính', 'ခန့်မှန်းချက်'],
  road: ['路網路線', 'Street route', '道路ルート', '도로 경로', 'Tuyến đường', 'လမ်းကွန်ရက်'],
  // Next.js 後端定位存取權與撤回控制 6 語文案
  backendSynced: [
    '已同步至後端（{time}）',
    'Synced to server ({time})',
    'サーバー同期済み（{time}）',
    '서버 동기화됨 ({time})',
    'Đã đồng bộ máy chủ ({time})',
    'ဆာဗာသို့ ချိတ်ဆက်ပြီး ({time})',
  ],
  backendGranted: [
    '後端已授權同步',
    'Backend location sync enabled',
    'サーバー位置同期が有効',
    '서버 위치 동기화 활성화됨',
    'Đã bật đồng bộ vị trí máy chủ',
    'ဆာဗာ တည်နေရာချိတ်ဆက်မှု ဖွင့်ထားသည်',
  ],
  backendSyncing: [
    '正在同步即時座標至後端…',
    'Syncing location to server…',
    '位置情報をサーバー同期中…',
    '서버에 위치 동기화 중…',
    'Đang đồng bộ vị trí lên máy chủ…',
    'ဆာဗာသို့ တည်နေရာ ချိတ်ဆက်နေသည်…',
  ],
  backendRevoked: [
    '已撤回定位授權（後端無座標）',
    'Location access revoked (cleared)',
    '位置許可を取り消し済み（削除済）',
    '위치 권한 철회됨 (서버 삭제 완료)',
    'Đã thu hồi quyền (đã xóa tọa độ)',
    'တည်နေရာခွင့်ပြုချက် ရုပ်သိမ်းပြီး',
  ],
  backendUnset: [
    '尚未授權後端定位同步',
    'Backend location sync not enabled',
    'サーバー位置同期は未設定',
    '서버 위치 동기화 미설정',
    'Chưa bật đồng bộ vị trí máy chủ',
    'ဆာဗာ တည်နေရာချိတ်ဆက်မှု မဖွင့်ရသေးပါ',
  ],
  backendOffline: [
    '後端離線（本機定位仍可運作）',
    'Backend offline (local GPS works)',
    'サーバーオフライン（端末GPS利用可）',
    '서버 오프라인 (로컬 GPS 작동)',
    'Máy chủ ngoại tuyến (GPS vẫn hoạt động)',
    'ဆာဗာ အော့ဖ်လိုင်း (စက် GPS သုံးနိုင်သည်)',
  ],
  revokeConsent: [
    '撤回定位授權',
    'Revoke access',
    '許可を取り消す',
    '위치 권한 철회',
    'Thu hồi quyền',
    'ခွင့်ပြုချက်ရုပ်သိမ်းရန်',
  ],
  revoking: ['撤回中…', 'Revoking…', '取り消し中…', '철회 중…', 'Đang thu hồi…', 'ရုပ်သိမ်းနေသည်…'],
  revokedToast: [
    '已撤回定位授權並清除後端保存之即時座標',
    'Location access revoked and server coordinates cleared',
    '位置許可を取り消し、サーバー座標を削除しました',
    '위치 권한을 철회하고 서버 좌표를 삭제했습니다',
    'Đã thu hồi quyền vị trí và xóa tọa độ trên máy chủ',
    'တည်နေရာခွင့်ပြုချက် ရုပ်သိမ်းပြီး ဆာဗာရှိတည်နေရာကို ဖျက်ပြီးပါပြီ',
  ],
  yourLocation: [
    '您目前的位置',
    'Your location',
    '現在地',
    '내 현재 위치',
    'Vị trí của bạn',
    'သင့်လက်ရှိနေရာ',
  ],
  approxLocation: [
    '約略位置（可拖曳微調）',
    'Approx. location (drag pin)',
    'おおよその位置（ドラッグ可）',
    '대략적 위치 (핀 드래그 가능)',
    'Vị trí gần đúng (kéo để chỉnh)',
    'ခန့်မှန်းနေရာ (ဆွဲရွှေ့နိုင်)',
  ],
  dragHint: [
    '可拖曳藍點微調位置',
    'Drag blue pin to adjust',
    '青いピンをドラッグして微調整',
    '파란 핀을 드래그해 위치 미세 조정',
    'Kéo chấm xanh để chỉnh vị trí',
    'အပြာစက်ကို ဆွဲ၍ နေရာညှိနိုင်သည်',
  ],
  backendExpired: [
    '後端定位授權已過期，點擊「我的位置」可重新啟用',
    'Location sync expired. Tap "My location" to re-enable.',
    'サーバー同期の期限が切れました。「現在地へ」で再開できます。',
    '서버 동기화가 만료되었습니다. "내 위치"를 눌러 다시 켜세요.',
    'Đồng bộ vị trí đã hết hạn. Nhấn "Vị trí của tôi" để bật lại.',
    'တည်နေရာချိတ်ဆက်မှု သက်တမ်းကုန်သွားပါပြီ။ "ကျွန်ုပ်၏တည်နေရာ" ကိုနှိပ်၍ ပြန်ဖွင့်ပါ။',
  ],
  emptyTitle: [
    '此篩選條件下暫無符合場所',
    'No places match your filters',
    '条件に一致するスポットがありません',
    '조건에 맞는 장소가 없습니다',
    'Không có địa điểm phù hợp',
    'စစ်ထုတ်မှုနှင့် ကိုက်ညီသော နေရာမရှိပါ',
  ],
  emptyDesc: [
    '試試調整時刻、分類或搜尋關鍵字。',
    'Try adjusting the time, category, or search keywords.',
    '時間帯・カテゴリ・検索語を変更してみてください。',
    '시간, 카테고리 또는 검색어를 조정해 보세요.',
    'Hãy thử đổi giờ, danh mục hoặc từ khóa tìm kiếm.',
    'အချိန်၊ အမျိုးအစား သို့မဟုတ် ရှာဖွေမှုစကားလုံးကို ပြောင်းကြည့်ပါ။',
  ],
  resetFilters: [
    '重設所有篩選條件',
    'Reset all filters',
    'フィルターをリセット',
    '모든 필터 초기화',
    'Đặt lại tất cả bộ lọc',
    'စစ်ထုတ်မှုအားလုံး ပြန်စရန်',
  ],
  closeDetail: ['關閉場所詳情', 'Close details', '詳細を閉じる', '상세 닫기', 'Đóng chi tiết', 'အသေးစိတ်ပိတ်ရန်'],
};

/** 32 座台北捷運站名多語對照（英文依臺北捷運官方路網圖） */
const STATIONS: Record<string, ForeignTuple> = {
  忠孝新生: ['Zhongxiao Xinsheng', '忠孝新生', '중샤오신성', 'Trung Hiếu Tân Sinh', 'ကျုံးရှောင် ရှင်းရှန်း'],
  忠孝復興: ['Zhongxiao Fuxing', '忠孝復興', '중샤오푸싱', 'Trung Hiếu Phục Hưng', 'ကျုံးရှောင် ဖူရှင်း'],
  忠孝敦化: ['Zhongxiao Dunhua', '忠孝敦化', '중샤오둔화', 'Trung Hiếu Đôn Hóa', 'ကျုံးရှောင် တွန်းဟွာ'],
  國父紀念館: ['Sun Yat-Sen Memorial Hall', '国父紀念館', '국부기념관', 'Nhà tưởng niệm Tôn Trung Sơn', 'ဆွန်ယက်ဆင် အထိမ်းအမှတ်ခန်းမ'],
  科技大樓: ['Technology Building', '科技大楼', '과기대루', 'Tòa nhà Công nghệ', 'နည်းပညာ အဆောက်အအုံ'],
  大安: ['Daan', '大安', '다안', 'Đại An', 'တာအန်း'],
  南京復興: ['Nanjing Fuxing', '南京復興', '난징푸싱', 'Nam Kinh Phục Hưng', 'နန်ကျင်း ဖူရှင်း'],
  中正紀念堂: ['Chiang Kai-Shek Memorial Hall', '中正紀念堂', '중정기념당', 'Nhà tưởng niệm Tưởng Giới Thạch', 'ချန်ကေရှိတ် အထိမ်းအမှတ်ခန်းမ'],
  東門: ['Dongmen', '東門', '둥먼', 'Đông Môn', 'တုန်းမန်'],
  大安森林公園: ['Daan Park', '大安森林公園', '다안 삼림공원', 'Công viên Đại An', 'တာအန်း ပန်းခြံ'],
  信義安和: ['Xinyi Anhe', '信義安和', '신이안허', 'Tín Nghĩa An Hòa', 'ရှင်းယီ အန်းဟယ်'],
  古亭: ['Guting', '古亭', '구팅', 'Cổ Đình', 'ကူးထင်း'],
  松江南京: ['Songjiang Nanjing', '松江南京', '쑹장난징', 'Tùng Giang Nam Kinh', 'စုန်းကျန်း နန်ကျင်း'],
  公館: ['Gongguan', '公館', '궁관', 'Công Quán', 'ကုန်းကွမ်'],
  台電大樓: ['Taipower Building', '台電大楼', '타이뎬다러우', 'Tòa nhà Điện lực Đài Loan', 'ထိုင်ပေါဝါ အဆောက်အအုံ'],
  小南門: ['Xiaonanmen', '小南門', '샤오난먼', 'Tiểu Nam Môn', 'ရှောင်နန်မန်'],
  西門: ['Ximen', '西門', '시먼', 'Tây Môn', 'ရှီးမန်'],
  北門: ['Beimen', '北門', '베이먼', 'Bắc Môn', 'ပေမန်'],
  中山: ['Zhongshan', '中山', '중산', 'Trung Sơn', 'ကျုံးရှန်း'],
  頂埔: ['Dingpu', '頂埔', '딩푸', 'Đỉnh Bộ', 'တင်းဖူ'],
  亞東醫院: ['Far Eastern Hospital', '亜東医院', '야둥병원', 'Bệnh viện Á Đông', 'အရှေ့ဖျား ဆေးရုံ'],
  南港展覽館: ['Taipei Nangang Exhibition Center', '南港展覧館', '난강전람관', 'Trung tâm triển lãm Nam Cảng', 'နန်ကန်း ပြပွဲစင်တာ'],
  動物園: ['Taipei Zoo', '動物園', '타이베이 동물원', 'Sở thú Đài Bắc', 'ထိုင်ပေ တိရစ္ဆာန်ရုံ'],
  淡水: ['Tamsui', '淡水', '단수이', 'Đạm Thủy', 'တန်ရွှေ'],
  北投: ['Beitou', '北投', '베이터우', 'Bắc Đầu', 'ပေထို'],
  象山: ['Xiangshan', '象山', '샹산', 'Tượng Sơn', 'ရှန်းရှန်း'],
  廣慈奉天宮: ['Guangci/Fengtian Temple', '広慈・奉天宮', '광츠·펑톈궁', 'Quảng Từ / đền Phụng Thiên', 'ကွမ်စစ် / ဖုန်းထျန်း ဘုရားကျောင်း'],
  南勢角: ['Nanshijiao', '南勢角', '난스자오', 'Nam Thế Giác', 'နန်ရှစ်ကျောင်'],
  迴龍: ['Huilong', '迴龍', '후이룽', 'Hồi Long', 'ဟွေလုံ'],
  蘆洲: ['Luzhou', '蘆洲', '루저우', 'Lô Châu', 'လူကျိုး'],
  新店: ['Xindian', '新店', '신뎬', 'Tân Điếm', 'ရှင်းတျန်'],
  松山: ['Songshan', '松山', '쑹산', 'Tùng Sơn', 'စုန်းရှန်း'],
};

const METRO_LINE_NAMES: Record<string, ForeignTuple> = {
  板南線: ['Bannan Line', '板南線', '반난선', 'Tuyến Bản Nam', 'ပန်နန်လိုင်း'],
  文湖線: ['Wenhu Line', '文湖線', '원후선', 'Tuyến Văn Hồ', 'ဝန်ဟူလိုင်း'],
  淡水信義線: ['Tamsui–Xinyi Line', '淡水信義線', '단수이신이선', 'Tuyến Đạm Thủy – Tín Nghĩa', 'တန်ရွှေ–ရှင်းယီလိုင်း'],
  中和新蘆線: ['Zhonghe–Xinlu Line', '中和新蘆線', '중허신루선', 'Tuyến Trung Hòa – Tân Lô', 'ကျုံးဟယ်–ရှင်းလူလိုင်း'],
  松山新店線: ['Songshan–Xindian Line', '松山新店線', '쑹산신뎬선', 'Tuyến Tùng Sơn – Tân Điếm', 'စုန်းရှန်း–ရှင်းတျန်လိုင်း'],
};

export function isSupportedLocale(value: string | null | undefined): value is Locale {
  return Boolean(value && (SUPPORTED_LOCALES as readonly string[]).includes(value));
}

export function readSavedLocale(): Locale {
  if (typeof window === 'undefined') return 'zh-Hant';
  try {
    const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (isSupportedLocale(saved)) return saved;
  } catch {
    // 忽略隱私模式儲存限制
  }
  return 'zh-Hant';
}

export function saveLocale(locale: Locale): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, locale);
  } catch {
    // 忽略隱私模式儲存限制
  }
}

export function t(
  locale: Locale,
  key: string,
  values: Record<string, string | number> = {}
): string {
  const idx = SUPPORTED_LOCALES.indexOf(locale);
  const template = MESSAGES[key]?.[idx >= 0 ? idx : 0] ?? key;
  let rendered = template.replace(/\{(\w+)\}/g, (_, name: string) => String(values[name] ?? ''));
  if (locale === 'en' && key === 'ride' && Number(values.stops) === 1) {
    rendered = rendered.replace(/\b1 stops\b/, '1 stop');
  }
  return rendered;
}

export function stationName(locale: Locale, name: string, signed = true): string {
  if (locale === 'zh-Hant') return name;
  const key = name
    .replace(/^捷運/, '')
    .replace(/（.*?）|\(.*?\)/g, '')
    .trim()
    .replace(/站$/, '');
  const index = SUPPORTED_LOCALES.indexOf(locale) - 1;
  if (index < 0) return name;
  const label = STATIONS[key]?.[index];
  if (!label) return name;
  const localized = [
    `${label} Station`,
    `${label}駅`,
    `${label}역`,
    `Ga ${label}`,
    `${label} ဘူတာ`,
  ][index];
  return signed && locale !== 'ja' ? `${localized}（${key}）` : localized;
}

export function metroDirection(locale: Locale, direction: string): string {
  if (locale === 'zh-Hant') return direction;
  return direction
    .split('／')
    .map((name) => stationName(locale, name, false))
    .join(' / ');
}

export function metroLine(locale: Locale, name: string): string {
  const index = SUPPORTED_LOCALES.indexOf(locale) - 1;
  if (index < 0) return name;
  return METRO_LINE_NAMES[name]?.[index] ?? name;
}

export function venueText(
  locale: Locale,
  venue: Venue,
  key: VenueTranslatableField
): string {
  if (locale === 'zh-Hant') return venue[key];
  const foreignLocale = locale as TranslationLocale;
  const text = DAAN_VENUE_TRANSLATIONS[foreignLocale]?.[venue.id]?.[key] || venue[key];
  if (key === 'description') {
    if (
      locale === 'en' &&
      /^(is|was|has|have|offers|serves|features|combines|sits|stands)\b/.test(text)
    ) {
      return `${venue.name} ${text}`;
    }
    if (locale === 'ja' && /^は/.test(text)) {
      return `${venue.name}${text}`;
    }
  }
  return text;
}
