/**
 * 台北大安・深夜享樂地圖 — 50 間深夜場所多語翻譯資料庫（en / ja / ko / vi / my）
 * 一字不漏同步自 data/venue-translations.js（5 語 × 50 間 ＝ 250 筆場所翻譯、750 個翻譯欄位）
 */

export type TranslationLocale = 'en' | 'ja' | 'ko' | 'vi' | 'my';

export type VenueTranslatableField = 'description' | 'hoursText' | 'highlight';

export interface VenueTranslation {
  description: string;
  hoursText: string;
  highlight: string;
}

export const DAAN_VENUE_TRANSLATIONS: Record<
  TranslationLocale,
  Record<string, VenueTranslation>
> = {
  "en": {
    "supper-01": {
      "description": "A popular late-night spot in Taipei’s East District for rich braised beef-shank noodle soup and slow-simmered chicken soup.",
      "hoursText": "18:00–04:00 (No fixed closing day · Occasionally closes at 03:30)",
      "highlight": "Try the beef and tendon noodles with peeled green chili chicken soup."
    },
    "supper-02": {
      "description": "is a high-quality Chinese soy milk shop that is open all day and night on Yanji Street. The space is bright and comfortable, and you can enjoy freshly fried crispy sesame seeds, steamed dumplings and salty soy milk at any time late at night.",
      "hoursText": "Open 24 hours (Occasionally closes on Tuesday afternoons for maintenance)",
      "highlight": "Signature cheese rice omelette with warm salty soy milk and egg"
    },
    "supper-03": {
      "description": "A late-night restaurant that combines craftsman ramen with a tipsy bar. The rich and mellow white chicken soup is paired with tender and fat chicken barbecued pork. It is open until early in the morning and everyone returns home on a warm night.",
      "hoursText": "19:00–03:00 (Fri–Sat until 04:00 · Occasionally closed Sundays)",
      "highlight": "Rich truffle chicken white soup ramen with grilled barbecued pork rice"
    },
    "supper-04": {
      "description": "Linjiang Street Tonghua Night Market is a Bib Gourmand recommended stall that has been passed down for decades. The secret Chinese herbal marinade is salty and sweet, and mixed with sauerkraut and special spicy oil, it is the perfect late night snack.",
      "hoursText": "17:50–01:30 (Closed Tuesdays)",
      "highlight": "Must include flavored dried tofu, duck wings, chicken intestines and sweet and spicy"
    },
    "supper-05": {
      "description": "Founded in 1995, the legendary late-night sweet soup shop on Tonghua Street insists on hand-washing natural jade and smooth grass jelly. It is the first choice for refreshing after the Xinyi Anhe bar.",
      "hoursText": "12:00–03:00 (Closed Sundays)",
      "highlight": "Signature grass jelly mixed with ice topped with fragrant cream balls is the most delicious"
    },
    "supper-06": {
      "description": "The most representative porridge and side dish hall on Fuxing South Road in Taipei will move to a new location on the same road in 2025. It has hundreds of Taiwanese home-cooked side dishes paired with warm sweet potato porridge, which is super healing.",
      "hoursText": "17:00–06:00 (Closed Mondays)",
      "highlight": "Unlimited refillable bowl of sweet potato porridge with side dishes of preserved egg and braised pork"
    },
    "supper-07": {
      "description": "The legend of late-night snacks that has stood for 40 years at the Normal University Night Market is that new oil is used for deep-frying every day. After the pan is heated, the majestic raw minced garlic and nine-story pagoda are added. The aroma is so addictive that you can’t stop.",
      "hoursText": "12:00–00:30 (No fixed closing day)",
      "highlight": "Soul-heavy garlic flavor boneless salt crispy chicken with fried egg and tofu"
    },
    "supper-08": {
      "description": "Hidden in the quiet alleys of NTU Wenzhou is Jiyou Late Night Canteen. The lighting is warm and relaxing and there are comics on the wall. The chef serves generous portions of hand-cooked dishes based on the ingredients of the day.",
      "hoursText": "15:00–02:00 (No fixed closing day)",
      "highlight": "The chef’s limited hot food set meal and handmade desserts without menu of the day"
    },
    "supper-09": {
      "description": "Sleepless Night is the most representative time-honored Hong Kong-style tea house in Eastern District. It serves freshly steamed siomai, shrimp rice rolls and hot Cantonese porridge all day long. It never closes for tea gatherings in the middle of the night.",
      "hoursText": "Open 24 hours (Open year-round)",
      "highlight": "Must-order golden quicksand buns, shrimp bean curd rolls and preserved radish cake at midnight"
    },
    "supper-10": {
      "description": "This extremely popular skewers chain is right next to Zhongxiao Fuxing Station and the cash register. It has unique sweet Chinese barbecue noodles with freshly grilled and non-fried cooking methods. You can eat meat to satisfy your craving for a copper plate price.",
      "hoursText": "16:30–01:00 (Fri–Sun opens at 15:30 · Open daily)",
      "highlight": "The must-try secret Chinese recipe grilled chicken skin, round sweet and spicy and bacon and green onion rolls"
    },
    "supper-11": {
      "description": "A highly rated affordable charcoal skewers izakaya in the streets of Yanji. It is topped with a unique secret sauce that has been brewed for several hours and is full of caramel aroma. It is most popular among night cats when paired with cold draft beer.",
      "hoursText": "18:00–01:30 (No fixed closing day)",
      "highlight": "Pork belly bun with secret sauce and tomato, grilled snapper chin and draft beer"
    },
    "supper-12": {
      "description": "The old-fashioned rice noodle soup inherited from Tonghua Night Market for more than half a century has entered the flagship store in the East District. The milky white and rich bone soup is served with springy thick rice noodles and various black and white cuts. It is heart-warming and open until two o'clock in the morning.",
      "hoursText": "11:30–02:00 (No fixed closing day)",
      "highlight": "Signature thick rice noodle soup with freshly fried braised pork and ancient fried tofu"
    },
    "supper-13": {
      "description": "This trendy late-night noodle shop hidden in the bars and alleys of Anhe Road has won the gold medal at the Taipei Beef Noodle Festival. Its braised beef noodles and spicy duck blood are hot sellers until four in the morning.",
      "hoursText": "17:30–04:00 (Last order at 03:00 · Irregular closing days)",
      "highlight": "Signature Xiaohun braised beef noodles with spicy duck blood tofu"
    },
    "supper-14": {
      "description": "This famous restaurant originated from Taipei's legendary nightclub employees' private late-night snacks and won the braised championship at the Beef Noodle Festival. The soup is rich and sweet with tomatoes. Even the spicy fried chicken wings are a must-try for foodies.",
      "hoursText": "17:30–02:00 (Closed Mondays and Tuesdays)",
      "highlight": "Champion braised beef noodles with signature spicy fried chicken wings and braised beef tripe"
    },
    "supper-15": {
      "description": "is a popular retro Taiwanese izakaya in the alley of MRT Daan Station. It cleverly combines military village noodles with creative hot-fried grilled food. It is open until 2 am and is perfect for gatherings for dinner and drinks.",
      "hoursText": "18:00–02:00 (No fixed closing day)",
      "highlight": "Must try private house pepper noodles, salt and pepper pork belly and large preserved egg tofu"
    },
    "supper-16": {
      "description": "is a traditional 24-hour soy milk shop that has been operating for decades next to the Science and Technology Building Station. During the midnight snack period, you can always see office workers and students returning from the night to have a bowl of hot soy milk with sesame egg pancakes.",
      "hoursText": "Open 24 hours (Open year-round)",
      "highlight": "Hidden version of crispy bean sprouts egg pancake with freshly steamed handmade steamed dumplings"
    },
    "supper-17": {
      "description": "is the most representative old-style heated braised food restaurant in the Normal University Night Market. It has a mountain of ingredients and a rich selection. The warm yet salty Chinese herbal marinade paired with sauerkraut and hot sauce is memorable.",
      "hoursText": "11:30–00:30 (Closed Mondays)",
      "highlight": "Must order Braised Prince Noodles, Juicy Dried Soybeans and Soft Duck Blood"
    },
    "supper-18": {
      "description": "This Showa-style late-night coffee shop on Chaozhou Street looks like a Japanese-drama bar. It has dim lights and burgundy curtains and serves tipsy coffee specialties and caramel pudding until one o'clock in the morning.",
      "hoursText": "13:00–01:00 (No fixed closing day)",
      "highlight": "Must try Bittersweet Showa Creme Brulee and Whiskey Coffee Special"
    },
    "bar-01": {
      "description": "is a quality bar managed by the world's top bartending champion. The front room is bright and modern, and the inner bar is calm and private. It is good at turning Taiwanese high mountain tea, herbs and fresh fruits into delicate wine.",
      "hoursText": "18:00–01:00 (Fri–Sat until 02:00 · No fixed closing day)",
      "highlight": "Taiwanese oolong tea cocktail and truffle fries"
    },
    "bar-02": {
      "description": "is Asia's first sip-style cocktail restaurant, providing tasting services and a zero-confined street drinking atmosphere. There is also an experimental seating space on the second floor for in-depth drinking.",
      "hoursText": "18:00–01:00 (Second floor open until 02:00 on Fri–Sat · No fixed closing day)",
      "highlight": "Freshly drawn Oolong tea Collins and daily selected cocktails"
    },
    "bar-03": {
      "description": "The dark walnut wood and warm yellow lighting interweave the atmosphere of a London gentleman's tavern. Not only is the standard of classic and original bartending extremely high, but the late-night hot food is also praised by gourmets as restaurant-quality delicacies.",
      "hoursText": "19:00–04:00 (Closed Mondays)",
      "highlight": "Must order charcoal grilled beef diaphragm with signature tea wine blend"
    },
    "bar-04": {
      "description": "is a mysterious underground bar hidden in a quiet alley of Tonghua business district. You have to press the fire alarm to open the secret door. The aroma guides you to order drinks, bringing a full sense of ritual.",
      "hoursText": "18:30–02:00 (Fri–Sat until 03:00 · Closed Mondays)",
      "highlight": "Press the fire alarm bell to unlock the secret door and experience the scent stick selection."
    },
    "bar-05": {
      "description": "This is a masterpiece from a well-known bartending team near Daan Station. Inspired by Taiwan’s forest vegetation and sustainable ingredients, the bartenders can create exclusive tips based on your mood and sweet and sour preferences.",
      "hoursText": "18:00–01:00 (Fri–Sat until 02:00 · Closed Sundays)",
      "highlight": "Experience wood-flavored cocktails and chef-made special blends"
    },
    "bar-06": {
      "description": "The legendary underground rock bar that has stood tall in Taipei for nearly 30 years opens its doors after ten o'clock. Its free and uninhibited music selection and affordable alcohol prices attract countless creators to gather all night long.",
      "hoursText": "22:00–04:00 (Open year-round)",
      "highlight": "Enjoy affordable cocktails and draft beer to the sounds of classic indie rock"
    },
    "bar-07": {
      "description": "An elegant European-style salon bar hidden in Jinhua Street in the Yongkang business district. It specializes in incorporating the aroma of Tieguanyin, Jinxuan tea and dessert imagery into wine, and provides excellent late-night handmade dishes.",
      "hoursText": "18:30–01:30 (Fri–Sat until 02:00 · No fixed closing day)",
      "highlight": "Tieguanyin Negroni served with crispy and juicy ice flower pan-fried dumplings"
    },
    "bar-08": {
      "description": "is a vibrant late-night bar located on the side of NTU Xinsheng South Road. It is equipped with a professional electronic dart machine and comfortable bar seats. It is open from 9:30 to 3:00 in the morning, which is suitable for friends to play against each other and have a drink.",
      "hoursText": "21:30–03:00 (Closed Mondays)",
      "highlight": "The challenge of electronic dart machine with refreshing fruity special flavor"
    },
    "bar-09": {
      "description": "is a futuristic space capsule bar that has been listed on Asia's top 50 list. The avant-garde wine list is hidden behind the automatic metal hatch. It uses centrifugal clarification and Taiwanese fruits to create amazing flavors.",
      "hoursText": "20:00–02:00 (Fri–Sat until 02:30 · No fixed closing day)",
      "highlight": "A must-try creative clarification fruit special blend to feel the atmosphere of the sci-fi universe"
    },
    "bar-10": {
      "description": "Taiwan's most iconic world-class experimental restaurant, it creates exquisite cocktails based on the twenty-four solar terms and the charm of Taiwanese tea. The level of food and wine pairing can be called a palace-level experience in Taipei.",
      "hoursText": "18:00–01:00 (Mon–Tue opens at 21:00 · Open daily)",
      "highlight": "Enjoy Taiwanese solar term tea blends and exquisite French food and wine"
    },
    "bar-11": {
      "description": "is a modern restaurant and tavern in the East District jointly built by a number of famous catering experts. It is equipped with top-notch audio and a lively and tipsy atmosphere. The creative Western-style appetizers and special cocktails are of the highest quality.",
      "hoursText": "19:00–02:00 (Fri–Sat until 03:00 · No fixed closing day)",
      "highlight": "Must-try signature truffle risotto with fruity original check-in cocktail"
    },
    "bar-12": {
      "description": "The classic Speakeasy Bar in Taipei. Open the secret door on the book wall in the British Gentleman's Barber Shop, and then step into the leather sofa and tipsy jazz space.",
      "hoursText": "19:00–02:00 (Fri–Sat until 03:00 · Closed Tuesdays)",
      "highlight": "Open the secret door on the book wall of the Gentleman’s Barber Shop and enjoy a classic smoky cocktail"
    },
    "bar-13": {
      "description": "is a highly rated high-quality restaurant and restaurant that focuses on the concept of drinking and drinking. It seamlessly combines stir-fried Kung Fu Chinese dishes with flower and fruit tea-flavored cocktails. The atmosphere is calm and gorgeous, and it is open until two or three in the morning.",
      "hoursText": "18:00–02:00 (Fri–Sat until 03:00 · No fixed closing day)",
      "highlight": "The must-try Ultraman vegetable rice with a visually perfect and flamboyant tea and wine special blend"
    },
    "bar-14": {
      "description": "Hidden in the basement of Guangfu South Road is Asia's Top 50 Experimental Bar, which focuses on flavor science and sustainable ingredients. It also launches an exquisite cocktail set menu experience on Sundays.",
      "hoursText": "19:00–01:00 (Closed the first Tuesday of each month)",
      "highlight": "Experience laboratory-grade multi-layered clarification special blends and flavor pairings"
    },
    "bar-15": {
      "description": "Taihu Craft Brewing’s flagship store in Da’an has more than 20 bottles of Taiwanese craft beer and limited co-branded draft beers, and they party until 2 a.m. on Fridays and Saturdays. It is a must-visit landmark for beer lovers.",
      "hoursText": "16:00–23:30 (Fri–Sat 12:00–02:00 · Open daily)",
      "highlight": "Order a line of seasonal limited-edition craft beer paired with a juicy beef burger"
    },
    "bar-16": {
      "description": "is a pure white minimalist modern space that breaks the impression of a dark bar. It uses rotary distillation and Taiwanese local spices to design light and precise modern cocktails, suitable for tipsy conversations.",
      "hoursText": "17:00–01:30 (Fri–Sat until 02:00 · No fixed closing day)",
      "highlight": "Try the transparent experimental special blend that combines Taiwanese vanilla and fruity aromas"
    },
    "bar-17": {
      "description": "The famous Taipei Whiskey Museum, located in Jingxiang, Anhe Road, houses hundreds of single malts and rare original liquors from various production areas, and its calm, woody atmosphere will make connoisseurs linger.",
      "hoursText": "19:00–02:00 (Fri–Sat until 03:00 · Irregular closing days)",
      "highlight": "Ask the bartender to recommend a neat drink of high-vintage Scottish single barrel whiskey"
    },
    "bar-18": {
      "description": "Hidden in the basement of Anhe Road Liquor Store, this low-key secret place pays homage to the craftsmanship of Ginza, Japan, where you can enjoy alcohol-free custom-made cocktails and selected whiskeys amidst warm vinyl jazz.",
      "hoursText": "20:00–01:30 (Closed Sundays)",
      "highlight": "Experience hand-cut old ice classic cocktails with a collection of Riwei single cups"
    },
    "bar-19": {
      "description": "This old-school cozy bistro in Section 4, Xinyi Road is loved by Taipei’s bartending circles. It does not have a standard wine list or serves food. It only relies on its solid classic bartending skills and friendly and warm atmosphere to attract fans.",
      "hoursText": "20:30–02:00 (Irregular closing days · Check social media for updates)",
      "highlight": "Just tell the bartender your flavor preference and enjoy customized classic cocktails"
    },
    "bar-20": {
      "description": "is a high-quality bar renovated from an old wood shop on Wenchang Street. The space exudes a warm wooden Zen feel. It is good at creating surprise cocktails based on Taiwan's traditional market and table memories.",
      "hoursText": "19:00–01:00 (Closed Tuesdays)",
      "highlight": "Choose from Taiwan’s local ingredients-themed wine list and chef’s snacks"
    },
    "bar-21": {
      "description": "The Taipei Gin Palace is managed by craft gin experts. The spectacular wine wall collects hundreds of rare handmade gins from various countries, and the exclusive flavor is precisely prepared according to herbal tones.",
      "hoursText": "18:00–01:00 (Fri–Sat until 02:00 · Irregular closing days)",
      "highlight": "Select your exclusive Gin Tonic flavor from the wall of hundreds of gins"
    },
    "bar-22": {
      "description": "Located on Dongfeng Street, this is a calm adult bar run by a master architect. It specializes in modern bartending techniques such as clarification, fermentation and decompression concentration. The wine is clear in color but full of layers and charming.",
      "hoursText": "18:00–01:00 (Fri–Sat until 02:00 · Closed Sundays and Mondays)",
      "highlight": "Enjoy a clear yet deep-flavored clarification modern special blend"
    },
    "bar-23": {
      "description": "is a popular restaurant and restaurant brand next to the MRT Science and Technology Building Station. It attracts the eye with its imposing high-ceiling curved wine wall and modern oriental elements. The bartending and main meals are equally eye-catching.",
      "hoursText": "18:00–02:00 (Fri–Sat until 03:00 · No fixed closing day)",
      "highlight": "Enjoy heart-shaped specialties and pasta in front of the high curved wine wall"
    },
    "bar-24": {
      "description": "The Quality Tea Bar, hidden in the quiet alleys of Normal University and Qingtian Street, incorporates selected tea extracts from all over Taiwan into cocktails. The atmosphere is quiet and comfortable, and non-alcoholic teas are also provided.",
      "hoursText": "18:00–01:00 (Saturday until 02:00 · Closed Mondays)",
      "highlight": "Savor Taiwanese roasted oolong and floral tea original cocktail"
    },
    "ktv-01": {
      "description": "Located next to the MRT Zhongxiao Fuxing Station, this is the landmark night singing venue in the East District. It is open 24 hours a day, has the most complete library of Chinese hits, and the standard of hot food in the private room is an industry classic.",
      "hoursText": "Open 24 hours (Open year-round)",
      "highlight": "Qiangui’s signature dumplings and beef noodles are a must-try for late-night singing in the private room"
    },
    "ktv-02": {
      "description": "is located in the core area of Zhongxiao Dunhua, close to major bars and late-night restaurants in the East District. It sings until 7 o'clock in the morning on weekdays and is open all day long on weekends to seamlessly continue stalls.",
      "hoursText": "11:00–07:00 (Open 24 hours on weekends · Open year-round)",
      "highlight": "The all-night singing base within walking distance of a drunken bar in East District"
    },
    "ktv-03": {
      "description": "This local KTV singing hall is only a three-minute walk away from Exit 4 of Da'an MRT Station. It has a private and spacious space with solid sound equipment, and is suitable for gatherings of family and friends to sing.",
      "hoursText": "Evenings by reservation (Call 02-2703-0508 to confirm hours and closing days)",
      "highlight": "Secret underground singing box next to Daan Station and group gatherings for hot singing"
    },
    "ktv-04": {
      "description": "is an independent glass-house phone booth KTV located in the Second Plaza of the East District Underground Street. You can enter the venue and start singing at any time without having to hold a group. It supports singles and time-based billing, which is perfect for practicing singing at night.",
      "hoursText": "10:00–23:00 (No fixed closing day · Subject to the underground mall’s announcements)",
      "highlight": "You can sing to your heart’s content with exclusive studio-grade headphones without having to join in the crowd."
    },
    "ktv-05": {
      "description": "is located at the intersection of Keelung Road and Linjiang Street, just across the street from Tonghua Night Market in Da'an District. After visiting the night market and buying all the braised snacks, you can cross the road and go straight to the private room to sing until dawn.",
      "hoursText": "12:00–06:00 (Fri–Sat until 08:00 · Open year-round)",
      "highlight": "After looking for food at Tonghua Night Market, you can cross the road in three minutes to reach the private room for night singing."
    },
    "ktv-06": {
      "description": "is adjacent to the north side of Citizen Avenue in Da'an District and only a four-minute walk from Zhongxiao Fuxing Station. It is affordable and open until 5 or 6 in the morning. It is a popular chain store in East District.",
      "hoursText": "14:00–05:00 (Fri–Sat until 06:00 · Open year-round)",
      "highlight": "High CP value late night box billing combined with mobile interactive song requesting"
    },
    "ktv-07": {
      "description": "is located next to the Da'an side of the National Taiwan University Gongguan Station and is located in the underground passage of Exit 4 of the MRT Gongguan Station. It operates until midnight, allowing students after class or after midnight snacks to satisfy their singing addiction at any time.",
      "hoursText": "10:00–24:00 (Open year-round · Subject to station announcements)",
      "highlight": "Single and double independent soundproof singing booths that start singing as soon as you exit the MRT station"
    },
    "ktv-08": {
      "description": "is a popular fashion chain KTV flagship store close to the Xinyi core on the east side of Da'an. It has multiple themed rooms and exquisite food and wine, and is open for singing until 7 o'clock in the morning.",
      "hoursText": "13:00–07:00 (Open year-round)",
      "highlight": "Private bathroom themed sound and light box with late-night dining and wine for singing"
    }
  },
  "ja": {
    "supper-01": {
      "description": "台北・東区の深夜の人気店。牛すね肉を煮込んだコクのある牛肉麺と、じっくり煮込んだ鶏スープが名物です。",
      "hoursText": "18:00–04:00 (定休日なし · まれに03:30まで)",
      "highlight": "牛肉と牛すじの煮込み麺に、皮むき青唐辛子入りの鶏スープを合わせて。"
    },
    "supper-02": {
      "description": "は延吉街で昼も夜も営業している高級中国豆乳店です。明るく居心地の良い空間で、揚げたてのサクサクごまやシュウマイ、塩豆乳などを深夜いつでもお楽しみいただけます。",
      "hoursText": "24時間営業 (火曜午後に整備休業する場合あり)",
      "highlight": "特製チーズオムライス 温かい塩味豆乳と卵添え"
    },
    "supper-03": {
      "description": "職人ラーメンとほろ酔いバーを組み合わせた深夜営業のお店。濃厚でまろやかな鶏白湯スープに、柔らかく脂がのった鶏チャーシューを合わせました。早朝まで営業しており、暖かい夜にはみんな帰っていきます。",
      "hoursText": "19:00–03:00 (金・土は04:00まで · 日曜は不定休)",
      "highlight": "濃厚トリュフ鶏白湯ラーメン 焼豚ライス付"
    },
    "supper-04": {
      "description": "臨江街通化夜市は、数十年にわたり受け継がれているビブグルマン推奨の屋台です。秘伝の漢方マリネは甘辛く、ザワークラウトと特製ラー油を合わせて夜食にぴったりです。",
      "hoursText": "17:50–01:30 (火曜定休)",
      "highlight": "味付け豆腐、鴨手羽、鶏腸、甘辛が必ず入っています"
    },
    "supper-05": {
      "description": "1995 年創業の通化街にある伝説の深夜甜汁店は、天然翡翠と滑らかな草ゼリーの手洗いにこだわっています。信義安和バーの後のリフレッシュに最適です。",
      "hoursText": "12:00–03:00 (日曜定休)",
      "highlight": "特製草ゼリーと氷を混ぜたものに香り豊かなクリームボールをトッピングしたのが最高に美味しい"
    },
    "supper-06": {
      "description": "台北の復興南路にある最も代表的なお粥とおかずの館は、2025 年に同じ道路沿いの新しい場所に移転します。数百種類の台湾の家庭料理のおかずと温かいサツマイモのお粥の組み合わせがとても癒されます。",
      "hoursText": "17:00–06:00 (月曜定休)",
      "highlight": "詰め放題のサツマイモ粥と保存卵と豚の角煮のおかず"
    },
    "supper-07": {
      "description": "師範大学夜市で40年続く夜食の伝説は、毎日新しい油を使って揚げるというもの。鍋が加熱されたら、雄大な生刻みニンニクと九重塔を加えます。香りはやみつきになるのでやめられません。",
      "hoursText": "12:00–00:30 (定休日なし)",
      "highlight": "ソウルヘビーガーリック風味の骨なし塩クリスピーチキンと目玉焼きと豆腐"
    },
    "supper-08": {
      "description": "NTU 温州の静かな路地に隠れているのが Jiyou 深夜食堂です。照明は温かみのあるリラックスできる雰囲気で、壁には漫画が飾られています。その日の食材を活かしたシェフの手作り料理をボリュームたっぷりにご提供いたします。",
      "hoursText": "15:00–02:00 (定休日なし)",
      "highlight": "シェフ限定のホットフード定食と日替わりメニューのない手作りデザート"
    },
    "supper-09": {
      "description": "Sleepless Night は、東区で最も代表的な香港式ティーハウスです。蒸したての焼売、エビライスロール、温かい広東のお粥を終日提供しています。深夜のお茶会のために閉店することはありません。",
      "hoursText": "24時間営業 (年中無休)",
      "highlight": "深夜に必ず注文する黄金流砂まん、海老豆腐ロール、大根ケーキ"
    },
    "supper-10": {
      "description": "忠孝復興駅のレジのすぐ隣にある大人気の串焼きチェーンです。焼きたてとノンフライ調理法による、独特の甘みのあるチャーシュー麺が特徴です。銅板価格でお腹を満たすお肉が食べられます。",
      "hoursText": "16:30–01:00 (金～日は15:30開店 · 毎日営業)",
      "highlight": "絶対食べるべき秘伝の中華レシピ 鶏皮焼き、甘辛ベーコンとネギ巻き"
    },
    "supper-11": {
      "description": "延吉の街角にある、評判の安い炭火串居酒屋。数時間かけて仕込んだキャラメルの香り豊かな特製秘伝ソースをかけていただきます。冷えた生ビールと合わせると夜猫に大人気です。",
      "hoursText": "18:00–01:30 (定休日なし)",
      "highlight": "秘伝のタレとトマトの豚バラ肉まん、鯛あごのグリル、生ビール"
    },
    "supper-12": {
      "description": "通化夜市から半世紀以上受け継がれた昔ながらのビーフンスープが東区の旗艦店に登場しました。乳白色の濃厚な骨スープに、もちもちの太麺と白黒さまざまな部位が添えられています。深夜2時まで営業している心温まるお店です。",
      "hoursText": "11:30–02:00 (定休日なし)",
      "highlight": "揚げたての豚の角煮と古代油揚げの特製濃厚ビーフン スープ"
    },
    "supper-13": {
      "description": "安和路のバーや路地に隠れたこのトレンディな深夜麺店は、台北牛肉麺祭りで金賞を受賞しました。牛肉の煮込み麺とスパイシーなアヒルの血は、朝の 4 時まで人気の商品です。",
      "hoursText": "17:30–04:00 (ラストオーダー03:00 · 不定休)",
      "highlight": "シグネチャーシャオフンのスパイシーな鴨血豆腐入り牛肉麺の煮込み"
    },
    "supper-14": {
      "description": "この有名なレストランは、台北の伝説的なナイトクラブの従業員の私的な夜食を起源とし、牛肉麺フェスティバルで煮込みチャンピオンを獲得しました。スープはトマトの甘みがたっぷりで濃厚です。スパイシーな手羽先の唐揚げも、食通にはぜひ試していただきたい一品です。",
      "hoursText": "17:30–02:00 (月・火曜定休)",
      "highlight": "チャンピオンの牛肉煮込みヌードル、特製のスパイシーなフライドチキンウィングと牛胃袋の煮込み添え"
    },
    "supper-15": {
      "description": "は、MRT大安駅の路地にある人気のレトロな台湾居酒屋です。軍村麺と創作熱々の焼き物を巧みに組み合わせたお店です。深夜2時まで営業しているので、ディナーや飲み会などに最適です。",
      "hoursText": "18:00–02:00 (定休日なし)",
      "highlight": "民家胡椒麺、塩胡椒豚バラ肉、大保存卵豆腐は必見です"
    },
    "supper-16": {
      "description": "は、科学技術ビル駅の隣で何十年も営業している伝統的な24時間営業の豆乳店です。夜食の時間帯には、夜から帰ってきた会社員や学生がホット豆乳のごま卵パンケーキを食べる姿が見られます。",
      "hoursText": "24時間営業 (年中無休)",
      "highlight": "シャキシャキもやし卵チヂミの隠しバージョン 手作り蒸し餃子添え"
    },
    "supper-17": {
      "description": "は師範大学夜市を代表する古式加熱煮込み料理店です。食材が山のようにあり、品揃えも豊富です。ザワークラウトとホットソースと組み合わせた、温かくて塩辛い漢方薬のマリネは忘れられないものです。",
      "hoursText": "11:30–00:30 (月曜定休)",
      "highlight": "王子煮込み麺、ジューシーな干し大豆、柔らかな鴨の血をぜひ注文してください"
    },
    "supper-18": {
      "description": "潮州街にある、まるでドラマバーのような昭和の深夜営業の喫茶店。薄暗い照明とバーガンディ色のカーテンがあり、ほろ酔いの特製コーヒーとキャラメル プディングを深夜 1 時まで提供しています。",
      "hoursText": "13:00–01:00 (定休日なし)",
      "highlight": "ほろ苦い昭和クレームブリュレとウイスキーコーヒースペシャルをぜひ味わってみてください"
    },
    "bar-01": {
      "description": "はバーテンダー世界トップチャンピオンが経営するクオリティバーです。フロントルームは明るくモダンで、インナーバーは落ち着いたプライベートな雰囲気です。台湾の高山茶、ハーブ、新鮮な果物を繊細なワインに変えるのが得意です。",
      "hoursText": "18:00–01:00 (金・土は02:00まで · 定休日なし)",
      "highlight": "台湾烏龍茶カクテルとトリュフフライ"
    },
    "bar-02": {
      "description": "はアジア初の一口スタイルのカクテル レストランで、テイスティング サービスと制限のない路上飲みの雰囲気を提供します。 2階には、より深くお酒を楽しめる実験的な座席スペースもあります。",
      "hoursText": "18:00–01:00 (2階は金・土の02:00まで · 定休日なし)",
      "highlight": "淹れたて烏龍茶コリンズと日替わり厳選カクテル"
    },
    "bar-03": {
      "description": "ダークウォールナットの木と温かみのある黄色の照明が織り成す、ロンドンの紳士の居酒屋の雰囲気。クラシックかつ独創的なバーテンダーのレベルが非常に高いだけでなく、深夜のホットフードもレストラン品質の美味しさとして美食家から賞賛されています。",
      "hoursText": "19:00–04:00 (月曜定休)",
      "highlight": "炭火で焼いた牛肉の絞りと特製ティーワインブレンドをぜひ注文してください"
    },
    "bar-04": {
      "description": "は通化ビジネス街の静かな路地にひっそりと佇む不思議な地下バーです。秘密のドアを開けるには火災警報器を押す必要があります。香りに導かれて飲み物を注文すると、儀式的な雰囲気が漂います。",
      "hoursText": "18:30–02:00 (金・土は03:00まで · 月曜定休)",
      "highlight": "火災警報器のベルを押すと秘密の扉が開き、香りスティックの選択を体験できます。"
    },
    "bar-05": {
      "description": "大安駅近くの有名バーテンダーチームの逸品です。台湾の森林植生と持続可能な食材にインスピレーションを得たバーテンダーは、お客様の気分や甘酸っぱい好みに基づいて特別なヒントを作成します。",
      "hoursText": "18:00–01:00 (金・土は02:00まで · 日曜定休)",
      "highlight": "ウッドフレーバーのカクテルとシェフ特製のブレンドを体験"
    },
    "bar-06": {
      "description": "台北で30年近くそびえ立っている伝説の地下ロックバーは、10時過ぎに開店します。自由で自由な音楽セレクションと手頃な価格のアルコールは、数え切れないほどのクリエイターを魅了し、一晩中集まります。",
      "hoursText": "22:00–04:00 (年中無休)",
      "highlight": "クラシックなインディー ロックのサウンドに合わせて、お手頃なカクテルと生ビールをお楽しみください"
    },
    "bar-07": {
      "description": "永康ビジネス街の金華街に佇むエレガントなヨーロピアンスタイルのサロンバー。鉄観音、金萱茶の香り、デザートのイメージをワインに取り入れることに特化しており、深夜に絶品の手作り料理を提供しています。",
      "hoursText": "18:30–01:30 (金・土は02:00まで · 定休日なし)",
      "highlight": "鉄観音ネグローニ サクサクジューシーな氷花焼き餃子添え"
    },
    "bar-08": {
      "description": "は、NTU 新生南路の側にある活気のある深夜営業のバーです。プロ仕様の電子ダーツマシンと快適なバー席を備えています。 9時半から深夜3時まで営業しているので、友達同士で対戦したり、一杯飲んだりするのに最適です。",
      "hoursText": "21:30–03:00 (月曜定休)",
      "highlight": "爽やかフルーティースペシャルフレーバーの電子ダーツマシンへの挑戦"
    },
    "bar-09": {
      "description": "は、アジアのトップ 50 リストに掲載されている未来的な宇宙カプセル バーです。前衛的なワインリストは金属製の自動ハッチの後ろに隠されています。遠心清澄と台湾のフルーツを使用して素晴らしい風味を作り出しています。",
      "hoursText": "20:00–02:00 (金・土は02:30まで · 定休日なし)",
      "highlight": "SF宇宙の雰囲気を感じるための創造的なクラリフィケーションフルーツのスペシャルブレンドをぜひお試しください"
    },
    "bar-10": {
      "description": "台湾を代表する世界クラスの実験レストラン。二十四節気と台湾茶の魅力に基づいた絶妙なカクテルを作り出します。料理とワインのペアリングのレベルは、台北の宮殿レベルと言えるでしょう。",
      "hoursText": "18:00–01:00 (月・火は21:00開店 · 毎日営業)",
      "highlight": "台湾二十四節気ブレンド茶と絶品フランス料理とワインを楽しむ"
    },
    "bar-11": {
      "description": "は、東地区にある有名なケータリング専門家が共同で建てたモダンなレストラン兼居酒屋です。一流のオーディオと活気に満ちたほろ酔い雰囲気が備わっています。創作洋風前菜や特製カクテルは最高のクオリティ。",
      "hoursText": "19:00–02:00 (金・土は03:00まで · 定休日なし)",
      "highlight": "ぜひ味わっていただきたい特製トリュフリゾットとフルーティーなオリジナルチェックインカクテル"
    },
    "bar-12": {
      "description": "台北の伝統的なスピークイージー バー。英国紳士の理髪店の本の壁にある秘密の扉を開け、革張りのソファとほろ酔いジャズの空間へ足を踏み入れましょう。",
      "hoursText": "19:00–02:00 (金・土は03:00まで · 火曜定休)",
      "highlight": "ジェントルマンズバーバーショップの本の壁にある秘密のドアを開けて、クラシックなスモーキーカクテルをお楽しみください"
    },
    "bar-13": {
      "description": "は、飲食をコンセプトにした上質なレストラン・飲食店として高い評価を得ています。カンフー中華の炒め物と花茶やフルーツティー風味のカクテルをシームレスに組み合わせています。落ち着いたゴージャスな雰囲気で、深夜2時、3時まで営業しています。",
      "hoursText": "18:00–02:00 (金・土は03:00まで · 定休日なし)",
      "highlight": "見た目も華やかなウルトラマン野菜ご飯と紅茶とワインのスペシャルブレンド"
    },
    "bar-14": {
      "description": "光復南路の地下に隠れているのは、味の科学と持続可能な食材に焦点を当てたアジアのトップ 50 エクスペリメンタル バーです。日曜日には絶妙なカクテルセットメニューも提供します。",
      "hoursText": "19:00–01:00 (毎月第1火曜定休)",
      "highlight": "実験室レベルの多層清澄特別ブレンドとフレーバーの組み合わせを体験してください"
    },
    "bar-15": {
      "description": "Taihu Craft Brewing の旗艦店では、台湾のクラフト ビールと限定の共同ブランドの生ビールを 20 本以上取り揃えており、金曜日と土曜日は午前 2 時までパーティーを開催しています。ビール好きならぜひ訪れたいランドマークです。",
      "hoursText": "16:00–23:30 (金・土は12:00～02:00 · 毎日営業)",
      "highlight": "ジューシーなビーフバーガーと季節限定のクラフトビールを注文"
    },
    "bar-16": {
      "description": "は暗いバーの印象を打ち破る真っ白なミニマルモダン空間。回転蒸留と台湾の地元スパイスを使用して、ほろ酔いの会話に適した軽くて正確なモダンなカクテルをデザインします。",
      "hoursText": "17:00–01:30 (金・土は02:00まで · 定休日なし)",
      "highlight": "台湾産バニラとフルーティーな香りを組み合わせた透明感のある実験的スペシャルブレンドをお試しください"
    },
    "bar-17": {
      "description": "有名な台北ウイスキー博物館は、安和路の景祥にあり、数百種類のシングル モルトやさまざまな産地の希少な原酒を収蔵しており、その静かで木の雰囲気が愛好家を魅了します。",
      "hoursText": "19:00–02:00 (金・土は03:00まで · 不定休)",
      "highlight": "バーテンダーに、ハイヴィンテージのスコットランド産シングルバレル ウイスキーのすっきりした飲み物をお勧めしてもらいます"
    },
    "bar-18": {
      "description": "安和路酒店の地下にあるこの控えめな秘密の場所は、日本の銀座の職人技に敬意を表しており、温かいビニールジャズに囲まれながら、ノンアルコールのオーダーメイドカクテルや厳選されたウィスキーをお楽しみいただけます。",
      "hoursText": "20:00–01:30 (日曜定休)",
      "highlight": "リウェイ シングル カップのコレクションでハンドカットのオールド アイス クラシック カクテルを体験"
    },
    "bar-19": {
      "description": "信義路四段にあるこの昔ながらの居心地の良いビストロは、台北のバーテンダー界に愛されています。標準的なワインリストや食事の提供はありません。ファンを魅了するのは、確かな伝統的なバーテンダーのスキルとフレンドリーで温かい雰囲気だけです。",
      "hoursText": "20:30–02:00 (不定休 · 最新情報はSNSで確認)",
      "highlight": "バーテンダーにフレーバーの好みを伝えるだけで、カスタマイズされたクラシックなカクテルをお楽しみいただけます"
    },
    "bar-20": {
      "description": "は文昌街の古い木材店をリノベーションした上質なバーです。木の温もりを感じさせる禅の空間。台湾の伝統的な市場や食卓の記憶をもとにサプライズカクテルを作るのが得意です。",
      "hoursText": "19:00–01:00 (火曜定休)",
      "highlight": "台湾の地元食材をテーマにしたワインリストとシェフの軽食からお選びください"
    },
    "bar-21": {
      "description": "台北ジンパレスは、クラフトジンの専門家によって運営されています。壮観なワインウォールには、さまざまな国から数百もの珍しい手作りジンが集められており、ハーブの香りに合わせて特別なフレーバーが正確に調製されています。",
      "hoursText": "18:00–01:00 (金・土は02:00まで · 不定休)",
      "highlight": "数百ものジンの中からあなただけのジントニックフレーバーをお選びください"
    },
    "bar-22": {
      "description": "東風街にある、巨匠建築家が経営する落ち着いた大人のバー。清澄、発酵、減圧濃縮などの現代的なバーテンダー技術を専門としています。ワインの色は透明ですが、層が多く魅力的です。",
      "hoursText": "18:00–01:00 (金・土は02:00まで · 日・月曜定休)",
      "highlight": "クリアでありながら深い味わいの清冽なモダンスペシャルブレンドをお楽しみください"
    },
    "bar-23": {
      "description": "はMRT科技大駅に隣接する人気のレストラン・レストランブランドです。印象的な高天井の湾曲したワインウォールとモダンなオリエンタルな要素が目を引きます。バーテンダーもメイン料理も同様に目を引くものです。",
      "hoursText": "18:00–02:00 (金・土は03:00まで · 定休日なし)",
      "highlight": "高く湾曲したワインウォールの前でハート型の名物料理とパスタを楽しむ"
    },
    "bar-24": {
      "description": "師範大学と青田街の静かな路地にひっそりと佇むThe Quality Tea Barでは、台湾全土から厳選したお茶のエキスをカクテルに取り入れています。静かで居心地の良い雰囲気で、ノンアルコールのお茶も用意されています。",
      "hoursText": "18:00–01:00 (土曜は02:00まで · 月曜定休)",
      "highlight": "台湾焙煎烏龍茶とフローラルティーのオリジナルカクテルを味わう"
    },
    "ktv-01": {
      "description": "MRT 忠孝復興駅の隣にある、東区のランドマーク的な夜歌会場です。 24 時間営業で、中華ヒット曲の最も充実したライブラリーがあり、個室での温かい食事の標準は業界の定番です。",
      "hoursText": "24時間営業 (年中無休)",
      "highlight": "Qiangui名物餃子と牛肉麺は個室で深夜に歌いたい必需品"
    },
    "ktv-02": {
      "description": "は忠孝敦化の中心エリアに位置し、東区の主要なバーや深夜営業のレストランの近くにあります。平日は朝7時まで歌い、土日は終日営業し、シームレスに屋台を続けています。",
      "hoursText": "11:00–07:00 (週末は24時間営業 · 年中無休)",
      "highlight": "東区の酔っ払いバーから徒歩圏内にあるオールナイト歌唱基地"
    },
    "ktv-03": {
      "description": "この地元の KTV 歌劇場は、MRT 大安駅の 4 番出口から徒歩わずか 3 分です。広々としたプライベート空間と充実した音響設備を備え、ご家族やご友人と集まって歌うのにも最適です。",
      "hoursText": "夜間は予約制 (営業時間・休業日は02-2703-0508へお問い合わせください)",
      "highlight": "大安駅横の秘密の地下歌唱箱と熱唱のためのグループ集会"
    },
    "ktv-04": {
      "description": "は、東区地下街の第 2 広場にある独立したガラス張りの公衆電話ボックス KTV です。グループを持たなくても、いつでも会場に入って歌い始めることができます。シングルや時間制課金にも対応しているので、夜の歌の練習にも最適です。",
      "hoursText": "10:00–23:00 (定休日なし · 地下街の案内に従う)",
      "highlight": "スタジオグレードの専用ヘッドフォンを使えば、群衆に参加しなくても、心ゆくまで歌うことができます。"
    },
    "ktv-05": {
      "description": "は基隆路と臨江街の交差点、大安区通化夜市の向かいにあります。夜市を訪れて煮込みスナックをすべて購入した後、道路を渡って個室に直行して、夜明けまで歌うことができます。",
      "hoursText": "12:00–06:00 (金・土は08:00まで · 年中無休)",
      "highlight": "通化夜市で食べ物を探した後、道路を渡って3分で夜の歌の個室に到着します。"
    },
    "ktv-06": {
      "description": "は大安区市民大道の北側に隣接し、忠孝復興駅から徒歩わずか4分です。朝の5時、6時まで営業していて、お手頃価格です。東区の人気チェーン店です。",
      "hoursText": "14:00–05:00 (金・土は06:00まで · 年中無休)",
      "highlight": "CP価値の高い深夜ボックス課金とモバイルインタラクティブソングリクエストの組み合わせ"
    },
    "ktv-07": {
      "description": "は国立台湾大学公館駅の大安側に隣接し、MRT公館駅4番出口の地下通路にあります。深夜まで営業しているので、生徒は授業後や夜食の後など、いつでも歌の中毒を満たすことができます。",
      "hoursText": "10:00–24:00 (年中無休 · 駅の案内に従う)",
      "highlight": "MRT駅を出るとすぐに歌い始めるシングルとダブルの独立した防音の歌唱ブース"
    },
    "ktv-08": {
      "description": "は、大安東側の信義中心部に近い人気ファッション チェーン KTV 旗艦店です。複数のテーマルームと絶品料理とワインを備え、朝7時まで歌いながら営業しています。",
      "hoursText": "13:00–07:00 (年中無休)",
      "highlight": "専用バスルームをテーマにしたサウンドとライト ボックス、深夜の食事と歌うためのワイン付き"
    }
  },
  "ko": {
    "supper-01": {
      "description": "타이베이 동구의 인기 심야 식당입니다. 진하게 끓인 소고기 사태 국수와 약불에 오래 끓인 닭고기 수프가 대표 메뉴입니다.",
      "hoursText": "18:00–04:00 (정해진 휴무일 없음 · 가끔 03:30까지)",
      "highlight": "소고기와 힘줄 국수에 껍질 벗긴 풋고추 닭고기 수프를 곁들여 보세요."
    },
    "supper-02": {
      "description": "은 연길거리에서 밤낮없이 영업하는 고급 중국 두유 전문점입니다. 공간은 밝고 편안하며 갓 튀겨낸 바삭한 참깨와 찐 만두, 짭조름한 두유를 늦은 밤에도 언제든지 즐기실 수 있습니다.",
      "hoursText": "24시간 영업 (화요일 오후에 점검으로 쉴 수 있음)",
      "highlight": "시그니처 치즈 오믈렛에 따뜻하고 짭짤한 두유와 계란"
    },
    "supper-03": {
      "description": "장인의 라면과 술이 어우러진 심야식당. 진하고 부드러운 화이트 치킨 수프와 부드럽고 두툼한 닭고기 바비큐 돼지고기 맛이 조화를 이룹니다. 이른 아침까지 영업을 하고 있어 모두들 따뜻한 밤에 집으로 돌아옵니다.",
      "hoursText": "19:00–03:00 (금·토요일 04:00까지 · 일요일 비정기 휴무)",
      "highlight": "풍부한 트러플 닭고기 백수 라면과 구운 돼지고기 밥이 함께 제공됩니다."
    },
    "supper-04": {
      "description": "린장제 통화야시장(Linjiang Street Tonghua Night Market)은 수십 년 동안 이어져 온 Bib Gourmand 추천 노점입니다. 한방 비법 양념장은 짭조름하고 달콤한 맛에 사우어크라우트와 특제 매운 기름이 어우러져 야식으로 제격이다.",
      "hoursText": "17:50–01:30 (화요일 휴무)",
      "highlight": "향이 나는 건두부, 오리 날개, 닭 내장, 매콤달콤한 맛이 포함되어야 합니다."
    },
    "supper-05": {
      "description": "1995년에 설립된 통화제의 전설적인 심야탕집으로 천연옥과 연한 풀묵을 손으로 씻는 것을 고집합니다. Xinyi Anhe 바 이후 상쾌함을 위한 첫 번째 선택입니다.",
      "hoursText": "12:00–03:00 (일요일 휴무)",
      "highlight": "시그니처 풀젤리 믹스얼음에 향긋한 크림볼이 얹어진게 제일 맛있어요"
    },
    "supper-06": {
      "description": "타이베이 푸싱난루의 가장 대표적인 죽 및 반찬 홀은 2025년 같은 길의 새로운 위치로 이전할 예정입니다. 수백 가지의 대만 가정식 반찬과 따뜻한 고구마죽이 어우러져 슈퍼 힐링을 선사합니다.",
      "hoursText": "17:00–06:00 (월요일 휴무)",
      "highlight": "고구마죽 무한리필과 계란찜, 돼지고기찜 반찬"
    },
    "supper-07": {
      "description": "사범대학교 야시장에서 40년 동안 이어져 온 야식의 전설은 매일 새 기름을 사용하여 튀겨낸다는 것입니다. 팬을 달구고 나면 웅장한 생다진마늘과 구층탑이 올려진다. 그 향이 중독성이 강해서 멈출 수가 없습니다.",
      "hoursText": "12:00–00:30 (정해진 휴무일 없음)",
      "highlight": "영혼이 진한 마늘맛 순살소금 바삭한 계란후라이와 두부치킨"
    },
    "supper-08": {
      "description": "NTU 원저우의 조용한 골목에 숨어 있는 지유 심야식당입니다. 조명은 따뜻하고 편안하며 벽에는 만화책이 걸려 있습니다. 셰프가 그날의 재료를 바탕으로 손으로 만든 요리를 푸짐하게 선보입니다.",
      "hoursText": "15:00–02:00 (정해진 휴무일 없음)",
      "highlight": "오늘의 메뉴가 없는 셰프 한정 핫푸드 정식과 수제 디저트"
    },
    "supper-09": {
      "description": "Sleepless Night는 동부 지역의 가장 대표적인 유서 깊은 홍콩 스타일 찻집입니다. 갓 찐 사오마이, 새우 라이스 롤, 뜨거운 광둥식 죽을 하루 종일 제공합니다. 한밤중에 차를 마시기 위해 문을 닫지 않습니다.",
      "hoursText": "24시간 영업 (연중무휴)",
      "highlight": "자정에는 꼭 주문해야 할 황금유사빵, 새우 두부말이, 보존무 케이크"
    },
    "supper-10": {
      "description": "이 인기 꼬치 체인점은 중샤오푸싱역과 계산대 바로 옆에 있습니다. 갓 구운 요리와 튀기지 않은 요리 방식으로 독특하고 달콤한 중국식 바베큐 면을 선보입니다. 동판 가격으로 고기를 먹고 싶은 욕구를 충족시킬 수 있습니다.",
      "hoursText": "16:30–01:00 (금~일요일 15:30 개점 · 매일 영업)",
      "highlight": "꼭 먹어봐야 할 중국 비법 레시피 닭 껍질 구이, 둥글고 달콤하고 매콤한 베이컨과 파 롤"
    },
    "supper-11": {
      "description": "연길 거리에 있는 저렴한 가격의 숯불꼬치 이자카야입니다. 몇 시간 동안 우려낸 독특한 비법 소스를 얹어 카라멜 향이 가득합니다. 차가운 생맥주와 함께 먹으면 밤고양이들 사이에서 가장 인기가 높습니다.",
      "hoursText": "18:00–01:30 (정해진 휴무일 없음)",
      "highlight": "비법 소스와 토마토를 곁들인 삼겹살 빵, 도미 턱살 구이와 생맥주"
    },
    "supper-12": {
      "description": "통화야시장에서 반세기 넘게 이어온 옛날식 쌀국수가 동구 본점에 입점했습니다. 우윳빛의 진한 사골국물에 쫄깃쫄깃한 굵은 쌀국수와 다양한 흑백 부위가 함께 제공됩니다. 마음이 따뜻해지고 새벽 2시까지 영업합니다.",
      "hoursText": "11:30–02:00 (정해진 휴무일 없음)",
      "highlight": "갓 튀겨낸 돼지고기와 고대 튀긴 두부를 곁들인 시그니처 두꺼운 쌀국수"
    },
    "supper-13": {
      "description": "안허루(Anhe Road)의 술집과 골목길에 숨어 있는 트렌디한 심야 국수 가게로 타이베이 쇠고기 국수 축제에서 금메달을 수상했습니다. 우육면과 매콤한 오리피가 새벽 4시까지 인기 메뉴다.",
      "hoursText": "17:30–04:00 (마지막 주문 03:00 · 비정기 휴무)",
      "highlight": "시그니처 샤오훈 우육면 오리피두부찜"
    },
    "supper-14": {
      "description": "타이페이의 전설적인 나이트클럽 직원들의 개인 야식으로 탄생한 이 유명 레스토랑은 쇠고기 국수 축제에서 조림 부문 우승을 차지했습니다. 수프는 토마토가 들어있어 진하고 달콤합니다. 매콤하게 튀긴 닭날개도 미식가라면 꼭 먹어봐야 할 메뉴입니다.",
      "hoursText": "17:30–02:00 (월·화요일 휴무)",
      "highlight": "시그니처 매콤한 닭날개 튀김과 소곱창 조림을 곁들인 챔피언 우육면"
    },
    "supper-15": {
      "description": "은 MRT 다안역 골목에 있는 복고풍 대만 이자카야로 인기가 높습니다. 군마을 국수와 창의적인 튀김구이를 교묘하게 결합한 요리입니다. 새벽 2시까지 영업하며 회식 및 회식 장소로 적합합니다.",
      "hoursText": "18:00–02:00 (정해진 휴무일 없음)",
      "highlight": "민가 고추국수, 소금 후추 삼겹살, 큼직한 계란 두부 꼭 먹어보세요"
    },
    "supper-16": {
      "description": "은 과학기술빌딩역 옆에서 수십년 동안 운영해온 전통 24시간 두유 전문점입니다. 야식시간이 되면 밤에 돌아와 따뜻한 두유 한 그릇에 참깨전을 먹는 직장인과 학생들의 모습을 늘 볼 수 있다.",
      "hoursText": "24시간 영업 (연중무휴)",
      "highlight": "갓 찐 수제만두를 곁들인 바삭한 콩나물 계란전의 숨겨진 버전"
    },
    "supper-17": {
      "description": "사범대학교 야시장의 가장 대표적이고 독창적인 찜요리 전문점으로, 다양한 재료를 선택할 수 있으며, 따뜻하면서도 짭조름한 한방 양념장과 사우어크라우트, 매콤한 소스가 어우러져 환상적입니다.",
      "hoursText": "11:30–00:30 (월요일 휴무)",
      "highlight": "꼭 먹어봐야 할 왕자국수, 육즙이 가득한 말린 콩, 부드러운 오리피"
    },
    "supper-18": {
      "description": "조주거리(Chaozhou Street)는 일본 드라마 바를 연상케 하는 쇼와 스타일의 심야 커피숍입니다. 희미한 조명과 버건디색 커튼이 있고 아침 1시까지 기분 좋은 커피 특선 요리와 카라멜 푸딩을 제공합니다.",
      "hoursText": "13:00–01:00 (정해진 휴무일 없음)",
      "highlight": "꼭 먹어봐야 할 씁쓸하고 달콤한 쇼와 크림 브륄레와 위스키 커피 스페셜"
    },
    "bar-01": {
      "description": "세계 최고의 바텐딩 챔피언이 관리하는 고품질 바입니다. 프론트 룸은 밝고 모던하며, 내부 바는 조용하고 프라이빗한 공간입니다. 대만의 고산차, 허브, 신선한 과일을 섬세한 와인으로 바꾸는 데 좋습니다.",
      "hoursText": "18:00–01:00 (금·토요일 02:00까지 · 정해진 휴무일 없음)",
      "highlight": "대만 우롱차 칵테일과 트러플 감자튀김"
    },
    "bar-02": {
      "description": "아시아 최초의 모금 스타일 칵테일 레스토랑으로 시음 서비스와 거리에서 부담 없이 술을 마실 수 있는 분위기를 제공합니다. 2층에는 깊이 있는 음주를 즐길 수 있는 실험적인 좌석 공간도 마련되어 있다.",
      "hoursText": "18:00–01:00 (2층은 금·토요일 02:00까지 · 정해진 휴무일 없음)",
      "highlight": "갓 뽑아낸 우롱차 콜린스와 매일 엄선된 칵테일"
    },
    "bar-03": {
      "description": "짙은 호두나무 목재와 따뜻한 노란색 조명이 런던 신사 선술집의 분위기를 엮어냅니다. 클래식하고 독창적인 바텐딩의 수준이 매우 높을 뿐만 아니라 심야의 따뜻한 음식도 레스토랑 수준의 진미로 미식가들로부터 호평을 받고 있습니다.",
      "hoursText": "19:00–04:00 (월요일 휴무)",
      "highlight": "시그니처 차와 와인을 곁들인 꼭 먹어봐야 할 숯불구이 쇠고기 횡격막"
    },
    "bar-04": {
      "description": "이 신비한 지하 스타일 바는 통화 상업 지구의 조용한 골목에 숨겨져 있습니다. 비밀문을 열려면 화재경보기를 눌러야 합니다. 아로마는 음료를 주문하도록 안내하여 의식에 대한 완전한 감각을 선사합니다.",
      "hoursText": "18:30–02:00 (금·토요일 03:00까지 · 월요일 휴무)",
      "highlight": "화재경보기 벨을 눌러 비밀문을 열고 향기스틱 선택 체험을 해보세요."
    },
    "bar-05": {
      "description": "다안역 근처 유명 바텐더팀의 걸작입니다. 대만의 산림 식물과 지속 가능한 재료에서 영감을 받은 바텐더는 귀하의 기분과 달콤하고 신맛 선호도에 따라 독점적인 팁을 만들어 드릴 수 있습니다.",
      "hoursText": "18:00–01:00 (금·토요일 02:00까지 · 일요일 휴무)",
      "highlight": "나무 향이 나는 칵테일과 셰프가 만든 특별한 블렌드를 경험해보세요"
    },
    "bar-06": {
      "description": "타이페이에서 30년 가까이 우뚝 서 있는 전설적인 지하 록바가 10시 이후에 문을 엽니다. 자유롭고 자유로운 음악 선택과 저렴한 주류 가격 덕분에 수많은 창작자들이 밤새도록 모여들고 있습니다.",
      "hoursText": "22:00–04:00 (연중무휴)",
      "highlight": "클래식 인디 록 사운드에 맞춰 합리적인 가격의 칵테일과 생맥주를 즐겨보세요"
    },
    "bar-07": {
      "description": "용강 상업지구 금화 거리에 숨어 있는 우아한 유럽식 살롱 바는 철관음의 향기, 금수안 차 및 디저트 이미지를 와인에 접목시키는 것을 전문으로 하며 훌륭한 심야 수제 요리를 제공합니다.",
      "hoursText": "18:30–01:30 (금·토요일 02:00까지 · 정해진 휴무일 없음)",
      "highlight": "바삭하고 육즙이 풍부한 얼음꽃 만두를 곁들인 철관음 네그로니"
    },
    "bar-08": {
      "description": "NTU Xinsheng South Road 옆에 위치한 이 활기 넘치는 심야 바는 전문 전자 다트 머신과 편안한 바 좌석을 갖추고 있습니다. 오전 9시 30분부터 새벽 3시까지 영업하므로 친구들이 서로 대결하며 술을 마시기에 적합합니다.",
      "hoursText": "21:30–03:00 (월요일 휴무)",
      "highlight": "상큼한 과일향의 특별한 맛으로 전자다트 머신에 도전해보세요"
    },
    "bar-09": {
      "description": "정기적으로 아시아 상위 50위 안에 드는 미래형 우주 캡슐 바에는 자동 금속 해치 뒤에 아방가르드 와인 리스트가 숨겨져 있습니다. 원심분리 정화와 대만 과일을 사용하여 놀라운 맛을 만들어냅니다.",
      "hoursText": "20:00–02:00 (금·토요일 02:30까지 · 정해진 휴무일 없음)",
      "highlight": "공상과학 세계의 분위기를 느낄 수 있는 꼭 시도해야 할 창의적 청명 과일 스페셜 블렌드"
    },
    "bar-10": {
      "description": "대만을 대표하는 세계적 수준의 실험적인 레스토랑으로 24절기와 대만 차의 매력을 바탕으로 절묘한 칵테일을 만들어냅니다. 음식과 와인 페어링의 수준은 타이페이에서 궁궐 수준의 경험이라고 할 수 있습니다.",
      "hoursText": "18:00–01:00 (월·화요일 21:00 개점 · 매일 영업)",
      "highlight": "대만 절기차 블렌드와 고급 프랑스 음식 및 와인을 즐겨보세요"
    },
    "bar-11": {
      "description": "는 다수의 유명 케이터링 전문가들이 공동으로 지은 동구의 모던한 레스토랑 겸 선술집입니다. 최고급 오디오와 활기차고 취한 분위기를 갖추고 있습니다. 창의적인 서양식 애피타이저와 특별한 칵테일은 최고 품질입니다.",
      "hoursText": "19:00–02:00 (금·토요일 03:00까지 · 정해진 휴무일 없음)",
      "highlight": "꼭 먹어봐야 할 시그니처 트러플 리조또와 과일 향이 나는 오리지널 체크인 칵테일"
    },
    "bar-12": {
      "description": "타이페이의 클래식 Speakeasy Bar. 영국 신사 이발소의 책벽에 있는 비밀의 문을 열고 가죽 소파와 술 취한 재즈 공간으로 들어가 보세요.",
      "hoursText": "19:00–02:00 (금·토요일 03:00까지 · 화요일 휴무)",
      "highlight": "신사이발소 북월에 있는 비밀의 문을 열고 클래식 스모키 칵테일을 즐겨보세요"
    },
    "bar-13": {
      "description": "은 술과 술을 컨셉으로 하는 고품격 레스토랑&레스토랑입니다. 볶은 쿵푸 중국 요리와 꽃과 과일 차 맛의 칵테일을 완벽하게 결합합니다. 분위기는 차분하고 화려하며 새벽 2~3시까지 영업합니다.",
      "hoursText": "18:00–02:00 (금·토요일 03:00까지 · 정해진 휴무일 없음)",
      "highlight": "꼭 먹어봐야 할 울트라맨 야채밥과 시각적으로 완벽하고 화려한 차와 와인의 특별한 조화"
    },
    "bar-14": {
      "description": "Guangfu South Road 지하에 숨겨진 아시아 50대 실험 바는 풍미 과학과 지속 가능한 재료에 중점을 두고 있습니다. 또한 일요일에는 절묘한 칵테일 세트 메뉴 경험을 시작합니다.",
      "hoursText": "19:00–01:00 (매월 첫째 화요일 휴무)",
      "highlight": "실험실 수준의 다층 정화 특수 블렌드 및 향미 페어링을 경험해 보세요."
    },
    "bar-15": {
      "description": "다안에 있는 타이후 크래프트 브루잉(Taihu Craft Brewing)의 플래그십 스토어에는 20병 이상의 대만 수제 맥주와 한정된 공동 브랜드 생맥주가 있으며, 금요일과 토요일에는 새벽 2시까지 파티를 벌입니다. 맥주 애호가라면 꼭 방문해야 할 랜드마크입니다.",
      "hoursText": "16:00–23:30 (금·토요일 12:00~02:00 · 매일 영업)",
      "highlight": "육즙이 가득한 쇠고기 버거와 함께 계절 한정 수제 맥주를 주문하세요"
    },
    "bar-16": {
      "description": "은 어두운 바의 느낌을 깨는 순백의 미니멀한 모던 공간입니다. 회전식 증류와 대만 현지 향신료를 사용하여 술취한 대화에 적합한 가볍고 정밀한 현대식 칵테일을 디자인합니다.",
      "hoursText": "17:00–01:30 (금·토요일 02:00까지 · 정해진 휴무일 없음)",
      "highlight": "대만 바닐라 향과 과일향이 어우러진 투명하고 실험적인 스페셜 블렌드를 만나보세요"
    },
    "bar-17": {
      "description": "안허로 징샹(Jingxiang)에 위치한 유명한 타이베이 위스키 박물관에는 수백 종의 싱글 몰트와 다양한 산지에서 생산된 희귀한 오리지널 주류가 소장되어 있으며, 조용하고 나무가 우거진 분위기는 감정가들을 오랫동안 머물게 할 것입니다.",
      "hoursText": "19:00–02:00 (금·토요일 03:00까지 · 비정기 휴무)",
      "highlight": "바텐더에게 오래 숙성된 스코틀랜드 싱글 배럴 위스키의 깔끔한 음료를 추천해달라고 요청하세요."
    },
    "bar-18": {
      "description": "안허 로드 주류 판매점 지하에 숨겨져 있는 이 소박한 비밀 공간은 일본 긴자의 장인 정신에 경의를 표하며, 따뜻한 바이닐 재즈와 함께 와인을 사용하지 않고 맞춤 제작한 칵테일과 엄선된 위스키를 즐길 수 있습니다.",
      "hoursText": "20:00–01:30 (일요일 휴무)",
      "highlight": "Riwei 싱글컵 컬렉션으로 손으로 자른 라오빙의 클래식 칵테일을 경험해보세요"
    },
    "bar-19": {
      "description": "Xinyi Road 섹션 4에 위치한 이 예스럽고 아늑한 비스트로는 타이페이의 바텐더 서클에게 사랑을 받고 있습니다. 표준 와인 리스트가 없거나 음식을 제공하지 않습니다. 탄탄한 클래식 바텐더 실력과 친근하고 따뜻한 분위기만이 팬들을 사로잡는다.",
      "hoursText": "20:30–02:00 (비정기 휴무 · 최신 일정은 SNS 확인)",
      "highlight": "바텐더에게 선호하는 맛을 말하고 맞춤 제작된 클래식 칵테일을 즐겨보세요."
    },
    "bar-20": {
      "description": "이 고급 바는 원창 거리(Wenchang Street)의 오래된 목재 상점을 개조한 것입니다. 따뜻한 나무의 느낌이 물씬 풍기는 공간입니다. 대만의 전통시장과 책상에 대한 추억을 바탕으로 서프라이즈 칵테일을 만드는 전문점입니다.",
      "hoursText": "19:00–01:00 (화요일 휴무)",
      "highlight": "대만 현지 식재료를 테마로 한 와인 리스트와 셰프의 스낵 중에서 선택하세요"
    },
    "bar-21": {
      "description": "타이페이 진 팰리스(Taipei Gin Palace)는 공예 진 전문가가 관리합니다. 화려한 와인 벽에는 다양한 나라의 희귀한 수제 진 수백 개가 수집되어 있으며, 허브 톤에 따라 고급스러운 맛이 정밀하게 준비되어 있습니다.",
      "hoursText": "18:00–01:00 (금·토요일 02:00까지 · 비정기 휴무)",
      "highlight": "수백 가지 진 중에서 나만의 특별한 진 토닉 맛을 선택하세요"
    },
    "bar-22": {
      "description": "동풍거리에 위치한 건축가가 운영하는 차분한 분위기의 성인바입니다. 정화, 발효, 감압 농축 등 현대적인 바텐딩 기술을 전문으로 합니다. 와인은 색이 투명하지만 레이어가 가득하고 매력적입니다.",
      "hoursText": "18:00–01:00 (금·토요일 02:00까지 · 일·월요일 휴무)",
      "highlight": "맑으면서도 깊은 맛의 클래리케이션 모던 스페셜 블렌드를 즐겨보세요"
    },
    "bar-23": {
      "description": "MRT 사이언스 앤 테크놀로지 빌딩(MRT Science and Technology Building)역 옆에 위치한 이 인기 레스토랑 및 바 브랜드는 인상적인 높은 곡선의 와인 벽과 현대적인 동양적 요소로 시선을 사로잡습니다. 바텐딩과 메인메뉴도 눈길을 끈다.",
      "hoursText": "18:00–02:00 (금·토요일 03:00까지 · 정해진 휴무일 없음)",
      "highlight": "높은 곡선의 와인월 앞에서 하트 모양의 특선 요리와 파스타를 즐겨보세요"
    },
    "bar-24": {
      "description": "사범대와 칭텐가의 조용한 골목에 숨어 있는 퀄리티 티 바(Quality Tea Bar)는 대만 전역에서 엄선된 차 추출물을 칵테일에 담았습니다. 분위기는 조용하고 편안하며, 무알콜 차도 제공됩니다.",
      "hoursText": "18:00–01:00 (토요일 02:00까지 · 월요일 휴무)",
      "highlight": "대만식 구운 우롱차와 꽃차 오리지널 칵테일을 맛보세요"
    },
    "ktv-01": {
      "description": "MRT Zhongxiao Fuxing 역 옆에 위치한 East District의 Invincible Night Singing Landmark는 하루 24시간 영업하며 가장 완벽한 중국 히트곡 라이브러리를 보유하고 있으며 개인실의 따뜻한 음식 표준은 업계의 고전입니다.",
      "hoursText": "24시간 영업 (연중무휴)",
      "highlight": "개인실에서 심야 노래를 부를 때 꼭 먹어봐야 할 치앙구이의 시그니처 만두와 우육면"
    },
    "ktv-02": {
      "description": "은 Zhongxiao Dunhua의 핵심 지역에 위치하고 있으며 East District의 주요 바와 심야 레스토랑과 가깝습니다. 평일에는 아침 7시까지 노래를 부르고, 주말에는 하루 종일 영업을 하여 원활하게 포장마차를 이어갑니다.",
      "hoursText": "11:00–07:00 (주말 24시간 영업 · 연중무휴)",
      "highlight": "동구 술취한 술집에서 걸어서 갈 수 있는 철야노래기지"
    },
    "ktv-03": {
      "description": "이 지역 KTV 노래방은 MRT 다안역 4번 출구에서 도보로 단 3분 거리에 있습니다. 프라이빗하고 넓은 공간과 탄탄한 음향시설을 갖추고 있어 가족, 친구들이 모여 노래 부르기에 적합합니다.",
      "hoursText": "야간 예약제 (영업시간과 휴무일은 02-2703-0508로 문의하세요)",
      "highlight": "다안역 옆 비밀 지하 노래방과 뜨거운 노래를 부르는 단체 모임"
    },
    "ktv-04": {
      "description": "은 동구 지하상가 제2광장에 위치한 독립형 유리집 전화부스 KTV입니다. 그룹을 열 필요 없이 언제든지 공연장에 입장하여 노래를 시작할 수 있습니다. 싱글과 시간제 과금을 지원해 밤에 노래 연습하기 딱 좋아요.",
      "hoursText": "10:00–23:00 (정해진 휴무일 없음 · 지하상가 공지에 따름)",
      "highlight": "군중 속에 끼지 않고도 독점적인 스튜디오급 헤드폰으로 마음껏 노래할 수 있습니다."
    },
    "ktv-05": {
      "description": "은 지룽로(Keelung Road)와 ​​린장제(Linjiang Street) 교차로에 위치하고 있으며 다안구 통화 야시장(Tonghua Night Market) 바로 건너편에 있습니다. 야시장을 방문하고 조림과자를 모두 구매한 후 길을 건너 곧바로 개인실로 가서 새벽까지 노래를 부를 수 있습니다.",
      "hoursText": "12:00–06:00 (금·토요일 08:00까지 · 연중무휴)",
      "highlight": "통화야시장에서 먹거리를 찾은 후 길을 건너면 3분만에 밤노래를 할 수 있는 개인실에 도착할 수 있습니다."
    },
    "ktv-06": {
      "description": "은 Da'an District의 Citizen Avenue 북쪽에 인접해 있으며 Zhongxiao Fuxing 역에서 도보로 단 4분 거리에 있습니다. 가격도 저렴하고 새벽 5~6시까지 영업합니다. 동부 지역의 인기 체인점입니다.",
      "hoursText": "14:00–05:00 (금·토요일 06:00까지 · 연중무휴)",
      "highlight": "모바일 인터랙티브 노래신청과 결합된 고CP가치 심야박스빌링"
    },
    "ktv-07": {
      "description": "국립대만대학교 공관역 다안 쪽 옆에 위치하고 있으며 MRT 공관역 4번 출구 지하 통로에 위치해 있습니다. 자정까지 운영되므로 학생들은 수업 후나 야식 후에 언제든지 노래에 대한 갈망을 충족시킬 수 있습니다.",
      "hoursText": "10:00–24:00 (연중무휴 · 역 공지에 따름)",
      "highlight": "MRT 역에서 나오자마자 노래를 시작하는 싱글 및 더블 독립형 방음 노래부스"
    },
    "ktv-08": {
      "description": "Da'an 동쪽의 Xinyi 코어와 가까운 인기 패션 체인 KTV의 플래그십 스토어는 다양한 테마의 객실과 절묘한 음식과 와인을 갖추고 있으며 아침 7시까지 노래를 부를 수 있습니다.",
      "hoursText": "13:00–07:00 (연중무휴)",
      "highlight": "심야 식사와 노래를 위한 와인이 포함된 전용 욕실 테마 사운드 및 라이트 박스"
    }
  },
  "vi": {
    "supper-01": {
      "description": "Quán ăn khuya nổi tiếng ở khu Đông Đài Bắc, chuyên mì bắp bò hầm đậm vị và súp gà ninh chậm.",
      "hoursText": "18:00–04:00 (Không có ngày nghỉ cố định · Đôi khi đóng lúc 03:30)",
      "highlight": "Thử mì bò và gân bò hầm cùng súp gà nấu ớt xanh bóc vỏ."
    },
    "supper-02": {
      "description": "là quán sữa đậu nành Trung Quốc chất lượng cao mở cửa cả ngày lẫn đêm trên phố Yanji. Không gian sáng sủa, thoải mái, bạn có thể thưởng thức hạt mè mới chiên giòn, bánh bao hấp và sữa đậu nành mặn bất cứ lúc nào vào lúc đêm khuya.",
      "hoursText": "Mở cửa 24 giờ (Đôi khi nghỉ chiều thứ Ba để bảo trì)",
      "highlight": "Cơm trứng tráng phô mai đặc trưng với sữa đậu nành mặn ấm và trứng"
    },
    "supper-03": {
      "description": "Một nhà hàng đêm khuya kết hợp ramen thủ công với một quán bar say rượu. Nước súp gà trắng đậm đà và êm dịu được kết hợp với thịt gà nướng mềm và béo. Nó mở cửa đến tận sáng sớm và mọi người trở về nhà vào một đêm ấm áp.",
      "hoursText": "19:00–03:00 (Thứ Sáu và thứ Bảy đến 04:00 · Đôi khi nghỉ Chủ nhật)",
      "highlight": "Ramen súp trắng gà truffle đậm đà với cơm heo nướng"
    },
    "supper-04": {
      "description": "Phố Linjiang Chợ đêm Tonghua là một gian hàng được Bib Gourmand giới thiệu đã được truyền lại trong nhiều thập kỷ. Nước xốt thảo dược bí mật của Trung Quốc có vị mặn và ngọt, trộn với dưa cải bắp và dầu cay đặc biệt, đây là món ăn nhẹ hoàn hảo vào đêm khuya.",
      "hoursText": "17:50–01:30 (Nghỉ thứ Ba)",
      "highlight": "Phải bao gồm đậu hủ khô, cánh vịt, lòng gà và vị cay ngọt"
    },
    "supper-05": {
      "description": "Được thành lập vào năm 1995, quán súp ngọt đêm khuya huyền thoại trên phố Tonghua nhấn mạnh vào việc rửa tay bằng ngọc bích tự nhiên và thạch cỏ mịn. Đó là sự lựa chọn đầu tiên để giải khát sau quán bar Xinyi Anhe.",
      "hoursText": "12:00–03:00 (Nghỉ Chủ nhật)",
      "highlight": "Thạch cỏ đặc trưng trộn đá phủ viên kem thơm là ngon nhất"
    },
    "supper-06": {
      "description": "Quán cháo và món ăn phụ tiêu biểu nhất trên đường Fuxing South ở Đài Bắc sẽ chuyển đến địa điểm mới trên cùng con đường vào năm 2025. Tại đây có hàng trăm món ăn kèm kiểu Đài Loan nấu tại nhà kết hợp với cháo khoai lang ấm áp, siêu chữa bệnh.",
      "hoursText": "17:00–06:00 (Nghỉ thứ Hai)",
      "highlight": "Cháo khoai lang không giới hạn với trứng muối và thịt kho"
    },
    "supper-07": {
      "description": "Truyền thuyết về món ăn vặt đêm khuya đã tồn tại suốt 40 năm tại Chợ đêm Đại học Sư phạm là dầu mới được dùng để chiên ngập dầu mỗi ngày. Sau khi chảo được làm nóng, tỏi băm sống hoành tráng và ngôi chùa chín tầng được thêm vào. Hương thơm gây nghiện đến mức bạn không thể dừng lại.",
      "hoursText": "12:00–00:30 (Không có ngày nghỉ cố định)",
      "highlight": "Gà không xương muối tỏi đậm đà vị trứng chiên đậu hũ"
    },
    "supper-08": {
      "description": "Ẩn mình trong những con hẻm yên tĩnh của NTU Ôn Châu là căng tin đêm muộn Jiyou. Ánh sáng ấm áp và thư giãn và có truyện tranh trên tường. Đầu bếp phục vụ các món ăn được chế biến thủ công theo khẩu phần phong phú dựa trên nguyên liệu trong ngày.",
      "hoursText": "15:00–02:00 (Không có ngày nghỉ cố định)",
      "highlight": "Set suất ăn nóng sốt giới hạn của đầu bếp và tráng miệng handmade không có thực đơn trong ngày"
    },
    "supper-09": {
      "description": "Đêm không ngủ là quán trà mang phong cách Hồng Kông tiêu biểu nhất theo thời gian ở Quận Đông. Tại đây phục vụ siomai mới hấp, cơm cuộn tôm và cháo Quảng Đông nóng hổi suốt cả ngày. Nó không bao giờ đóng cửa để tụ tập uống trà vào giữa đêm.",
      "hoursText": "Mở cửa 24 giờ (Mở cửa quanh năm)",
      "highlight": "Phải gọi bánh mì cát vàng, chả tôm đậu hũ và bánh củ cải bảo quản lúc nửa đêm"
    },
    "supper-10": {
      "description": "Chuỗi xiên que cực kỳ nổi tiếng này nằm ngay cạnh trạm Zhongxiao Fuxing và máy tính tiền. Nơi đây có món mì nướng ngọt kiểu Trung Hoa độc đáo với phương pháp nấu mới nướng và không chiên. Bạn có thể ăn thịt để thỏa mãn cơn thèm với giá một đĩa đồng.",
      "hoursText": "16:30–01:00 (Thứ Sáu đến Chủ nhật mở lúc 15:30 · Mở cửa hằng ngày)",
      "highlight": "Công thức bí mật của Trung Quốc nhất định phải thử là da gà nướng tròn vị cay ngọt cùng thịt xông khói và hành lá cuộn"
    },
    "supper-11": {
      "description": "Một quán than nướng xiên izakaya giá cả phải chăng được đánh giá cao trên đường phố Yanji. Nó được phủ một loại nước sốt bí mật độc đáo được ủ trong vài giờ và tràn ngập mùi thơm caramel. Nó phổ biến nhất đối với mèo đêm khi kết hợp với bia tươi lạnh.",
      "hoursText": "18:00–01:30 (Không có ngày nghỉ cố định)",
      "highlight": "Bánh bao thịt heo sốt bí quyết và cà chua, cá hồng nướng và bia tươi"
    },
    "supper-12": {
      "description": "Món phở truyền thống kế thừa từ chợ đêm Tonghua hơn nửa thế kỷ đã vào cửa hàng hàng đầu ở quận Đông. Món súp xương trắng đục và béo ngậy được phục vụ kèm với sợi bún dày dai và nhiều loại thịt đen trắng khác nhau. Thật ấm lòng và mở cửa đến hai giờ sáng.",
      "hoursText": "11:30–02:00 (Không có ngày nghỉ cố định)",
      "highlight": "Bánh phở đặc trưng với thịt kho tươi và đậu phụ chiên cổ điển"
    },
    "supper-13": {
      "description": "Quán mì khuya thời thượng này ẩn mình trong các quán bar, ngõ hẻm trên đường Anhe đã giành huy chương vàng tại Lễ hội Mì Bò Đài Bắc. Món mì bò om và tiết vịt cay cay được bán chạy đến tận 4 giờ sáng.",
      "hoursText": "17:30–04:00 (Gọi món lần cuối lúc 03:00 · Ngày nghỉ không cố định)",
      "highlight": "Mì bò om Xiaohun đậu hủ tiết vịt cay đặc trưng"
    },
    "supper-14": {
      "description": "Nhà hàng nổi tiếng này có nguồn gốc từ món ăn nhẹ riêng vào đêm khuya của nhân viên hộp đêm huyền thoại của Đài Bắc và đã giành chức vô địch món om tại Lễ hội Mì Bò. Nước súp đậm đà và ngọt với cà chua. Ngay cả cánh gà chiên cay cũng là món ăn nhất định phải thử của những người sành ăn.",
      "hoursText": "17:30–02:00 (Nghỉ thứ Hai và thứ Ba)",
      "highlight": "Mỳ bò om vô địch với cánh gà chiên cay đặc trưng và lòng bò om"
    },
    "supper-15": {
      "description": "là một quán izakaya kiểu Đài Loan cổ điển nổi tiếng trong con hẻm của ga tàu điện ngầm Daan. Nơi đây kết hợp khéo léo món mì làng quân đội với món nướng chiên nóng hổi đầy sáng tạo. Nó mở cửa đến 2 giờ sáng và là nơi hoàn hảo để tụ tập ăn tối và uống nước.",
      "hoursText": "18:00–02:00 (Không có ngày nghỉ cố định)",
      "highlight": "Phải thử mì tiêu nhà riêng, ba chỉ heo muối tiêu và đậu hủ trứng cỡ lớn"
    },
    "supper-16": {
      "description": "là quán sữa đậu nành truyền thống 24/24 đã hoạt động hàng chục năm cạnh Ga Tòa nhà Khoa học Công nghệ. Trong khoảng thời gian ăn vặt lúc nửa đêm, bạn luôn có thể nhìn thấy nhân viên văn phòng và sinh viên đi làm về để thưởng thức một bát sữa đậu nành nóng với bánh xèo trứng mè.",
      "hoursText": "Mở cửa 24 giờ (Mở cửa quanh năm)",
      "highlight": "Phiên bản ẩn của bánh pancake trứng giá giòn với bánh bao hấp thủ công mới hấp"
    },
    "supper-17": {
      "description": "là nhà hàng đồ ăn om nóng kiểu cũ tiêu biểu nhất ở Chợ đêm Đại học Bình thường. Nó có cả núi nguyên liệu và sự lựa chọn phong phú. Nước xốt thảo dược Trung Quốc ấm áp nhưng mặn mà kết hợp với dưa cải bắp và nước sốt nóng thật đáng nhớ.",
      "hoursText": "11:30–00:30 (Nghỉ thứ Hai)",
      "highlight": "Phải gọi Mì Hoàng Tử om, Đậu Nành Khô Ngon và Tiết Vịt Mềm"
    },
    "supper-18": {
      "description": "Quán cà phê đêm khuya theo phong cách Showa trên đường Triều Châu này trông giống như một quán bar xem phim Nhật Bản. Nó có ánh đèn mờ và rèm màu đỏ tía, phục vụ các món đặc sản cà phê say và bánh pudding caramel cho đến tận một giờ sáng.",
      "hoursText": "13:00–01:00 (Không có ngày nghỉ cố định)",
      "highlight": "Phải thử Bittersweet Showa Creme Brulee và Whiskey Coffee Special"
    },
    "bar-01": {
      "description": "là quán bar chất lượng được quản lý bởi nhà vô địch pha chế rượu hàng đầu thế giới. Phòng phía trước sáng sủa và hiện đại, quầy bar bên trong yên tĩnh và riêng tư. Nó rất giỏi trong việc biến trà núi cao Đài Loan, các loại thảo mộc và trái cây tươi thành rượu vang tinh tế.",
      "hoursText": "18:00–01:00 (Thứ Sáu và thứ Bảy đến 02:00 · Không có ngày nghỉ cố định)",
      "highlight": "cocktail trà ô long Đài Loan và khoai tây chiên"
    },
    "bar-02": {
      "description": "là nhà hàng cocktail kiểu nhâm nhi đầu tiên ở Châu Á, cung cấp dịch vụ nếm thử và bầu không khí uống rượu trên đường phố không giới hạn. Ngoài ra còn có một không gian chỗ ngồi thử nghiệm trên tầng hai để thưởng thức đồ uống chuyên sâu.",
      "hoursText": "18:00–01:00 (Tầng hai mở đến 02:00 thứ Sáu và thứ Bảy · Không có ngày nghỉ cố định)",
      "highlight": "Trà ô long Collins mới pha và các loại cocktail chọn lọc hàng ngày"
    },
    "bar-03": {
      "description": "Gỗ óc chó sẫm màu và ánh sáng vàng ấm áp đan xen bầu không khí của một quán rượu dành cho quý ông ở London. Không chỉ tiêu chuẩn pha chế cổ điển và độc đáo cực kỳ cao mà đồ ăn nóng hổi lúc đêm khuya còn được giới sành ăn khen ngợi là món ngon đúng chất nhà hàng.",
      "hoursText": "19:00–04:00 (Nghỉ thứ Hai)",
      "highlight": "Phải gọi hoành thánh bò nướng than hoa trà pha rượu đặc trưng"
    },
    "bar-04": {
      "description": "là một quán bar ngầm bí ẩn ẩn mình trong một con hẻm yên tĩnh của khu thương mại Tonghua. Bạn phải bấm chuông báo cháy để mở cánh cửa bí mật. Hương thơm hướng dẫn bạn gọi đồ uống, mang lại cảm giác đầy nghi lễ.",
      "hoursText": "18:30–02:00 (Thứ Sáu và thứ Bảy đến 03:00 · Nghỉ thứ Hai)",
      "highlight": "Nhấn chuông báo cháy để mở khóa cánh cửa bí mật và trải nghiệm lựa chọn mùi hương."
    },
    "bar-05": {
      "description": "Đây là kiệt tác của một đội pha chế nổi tiếng gần ga Daan. Lấy cảm hứng từ thảm thực vật rừng và các nguyên liệu bền vững của Đài Loan, người pha chế có thể tạo ra các mẹo độc quyền dựa trên tâm trạng cũng như sở thích chua ngọt của bạn.",
      "hoursText": "18:00–01:00 (Thứ Sáu và thứ Bảy đến 02:00 · Nghỉ Chủ nhật)",
      "highlight": "Trải nghiệm cocktail hương gỗ và những món pha chế đặc biệt do đầu bếp pha chế"
    },
    "bar-06": {
      "description": "Quán bar đá ngầm huyền thoại sừng sững ở Đài Bắc gần 30 năm mở cửa sau mười giờ. Lựa chọn âm nhạc miễn phí và không bị hạn chế cũng như giá rượu phải chăng đã thu hút vô số người sáng tạo tụ tập suốt đêm.",
      "hoursText": "22:00–04:00 (Mở cửa quanh năm)",
      "highlight": "Thưởng thức cocktail và bia tươi giá cả phải chăng trên nền nhạc indie rock cổ điển"
    },
    "bar-07": {
      "description": "Một salon bar trang nhã theo phong cách Châu Âu ẩn mình trên phố Kim Hoa trong khu thương mại Vĩnh Khang. Nó chuyên kết hợp hương thơm của Tieguanyin, trà Jinxuan và hình ảnh món tráng miệng vào rượu vang, đồng thời cung cấp các món ăn thủ công tuyệt vời cho đêm khuya.",
      "hoursText": "18:30–01:30 (Thứ Sáu và thứ Bảy đến 02:00 · Không có ngày nghỉ cố định)",
      "highlight": "Tieguanyin Negroni ăn kèm bánh bông lan chiên giòn thơm ngon"
    },
    "bar-08": {
      "description": "là một quán bar sôi động về đêm khuya nằm bên đường NTU Xinsheng South. Nó được trang bị máy phi tiêu điện tử chuyên nghiệp và ghế bar thoải mái. Quán mở cửa từ 9h30 đến 3h sáng, thích hợp để bạn bè chơi đùa, uống nước.",
      "hoursText": "21:30–03:00 (Nghỉ thứ Hai)",
      "highlight": "Thử thách với máy phóng phi tiêu điện tử hương vị trái cây đặc biệt sảng khoái"
    },
    "bar-09": {
      "description": "là quán bar vũ trụ tương lai đã lọt vào danh sách 50 quán bar hàng đầu châu Á. Danh sách rượu vang tiên phong được giấu đằng sau cửa sập bằng kim loại tự động. Nó sử dụng phương pháp làm rõ ly tâm và trái cây Đài Loan để tạo ra hương vị tuyệt vời.",
      "hoursText": "20:00–02:00 (Thứ Sáu và thứ Bảy đến 02:30 · Không có ngày nghỉ cố định)",
      "highlight": "Một hỗn hợp đặc biệt từ trái cây sáng tạo nhất định phải thử để cảm nhận bầu không khí của vũ trụ khoa học viễn tưởng"
    },
    "bar-10": {
      "description": "Nhà hàng thử nghiệm đẳng cấp thế giới mang tính biểu tượng nhất của Đài Loan, nơi tạo ra các loại cocktail tinh tế dựa trên 24 tiết khí và sự quyến rũ của trà Đài Loan. Mức độ kết hợp đồ ăn và rượu vang có thể gọi là trải nghiệm đẳng cấp cung điện ở Đài Bắc.",
      "hoursText": "18:00–01:00 (Thứ Hai và thứ Ba mở lúc 21:00 · Mở cửa hằng ngày)",
      "highlight": "Thưởng thức trà mặt trời Đài Loan cùng đồ ăn và rượu vang tinh tế của Pháp"
    },
    "bar-11": {
      "description": "là nhà hàng, quán rượu hiện đại ở Quận Đông do nhiều chuyên gia ẩm thực nổi tiếng cùng xây dựng. Nó được trang bị âm thanh đỉnh cao và bầu không khí sống động và say sưa. Các món khai vị sáng tạo theo phong cách phương Tây và các loại cocktail đặc biệt có chất lượng cao nhất.",
      "hoursText": "19:00–02:00 (Thứ Sáu và thứ Bảy đến 03:00 · Không có ngày nghỉ cố định)",
      "highlight": "Món risotto truffle đặc trưng với cocktail trái cây nguyên bản check-in phải thử"
    },
    "bar-12": {
      "description": "Quán bar Speakeasy cổ điển ở Đài Bắc. Mở cánh cửa bí mật trên bức tường sách trong British Gentleman's Barber Shop, rồi bước vào chiếc ghế sofa da và không gian nhạc jazz say sưa.",
      "hoursText": "19:00–02:00 (Thứ Sáu và thứ Bảy đến 03:00 · Nghỉ thứ Ba)",
      "highlight": "Mở cánh cửa bí mật trên bức tường sách của Gentleman’s Barber Shop và thưởng thức ly cocktail khói cổ điển"
    },
    "bar-13": {
      "description": "là nhà hàng, quán ăn chất lượng cao được đánh giá cao tập trung vào concept ăn uống và nhậu nhẹt. Nó kết hợp hoàn hảo các món ăn Kung Fu xào của Trung Quốc với các loại cocktail hương hoa và trà trái cây. Bầu không khí yên tĩnh và lộng lẫy, mở cửa đến hai hoặc ba giờ sáng.",
      "hoursText": "18:00–02:00 (Thứ Sáu và thứ Bảy đến 03:00 · Không có ngày nghỉ cố định)",
      "highlight": "Cơm rau Ultraman nhất định phải thử với sự kết hợp đặc biệt giữa trà và rượu rực rỡ và hoàn hảo về mặt hình ảnh"
    },
    "bar-14": {
      "description": "Ẩn mình dưới tầng hầm của Đường Nam Quảng Phủ là Quán bar Thử nghiệm Top 50 Châu Á, nơi tập trung vào khoa học hương vị và các thành phần bền vững. Nó cũng ra mắt trải nghiệm thực đơn cocktail tinh tế vào Chủ Nhật.",
      "hoursText": "19:00–01:00 (Nghỉ thứ Ba đầu tiên mỗi tháng)",
      "highlight": "Trải nghiệm sự kết hợp hương vị và sự kết hợp hương vị đặc biệt trong nhiều lớp cấp phòng thí nghiệm"
    },
    "bar-15": {
      "description": "Cửa hàng hàng đầu của Taihu Craft Brewing ở Da’an có hơn 20 chai bia thủ công Đài Loan và bia tươi đồng thương hiệu với số lượng hạn chế, và họ tổ chức tiệc tùng đến 2 giờ sáng vào Thứ Sáu và Thứ Bảy. Đây là địa điểm không thể bỏ qua đối với những người yêu thích bia.",
      "hoursText": "16:00–23:30 (Thứ Sáu và thứ Bảy 12:00–02:00 · Mở cửa hằng ngày)",
      "highlight": "Đặt một dòng bia thủ công phiên bản giới hạn theo mùa kết hợp với burger thịt bò ngon ngọt"
    },
    "bar-16": {
      "description": "là một không gian hiện đại tối giản với màu trắng tinh khiết phá vỡ ấn tượng của một quán bar tối tăm. Nó sử dụng phương pháp chưng cất quay và các loại gia vị địa phương của Đài Loan để tạo ra các loại cocktail hiện đại nhẹ nhàng và chính xác, thích hợp cho những cuộc trò chuyện say sưa.",
      "hoursText": "17:00–01:30 (Thứ Sáu và thứ Bảy đến 02:00 · Không có ngày nghỉ cố định)",
      "highlight": "Hãy thử hỗn hợp đặc biệt mang tính thử nghiệm trong suốt kết hợp hương vani Đài Loan và hương trái cây"
    },
    "bar-17": {
      "description": "Bảo tàng Rượu Whisky Đài Bắc nổi tiếng, tọa lạc tại Jingxiang, Đường Anhe, là nơi lưu giữ hàng trăm loại mạch nha đơn cất và rượu nguyên chất quý hiếm từ nhiều khu vực sản xuất khác nhau, và bầu không khí yên tĩnh, đậm chất gỗ của nó sẽ khiến những người sành rượu nán lại.",
      "hoursText": "19:00–02:00 (Thứ Sáu và thứ Bảy đến 03:00 · Ngày nghỉ không cố định)",
      "highlight": "Yêu cầu người pha chế giới thiệu một loại đồ uống gọn gàng là rượu whisky thùng đơn kiểu Scotland cổ điển cao cấp"
    },
    "bar-18": {
      "description": "Ẩn mình dưới tầng hầm của Cửa hàng rượu Đường Anhe, địa điểm bí mật đơn giản này bày tỏ lòng tôn kính đối với nghề thủ công của Ginza, Nhật Bản, nơi bạn có thể thưởng thức các loại cocktail pha chế theo yêu cầu không chứa cồn và các loại rượu whisky chọn lọc giữa nhạc jazz vinyl ấm áp.",
      "hoursText": "20:00–01:30 (Nghỉ Chủ nhật)",
      "highlight": "Trải nghiệm những ly cocktail cổ điển đá cổ điển được pha chế bằng tay với bộ sưu tập ly đơn Riwei"
    },
    "bar-19": {
      "description": "Quán rượu ấm cúng kiểu cổ điển này nằm ở Đoạn 4, Đường Xinyi được giới pha chế rượu ở Đài Bắc yêu thích. Nó không có danh sách rượu vang tiêu chuẩn hoặc phục vụ đồ ăn. Nó chỉ dựa vào kỹ năng pha chế cổ điển vững chắc và bầu không khí thân thiện và ấm áp để thu hút người hâm mộ.",
      "hoursText": "20:30–02:00 (Ngày nghỉ không cố định · Xem mạng xã hội để biết lịch mới)",
      "highlight": "Chỉ cần cho nhân viên pha chế biết hương vị ưa thích của bạn và thưởng thức những ly cocktail cổ điển theo yêu cầu"
    },
    "bar-20": {
      "description": "là một quán bar chất lượng cao được cải tạo từ một cửa hàng đồ gỗ cũ trên phố Văn Xương. Không gian toát lên cảm giác Zen bằng gỗ ấm áp. Thật giỏi trong việc tạo ra những ly cocktail bất ngờ dựa trên những kỷ niệm trên bàn ăn và khu chợ truyền thống của Đài Loan.",
      "hoursText": "19:00–01:00 (Nghỉ thứ Ba)",
      "highlight": "Chọn từ danh sách rượu vang theo chủ đề nguyên liệu địa phương của Đài Loan và đồ ăn nhẹ của đầu bếp"
    },
    "bar-21": {
      "description": "Taipei Gin Palace được quản lý bởi các chuyên gia rượu gin thủ công. Bức tường rượu ngoạn mục thu thập hàng trăm loại rượu gin thủ công quý hiếm từ nhiều quốc gia khác nhau và hương vị độc quyền được pha chế chính xác theo tông màu thảo dược.",
      "hoursText": "18:00–01:00 (Thứ Sáu và thứ Bảy đến 02:00 · Ngày nghỉ không cố định)",
      "highlight": "Chọn hương vị Gin Tonic độc quyền của bạn từ hàng trăm loại rượu gin"
    },
    "bar-22": {
      "description": "Nằm trên đường Dongfeng, đây là quán bar dành cho người lớn yên tĩnh do một kiến trúc sư bậc thầy điều hành. Nó chuyên về các kỹ thuật pha chế hiện đại như làm trong, lên men và cô đặc giải nén. Rượu có màu sắc trong trẻo nhưng đầy tầng lớp và quyến rũ.",
      "hoursText": "18:00–01:00 (Thứ Sáu và thứ Bảy đến 02:00 · Nghỉ Chủ nhật và thứ Hai)",
      "highlight": "Thưởng thức hỗn hợp đặc biệt hiện đại trong trẻo nhưng vẫn có hương vị sâu sắc"
    },
    "bar-23": {
      "description": "là thương hiệu nhà hàng, nhà hàng nổi tiếng nằm cạnh Ga Tòa nhà Khoa học Công nghệ MRT. Nó thu hút sự chú ý với bức tường rượu cong có trần cao hùng vĩ và các yếu tố phương Đông hiện đại. Phần pha chế và bữa chính đều bắt mắt như nhau.",
      "hoursText": "18:00–02:00 (Thứ Sáu và thứ Bảy đến 03:00 · Không có ngày nghỉ cố định)",
      "highlight": "Thưởng thức đặc sản hình trái tim và mì ống trước bức tường rượu cong cao"
    },
    "bar-24": {
      "description": "Quán Trà Chất Lượng, ẩn mình trong những con hẻm yên tĩnh của Đại học Sư phạm và Phố Qingtian, kết hợp các chiết xuất trà chọn lọc từ khắp Đài Loan vào các loại cocktail. Bầu không khí yên tĩnh và thoải mái, đồng thời trà không cồn cũng được cung cấp.",
      "hoursText": "18:00–01:00 (Thứ Bảy đến 02:00 · Nghỉ thứ Hai)",
      "highlight": "Thưởng thức cocktail ô long rang và trà hoa Đài Loan nguyên bản"
    },
    "ktv-01": {
      "description": "Nằm cạnh ga tàu điện ngầm Zhongxiao Fuxing, đây là địa điểm ca hát đêm mang tính bước ngoặt ở Quận Đông. Nó mở cửa 24 giờ một ngày, có thư viện đầy đủ nhất về các bản hit Trung Quốc và tiêu chuẩn đồ ăn nóng trong phòng riêng là một tiêu chuẩn kinh điển trong ngành.",
      "hoursText": "Mở cửa 24 giờ (Mở cửa quanh năm)",
      "highlight": "Há cảo và mì bò đặc trưng của Qiangui là món nhất định phải thử khi ca hát đêm khuya trong phòng riêng"
    },
    "ktv-02": {
      "description": "nằm trong khu vực cốt lõi của Zhongxiao Dunhua, gần các quán bar và nhà hàng khuya lớn ở Quận Đông. Nó hát đến 7 giờ sáng các ngày trong tuần và mở cửa cả ngày vào cuối tuần để các quầy hàng tiếp tục diễn ra suôn sẻ.",
      "hoursText": "11:00–07:00 (Mở 24 giờ vào cuối tuần · Mở cửa quanh năm)",
      "highlight": "Cơ sở ca hát thâu đêm cách quán bar say rượu quận Đông vài phút đi bộ"
    },
    "ktv-03": {
      "description": "Phòng hát KTV địa phương này chỉ cách Lối ra số 4 của Ga tàu điện ngầm Da'an ba phút đi bộ. Quán có không gian riêng tư, rộng rãi, trang bị âm thanh chắc chắn, thích hợp cho những buổi họp mặt gia đình, bạn bè để ca hát.",
      "hoursText": "Buổi tối cần đặt trước (Gọi 02-2703-0508 để xác nhận giờ mở cửa và ngày nghỉ)",
      "highlight": "Hầm hát bí mật cạnh ga Daan và tụ tập nhóm ca hát nóng bỏng"
    },
    "ktv-04": {
      "description": "là một bốt điện thoại nhà kính độc lập KTV nằm ở Quảng trường thứ hai của Phố ngầm quận phía Đông. Bạn có thể vào địa điểm và bắt đầu hát bất cứ lúc nào mà không cần phải tổ chức theo nhóm. Nó hỗ trợ thanh toán đĩa đơn và theo thời gian, rất lý tưởng để tập hát vào ban đêm.",
      "hoursText": "10:00–23:00 (Không có ngày nghỉ cố định · Theo thông báo của khu mua sắm ngầm)",
      "highlight": "Bạn có thể hát thỏa thích bằng tai nghe phòng thu độc quyền mà không cần phải hòa vào đám đông."
    },
    "ktv-05": {
      "description": "nằm ở giao lộ giữa đường Keelung và đường Linjiang, ngay đối diện chợ đêm Tonghua ở quận Da'an. Sau khi tham quan chợ đêm và mua hết đồ ăn vặt kho, bạn có thể băng qua đường và đi thẳng vào phòng riêng để hát đến tận bình minh.",
      "hoursText": "12:00–06:00 (Thứ Sáu và thứ Bảy đến 08:00 · Mở cửa quanh năm)",
      "highlight": "Sau khi tìm đồ ăn ở chợ đêm Tonghua, bạn có thể băng qua đường trong ba phút để đến phòng riêng hát đêm."
    },
    "ktv-06": {
      "description": "nằm cạnh phía bắc của Đại lộ Citizen ở Quận Da'an và chỉ cách Ga Zhongxiao Fuxing bốn phút đi bộ. Nó có giá cả phải chăng và mở cửa đến 5 hoặc 6 giờ sáng. Đây là một chuỗi cửa hàng nổi tiếng ở quận Đông.",
      "hoursText": "14:00–05:00 (Thứ Sáu và thứ Bảy đến 06:00 · Mở cửa quanh năm)",
      "highlight": "Thanh toán hộp đêm khuya có giá trị CP cao kết hợp với yêu cầu bài hát tương tác trên thiết bị di động"
    },
    "ktv-07": {
      "description": "nằm cạnh phía Da'an của Ga Gongguan Đại học Quốc gia Đài Loan và nằm trong lối đi ngầm của Lối ra số 4 của Ga Tàu điện ngầm Gongguan. Nó hoạt động đến nửa đêm, cho phép học sinh sau giờ học hoặc sau bữa ăn nhẹ nửa đêm có thể thỏa mãn cơn nghiện ca hát của mình bất cứ lúc nào.",
      "hoursText": "10:00–24:00 (Mở cửa quanh năm · Theo thông báo của nhà ga)",
      "highlight": "Phòng hát cách âm đơn và đôi độc lập bắt đầu hát ngay khi bạn ra khỏi ga tàu điện ngầm"
    },
    "ktv-08": {
      "description": "là chuỗi cửa hàng thời trang nổi tiếng KTV hàng đầu gần lõi Xinyi ở phía đông Da'an. Nó có nhiều phòng theo chủ đề cùng đồ ăn và rượu vang tinh tế, đồng thời mở cửa phục vụ ca hát đến 7 giờ sáng.",
      "hoursText": "13:00–07:00 (Mở cửa quanh năm)",
      "highlight": "Hộp âm thanh và ánh sáng phòng tắm riêng với bữa tối muộn và rượu để ca hát"
    }
  },
  "my": {
    "supper-01": {
      "description": "ထိုင်ပေအရှေ့ပိုင်းရှိ လူကြိုက်များသော ညပိုင်းစားသောက်ဆိုင်ပါ။ အမဲခြေသလုံးသား နှပ်ခေါက်ဆွဲနှင့် မီးအေးအေးဖြင့် ချက်ထားသော ကြက်စွပ်ပြုတ်က နာမည်ကြီးသည်။",
      "hoursText": "18:00–04:00 (ပုံသေအပိတ်ရက်မရှိ · တစ်ခါတစ်ရံ 03:30 အထိ)",
      "highlight": "အမဲသားနှင့် အရွတ်ခေါက်ဆွဲကို အခွံခွာထားသော ငရုတ်သီးစိမ်း ကြက်စွပ်ပြုတ်နှင့် တွဲစားကြည့်ပါ။"
    },
    "supper-02": {
      "description": "သည် Yanji လမ်းတွင် နေ့ရောညပါ ဖွင့်လှစ်ထားသော အရည်အသွေးမြင့် တရုတ်ပဲနို့ဆိုင်ဖြစ်သည်။ နေရာလွတ်သည် တောက်ပပြီး သက်တောင့်သက်သာရှိပြီး လတ်လတ်ဆတ်ဆတ်ကြော်ထားသော နှမ်းစေ့အကြွပ်၊ ဖက်ထုပ်ပေါင်းနှင့် ပဲနို့ငန်သောနို့တို့ကို ညဘက်အချိန်မရွေး စားသုံးနိုင်ပါသည်။",
      "hoursText": "၂၄ နာရီဖွင့်သည် (အင်္ဂါနေ့လယ်တွင် ပြုပြင်ထိန်းသိမ်းရန် တစ်ခါတစ်ရံပိတ်သည်)",
      "highlight": "အရသာရှိသော ချိစ်ထမင်းဥကို ဆားငန်သောနို့ပူပူနှင့် ကြက်ဥ"
    },
    "supper-03": {
      "description": "ညဉ့်နက်ပိုင်း စားသောက်ဆိုင်တွင် လက်မှုပညာသည် ခေါက်ဆွဲထုပ်ကို တင်းကျပ်သည့်ဘားတစ်ခုဖြင့် ပေါင်းစပ်ထားသည်။ ကြွယ်ဝပြီး နူးညံ့သိမ်မွေ့သော အဖြူရောင် ကြက်စွပ်ပြုတ်သည် နူးညံ့ပြီး အဆီများသော ကြက်သားကင်ထားသော ဝက်သားဖြင့် တွဲဖက်ထားသည်။ မနက်အစောကြီးအထိ ဖွင့်ထားပြီး နွေးထွေးတဲ့ညမှာ လူတိုင်း အိမ်ပြန်ကြပါတယ်။",
      "hoursText": "19:00–03:00 (သောကြာနှင့် စနေ 04:00 အထိ · တနင်္ဂနွေတွင် တစ်ခါတစ်ရံပိတ်သည်)",
      "highlight": "ဝက်သားကင်ထားသော ထမင်းဘူးနှင့် ထရက်ဖဲလ်ကြက်ဖြူစွပ်ပြုတ် ထုပ်ပိုးထားသော ခေါက်ဆွဲထုပ်"
    },
    "supper-04": {
      "description": "Linjiang Street Tonghua Night Market သည် ဆယ်စုနှစ်များစွာ လက်လွန်သွားခဲ့သော Bib Gourmand အကြံပြုထားသော ဆိုင်တစ်ခုဖြစ်သည်။ တရုတ်ဆေးဖက်ဝင်အပင်များ လျှို့ဝှက်ချက်သည် အငန်ချိုပြီး ဝက်အူချောင်းနှင့် အထူးစပ်သောဆီတို့ဖြင့် ရောစပ်ထားသောကြောင့် ပြီးပြည့်စုံသော ညစာစားပွဲဖြစ်သည်။",
      "hoursText": "17:50–01:30 (အင်္ဂါနေ့ပိတ်သည်)",
      "highlight": "အရသာရှိသော တို့ဟူးခြောက်၊ ဘဲတောင်ပံ၊ ကြက်အူနှင့် ချိုချဉ်စပ်စပ် ပါဝင်ရမည်"
    },
    "supper-05": {
      "description": "1995 ခုနှစ်တွင် စတင်တည်ထောင်ခဲ့ပြီး Tonghua လမ်းရှိ ဒဏ္ဍာရီဆန်သော ညနှောင်းပိုင်း ဟင်းချိုဆိုင်သည် လက်ဆေးသည့် သဘာဝကျောက်စိမ်းနှင့် မြက်ချောဂျယ်လီတို့ကို အခိုင်အမာ ထောက်ခံထားသည်။ Xinyi Anhe ဘားပြီးနောက် လန်းဆန်းမှုအတွက် ပထမဆုံးရွေးချယ်မှုဖြစ်သည်။",
      "hoursText": "12:00–03:00 (တနင်္ဂနွေနေ့ပိတ်သည်)",
      "highlight": "မြက်ခင်းဂျယ်လီသည် မွှေးကြိုင်သော မုန့်လုံးများဖြင့် ရောထားသော ရေခဲနှင့် ရော၍ အရသာအရှိဆုံးဖြစ်သည်။"
    },
    "supper-06": {
      "description": "Taipei ရှိ Fuxing South Road ရှိ ကိုယ်စားလှယ်အများဆုံး ယာဂုနှင့် အရံဟင်းလျာခန်းမကို 2025 ခုနှစ်တွင် တူညီသောလမ်းပေါ်ရှိ တည်နေရာအသစ်သို့ ပြောင်းရွှေ့မည်ဖြစ်သည်။ ၎င်းတွင် ရာနှင့်ချီသော ထိုင်ဝမ်အိမ်တွင်းချက်ပြုတ်ထားသော အရံဟင်းလျာများ ရာနှင့်ချီ၍ အလွန်ကောင်းမွန်သော ပူနွေးသော အာလူးဂျုံယာဂုနှင့် တွဲဖက်ထားသည်။",
      "hoursText": "17:00–06:00 (တနင်္လာနေ့ပိတ်သည်)",
      "highlight": "ရှောက်သီးကြက်ဥနှင့် ဝက်သားပြုတ် အရံဟင်းလျာများဖြင့် အကန့်အသတ်မရှိ ပြန်ဖြည့်နိုင်သော ကန်စွန်းဥဂျုံ"
    },
    "supper-07": {
      "description": "Normal University Night Market တွင် နှစ်ပေါင်း ၄၀ ကြာ ရပ်တည်ခဲ့သော ညနှောင်းပိုင်း သရေစာများ၏ ဒဏ္ဍာရီမှာ ဆီအသစ်များကို နေ့တိုင်း နက်ရှိုင်းစွာ ကြော်ရန်အတွက် အသုံးပြုသည်။ ဒယ်အိုးကို အပူပေးပြီးနောက် ခမ်းနားထည်ဝါသော ကြက်သွန်ဖြူအစိမ်းမှုန့်နှင့် ကိုးထပ်ဘုရားကို ပေါင်းထည့်ပါ။ အနံ့က စွဲလန်းလွန်းလို့ မရပ်နိုင်ဘူး။",
      "hoursText": "12:00–00:30 (ပုံသေအပိတ်ရက်မရှိ)",
      "highlight": "ကြက်သွန်ဖြူအရသာ အမဲသားဆား ကြွပ်ကြွပ်ကြက်ဥကြော် နှင့် တို့ဟူး"
    },
    "supper-08": {
      "description": "NTU Wenzhou ၏တိတ်ဆိတ်သောလမ်းကြားများတွင်ဝှက်ထားသော Jiyou ညနှောင်းပိုင်း Canteen ဖြစ်သည်။ အလင်းရောင်က နွေးနွေးထွေးထွေးရှိပြီး နံရံမှာ ကာတွန်းတွေရှိတယ်။ စားဖိုမှူးသည် နေ့စဥ်ပါဝင်ပစ္စည်းများအပေါ် အခြေခံ၍ လက်ဖြင့်ချက်ထားသော ဟင်းပွဲများ၏ စေတနာအပြည့်ဖြင့် ဆောင်ရွက်ပေးပါသည်။",
      "hoursText": "15:00–02:00 (ပုံသေအပိတ်ရက်မရှိ)",
      "highlight": "စားဖိုမှူး၏ အကန့်အသတ်ရှိသော ပူပူနွေးနွေး အစားအစာအစုံနှင့် လက်လုပ်အချိုပွဲများသည် တစ်နေ့တာ၏ မီနူးမပါဝင်ပါ။"
    },
    "supper-09": {
      "description": "အိပ်မပျော်သောညသည် အရှေ့ပိုင်းခရိုင်ရှိ အချိန်အလေးစားဆုံး ဟောင်ကောင်စတိုင်လက်ဖက်ရည်ဆိုင်ဖြစ်သည်။ ၎င်းသည် လတ်လတ်ဆတ်ဆတ် ပြုတ်ထားသော siomai၊ ပုဇွန်ထမင်းလိပ်များနှင့် ပူပြင်းသော ကန်တုံဂျုံယာဂုတို့ကို တစ်နေ့တာလုံး ဆောင်ရွက်ပေးပါသည်။ ညလယ်ခေါင်မှာ လက်ဖက်ရည်သောက်ဖို့ ဘယ်တော့မှ မပိတ်ဘူး။",
      "hoursText": "၂၄ နာရီဖွင့်သည် (တစ်နှစ်ပတ်လုံးဖွင့်သည်)",
      "highlight": "မဖြစ်မနေမှာယူရမည့် ရွှေသဲနုန်းပေါင်မုန့်၊ ပုဇွန်တိုဟူးလိပ် နှင့် ရှောက်သီးမုန်လာဥ ကိတ်မုန့် ညသန်းခေါင်အချိန်။"
    },
    "supper-10": {
      "description": "ဤအလွန်ရေပန်းစားသော တံကျင်ကြိုးကွင်းဆက်သည် Zhongxiao Fuxing ဘူတာနှင့် ငွေရှင်းစာရင်း၏ဘေးတွင်ရှိသည်။ လတ်လတ်ဆတ်ဆတ်ကင်ပြီး အကြော်မဟုတ်သော ချက်ပြုတ်နည်းများဖြင့် ထူးခြားချိုမြိန်သော တရုတ်အသားကင်ခေါက်ဆွဲ ပါရှိပါသည်။ ကြေးပြားတစ်ချပ်ကို လိုချင်တာကို ဖြည့်ဆည်းပေးဖို့ အသားစားလို့ရပါတယ်။",
      "hoursText": "16:30–01:00 (သောကြာမှ တနင်္ဂနွေအထိ 15:30 တွင်ဖွင့်သည် · နေ့စဉ်ဖွင့်သည်)",
      "highlight": "စမ်းသုံးကြည့်သင့်တဲ့ လျှို့ဝှက်ချက်ကတော့ တရုတ်ကြက်ကြော်အသားကင်၊ ချိုချဉ်စပ်စပ်နဲ့ ဘေကွန်နဲ့ ကြက်သွန်စိမ်းကြော်"
    },
    "supper-11": {
      "description": "Yanji ၏လမ်းများပေါ်ရှိ အလွန်စျေးသက်သာသော မီးသွေးတုံး izakaya ။ နာရီအတော်ကြာအောင် ချက်ထားတဲ့ ထူးခြားတဲ့ လျှို့ဝှက်ဆော့စ်နဲ့ ကာရမဲလ်ရနံ့တွေ အပြည့်နဲ့ ပေါင်းထားပါတယ်။ ဘီယာအေးနဲ့တွဲစားရင် ညကြောင်တွေကြားမှာ ရေပန်းအစားဆုံးပါ။",
      "hoursText": "18:00–01:30 (ပုံသေအပိတ်ရက်မရှိ)",
      "highlight": "လျှို့ဝှက်ဆော့စ်နှင့် ခရမ်းချဉ်သီး၊ ငါးပါးစေ့ကင် နှင့် ဘီယာကြမ်း၊"
    },
    "supper-12": {
      "description": "ရာစုနှစ်တစ်ဝက်ကျော် Tonghua Night Market မှ အမွေဆက်ခံခဲ့သော ရှေးခေတ်ဆန်ခေါက်ဆွဲပြုတ်သည် အရှေ့ခရိုင်ရှိ အထင်ကရစတိုးဆိုင်သို့ ဝင်ရောက်လာခဲ့သည်။ နို့ဖြူနှင့် ကြွယ်ဝသော အရိုးစွပ်ပြုတ်ကို နွေဦးထူထူ ဆန်ခေါက်ဆွဲနှင့် အဖြူအမည်း ဖြတ်တောက်မှု အမျိုးမျိုးဖြင့် ကျွေးသည်။ နှလုံးသားက နွေးထွေးပြီး မနက် ၂ နာရီအထိ ဖွင့်ပါတယ်။",
      "hoursText": "11:30–02:00 (ပုံသေအပိတ်ရက်မရှိ)",
      "highlight": "လတ်လတ်ဆတ်ဆတ် ဝက်သားပြုတ်ကြော် နှင့် ရှေးခေတ် တို့ဟူးကြော်တို့ နှင့် အရသာရှိသော ထမင်းထူခေါက်ဆွဲပြုတ်"
    },
    "supper-13": {
      "description": "ယခုခေတ်စားနေသော ညနှောင်းပိုင်း ခေါက်ဆွဲဆိုင်သည် Anhe Road ၏ ဘားများနှင့် လမ်းကြားများတွင် ဝှက်ထားသော တိုင်ပေအမဲသားခေါက်ဆွဲပွဲတော်တွင် ရွှေတံဆိပ်ရရှိခဲ့သည်။ အမဲသားပြုတ် ခေါက်ဆွဲ နှင့် ဘဲသွေး စပ်စပ် သည် မနက် လေးနာရီ တိုင် အောင် ရောင်းသည် ။",
      "hoursText": "17:30–04:00 (နောက်ဆုံးမှာယူချိန် 03:00 · အပိတ်ရက် မသတ်မှတ်ထားပါ)",
      "highlight": "Signature Xiaohun ချဉ်စပ် ဘဲသွေး တို့ဟူးနှင့် အမဲသားပြုတ်"
    },
    "supper-14": {
      "description": "ဤနာမည်ကြီး စားသောက်ဆိုင်သည် ထိုင်ပေ၏ ဂန္တဝင်နိုက်ကလပ် ဝန်ထမ်းများ၏ ညဥ့်နက်အဆာပြေ မုန့်များမှ ဆင်းသက်လာပြီး အမဲသားခေါက်ဆွဲပွဲတော်တွင် ချန်ပီယံဆု ရရှိခဲ့သည်။ ဟင်းချိုသည် ခရမ်းချဉ်သီးနှင့် ကြွယ်ဝပြီး ချိုသည်။ စပ်စပ်ကြော်ထားတဲ့ ကြက်တောင်ပံတွေကိုတောင် စားချင်သူတွေအတွက် စမ်းကြည့်သင့်ပါတယ်။",
      "hoursText": "17:30–02:00 (တနင်္လာနှင့် အင်္ဂါနေ့ပိတ်သည်)",
      "highlight": "အမှတ်အသားစပ်ထားသော ကြက်တောင်ပံကြော်နှင့် အမဲသားပြုတ်ထားသော အမဲသားကြမ်းခေါက်ဆွဲ ချန်ပီယံ"
    },
    "supper-15": {
      "description": "သည် MRT Daan ဘူတာ၏ လမ်းကြားရှိ နာမည်ကျော် ထိုင်ဝမ် အိုင်ဇာကာယာ ၏ ခေတ်မီသော ခေတ်မီ အိုင်ဇကာယာ ဖြစ်သည်။ ၎င်းသည် တီထွင်ဖန်တီးထားသော ပူပူနွေးနွေး အကင်အစားအစာနှင့် စစ်တပ်ရွာခေါက်ဆွဲကို လိမ္မာပါးနပ်စွာ ပေါင်းစပ်ထားသည်။ မနက် 2 နာရီအထိ ဖွင့်လှစ်ထားပြီး ညစာ နှင့် အဖျော်ယမကာများအတွက် သင့်တော်ပါသည်။",
      "hoursText": "18:00–02:00 (ပုံသေအပိတ်ရက်မရှိ)",
      "highlight": "သီးသန့်အိမ်ရှိ ငရုတ်ကောင်းခေါက်ဆွဲ၊ ဆားနှင့် ငရုတ်ကောင်း ဝက်သားဝမ်းနှင့် ရှောက်သီးကြက်ဥ တို့ဟူးကြီးကို စမ်းကြည့်ရပါမည်။"
    },
    "supper-16": {
      "description": "သည် သိပ္ပံနှင့်နည်းပညာအဆောက်အအုံဘူတာဘေးတွင် ဆယ်စုနှစ်များစွာကြာလည်ပတ်ခဲ့သော ရိုးရာ 24 နာရီ ပဲနို့ဆိုင်ဖြစ်သည်။ ညသန်းခေါင် သရေစာစားချိန်အတွင်း နှမ်းဥပန်ကိတ်နှင့် ပဲနို့ပူပူတစ်ခွက်သောက်ရန် ညမှပြန်လာသော ရုံးဝန်ထမ်းများနှင့် ကျောင်းသားများကို သင်အမြဲတွေ့နိုင်သည်။",
      "hoursText": "၂၄ နာရီဖွင့်သည် (တစ်နှစ်ပတ်လုံးဖွင့်သည်)",
      "highlight": "လတ်လတ်ဆတ်ဆတ် လက်လုပ် ကြော်ထားသော ပဲပင်ပေါက် ကြက်ဥပန်ကိတ်၏ ဝှက်ထားသောဗားရှင်း"
    },
    "supper-17": {
      "description": "သည် Normal University Night Market တွင် ရှေးပုံစံအပူပေးထားသော အစားအစာများကို ကိုယ်စားလှယ်အဖြစ်ဆုံးဖြစ်သည်။ ၎င်းတွင် ပါဝင်ပစ္စည်းများနှင့် ကြွယ်ဝသောရွေးချယ်မှုရှိသောတောင်တန်းတစ်ခုရှိသည်။ ပူနွေးသော်လည်း အငန်ရှိသော တရုတ်ဆေးဖက်ဝင်အပင်များ marinade သည် ဝက်အူချောင်းနှင့် ပူပူနွေးနွေးဆော့စ်ဖြင့် တွဲဖက်ထားသော ဟင်းပွဲသည် အမှတ်တရဖြစ်သည်။",
      "hoursText": "11:30–00:30 (တနင်္လာနေ့ပိတ်သည်)",
      "highlight": "ပြုတ်မင်းသားခေါက်ဆွဲ၊ အရည်ရွှမ်းသောပဲပုပ်ခြောက်နှင့် ဘဲသွေးပျော့တို့ကို မှာယူရမည်"
    },
    "supper-18": {
      "description": "ချောင်ကျိုးလမ်းရှိ ဤရှိုးဝါစတိုင် ကော်ဖီဆိုင်သည် ဂျပန်ဒရာမာဘားတစ်ခုနှင့်တူသည်။ မီးရောင်မှိန်မှိန်နှင့် burgundy ကုလားကာများပါရှိပြီး နံနက်တစ်နာရီအထိ ကော်ဖီအထူးပြုလုပ်ချက်များနှင့် ကာရမဲလ်ပူတင်းများကို ဆောင်ရွက်ပေးပါသည်။",
      "hoursText": "13:00–01:00 (ပုံသေအပိတ်ရက်မရှိ)",
      "highlight": "Bittersweet Showa Creme Brulee နှင့် Whisky Coffee အထူးကို စမ်းကြည့်ရပါမည်။"
    },
    "bar-01": {
      "description": "သည် ကမ္ဘာ့ထိပ်တန်း bartending champion မှ စီမံခန့်ခွဲသည့် အရည်အသွေးဘားတစ်ခုဖြစ်သည်။ အိမ်ရှေ့ခန်းသည် တောက်ပပြီး ခေတ်မီပြီး အတွင်းဘားသည် ငြိမ်သက်ပြီး သီးသန့်ဖြစ်သည်။ ထိုင်ဝမ်မှ မြင့်မားသော တောင်လက်ဖက်ရည်၊ ဟင်းသီးဟင်းရွက်နှင့် သစ်သီးဝလံများကို နူးညံ့သောဝိုင်အဖြစ်သို့ ပြောင်းလဲခြင်းသည် ကောင်းမွန်ပါသည်။",
      "hoursText": "18:00–01:00 (သောကြာနှင့် စနေ 02:00 အထိ · ပုံသေအပိတ်ရက်မရှိ)",
      "highlight": "ထိုင်ဝမ် oolong လက်ဖက်ရည်ကော့တေး နှင့် ထရက်ဖဲလ်ကြော်"
    },
    "bar-02": {
      "description": "သည် အာရှ၏ ပထမဆုံးသော ကျစ်ကျစ်ကျစ်သော ကော့တေးစတိုင် စားသောက်ဆိုင်ဖြစ်ပြီး အရသာရှိသော ဝန်ဆောင်မှုများနှင့် လုံးဝအချုပ်အခြာမရှိသော လမ်းဘေး အရက်သောက်သည့် လေထုကို ပံ့ပိုးပေးပါသည်။ အတွင်းကျကျ သောက်သုံးရန် ဒုတိယထပ်တွင် စမ်းသပ်ခုံတစ်ခုလည်း ရှိသည်။",
      "hoursText": "18:00–01:00 (ဒုတိယထပ် သောကြာနှင့် စနေ 02:00 အထိဖွင့်သည် · ပုံသေအပိတ်ရက်မရှိ)",
      "highlight": "အသစ်ရေးဆွဲထားသော Oolong tea Collins နှင့် နေ့စဉ်ရွေးချယ်ထားသော ကော့တေးများ"
    },
    "bar-03": {
      "description": "နက်မှောင်သော သစ်ကြားသီးသစ်သားနှင့် နွေးထွေးသော အဝါရောင်အလင်းရောင်တို့သည် လန်ဒန်လူကြီးလူကောင်းစားဖိုဆောင်၏ လေထုကို ရောယှက်နေသည်။ classic နှင့် original bartending ၏ စံနှုန်းသည် အလွန်မြင့်မားရုံသာမက ညနှောင်းပိုင်း ပူပူနွေးနွေး အစားအစာများကိုလည်း စားသောက်ဆိုင် အရည်အသွေး အရသာရှိသော အရသာများအဖြစ် စားသောက်ဆိုင်များက ချီးကျူးကြသည်။",
      "hoursText": "19:00–04:00 (တနင်္လာနေ့ပိတ်သည်)",
      "highlight": "လက်ဖက်ရည်ရောစပ်ထားသော မီးသွေးအမဲသားအမြှေးကင်ကို မှာယူရပါမည်။"
    },
    "bar-04": {
      "description": "သည် Tonghua စီးပွားရေးခရိုင်၏ တိတ်ဆိတ်သောလမ်းကြားတွင် လျှို့ဝှက်ဆန်းကြယ်သော မြေအောက်ဘားတစ်ခုဖြစ်သည်။ လျှို့ဝှက်တံခါးကိုဖွင့်ရန် မီးအချက်ပေးသံကို နှိပ်ရပါမည်။ ရနံ့သည် သင့်အား အဖျော်ယမကာများမှာယူရန် လမ်းညွှန်ပေးကာ ထုံးတမ်းစဉ်လာကို အပြည့်အဝရရှိစေပါသည်။",
      "hoursText": "18:30–02:00 (သောကြာနှင့် စနေ 03:00 အထိ · တနင်္လာနေ့ပိတ်သည်)",
      "highlight": "လျှို့ဝှက်တံခါးကိုသော့ဖွင့်ပြီး ရနံ့ချောင်းရွေးချယ်မှုကို ခံစားရန် မီးအချက်ပေးခေါင်းလောင်းကို နှိပ်ပါ။"
    },
    "bar-05": {
      "description": "၎င်းသည် Daan ဘူတာအနီးရှိ လူသိများသော bartending အဖွဲ့မှ လက်ရာတစ်ခုဖြစ်သည်။ ထိုင်ဝမ်၏ သစ်တောအသီးအနှံများနှင့် ရေရှည်တည်တံ့သော ပါဝင်ပစ္စည်းများဖြင့် မှုတ်သွင်းထားသောကြောင့် ဘားတင်ဒါများသည် သင့်စိတ်ခံစားချက်နှင့် ချိုချဉ်အရသာများကို အခြေခံ၍ သီးသန့်အကြံပြုချက်များကို ဖန်တီးနိုင်သည်။",
      "hoursText": "18:00–01:00 (သောကြာနှင့် စနေ 02:00 အထိ · တနင်္ဂနွေနေ့ပိတ်သည်)",
      "highlight": "သစ်သားအရသာရှိသော ကော့တေးများနှင့် စားဖိုမှူးလုပ်သော အထူးရောစပ်မှုကို ခံစားလိုက်ပါ။"
    },
    "bar-06": {
      "description": "တိုင်ပေတွင် နှစ်ပေါင်း 30 နီးပါး ကြာမြင့်စွာ ရပ်တည်ခဲ့သော ဂန္တဝင် မြေအောက်ရော့ခ် ဘားသည် ဆယ်နာရီ နောက်ပိုင်းတွင် တံခါးဖွင့်သည်။ ၎င်း၏ အခမဲ့ တားမြစ်ပိတ်ပင်ထားသော ဂီတရွေးချယ်မှုနှင့် တတ်နိုင်သော အရက်စျေးနှုန်းများသည် တစ်ညလုံး စုရုံးရန် မရေမတွက်နိုင်သော ဖန်တီးရှင်များကို ဆွဲဆောင်ထားသည်။",
      "hoursText": "22:00–04:00 (တစ်နှစ်ပတ်လုံးဖွင့်သည်)",
      "highlight": "ဂန္ထဝင်အင်ဒီရော့ခ်အသံများအတွက် စျေးနှုန်းသက်သာသော ကော့တေးများနှင့် ဘီယာကြမ်းများကို ခံစားလိုက်ပါ။"
    },
    "bar-07": {
      "description": "ခမ်းနားသောဥရောပစတိုင် အလှပြင်ဆိုင်ဘားတစ်ခု Yongkang စီးပွားရေးခရိုင်ရှိ Jinhua လမ်းတွင် ဝှက်ထားသည်။ ၎င်းသည် Tieguanyin ၏ရနံ့၊ Jinxuan လက်ဖက်ရည်နှင့် အချိုပွဲပုံများကို ဝိုင်အဖြစ်ပေါင်းစပ်ရာတွင် အထူးပြုပြီး ညဥ့်နက်ပိုင်း လက်လုပ်ဟင်းလျာများကို ပံ့ပိုးပေးပါသည်။",
      "hoursText": "18:30–01:30 (သောကြာနှင့် စနေ 02:00 အထိ · ပုံသေအပိတ်ရက်မရှိ)",
      "highlight": "Tieguanyin Negroni သည် ကြွပ်ရွပြီး အရည်ရွှမ်းသော ရေခဲပန်းပွင့် ဖက်ထုပ်ကြော်ဖြင့် တည်ခင်းသည်"
    },
    "bar-08": {
      "description": "သည် NTU Xinsheng South Road ၏ဘေးတွင်ရှိသော တက်ကြွသောညဥ့်နက်ပိုင်းဘားတစ်ခုဖြစ်သည်။ ၎င်းတွင် ပရော်ဖက်ရှင်နယ် အီလက်ထရွန်နစ် ဒုံးပျံစက်နှင့် သက်တောင့်သက်သာရှိသော ဘားထိုင်ခုံများ တပ်ဆင်ထားသည်။ မနက် 9:30 မှ 3:00 ထိ ဖွင့်ထားသောကြောင့် သူငယ်ချင်းများ အချင်းချင်း ရန်ဖြစ်၊ သောက်ရန် သင့်တော်ပါသည်။",
      "hoursText": "21:30–03:00 (တနင်္လာနေ့ပိတ်သည်)",
      "highlight": "လန်းဆန်းသော သစ်သီးများ အထူးအရသာဖြင့် အီလက်ထရွန်းနစ် လှံတံစက်၏ စိန်ခေါ်မှု"
    },
    "bar-09": {
      "description": "သည် အာရှ၏ ထိပ်တန်း 50 စာရင်းတွင် စာရင်းသွင်းခံထားရသော အနာဂါတ်အာကာသဆေးတောင့်ဘားတစ်ခုဖြစ်သည်။ Avant-garde ဝိုင်စာရင်းကို အလိုအလျောက် သတ္တုပေါက်နောက်တွင် ဝှက်ထားသည်။ ၎င်းသည် အံ့သြဖွယ်အရသာများကို ဖန်တီးရန် အာရုံခံစနစ်ရှင်းလင်းမှုနှင့် ထိုင်ဝမ်သစ်သီးများကို အသုံးပြုသည်။",
      "hoursText": "20:00–02:00 (သောကြာနှင့် စနေ 02:30 အထိ · ပုံသေအပိတ်ရက်မရှိ)",
      "highlight": "သိပ္ပံပညာစကြာဝဠာ၏လေထုကို ခံစားနိုင်ရန် တီထွင်ဖန်တီးမှုရှင်းလင်းချက်အသီးသီး အထူးရောစပ်မှု"
    },
    "bar-10": {
      "description": "ထိုင်ဝမ်၏ အထင်ရှားဆုံး ကမ္ဘာ့အဆင့်မီ စမ်းသပ်စားသောက်ဆိုင်၊ ၎င်းသည် နေရောင်ခြည် သတ်မှတ်ချက် နှစ်ဆယ့်လေးခုနှင့် ထိုင်ဝမ်လက်ဖက်ရည်၏ ကျက်သရေကို အခြေခံ၍ လက်ရာမြောက်သော ကော့တေးများကို ဖန်တီးသည်။ အစားအစာနှင့် ဝိုင်တွဲစပ်မှုအဆင့်သည် ထိုင်ပေရှိနန်းတော်အဆင့် အတွေ့အကြုံဟု ခေါ်နိုင်သည်။",
      "hoursText": "18:00–01:00 (တနင်္လာနှင့် အင်္ဂါ 21:00 တွင်ဖွင့်သည် · နေ့စဉ်ဖွင့်သည်)",
      "highlight": "ထိုင်ဝမ်နေရောင်ခြည်သုံး လက်ဖက်ရည်ဖျော်စပ်ပြီး လက်ရာမြောက်သော ပြင်သစ်အစားအစာနှင့် ဝိုင်ကို ခံစားလိုက်ပါ။"
    },
    "bar-11": {
      "description": "သည် အရှေ့ခရိုင်ရှိ ခေတ်မီစားသောက်ဆိုင်နှင့် စားသောက်ဆိုင်ဖြစ်ပြီး ကျော်ကြားသော အစားအသောက်ကျွမ်းကျင်ပညာရှင်များစွာဖြင့် ပူးပေါင်းတည်ဆောက်ထားသည်။ ၎င်းတွင် ထိပ်တန်းအသံနှင့် သက်ဝင်လှုပ်ရှားပြီး ထိတ်လန့်ဖွယ်ကောင်းသော လေထုကို တပ်ဆင်ထားသည်။ တီထွင်ဖန်တီးထားသော အနောက်တိုင်းစတိုင် အမြည်းနှင့် အထူးကော့တေးများသည် အရည်အသွေးအမြင့်ဆုံးဖြစ်သည်။",
      "hoursText": "19:00–02:00 (သောကြာနှင့် စနေ 03:00 အထိ · ပုံသေအပိတ်ရက်မရှိ)",
      "highlight": "မမြည်းစမ်းဘဲ အရသာရှိသော အရသာရှိသော အရသာရှိသော မူရင်း ကော့တေးနှင့် သစ်သီးထရက်ဖဲလ် ရီဆိုတို"
    },
    "bar-12": {
      "description": "ထိုင်ပေရှိ ဂန္တဝင် Speakeasy ဘား။ British Gentleman's Barber Shop ရှိ စာအုပ်နံရံရှိ လျှို့ဝှက်တံခါးကိုဖွင့်ပါ၊ ထို့နောက် သားရေဆိုဖာနှင့် သပ်ရပ်သော jazz space ထဲသို့ လှမ်းဝင်ပါ။",
      "hoursText": "19:00–02:00 (သောကြာနှင့် စနေ 03:00 အထိ · အင်္ဂါနေ့ပိတ်သည်)",
      "highlight": "Gentleman's Barber Shop စာအုပ်နံရံရှိ လျှို့ဝှက်တံခါးကိုဖွင့်ပြီး ဂန္တဝင်မီးခိုးငွေ့ကော့တေးကို ခံစားလိုက်ပါ။"
    },
    "bar-13": {
      "description": "သည် အရက်သောက်ခြင်း သဘောတရားကို အာရုံစိုက်သည့် အဆင့်သတ်မှတ်ထားသော အရည်အသွေးမြင့် စားသောက်ဆိုင်နှင့် စားသောက်ဆိုင်တစ်ခုဖြစ်သည်။ ၎င်းသည် ပန်းနှင့် သစ်သီးလက်ဖက်ရည်အရသာ ကော့တေးများဖြင့် မွှေထားသော Kung Fu တရုတ်ဟင်းလျာများကို ချောမွေ့စွာ ပေါင်းစပ်ထားသည်။ လေထုက သာယာပြီး သာယာပြီး မနက် ၂ နာရီ မှ ၃ နာရီအထိ ဖွင့်ပါတယ်။",
      "hoursText": "18:00–02:00 (သောကြာနှင့် စနေ 03:00 အထိ · ပုံသေအပိတ်ရက်မရှိ)",
      "highlight": "အမြင်အာရုံစုံလင်ပြီး အရသာရှိသော လက်ဖက်ရည်နှင့် ဝိုင်အထူးရောစပ်ထားသော Ultraman ဟင်းရွက်ထမင်း။"
    },
    "bar-14": {
      "description": "ကွမ်ဖူတောင်လမ်း၏ မြေအောက်ခန်းတွင် ဝှက်ထားသော အရသာသိပ္ပံနှင့် ရေရှည်တည်တံ့သော ပါဝင်ပစ္စည်းများကို အာရုံစိုက်ထားသည့် အာရှ၏ ထိပ်တန်း စမ်းသပ်ဘား 50 ဘားဖြစ်သည်။ ၎င်းသည် တနင်္ဂနွေနေ့များတွင် ခမ်းနားသော ကော့တေးအစုံမီနူး အတွေ့အကြုံကိုလည်း ပေးသည်။",
      "hoursText": "19:00–01:00 (လစဉ် ပထမအင်္ဂါနေ့ပိတ်သည်)",
      "highlight": "ဓာတ်ခွဲခန်းအဆင့် အလွှာပေါင်းစုံ ရှင်းလင်းချက် အထူးရောစပ်ခြင်းနှင့် အရသာတွဲစပ်ခြင်း အတွေ့အကြုံကို ခံစားပါ။"
    },
    "bar-15": {
      "description": "Da'an ရှိ Taihu Craft Brewing ၏ အထင်ကရစတိုးဆိုင်တွင် ထိုင်ဝမ် လက်မှုဘီယာ ပုလင်း 20 ကျော်နှင့် ကန့်သတ်တွဲဖက်တံဆိပ်ကြမ်းဘီယာများ ရှိပြီး သောကြာနေ့နှင့် စနေနေ့များတွင် နံနက် 2 နာရီအထိ ပါတီပွဲများကျင်းပကြသည်။ ဘီယာကြိုက်သူများအတွက် လည်ပတ်သင့်သည့် မှတ်တိုင်တစ်ခုဖြစ်သည်။",
      "hoursText": "16:00–23:30 (သောကြာနှင့် စနေ 12:00–02:00 · နေ့စဉ်ဖွင့်သည်)",
      "highlight": "အရည်ရွှမ်းသော အမဲသားဘာဂါနှင့် တွဲဖက်ပြီး ရာသီအလိုက် ကန့်သတ်ထုတ်လုပ်ထားသော လက်မှုဘီယာတစ်လိုင်းကို မှာယူပါ"
    },
    "bar-16": {
      "description": "သည် အနက်ရောင်ဘားတစ်ခု၏ ခံစားချက်ကို ချိုးဖျက်နိုင်သော သန့်စင်သော အဖြူရောင် သေးငယ်သော ခေတ်မီနေရာတစ်ခုဖြစ်သည်။ ၎င်းသည် rotary ပေါင်းခံခြင်း နှင့် ထိုင်ဝမ်ဒေသထွက် ဟင်းခတ်အမွှေးအကြိုင်များကို အသုံးပြု၍ ပေါ့ပါးပြီး တိကျသော ခေတ်မီကော့တေးများကို ဒီဇိုင်းထုတ်ကာ တင်းကျပ်သော စကားဝိုင်းများအတွက် သင့်လျော်သည်။",
      "hoursText": "17:00–01:30 (သောကြာနှင့် စနေ 02:00 အထိ · ပုံသေအပိတ်ရက်မရှိ)",
      "highlight": "ထိုင်ဝမ် vanilla နှင့် သစ်သီးရနံ့များ ပေါင်းစပ်ထားသည့် ပွင့်လင်းမြင်သာသော စမ်းသပ်မှု အထူးအရောအနှောကို စမ်းသုံးကြည့်ပါ။"
    },
    "bar-17": {
      "description": "Jingxiang၊ Anhe Road တွင်တည်ရှိသော နာမည်ကျော် Taipei Whisky Museum သည် ထုတ်လုပ်မှုနယ်ပယ်အသီးသီးမှ ရှားပါးသော malt နှင့် ရှားပါးမူရင်းအရက်ရာပေါင်းများစွာကို တည်ရှိပြီး ၎င်း၏အေးဆေးပြီး သစ်တောပြုန်းတီးသောလေထုသည် စူးစမ်းလေ့လာသူများကို တုံ့ဆိုင်းသွားစေမည်ဖြစ်သည်။",
      "hoursText": "19:00–02:00 (သောကြာနှင့် စနေ 03:00 အထိ · အပိတ်ရက် မသတ်မှတ်ထားပါ)",
      "highlight": "သပ်ရပ်သော စကော့တလန်တစ်စည်တည်းသော ဝီစကီကို သပ်ရပ်သောအဖျော်ယမကာကို အကြံပြုရန် ဘားသမားကိုမေးပါ။"
    },
    "bar-18": {
      "description": "Anhe Road Liquor Store ၏ မြေအောက်ခန်းတွင် ဝှက်ထားသော ဤအရေးပါသောလျှို့ဝှက်နေရာသည် နွေးထွေးသောဗီနိုင်းဂျက်ဇ်ကြားတွင် အရက်ကင်းစင်သော စိတ်ကြိုက်ဖန်တီးထားသော ကော့တေးများနှင့် ရွေးချယ်ထားသော ဝီစကီများကို ခံစားနိုင်သည့် Ginza၊ Japan ၏ လက်မှုပညာကို ဂုဏ်ပြုပါသည်။",
      "hoursText": "20:00–01:30 (တနင်္ဂနွေနေ့ပိတ်သည်)",
      "highlight": "Riwei တစ်ခုတည်း ခွက်များ စုစည်းမှုဖြင့် လက်ဖြတ်ထားသော ရေခဲပြင်ဟောင်း ဂန္ထဝင် ကော့တေးများကို ခံစားလိုက်ပါ။"
    },
    "bar-19": {
      "description": "အပိုင်း 4၊ Xinyi လမ်းရှိ ဤရှေးဟောင်းကျောင်းမှ ဇိမ်ခံဘစ်စထရိုကို ထိုင်ပေ၏ အဖျော်ယမကာအဝိုင်းများက နှစ်သက်ကြသည်။ ၎င်းတွင် စံဝိုင်စာရင်း သို့မဟုတ် အစားအသောက်ကို ဆောင်ရွက်ပေးခြင်းမရှိပါ။ ၎င်းသည် ၎င်း၏ ခိုင်မာသော ဂန္ထဝင် ဘားတီးမှုစွမ်းရည်နှင့် ပရိသတ်များကို ဆွဲဆောင်ရန်အတွက် ဖော်ရွေပြီး နွေးထွေးသော လေထုပေါ်တွင်သာ မှီခိုနေပါသည်။",
      "hoursText": "20:30–02:00 (အပိတ်ရက် မသတ်မှတ်ထားပါ · နောက်ဆုံးအခြေအနေကို လူမှုကွန်ရက်တွင် စစ်ဆေးပါ)",
      "highlight": "ဘားသမားကို သင့်အရသာအကြိုက်ကို ပြောပြပြီး စိတ်ကြိုက်ဂန္ထဝင်ကော့တေးများကို ခံစားလိုက်ပါ။"
    },
    "bar-20": {
      "description": "သည် Wenchang လမ်းရှိ သစ်သားဆိုင်ဟောင်းမှ ပြန်လည်ပြုပြင်ထားသော အရည်အသွေးမြင့်ဘားတစ်ခုဖြစ်သည်။ နေရာလွတ်သည် နွေးထွေးသော သစ်သားဇင် ခံစားမှုကို ပေးသည်။ ထိုင်ဝမ်၏ ရိုးရာစျေးကွက်နှင့် စားပွဲအမှတ်တရများကို အခြေခံ၍ အံ့အားသင့်စရာ ကော့တေးများကို ဖန်တီးခြင်းသည် ကောင်းမွန်ပါသည်။",
      "hoursText": "19:00–01:00 (အင်္ဂါနေ့ပိတ်သည်)",
      "highlight": "ထိုင်ဝမ်၏ဒေသခံပါဝင်ပစ္စည်းများ-ပုံစံစပျစ်ရည်စာရင်းနှင့် စားဖိုမှူး၏အစာများမှ ရွေးချယ်ပါ။"
    },
    "bar-21": {
      "description": "Taipei Gin Palace ကို လက်မှုပညာ ဂျင်ကျွမ်းကျင်ပညာရှင်များက စီမံခန့်ခွဲသည်။ ကြီးကျယ်ခမ်းနားသောဝိုင်နံရံတွင် နိုင်ငံအသီးသီးမှ ရှားပါးလက်လုပ်ဂျင်း ရာပေါင်းများစွာကို စုဆောင်းထားပြီး သီးသန့်အရသာကို ဆေးဖက်ဝင်အပင်များအလိုက် တိကျစွာပြင်ဆင်ထားသည်။",
      "hoursText": "18:00–01:00 (သောကြာနှင့် စနေ 02:00 အထိ · အပိတ်ရက် မသတ်မှတ်ထားပါ)",
      "highlight": "ရာနှင့်ချီသော ဂျင်နံရံများမှ သင်၏သီးသန့် Gin Tonic အရသာကို ရွေးချယ်ပါ။"
    },
    "bar-22": {
      "description": "Dongfeng Street တွင်တည်ရှိပြီး ဤသည်မာစတာဗိသုကာပညာရှင်မှလုပ်ဆောင်သောငြိမ်သက်သောလူကြီးဘားတစ်ခုဖြစ်သည်။ ၎င်းသည် ရှင်းလင်းချက်၊ အချဉ်ဖောက်ခြင်းနှင့် နှိမ့်ချခြင်း အာရုံစူးစိုက်မှုကဲ့သို့သော ခေတ်မီသော ဖျော်ရည်လုပ်နည်းများကို အထူးပြုပါသည်။ ဝိုင်သည် အရောင်ကြည်လင်သော်လည်း အလွှာများနှင့် ပြည့်စုံပြီး ချစ်စရာကောင်းသည်။",
      "hoursText": "18:00–01:00 (သောကြာနှင့် စနေ 02:00 အထိ · တနင်္ဂနွေနှင့် တနင်္လာနေ့ပိတ်သည်)",
      "highlight": "ရှင်းရှင်းလင်းလင်း နက်ရှိုင်းသော အရသာရှိသော ရှင်းလင်းချက် ခေတ်မီ အထူးရောစပ်မှုကို ခံစားလိုက်ပါ။"
    },
    "bar-23": {
      "description": "သည် MRT သိပ္ပံနှင့်နည်းပညာအဆောက်အဦဘေးရှိ နာမည်ကြီး စားသောက်ဆိုင်နှင့် စားသောက်ဆိုင်အမှတ်တံဆိပ်တစ်ခုဖြစ်သည်။ ၎င်းသည် မြင့်မားသောမျက်နှာကျက် ကွေးညွတ်ထားသောဝိုင်နံရံနှင့် ခေတ်မီအရှေ့တိုင်းဒြပ်စင်များဖြင့် မျက်လုံးကိုဆွဲဆောင်သည်။ Bartending နှင့် အဓိက အစားအစာများသည် အညီအမျှ ဆွဲဆောင်မှုရှိသည်။",
      "hoursText": "18:00–02:00 (သောကြာနှင့် စနေ 03:00 အထိ · ပုံသေအပိတ်ရက်မရှိ)",
      "highlight": "မြင့်မားသော ကွေးညွှတ်ထားသော ဝိုင်နံရံရှေ့တွင် နှလုံးပုံသဏ္ဍာန်နှင့် ခေါက်ဆွဲများကို ခံစားလိုက်ပါ။"
    },
    "bar-24": {
      "description": "Normal University နှင့် Qingtian Street ၏ တိတ်ဆိတ်သောလမ်းကြားတွင် ဝှက်ထားသော Quality Tea Bar သည် ထိုင်ဝမ်တစ်ဝှမ်းမှ ရွေးချယ်ထားသော လက်ဖက်ခြောက်များကို ကော့တေးများအဖြစ် ပေါင်းစပ်ထားသည်။ ပတ်ဝန်းကျင်က တိတ်ဆိတ်ပြီး သက်တောင့်သက်သာရှိပြီး အရက်မပါတဲ့ လက်ဖက်ရည်တွေလည်း ပေးတယ်။",
      "hoursText": "18:00–01:00 (စနေနေ့ 02:00 အထိ · တနင်္လာနေ့ပိတ်သည်)",
      "highlight": "ထိုင်ဝမ် oolong လှော်ပြီး ပန်းလက်ဖက်ရည် မူရင်းကော့တေးကို ခံစားလိုက်ပါ။"
    },
    "ktv-01": {
      "description": "MRT Zhongxiao Fuxing ဘူတာဘေးတွင် တည်ရှိပြီး ၎င်းသည် အရှေ့ခရိုင်ရှိ အထင်ကရ ညသီဆိုသည့်နေရာဖြစ်သည်။ ၎င်းသည် တစ်နေ့လျှင် ၂၄ နာရီဖွင့်ထားပြီး၊ တရုတ်လူမျိုးများ၏ အပြည့်စုံဆုံး စာကြည့်တိုက်ရှိပြီး သီးသန့်ခန်းရှိ အစားအစာပူပူ၏ အဆင့်အတန်းသည် စက်မှုလုပ်ငန်းဆိုင်ရာ ဂန္ထဝင်ဖြစ်သည်။",
      "hoursText": "၂၄ နာရီဖွင့်သည် (တစ်နှစ်ပတ်လုံးဖွင့်သည်)",
      "highlight": "Qiangui ၏ အမှတ်အသား ဖက်ထုပ်များနှင့် အမဲသားခေါက်ဆွဲများသည် သီးသန့်ခန်းတွင် ညဉ့်နက်ပိုင်း သီချင်းဆိုရန်အတွက် မဖြစ်မနေ စမ်းကြည့်သင့်သည်"
    },
    "ktv-02": {
      "description": "သည် အရှေ့ခရိုင်ရှိ အထင်ကရဘားများနှင့် ညဥ့်နက်စားသောက်ဆိုင်များအနီး၊ Zhongxiao Dunhua ၏အဓိကဧရိယာတွင်တည်ရှိသည်။ သီတင်းကျွတ် ပိတ်ရက်များတွင် နံနက် ၇ နာရီအထိ သီဆိုဖျော်ဖြေကြပြီး စနေ၊",
      "hoursText": "11:00–07:00 (စနေ၊ တနင်္ဂနွေ ၂၄ နာရီဖွင့်သည် · တစ်နှစ်ပတ်လုံးဖွင့်သည်)",
      "highlight": "အရှေ့ခရိုင်ရှိ အမူးသမားဘားတစ်ခု၏ လမ်းလျှောက်အကွာအဝေးတွင် တစ်ညတာလုံး သီချင်းဆိုနေသည့် စခန်း"
    },
    "ktv-03": {
      "description": "ဤဒေသခံ KTV သီချင်းဆိုခန်းမသည် Da'an MRT ဘူတာရုံ၏ ထွက်ပေါက် 4 မှ သုံးမိနစ်သာ လမ်းလျှောက်နိုင်သည်။ ခိုင်ခံ့သော အသံကိရိယာများပါရှိသော သီးသန့်ကျယ်ဝန်းသော နေရာတစ်ခုပါရှိပြီး မိသားစုနှင့် သူငယ်ချင်းများစုဝေးကာ သီချင်းဆိုရန် သင့်တော်ပါသည်။",
      "hoursText": "ညပိုင်း ကြိုတင်စာရင်းပေးရန်လိုသည် (ဖွင့်ချိန်နှင့် အပိတ်ရက် အတည်ပြုရန် 02-2703-0508 သို့ ဖုန်းဆက်ပါ)",
      "highlight": "Daan ဘူတာဘေးရှိ လျှို့ဝှက်မြေအောက် သီချင်းဆိုပုံး နှင့် သီချင်းဆိုပြိုင်ပွဲများအတွက် အဖွဲ့လိုက်စုဝေးခြင်း။"
    },
    "ktv-04": {
      "description": "သည် အရှေ့ခရိုင်မြေအောက်လမ်း၏ ဒုတိယပလာဇာတွင် တည်ရှိသော လွတ်လပ်သော မှန်အိမ်ဖုန်းဆိုင် KTV ဖြစ်သည်။ အဖွဲ့လိုက်လုပ်စရာမလိုဘဲ ခန်းမထဲကို ဝင်ပြီး သီချင်းဆိုနိုင်ပါတယ်။ ၎င်းသည် ညဘက်တွင် သီချင်းဆိုလေ့ကျင့်ရန် ပြီးပြည့်စုံသော တစ်ကိုယ်တော်များနှင့် အချိန်အလိုက် ငွေတောင်းခံခြင်းကို ပံ့ပိုးပေးပါသည်။",
      "hoursText": "10:00–23:00 (ပုံသေအပိတ်ရက်မရှိ · မြေအောက်ဈေးဝယ်စင်တာ၏ ကြေညာချက်အတိုင်း)",
      "highlight": "လူစုလူဝေးတွင်ပါဝင်စရာမလိုဘဲ သီးသန့်စတူဒီယိုအဆင့်နားကြပ်များဖြင့် သင့်နှလုံးသား၏အကြောင်းအရာကို သီဆိုနိုင်သည်။"
    },
    "ktv-05": {
      "description": "သည် Da'an ခရိုင်ရှိ Tonghua ညဈေးမှ လမ်းတစ်ဖက်တွင် Keelung လမ်းနှင့် Linjiang လမ်းဆုံတွင် တည်ရှိသည်။ ညဈေးကို လည်ပတ်ပြီး ခေါက်ဆွဲမုန့်တွေဝယ်ပြီးရင်တော့ လမ်းဖြတ်ကူးပြီး မိုးလင်းတဲ့အထိ သီချင်းဆိုဖို့ သီးသန့်ခန်းဆီ တည့်တည့်သွားနိုင်ပါတယ်။",
      "hoursText": "12:00–06:00 (သောကြာနှင့် စနေ 08:00 အထိ · တစ်နှစ်ပတ်လုံးဖွင့်သည်)",
      "highlight": "Tonghua Night Market တွင် အစာရှာပြီးနောက်၊ ညဆို သီးသန့်အခန်းသို့ ရောက်ရန် သုံးမိနစ်အတွင်း လမ်းဖြတ်နိုင်သည်။"
    },
    "ktv-06": {
      "description": "သည် Da'an ခရိုင်ရှိ Citizen Avenue ၏မြောက်ဘက်ခြမ်းနှင့်ကပ်လျက် Zhongxiao Fuxing ဘူတာမှ လေးမိနစ်သာ လမ်းလျှောက်ပါသည်။ စျေးသက်သက်သာသာနဲ့ မနက် ၅ နာရီကနေ ၆ နာရီအထိ ဖွင့်ပါတယ်။ အရှေ့ခရိုင်ရှိ နာမည်ကြီးဆိုင်ခွဲတစ်ခုဖြစ်သည်။",
      "hoursText": "14:00–05:00 (သောကြာနှင့် စနေ 06:00 အထိ · တစ်နှစ်ပတ်လုံးဖွင့်သည်)",
      "highlight": "မြင့်မားသော CP တန်ဖိုးသည် ညနှောင်းပိုင်း ဘောက်စ်ငွေပေးချေမှုကို မိုဘိုင်းအပြန်အလှန်အကျိုးသက်ရောက်သော သီချင်းတောင်းဆိုမှုနှင့် ပေါင်းစပ်ထားသည်။"
    },
    "ktv-07": {
      "description": "သည် National Taiwan University Gongguan ဘူတာ၏ Da'an ဘက်ခြမ်းတွင် တည်ရှိပြီး MRT Gongguan ဘူတာ၏ ထွက်ပေါက် 4 မြေအောက်လမ်းတွင် တည်ရှိသည်။ ၎င်းသည် ကျောင်းသားများအား စာသင်ချိန်ပြီးချိန် သို့မဟုတ် သန်းခေါင်ယံအစာများအပြီးတွင် ၎င်းတို့၏သီချင်းဆိုခြင်းကို စွဲလမ်းစေသော အချိန်မရွေး ကျေနပ်စေရန် ညသန်းခေါင်အထိ လုပ်ဆောင်ပေးသည်။",
      "hoursText": "10:00–24:00 (တစ်နှစ်ပတ်လုံးဖွင့်သည် · ဘူတာ၏ ကြေညာချက်အတိုင်း)",
      "highlight": "MRT ဘူတာရုံမှထွက်သည်နှင့်တစ်ပြိုင်နက် သီချင်းဆိုစပြုသည့် တစ်ကိုယ်ရေနှင့် နှစ်ဆ အမှီအခိုကင်းသော သီဆိုခန်းများ"
    },
    "ktv-08": {
      "description": "သည် Da'an အရှေ့ဘက်ခြမ်းရှိ Xinyi core အနီးရှိ နာမည်ကြီး ဖက်ရှင်ဆိုင်ခွဲ KTV အထင်ကရစတိုးတစ်ခုဖြစ်သည်။ အခန်းမျိုးစုံနှင့် လက်ရာမြောက်သော အစားအသောက်နှင့် ဝိုင်များပါရှိပြီး နံနက် ၇ နာရီအထိ သီချင်းဆိုရန် ဖွင့်လှစ်ထားသည်။",
      "hoursText": "13:00–07:00 (တစ်နှစ်ပတ်လုံးဖွင့်သည်)",
      "highlight": "သီးသန့် ရေချိုးခန်းအပြင်အဆင် အသံနှင့် မီးပုံးပါသည့် ညနှောင်းပိုင်း ထမင်းစားခန်းနှင့် သီချင်းဆိုရန် ဝိုင်"
    }
  }
};
