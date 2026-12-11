(() => {
  const locales = ['zh-Hant', 'en', 'ja', 'ko', 'vi', 'my'];
  const messages = {
    title: ['台北大安・深夜享樂地圖','Daan After-Hours Map','台北・大安ナイトマップ','타이베이 다안 심야 지도','Bản đồ đêm Đại An','တာအန်း ညပိုင်းမြေပုံ'],
    language: ['語言','Language','言語','언어','Ngôn ngữ','ဘာသာစကား'],
    origin: ['目前出發起點','Starting point','出発地','출발지','Điểm xuất phát','ထွက်ခွာရာ'],
    locate: ['使用目前位置','Use my location','現在地を使う','현재 위치 사용','Dùng vị trí hiện tại','လက်ရှိတည်နေရာကို သုံးရန်'],
    pick: ['地圖自訂起點','Pick on map','地図から選ぶ','지도에서 선택','Chọn trên bản đồ','မြေပုံပေါ်တွင် ရွေးရန်'],
    preset: ['起點快選','Choose a station','駅を選択','역 선택','Chọn ga','ဘူတာရွေးရန်'],
    search: ['搜尋店名、商圈或標籤…','Search names, areas or tags…','店名・エリア・タグを検索…','가게, 지역, 태그 검색…','Tìm tên quán, khu vực hoặc thẻ…','ဆိုင်၊ နေရာ သို့မဟုတ် တဂ် ရှာရန်…'],
    all: ['全部','All','すべて','전체','Tất cả','အားလုံး'],
    supper: ['宵夜','Late-night food','夜食','야식','Ăn khuya','ညစာ'],
    bar: ['酒吧','Bars','バー','바','Quán bar','ဘား'],
    ktv: ['KTV','Karaoke','カラオケ','노래방','Karaoke','ကာရာအိုကေ'],
    hours: ['深夜營業時段','Late-night hours','深夜営業時間','심야 영업시간','Giờ mở cửa đêm','ညပိုင်းဖွင့်ချိန်'],
    anytime: ['任意時段','Any time','全時間帯','전체 시간','Mọi giờ','အချိန်မရွေး'],
    specific: ['指定時刻','Select time','時間を指定','시간 선택','Chọn giờ','အချိန်ရွေးရန်'],
    results: ['間深夜好去處','places found','件のスポット','곳','địa điểm','နေရာ တွေ့ရှိသည်'],
    sort: ['排序','Sort','並べ替え','정렬','Sắp xếp','အစီအစဉ်'],
    nearest: ['距離最近','Nearest','距離が近い順','가까운 순','Gần nhất','အနီးဆုံး'],
    rating: ['評分最高','Top rated','評価が高い順','평점 높은 순','Điểm cao nhất','အဆင့်အမြင့်ဆုံး'],
    latest: ['營業最晚','Open latest','閉店が遅い順','늦게 닫는 순','Đóng cửa muộn nhất','အပိတ်နောက်အကျဆုံး'],
    light: ['街道明亮','Light map','明るい地図','밝은 지도','Bản đồ sáng','အလင်းမြေပုံ'],
    dark: ['深夜暗色','Dark map','暗い地図','어두운 지도','Bản đồ tối','အမှောင်မြေပုံ'],
    center: ['大安核心','Center on Daan','大安の中心','다안 중심','Về trung tâm Đại An','တာအန်းဗဟို'],
    overview: ['總覽標記','Show all pins','ピンをすべて表示','모든 핀 표시','Hiện mọi điểm','အမှတ်အားလုံးပြရန်'],
    youbike: ['YouBike 站點','YouBike stations','YouBike ステーション','YouBike 대여소','Trạm YouBike','YouBike စခန်းများ'],
    split: ['雙欄預覽','Split view','分割表示','분할 보기','Xem hai cột','နှစ်ပိုင်းပြရန်'],
    map: ['全幅地圖','Map','地図','지도','Bản đồ','မြေပုံ'],
    list: ['場所清單','Places','スポット一覧','장소 목록','Địa điểm','နေရာများ'],
    consentTitle: ['使用您的裝置位置規劃路線？','Use your location to plan routes?','現在地を使ってルートを検索しますか？','현재 위치로 경로를 찾을까요?','Dùng vị trí của bạn để tìm đường?','လမ်းကြောင်းရှာရန် သင့်တည်နေရာကို သုံးမလား။'],
    consentDesc: ['允許定位後，地圖會以您的目前位置計算前往店家的路線。','Allow location access to calculate routes from your current location.','位置情報を許可すると、現在地からお店までのルートを計算します。','위치 접근을 허용하면 현재 위치에서 가게까지의 경로를 계산합니다.','Cho phép truy cập vị trí để tính đường từ vị trí hiện tại đến quán.','လက်ရှိနေရာမှ ဆိုင်သို့ လမ်းကြောင်းတွက်ရန် တည်နေရာအသုံးပြုခွင့် ပေးပါ။'],
    consentYes: ['同意並使用我的位置','Allow location access','現在地の利用を許可','위치 접근 허용','Cho phép truy cập vị trí','တည်နေရာအသုံးပြုခွင့်ပေးရန်'],
    consentNo: ['暫不使用（採用預設起點）','Skip and use the default start','スキップして既定の出発地を使用','건너뛰고 기본 출발지 사용','Bỏ qua và dùng điểm mặc định','ကျော်ပြီး မူလထွက်ခွာရာကို သုံးရန်'],
    walk: ['步行前往','Walking','徒歩','도보','Đi bộ','လမ်းလျှောက်'],
    bike: ['YouBike / 單車','YouBike / Cycling','YouBike／自転車','YouBike / 자전거','YouBike / Xe đạp','YouBike / စက်ဘီး'],
    drive: ['機車 / 計程車','Scooter / Taxi','バイク／タクシー','스쿠터 / 택시','Xe máy / Taxi','ဆိုင်ကယ် / တက္ကစီ'],
    transit: ['大眾運輸','Public transit','公共交通機関','대중교통','Giao thông công cộng','အများသုံးသယ်ယူပို့ဆောင်ရေး'],
    metro: ['捷運＋步行','Metro + walking','地下鉄＋徒歩','지하철＋도보','Metro + đi bộ','မက်ထရိုနှင့် လမ်းလျှောက်'],
    minutes: ['{n} 分鐘','{n} min','{n} 分','{n}분','{n} phút','{n} မိနစ်'],
    aboutMinutes: ['約 {n} 分鐘','About {n} min','約 {n} 分','약 {n}분','Khoảng {n} phút','{n} မိနစ်ခန့်'],
    open: ['營業中','Open','営業中','영업 중','Đang mở','ဖွင့်နေသည်'],
    closing: ['即將打烊','Closing soon','まもなく閉店','곧 영업 종료','Sắp đóng cửa','မကြာမီပိတ်မည်'],
    closed: ['已打烊','Closed','閉店','영업 종료','Đã đóng cửa','ပိတ်ထားသည်'],
    allDay: ['24H 營業中','Open 24 hours','24時間営業','24시간 영업','Mở 24 giờ','၂၄ နာရီဖွင့်သည်'],
    route: ['捷運搭乘與步行路線','Metro and walking directions','地下鉄と徒歩のルート','지하철 및 도보 경로','Lộ trình metro và đi bộ','မက်ထရိုနှင့် လမ်းလျှောက်လမ်းကြောင်း'],
    from: ['從「{station}」出發','From {station}','{station}から出発','{station}에서 출발','Xuất phát từ {station}','{station} မှ ထွက်ခွာရန်'],
    boarding: ['先前往 {station}','Walk to {station}','{station}まで歩く','{station}까지 걷기','Đi bộ đến {station}','{station} သို့ လမ်းလျှောက်ပါ'],
    ride: ['在 {start} 搭 {line} 往 {direction}，搭 {stops} 站到 {end}。','Take the {line} from {start} toward {direction} for {stops} stops to {end}.','{start}から{line}の{direction}方面に乗り、{stops}駅先の{end}で下車。','{start}에서 {line} {direction} 방면으로 {stops}정거장 이동해 {end}에 도착합니다.','Tại {start}, đi tuyến {line} hướng {direction} qua {stops} ga đến {end}.','{start} မှ {line} ကို {direction} ဘက်သို့ {stops} ဘူတာစီးပြီး {end} တွင် ဆင်းပါ။'],
    transfer: ['轉乘','Transfer','乗り換え','환승','Đổi tuyến','လိုင်းပြောင်းရန်'],
    exit: ['從 {station} 出站，步行約 {n} 分鐘到店家。','Exit at {station} and walk about {n} min to the venue.','{station}で降り、お店まで約{n}分歩く。','{station}에서 나와 가게까지 약 {n}분 걸으세요.','Ra khỏi ga {station} và đi bộ khoảng {n} phút đến quán.','{station} မှထွက်ပြီး ဆိုင်အထိ {n} မိနစ်ခန့် လမ်းလျှောက်ပါ။'],
    maps: ['開啟 Google Maps 導航','Directions in Google Maps','Google マップで経路を開く','Google 지도에서 길찾기','Chỉ đường trong Google Maps','Google Maps တွင် လမ်းညွှန်ကြည့်ရန်'],
    place: ['店家地標頁','Place in Google Maps','Google マップでお店を見る','Google 지도에서 장소 보기','Xem quán trên Google Maps','Google Maps တွင် ဆိုင်ကြည့်ရန်'],
    loadingBike: ['載入 YouBike 站點…','Loading YouBike stations…','YouBike ステーションを読み込み中…','YouBike 대여소 불러오는 중…','Đang tải trạm YouBike…','YouBike စခန်းများ ရယူနေသည်…'],
    bikeCount: ['大安區 {n} 個 YouBike 站點','{n} YouBike stations in Daan','大安区の YouBike ステーション {n} 件','다안구 YouBike 대여소 {n}개','{n} trạm YouBike ở Đại An','တာအန်းရှိ YouBike စခန်း {n} ခု'],
    bikeError: ['YouBike 資料暫時無法載入，請再按一次重試。','Could not load YouBike stations. Select again to retry.','YouBike を読み込めませんでした。もう一度お試しください。','YouBike를 불러올 수 없습니다. 다시 눌러 주세요.','Không tải được trạm YouBike. Chọn lại để thử lại.','YouBike စခန်းများ မရယူနိုင်ပါ။ ထပ်မံနှိပ်ပါ။'],
    availability: ['可借 {rent} 輛 · 可還 {free} 格','{rent} bikes · {free} open docks','貸出 {rent} 台 · 返却 {free} 枠','대여 {rent}대 · 반납 {free}자리','{rent} xe · {free} chỗ trống','စက်ဘီး {rent} စီး · နေရာလွတ် {free} ခု'],
    inactive: ['暫停營運','Out of service','休止中','운영 중단','Tạm ngừng','ယာယီရပ်နားထားသည်'],
    updated: ['更新','Updated','更新','업데이트','Cập nhật','အပ်ဒိတ်'],
    routeNote: ['路線與時間為估算，請確認末班車。','Route and duration are estimates. Check the last train.','ルートと所要時間は目安です。終電をご確認ください。','경로와 시간은 예상치입니다. 막차를 확인하세요.','Lộ trình và thời gian chỉ là ước tính. Hãy kiểm tra chuyến cuối.','လမ်းကြောင်းနှင့် အချိန်မှာ ခန့်မှန်းချက်ဖြစ်သည်။ နောက်ဆုံးရထားကို စစ်ဆေးပါ။'],
    midnight: ['午夜後許多捷運班次已收班。','Many metro services end after midnight.','深夜0時以降は多くの地下鉄が運行を終了します。','자정 이후에는 많은 지하철 운행이 종료됩니다.','Nhiều tuyến metro ngừng chạy sau nửa đêm.','သန်းခေါင်ကျော်လျှင် မက်ထရိုလိုင်းအများစု ရပ်နားသည်။'],
    estimate: ['估算','Estimate','目安','예상','Ước tính','ခန့်မှန်းချက်'],
    road: ['路網路線','Street route','道路ルート','도로 경로','Tuyến đường','လမ်းကွန်ရက်'],
  };
  let locale = 'zh-Hant';
  try {
    const saved = localStorage.getItem('daan-map-language');
    if (locales.includes(saved)) locale = saved;
  } catch {}

  function t(key, values = {}) {
    const template = messages[key]?.[locales.indexOf(locale)] ?? key;
    return template.replace(/\{(\w+)\}/g, (_, name) => String(values[name] ?? ''));
  }

  function apply() {
    document.documentElement.lang = locale;
    document.title = t('title');
    document.querySelectorAll('[data-i18n]').forEach((element) => {
      element.textContent = t(element.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((element) => {
      element.placeholder = t(element.dataset.i18nPlaceholder);
      element.setAttribute('aria-label', element.placeholder);
    });
    document.querySelectorAll('[data-i18n-label]').forEach((element) => {
      element.setAttribute('aria-label', t(element.dataset.i18nLabel));
    });
  }

  window.DaanLanguage = {
    t,
    get locale() { return locale; },
    bind(onChange) {
      const select = document.getElementById('languageSelect');
      const dialogSelect = select.cloneNode(true);
      dialogSelect.id = 'dialogLanguageSelect';
      document.getElementById('geoConsentTitle').before(dialogSelect);
      const selects = [select, dialogSelect];
      selects.forEach((control) => { control.value = locale; });
      apply();
      selects.forEach((control) => control.addEventListener('change', () => {
        if (!locales.includes(control.value)) return;
        locale = control.value;
        selects.forEach((item) => { item.value = locale; });
        try { localStorage.setItem('daan-map-language', locale); } catch {}
        apply();
        onChange();
      }));
    },
  };
})();
