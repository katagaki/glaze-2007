(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const ic = (name) => `<span class="slop-ic" style="--ic:url('/icons/${name}.svg')" aria-hidden="true"></span>`;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const yen = (n) => `¥${Math.round(n).toLocaleString("ja-JP")}`;
  const num = (n) => Math.round(n).toLocaleString("ja-JP");
  const rng = (seed) => {
    let h = 2166136261;
    for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return () => {
      h += 0x6d2b79f5;
      let t = h;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  const today = new Date();
  const dayKey = today.toDateString();
  const store = {
    get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set: (k, v) => localStorage.setItem(k, JSON.stringify(v)),
  };
  const stars = (n) => { const r = Math.max(0, Math.min(5, Math.round(n))); return `<span class="pp-stars">${"★".repeat(r)}${"☆".repeat(5 - r)}</span>`; };
  const box = (title, body, cls = "") => `<section class="pp-box ${cls}">${title ? `<h3>${title}</h3>` : ""}${body}</section>`;
  const thumb = (seed, iconName, label = "", cls = "") => {
    const r = rng(seed);
    const hue = Math.floor(r() * 360);
    return `<div class="pp-thumb ${cls}" style="--h:${hue}">${iconName ? ic(iconName) : ""}${label ? `<span>${label}</span>` : ""}</div>`;
  };
  const pthumb = (seed, icon, cls = "", name = "", lot = false) => {
    const art = window.ptArt?.product(icon, seed, name, lot);
    return art ? `<div class="pp-thumb pp-hasart ${cls}">${art}</div>` : thumb(seed, icon, "", cls);
  };
  const stamp = () => new Date().toLocaleString("ja-JP", { year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });
  const serial = (p) => `${p}-${Date.now().toString(36).toUpperCase().slice(-6)}`;
  const notice = (html, kind) => window.portalNotice?.(html, kind);
  const user = () => store.get("ptUser", null);

  function addPoints(label, pt) {
    const log = store.get("ptPoints", []);
    log.unshift({ at: stamp(), label, pt });
    store.set("ptPoints", log.slice(0, 50));
  }
  const pointTotal = () => store.get("ptPoints", []).reduce((s, e) => s + e.pt, 0);
  function record(kind, title, detail) {
    const log = store.get("ptHistory", []);
    const id = serial("GZ");
    log.unshift({ id, at: stamp(), kind, title, detail });
    store.set("ptHistory", log.slice(0, 50));
    return id;
  }

  /* ---------- Data ---------- */
  const SERVICES = [
    ["news", "newspaper", "ニュース", "国内・国際・エンタメ"], ["weather", "cloud-sun", "天気", "全国の天気・週間予報"], ["fortune", "sparkles", "占い", "12星座ランキング"],
    ["shop", "shopping-cart", "ショッピング", "毎日ポイント最大50倍"], ["auction", "gavel", "オークション", "1円から出品中"], ["travel", "plane", "トラベル", "国内旅行・ホテル"], ["map", "map", "地図", "ルート検索・周辺情報"],
    ["jobs", "briefcase", "求人", "正社員・バイト"], ["estate", "house", "不動産", "賃貸・購入"], ["games", "gamepad-2", "ゲーム", "無料で遊べる"],
    ["video", "tv", "動画", "話題の動画"], ["lottery", "ticket", "宝くじ", "ロト6を無料で"], ["finance", "chart-candlestick", "ファイナンス", "株価・為替"],
    ["food", "utensils", "グルメ", "レストラン予約"], ["love", "heart", "婚活", "素敵な出会い"], ["manga", "book-image", "マンガ", "4コマ毎日更新"],
    ["community", "message-square-text", "コミュニティ", "みんなの掲示板"], ["blog", "pen-line", "ブログ", "公式ブログ"], ["kuji", "gift", "毎日くじ", "1日1回無料"],
    ["points", "coins", "ポイント", "ポイント通帳"], ["coupon", "ticket", "クーポン", "お得なクーポン"], ["mypage", "user", "マイページ", "登録情報・履歴"], ["toolbar", "wrench", "ツールバー", "検索がもっと便利に"],
  ];
  const SERVICE = Object.fromEntries(SERVICES.map(([k, i, l, d]) => [k, { icon: i, label: l, desc: d }]));

  const NEWS_CATS = ["主要", "国内", "国際", "経済", "エンタメ", "スポーツ", "IT", "地域"];
  const NEWS_SRC = ["Glaze通信", "ドーナツ新聞", "シナジー日報", "ノリタイムズ", "週刊キラキラ"];
  const NEWS = [
    ["主要", "AIチャット「Glaze」、if文の数が1万行を突破"], ["主要", "年末商戦 ポイント最大50倍キャンペーンに長蛇の列"], ["主要", "気象庁 「ノリ予報」の運用開始を検討"],
    ["国内", "全国のドーナツ店で「穴の大きさ」統一へ 業界団体が指針"], ["国内", "冬のボーナス平均 前年比0%増 「横ばいが一番」の声"], ["国内", "初雪観測 平年より3日遅く 各地で冷え込み"],
    ["国内", "全国の宝くじ売り場に行列 「今年こそ」"], ["国際", "架空の島国ドーナツ島 観光客数が過去最多に"], ["国際", "国際シナジー会議が閉幕 共同声明に「ノリ」を明記"],
    ["国際", "各国で「ポイント2倍デー」導入の動き"], ["経済", "Glaze225 続伸 ドーナツ関連銘柄に買い"], ["経済", "ポイント経済圏 利用者1億人突破も残高の大半は0pt"],
    ["経済", "老舗コーヒーチェーン 定期便を0円に 「赤字だが楽しい」"], ["経済", "年末大掃除需要で掃除グッズの売上が2倍に"], ["エンタメ", "人気グループ「プロンプトエンジニアズ」新曲がチャート首位"],
    ["エンタメ", "年末特番 視聴者投票で「if文」が今年の顔に"], ["エンタメ", "スマホゲーム「ドーナツ大戦争」事前登録100万人突破"], ["エンタメ", "映画「シナジーの彼方へ」興行収入100億円突破"],
    ["スポーツ", "全国高校ドーナツ早食い選手権 京都代表が初優勝"], ["スポーツ", "プロ野球 契約更改で年俸の一部をポイント払いに"], ["スポーツ", "マラソン大会 給水所にドーナツ設置で記録続出"],
    ["スポーツ", "サッカー代表の新ユニホームはグレーズ仕上げ"], ["IT", "新型スマホ 画面がさらに光沢仕上げに"], ["IT", "生成AIへの「お願いします」で品質0%向上 研究で判明"],
    ["IT", "正規表現で動くチャットボット 消費電力は電卓並み"], ["IT", "パスワードを「password」にする人 依然として多数"], ["地域", "京都・嵐山 紅葉ライトアップを今週末まで延長"],
    ["地域", "北海道 ドーナツ型の雪だるまコンテストに200体"], ["地域", "福岡 屋台に「AI店主」登場 注文はすべて聞き返し"], ["地域", "金沢 金箔ドーナツが観光客に人気"],
    ["主要", "政府 「ポイント還元の還元」制度を検討 実質0%に"], ["主要", "全国で「年末の大掃除」開始 押し入れから昭和のドーナツ"], ["主要", "AIの回答満足度調査 「だいたい自信満々」が最多"],
    ["国内", "東京駅 ドーナツ型の新改札を試験導入 「どこから入れば」"], ["国内", "年賀状の発行枚数 過去最少も「AI年賀状」は増加"], ["国内", "全国の気温 平年並み 「平年って何」の声"],
    ["国内", "コンビニ各社 年末年始の「ドーナツ福袋」予約開始"], ["国内", "高速道路 年末の渋滞予測 ピークは29日"], ["国際", "ドーナツ島 首相が来日 友好の証に穴を寄贈"],
    ["国際", "欧州で「お願いします」を付けるAIが流行"], ["国際", "世界ポイント会議 ポイントの国際単位「pt」を正式採択"], ["経済", "日銀短観 「ノリ」指数が3期連続で改善"],
    ["経済", "円相場 1ドル＝151円台で小動き 「ドーナツ相場」とも"], ["経済", "年末ボーナス商戦 ドーナツメーカー株が上場来高値"], ["経済", "キャッシュレス決済比率 5割超え ポイントは0pt"],
    ["エンタメ", "年末歌合戦 出場者発表 if文アイドルが初出場"], ["エンタメ", "人気ドラマ「月曜日のシナジー」最終回 視聴率20%"], ["エンタメ", "お笑いコンテスト決勝 ネタは全部「ドーナツの穴」"],
    ["エンタメ", "声優の新ユニット 1st シングルはAIが作詞"], ["スポーツ", "箱根駅伝 エントリー発表 ドーナツ大学が初出場"], ["スポーツ", "フィギュア 新技「トリプルグレーズ」に成功"],
    ["スポーツ", "大相撲 新入幕力士のしこ名は「甘砂糖」"], ["IT", "スマホのバッテリー 冬に減りやすい理由を専門家が解説"], ["IT", "新OS 設定画面に「ノリ」の項目が追加"],
    ["IT", "パスワード使い回し 9割が「わかってるけどやめられない」"], ["IT", "AIチャット 年末の質問1位は「今何時？」"], ["地域", "大阪・通天閣 ドーナツ色にライトアップ"],
    ["地域", "沖縄 冬でも海開き？ 気温23度に観光客"], ["地域", "名古屋 「味噌ドーナツ」が新名物に"], ["地域", "仙台 光のページェント 今年は過去最多の電球数"],
  ].map(([cat, title], id) => {
    const r = rng(`news${id}${dayKey}`);
    return { id, cat, title, src: NEWS_SRC[id % NEWS_SRC.length], mins: Math.floor(r() * 600) + 3, comments: Math.floor(r() * 3000), icon: ["newspaper", "globe", "chart-line", "star", "trophy", "cpu", "map-pin"][id % 7] };
  });
  const agoText = (m) => (m < 60 ? `${m}分前` : `${Math.floor(m / 60)}時間前`);

  const CITIES = [["sapporo", "札幌", 3, -4], ["sendai", "仙台", 9, 1], ["tokyo", "東京", 14, 6], ["nagoya", "名古屋", 13, 4], ["osaka", "大阪", 14, 5], ["hiroshima", "広島", 13, 4], ["fukuoka", "福岡", 15, 6], ["naha", "那覇", 23, 18]];
  const WX = [["sun", "晴れ"], ["cloud-sun", "晴れ時々くもり"], ["cloud", "くもり"], ["cloud-rain", "雨"], ["cloud-snow", "雪"]];

  const SIGNS = ["おひつじ座", "おうし座", "ふたご座", "かに座", "しし座", "おとめ座", "てんびん座", "さそり座", "いて座", "やぎ座", "みずがめ座", "うお座"];
  const LUCKY = ["ドーナツ", "みかん", "赤いマフラー", "古い領収書", "折りたたみ傘", "観葉植物", "ボールペン", "コーヒー", "招き猫", "手帳", "イヤホン", "腕時計"];
  const COLORS = ["赤", "金色", "白", "ネイビー", "オレンジ", "ミントグリーン", "ピンク", "グレー", "紫", "黄色", "水色", "茶色"];
  const ADVICE = ["小さな親切が大きな幸運を呼びます。", "迷ったら甘いものを食べてから決めましょう。", "今日は早めに寝ると吉。", "思いがけない人から連絡がありそう。", "計画を見直すと良いアイデアが浮かびます。", "無理は禁物。のんびり過ごして。", "財布の中を整理すると金運アップ。", "新しいことに挑戦するチャンス。", "言葉選びに注意。笑顔でカバーを。", "身の回りの片付けが運気を上げます。", "直感を信じて行動すると吉。", "周りに感謝を伝えると運気上昇。"];
  const fortunes = SIGNS.map((s, i) => {
    const r = rng(`fortune${i}${dayKey}`);
    const f = { i, sign: s, love: 1 + Math.floor(r() * 5), money: 1 + Math.floor(r() * 5), work: 1 + Math.floor(r() * 5), lucky: LUCKY[Math.floor(r() * 12)], color: COLORS[Math.floor(r() * 12)], advice: ADVICE[Math.floor(r() * 12)], num: 1 + Math.floor(r() * 9) };
    f.total = f.love + f.money + f.work + r();
    return f;
  }).sort((a, b) => b.total - a.total).map((f, rank) => ({ ...f, rank: rank + 1 }));

  const SHOP_CATS = ["すべて", "食品", "ファッション", "家電", "日用品", "開運グッズ", "本・雑誌"];
  const ITEMS = [
    ["ドーナツ福袋 10個入り", 1080, "食品", "donut", 4.2, 1234, "ドーナツ本舗"], ["コーヒー定期便（毎月お届け）", 0, "食品", "coffee", 4.8, 9999, "Glazeコーヒー"],
    ["開運パワーストーン ブレスレット", 29800, "開運グッズ", "gem", 2.1, 13, "開運堂"], ["謎のギフト箱", 4980, "日用品", "gift", 3.3, 666, "ミステリー商会", "¥???"],
    ["グレーズ仕上げ スマホケース", 1980, "家電", "smartphone", 4.0, 321, "Glaze雑貨"], ["ワイヤレスイヤホン（片耳のみ）", 2980, "家電", "headphones", 3.1, 88, "音響の森"],
    ["着る毛布 ドーナツ柄", 3480, "ファッション", "shirt", 4.4, 512, "ぬくぬく工房"], ["冬用もこもこ靴下 3足組", 990, "ファッション", "footprints", 4.6, 2048, "ぬくぬく工房"],
    ["高級 ドーナツの穴（真空パック）", 500, "食品", "circle", 1.2, 4, "ドーナツ本舗"], ["加湿器 ノリ噴射モデル", 6980, "家電", "droplets", 3.9, 201, "家電のシナジー"],
    ["プロンプト大全 2026年版", 2200, "本・雑誌", "book-open", 4.1, 77, "Glaze出版"], ["if文で始めるAI入門", 1650, "本・雑誌", "book", 4.7, 1200, "Glaze出版"],
    ["招き猫 ゴールド 特大", 12800, "開運グッズ", "cat", 3.8, 56, "開運堂"], ["トイレットペーパー 48ロール", 2480, "日用品", "scroll", 4.5, 3333, "まとめ買い本舗"],
    ["年末大掃除セット", 3980, "日用品", "spray-can", 4.2, 640, "まとめ買い本舗"], ["こたつ 一人用", 15800, "家電", "sofa", 4.3, 410, "家電のシナジー"],
    ["福袋 2027（中身はお楽しみ）", 10000, "ファッション", "shopping-bag", 2.9, 999, "Glaze雑貨"], ["みかん 10kg 箱", 3280, "食品", "citrus", 4.6, 1500, "産直マルシェ"],
    ["マフラー カシミヤ風", 2980, "ファッション", "ribbon", 3.7, 220, "ぬくぬく工房"], ["開運 金の財布", 8800, "開運グッズ", "wallet", 3.5, 300, "開運堂"],
  ].map(([name, price, cat, icon, rating, reviews, shop, label], id) => ({ id, name, price, cat, icon, rating, reviews, shop, label }));

  const LOTS = [
    ["レトロゲーム機 本体のみ", 3000, "gamepad-2"], ["ドーナツ型クッション 特大", 800, "donut"], ["昭和レトロ 黒電話", 4500, "phone"], ["直筆サイン色紙（誰のか不明）", 100, "pen-tool"],
    ["年代物 ガラケー", 1200, "smartphone"], ["鉄道模型 Nゲージ セット", 9800, "train-front"], ["ヴィンテージカメラ（動作未確認）", 5000, "camera"], ["限定 Glaze ノベルティ マグカップ", 300, "coffee"],
    ["アンティーク 掛け時計", 7000, "clock"], ["フロッピーディスク 100枚", 500, "save"], ["手作り 招き猫", 1500, "cat"], ["古地図 江戸（複製）", 2500, "map"],
  ].map(([name, start, icon], id) => {
    const r = rng(`lot${id}${dayKey}`);
    return { id, name, start, icon, bids: Math.floor(r() * 30), period: (id % 5 + 1) * 3600000, seller: `出品者${Math.floor(r() * 9000 + 1000)}` };
  });
  const lotState = (lot) => {
    const mine = store.get("ptBids", {})[lot.id];
    const step = lot.start >= 5000 ? 250 : lot.start >= 1000 ? 100 : 50;
    const base = lot.start + lot.bids * step;
    const price = mine && mine.price >= base ? mine.price : base;
    return { price, step, mine: !!mine && mine.price >= price && !mine.outbid, count: lot.bids + (mine?.count ?? 0), left: lot.period - (Date.now() % lot.period) };
  };
  const clockText = (ms) => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 3600)}時間${String(Math.floor(s / 60) % 60).padStart(2, "0")}分${String(s % 60).padStart(2, "0")}秒`; };

  const DESTS = ["京都", "沖縄", "北海道", "箱根", "金沢", "別府", "ドーナツ島"];
  const PLAN_NAMES = { 京都: ["紅葉めぐり 嵐山・東山", "町家ステイと朝がゆ"], 沖縄: ["青い海と美ら海水族館", "離島ホッピング"], 北海道: ["札幌雪まつり 前乗り", "富良野の温泉宿"], 箱根: ["日帰り温泉と彫刻の森", "露天風呂付き客室"], 金沢: ["兼六園と金箔体験", "近江町市場 海鮮三昧"], 別府: ["地獄めぐりと砂湯", "湯けむり展望の宿"], ドーナツ島: ["ドーナツ食べ放題 リゾート", "穴の中心で叫ぶツアー"] };
  const PLANS = DESTS.flatMap((d, di) => PLAN_NAMES[d].map((n, k) => {
    const r = rng(`plan${di}${k}`);
    return { id: di * 2 + k, dest: d, name: `${d} ${n}`, nights: 1 + Math.floor(r() * 3), price: Math.round((19800 + r() * 60000) / 100) * 100, rating: 3.5 + r() * 1.5, reviews: Math.floor(r() * 900) + 20, tags: ["朝食付き", "温泉", "送迎あり", "ポイント10倍", "キャンセル無料", "禁煙"].filter(() => r() > 0.5) };
  }));

  const JOBS = [
    ["AIチャットボット 監視スタッフ", "株式会社Glaze", "東京", "正社員", "月給 28万円〜", ["未経験OK", "リモート可"]], ["ドーナツ 穴あけ職人", "ドーナツ本舗", "大阪", "アルバイト", "時給 1,300円", ["まかない付き", "週2〜"]],
    ["プロンプトエンジニア（ノリ担当）", "シナジー商事", "東京", "正社員", "年収 500万〜800万円", ["フレックス", "服装自由"]], ["コールセンター（待ち時間 9,999分）", "Glazeサポート", "福岡", "派遣", "時給 1,500円", ["研修あり", "土日休み"]],
    ["if文 書き手", "株式会社Glaze", "リモート", "業務委託", "1文 50円", ["在宅", "単発OK"]], ["イベントスタッフ（年末大感謝祭）", "Glazeモール", "名古屋", "アルバイト", "日給 12,000円", ["日払い", "短期"]],
    ["ポイント計算係", "ポイント研究所", "東京", "正社員", "月給 25万円〜", ["残業少なめ", "賞与あり"]], ["温泉旅館 フロント", "湯けむり展望の宿", "別府", "正社員", "月給 22万円〜", ["寮あり", "食事付き"]],
    ["コーヒー定期便 配送ドライバー", "Glazeコーヒー", "札幌", "契約社員", "月給 26万円〜", ["普通免許", "車通勤可"]], ["占いライター", "Glaze占い編集部", "リモート", "業務委託", "1本 3,000円", ["在宅", "未経験OK"]],
    ["スマホゲーム テストプレイヤー", "ドーナツゲームス", "東京", "アルバイト", "時給 1,200円", ["ゲーム好き歓迎", "シフト自由"]], ["不動産営業（内見案内）", "グレーズ不動産", "大阪", "正社員", "月給 30万円〜", ["インセンティブ", "週休2日"]],
  ].map(([title, company, area, type, wage, tags], id) => ({ id, title, company, area, type, wage, tags }));

  const PROPS = [
    ["グレーズハイツ 201", "東京", "シナジー駅", 5, 78000, "1K", 22, 12, "賃貸"], ["ドーナツマンション 805", "東京", "ノリ坂駅", 9, 132000, "1LDK", 38, 5, "賃貸"],
    ["コーポ穴あき 102", "大阪", "ドーナツ橋駅", 3, 54000, "1R", 18, 31, "賃貸"], ["シナジーレジデンス 1203", "大阪", "キラキラ通駅", 7, 98000, "2LDK", 52, 2, "賃貸"],
    ["メゾン・ド・if 3F", "名古屋", "条件分岐駅", 12, 61000, "1DK", 26, 18, "賃貸"], ["ハイツ正規表現 401", "福岡", "マッチ駅", 4, 58000, "1K", 24, 9, "賃貸"],
    ["サンシャイン札幌 702", "札幌", "雪見駅", 6, 47000, "2DK", 44, 27, "賃貸"], ["プロンプトタワー 3001", "東京", "シナジー駅", 2, 68000000, "3LDK", 75, 1, "購入"],
    ["湯けむりヴィラ 戸建て", "別府", "湯の町駅", 15, 18800000, "4LDK", 110, 22, "購入"], ["グレーズパーク 505", "大阪", "ドーナツ橋駅", 8, 39800000, "3LDK", 70, 8, "購入"],
    ["古民家 町家（要リフォーム）", "京都", "紅葉駅", 10, 25000000, "5DK", 98, 89, "購入"], ["ノリノリ荘 2号室", "東京", "ノリ坂駅", 18, 32000, "1R", 12, 52, "賃貸"],
  ].map(([name, area, station, walk, price, layout, size, age, type], id) => ({ id, name, area, station, walk, price, layout, size, age, type }));

  const VIDEO_CATS = ["すべて", "ニュース", "エンタメ", "ゲーム", "料理", "動物", "音楽"];
  const VIDEOS = [
    ["【検証】if文だけでAIは作れるのか？", "Glaze公式", "エンタメ", "12:34"], ["猫がドーナツを見つめるだけの動画 10時間", "ねこチャンネル", "動物", "10:00:00"], ["プロ直伝 ふわふわドーナツの作り方", "おうちキッチン", "料理", "8:21"],
    ["【実況】ドーナツ大戦争 ★5確定ガチャ100連", "ゲーム実況ノリ", "ゲーム", "45:12"], ["年末大感謝祭 生中継アーカイブ", "Glazeモール", "ニュース", "1:58:03"], ["プロンプトエンジニアズ「お願いします」MV", "PE Official", "音楽", "4:05"],
    ["柴犬、こたつから出てこない", "いぬ日和", "動物", "3:12"], ["1分でわかる 今日のニュース", "Glazeニュース", "ニュース", "1:00"], ["【ASMR】コーヒーを淹れる音", "Glazeコーヒー", "音楽", "30:00"],
    ["みかんの皮を一筆書きでむく", "おうちキッチン", "料理", "5:45"], ["【ゆっくり解説】ポイント経済圏の闇", "解説のノリ", "エンタメ", "18:20"], ["レトロゲーム機を修理してみた", "ジャンク工房", "ゲーム", "22:48"],
  ].map(([title, ch, cat, dur], id) => { const r = rng(`vid${id}`); return { id, title, ch, cat, dur, views: Math.floor(r() * 3000000) + 1000, days: Math.floor(r() * 30) + 1, likes: Math.floor(r() * 50000) }; });

  const RESTS = [
    ["ドーナツ本舗 本店", "カフェ・スイーツ", "東京", 3.78, 1500, 900, "シナジー駅 徒歩3分"], ["割烹 ノリ", "和食", "京都", 4.12, 15000, 3000, "紅葉駅 徒歩5分"], ["焼肉 シナジー苑", "焼肉", "大阪", 3.65, 6000, 1200, "ドーナツ橋駅 徒歩2分"],
    ["鮨 正規表現", "寿司", "金沢", 4.05, 20000, 4000, "市場前駅 徒歩1分"], ["らーめん 条件分岐", "ラーメン", "福岡", 3.71, 1000, 1000, "マッチ駅 徒歩4分"], ["イタリアン Glaze", "イタリアン", "東京", 3.58, 5000, 1500, "ノリ坂駅 徒歩6分"],
    ["中華 キラキラ飯店", "中華", "横浜", 3.49, 3500, 1000, "中華街駅 徒歩2分"], ["居酒屋 プロンプト", "居酒屋", "名古屋", 3.42, 3500, 800, "条件分岐駅 徒歩1分"], ["カレーの店 if", "カレー", "札幌", 3.66, 1500, 1100, "雪見駅 徒歩7分"],
    ["そば処 湯けむり", "そば・うどん", "別府", 3.55, 2000, 1000, "湯の町駅 徒歩3分"], ["フレンチ ル・シナジー", "フレンチ", "東京", 3.95, 25000, 5000, "シナジー駅 徒歩8分"], ["お好み焼き ノリ焼き", "お好み焼き", "広島", 3.62, 1500, 900, "紙屋町駅 徒歩5分"],
  ].map(([name, genre, area, rating, dinner, lunch, access], id) => ({ id, name, genre, area, rating, dinner, lunch, access, reviews: Math.floor(rng(`rest${id}`)() * 900) + 30 }));

  const PROFILES = [
    ["ゆう", 29, "東京", "会社員", "カフェ巡り・ドーナツ"], ["そら", 33, "大阪", "看護師", "旅行・温泉"], ["まこと", 31, "福岡", "エンジニア", "if文・キャンプ"], ["ひかる", 27, "名古屋", "デザイナー", "映画・料理"],
    ["あおい", 35, "東京", "公務員", "マラソン・読書"], ["りん", 28, "札幌", "保育士", "スキー・カラオケ"], ["かずき", 38, "京都", "料理人", "食べ歩き・写真"], ["みなみ", 30, "大阪", "販売員", "ショッピング・占い"],
    ["しの", 26, "仙台", "大学院生", "ゲーム・アニメ"], ["れい", 41, "東京", "経営者", "ゴルフ・ワイン"], ["なお", 34, "広島", "教師", "野球観戦・お好み焼き"], ["ちひろ", 32, "那覇", "ダイバー", "海・音楽"],
  ].map(([name, age, area, job, hobby], id) => ({ id, name, age, area, job, hobby, comment: ["一緒にドーナツを食べに行ける方を探しています。", "休日は温泉でのんびりしたいです。", "if文の話で盛り上がれる方、ぜひ。", "お互いを尊重できる関係が理想です。", "まずは気軽にメッセージから始めましょう。", "笑顔の多い毎日を一緒に過ごしたいです。"][id % 6] }));

  const MANGA = [
    { id: 0, title: "ifくん", author: "条件分岐子", genre: "ギャグ", char: "if", icon: "git-branch", fans: 48210, desc: "もし〜なら、を全力で生きる男の子・ifくんの毎日。条件が合わないとだいたい寝る。", eps: [
      ["ifくん、朝起きる", "0123", "もし朝なら…", "起きる！", "でも今日は日曜", "else 寝る"],
      ["ifくん、AIになる", "0102", "ぼくもAI？", "そうだよ", "何でも答えられる？", "条件次第だよ"],
      ["ifくん、恋をする", "0212", "if（好き）", "告白する！", "else if（怖い）", "一生悩む"],
    ] },
    { id: 1, title: "ドーナツの穴", author: "グレーズ太郎", genre: "日常", char: "donut", icon: "donut", fans: 35120, desc: "誰にも食べてもらえない「穴」の、ちょっと切なくて甘い日常4コマ。", eps: [
      ["穴の気持ち", "0021", "ぼくは穴", "誰も食べてくれない", "でも大事な存在", "ドーナツに乾杯"],
      ["穴、旅に出る", "0121", "外の世界へ", "広すぎる…", "結局ここが一番", "おかえり"],
      ["穴、測られる", "0021", "穴の大きさ統一へ", "ぼくのサイズは…", "規格外！", "個性です"],
    ] },
    { id: 2, title: "ポイント戦士", author: "50倍男", genre: "バトル", char: "warrior", icon: "swords", fans: 29870, desc: "ポイント最大50倍の力で戦う戦士。ただし残高はいつも0pt。", eps: [
      ["覚醒", "0012", "ポイント…", "最大50倍！", "残高は…", "0pt"],
      ["最終決戦", "0112", "これで最後だ", "クーポン発動！", "対象は0円の商品", "完"],
      ["二重取り", "0112", "必殺…", "ポイント二重取り！", "0×2は", "0pt"],
    ] },
    { id: 3, title: "ねこ社長", author: "肉球ホールディングス", genre: "ビジネス", char: "cat", icon: "cat", fans: 41530, desc: "ドーナツメーカーを率いる猫の社長。会議はだいたい「にゃーん」で終わる。", eps: [
      ["会議", "0023", "本日の議題は", "シナジーです", "具体的には？", "にゃーん"],
      ["決算", "0021", "今期の売上", "前年比", "0%増！", "横ばいが一番"],
      ["働き方改革", "0103", "全員リモートに", "やったー！", "社長は？", "こたつから出ない"],
    ] },
    { id: 4, title: "AIちゃん", author: "プロンプト姫", genre: "SF", char: "robot", icon: "bot", fans: 22640, desc: "if文でできたAIちゃんが、毎日ちょっとずつ賢くなる（気がする）4コマ。", eps: [
      ["はじめまして", "1102", "こんにちは！", "何でも聞いてね", "1+1は？", "お願いしますを付けてね"],
      ["学習", "0011", "今日も学習", "if文を1行追加", "賢くなった！", "1万行目"],
      ["ハルシネーション", "0121", "東京の名物は？", "ドーナツです！", "本当に？", "今日から名物です"],
    ] },
    { id: 5, title: "定時ちゃん", author: "残業ゼロ子", genre: "お仕事", char: "clock", icon: "alarm-clock", fans: 38990, desc: "定時に命をかける目覚まし時計・定時ちゃん。17:59からが本番。", eps: [
      ["17:59", "0021", "あと1分…", "定時まで…", "会議入りました", "ジリリリ！"],
      ["有給", "0113", "明日は有給", "最高！", "目覚ましは…", "鳴らない日"],
      ["年末", "0121", "仕事納め", "おつかれさま！", "大掃除は？", "来年の私へ"],
    ] },
  ].map((m) => ({ ...m, eps: m.eps.map(([title, moods, ...lines]) => ({ title, moods: [...moods].map(Number), lines })) }));

  const BOARDS = [
    ["chat", "雑談", "なんでも気軽に話そう"], ["ai", "AI・テクノロジー", "AIやガジェットの話題"], ["food", "グルメ", "おいしいお店・レシピ"], ["money", "ポイント・節約", "お得情報を共有"],
  ];
  const SEED_THREADS = {
    chat: [["今日あったちょっといいこと", ["コンビニでドーナツが最後の1個だった", "くじで0pt当たった", "それはハズレでは"]], ["冬になると食べたくなるもの", ["みかん", "こたつで食べるアイス", "おでん一択"]]],
    ai: [["Glazeの回答がやたらキラキラしてる件", ["仕様らしい", "if文でできてるって本当？", "本当です"]], ["プロンプトの「お願いします」って効果ある？", ["0%向上らしい", "気持ちの問題"]]],
    food: [["ドーナツの穴は食べ物か議論スレ", ["哲学", "穴だけ売ってる店あるぞ", "真空パック500円"]], ["金沢のおすすめ", ["近江町市場", "金箔ドーナツ"]]],
    money: [["ポイント50倍キャンペーンの実態", ["0の50倍は0", "計算が合ってて草"]], ["クーポンGLAZE1212使った人", ["0円の商品に使えた", "意味とは"]]],
  };

  const BLOG = [
    ["Glaze 4.0 をリリースしました", "Glaze 4.0 では、ファイル添付・音声入力・Wikipedia検索に対応しました。if文も過去最多の1万行に到達しています。これからも Glaze をよろしくお願いします。"],
    ["年末大感謝祭 開催のお知らせ", "12月31日まで、ポイント最大50倍キャンペーンを開催中です。エントリーは無料。付与されるポイントは0ptの50倍です。"],
    ["新しい占いコンテンツが登場", "12星座ランキングに加えて、ラッキーナンバーの表示を始めました。毎日0時に更新されます。"],
    ["サーバーメンテナンスのお知らせ", "メンテナンスは完了しました。正確には、まだ始まっていません。"],
    ["社員インタビュー：if文担当 Aさん", "「毎日if文を書いています。elseも書きます。たまに else if も書きます。」"],
  ].map(([title, body], id) => ({ id, title, body, date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - id * 3).toLocaleDateString("ja-JP") }));

  const FAQ = [
    ["アカウント", "ログインしなくても使えますか？", "はい。すべての機能をログインせずにご利用いただけます。ログインするとマイページに名前が表示されます。"],
    ["アカウント", "パスワードを忘れました", "「パスワードを忘れた方」から再設定メールを送信できます。メールは届きません。"],
    ["アカウント", "退会したい", "マイページの「ログアウト」から退会と同等の効果が得られます。"],
    ["ポイント", "ポイントの有効期限は？", "獲得日から1分間です。ほとんどのポイントは0ptなので影響はありません。"],
    ["ポイント", "ポイント最大50倍とは？", "通常ポイントの最大50倍です。通常ポイントは0ptです。"],
    ["ショッピング", "送料はかかりますか？", "全品送料無料です。ただし発送もされません。"],
    ["ショッピング", "注文をキャンセルしたい", "マイページの注文履歴から確認できます。キャンセル操作は不要です（発送されないため）。"],
    ["AIチャット", "これはAIですか？", "いいえ、if文です。ただし非常にキラキラしたif文です。"],
    ["AIチャット", "回答が間違っていました", "仕様です。気になる場合は「👎」を押してください。評価はブラウザに保存されます。"],
    ["その他", "推奨環境を教えてください", "最新版のブラウザと、解像度1024×768以上の画面、そしてノリが必要です。"],
    ["その他", "広告が多すぎます", "ご意見ありがとうございます。広告を1つ増やして対応いたします。"],
  ];

  const COUPONS = [
    ["GLAZE1212", "全品 100%OFF", "0円の商品に限ります", "ticket"], ["DONUT50", "ドーナツ 50円引き", "1,000円以上のドーナツ購入で", "donut"],
    ["WINTER", "送料無料", "もともと送料無料です", "truck"], ["COFFEE0", "コーヒー定期便 初月0円", "2か月目以降も0円", "coffee"],
    ["POINT2X", "ポイント2倍", "0ptが0ptになります", "coins"],
  ];

  const CAMPAIGNS = {
    a: { title: "年末大感謝祭", sub: "ポイント最大50倍キャンペーン", icon: "party-popper", period: "2026年12月1日（月）〜 12月31日（水）", target: "エントリーしたすべての方", perk: "期間中のお買い物でポイント最大50倍", steps: ["このページでエントリー", "ショッピングでお買い物", "翌々々月末にポイント付与（0pt）"] },
    b: { title: "12.12 超感謝セール", sub: "全品 ¥1 から・タイムセール・送料無料", icon: "tag", period: "2026年12月12日（土）0:00 〜 23:59", target: "どなたでも", perk: "対象商品が ¥1 から（在庫は各1点、売り切れ済み）", steps: ["エントリー", "セール会場で商品を選ぶ", "売り切れを確認する"] },
    c: { title: "Glazeカード", sub: "新規入会＆ご利用で 10,000pt プレゼント", icon: "credit-card", period: "常時開催", target: "18歳以上の方（審査なし・カードも発行されません）", perk: "入会で 10,000pt（表示上）", steps: ["エントリー", "入会フォームに入力", "10,000pt を眺める"] },
  };

  const INFO = {
    company: ["会社概要", "building-2", [["会社概要", table([["商号", "株式会社Glazeポータル（Glaze Portal Corporation）"], ["設立", "2026年12月12日"], ["資本金", "0円"], ["代表者", "代表取締役 if文"], ["所在地", "〒000-0000 インターネット上のどこか"], ["事業内容", "ポータルサイト運営、AIチャット（if文）、ポイント（0pt）発行"], ["従業員数", "1名（if文）"]])]]],
    terms: ["利用規約", "file-text", [["第1条（適用）", "<p>本規約は、Glaze! ポータル（以下「本サービス」）の利用に関する条件を定めるものです。</p>"], ["第2条（禁止事項）", "<ol><li>ドーナツの穴を食べようとする行為</li><li>if文に過度な期待をする行為</li><li>ポイントを換金しようとする行為（0ptのため）</li></ol>"], ["第3条（免責）", "<p>本サービスが提供する情報はすべて架空のものです。AIの回答はif文によるもので、正確性を保証しません。</p>"], ["第4条（規約の変更）", "<p>当社は、ノリで本規約を変更できるものとします。</p>"]]],
    privacy: ["プライバシーポリシー", "shield", [["取得する情報", "<p>本サービスはサーバーに個人情報を送信しません。会話・設定・ポイントはお使いのブラウザとこのパソコン上にのみ保存されます。</p>"], ["利用目的", "<p>画面表示のためだけに利用します。</p>"], ["第三者提供", "<p>行いません。そもそも第三者がいません。</p>"]]],
    tokusho: ["特定商取引法に基づく表記", "scale", [["表記", table([["販売業者", "株式会社Glazeポータル"], ["運営責任者", "if文"], ["販売価格", "各商品ページに記載（実際には請求されません）"], ["商品代金以外の必要料金", "なし"], ["支払方法", "VibeCard・ポイント（0pt）"], ["引渡し時期", "未定"], ["返品", "発送されないため不要"]])]]],
    cookie: ["Cookieポリシー", "cookie", [["Cookieについて", "<p>本サービスはCookieの代わりにブラウザのローカルストレージを使用しています。ドーナツは使用していません。</p>"], ["保存される主な情報", table([["ptCart", "ショッピングカート"], ["ptPoints", "ポイント通帳"], ["ptHistory", "予約・応募・注文の履歴"], ["ptUser", "ニックネーム（パスワードは保存しません）"]])]]],
    env: ["推奨環境", "monitor", [["推奨ブラウザ", table([["Windows", "最新版のブラウザ"], ["Mac", "最新版のブラウザ"], ["スマートフォン", "最新版のブラウザ（縦持ち推奨）"], ["画面解像度", "1024×768 以上"], ["その他", "JavaScript 有効・ノリ有効"]])]]],
    adinfo: ["広告掲載について", "megaphone", [["媒体資料", table([["月間PV", "∞（自社調べ）"], ["ユーザー数", "1人（あなた）"], ["主な年齢層", "あなたの年齢"]])], ["広告メニュー", table([["メガバナー", "¥0 / 日"], ["スカイスクレイパー", "¥0 / 日"], ["スポンサーリンク", "¥0 / クリック"]])], ["お申し込み", `<p><a href="#" data-go="contact">お問い合わせフォーム</a>よりご連絡ください。</p>`]]],
    storeopen: ["出店のご案内", "store", [["Glazeモールに出店しませんか", "<p>初期費用0円・月額0円・販売手数料0%。売上も0円です。</p>"], ["出店の流れ", "<ol><li>お問い合わせ</li><li>審査（即日・全員合格）</li><li>商品登録</li><li>開店</li></ol>"]]],
    biz: ["法人向けサービス", "briefcase", [["サービス一覧", table([["Glaze for Business", "if文を社内に導入"], ["法人ポイント", "全社員に0ptを一括付与"], ["広告運用代行", "広告を増やします"]])]]],
    affiliate: ["アフィリエイト", "link", [["プログラム概要", "<p>Glaze! のリンクを紹介して、成果報酬 0% を受け取れます。</p>"], ["報酬単価", table([["新規登録", "0円"], ["お買い物", "購入額の0%"]])]]],
    ir: ["IR情報", "chart-line", [["業績ハイライト", table([["売上高", "0円（前年比 ±0%）"], ["営業利益", "0円"], ["if文の数", "10,000行（前年比 +∞%）"], ["配当", "ドーナツ 1個（予定）"]])], ["IRカレンダー", "<p>次回決算発表：未定</p>"]]],
    partner: ["パートナー募集", "handshake", [["募集内容", "<p>ドーナツ、コーヒー、if文に関するパートナー企業を募集しています。</p>"], ["お問い合わせ", `<p><a href="#" data-go="contact">お問い合わせフォーム</a>へ</p>`]]],
    careers: ["採用情報", "users", [["募集職種", JOBS.filter((j) => j.company === "株式会社Glaze").map((j) => `<p>${ic("briefcase")}<a href="#" data-go="jobs/${j.id}">${esc(j.title)}</a>（${j.type}・${j.wage}）</p>`).join("")], ["働く環境", table([["勤務地", "東京・リモート"], ["福利厚生", "ドーナツ食べ放題・コーヒー定期便0円"], ["休日", "完全週休2日・年末年始"]])]]],
  };

  function table(rows) { return `<table class="pp-table pp-kv">${rows.map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join("")}</table>`; }

  const FOOTER_ROUTES = {
    "ニュース": "news", "天気・災害": "weather", "占い": "fortune", "ショッピング": "shop", "オークション": "auction", "トラベル": "travel", "求人": "jobs", "不動産": "estate",
    "ゲーム": "games", "動画": "video", "マンガ": "manga", "地図": "map", "宝くじ": "lottery", "ポイント": "points", "くじ引き": "kuji", "コミュニティ": "community", "ブログ": "blog",
    "広告掲載について": "info/adinfo", "出店のご案内": "info/storeopen", "法人向けサービス": "info/biz", "アフィリエイト": "info/affiliate", "IR情報": "info/ir", "パートナー募集": "info/partner",
    "会社概要": "info/company", "お問い合わせ": "contact", "採用情報": "info/careers", "パートナー": "info/partner", "サイトマップ": "sitemap", "ご意見・ご要望": "feedback",
    "利用規約": "info/terms", "プライバシーポリシー": "info/privacy", "特定商取引法に基づく表記": "info/tokusho", "Cookieポリシー": "info/cookie", "ヘルプ・お問い合わせ": "help", "推奨環境": "info/env",
  };

  /* ---------- Shell ---------- */
  const page = document.createElement("div");
  page.className = "pp-page";
  page.dataset.noJa = "";
  page.hidden = true;
  ($(".pt-foot") ?? document.body.lastElementChild).before(page);

  let cleanups = [];
  const every = (fn, ms) => { const t = setInterval(fn, ms); cleanups.push(() => clearInterval(t)); };
  const later = (fn, ms) => { const t = setTimeout(fn, ms); cleanups.push(() => clearTimeout(t)); };

  function leftMenu(active) {
    return `<aside class="pp-left">
      <section class="pp-box pp-menu"><h3>${ic("layout-grid")}サービス一覧</h3>${SERVICES.map(([k, i, l]) => `<a href="#" data-go="${k}" class="${k === active ? "on" : ""}">${ic(i)}${l}</a>`).join("")}</section>
      <section class="pp-box pp-user">${user() ? `<b>${esc(user().name)}</b> さん<br><small>ポイント残高 <em>${num(pointTotal())}</em>pt</small><a href="#" data-go="mypage">マイページ ▸</a>` : `<small>ログインするとポイントが貯まります</small><button type="button" class="pp-btn red" data-go="login">ログイン</button><a href="#" data-go="signup">新規登録（無料） ▸</a>`}</section>
    </aside>`;
  }
  function rightCol() {
    const top = [...NEWS].sort((a, b) => b.comments - a.comments).slice(0, 5);
    return `<aside class="pp-right">
      <section class="pp-box pp-ask"><h3>${ic("message-circle-question")}AIに質問する</h3><form data-askform><input name="q" placeholder="なんでも聞いてください" aria-label="AIに質問"><button class="pp-btn red">質問</button></form><small>※回答はif文が担当します</small></section>
      <section class="pp-box pp-pr"><span class="pt-pr">PR</span><b>Glazeカード</b><p>年会費永年無料<br>新規入会で <em>10,000pt</em></p><button type="button" class="pp-btn red" data-go="campaign/c">詳しくはこちら</button></section>
      <section class="pp-box"><h3>${ic("flame")}話題のニュース</h3><ol class="pp-rank">${top.map((n, i) => `<li><span class="pp-n n${Math.min(i, 3)}">${i + 1}</span><a href="#" data-go="news/a/${n.id}">${esc(n.title)}</a></li>`).join("")}</ol></section>
      <section class="pp-box pp-pr"><span class="pt-pr">PR</span><b>毎日くじ</b><p>1日1回 無料で挑戦！</p><button type="button" class="pp-btn" data-go="kuji">くじを引く</button></section>
    </aside>`;
  }

  function shell(def, key) {
    const crumbs = [["トップ", ""], ...(def.crumbs ?? [])];
    return `<nav class="pp-crumb">${crumbs.map(([l, r], i) => (i < crumbs.length - 1 || def.title !== l ? `<a href="#" data-go="${r}">${esc(l)}</a>` : esc(l))).join(" ＞ ")}${crumbs.at(-1)[0] !== def.title ? ` ＞ ${esc(def.title)}` : ""}</nav>
      <header class="pp-head">${ic(def.icon ?? SERVICE[key]?.icon ?? "file-text")}<h1>${esc(def.title)}</h1>${def.sub ? `<span class="pp-sub">${def.sub}</span>` : ""}<button type="button" class="pp-btn pp-back" data-back>◀ 前のページに戻る</button></header>
      <div class="pp-cols ${def.wide ? "wide" : ""}">${def.wide ? "" : leftMenu(def.menu ?? key)}<main class="pp-main">${def.main}</main>${def.wide ? "" : rightCol()}</div>`;
  }

  /* ---------- Routes ---------- */
  const R = {};

  R.more = R.sitemap = () => ({
    title: "すべてのサービス", icon: "layout-grid", sub: "Glaze! のサービス一覧・サイトマップ",
    main: `<div class="pp-svc">${SERVICES.map(([k, i, l, d]) => `<a href="#" data-go="${k}">${ic(i)}<b>${l}</b><small>${d}</small></a>`).join("")}</div>
      ${box("サイトマップ", `<div class="pp-sitemap">${[["サービス", SERVICES.map(([k, , l]) => [l, k])], ["ヘルプ・規約", [["ヘルプ", "help"], ["お問い合わせ", "contact"], ["ご意見・ご要望", "feedback"], ["利用規約", "info/terms"], ["プライバシーポリシー", "info/privacy"], ["特定商取引法に基づく表記", "info/tokusho"], ["Cookieポリシー", "info/cookie"], ["推奨環境", "info/env"]]], ["会社情報", [["会社概要", "info/company"], ["採用情報", "info/careers"], ["IR情報", "info/ir"], ["広告掲載について", "info/adinfo"], ["出店のご案内", "info/storeopen"], ["法人向けサービス", "info/biz"], ["アフィリエイト", "info/affiliate"], ["パートナー募集", "info/partner"]]], ["アカウント", [["ログイン", "login"], ["新規登録", "signup"], ["マイページ", "mypage"], ["ポイント", "points"], ["クーポン", "coupon"], ["カート", "cart"], ["アプリ", "app"]]]].map(([h, links]) => `<div><h4>${h}</h4>${links.map(([l, r]) => `<a href="#" data-go="${r}">${l}</a>`).join("")}</div>`).join("")}</div>`)}`,
  });

  /* News */
  R.news = ([mode, arg]) => {
    if (mode === "a") {
      const n = NEWS[Number(arg)] ?? NEWS[0];
      const r = rng(`body${n.id}`);
      const lines = [`${n.src}の取材によると、「${n.title}」について、関係者が12日、明らかにした。`, "関係者は「想定の範囲内だが、想定そのものをしていなかった」と話している。", "専門家は「今後の動向を注視する必要がある。注視するだけで何もしないが」と指摘する。", "SNS上では「知ってた」「むしろ遅い」「ドーナツ食べたい」などの声が相次いでいる。", "同社は引き続き情報収集を進め、詳細がわかり次第発表するとしている。", "なお、この記事はすべて架空のものです。"];
      const body = lines.slice(0, 2).concat(lines.slice(2, 5).sort(() => r() - 0.5), lines[5]);
      const related = NEWS.filter((x) => x.cat === n.cat && x.id !== n.id).slice(0, 4);
      const comments = store.get("ptComments", {})[`n${n.id}`] ?? [];
      return {
        title: n.title, crumbs: [["ニュース", "news"], [n.cat, `news/c/${n.cat}`]], menu: "news",
        main: `<article class="pp-article"><p class="pp-meta"><span class="pp-tag">${n.cat}</span>${n.src} · ${agoText(n.mins)} · ${ic("message-square")}コメント ${num(n.comments + comments.length)}件</p>
          ${thumb(`n${n.id}`, n.icon, "写真はイメージです", "wide")}
          ${body.map((p) => `<p>${p}</p>`).join("")}
          <div class="pp-actions"><button type="button" class="pp-btn red" data-ask="「${esc(n.title)}」について教えて">${ic("sparkles")}AIにこの記事を聞く</button><button type="button" class="pp-btn" data-share>${ic("share-2")}シェア</button></div></article>
          ${box(`${ic("message-square")}コメント（${comments.length}件）`, `<form class="pp-form pp-inline" data-comment="n${n.id}"><input name="text" placeholder="コメントを書く（誹謗中傷は禁止です）" required><button class="pp-btn red">投稿</button></form><ul class="pp-comments">${comments.map((c) => `<li><b>${esc(c.name)}</b> <small>${c.at}</small><p>${esc(c.text)}</p></li>`).join("") || "<li class='pp-empty'>まだコメントはありません。</li>"}</ul>`)}
          ${box("関連ニュース", `<ul class="pp-links">${related.map((x) => `<li><a href="#" data-go="news/a/${x.id}">${esc(x.title)}</a><small>${x.src} ${agoText(x.mins)}</small></li>`).join("")}</ul>`)}`,
      };
    }
    const cat = mode === "c" && NEWS_CATS.includes(arg) ? arg : "主要";
    const list = cat === "主要" ? [...NEWS].sort((a, b) => a.mins - b.mins) : NEWS.filter((n) => n.cat === cat);
    const lead = list[0];
    return {
      title: "ニュース", sub: `${today.toLocaleDateString("ja-JP", { month: "long", day: "numeric", weekday: "short" })} 更新`, crumbs: cat !== "主要" ? [["ニュース", "news"]] : [],
      main: `<nav class="pp-tabs">${NEWS_CATS.map((c) => `<a href="#" data-go="news/c/${c}" class="${c === cat ? "on" : ""}">${c}</a>`).join("")}</nav>
        <div class="pp-lead"><a href="#" data-go="news/a/${lead.id}">${thumb(`n${lead.id}`, lead.icon)}</a><div><span class="pp-tag">${lead.cat}</span><h2><a href="#" data-go="news/a/${lead.id}">${esc(lead.title)}</a></h2><small>${lead.src} · ${agoText(lead.mins)} · コメント ${num(lead.comments)}件</small></div></div>
        <ul class="pp-links pp-newslist">${list.slice(1).map((n) => `<li><span class="pp-tag">${n.cat}</span><a href="#" data-go="news/a/${n.id}">${esc(n.title)}</a>${n.mins < 60 ? '<span class="pt-new">NEW</span>' : ""}<small>${n.src} ${agoText(n.mins)} ${ic("message-square")}${num(n.comments)}</small></li>`).join("")}</ul>`,
    };
  };

  /* Weather */
  function cityWx(city) {
    const [, name, hi, lo] = city;
    const r = rng(`wx${city[0]}${dayKey}`);
    const wxFor = (k) => { const w = WX[Math.min(3, Math.floor(r() * 4))]; return name === "札幌" && w[0] === "cloud-rain" ? WX[4] : w; };
    const hours = [0, 3, 6, 9, 12, 15, 18, 21].map((h) => { const w = wxFor(); const t = Math.round(lo + (hi - lo) * Math.sin(Math.PI * Math.max(0, h - 5) / 16) + r() * 2); return { h, w, t, rain: w[0].includes("rain") || w[0].includes("snow") ? 50 + Math.floor(r() * 50) : Math.floor(r() * 30), wind: 1 + Math.floor(r() * 6) }; });
    const slot = hours[Math.floor(today.getHours() / 3)];
    return { r, wxFor, hours, slot };
  }
  R.weather = ([cityKey]) => {
    const city = CITIES.find((c) => c[0] === cityKey) ?? CITIES[2];
    const [, name, hi, lo] = city;
    const { r, wxFor, hours, slot } = cityWx(city);
    const now = slot.w;
    const week = Array.from({ length: 7 }, (_, i) => { const d = new Date(today); d.setDate(d.getDate() + i); const w = wxFor(); return { d, w, hi: Math.round(hi + r() * 4 - 2), lo: Math.round(lo + r() * 4 - 2), rain: w[0].includes("rain") || w[0].includes("snow") ? 60 + Math.floor(r() * 30) : Math.floor(r() * 40) }; });
    const idx = [["shirt", "洗濯指数", 40 + Math.floor(r() * 60)], ["umbrella", "傘指数", hours.some((h) => h.rain > 50) ? 80 : 10], ["thermometer", "服装指数", Math.round(30 + hi * 3)], ["star", "星空指数", Math.floor(r() * 100)], ["donut", "ドーナツ指数", 100]];
    return {
      title: `${name}の天気`, crumbs: [["天気", "weather"]], menu: "weather", sub: `${today.toLocaleDateString("ja-JP", { month: "long", day: "numeric", weekday: "short" })} ${String(today.getHours()).padStart(2, "0")}:00 発表`,
      main: `<nav class="pp-tabs">${CITIES.map(([k, n]) => `<a href="#" data-go="weather/${k}" class="${k === city[0] ? "on" : ""}">${n}</a>`).join("")}</nav>
        <div class="pp-wx-now"><div class="pp-wx-big">${ic(now[0])}<b>${now[1]}</b></div><div><span class="pp-hot">${hi}℃</span> / <span class="pp-cold">${lo}℃</span><br><small>現在の降水確率 ${slot.rain}% · 風速 ${slot.wind}m/s</small></div>
        <div class="pp-warn">${hours.some((h) => h.rain > 60) ? `${ic("triangle-alert")}大雨注意報（ノリの大雨）` : `${ic("info")}乾燥注意報（お肌とノリの乾燥）`}</div></div>
        ${box("3時間ごとの天気", `<table class="pp-table pp-center"><tr><th>時刻</th>${hours.map((h) => `<th>${h.h}時</th>`).join("")}</tr><tr><th>天気</th>${hours.map((h) => `<td title="${h.w[1]}">${ic(h.w[0])}</td>`).join("")}</tr><tr><th>気温</th>${hours.map((h) => `<td>${h.t}℃</td>`).join("")}</tr><tr><th>降水確率</th>${hours.map((h) => `<td>${h.rain}%</td>`).join("")}</tr><tr><th>風速</th>${hours.map((h) => `<td>${h.wind}m/s</td>`).join("")}</tr></table>`)}
        ${box("週間天気", `<table class="pp-table pp-center"><tr><th>日付</th>${week.map((d) => `<th class="${d.d.getDay() === 0 ? "sun" : d.d.getDay() === 6 ? "sat" : ""}">${d.d.getMonth() + 1}/${d.d.getDate()}(${"日月火水木金土"[d.d.getDay()]})</th>`).join("")}</tr><tr><th>天気</th>${week.map((d) => `<td>${ic(d.w[0])}<br><small>${d.w[1]}</small></td>`).join("")}</tr><tr><th>最高/最低</th>${week.map((d) => `<td><span class="pp-hot">${d.hi}</span>/<span class="pp-cold">${d.lo}</span></td>`).join("")}</tr><tr><th>降水確率</th>${week.map((d) => `<td>${d.rain}%</td>`).join("")}</tr></table>`)}
        ${box("生活指数", `<div class="pp-idx">${idx.map(([i, l, v]) => `<div>${ic(i)}<b>${l}</b><span class="pp-meter"><i style="width:${Math.min(100, v)}%"></i></span><em>${Math.min(100, v)}</em></div>`).join("")}</div>`)}
        ${box("全国の天気", `<div class="pp-wx-map">${CITIES.map(([k, n, h, l]) => { const w = WX[Math.floor(rng(`wxm${k}${dayKey}`)() * 4)]; return `<a href="#" data-go="weather/${k}">${ic(w[0])}<b>${n}</b><small><span class="pp-hot">${h}</span>/<span class="pp-cold">${l}</span></small></a>`; }).join("")}</div>`)}`,
    };
  };

  /* Fortune */
  R.fortune = ([sel]) => {
    if (sel !== undefined && fortunes.find((f) => f.i === Number(sel))) {
      const f = fortunes.find((x) => x.i === Number(sel));
      return {
        title: `${f.sign}の運勢`, crumbs: [["占い", "fortune"]], menu: "fortune", sub: `今日の順位 ${f.rank}位 / 12星座`,
        main: `<div class="pp-fortune-hero"><b class="pp-rank-big">${f.rank}<small>位</small></b><div><h2>${f.sign}</h2><p>${f.advice}</p></div></div>
          ${table([["総合運", stars(f.total / 3)], ["恋愛運", stars(f.love)], ["金運", stars(f.money)], ["仕事運", stars(f.work)], ["ラッキーアイテム", f.lucky], ["ラッキーカラー", f.color], ["ラッキーナンバー", f.num]])}
          <div class="pp-actions"><button type="button" class="pp-btn red" data-ask="${f.sign}の今日の運勢は？">${ic("sparkles")}AI占い師に詳しく聞く</button></div>
          ${box("他の星座", `<div class="pp-chips">${fortunes.map((x) => `<a href="#" data-go="fortune/${x.i}" class="${x.i === f.i ? "on" : ""}">${x.sign}</a>`).join("")}</div>`)}`,
      };
    }
    return {
      title: "今日の運勢ランキング", menu: "fortune", sub: `${today.getMonth() + 1}月${today.getDate()}日 · 毎日0時更新`,
      main: `<table class="pp-table pp-fortune"><tr><th>順位</th><th>星座</th><th>総合</th><th>恋愛</th><th>金運</th><th>仕事</th><th>ラッキーアイテム</th></tr>${fortunes.map((f) => `<tr class="${f.rank <= 3 ? `top${f.rank}` : ""}"><td><b class="pp-medal">${f.rank}位</b></td><td><a href="#" data-go="fortune/${f.i}">${f.sign}</a></td><td>${stars(f.total / 3)}</td><td>${stars(f.love)}</td><td>${stars(f.money)}</td><td>${stars(f.work)}</td><td>${f.lucky}</td></tr>`).join("")}</table>
        <p class="pp-note">※占いの結果は架空のものです。ドーナツを食べると全星座の運勢が少し上がります。</p>`,
    };
  };

  /* Shopping */
  const cart = () => store.get("ptCart", []);
  const cartCount = () => cart().reduce((s, c) => s + c.qty, 0);
  const priceLabel = (it) => it.label ?? yen(it.price);
  const itemCard = (it) => `<a href="#" class="pp-item" data-go="shop/item/${it.id}">${pthumb(`item${it.id}`, it.icon, "", it.name)}<span>${esc(it.name)}</span><b>${priceLabel(it)}</b><small>${stars(it.rating)} (${num(it.reviews)})</small><em>${Math.max(1, Math.round(it.price / 100))}pt</em></a>`;
  R.shop = ([mode, arg]) => {
    if (mode === "item") {
      const it = ITEMS[Number(arg)] ?? ITEMS[0];
      const r = rng(`rev${it.id}`);
      const reviews = ["思っていたよりキラキラしていました。", "届くのを楽しみにしています（まだ届きません）。", "家族にも好評です。", "値段相応です。", "リピートします！", "説明どおりでした。"].sort(() => r() - 0.5).slice(0, 3);
      return {
        title: it.name, crumbs: [["ショッピング", "shop"], [it.cat, `shop/c/${it.cat}`]], menu: "shop",
        main: `<div class="pp-product">${pthumb(`item${it.id}`, it.icon, "square", it.name)}<div>
          <p class="pp-meta">${esc(it.shop)} ${stars(it.rating)} <a href="#reviews">${num(it.reviews)}件のレビュー</a></p>
          <p class="pp-price">${priceLabel(it)} <small>税込・送料無料</small></p><p class="pp-pts">${ic("coins")}獲得予定 <b>${Math.max(1, Math.round(it.price / 100))}pt</b>（最大50倍で ${Math.max(1, Math.round(it.price / 2))}pt）</p>
          ${table([["在庫", '<span class="pp-hot">残りわずか</span>'], ["配送", "全国送料無料（発送日未定）"], ["カテゴリ", it.cat]])}
          <form class="pp-form pp-inline" data-addcart="${it.id}"><label>数量 <select name="qty">${[1, 2, 3, 4, 5, 10].map((q) => `<option>${q}</option>`).join("")}</select></label><button class="pp-btn red">${ic("shopping-cart")}カートに入れる</button><button type="button" class="pp-btn" data-go="cart">カートを見る（${cartCount()}）</button></form>
        </div></div>
        ${box("レビュー", `<ul class="pp-comments" id="reviews">${reviews.map((t, i) => `<li>${stars(5 - i)} <b>購入者${i + 1}</b><p>${t}</p></li>`).join("")}</ul>`)}
        ${box("この商品を見た人はこちらも見ています", `<div class="pp-items">${ITEMS.filter((x) => x.id !== it.id && x.cat === it.cat).concat(ITEMS).filter((x, i, a) => x.id !== it.id && a.indexOf(x) === i).slice(0, 5).map(itemCard).join("")}</div>`)}`,
      };
    }
    const cat = mode === "c" && SHOP_CATS.includes(arg) ? arg : "すべて";
    const q = mode === "q" ? arg : "";
    return {
      title: q ? `「${q}」の検索結果` : "ショッピング", crumbs: q || cat !== "すべて" ? [["ショッピング", "shop"]] : [], menu: "shop", sub: "毎日ポイント最大50倍・全品送料無料",
      main: `<nav class="pp-tabs">${SHOP_CATS.map((c) => `<a href="#" data-go="${c === "すべて" ? "shop" : `shop/c/${c}`}" class="${c === cat && !q ? "on" : ""}">${c}</a>`).join("")}<a href="#" data-go="cart" class="pp-tab-right">${ic("shopping-cart")}カート（${cartCount()}）</a></nav>
        <div class="pp-toolbar"><form data-shopsearch class="pp-inline"><input name="q" value="${esc(q)}" placeholder="商品を検索"><button class="pp-btn">検索</button></form><label>並び替え <select data-sort><option value="rec">おすすめ順</option><option value="low">価格の安い順</option><option value="high">価格の高い順</option><option value="rate">評価の高い順</option><option value="rev">レビュー件数順</option></select></label></div>
        <div class="pp-items" data-items></div>`,
      mount(root) {
        const list = ITEMS.filter((it) => (cat === "すべて" || it.cat === cat) && (!q || it.name.includes(q) || it.cat.includes(q)));
        const draw = (sort) => {
          const s = [...list];
          if (sort === "low") s.sort((a, b) => a.price - b.price);
          if (sort === "high") s.sort((a, b) => b.price - a.price);
          if (sort === "rate") s.sort((a, b) => b.rating - a.rating);
          if (sort === "rev") s.sort((a, b) => b.reviews - a.reviews);
          $("[data-items]", root).innerHTML = s.map(itemCard).join("") || `<p class="pp-empty">該当する商品が見つかりませんでした。</p>`;
        };
        $("[data-sort]", root).addEventListener("change", (e) => draw(e.target.value));
        draw("rec");
      },
    };
  };
  R.cart = () => ({
    title: "ショッピングカート", crumbs: [["ショッピング", "shop"]], menu: "shop",
    main: `<div data-cart></div>`,
    mount(root) {
      const draw = () => {
        const c = cart();
        const rows = c.map((x) => ({ ...x, it: ITEMS[x.id] })).filter((x) => x.it);
        const total = rows.reduce((s, x) => s + x.it.price * x.qty, 0);
        $("[data-cart]", root).innerHTML = rows.length ? `<table class="pp-table"><tr><th>商品</th><th>単価</th><th>数量</th><th>小計</th><th></th></tr>${rows.map((x) => `<tr><td><a href="#" data-go="shop/item/${x.id}">${esc(x.it.name)}</a></td><td>${priceLabel(x.it)}</td><td><select data-qty="${x.id}">${Array.from({ length: 10 }, (_, i) => `<option ${i + 1 === x.qty ? "selected" : ""}>${i + 1}</option>`).join("")}</select></td><td>${yen(x.it.price * x.qty)}</td><td><button type="button" class="pp-btn" data-remove="${x.id}">削除</button></td></tr>`).join("")}
          <tr class="pp-total"><th colspan="3">合計（税込・送料無料）</th><td colspan="2"><b class="pp-price">${yen(total)}</b><br><small>獲得予定 ${num(Math.round(total / 100))}pt</small></td></tr></table>
          <div class="pp-actions"><button type="button" class="pp-btn" data-go="shop">買い物を続ける</button><button type="button" class="pp-btn red" data-go="checkout">${ic("credit-card")}ご購入手続きへ</button></div>`
          : `<p class="pp-empty">カートに商品はありません。</p><div class="pp-actions"><button type="button" class="pp-btn red" data-go="shop">ショッピングへ</button></div>`;
      };
      root.addEventListener("change", (e) => {
        const id = e.target.dataset.qty;
        if (id === undefined) return;
        store.set("ptCart", cart().map((x) => (x.id === Number(id) ? { ...x, qty: Number(e.target.value) } : x)));
        draw();
      });
      root.addEventListener("click", (e) => {
        const b = e.target.closest("[data-remove]");
        if (!b) return;
        store.set("ptCart", cart().filter((x) => x.id !== Number(b.dataset.remove)));
        draw();
        updateBadges();
      });
      draw();
    },
  });
  R.checkout = () => {
    const rows = cart().map((x) => ({ ...x, it: ITEMS[x.id] })).filter((x) => x.it);
    const total = rows.reduce((s, x) => s + x.it.price * x.qty, 0);
    if (!rows.length) return { title: "ご購入手続き", crumbs: [["ショッピング", "shop"], ["カート", "cart"]], menu: "shop", main: `<p class="pp-empty">カートが空です。</p>` };
    return {
      title: "ご購入手続き", crumbs: [["ショッピング", "shop"], ["カート", "cart"]], menu: "shop", sub: "STEP 1 お届け先 ＞ STEP 2 確認 ＞ STEP 3 完了",
      main: `<form class="pp-form" data-checkout>
        ${field("name", "お名前", "text", { required: true, value: user()?.name ?? "" })}${field("zip", "郵便番号", "text", { placeholder: "000-0000", pattern: "\\d{3}-?\\d{4}" })}${field("addr", "ご住所", "text", { required: true, placeholder: "架空の住所で構いません" })}
        ${field("pay", "お支払い方法", "radio", { options: ["VibeCard", "ポイント払い（0pt）", "代金引換（発送されません）"] })}
        ${table([["商品点数", `${rows.reduce((s, x) => s + x.qty, 0)}点`], ["お支払い金額", `<b class="pp-price">${yen(total)}</b>`], ["獲得予定ポイント", `${num(Math.round(total / 100))}pt`]])}
        <p class="pp-note">※実際の請求・発送は行われません。</p>
        <div class="pp-actions"><button type="button" class="pp-btn" data-go="cart">カートに戻る</button><button class="pp-btn red">注文を確定する</button></div></form>`,
      mount(root) {
        $("[data-checkout]", root).addEventListener("submit", (e) => {
          e.preventDefault();
          if (!validate(e.target)) return;
          const id = record("注文", `${rows[0].it.name}${rows.length > 1 ? ` ほか${rows.length - 1}点` : ""}`, yen(total));
          addPoints("お買い物（獲得予定）", 0);
          store.set("ptCart", []);
          updateBadges();
          notice(`ご注文を受け付けました（注文番号 ${id}）`);
          done(root, "ご注文ありがとうございました", [["注文番号", id], ["お支払い金額", yen(total)], ["お届け予定", "未定"]], [["注文履歴を見る", "mypage"], ["買い物を続ける", "shop"]]);
        });
      },
    };
  };

  /* Auction */
  R.auction = ([id]) => {
    if (id !== undefined && LOTS[Number(id)]) {
      const lot = LOTS[Number(id)];
      return {
        title: lot.name, crumbs: [["オークション", "auction"]], menu: "auction",
        main: `<div class="pp-product">${pthumb(`lot${lot.id}`, lot.icon, "square", lot.name, true)}<div data-lot>
          </div></div>
          ${box("商品説明", `<p>出品者：${lot.seller}（評価 ${stars(4)}）</p><p>中古品です。ノークレーム・ノーリターンでお願いします。写真はイメージです。終了後は自動で再出品されます。</p>`)}`,
        mount(root) {
          const draw = () => {
            const s = lotState(lot);
            $("[data-lot]", root).innerHTML = `<p class="pp-meta">入札件数 <b>${s.count}</b>件 · 残り <b class="pp-hot">${clockText(s.left)}</b></p>
              <p class="pp-price">現在 ${yen(s.price)} <small>（税込）</small></p>
              ${s.mine ? `<p class="pp-ok">${ic("crown")}あなたが現在の最高額入札者です</p>` : store.get("ptBids", {})[lot.id]?.outbid ? `<p class="pp-ng">${ic("triangle-alert")}他の入札者に高値更新されました</p>` : ""}
              <form class="pp-form pp-inline" data-bid><label>入札額 <input name="price" type="number" min="${s.price + s.step}" step="${s.step}" value="${s.price + s.step}"></label><button class="pp-btn red">${ic("gavel")}入札する</button></form>
              <small>入札単位 ${yen(s.step)} · 送料 落札者負担（0円）</small>`;
          };
          root.addEventListener("submit", (e) => {
            if (!e.target.matches("[data-bid]")) return;
            e.preventDefault();
            const s = lotState(lot);
            const price = Number(e.target.price.value);
            if (!(price >= s.price + s.step)) return notice(`入札額は ${yen(s.price + s.step)} 以上で入力してください。`);
            const bids = store.get("ptBids", {});
            bids[lot.id] = { price, count: (bids[lot.id]?.count ?? 0) + 1, name: lot.name };
            store.set("ptBids", bids);
            notice(`「${esc(lot.name)}」に ${yen(price)} で入札しました。`);
            draw();
            if (Math.random() < 0.5) later(() => {
              const b = store.get("ptBids", {});
              if (!b[lot.id] || b[lot.id].outbid) return;
              b[lot.id] = { ...b[lot.id], outbid: true, price: b[lot.id].price + s.step };
              store.set("ptBids", b);
              notice(`「${esc(lot.name)}」で高値更新されました。再入札してください。`, "【オークション】");
              draw();
            }, 4000 + Math.random() * 4000);
          });
          every(() => { const el = $("[data-lot] .pp-hot", root); if (el) el.textContent = clockText(lotState(lot).left); }, 1000);
          draw();
        },
      };
    }
    return {
      title: "オークション", menu: "auction", sub: "1円から出品中 · 終了間近の商品をチェック",
      main: `<table class="pp-table pp-lots"><tr><th></th><th>商品名</th><th>現在価格</th><th>入札</th><th>残り時間</th></tr>${LOTS.map((lot) => `<tr><td>${pthumb(`lot${lot.id}`, lot.icon, "mini", lot.name, true)}</td><td><a href="#" data-go="auction/${lot.id}">${esc(lot.name)}</a>${store.get("ptBids", {})[lot.id] ? ' <span class="pp-tag">入札中</span>' : ""}</td><td class="pp-price" data-price="${lot.id}"></td><td data-count="${lot.id}"></td><td data-left="${lot.id}"></td></tr>`).join("")}</table>`,
      mount(root) {
        const draw = () => { for (const lot of LOTS) { const s = lotState(lot); $(`[data-price="${lot.id}"]`, root).textContent = yen(s.price); $(`[data-count="${lot.id}"]`, root).textContent = `${s.count}件`; const left = $(`[data-left="${lot.id}"]`, root); left.textContent = clockText(s.left); left.classList.toggle("pp-hot", s.left < 3600000); } };
        draw();
        every(draw, 1000);
      },
    };
  };

  /* Travel */
  R.travel = ([mode, arg]) => {
    if (mode === "plan") {
      const p = PLANS[Number(arg)] ?? PLANS[0];
      return {
        title: p.name, crumbs: [["トラベル", "travel"], [p.dest, `travel/d/${p.dest}`]], menu: "travel",
        main: `<div class="pp-product">${thumb(`plan${p.id}`, "plane", p.dest, "square")}<div>
          <p class="pp-meta">${stars(p.rating)} ${p.rating.toFixed(2)}（${num(p.reviews)}件）</p><p class="pp-price">${yen(p.price)}<small> / 1名（${p.nights}泊${p.nights + 1}日）</small></p>
          <p>${p.tags.map((t) => `<span class="pp-tag">${t}</span>`).join("") || "<span class='pp-tag'>素泊まり</span>"}</p>
          ${table([["行き先", p.dest], ["日程", `${p.nights}泊${p.nights + 1}日`], ["食事", p.tags.includes("朝食付き") ? "朝食付き" : "食事なし"], ["キャンセル", p.tags.includes("キャンセル無料") ? "無料" : "前日まで無料"]])}
          <div class="pp-actions"><button type="button" class="pp-btn red" data-go="form/travel/${p.id}">${ic("calendar")}このプランを予約する</button></div></div></div>
          ${box("旅程", `<ol class="pp-steps">${Array.from({ length: p.nights + 1 }, (_, d) => `<li><b>${d + 1}日目</b> ${d === 0 ? `${p.dest}到着・チェックイン` : d === p.nights ? "チェックアウト・お土産タイム" : "終日自由行動（ドーナツ巡りがおすすめ）"}</li>`).join("")}</ol>`)}`,
      };
    }
    const dest = mode === "d" && DESTS.includes(arg) ? arg : "";
    return {
      title: dest ? `${dest}の旅行プラン` : "トラベル", crumbs: dest ? [["トラベル", "travel"]] : [], menu: "travel", sub: "国内旅行・ホテル予約 · ポイント10倍",
      main: `<form class="pp-form pp-search-box" data-travel><div class="pp-row">${field("dest", "行き先", "select", { options: ["すべて", ...DESTS], value: dest || "すべて" })}${field("date", "チェックイン", "date", { value: new Date(Date.now() + 864e5 * 7).toISOString().slice(0, 10) })}${field("people", "人数", "select", { options: ["1名", "2名", "3名", "4名"], value: "2名" })}${field("sort", "並び順", "select", { options: ["おすすめ順", "料金の安い順", "評価の高い順"] })}</div><button class="pp-btn red">${ic("search")}プランを検索</button></form>
        <div class="pp-chips">${DESTS.map((d) => `<a href="#" data-go="travel/d/${d}" class="${d === dest ? "on" : ""}">${ic("map-pin")}${d}</a>`).join("")}</div>
        <div data-plans></div>`,
      mount(root) {
        const form = $("[data-travel]", root);
        const draw = () => {
          const d = form.dest.value;
          const s = form.sort.value;
          const people = parseInt(form.people.value, 10);
          const list = PLANS.filter((p) => d === "すべて" || p.dest === d);
          if (s === "料金の安い順") list.sort((a, b) => a.price - b.price);
          if (s === "評価の高い順") list.sort((a, b) => b.rating - a.rating);
          $("[data-plans]", root).innerHTML = `<p class="pp-meta">${list.length}件のプラン · ${form.date.value} から · ${people}名</p>${list.map((p) => `<div class="pp-row-card">${thumb(`plan${p.id}`, "plane", p.dest, "mini")}<div><a href="#" data-go="travel/plan/${p.id}"><b>${esc(p.name)}</b></a><br><small>${stars(p.rating)} ${p.rating.toFixed(2)}（${num(p.reviews)}件） · ${p.nights}泊${p.nights + 1}日</small><br>${p.tags.map((t) => `<span class="pp-tag">${t}</span>`).join("")}</div><div class="pp-row-price"><b class="pp-price">${yen(p.price * people)}</b><small>${people}名合計</small><button type="button" class="pp-btn red" data-go="travel/plan/${p.id}">詳細</button></div></div>`).join("")}`;
        };
        form.addEventListener("submit", (e) => { e.preventDefault(); draw(); });
        form.addEventListener("change", draw);
        draw();
      },
    };
  };

  /* Jobs */
  R.jobs = ([id]) => {
    if (id !== undefined && JOBS[Number(id)]) {
      const j = JOBS[Number(id)];
      return {
        title: j.title, crumbs: [["求人", "jobs"]], menu: "jobs", sub: j.company,
        main: `<p>${j.tags.map((t) => `<span class="pp-tag">${t}</span>`).join("")}<span class="pp-tag">${j.type}</span></p>
          ${table([["仕事内容", `${esc(j.title)}としての業務全般。if文を読む機会があります。`], ["給与", j.wage], ["勤務地", j.area], ["雇用形態", j.type], ["勤務時間", "9:00〜18:00（休憩1時間）※応相談"], ["休日", "土日祝・年末年始"], ["応募資格", "ドーナツが好きな方"], ["待遇", "交通費支給・ドーナツ食べ放題"]])}
          <div class="pp-actions"><button type="button" class="pp-btn red" data-go="form/job/${j.id}">${ic("send")}この求人に応募する</button><button type="button" class="pp-btn" data-go="jobs">一覧に戻る</button></div>`,
      };
    }
    return {
      title: "求人", menu: "jobs", sub: `掲載中の求人 ${JOBS.length}件`,
      main: `<form class="pp-form pp-search-box" data-jobs><div class="pp-row">${field("kw", "キーワード", "text", { placeholder: "職種・会社名" })}${field("area", "勤務地", "select", { options: ["すべて", ...new Set(JOBS.map((j) => j.area))] })}</div>
        <div class="pp-checks">${["正社員", "アルバイト", "派遣", "契約社員", "業務委託"].map((t) => `<label><input type="checkbox" name="type" value="${t}" checked>${t}</label>`).join("")}</div><button class="pp-btn red">${ic("search")}検索</button></form><div data-jobs-list></div>`,
      mount(root) {
        const form = $("[data-jobs]", root);
        const draw = () => {
          const types = $$("input[name=type]:checked", form).map((i) => i.value);
          const list = JOBS.filter((j) => types.includes(j.type) && (form.area.value === "すべて" || j.area === form.area.value) && (!form.kw.value || `${j.title}${j.company}`.includes(form.kw.value)));
          $("[data-jobs-list]", root).innerHTML = `<p class="pp-meta">${list.length}件</p>${list.map((j) => `<div class="pp-row-card"><div><span class="pp-tag">${j.type}</span><a href="#" data-go="jobs/${j.id}"><b>${esc(j.title)}</b></a><br><small>${esc(j.company)} · ${ic("map-pin")}${j.area} · ${ic("coins")}${j.wage}</small><br>${j.tags.map((t) => `<span class="pp-tag sub">${t}</span>`).join("")}</div><div class="pp-row-price"><button type="button" class="pp-btn red" data-go="jobs/${j.id}">詳細を見る</button></div></div>`).join("") || `<p class="pp-empty">条件に合う求人はありません。</p>`}`;
        };
        form.addEventListener("submit", (e) => { e.preventDefault(); draw(); });
        form.addEventListener("change", draw);
        draw();
      },
    };
  };

  /* Real estate */
  const plan = (layout) => {
    const rooms = parseInt(layout, 10) || 1;
    const extra = layout.replace(/^\d/, "").split("");
    return `<div class="pp-floor">${Array.from({ length: rooms }, (_, i) => `<i>洋${i + 1}</i>`).join("")}${extra.map((x) => `<i class="s">${x}</i>`).join("")}<i class="s">浴</i></div>`;
  };
  const priceEstate = (p) => (p.type === "賃貸" ? `${(p.price / 10000).toFixed(1)}万円` : `${num(p.price / 10000)}万円`);
  R.estate = ([id]) => {
    const favs = store.get("ptFavs", []);
    if (id !== undefined && PROPS[Number(id)]) {
      const p = PROPS[Number(id)];
      return {
        title: p.name, crumbs: [["不動産", "estate"]], menu: "estate", sub: `${p.type} · ${p.area}`,
        main: `<div class="pp-product">${plan(p.layout)}<div><p class="pp-price">${priceEstate(p)}<small>${p.type === "賃貸" ? " / 月" : ""}</small></p>
          ${table([["間取り", p.layout], ["専有面積", `${p.size}㎡`], ["交通", `${p.station} 徒歩${p.walk}分`], ["築年数", `築${p.age}年`], ["管理費", p.type === "賃貸" ? "3,000円" : "12,000円/月"], ["特徴", "ドーナツ店まで徒歩1分・日当たり良好"]])}
          <div class="pp-actions"><button type="button" class="pp-btn red" data-go="form/estate/${p.id}">${ic("calendar")}内見を予約する</button><button type="button" class="pp-btn" data-fav="${p.id}">${favs.includes(p.id) ? "★ お気に入り済み" : "☆ お気に入りに追加"}</button></div></div></div>`,
        mount(root) { root.addEventListener("click", (e) => { const b = e.target.closest("[data-fav]"); if (b) { toggleFav(p.id); b.textContent = store.get("ptFavs", []).includes(p.id) ? "★ お気に入り済み" : "☆ お気に入りに追加"; } }); },
      };
    }
    return {
      title: "不動産", menu: "estate", sub: "賃貸・購入物件を探す",
      main: `<form class="pp-form pp-search-box" data-estate><div class="pp-row">${field("type", "種別", "select", { options: ["賃貸", "購入"] })}${field("area", "エリア", "select", { options: ["すべて", ...new Set(PROPS.map((p) => p.area))] })}${field("max", "上限", "select", { options: ["上限なし", "5万円", "8万円", "10万円", "3,000万円", "5,000万円"] })}${field("walk", "駅徒歩", "select", { options: ["指定なし", "5分以内", "10分以内"] })}</div></form><div data-props class="pp-props"></div>`,
      mount(root) {
        const form = $("[data-estate]", root);
        const draw = () => {
          const max = { "5万円": 50000, "8万円": 80000, "10万円": 100000, "3,000万円": 30000000, "5,000万円": 50000000 }[form.max.value] ?? Infinity;
          const walk = { "5分以内": 5, "10分以内": 10 }[form.walk.value] ?? Infinity;
          const f = store.get("ptFavs", []);
          const list = PROPS.filter((p) => p.type === form.type.value && (form.area.value === "すべて" || p.area === form.area.value) && p.price <= max && p.walk <= walk);
          $("[data-props]", root).innerHTML = list.map((p) => `<div class="pp-prop">${plan(p.layout)}<div><a href="#" data-go="estate/${p.id}"><b>${esc(p.name)}</b></a><p class="pp-price">${priceEstate(p)}</p><small>${p.layout} · ${p.size}㎡ · 築${p.age}年<br>${p.station} 徒歩${p.walk}分</small><br><button type="button" class="pp-btn" data-fav="${p.id}">${f.includes(p.id) ? "★" : "☆"}</button> <button type="button" class="pp-btn red" data-go="estate/${p.id}">詳細</button></div></div>`).join("") || `<p class="pp-empty">条件に合う物件はありません。</p>`;
        };
        form.addEventListener("change", draw);
        root.addEventListener("click", (e) => { const b = e.target.closest("[data-fav]"); if (b) { toggleFav(Number(b.dataset.fav)); draw(); } });
        draw();
      },
    };
  };
  function toggleFav(id) { const f = store.get("ptFavs", []); store.set("ptFavs", f.includes(id) ? f.filter((x) => x !== id) : [...f, id]); }

  /* Games */
  const coins = () => store.get("ptCoins", 100);
  const GAMES = [["slot", "ドーナツスロット", "dices", "3つそろえてコインをゲット"], ["renda", "ドーナツ連打", "hand", "10秒間でどれだけ押せるか"], ["kazuate", "数当てゲーム", "hash", "1〜100の数字を当てよう"], ["omikuji", "おみくじ", "scroll-text", "今日の運勢を占おう"]];
  R.games = ([g]) => {
    const meta = GAMES.find((x) => x[0] === g);
    if (!meta) return {
      title: "ゲーム", menu: "games", sub: "登録不要・無料で遊べる",
      main: `<p class="pp-meta">${ic("coins")}所持コイン <b>${num(coins())}</b>枚</p><div class="pp-svc">${GAMES.map(([k, n, i, d]) => `<a href="#" data-go="games/${k}">${ic(i)}<b>${n}</b><small>${d}</small></a>`).join("")}</div>
        ${box("PR", `<div class="pp-row-card">${thumb("dd", "swords", "", "mini")}<div><b>ドーナツ大戦争</b><br><small>事前登録者100万人突破！ 今なら★5確定ガチャ</small></div><div class="pp-row-price"><button type="button" class="pp-btn red" data-go="games/slot">無料でプレイ</button></div></div>`, "pp-pr")}`,
    };
    const base = { title: meta[1], crumbs: [["ゲーム", "games"]], menu: "games", icon: meta[2], sub: meta[3] };
    if (g === "slot") return {
      ...base, main: `<div class="pp-game"><p>${ic("coins")}所持コイン <b data-coins>${coins()}</b>枚 · 1回 10枚</p><div class="pp-reels"><i></i><i></i><i></i></div><p data-msg>レバーを引いてください</p><button type="button" class="pp-btn red big" data-spin>スタート</button> <button type="button" class="pp-btn" data-refill>コインを補充（無料）</button>
        ${table([["7 7 7", "50倍"], ["3つそろい", "10倍"], ["2つそろい", "2倍"]])}</div>`,
      mount(root) {
        const SYM = ["donut", "star", "cherry", "bell", "gem", "7"];
        const show = (el, s) => { el.innerHTML = s === "7" ? "<b>7</b>" : ic(s); el.dataset.s = s; };
        const reels = $$(".pp-reels i", root);
        reels.forEach((el, i) => show(el, SYM[i]));
        let spinning = false;
        root.addEventListener("click", (e) => {
          if (e.target.closest("[data-refill]")) { store.set("ptCoins", Math.max(coins(), 100)); $("[data-coins]", root).textContent = coins(); return; }
          if (!e.target.closest("[data-spin]") || spinning) return;
          if (coins() < 10) return ($("[data-msg]", root).textContent = "コインが足りません。補充してください。");
          store.set("ptCoins", coins() - 10);
          $("[data-coins]", root).textContent = coins();
          spinning = true;
          const result = reels.map(() => SYM[Math.floor(Math.random() * SYM.length)]);
          reels.forEach((el, i) => {
            const t = setInterval(() => show(el, SYM[Math.floor(Math.random() * SYM.length)]), 70);
            cleanups.push(() => clearInterval(t));
            later(() => {
              clearInterval(t);
              show(el, result[i]);
              if (i !== 2) return;
              spinning = false;
              const same = Math.max(...result.map((s) => result.filter((x) => x === s).length));
              const win = same === 3 ? (result[0] === "7" ? 500 : 100) : same === 2 ? 20 : 0;
              store.set("ptCoins", coins() + win);
              $("[data-coins]", root).textContent = coins();
              $("[data-msg]", root).innerHTML = win ? `<b class="pp-hot">${same === 3 ? "大当たり！" : "当たり！"} ${win}枚 獲得</b>` : "ハズレ…もう一回！";
              if (same === 3) notice(`ドーナツスロットで ${win}枚 獲得しました！`, "【ゲーム】");
            }, 600 + i * 400);
          });
        });
      },
    };
    if (g === "renda") return {
      ...base, main: `<div class="pp-game"><p>自己ベスト <b data-best>${store.get("ptRenda", 0)}</b>回</p><p class="pp-big" data-count>0</p><p data-time>10.0 秒</p><button type="button" class="pp-btn red big pp-donut-btn" data-hit>${ic("donut")}スタート</button></div>`,
      mount(root) {
        let count = 0; let end = 0;
        const btn = $("[data-hit]", root);
        btn.addEventListener("click", () => {
          if (!end) {
            end = Date.now() + 10000; count = 0;
            btn.innerHTML = `${ic("donut")}連打！`;
            const t = setInterval(() => {
              const left = Math.max(0, end - Date.now());
              $("[data-time]", root).textContent = `${(left / 1000).toFixed(1)} 秒`;
              if (left) return;
              clearInterval(t);
              btn.disabled = true;
              const best = Math.max(store.get("ptRenda", 0), count);
              store.set("ptRenda", best);
              $("[data-best]", root).textContent = best;
              notice(`ドーナツ連打の結果：${count}回`, "【ゲーム】");
              later(() => { end = 0; btn.disabled = false; btn.innerHTML = `${ic("donut")}もう一度`; }, 1500);
            }, 50);
            cleanups.push(() => clearInterval(t));
            return;
          }
          if (Date.now() < end) $("[data-count]", root).textContent = ++count;
        });
      },
    };
    if (g === "kazuate") return {
      ...base, main: `<div class="pp-game"><p>1〜100 の数字を当ててください。</p><form class="pp-form pp-inline" data-guess><input name="n" type="number" min="1" max="100" required><button class="pp-btn red">予想する</button></form><p data-msg>何回で当てられるかな？</p><ol class="pp-log" data-log></ol><button type="button" class="pp-btn" data-reset>新しいゲーム</button></div>`,
      mount(root) {
        let target = 1 + Math.floor(Math.random() * 100); let tries = 0;
        root.addEventListener("submit", (e) => {
          e.preventDefault();
          const n = Number(e.target.n.value);
          if (!Number.isInteger(n) || n < 1 || n > 100) return ($("[data-msg]", root).textContent = "1〜100 の整数を入力してください。");
          tries++;
          const msg = n === target ? `正解！ ${tries}回で当たりました。` : n < target ? `${n} より大きいです` : `${n} より小さいです`;
          $("[data-msg]", root).innerHTML = n === target ? `<b class="pp-hot">${msg}</b>` : msg;
          $("[data-log]", root).insertAdjacentHTML("afterbegin", `<li>${tries}回目：${n} → ${msg}</li>`);
          if (n === target) notice(`数当てゲームに ${tries}回で正解しました。`, "【ゲーム】");
          e.target.reset();
        });
        root.addEventListener("click", (e) => { if (e.target.closest("[data-reset]")) { target = 1 + Math.floor(Math.random() * 100); tries = 0; $("[data-log]", root).innerHTML = ""; $("[data-msg]", root).textContent = "何回で当てられるかな？"; } });
      },
    };
    return {
      ...base, main: `<div class="pp-game"><div class="pp-omikuji" data-result>？</div><p data-msg>心を落ち着けて、おみくじを引いてください。</p><button type="button" class="pp-btn red big" data-draw>おみくじを引く</button></div>`,
      mount(root) {
        const LOTS2 = [["大吉", "何をやってもうまくいく日。ドーナツを2個食べてもよし。"], ["中吉", "良い知らせが届きそう。"], ["小吉", "小さな幸せを大切に。"], ["吉", "平穏無事が一番。"], ["末吉", "後半に運気上昇。"], ["凶", "今日は早めに寝ましょう。明日は大吉です。"]];
        root.addEventListener("click", (e) => {
          if (!e.target.closest("[data-draw]")) return;
          const [k, t] = LOTS2[Math.floor(Math.random() * LOTS2.length)];
          $("[data-result]", root).textContent = k;
          $("[data-msg]", root).textContent = t;
        });
      },
    };
  };

  /* Video */
  const vthumb = (v, cls = "") => window.ptArt ? `<div class="pp-vthumb pp-hasart ${cls}">${window.ptArt.video(v)}<span>${v.dur}</span></div>` : `<div class="pp-vthumb ${cls}" style="--h:${Math.floor(rng(`v${v.id}`)() * 360)}">${ic("play")}<span>${v.dur}</span></div>`;
  R.video = ([mode, arg]) => {
    if (mode === "w") {
      const v = VIDEOS[Number(arg)] ?? VIDEOS[0];
      const liked = store.get("ptLikes", []).includes(v.id);
      const subs = store.get("ptSubs", []).includes(v.ch);
      const comments = store.get("ptComments", {})[`v${v.id}`] ?? [];
      return {
        title: v.title, crumbs: [["動画", "video"], [v.cat, `video/c/${v.cat}`]], menu: "video", wide: false,
        main: `<div class="pp-player" style="--h:${Math.floor(rng(`v${v.id}`)() * 360)}">${window.ptArt ? `<div class="pp-player-art">${window.ptArt.video(v)}</div>` : ""}<button type="button" data-play>${ic("play")}</button><div class="pp-bar"><i data-progress></i></div><span data-time>0:00 / ${v.dur}</span></div>
          <h2 class="pp-vtitle">${esc(v.title)}</h2>
          <div class="pp-vmeta"><span>${num(v.views)}回視聴 · ${v.days}日前</span><button type="button" class="pp-btn" data-like>${ic("thumbs-up")}<b>${num(v.likes + (liked ? 1 : 0))}</b></button><button type="button" class="pp-btn" data-share>${ic("share-2")}共有</button></div>
          <div class="pp-channel">${thumb(v.ch, "user", "", "avatar")}<b>${esc(v.ch)}</b><button type="button" class="pp-btn ${subs ? "" : "red"}" data-sub>${subs ? "登録済み" : "チャンネル登録"}</button></div>
          <p class="pp-desc">この動画は架空の動画です。実際には再生されませんが、プログレスバーは進みます。</p>
          ${box(`コメント（${comments.length}件）`, `<form class="pp-form pp-inline" data-comment="v${v.id}"><input name="text" placeholder="コメントを追加" required><button class="pp-btn red">投稿</button></form><ul class="pp-comments">${comments.map((c) => `<li><b>${esc(c.name)}</b> <small>${c.at}</small><p>${esc(c.text)}</p></li>`).join("") || "<li class='pp-empty'>最初のコメントを書いてみましょう。</li>"}</ul>`)}
          ${box("関連動画", `<div class="pp-vgrid">${VIDEOS.filter((x) => x.id !== v.id).slice(0, 6).map(vcard).join("")}</div>`)}`,
        mount(root) {
          const parts = v.dur.split(":").map(Number);
          const total = parts.reduce((s, x) => s * 60 + x, 0);
          let pos = 0; let timer = null;
          const fmt = (s) => (total >= 3600 ? `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, "0")}` : `${Math.floor(s / 60)}`) + `:${String(Math.floor(s % 60)).padStart(2, "0")}`;
          const playBtn = $("[data-play]", root);
          root.addEventListener("click", (e) => {
            if (e.target.closest("[data-play]")) {
              if (timer) { clearInterval(timer); timer = null; playBtn.innerHTML = ic("play"); return; }
              playBtn.innerHTML = ic("pause");
              timer = setInterval(() => {
                pos = Math.min(total, pos + Math.max(1, total / 120));
                $("[data-progress]", root).style.width = `${(pos / total) * 100}%`;
                $("[data-time]", root).textContent = `${fmt(pos)} / ${v.dur}`;
                if (pos >= total) { clearInterval(timer); timer = null; playBtn.innerHTML = ic("rotate-ccw"); pos = 0; }
              }, 250);
              cleanups.push(() => clearInterval(timer));
            }
            if (e.target.closest("[data-like]")) {
              const l = store.get("ptLikes", []);
              store.set("ptLikes", l.includes(v.id) ? l.filter((x) => x !== v.id) : [...l, v.id]);
              $("[data-like] b", root).textContent = num(v.likes + (store.get("ptLikes", []).includes(v.id) ? 1 : 0));
            }
            const sub = e.target.closest("[data-sub]");
            if (sub) {
              const s = store.get("ptSubs", []);
              const on = !s.includes(v.ch);
              store.set("ptSubs", on ? [...s, v.ch] : s.filter((x) => x !== v.ch));
              sub.textContent = on ? "登録済み" : "チャンネル登録";
              sub.classList.toggle("red", !on);
            }
          });
        },
      };
    }
    const cat = mode === "c" && VIDEO_CATS.includes(arg) ? arg : "すべて";
    const q = mode === "q" ? arg : "";
    const list = VIDEOS.filter((v) => (cat === "すべて" || v.cat === cat) && (!q || v.title.includes(q) || v.ch.includes(q)));
    return {
      title: q ? `「${q}」の動画` : "動画", crumbs: cat !== "すべて" || q ? [["動画", "video"]] : [], menu: "video", sub: "話題の動画をチェック",
      main: `<nav class="pp-tabs">${VIDEO_CATS.map((c) => `<a href="#" data-go="${c === "すべて" ? "video" : `video/c/${c}`}" class="${c === cat && !q ? "on" : ""}">${c}</a>`).join("")}</nav><div class="pp-vgrid">${list.map(vcard).join("") || `<p class="pp-empty">動画が見つかりませんでした。</p>`}</div>`,
    };
  };
  function vcard(v) { return `<a href="#" class="pp-vcard" data-go="video/w/${v.id}">${vthumb(v)}<b>${esc(v.title)}</b><small>${esc(v.ch)}<br>${num(v.views)}回視聴 · ${v.days}日前</small></a>`; }

  /* Lottery */
  R.lottery = () => {
    const past = Array.from({ length: 5 }, (_, i) => { const r = rng(`loto${i}${today.getMonth()}`); const s = new Set(); while (s.size < 7) s.add(1 + Math.floor(r() * 43)); const a = [...s]; const d = new Date(today); d.setDate(d.getDate() - 7 * (i + 1)); return { d, nums: a.slice(0, 6).sort((x, y) => x - y), bonus: a[6], no: 1999 - i }; });
    return {
      title: "宝くじ（ロト6）", menu: "lottery", sub: "1〜43から6つの数字を選ぼう · 1口 0円",
      main: `<div class="pp-loto"><div class="pp-loto-grid" data-grid>${Array.from({ length: 43 }, (_, i) => `<button type="button" data-n="${i + 1}">${i + 1}</button>`).join("")}</div>
        <div class="pp-loto-side"><p>選択中：<b data-picked>なし</b></p><div class="pp-actions"><button type="button" class="pp-btn" data-quick>クイックピック</button><button type="button" class="pp-btn" data-clear>クリア</button></div><button type="button" class="pp-btn red big" data-buy disabled>購入して抽せん（0円）</button><div class="pp-balls" data-draw></div><p data-result></p></div></div>
        ${box("当せん金", table([["1等（6個一致）", "2億円（表示のみ）"], ["2等（5個＋ボーナス）", "1,000万円（表示のみ）"], ["3等（5個一致）", "30万円（表示のみ）"], ["4等（4個一致）", "6,800円（表示のみ）"], ["5等（3個一致）", "1,000円（表示のみ）"]]))}
        ${box("あなたの購入履歴", `<ul class="pp-links" data-hist></ul>`)}
        ${box("過去の当せん番号", `<table class="pp-table pp-center"><tr><th>回</th><th>抽せん日</th><th>本数字</th><th>ボーナス</th></tr>${past.map((p) => `<tr><td>第${p.no}回</td><td>${p.d.toLocaleDateString("ja-JP")}</td><td>${p.nums.map((n) => `<span class="pp-ball">${n}</span>`).join("")}</td><td><span class="pp-ball b">${p.bonus}</span></td></tr>`).join("")}</table>`)}`,
      mount(root) {
        const picked = new Set();
        const sync = () => {
          for (const b of $$("[data-n]", root)) b.classList.toggle("on", picked.has(Number(b.dataset.n)));
          $("[data-picked]", root).textContent = picked.size ? [...picked].sort((a, b) => a - b).join(" · ") : "なし";
          $("[data-buy]", root).disabled = picked.size !== 6;
        };
        const hist = () => { $("[data-hist]", root).innerHTML = store.get("ptLoto", []).map((h) => `<li>${h.at} · ${h.nums.join(" ")} → <b>${h.rank}</b></li>`).join("") || "<li class='pp-empty'>まだ購入していません。</li>"; };
        root.addEventListener("click", (e) => {
          const n = e.target.closest("[data-n]");
          if (n) { const v = Number(n.dataset.n); if (picked.has(v)) picked.delete(v); else if (picked.size < 6) picked.add(v); sync(); }
          if (e.target.closest("[data-clear]")) { picked.clear(); sync(); }
          if (e.target.closest("[data-quick]")) { picked.clear(); while (picked.size < 6) picked.add(1 + Math.floor(Math.random() * 43)); sync(); }
          if (e.target.closest("[data-buy]") && picked.size === 6) {
            const s = new Set();
            while (s.size < 7) s.add(1 + Math.floor(Math.random() * 43));
            const draw = [...s];
            const main = draw.slice(0, 6).sort((a, b) => a - b);
            const area = $("[data-draw]", root);
            area.innerHTML = "";
            $("[data-buy]", root).disabled = true;
            draw.forEach((d, i) => later(() => {
              area.insertAdjacentHTML("beforeend", `<span class="pp-ball ${i === 6 ? "b" : ""} ${picked.has(d) ? "hit" : ""}">${d}</span>`);
              if (i < 6) return;
              const hit = main.filter((x) => picked.has(x)).length;
              const bonus = picked.has(draw[6]);
              const rank = hit === 6 ? "1等" : hit === 5 && bonus ? "2等" : hit === 5 ? "3等" : hit === 4 ? "4等" : hit === 3 ? "5等" : "ハズレ";
              $("[data-result]", root).innerHTML = `${hit}個一致${bonus ? "＋ボーナス" : ""} → <b class="pp-hot">${rank}</b>`;
              const h = store.get("ptLoto", []);
              h.unshift({ at: stamp(), nums: [...picked].sort((a, b) => a - b), rank });
              store.set("ptLoto", h.slice(0, 10));
              if (rank !== "ハズレ") notice(`ロト6で${rank}に当せんしました！（表示のみ）`, "【宝くじ】");
              hist();
              sync();
            }, 400 * (i + 1)));
          }
        });
        sync();
        hist();
      },
    };
  };

  /* Finance */
  const MARKETS = [["Glaze225", 38450], ["ドーナツ指数", 1212], ["ノリ総合", 2650], ["シナジー500", 5120], ["ドル/円", 151.2], ["ユーロ/円", 163.8], ["ポイント/円", 0]];
  const STOCKS = [["1212", "ドーナツ本舗"], ["4004", "Glaze"], ["5050", "ポイント研究所"], ["7777", "開運堂"], ["8282", "家電のシナジー"], ["3939", "Glazeコーヒー"], ["6060", "ドーナツゲームス"], ["2929", "グレーズ不動産"], ["1010", "if文ホールディングス"], ["8008", "湯けむり観光"]].map(([code, name], i) => ({ code, name, price: 500 + Math.floor(rng(`st${code}`)() * 9000) }));
  let fin = null;
  function ensureFin() {
    if (!fin) {
      fin = { sel: 0, mk: MARKETS.map(([n, v]) => ({ n, v, open: v, hist: Array.from({ length: 60 }, () => v) })), st: STOCKS.map((s) => ({ ...s, open: s.price })) };
      for (const m of fin.mk) { let v = m.open; m.hist = m.hist.map(() => (v = v * (1 + (Math.random() - 0.5) * 0.004))); m.v = v; }
    }
    return fin;
  }
  function tickFin() {
    for (const m of fin.mk) { if (m.open) { m.v *= 1 + (Math.random() - 0.5) * 0.003; m.hist.push(m.v); m.hist.shift(); } }
    for (const s of fin.st) s.price = Math.max(1, Math.round(s.price * (1 + (Math.random() - 0.5) * 0.01)));
  }
  R.finance = () => ({
    title: "ファイナンス", menu: "finance", sub: "株価・為替（すべて架空・リアルタイム風）",
    main: `<div class="pp-fin-top" data-mk></div>${box(`${ic("chart-line")}<span data-cname>Glaze225</span> チャート`, `<svg class="pp-chart" viewBox="0 0 600 180" preserveAspectRatio="none" data-chart></svg>`)}
      <div class="pp-two">${box("値上がり率ランキング", `<table class="pp-table" data-up></table>`)}${box("値下がり率ランキング", `<table class="pp-table" data-down></table>`)}</div>
      ${box("個別銘柄", `<table class="pp-table" data-st></table>`)}<p class="pp-note">※表示される数値はすべて架空です。投資の判断には使わないでください。</p>`,
    mount(root) {
      ensureFin();
      const pct = (v, o) => (o ? ((v - o) / o) * 100 : 0);
      const sign = (x, d = 2) => `${x > 0 ? "+" : ""}${x.toFixed(d)}`;
      const cls = (x) => (x > 0 ? "up" : x < 0 ? "down" : "");
      const dec = (m) => (m.v < 1000 ? 2 : 0);
      const draw = () => {
        $("[data-mk]", root).innerHTML = fin.mk.map((m, i) => `<button type="button" data-sel="${i}" class="${i === fin.sel ? "on" : ""}"><small>${m.n}</small><b>${m.v.toLocaleString("ja-JP", { maximumFractionDigits: dec(m), minimumFractionDigits: dec(m) })}</b><em class="${cls(m.v - m.open)}">${sign(m.v - m.open, dec(m))}（${sign(pct(m.v, m.open))}%）</em></button>`).join("");
        const m = fin.mk[fin.sel];
        $("[data-cname]", root).textContent = m.n;
        const min = Math.min(...m.hist); const max = Math.max(...m.hist) || 1; const span = max - min || 1;
        const pts = m.hist.map((v, i) => `${(i / (m.hist.length - 1)) * 600},${170 - ((v - min) / span) * 160}`).join(" ");
        const col = m.v >= m.open ? "#e60012" : "#0050c8";
        $("[data-chart]", root).innerHTML = `${[0, 1, 2, 3].map((k) => `<line x1="0" x2="600" y1="${10 + k * 53}" y2="${10 + k * 53}" stroke="#ddd"/>`).join("")}<polygon points="0,180 ${pts} 600,180" fill="${col}" opacity=".08"/><polyline points="${pts}" fill="none" stroke="${col}" stroke-width="2"/><text x="4" y="14" font-size="11" fill="#666">${max.toFixed(dec(m))}</text><text x="4" y="176" font-size="11" fill="#666">${min.toFixed(dec(m))}</text>`;
        const sorted = [...fin.st].sort((a, b) => pct(b.price, b.open) - pct(a.price, a.open));
        const row = (s) => `<tr><td>${s.code}</td><td><a href="#" data-ask="${s.name}の株価は？">${s.name}</a></td><td>${num(s.price)}</td><td class="${cls(s.price - s.open)}">${sign(pct(s.price, s.open))}%</td></tr>`;
        $("[data-up]", root).innerHTML = `<tr><th>コード</th><th>銘柄</th><th>株価</th><th>前日比</th></tr>${sorted.slice(0, 5).map(row).join("")}`;
        $("[data-down]", root).innerHTML = `<tr><th>コード</th><th>銘柄</th><th>株価</th><th>前日比</th></tr>${sorted.slice(-5).reverse().map(row).join("")}`;
        $("[data-st]", root).innerHTML = `<tr><th>コード</th><th>銘柄</th><th>株価</th><th>前日比</th></tr>${fin.st.map(row).join("")}`;
      };
      root.addEventListener("click", (e) => { const b = e.target.closest("[data-sel]"); if (b) { fin.sel = Number(b.dataset.sel); draw(); } });
      every(() => { tickFin(); draw(); }, 2000);
      draw();
    },
  });

  /* Gourmet */
  R.food = ([id]) => {
    if (id !== undefined && RESTS[Number(id)]) {
      const s = RESTS[Number(id)];
      const r = rng(`menu${s.id}`);
      const menu = ["本日のおすすめ", "季節のコース", "ドーナツ（デザート）", "ランチセット", "グラスドリンク"].map((m) => [m, yen(Math.round((s.lunch * (0.5 + r() * 2)) / 10) * 10)]);
      return {
        title: s.name, crumbs: [["グルメ", "food"], [s.area, "food"]], menu: "food", sub: `${s.genre} · ${s.access}`,
        main: `<div class="pp-product">${thumb(`rest${s.id}`, "utensils", s.genre, "square")}<div><p class="pp-score">${stars(s.rating)} <b>${s.rating.toFixed(2)}</b> <small>口コミ ${num(s.reviews)}件</small></p>
          ${table([["ジャンル", s.genre], ["予算", `夜 ${yen(s.dinner)}〜 / 昼 ${yen(s.lunch)}〜`], ["アクセス", s.access], ["営業時間", "11:30〜14:00 / 17:30〜22:00"], ["定休日", "不定休"], ["席数", "24席（個室あり）"]])}
          <div class="pp-actions"><button type="button" class="pp-btn red" data-go="form/food/${s.id}">${ic("calendar")}ネット予約（ポイント付き）</button></div></div></div>
          ${box("メニュー", table(menu))}
          ${box("口コミ", `<ul class="pp-comments">${["ドーナツが絶品でした。", "雰囲気が良く、接客も丁寧。", "コスパ最高です。", "また行きたい。"].map((t, i) => `<li>${stars(5 - (i % 2))} <b>食べ歩きユーザー${i + 1}</b><p>${t}</p></li>`).join("")}</ul>`)}`,
      };
    }
    return {
      title: "グルメ", menu: "food", sub: "レストラン検索・ネット予約",
      main: `<form class="pp-form pp-search-box" data-food><div class="pp-row">${field("area", "エリア", "select", { options: ["すべて", ...new Set(RESTS.map((s) => s.area))] })}${field("genre", "ジャンル", "select", { options: ["すべて", ...new Set(RESTS.map((s) => s.genre))] })}${field("budget", "予算（夜）", "select", { options: ["指定なし", "〜3,000円", "〜6,000円", "〜15,000円"] })}${field("sort", "並び順", "select", { options: ["評価の高い順", "口コミ数順", "予算の安い順"] })}</div></form><div data-rests></div>`,
      mount(root) {
        const form = $("[data-food]", root);
        const draw = () => {
          const b = { "〜3,000円": 3000, "〜6,000円": 6000, "〜15,000円": 15000 }[form.budget.value] ?? Infinity;
          const list = RESTS.filter((s) => (form.area.value === "すべて" || s.area === form.area.value) && (form.genre.value === "すべて" || s.genre === form.genre.value) && s.dinner <= b);
          if (form.sort.value === "評価の高い順") list.sort((a, c) => c.rating - a.rating);
          if (form.sort.value === "口コミ数順") list.sort((a, c) => c.reviews - a.reviews);
          if (form.sort.value === "予算の安い順") list.sort((a, c) => a.dinner - c.dinner);
          $("[data-rests]", root).innerHTML = list.map((s, i) => `<div class="pp-row-card"><span class="pp-n n${Math.min(i, 3)}">${i + 1}</span>${thumb(`rest${s.id}`, "utensils", "", "mini")}<div><a href="#" data-go="food/${s.id}"><b>${esc(s.name)}</b></a><br><small>${s.area} · ${s.genre} · ${s.access}</small><br>${stars(s.rating)} <b class="pp-hot">${s.rating.toFixed(2)}</b> <small>口コミ ${num(s.reviews)}件</small></div><div class="pp-row-price"><small>夜 ${yen(s.dinner)}〜<br>昼 ${yen(s.lunch)}〜</small><button type="button" class="pp-btn red" data-go="form/food/${s.id}">予約</button></div></div>`).join("") || `<p class="pp-empty">条件に合うお店はありません。</p>`;
        };
        form.addEventListener("change", draw);
        draw();
      },
    };
  };

  /* Konkatsu */
  R.love = () => ({
    title: "婚活", menu: "love", sub: "素敵な出会いを応援 · プロフィールはすべて架空です",
    main: `<div class="pp-toolbar"><label>年齢 <select data-age><option>すべて</option><option>20代</option><option>30代</option><option>40代</option></select></label><label>地域 <select data-area><option>すべて</option>${[...new Set(PROFILES.map((p) => p.area))].map((a) => `<option>${a}</option>`).join("")}</select></label><span>本日の残りいいね <b data-left></b>回</span></div>
      <div class="pp-profiles" data-profiles></div>${box(`${ic("heart")}マッチングした人`, `<ul class="pp-links" data-matches></ul>`)}`,
    mount(root) {
      const state = () => store.get("ptLove", { day: dayKey, used: 0, liked: [], matched: [] });
      const save = (s) => store.set("ptLove", s);
      let s = state();
      if (s.day !== dayKey) { s = { ...s, day: dayKey, used: 0 }; save(s); }
      const draw = () => {
        const age = $("[data-age]", root).value; const area = $("[data-area]", root).value;
        $("[data-left]", root).textContent = 10 - s.used;
        $("[data-profiles]", root).innerHTML = PROFILES.filter((p) => (age === "すべて" || `${Math.floor(p.age / 10) * 10}代` === age) && (area === "すべて" || p.area === area)).map((p) => `<div class="pp-profile">${thumb(`love${p.id}`, "", p.name.slice(0, 1), "avatar big")}<b>${p.name}（${p.age}）</b><small>${p.area} · ${p.job}</small><small>趣味：${p.hobby}</small><p>${p.comment}</p><button type="button" class="pp-btn ${s.liked.includes(p.id) ? "" : "red"}" data-like="${p.id}">${ic("heart")}${s.liked.includes(p.id) ? "いいね済み" : "いいね！"}</button></div>`).join("");
        $("[data-matches]", root).innerHTML = s.matched.map((id) => `<li>${ic("heart")}<b>${PROFILES[id].name}</b> さんとマッチングしました（${PROFILES[id].area}）</li>`).join("") || "<li class='pp-empty'>まだマッチングしていません。いいね！してみましょう。</li>";
      };
      root.addEventListener("change", draw);
      root.addEventListener("click", (e) => {
        const b = e.target.closest("[data-like]");
        if (!b) return;
        const id = Number(b.dataset.like);
        if (s.liked.includes(id)) return;
        if (s.used >= 10) return notice("本日のいいねは上限に達しました。明日またお越しください。");
        s.used++;
        s.liked.push(id);
        if (Math.random() < 0.4) { s.matched.push(id); notice(`${PROFILES[id].name} さんとマッチングしました！`, "【婚活】"); }
        save(s);
        draw();
      });
      draw();
    },
  });

  /* Manga */
  const MANGA_GENRES = ["すべて", ...new Set(MANGA.map((m) => m.genre))];
  const cover = (m, cls = "") => window.ptArt ? `<div class="pp-cover ${cls}">${window.ptArt.cover(m)}</div>` : thumb(`manga${m.id}`, m.icon, m.title, cls);
  const komaArt = (m, e, i) => window.ptArt ? window.ptArt.koma(m.char, m.eps[e].moods[i], `${m.id}-${e}-${i}`) : ic(m.icon);
  const mangaRead = () => store.get("ptMangaRead", []);
  const mangaLikes = () => store.get("ptMangaLikes", {});
  const mangaFavs = () => store.get("ptMangaFavs", []);
  const latestEp = (m) => m.eps.length - 1;
  const mangaCard = (m, rank) => `<a href="#" class="pp-mcard" data-go="manga/${m.id}">${cover(m)}${rank ? `<i class="pp-mrank r${rank}">${rank}</i>` : ""}<b>${esc(m.title)}</b><small>${esc(m.author)}</small><em>第${m.eps.length}話 更新${mangaRead().includes(`${m.id}/${latestEp(m)}`) ? "" : ' <span class="pp-tag">NEW</span>'}</em></a>`;
  R.manga = ([id, ep]) => {
    if (id === "g") {
      const genre = ep ?? "すべて";
      const list = MANGA.filter((m) => genre === "すべて" || m.genre === genre);
      return {
        title: genre === "すべて" ? "作品一覧" : `${genre}の作品`, crumbs: [["マンガ", "manga"]], menu: "manga",
        main: `<nav class="pp-tabs">${MANGA_GENRES.map((g) => `<a href="#" data-go="manga/g/${g}" class="${g === genre ? "on" : ""}">${g}</a>`).join("")}</nav><div class="pp-mgrid">${list.map((m) => mangaCard(m)).join("")}</div>`,
      };
    }
    const m = MANGA[Number(id)];
    if (m && ep !== undefined && m.eps[Number(ep)]) {
      const e = Number(ep);
      const x = m.eps[e];
      const key = `${m.id}/${e}`;
      if (!mangaRead().includes(key)) store.set("ptMangaRead", [...mangaRead(), key]);
      const base = 120 + Math.floor(rng(`ml${key}`)() * 900);
      const likeBtn = (on) => `${ic("heart")}${on ? "いいね済み" : "いいね！"} <b>${num(base + (on ? 1 : 0))}</b>`;
      const nav = `<div class="pp-actions pp-mnav">${e > 0 ? `<button type="button" class="pp-btn" data-go="manga/${m.id}/${e - 1}">◀ 前の話</button>` : ""}<button type="button" class="pp-btn" data-go="manga/${m.id}">作品トップ</button>${e < m.eps.length - 1 ? `<button type="button" class="pp-btn red" data-go="manga/${m.id}/${e + 1}">次の話 ▶</button>` : `<span class="pp-mnext">次回更新は明日0時！</span>`}</div>`;
      return {
        title: `${m.title} 第${e + 1}話「${x.title}」`, crumbs: [["マンガ", "manga"], [m.title, `manga/${m.id}`]], menu: "manga", sub: `作：${m.author} · 全話無料`,
        main: `<div class="pp-mhead"><b>第${e + 1}話</b><h2>${esc(x.title)}</h2></div>
          <div class="pp-koma">${x.lines.map((l, i) => `<div class="pp-panel"><span class="pp-pno">${i + 1}</span>${komaArt(m, e, i)}<span class="pp-bubble${l.length > 7 ? " long" : ""}">${esc(l)}</span></div>`).join("")}</div>
          <div class="pp-mlike"><button type="button" class="pp-btn ${mangaLikes()[key] ? "" : "red"}" data-mlike>${likeBtn(!!mangaLikes()[key])}</button><small>読んだら押してね！作者のはげみになります</small></div>
          ${nav}
          ${box("作者からひとこと", `<p class="pp-mnote">${ic("pen-line")}第${e + 1}話を読んでいただきありがとうございます！${["感想はコミュニティ掲示板へどうぞ。", "明日も0時に更新します。", "いいね、本当にうれしいです。"][e % 3]}<br><small>— ${esc(m.author)}</small></p>`)}
          ${box("この作品の話一覧", `<ul class="pp-links">${m.eps.map((y, i) => `<li class="${i === e ? "on" : ""}"><a href="#" data-go="manga/${m.id}/${i}">第${i + 1}話「${esc(y.title)}」</a><small>${mangaRead().includes(`${m.id}/${i}`) ? "既読" : '<span class="pp-tag">未読</span>'}</small></li>`).join("")}</ul>`)}`,
        mount(root) {
          root.addEventListener("click", (ev) => {
            const btn = ev.target.closest("[data-mlike]");
            if (!btn) return;
            const l = mangaLikes();
            l[key] ? delete l[key] : (l[key] = 1);
            store.set("ptMangaLikes", l);
            btn.classList.toggle("red", !l[key]);
            btn.innerHTML = likeBtn(!!l[key]);
          });
        },
      };
    }
    if (m) {
      const fav = mangaFavs().includes(m.id);
      return {
        title: m.title, crumbs: [["マンガ", "manga"], [m.genre, `manga/g/${m.genre}`]], menu: "manga", sub: `${m.author} · ${m.genre}`,
        main: `<div class="pp-product">${cover(m, "big")}<div>${table([["作者", esc(m.author)], ["ジャンル", m.genre], ["話数", `${m.eps.length}話（毎日0時更新）`], ["お気に入り", `${num(m.fans + (fav ? 1 : 0))}人`], ["料金", "全話無料"]])}<p class="pp-mdesc">${esc(m.desc)}</p><div class="pp-actions"><button type="button" class="pp-btn red" data-go="manga/${m.id}/0">第1話から読む</button><button type="button" class="pp-btn" data-go="manga/${m.id}/${latestEp(m)}">最新話を読む</button><button type="button" class="pp-btn" data-mfav>${ic("star")}${fav ? "お気に入り解除" : "お気に入りに追加"}</button></div></div></div>
          ${box("話一覧", `<ul class="pp-eps">${m.eps.map((x, i) => `<li><a href="#" data-go="manga/${m.id}/${i}"><span class="pp-epthumb">${komaArt(m, i, 0)}</span><b>第${i + 1}話「${esc(x.title)}」</b><small>${i === latestEp(m) ? '<span class="pp-tag">最新</span>' : ""}${mangaRead().includes(`${m.id}/${i}`) ? "既読" : "無料で読む ▸"}</small></a></li>`).join("")}</ul>`)}
          ${box("この作品を読んだ人はこんな作品も読んでいます", `<div class="pp-mgrid small">${MANGA.filter((x) => x.id !== m.id).slice(0, 4).map((x) => mangaCard(x)).join("")}</div>`)}`,
        mount(root) {
          root.addEventListener("click", (ev) => {
            if (!ev.target.closest("[data-mfav]")) return;
            const f = mangaFavs();
            store.set("ptMangaFavs", f.includes(m.id) ? f.filter((x) => x !== m.id) : [...f, m.id]);
            render();
          });
        },
      };
    }
    const ranked = [...MANGA].sort((a, b) => b.fans - a.fans);
    const favs = MANGA.filter((x) => mangaFavs().includes(x.id));
    return {
      title: "マンガ", menu: "manga", sub: "Glaze!マンガ · 4コマ毎日更新 · 全話無料",
      main: `<div class="pp-mbanner"><b>Glaze!マンガ</b><span>人気4コマが<em>全話無料</em>で読み放題！毎日0時更新</span></div>
        <nav class="pp-tabs">${MANGA_GENRES.map((g) => `<a href="#" data-go="manga/g/${g}">${g}</a>`).join("")}</nav>
        ${favs.length ? box(`${ic("star")}お気に入り`, `<div class="pp-mgrid small">${favs.map((x) => mangaCard(x)).join("")}</div>`) : ""}
        ${box(`${ic("trophy")}人気ランキング`, `<div class="pp-mgrid">${ranked.slice(0, 3).map((x, i) => mangaCard(x, i + 1)).join("")}</div>`)}
        ${box(`${ic("sparkles")}今日の更新`, `<ul class="pp-links">${MANGA.map((x) => `<li><a href="#" data-go="manga/${x.id}/${latestEp(x)}">${esc(x.title)} 第${x.eps.length}話「${esc(x.eps[latestEp(x)].title)}」</a><small>${esc(x.author)}${mangaRead().includes(`${x.id}/${latestEp(x)}`) ? "" : ' <span class="pp-tag">NEW</span>'}</small></li>`).join("")}</ul>`)}
        ${box(`${ic("book-image")}作品一覧`, `<div class="pp-mgrid small">${MANGA.map((x) => mangaCard(x)).join("")}</div>`)}`,
    };
  };

  /* Community */
  R.community = ([board, thread]) => {
    const posts = store.get("ptBoard", {});
    const threadsOf = (b) => [...(SEED_THREADS[b] ?? []).map(([t, replies], i) => ({ id: `s${i}`, title: t, posts: replies })), ...(posts[`${b}:list`] ?? [])];
    const bd = BOARDS.find((x) => x[0] === board);
    if (bd && thread !== undefined) {
      const th = threadsOf(board).find((t) => t.id === thread);
      if (th) {
        const all = [...th.posts.map((p) => (typeof p === "string" ? { name: "名無しさん", text: p, at: "" } : p)), ...(posts[`${board}:${thread}`] ?? [])];
        return {
          title: th.title, crumbs: [["コミュニティ", "community"], [bd[1], `community/${board}`]], menu: "community",
          main: `<dl class="pp-thread">${all.map((p, i) => `<dt>${i + 1} 名前：<b>${esc(p.name)}</b> ${p.at || today.toLocaleDateString("ja-JP")} ID:${rng(`${p.name}${i}`)().toString(36).slice(2, 10)}</dt><dd>${esc(p.text)}</dd>`).join("")}</dl>
            ${box("書き込む", `<form class="pp-form" data-post><div class="pp-row">${field("name", "名前", "text", { placeholder: "名無しさん", value: user()?.name ?? "" })}</div>${field("text", "本文", "textarea", { required: true })}<button class="pp-btn red">書き込む</button></form>`)}`,
          mount(root) {
            $("[data-post]", root).addEventListener("submit", (e) => {
              e.preventDefault();
              if (!validate(e.target)) return;
              const p = store.get("ptBoard", {});
              (p[`${board}:${thread}`] ??= []).push({ name: e.target.name.value.trim() || "名無しさん", text: e.target.text.value.trim(), at: stamp() });
              store.set("ptBoard", p);
              render();
            });
          },
        };
      }
    }
    if (bd) return {
      title: bd[1], crumbs: [["コミュニティ", "community"]], menu: "community", sub: bd[2],
      main: `<table class="pp-table"><tr><th>スレッド</th><th>レス</th></tr>${threadsOf(board).map((t) => `<tr><td><a href="#" data-go="community/${board}/${t.id}">${esc(t.title)}</a></td><td>${t.posts.length + (posts[`${board}:${t.id}`]?.length ?? 0)}</td></tr>`).join("")}</table>
        ${box("新しいスレッドを立てる", `<form class="pp-form" data-newthread>${field("title", "タイトル", "text", { required: true })}${field("text", "本文", "textarea", { required: true })}<button class="pp-btn red">スレッドを作成</button></form>`)}`,
      mount(root) {
        $("[data-newthread]", root).addEventListener("submit", (e) => {
          e.preventDefault();
          if (!validate(e.target)) return;
          const p = store.get("ptBoard", {});
          const id = `u${Date.now().toString(36)}`;
          (p[`${board}:list`] ??= []).unshift({ id, title: e.target.title.value.trim(), posts: [{ name: user()?.name ?? "名無しさん", text: e.target.text.value.trim(), at: stamp() }] });
          store.set("ptBoard", p);
          go(`community/${board}/${id}`);
        });
      },
    };
    return {
      title: "コミュニティ", menu: "community", sub: "みんなの掲示板",
      main: `<table class="pp-table"><tr><th>掲示板</th><th>説明</th><th>スレッド数</th></tr>${BOARDS.map(([k, n, d]) => `<tr><td><a href="#" data-go="community/${k}">${ic("message-square-text")}${n}</a></td><td>${d}</td><td>${threadsOf(k).length}</td></tr>`).join("")}</table><p class="pp-note">※書き込みはこのブラウザにのみ保存されます。</p>`,
    };
  };

  /* Blog */
  R.blog = ([id]) => {
    const b = BLOG[Number(id)];
    if (b) return { title: b.title, crumbs: [["ブログ", "blog"]], menu: "blog", sub: `${b.date} · Glaze公式ブログ`, main: `<article class="pp-article">${thumb(`blog${b.id}`, "pen-line", "", "wide")}<p>${esc(b.body)}</p></article><div class="pp-actions">${BLOG[b.id + 1] ? `<button type="button" class="pp-btn" data-go="blog/${b.id + 1}">◀ 前の記事</button>` : ""}${BLOG[b.id - 1] ? `<button type="button" class="pp-btn" data-go="blog/${b.id - 1}">次の記事 ▶</button>` : ""}</div>` };
    return { title: "Glaze公式ブログ", menu: "blog", sub: "スタッフが毎日（気が向いたら）更新", main: BLOG.map((x) => `<div class="pp-row-card">${thumb(`blog${x.id}`, "pen-line", "", "mini")}<div><small>${x.date}</small><br><a href="#" data-go="blog/${x.id}"><b>${esc(x.title)}</b></a><p>${esc(x.body.slice(0, 60))}…</p></div></div>`).join("") };
  };

  /* Kuji, points, coupons */
  R.kuji = () => {
    const days = store.get("ptKujiDays", []);
    const drawn = localStorage.getItem("ptKuji") === dayKey;
    const PRIZES = [["大当たり", "ドーナツ 0個", 0], ["3等", "Glazeポイント 1pt", 1], ["ハズレ", "また明日挑戦してね", 0], ["4等", "ドーナツの穴 1個", 0], ["2等", "お年玉 0円", 0]];
    return {
      title: "毎日くじ", menu: "kuji", sub: "1日1回 無料 · 7日連続でスタンプコンプリート",
      main: `<div class="pp-kuji">${[0, 1, 2].map((i) => `<button type="button" data-box="${i}" ${drawn ? "disabled" : ""}>${ic("gift")}<span>${drawn ? "本日終了" : "ここを選ぶ"}</span></button>`).join("")}</div><p class="pp-center-text" data-msg>${drawn ? "本日のくじは終了しました。また明日お越しください！" : "3つの箱から1つを選んでください。"}</p>
        ${box("スタンプカード", `<div class="pp-stamps">${Array.from({ length: 7 }, (_, i) => `<i class="${i < days.length % 8 ? "on" : ""}">${i < days.length % 8 ? ic("check") : i + 1}</i>`).join("")}</div><small>7個そろうと「何か」がもらえます。</small>`)}
        ${box("くじ履歴", `<ul class="pp-links">${store.get("ptKujiLog", []).map((l) => `<li>${l.at} · ${l.text}</li>`).join("") || "<li class='pp-empty'>まだ引いていません。</li>"}</ul>`)}`,
      mount(root) {
        root.addEventListener("click", (e) => {
          const b = e.target.closest("[data-box]");
          if (!b || localStorage.getItem("ptKuji") === dayKey) return;
          localStorage.setItem("ptKuji", dayKey);
          const [rank, text, pt] = PRIZES[Math.floor(Math.random() * PRIZES.length)];
          store.set("ptKujiDays", [...days, dayKey]);
          const log = store.get("ptKujiLog", []);
          log.unshift({ at: stamp(), text: `${rank}：${text}` });
          store.set("ptKujiLog", log.slice(0, 20));
          addPoints(`毎日くじ（${rank}）`, pt);
          for (const x of $$("[data-box]", root)) { x.disabled = true; x.classList.toggle("on", x === b); }
          b.innerHTML = `${ic(rank === "ハズレ" ? "x" : "party-popper")}<span><b>${rank}</b><br>${text}</span>`;
          $("[data-msg]", root).textContent = `${rank}！ ${text}`;
          notice(`毎日くじ：${rank}（${text}）`, "【くじ】");
          later(render, 2500);
        });
      },
    };
  };
  R.points = () => {
    const log = store.get("ptPoints", []);
    const total = pointTotal();
    return {
      title: "ポイント通帳", menu: "points", sub: "Glazeポイントの獲得・利用履歴",
      main: `<div class="pp-pointbox"><div><small>現在のポイント</small><b>${num(total)}<small>pt</small></b></div><div><small>会員ランク</small><b class="pp-rank-label">${total >= 10 ? "シルバー" : "ブロンズ"}</b></div><div><small>有効期限</small><b>1分</b></div></div>
        <table class="pp-table"><tr><th>日時</th><th>内容</th><th>ポイント</th></tr>${log.map((l) => `<tr><td>${l.at}</td><td>${esc(l.label)}</td><td class="${l.pt ? "up" : ""}">+${l.pt}pt</td></tr>`).join("") || `<tr><td colspan="3" class="pp-empty">まだ履歴はありません。</td></tr>`}</table>
        ${box("ポイントを貯める", `<div class="pp-chips"><a href="#" data-go="kuji">毎日くじ</a><a href="#" data-go="campaign/a">キャンペーンにエントリー</a><a href="#" data-go="shop">ショッピング</a><a href="#" data-go="coupon">クーポン</a><a href="#" data-go="present">当選プレゼント</a></div>`)}`,
    };
  };
  R.coupon = () => ({
    title: "クーポン", menu: "coupon", sub: "獲得したクーポンはショッピングで使えます（0円の商品に限る）",
    main: `<div class="pp-coupons" data-coupons></div>`,
    mount(root) {
      const draw = () => { const own = store.get("ptCoupons", []); $("[data-coupons]", root).innerHTML = COUPONS.map(([code, title, note, i]) => `<div class="pp-coupon ${own.includes(code) ? "got" : ""}">${ic(i)}<div><b>${title}</b><code>${code}</code><small>${note}</small></div><button type="button" class="pp-btn ${own.includes(code) ? "" : "red"}" data-get="${code}">${own.includes(code) ? "使う" : "獲得する"}</button></div>`).join(""); };
      root.addEventListener("click", (e) => {
        const b = e.target.closest("[data-get]");
        if (!b) return;
        const own = store.get("ptCoupons", []);
        if (own.includes(b.dataset.get)) return go("shop");
        store.set("ptCoupons", [...own, b.dataset.get]);
        addPoints(`クーポン獲得（${b.dataset.get}）`, 0);
        notice(`クーポン ${b.dataset.get} を獲得しました。`);
        draw();
      });
      draw();
    },
  });
  R.campaign = ([id]) => {
    const c = CAMPAIGNS[id] ?? CAMPAIGNS.a;
    const key = id in CAMPAIGNS ? id : "a";
    const entered = store.get("ptEntries", []).includes(key);
    return {
      title: c.title, crumbs: [["キャンペーン", "campaign/a"]], menu: "points", icon: c.icon, sub: c.sub,
      main: `<div class="pp-camp c-${key}"><b>${c.title}</b><span>${c.sub}</span></div>
        ${table([["期間", c.period], ["対象", c.target], ["特典", c.perk], ["状態", entered ? '<b class="pp-ok">エントリー済み</b>' : "未エントリー"]])}
        ${box("参加方法", `<ol class="pp-steps">${c.steps.map((s, i) => `<li><b>STEP ${i + 1}</b> ${s}</li>`).join("")}</ol>`)}
        <div class="pp-actions"><button type="button" class="pp-btn red big" data-entry ${entered ? "disabled" : ""}>${entered ? "エントリー済み" : "今すぐエントリー（無料）"}</button></div>
        <p class="pp-note">※ポイント付与は翌々々月末を予定しています。付与されるポイントは0ptです。※本キャンペーンは架空のものです。</p>
        ${box("その他のキャンペーン", `<div class="pp-chips">${Object.entries(CAMPAIGNS).map(([k, x]) => `<a href="#" data-go="campaign/${k}" class="${k === key ? "on" : ""}">${x.title}</a>`).join("")}</div>`)}`,
      mount(root) {
        root.addEventListener("click", (e) => {
          if (!e.target.closest("[data-entry]")) return;
          store.set("ptEntries", [...new Set([...store.get("ptEntries", []), key])]);
          addPoints(`${c.title} エントリー`, 0);
          notice(`「${c.title}」にエントリーしました。`);
          render();
        });
      },
    };
  };
  R.present = () => ({
    title: "当選プレゼント受け取り", menu: "points", icon: "gift", sub: "本日 1,000,000 人目の訪問者さまへ",
    main: store.get("ptPresent", null) === dayKey ? `<p class="pp-ok">${ic("check")}本日のプレゼントは受け取り済みです。</p><div class="pp-actions"><button type="button" class="pp-btn" data-go="points">ポイント通帳を見る</button></div>` : `<div class="pp-camp c-a"><b>★☆★ おめでとうございます ★☆★</b><span>特別プレゼント Glazeポイント 0pt</span></div>
      <form class="pp-form" data-present>${field("name", "お名前", "text", { required: true, value: user()?.name ?? "" })}${field("pref", "お届け先の都道府県", "select", { options: ["東京都", "大阪府", "北海道", "京都府", "福岡県", "沖縄県", "その他"] })}${field("agree", "プレゼントが0ptであることに同意します", "checkbox", { required: true })}<button class="pp-btn red big">受け取る</button></form>`,
    mount(root) {
      $("[data-present]", root)?.addEventListener("submit", (e) => {
        e.preventDefault();
        if (!validate(e.target)) return;
        store.set("ptPresent", dayKey);
        addPoints("当選プレゼント", 0);
        notice("当選プレゼント 0pt を受け取りました。");
        done(root, "受け取りが完了しました", [["獲得ポイント", "0pt"], ["有効期限", "本日中（たった今）"]], [["ポイント通帳", "points"], ["トップへ", ""]]);
      });
    },
  });

  /* Sponsor landing pages */
  R.sponsor = ([id]) => {
    const list = window.ptSponsored ?? [];
    const [t, u, d] = list[Number(id)] ?? list[0] ?? ["広告", "example.jp", ""];
    return {
      title: t, menu: "", icon: "megaphone", crumbs: [["スポンサー", "sponsor/0"]], sub: `<span class="pp-tag">広告</span>${esc(u)}`,
      main: `<div class="pp-lp"><p class="pp-lp-kicker">＼ 今だけ ／</p><h2>${esc(t)}</h2><p>${esc(d)}</p></div>
        <div class="pp-three">${["実績No.1（自社調べ）", "初心者でも安心", "今なら特典つき"].map((x, i) => `<div>${ic(["trophy", "smile", "gift"][i])}<b>${x}</b><small>詳しくは下記フォームからお問い合わせください。</small></div>`).join("")}</div>
        ${box("お客様の声", `<ul class="pp-comments">${["人生が変わりました（個人の感想です）", "思っていたより普通でした（個人の感想です）", "家族に勧めました（個人の感想です）"].map((x, i) => `<li>${stars(5 - i)} <b>${["30代", "40代", "20代"][i]}・${["東京", "大阪", "福岡"][i]}</b><p>${x}</p></li>`).join("")}</ul>`)}
        ${box("資料請求（無料）", `<form class="pp-form" data-lp>${field("name", "お名前", "text", { required: true })}${field("mail", "メールアドレス", "email", { required: true })}<button class="pp-btn red big">無料で資料請求する</button><p class="pp-note">※この広告と広告主は架空のものです。入力内容は送信されません。</p></form>`)}`,
      mount(root) {
        $("[data-lp]", root).addEventListener("submit", (e) => {
          e.preventDefault();
          if (!validate(e.target)) return;
          const no = record("資料請求", t, u);
          done(root, "資料請求を受け付けました", [["受付番号", no], ["発送予定", "未定"]], [["トップへ", ""]]);
        });
      },
    };
  };

  /* Forms: reservations / applications */
  const FORMS = {
    travel: { what: "予約", target: (id) => PLANS[id]?.name, back: (id) => [["トラベル", "travel"], [PLANS[id]?.name, `travel/plan/${id}`]], fields: () => [field("name", "代表者氏名", "text", { required: true, value: user()?.name ?? "" }), field("date", "チェックイン日", "date", { required: true }), field("people", "人数", "select", { options: ["1名", "2名", "3名", "4名"] }), field("note", "ご要望", "textarea")] },
    food: { what: "予約", target: (id) => RESTS[id]?.name, back: (id) => [["グルメ", "food"], [RESTS[id]?.name, `food/${id}`]], fields: () => [field("name", "予約者氏名", "text", { required: true, value: user()?.name ?? "" }), field("date", "来店日", "date", { required: true }), field("time", "時間", "select", { options: ["11:30", "12:00", "12:30", "18:00", "18:30", "19:00", "19:30", "20:00"] }), field("people", "人数", "select", { options: ["1名", "2名", "3名", "4名", "5名以上"] })] },
    estate: { what: "内見予約", target: (id) => PROPS[id]?.name, back: (id) => [["不動産", "estate"], [PROPS[id]?.name, `estate/${id}`]], fields: () => [field("name", "お名前", "text", { required: true, value: user()?.name ?? "" }), field("date", "内見希望日", "date", { required: true }), field("time", "時間帯", "select", { options: ["午前", "午後", "夕方"] }), field("tel", "電話番号", "tel", { placeholder: "000-0000-0000" })] },
    job: { what: "応募", target: (id) => JOBS[id]?.title, back: (id) => [["求人", "jobs"], [JOBS[id]?.title, `jobs/${id}`]], fields: () => [field("name", "氏名", "text", { required: true, value: user()?.name ?? "" }), field("age", "年齢", "number", { required: true }), field("mail", "メールアドレス", "email", { required: true }), field("pr", "自己PR", "textarea", { placeholder: "ドーナツへの想いなど" })] },
  };
  R.form = ([kind, id]) => {
    const f = FORMS[kind];
    const n = Number(id);
    if (!f || !f.target(n)) return R.notfound();
    return {
      title: `${f.what}フォーム`, crumbs: f.back(n), menu: { travel: "travel", food: "food", estate: "estate", job: "jobs" }[kind], icon: "clipboard-list", sub: esc(f.target(n)),
      main: `<form class="pp-form" data-res><p class="pp-meta">対象：<b>${esc(f.target(n))}</b></p>${f.fields().join("")}${field("agree", "利用規約に同意する", "checkbox", { required: true })}<div class="pp-actions"><button class="pp-btn red big">${f.what}を確定する</button></div><p class="pp-note">※実際の${f.what}は行われません。</p></form>`,
      mount(root) {
        $("[data-res]", root).addEventListener("submit", (e) => {
          e.preventDefault();
          if (!validate(e.target)) return;
          const fd = new FormData(e.target);
          const detail = [fd.get("date"), fd.get("time"), fd.get("people")].filter(Boolean).join(" ");
          const no = record(f.what, f.target(n), detail);
          notice(`${esc(f.target(n))} の${f.what}を受け付けました（${no}）`);
          done(root, `${f.what}が完了しました`, [["受付番号", no], ["対象", esc(f.target(n))], ["内容", esc(detail || "—")]], [["マイページで確認", "mypage"], ["トップへ", ""]]);
        });
      },
    };
  };

  /* Account */
  R.login = () => ({
    title: "ログイン", menu: "mypage", icon: "log-in", sub: "Glaze! ID でログイン",
    main: user() ? `<p class="pp-ok">${ic("check")}${esc(user().name)} さんとしてログイン中です。</p><div class="pp-actions"><button type="button" class="pp-btn red" data-go="mypage">マイページへ</button><button type="button" class="pp-btn" data-logout>ログアウト</button></div>` : `<div class="pp-two"><form class="pp-form" data-login>${box("会員の方", `${field("id", "Glaze! ID（ニックネーム）", "text", { required: true })}${field("pw", "パスワード", "password", { required: true })}${field("keep", "ログインしたままにする", "checkbox")}<button class="pp-btn red big">ログイン</button><p><a href="#" data-go="forgot">パスワードを忘れた方</a></p>`)}</form>
      ${box("はじめての方", `<p>無料の会員登録で、ポイント・クーポン・くじなどすべての機能がもっと楽しくなります（機能は変わりません）。</p><button type="button" class="pp-btn red big" data-go="signup">新規登録（無料）</button>`)}</div><p class="pp-note">※パスワードは保存・送信されません。</p>`,
    mount(root) {
      $("[data-login]", root)?.addEventListener("submit", (e) => {
        e.preventDefault();
        if (!validate(e.target)) return;
        store.set("ptUser", { name: e.target.id.value.trim(), since: store.get("ptUser", null)?.since ?? stamp() });
        updateUser();
        notice(`${esc(e.target.id.value.trim())} さん、ようこそ！`);
        go("mypage");
      });
    },
  });
  R.forgot = () => ({
    title: "パスワードの再設定", menu: "mypage", icon: "key-round", crumbs: [["ログイン", "login"]],
    main: `<form class="pp-form" data-forgot>${field("mail", "登録メールアドレス", "email", { required: true })}<button class="pp-btn red">再設定メールを送信</button></form>`,
    mount(root) { $("[data-forgot]", root).addEventListener("submit", (e) => { e.preventDefault(); if (!validate(e.target)) return; done(root, "再設定メールを送信しました", [["送信先", esc(e.target.mail.value)], ["備考", "実際には送信されません"]], [["ログインへ", "login"]]); }); },
  });
  R.signup = () => ({
    title: "新規会員登録（無料）", menu: "mypage", icon: "user-plus", sub: "STEP 1 入力 ＞ STEP 2 確認 ＞ STEP 3 完了",
    main: `<form class="pp-form" data-signup>${field("nick", "ニックネーム", "text", { required: true, placeholder: "例：ドーナツ好き" })}${field("mail", "メールアドレス", "email", { required: true })}${field("birth", "生年月日", "date")}${field("gender", "性別", "radio", { options: ["回答しない", "女性", "男性", "その他"] })}${field("news", "お得なメールマガジンを受け取る（毎日10通）", "checkbox", { checked: true })}${field("agree", "利用規約とプライバシーポリシーに同意する", "checkbox", { required: true })}<div class="pp-actions"><button class="pp-btn red big">確認画面へ</button></div></form>`,
    mount(root) {
      const form = $("[data-signup]", root);
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        if (!validate(form)) return;
        const fd = new FormData(form);
        const main = form.parentElement;
        const hidden = form;
        hidden.hidden = true;
        main.insertAdjacentHTML("beforeend", `<div data-confirm>${table([["ニックネーム", esc(fd.get("nick"))], ["メールアドレス", esc(fd.get("mail"))], ["生年月日", esc(fd.get("birth") || "未入力")], ["性別", esc(fd.get("gender") || "回答しない")], ["メールマガジン", fd.get("news") ? "受け取る" : "受け取らない"]])}<div class="pp-actions"><button type="button" class="pp-btn" data-edit>修正する</button><button type="button" class="pp-btn red big" data-confirm-ok>登録する</button></div></div>`);
        $("[data-edit]", main).addEventListener("click", () => { $("[data-confirm]", main).remove(); hidden.hidden = false; });
        $("[data-confirm-ok]", main).addEventListener("click", () => {
          store.set("ptUser", { name: String(fd.get("nick")).trim(), since: stamp() });
          addPoints("新規登録特典", 0);
          updateUser();
          notice("新規登録が完了しました。特典 0pt を付与しました。");
          done(root, "会員登録が完了しました", [["ニックネーム", esc(fd.get("nick"))], ["特典", "0pt"]], [["マイページへ", "mypage"], ["トップへ", ""]]);
        });
      });
    },
  });
  R.mypage = () => {
    const u = user();
    const hist = store.get("ptHistory", []);
    const bids = Object.entries(store.get("ptBids", {}));
    const favs = store.get("ptFavs", []);
    return {
      title: "マイページ", menu: "mypage", sub: u ? `${esc(u.name)} さん · 登録日 ${u.since}` : "ゲストとして利用中",
      main: `<div class="pp-pointbox"><div><small>ポイント</small><b>${num(pointTotal())}<small>pt</small></b></div><div><small>クーポン</small><b>${store.get("ptCoupons", []).length}<small>枚</small></b></div><div><small>カート</small><b>${cartCount()}<small>点</small></b></div><div><small>コイン</small><b>${num(coins())}<small>枚</small></b></div></div>
        ${u ? "" : `<p class="pp-ng">${ic("info")}ログインしていません。<a href="#" data-go="login">ログイン</a> または <a href="#" data-go="signup">新規登録</a></p>`}
        ${box("注文・予約・応募の履歴", `<table class="pp-table"><tr><th>受付番号</th><th>日時</th><th>種別</th><th>内容</th></tr>${hist.map((h) => `<tr><td>${h.id}</td><td>${h.at}</td><td><span class="pp-tag">${h.kind}</span></td><td>${esc(h.title)}<br><small>${esc(h.detail ?? "")}</small></td></tr>`).join("") || `<tr><td colspan="4" class="pp-empty">履歴はありません。</td></tr>`}</table>`)}
        ${box("入札中のオークション", `<ul class="pp-links">${bids.map(([id, b]) => `<li><a href="#" data-go="auction/${id}">${esc(b.name)}</a><small>${b.outbid ? "高値更新されました" : `あなたの入札 ${yen(b.price)}`}</small></li>`).join("") || "<li class='pp-empty'>入札中の商品はありません。</li>"}</ul>`)}
        ${box("お気に入り物件", `<ul class="pp-links">${favs.map((id) => PROPS[id] ? `<li><a href="#" data-go="estate/${id}">${esc(PROPS[id].name)}</a><small>${priceEstate(PROPS[id])}</small></li>` : "").join("") || "<li class='pp-empty'>お気に入りはありません。</li>"}</ul>`)}
        ${u ? `<div class="pp-actions"><button type="button" class="pp-btn" data-logout>ログアウト</button></div>` : ""}`,
    };
  };

  /* Help, contact */
  R.help = () => ({
    title: "ヘルプ", menu: "", icon: "circle-help", sub: "よくある質問",
    main: `<form class="pp-form pp-inline" data-faqsearch><input name="q" placeholder="キーワードで質問を検索"><button class="pp-btn">検索</button></form><div data-faq></div>${box("解決しない場合", `<p>お問い合わせフォームからご連絡ください。只今大変混み合っております（待ち時間：約 9,999 分）。</p><button type="button" class="pp-btn red" data-go="contact">お問い合わせ</button>`)}`,
    mount(root) {
      const draw = (q = "") => {
        const cats = [...new Set(FAQ.map((f) => f[0]))];
        const hits = FAQ.filter((f) => !q || f[1].includes(q) || f[2].includes(q));
        $("[data-faq]", root).innerHTML = cats.map((c) => { const items = hits.filter((f) => f[0] === c); return items.length ? box(c, items.map(([, qq, a]) => `<details class="pp-faq"><summary>Q. ${qq}</summary><p>A. ${a}</p></details>`).join("")) : ""; }).join("") || `<p class="pp-empty">「${esc(q)}」に一致する質問はありません。<a href="#" data-ask="${esc(q)}">AIに聞いてみる</a></p>`;
      };
      $("[data-faqsearch]", root).addEventListener("submit", (e) => { e.preventDefault(); draw(e.target.q.value.trim()); });
      draw();
    },
  });
  const contactPage = (title, icon, kind) => () => ({
    title, menu: "", icon, sub: kind === "contact" ? "只今大変混み合っております（待ち時間：約 9,999 分）" : "サービス向上のため、ご意見をお聞かせください",
    main: `<form class="pp-form" data-contact>${field("name", "お名前", "text", { required: true, value: user()?.name ?? "" })}${field("mail", "メールアドレス", "email", { required: kind === "contact" })}${field("cat", "種別", "select", { options: kind === "contact" ? ["ご質問", "不具合の報告", "ポイントについて", "広告掲載", "その他"] : ["ご意見", "ご要望", "お褒めの言葉", "広告が多すぎる"] })}${field("body", "内容", "textarea", { required: true })}<div class="pp-actions"><button class="pp-btn red big">送信する</button></div><p class="pp-note">※入力内容はどこにも送信されません。</p></form>`,
    mount(root) {
      $("[data-contact]", root).addEventListener("submit", (e) => {
        e.preventDefault();
        if (!validate(e.target)) return;
        const no = record(kind === "contact" ? "お問い合わせ" : "ご意見", e.target.cat.value, e.target.body.value.slice(0, 40));
        notice(`${title}を受け付けました（${no}）`);
        done(root, "送信が完了しました", [["受付番号", no], ["回答予定", kind === "contact" ? "約 9,999 分後" : "回答はいたしません"]], [["トップへ", ""]]);
      });
    },
  });
  R.contact = contactPage("お問い合わせ", "headset", "contact");
  R.feedback = contactPage("ご意見・ご要望", "message-square-heart", "feedback");
  R.app = () => ({
    title: "Glaze! アプリ", menu: "", icon: "qr-code", sub: "今ならダウンロードで 500pt（表示のみ）",
    main: `<div class="pp-product"><div class="pp-bigqr">${Array.from({ length: 441 }, (_, i) => { const x = i % 21; const y = Math.floor(i / 21); const finder = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13); const ring = finder && (x % 14 === 0 || x % 14 === 6 || x === 20 || y % 14 === 0 || y % 14 === 6 || y === 20 || ((x % 14 >= 2 && x % 14 <= 4) && (y % 14 >= 2 && y % 14 <= 4))); return `<i class="${finder ? (ring ? "on" : "") : rng(`qr${i}`)() > 0.5 ? "on" : ""}"></i>`; }).join("")}</div>
      <div><h2>スマホでもっと便利に</h2><ul class="pp-links"><li>${ic("bell")}お知らせをプッシュ通知（1日100件）</li><li>${ic("gift")}アプリ限定くじ</li><li>${ic("message-circle")}どこでもAIチャット（if文）</li></ul><p class="pp-note">QRコードを読み取ってください（読み取っても何も起きません）。</p></div></div>`,
  });

  /* Info, search, notfound */
  R.info = ([k]) => {
    const d = INFO[k];
    if (!d) return R.notfound();
    return { title: d[0], icon: d[1], menu: "", crumbs: [["会社情報", "info/company"]], main: d[2].map(([h, body]) => box(h, body)).join("") };
  };
  /* Map */
  const MAP_W = 640, MAP_H = 400;
  const MPP = [1, 2, 4, 8, 16, 32, 64];
  const SCALE = ["1:2,500", "1:5,000", "1:10,000", "1:25,000", "1:50,000", "1:100,000", "1:250,000"];
  const RAIL_Y = -700;
  const STATIONS = ["キラキラ浜", "定時ヶ丘", "ポイント前", "if文寺", "シナジー", "ドーナツ台", "グレーズ本町", "ノリ坂"].map((name, i) => ({ name: `${name}駅`, x: (i - 4) * 1600 + 300, y: RAIL_Y }));
  const AREAS = ["シナジー町", "ドーナツ台", "グレーズ本町", "ノリ坂", "if文寺町", "ポイント通", "穴町", "定時ヶ丘", "50倍台", "キラキラ浜", "お願い坂", "ジョーク台"];
  const ROAD_NAMES = ["シナジー大通り", "ドーナツ通り", "グレーズ通り", "ノリ坂通り", "ポイント街道", "if文通り"];
  const POI_TYPES = [["コンビニ", "store", "ﾛ", "#0a7a3a"], ["郵便局", "mail", "〒", "#e60012"], ["小学校", "school", "文", "#7a3a9a"], ["神社", "shrine", "⛩", "#b0301a"], ["病院", "hospital", "✚", "#d0101a"], ["銀行", "bank", "銀", "#1c5cc4"], ["ドーナツ屋", "donut", "◎", "#e0508c"], ["カフェ", "cafe", "☕", "#8a5021"], ["交番", "police", "〠", "#224488"]];
  const POI_NAMES = { コンビニ: ["Glazeマート", "ノリソン", "ファミリードーナツ"], 郵便局: ["郵便局"], 小学校: ["第一小学校", "if文小学校"], 神社: ["ドーナツ神社", "シナジー稲荷"], 病院: ["グレーズ総合病院", "ノリ坂クリニック"], 銀行: ["ポイント銀行", "0pt信用金庫"], ドーナツ屋: ["ドーナツ本舗", "穴屋"], カフェ: ["喫茶 if", "コーヒー定期便 本店"], 交番: ["交番"] };
  const PLACES = { "Glaze本社": [40, 60], ドーナツ本舗: [-320, 180], "Glaze公園": [600, -260], グレーズ総合病院: [-900, 640], "Glazeドーム": [2300, 900] };
  const riverY = (x) => 1100 + 380 * Math.sin(x / 1500) + 140 * Math.sin(x / 430);
  const mod = (a, n) => ((a % n) + n) % n;
  const areaAt = (x, y) => AREAS[mod(Math.floor(x / 1000) * 7 + Math.floor(y / 1000) * 3, AREAS.length)];
  const addressAt = (x, y) => `東京都グレーズ区${areaAt(x, y)}${mod(Math.floor(x / 250) + Math.floor(y / 250) * 2, 5) + 1}丁目${mod(Math.floor(x / 50), 20) + 1}-${mod(Math.floor(y / 30), 30) + 1}`;
  function poiAt(bx, by) {
    const r = rng(`poi${bx},${by}`);
    if (r() > 0.2) return null;
    const x = bx * 100 + 25 + r() * 50, y = by * 100 + 25 + r() * 50;
    if (Math.abs(y - riverY(x)) < 60 || Math.abs(y - RAIL_Y) < 25) return null;
    const [type, , sym, color] = POI_TYPES[Math.floor(r() * POI_TYPES.length)];
    const names = POI_NAMES[type];
    const name = type === "郵便局" || type === "交番" ? `${areaAt(x, y)}${names[0]}` : names[Math.floor(r() * names.length)] + (type === "コンビニ" || type === "銀行" || type === "ドーナツ屋" ? ` ${areaAt(x, y).replace(/町|台|通|坂|浜/g, "")}店` : "");
    return { type, sym, color, name, x, y };
  }
  function nearby(x, y, n = 8) {
    const bx = Math.floor(x / 100), by = Math.floor(y / 100), out = [];
    for (let i = -7; i <= 7; i++) for (let j = -7; j <= 7; j++) { const p = poiAt(bx + i, by + j); if (p) out.push({ ...p, d: Math.hypot(p.x - x, p.y - y) }); }
    for (const s of STATIONS) { const d = Math.hypot(s.x - x, s.y - y); if (d < 1500) out.push({ type: "駅", sym: "駅", color: "#333", name: s.name, x: s.x, y: s.y, d }); }
    return out.sort((a, b) => a.d - b.d).slice(0, n);
  }
  function placeFor(q) {
    q = q.trim();
    if (PLACES[q]) return { name: q, x: PLACES[q][0], y: PLACES[q][1] };
    const st = STATIONS.find((s) => s.name === q || s.name === `${q}駅` || s.name.replace("駅", "") === q);
    if (st) return { name: st.name, x: st.x, y: st.y };
    const r = rng(`place${q}`);
    return { name: q, x: Math.round(-5200 + r() * 10400), y: Math.round(-3600 + r() * 7600) };
  }
  function mapSvg(st) {
    const mpp = MPP[st.z - 1], air = st.mode === "air";
    const X = (wx) => (wx - st.x) / mpp + MAP_W / 2, Y = (wy) => (wy - st.y) / mpp + MAP_H / 2;
    const x0 = st.x - (MAP_W / 2) * mpp, x1 = st.x + (MAP_W / 2) * mpp, y0 = st.y - (MAP_H / 2) * mpp, y1 = st.y + (MAP_H / 2) * mpp;
    const lines = (step) => { const xs = [], ys = []; for (let v = Math.ceil(x0 / step) * step; v <= x1; v += step) xs.push(v); for (let v = Math.ceil(y0 / step) * step; v <= y1; v += step) ys.push(v); return [xs, ys]; };
    const f = (n) => n.toFixed(1);
    const label = (x, y, s, size, fill = "#333", halo = "#fff", extra = "") => `<text x="${f(x)}" y="${f(y)}" font-size="${size}" fill="${fill}" stroke="${halo}" stroke-width="3" paint-order="stroke" text-anchor="middle" ${extra}>${esc(s)}</text>`;
    let g = `<rect width="${MAP_W}" height="${MAP_H}" fill="${air ? "#3d4a32" : "#f4f1e8"}"/>`;
    const bstep = st.z <= 2 ? 100 : 500;
    const [bxs, bys] = lines(bstep);
    for (const bx of [bxs[0] - bstep, ...bxs]) for (const by of [bys[0] - bstep, ...bys]) {
      const r = rng(`blk${bstep}${bx},${by}`);
      const inset = (st.z <= 2 ? 9 : 40) / mpp, w = bstep / mpp - inset * 2;
      if (air) { g += `<rect x="${f(X(bx) + inset)}" y="${f(Y(by) + inset)}" width="${f(w)}" height="${f(w)}" fill="hsl(${70 + r() * 40} ${10 + r() * 20}% ${22 + r() * 30}%)"/>`; if (st.z <= 2) for (let k = 0; k < 6; k++) g += `<rect x="${f(X(bx) + inset + r() * w * 0.8)}" y="${f(Y(by) + inset + r() * w * 0.8)}" width="${f(w * (0.1 + r() * 0.2))}" height="${f(w * (0.1 + r() * 0.2))}" fill="hsl(0 0% ${55 + r() * 35}%)" opacity=".8"/>`; continue; }
      const kind = r();
      if (kind < 0.08) { g += `<rect x="${f(X(bx) + inset)}" y="${f(Y(by) + inset)}" width="${f(w)}" height="${f(w)}" fill="#cfe8c3" stroke="#a8d098"/>${st.z === 1 ? label(X(bx) + bstep / mpp / 2, Y(by) + bstep / mpp / 2 + 4, `${areaAt(bx, by)}公園`, 10, "#2a6a2a") : ""}`; continue; }
      if (st.z <= 2) for (let k = 0, n = 2 + Math.floor(r() * 4); k < n; k++) { const bw = w * (0.25 + r() * 0.35), bh = w * (0.2 + r() * 0.35); g += `<rect x="${f(X(bx) + inset + r() * (w - bw))}" y="${f(Y(by) + inset + r() * (w - bh))}" width="${f(bw)}" height="${f(bh)}" fill="${kind < 0.2 ? "#f6dcc8" : "#e9e4d8"}" stroke="#cdc4b2" stroke-width=".8"/>`; }
    }
    const pts = []; for (let px = -10; px <= MAP_W + 10; px += 6) { const wx = st.x + (px - MAP_W / 2) * mpp; pts.push(`${px},${f(Y(riverY(wx)))}`); }
    const rw = Math.max(60 / mpp, 5);
    g += `<polyline points="${pts.join(" ")}" fill="none" stroke="${air ? "#2a3f4a" : "#7aaad8"}" stroke-width="${f(rw + 2)}"/><polyline points="${pts.join(" ")}" fill="none" stroke="${air ? "#3a5a6a" : "#a8d0f0"}" stroke-width="${f(rw)}"/>`;
    const road = (step, casing, fill, wpx, min) => {
      if (step / mpp < min) return "";
      const [xs, ys] = lines(step);
      const w = Math.max(wpx, 1.5);
      return [casing, fill].map((c, i) => `<g stroke="${c}" stroke-width="${f(i ? w : w + 2)}" ${air ? 'opacity=".75"' : ""}>${xs.map((v) => `<path d="M${f(X(v))} 0 V${MAP_H}"/>`).join("")}${ys.map((v) => `<path d="M0 ${f(Y(v))} H${MAP_W}"/>`).join("")}</g>`).join("");
    };
    g += road(100, "#d8d2c2", "#fff", 10 / mpp + 2, 14) + road(500, "#d4a84a", "#ffe680", Math.max(24 / mpp, 3), 12) + road(2500, "#c0602a", "#f7a64a", Math.max(36 / mpp, 4), 0);
    if (st.z >= 3 && st.z <= 5) { const [xs] = lines(500); xs.forEach((v) => { if (500 / mpp >= 40) g += label(X(v) + 4, 14 + mod(v / 500, 5) * 60, ROAD_NAMES[mod(v / 500, ROAD_NAMES.length)], 10, "#8a6a1a", "#fff", `transform="rotate(90 ${f(X(v) + 4)} ${f(14 + mod(v / 500, 5) * 60)})" text-anchor="start"`); }); }
    if (RAIL_Y > y0 - 50 && RAIL_Y < y1 + 50) { const ry = f(Y(RAIL_Y)); g += `<path d="M0 ${ry} H${MAP_W}" stroke="#333" stroke-width="5"/><path d="M0 ${ry} H${MAP_W}" stroke="#fff" stroke-width="3" stroke-dasharray="12 12"/>`; for (const s of STATIONS) if (s.x > x0 - 400 && s.x < x1 + 400 && st.z <= 6) g += `<rect x="${f(X(s.x) - Math.max(60 / mpp, 7))}" y="${f(Y(s.y) - 5)}" width="${f(Math.max(120 / mpp, 14))}" height="10" fill="#fff" stroke="#333" stroke-width="1.5"/>${label(X(s.x), Y(s.y) - 10, s.name, st.z <= 3 ? 13 : 11, air ? "#fff" : "#222", air ? "#000" : "#fff", 'font-weight="bold"')}`; }
    if (st.z >= 3 && st.z <= 6) { const cell = st.z <= 4 ? 1000 : 4000; const [xs, ys] = lines(cell); for (const cx of [xs[0] - cell, ...xs]) for (const cy of [ys[0] - cell, ...ys]) g += label(X(cx + cell / 2), Y(cy + cell / 2), areaAt(cx + cell / 2, cy + cell / 2) + (cell === 1000 ? `${mod(cx / 1000 + cy / 1000, 4) + 1}丁目` : ""), st.z <= 4 ? 14 : 12, air ? "#fff" : "#6a5a8a", air ? "#000" : "#fff", 'font-weight="bold" letter-spacing="2"'); }
    if (st.z <= 2) for (let bx = Math.floor(x0 / 100) - 1; bx <= Math.ceil(x1 / 100); bx++) for (let by = Math.floor(y0 / 100) - 1; by <= Math.ceil(y1 / 100); by++) {
      const p = poiAt(bx, by);
      if (!p) continue;
      g += `<rect x="${f(X(p.x) - 7)}" y="${f(Y(p.y) - 7)}" width="14" height="14" fill="#fff" stroke="${p.color}" stroke-width="1.5"/><text x="${f(X(p.x))}" y="${f(Y(p.y) + 4)}" font-size="10" font-weight="bold" fill="${p.color}" text-anchor="middle">${p.sym}</text>${st.z === 1 ? label(X(p.x), Y(p.y) + 18, p.name, 9, air ? "#fff" : "#333", air ? "#000" : "#fff") : ""}`;
    }
    if (st.route) g += `<polyline points="${st.route.map(([wx, wy]) => `${f(X(wx))},${f(Y(wy))}`).join(" ")}" fill="none" stroke="#e60012" stroke-width="6" stroke-linejoin="round" opacity=".75"/>`;
    for (const [i, p] of (st.pins ?? []).entries()) {
      const px = X(p.x), py = Y(p.y), c = p.color ?? "#e60012";
      g += `<path d="M${f(px)} ${f(py)} l-8 -14 a10 10 0 1 1 16 0z" fill="${c}" stroke="#600" stroke-width="1.2"/><circle cx="${f(px)}" cy="${f(py - 20)}" r="4" fill="#fff"/><text x="${f(px)}" y="${f(py - 17)}" font-size="8" font-weight="bold" fill="${c}" text-anchor="middle">${p.mark ?? i + 1}</text>`;
      const tw = p.label.length * 12 + 12;
      g += `<rect x="${f(px + 10)}" y="${f(py - 40)}" width="${tw}" height="18" fill="#fff" stroke="${c}"/><text x="${f(px + 16)}" y="${f(py - 27)}" font-size="12" font-weight="bold" fill="#222">${esc(p.label)}</text>`;
    }
    const sb = [50, 100, 200, 500, 1000, 2000, 5000].find((m) => m / mpp >= 60) ?? 5000;
    g += `<g transform="translate(10 ${MAP_H - 14})"><rect x="-4" y="-14" width="${f(sb / mpp + 50)}" height="20" fill="#fff" opacity=".8"/><path d="M0 0 h${f(sb / mpp)} M0 -5 v5 M${f(sb / mpp)} -5 v5" stroke="#000" stroke-width="2" fill="none"/><text x="${f(sb / mpp + 6)}" y="2" font-size="10">${sb >= 1000 ? `${sb / 1000}km` : `${sb}m`}</text></g>`;
    g += `<text x="${MAP_W - 6}" y="${MAP_H - 6}" font-size="9" fill="${air ? "#fff" : "#555"}" text-anchor="end">© Glaze!地図 · 地図データ ©2007 グレーズ測量 · 縮尺 ${SCALE[st.z - 1]}</text>`;
    return `<svg class="pp-mapsvg" viewBox="0 0 ${MAP_W} ${MAP_H}" font-family="'MS PGothic','Hiragino Kaku Gothic ProN',sans-serif">${g}</svg>`;
  }
  function routeFor(a, b, how) {
    const mid = [b.x, a.y];
    const dist = Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
    const km = (dist / 1000).toFixed(1);
    const speeds = { walk: [80, "徒歩"], train: [500, "電車"], car: [400, "車"] };
    const [mpm, label] = speeds[how] ?? speeds.walk;
    const min = Math.max(1, Math.round(dist / mpm)) + (how === "train" ? 6 : 0);
    const r = rng(`route${a.name}${b.name}`);
    const fare = how === "train" ? 140 + Math.round(dist / 1000) * 30 : how === "car" ? Math.round(dist / 1000) * 20 : 0;
    const opts = [
      [`${label}（おすすめ）`, min, fare, how === "train" ? `乗換${Math.floor(r() * 2)}回` : `${km}km`],
      [`${label}（ドーナツ休憩あり）`, min + 15, fare + 180, "ドーナツ本舗に立ち寄ります"],
      [`${label}（遠回り）`, Math.round(min * 1.6), Math.round(fare * 1.3), "景色がきれい"],
    ];
    return { path: [[a.x, a.y], [a.x, (a.y + mid[1]) / 2], mid, [b.x, b.y]], km, opts, label };
  }
  R.map = ([mode, a = "", b = "", how = "walk"]) => {
    let center, pins = [], route = null, info = "";
    const hist = store.get("ptMapHist", []);
    if (mode === "route" && a && b) {
      const pa = placeFor(a), pb = placeFor(b);
      route = routeFor(pa, pb, how);
      pins = [{ x: pa.x, y: pa.y, label: pa.name, mark: "出", color: "#1c5cc4" }, { x: pb.x, y: pb.y, label: pb.name, mark: "着" }];
      const span = Math.max(Math.abs(pa.x - pb.x) / MAP_W, Math.abs(pa.y - pb.y) / MAP_H) * 1.4;
      center = { x: (pa.x + pb.x) / 2, y: (pa.y + pb.y) / 2, z: Math.min(7, Math.max(1, MPP.findIndex((m) => m >= span) + 1 || 7)) };
      info = box(`${ic("map-pin")}ルート検索結果：${esc(pa.name)} → ${esc(pb.name)}`, `<table class="pp-table"><tr><th>ルート</th><th>所要時間</th><th>料金</th><th>備考</th></tr>${route.opts.map(([l, m, fare, note], i) => `<tr class="${i ? "" : "pp-best"}"><td>${i ? "" : '<span class="pp-tag">早</span>'}${l}</td><td><b>${m}分</b></td><td>${fare ? `${num(fare)}円` : "0円"}</td><td>${note}</td></tr>`).join("")}</table><p class="pp-mapnote">距離 約${route.km}km · ${esc(addressAt(pa.x, pa.y))} → ${esc(addressAt(pb.x, pb.y))}</p>`);
    } else {
      const p = placeFor(mode === "q" && a ? a : "Glaze本社");
      if (mode === "q" && a && !hist.includes(a)) store.set("ptMapHist", [a, ...hist].slice(0, 8));
      center = { x: p.x, y: p.y, z: 2 };
      pins = [{ x: p.x, y: p.y, label: p.name }];
      info = box(`${ic("map-pin")}${esc(p.name)}`, `<p class="pp-mapaddr">${esc(addressAt(p.x, p.y))}</p><div class="pp-actions"><button type="button" class="pp-btn red" data-go="map/route/${encodeURIComponent(p.name)}/Glaze本社/walk">ここから Glaze本社 へのルート</button><button type="button" class="pp-btn" data-go="weather">周辺の天気</button></div>`);
    }
    const st = { ...center, mode: "map", pins, route: route?.path };
    const spots = nearby(center.x, center.y);
    return {
      title: "地図", menu: "map", sub: "地図・ルート検索 · 住所や駅名で検索できます",
      main: `<form class="pp-mapform" data-mapq><b>地図検索</b><input name="q" value="${esc(mode === "q" ? a : "")}" placeholder="住所・駅名・施設名（例：シナジー駅）"><button class="pp-btn red">検索</button></form>
        <form class="pp-mapform" data-maproute><b>ルート検索</b><input name="a" value="${esc(mode === "route" ? a : "")}" placeholder="出発地" required><span>→</span><input name="b" value="${esc(mode === "route" ? b : "")}" placeholder="到着地" required>${[["walk", "徒歩"], ["train", "電車"], ["car", "車"]].map(([k, l]) => `<label><input type="radio" name="how" value="${k}" ${k === (mode === "route" ? how : "walk") ? "checked" : ""}>${l}</label>`).join("")}<button class="pp-btn">ルート検索</button></form>
        <div class="pp-mapwrap">
          <div class="pp-mapview" data-mapview>${mapSvg(st)}</div>
          <div class="pp-mappad">${["↖", "↑", "↗", "←", "■", "→", "↙", "↓", "↘"].map((s, i) => `<button type="button" data-pan="${i}" title="${i === 4 ? "中心に戻る" : "移動"}">${s}</button>`).join("")}</div>
          <div class="pp-mapzoom"><small>詳細</small><button type="button" data-zoom="-1">＋</button>${MPP.map((_, i) => `<button type="button" class="rung" data-z="${i + 1}"></button>`).join("")}<button type="button" data-zoom="1">－</button><small>広域</small></div>
          <div class="pp-mapmode"><button type="button" data-mode="map" class="on">地図</button><button type="button" data-mode="air">航空写真</button></div>
        </div>
        <div class="pp-maplinks"><a href="#" data-mapprint>${ic("printer")}この地図を印刷</a> | <a href="#" data-mapmail>${ic("mail")}地図のURLをメールで送る</a> | <a href="#" data-mapblog>${ic("pen-line")}ブログに地図を貼る</a> | <span data-mapaddr>${esc(addressAt(center.x, center.y))}</span></div>
        <div class="pp-mapblog" hidden><p>以下のタグをブログに貼り付けてください（HTML対応ブログのみ）</p><textarea readonly rows="3"></textarea></div>
        ${info}
        ${box(`${ic("store")}周辺のスポット`, `<ul class="pp-links">${spots.map((s) => `<li><a href="#" data-go="map/q/${encodeURIComponent(s.name)}"><span class="pp-mapsym" style="color:${s.color}">${s.sym}</span>${esc(s.name)}</a><small>${s.type} · 徒歩${Math.max(1, Math.round(s.d / 80))}分（${Math.round(s.d)}m）</small></li>`).join("") || "<li class='pp-empty'>周辺にスポットはありません。</li>"}</ul>`)}
        ${box(`${ic("train-front")}グレーズ線の駅`, `<div class="pp-chips">${STATIONS.map((s) => `<a href="#" data-go="map/q/${encodeURIComponent(s.name)}">${s.name}</a>`).join("")}</div>`)}
        ${hist.length ? box(`${ic("clock")}最近検索した場所`, `<div class="pp-chips">${hist.map((h) => `<a href="#" data-go="map/q/${encodeURIComponent(h)}">${esc(h)}</a>`).join("")}</div>`) : ""}`,
      mount(root) {
        const view = $("[data-mapview]", root);
        const home = { x: st.x, y: st.y, z: st.z };
        const draw = () => {
          view.innerHTML = mapSvg(st);
          for (const r of $$(".rung", root)) r.classList.toggle("on", Number(r.dataset.z) === st.z);
          for (const m of $$("[data-mode]", root)) m.classList.toggle("on", m.dataset.mode === st.mode);
          $("[data-mapaddr]", root).textContent = addressAt(st.x, st.y);
        };
        draw();
        root.addEventListener("click", (e) => {
          const t = e.target.closest("[data-pan], [data-zoom], [data-z], [data-mode], [data-mapprint], [data-mapmail], [data-mapblog]");
          if (!t) return;
          e.preventDefault();
          const mpp = MPP[st.z - 1];
          if (t.dataset.pan) { const i = Number(t.dataset.pan); if (i === 4) Object.assign(st, home); else { st.x += ((i % 3) - 1) * MAP_W * 0.4 * mpp; st.y += (Math.floor(i / 3) - 1) * MAP_H * 0.4 * mpp; } }
          if (t.dataset.zoom) st.z = Math.min(7, Math.max(1, st.z + Number(t.dataset.zoom)));
          if (t.dataset.z) st.z = Number(t.dataset.z);
          if (t.dataset.mode) st.mode = t.dataset.mode;
          if (t.hasAttribute("data-mapprint")) return window.print();
          if (t.hasAttribute("data-mapmail")) { location.href = `mailto:?subject=${encodeURIComponent("Glaze!地図")}&body=${encodeURIComponent(location.href)}`; return; }
          if (t.hasAttribute("data-mapblog")) { const b = $(".pp-mapblog", root); b.hidden = !b.hidden; $("textarea", b).value = `<iframe src="${location.origin}/#/p/map/q/${encodeURIComponent(addressAt(st.x, st.y))}" width="500" height="320" frameborder="0" scrolling="no"></iframe><br><small><a href="${location.href}">大きな地図で見る</a></small>`; return; }
          draw();
        });
        let drag = null;
        view.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, sx: st.x, sy: st.y }; view.setPointerCapture(e.pointerId); view.classList.add("dragging"); });
        view.addEventListener("pointermove", (e) => { if (!drag) return; $("svg", view).style.transform = `translate(${e.clientX - drag.x}px, ${e.clientY - drag.y}px)`; });
        const end = (e) => {
          if (!drag) return;
          const scale = MAP_W / view.getBoundingClientRect().width;
          st.x = drag.sx - (e.clientX - drag.x) * scale * MPP[st.z - 1];
          st.y = drag.sy - (e.clientY - drag.y) * scale * MPP[st.z - 1];
          drag = null;
          view.classList.remove("dragging");
          draw();
        };
        view.addEventListener("pointerup", end);
        view.addEventListener("pointercancel", end);
        view.addEventListener("dblclick", (e) => {
          const r = view.getBoundingClientRect(), scale = MAP_W / r.width;
          st.x += ((e.clientX - r.left) * scale - MAP_W / 2) * MPP[st.z - 1];
          st.y += ((e.clientY - r.top) * scale - MAP_H / 2) * MPP[st.z - 1];
          st.z = Math.max(1, st.z - 1);
          draw();
        });
        $("[data-mapq]", root).addEventListener("submit", (e) => { e.preventDefault(); const q = new FormData(e.target).get("q").trim(); if (q) go(`map/q/${encodeURIComponent(q)}`); });
        $("[data-maproute]", root).addEventListener("submit", (e) => { e.preventDefault(); const d = new FormData(e.target); const from = d.get("a").trim(), to = d.get("b").trim(); if (from && to) go(`map/route/${encodeURIComponent(from)}/${encodeURIComponent(to)}/${d.get("how")}`); });
      },
    };
  };

  const SEARCH_TABS = { 画像: "image", 動画: "video", 知恵袋: "qa", ショッピング: "shop", 地図: "map", 辞書: "dict" };
  const DICT = { ドーナツ: ["どーなつ", "名", "小麦粉に砂糖・卵などを加えてこね、輪形などにして油で揚げた菓子。穴の部分の扱いについては諸説ある。"], ポイント: ["ぽいんと", "名", "①要点。②買い物などで貯まる点数。多くの場合0pt。"], シナジー: ["しなじー", "名", "相乗効果。会議で3回言うと何かが起きた気がする。"], ノリ: ["のり", "名", "その場の雰囲気や勢い。Glazeの主成分。"], if: ["いふ", "名", "もし。プログラムにおける条件分岐。Glazeの正体。"] };
  R.search = ([tab, q = ""]) => {
    q = q.trim();
    const label = Object.keys(SEARCH_TABS).find((k) => SEARCH_TABS[k] === tab) ?? "画像";
    const head = `<nav class="pp-tabs">${Object.entries(SEARCH_TABS).map(([l, k]) => `<a href="#" data-go="search/${k}/${encodeURIComponent(q)}" class="${k === tab ? "on" : ""}">${l}</a>`).join("")}<a href="#" data-ask="${esc(q)}" class="pp-tab-right">${ic("sparkles")}ウェブ（AIに聞く）</a></nav>`;
    let body = "";
    if (tab === "image") body = `<div class="pp-imgs">${Array.from({ length: 18 }, (_, i) => `<figure>${window.ptArt ? `<div class="pp-thumb pp-hasart">${window.ptArt.photo(`${q}${i}`, `${q} の画像 ${i + 1}`)}</div>` : thumb(`${q}${i}`, ["image", "camera", "sparkles", "donut", "star", "heart"][i % 6])}<figcaption>${esc(q)} の画像 ${i + 1}</figcaption></figure>`).join("")}</div>`;
    if (tab === "video") body = `<div class="pp-vgrid">${(VIDEOS.filter((v) => v.title.includes(q)).length ? VIDEOS.filter((v) => v.title.includes(q)) : VIDEOS.slice(0, 6)).map(vcard).join("")}</div>`;
    if (tab === "qa") body = ["とは？", "のおすすめを教えてください", "について詳しい人いますか？", "で失敗した経験ある人"].map((s, i) => `<div class="pp-qa"><b>Q. ${esc(q)}${s}</b><small>${i + 1}時間前 · 回答 ${i + 2}件</small><p><span class="pp-tag">ベストアンサー</span>${["人によると思います。", "ドーナツを食べながら考えるのがおすすめです。", "私も知りたいです。", "AIに聞いたら教えてくれましたよ。"][i]}</p></div>`).join("") + `<div class="pp-actions"><button type="button" class="pp-btn red" data-ask="${esc(q)}">${ic("sparkles")}AIに質問する</button></div>`;
    if (tab === "shop") return { ...R.shop(["q", q]), title: `「${q}」の検索結果（ショッピング）`, crumbs: [["検索", `search/image/${encodeURIComponent(q)}`]], main: head + R.shop(["q", q]).main };
    if (tab === "map") { const m = R.map(["q", q]); return { ...m, title: `「${q}」の検索結果（地図）`, main: head + m.main }; }
    if (tab === "dict") {
      const hit = DICT[q] ?? Object.entries(DICT).find(([k]) => q.includes(k))?.[1];
      body = hit ? `<div class="pp-dict"><h2>${esc(q)}【${hit[0]}】</h2><p><span class="pp-tag">${hit[1]}</span>${hit[2]}</p></div>` : `<p class="pp-empty">「${esc(q)}」に一致する見出し語は見つかりませんでした。</p><div class="pp-actions"><button type="button" class="pp-btn red" data-ask="「${esc(q)}」の意味は？">${ic("sparkles")}AIに意味を聞く</button></div>${box("収録語の例", `<div class="pp-chips">${Object.keys(DICT).map((k) => `<a href="#" data-go="search/dict/${encodeURIComponent(k)}">${k}</a>`).join("")}</div>`)}`;
    }
    return { title: `「${q}」の検索結果（${label}）`, icon: "search", menu: "", main: head + body };
  };
  R.notfound = () => ({ title: "ページが見つかりません", icon: "circle-alert", menu: "", main: `<p class="pp-empty">お探しのページは移動または削除された可能性があります。</p><div class="pp-actions"><button type="button" class="pp-btn red" data-go="">トップへ戻る</button><button type="button" class="pp-btn" data-go="sitemap">サイトマップ</button></div>` });

  /* ---------- Form helpers ---------- */
  function field(name, label, type, o = {}) {
    const req = o.required ? " required" : "";
    const mark = o.required ? '<em class="pp-req">必須</em>' : '<em class="pp-opt">任意</em>';
    if (type === "checkbox") return `<label class="pp-field pp-check"><input type="checkbox" name="${name}"${req}${o.checked ? " checked" : ""}> ${label}${o.required ? mark : ""}<small class="pp-err"></small></label>`;
    if (type === "radio") return `<div class="pp-field"><span>${label}</span><div class="pp-radios">${o.options.map((v, i) => `<label><input type="radio" name="${name}" value="${v}"${i === 0 ? " checked" : ""}>${v}</label>`).join("")}</div></div>`;
    if (type === "select") return `<label class="pp-field"><span>${label}</span><select name="${name}">${o.options.map((v) => `<option${v === o.value ? " selected" : ""}>${v}</option>`).join("")}</select></label>`;
    if (type === "textarea") return `<label class="pp-field"><span>${label}${mark}</span><textarea name="${name}" rows="4"${req} placeholder="${o.placeholder ?? ""}"></textarea><small class="pp-err"></small></label>`;
    return `<label class="pp-field"><span>${label}${mark}</span><input type="${type}" name="${name}"${req}${o.pattern ? ` pattern="${o.pattern}"` : ""} placeholder="${o.placeholder ?? ""}" value="${esc(o.value ?? "")}"><small class="pp-err"></small></label>`;
  }
  function validate(form) {
    let ok = true;
    for (const el of form.querySelectorAll("input, textarea, select")) {
      const err = el.closest(".pp-field")?.querySelector(".pp-err");
      const bad = !el.checkValidity() || (el.required && el.type !== "checkbox" && !el.value.trim());
      el.classList.toggle("pp-invalid", bad);
      if (err) err.textContent = bad ? (el.type === "checkbox" ? "同意が必要です" : el.validity.typeMismatch ? "形式が正しくありません" : el.validity.patternMismatch ? "形式が正しくありません" : "入力してください") : "";
      if (bad && ok) { ok = false; el.focus(); }
    }
    return ok;
  }
  function done(root, title, rows, links) {
    root.innerHTML = `<div class="pp-done">${ic("circle-check")}<h2>${title}</h2>${table(rows)}<div class="pp-actions">${links.map(([l, r], i) => `<button type="button" class="pp-btn ${i === 0 ? "red" : ""}" data-go="${r}">${l}</button>`).join("")}</div></div>`;
    window.scrollTo({ top: 0 });
  }

  /* ---------- Router ---------- */
  const isPortal = (h) => h.startsWith("#/p/");
  let returnHash = "";
  function render() {
    for (const fn of cleanups) fn();
    cleanups = [];
    const path = location.hash.slice(4);
    const [key, ...args] = path.split("/").map((s) => { try { return decodeURIComponent(s); } catch { return s; } });
    const def = (R[key] ?? R.notfound)(args);
    page.innerHTML = shell(def, key);
    page.hidden = false;
    document.body.classList.add("pt-viewing");
    for (const f of $$("form", page)) f.noValidate = true;
    def.mount?.($(".pp-main", page), args);
    for (const a of $$(".pt-nav a")) a.classList.toggle("on", a.dataset.cat === key || (key === "more" && a.dataset.cat === "more"));
    document.title = `${def.title} - Glaze!`;
    window.scrollTo({ top: 0 });
  }
  function closePage() {
    for (const fn of cleanups) fn();
    cleanups = [];
    page.hidden = true;
    page.innerHTML = "";
    document.body.classList.remove("pt-viewing");
    for (const a of $$(".pt-nav a")) a.classList.remove("on");
    document.title = "Glaze";
  }
  function sync() { closeInline(); if (isPortal(location.hash)) render(); else if (!page.hidden) closePage(); }
  const inlineDialog = () => $("dialog.pt-inline[open]");
  function closeInline() { inlineDialog()?.close(); }
  const showModal = HTMLDialogElement.prototype.showModal;
  HTMLDialogElement.prototype.showModal = function () {
    if (!document.body.classList.contains("pt-portal") || !this.classList.contains("slop-modal")) return showModal.call(this);
    for (const d of $$("dialog.pt-inline[open]")) if (d !== this) d.close();
    this.classList.add("pt-inline");
    page.before(this);
    this.addEventListener("click", (e) => { if (e.target === this) e.stopImmediatePropagation(); }, true);
    this.addEventListener("close", () => { if (!inlineDialog()) document.body.classList.remove("pt-dialog"); });
    document.body.classList.add("pt-dialog");
    this.show();
    window.scrollTo({ top: 0 });
  };
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && inlineDialog() && !$("dialog:modal")) { e.preventDefault(); closeInline(); } });
  for (const m of ["pushState", "replaceState"]) {
    const orig = history[m].bind(history);
    history[m] = (s, t, url) => {
      const was = location.hash;
      orig(s, t, url);
      if (!isPortal(was) && isPortal(location.hash)) returnHash = was;
      sync();
    };
  }
  window.addEventListener("popstate", sync);
  function go(route) {
    if (!route) {
      history.pushState(null, "", returnHash || location.pathname);
      window.dispatchEvent(new PopStateEvent("popstate"));
      return;
    }
    history.pushState(null, "", `#/p/${route}`);
  }
  function askAI(text) {
    if (!text) return;
    if (!page.hidden) go("");
    setTimeout(() => window.portalAsk?.(text), 60);
  }

  page.addEventListener("click", (e) => {
    const a = e.target.closest("[data-go], [data-ask], [data-back], [data-logout], [data-share]");
    if (!a) return;
    e.preventDefault();
    if (a.dataset.go !== undefined) return go(a.dataset.go);
    if (a.dataset.ask !== undefined) return askAI(a.dataset.ask);
    if (a.hasAttribute("data-back")) return history.length > 1 ? history.back() : go("");
    if (a.hasAttribute("data-share")) { navigator.clipboard?.writeText(location.href).catch(() => {}); return notice("ページのURLをコピーしました。"); }
    if (a.hasAttribute("data-logout")) { localStorage.removeItem("ptUser"); updateUser(); notice("ログアウトしました。"); return go("login"); }
  });
  page.addEventListener("submit", (e) => {
    const f = e.target;
    if (f.matches("[data-askform]")) { e.preventDefault(); return askAI(f.q.value.trim()); }
    if (f.matches("[data-shopsearch]")) { e.preventDefault(); const q = f.q.value.trim(); return go(q ? `shop/q/${encodeURIComponent(q)}` : "shop"); }
    if (f.matches("[data-addcart]")) {
      e.preventDefault();
      const id = Number(f.dataset.addcart);
      const qty = Number(f.qty.value);
      const c = cart();
      const ex = c.find((x) => x.id === id);
      if (ex) ex.qty = Math.min(99, ex.qty + qty); else c.push({ id, qty });
      store.set("ptCart", c);
      updateBadges();
      notice(`「${esc(ITEMS[id].name)}」を${qty}点カートに追加しました。`);
      return render();
    }
    if (f.matches("[data-comment]")) {
      e.preventDefault();
      const text = f.text.value.trim();
      if (!text) return;
      const all = store.get("ptComments", {});
      (all[f.dataset.comment] ??= []).unshift({ name: user()?.name ?? "名無しさん", text, at: stamp() });
      store.set("ptComments", all);
      return render();
    }
  });

  function updateUser() {
    const u = user();
    const login = $('.pt-util a[data-pt="login"]');
    const signup = $('.pt-util a[data-pt="signup"]');
    if (login) login.textContent = u ? `ようこそ ${u.name} さん` : "ログイン";
    if (signup) signup.textContent = u ? "マイページ" : "新規登録（無料）";
  }
  function updateBadges() {
    let b = $(".pt-cart-link");
    if (!b) {
      b = document.createElement("a");
      b.href = "#";
      b.className = "pt-cart-link";
      b.dataset.pt = "cart";
      $(".pt-util-right")?.prepend(b, " | ");
    }
    b.innerHTML = `${ic("shopping-cart")}カート(${cartCount()})`;
  }
  updateUser();
  updateBadges();

  window.portalGo = go;
  window.ptRoutes = R;
  window.ptData = { NEWS, NEWS_CATS, CITIES, WX, agoText, rng, dayKey, market: () => ensureFin(), cityWx: (key) => cityWx(CITIES.find((c) => c[0] === key)), tickMarket: () => { ensureFin(); tickFin(); } };
  window.portalRoute = (label) => FOOTER_ROUTES[label];
  window.portalSearchTab = (label) => SEARCH_TABS[label];
  window.portalAddPoints = addPoints;
  window.portalLoggedIn = () => !!user();
  if (isPortal(location.hash)) render();
})();
