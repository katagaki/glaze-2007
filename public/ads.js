(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const ic = (name) => `<span class="slop-ic" style="--ic:url('/icons/${name}.svg')" aria-hidden="true"></span>`;
  const make = (tag, cls, html) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (html !== undefined) node.innerHTML = html;
    return node;
  };
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const say = (text) => window.toast?.(text);

  function ask(text) {
    if (document.querySelector(".app.busy")) return say("回答の生成中です。しばらくお待ちください。");
    const input = $("#input");
    input.value = text;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    $("#send").click();
  }

  const ringLogo = `<svg viewBox="0 0 120 120" width="54" height="54" aria-hidden="true"><defs><linearGradient id="adg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb000"/><stop offset=".5" stop-color="#ff5a00"/><stop offset="1" stop-color="#e60012"/></linearGradient></defs><circle cx="60" cy="64" r="30" fill="none" stroke="url(#adg)" stroke-width="29"/><path d="M33 49c6-12 20-18 33-16" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".85"/><path d="M98 8l3.6 9.4L111 21l-9.4 3.6L98 34l-3.6-9.4L85 21l9.4-3.6z" fill="#ffe600" stroke="#e60012" stroke-width="2"/></svg>`;

  /* Header */
  const NAV = [
    ["newspaper", "ニュース", "news"], ["cloud-sun", "天気", "weather"], ["sparkles", "占い", "fortune", true], ["shopping-cart", "ショッピング", "shop"],
    ["gavel", "オークション", "auction"], ["plane", "トラベル", "travel"], ["briefcase", "求人", "jobs"], ["house", "不動産", "estate"],
    ["gamepad-2", "ゲーム", "games", true], ["tv", "動画", "video"], ["ticket", "宝くじ", "lottery"], ["chart-candlestick", "ファイナンス", "finance"],
    ["utensils", "グルメ", "food"], ["heart", "婚活", "love", true],
  ];
  const TRENDING = ["今日の天気", "2^10 は？", "ジョーク", "京都 観光", "Swift コード", "今何時？", "ポイント 貯め方", "12.12 セール"];
  const TRENDING_ASK = { "今日の天気": "今日の天気は？", "ジョーク": "ジョークを言って", "京都 観光": "京都3日間の旅行プランを立てて", "Swift コード": "Swiftのコードを見せて", "ポイント 貯め方": "ポイントの貯め方は？", "12.12 セール": "12.12セールって何？" };

  const head = make("header", "pt-head");
  head.innerHTML = `
    <div class="pt-util">
      <span class="pt-util-left">${ic("info")}毎日がもっと楽しくなる総合ポータル <b>Glaze!</b> ／ 毎日が新しい発見の連続</span>
      <span class="pt-util-right">
        <a href="#" data-pt="bookmark">${ic("star")}ブックマークに登録</a> |
        <a href="#" data-pt="help">ヘルプ</a> |
        <a href="#" data-pt="login">ログイン</a> |
        <a href="#" data-pt="signup" class="pt-red">新規登録（無料）</a> |
        <a href="#" data-pt="lang">日本語</a> · <a href="#" data-pt="lang">English</a> |
        <span class="pt-clock"></span>
      </span>
    </div>
    <div class="pt-mast">
      <a class="pt-logo" href="#" data-pt="home" aria-label="Glaze! ポータル トップ">${ringLogo}<span><b>Glaze<i>!</i></b><small>総合ポータルサイト</small></span></a>
      <form class="pt-search" role="search">
        <div class="pt-tabs">${["ウェブ", "画像", "動画", "知恵袋", "ショッピング", "地図", "辞書"].map((t, i) => `<button type="button" class="${i === 0 ? "on" : ""}">${t}</button>`).join("")}</div>
        <div class="pt-search-row"><input type="search" name="q" placeholder="キーワードを入力して検索（AIが全力でお答えします）" aria-label="検索"><button type="submit">${ic("search")}検索</button></div>
        <div class="pt-trend"><b>${ic("trending-up")}急上昇ワード：</b>${TRENDING.map((t, i) => `<a href="#" data-ask="${t}">${i + 1}. ${t}</a>`).join("")}</div>
      </form>
      <div class="pt-mast-side">
        <button type="button" class="pt-kuji" data-pt="kuji">${ic("gift")}<span><b>毎日くじ</b><small>1日1回 無料！</small></span></button>
        <div class="pt-weather">${ic("cloud-sun")}<span><b>東京</b> 晴れ時々くもり<br><em class="pt-hot">18℃</em> / <em class="pt-cold">9℃</em> 降水 10%</span></div>
      </div>
    </div>
    <nav class="pt-nav">${NAV.map(([icon, label, key, isNew]) => `<a href="#" data-cat="${key}">${ic(icon)}${label}${isNew ? '<span class="pt-new">NEW</span>' : ""}</a>`).join("")}<a href="#" class="pt-nav-more" data-cat="more">すべてのサービス ▼</a></nav>
    <div class="pt-mega" role="complementary" aria-label="広告">
      <span class="pt-pr">PR</span>
      <div class="pt-mega-slides"></div>
      <div class="pt-mega-count">終了まで <b class="pt-countdown">--:--:--</b></div>
    </div>`;
  document.body.prepend(head);

  const MEGA = [
    { cls: "a", html: `<b class="pt-big">年末大感謝祭</b><span>ポイント<em>最大50倍</em>キャンペーン開催中!!</span><button type="button" data-pt="entry" data-id="a">今すぐエントリー ▶</button>` },
    { cls: "b", html: `<b class="pt-big">12.12 超感謝セール</b><span>全品 <em>¥1</em> から · タイムセール · 送料無料</span><button type="button" data-pt="entry" data-id="b">今すぐ購入 ▶</button>` },
    { cls: "c", html: `<b class="pt-big">Glazeカード</b><span>新規入会＆ご利用で <em>10,000pt</em> プレゼント！年会費永年無料</span><button type="button" data-pt="entry" data-id="c">詳しくはこちら ▶</button>` },
  ];
  const slides = $(".pt-mega-slides", head);
  let slide = 0;
  const showSlide = () => {
    const ad = MEGA[slide % MEGA.length];
    slides.className = `pt-mega-slides ${ad.cls}`;
    slides.innerHTML = ad.html;
    slide++;
  };
  showSlide();
  setInterval(showSlide, 5000);

  const clock = $(".pt-clock", head);
  const countdown = $(".pt-countdown", head);
  const tick = () => {
    const now = new Date();
    clock.textContent = now.toLocaleString("ja-JP", { month: "numeric", day: "numeric", weekday: "short", hour: "2-digit", minute: "2-digit" });
    const left = Math.max(0, new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1) - now);
    countdown.textContent = [3600000, 60000, 1000].map((unit, i) => String(Math.floor(left / unit) % (i ? 60 : 24)).padStart(2, "0")).join(":");
  };
  tick();
  setInterval(tick, 1000);

  const syncHeight = () => document.documentElement.style.setProperty("--pt-head", `${head.offsetHeight}px`);
  new ResizeObserver(syncHeight).observe(head);
  syncHeight();

  head.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = e.target.q.value.trim();
    if (!q) return say("キーワードを入力してください。");
    e.target.q.value = "";
    const tab = window.portalSearchTab?.(head.querySelector(".pt-tabs .on")?.textContent);
    if (tab) return window.portalGo(`search/${tab}/${encodeURIComponent(q)}`);
    if (location.hash.startsWith("#/p/")) window.portalGo("");
    setTimeout(() => ask(q), 60);
  });
  for (const tab of head.querySelectorAll(".pt-tabs button")) tab.addEventListener("click", () => {
    for (const t of head.querySelectorAll(".pt-tabs button")) t.classList.toggle("on", t === tab);
  });

  /* Left sidebar widgets */
  const SIGNS = ["おひつじ座", "おうし座", "ふたご座", "かに座", "しし座", "おとめ座", "てんびん座", "さそり座", "いて座", "やぎ座", "みずがめ座", "うお座"];
  const day = new Date().getDate();
  const ranking = SIGNS.map((s, i) => ({ s, score: (i * 7 + day * 3) % 12 })).sort((a, b) => b.score - a.score);
  const RANK = ["AIに聞いてみた結果ｗｗｗ", "【速報】Glaze 4.0 ついに登場", "ポイント二重取りの裏ワザ", "京都の紅葉 見頃はいつ？", "if文だけでAIは作れるのか", "今年の流行語 大賞予想", "ドーナツの穴は食べ物か", "残業ゼロの仕事術", "【悲報】くじ 0pt 連続記録", "年末 爆買いランキング"];
  const widgets = make("div", "pt-side");
  widgets.innerHTML = `
    <section class="pt-box">
      <h3>${ic("sparkles")}今日の運勢 <small>${new Date().getMonth() + 1}/${day}</small></h3>
      <ol class="pt-fortune">${ranking.slice(0, 3).map((r, i) => `<li><b class="pt-medal m${i}">${i + 1}位</b>${r.s} <span class="pt-stars">${"★".repeat(5 - i)}${"☆".repeat(i)}</span></li>`).join("")}</ol>
      <p class="pt-tiny">ラッキーアイテム：<b>ドーナツ</b>　ラッキーカラー：<b class="pt-red">赤</b></p>
    </section>
    <section class="pt-box">
      <h3>${ic("crown")}アクセスランキング <small>毎時更新</small></h3>
      <ol class="pt-rank">${RANK.map((t, i) => `<li><span class="pt-num n${Math.min(i, 3)}">${i + 1}</span><a href="#" data-ask="${t}">${t}</a>${i < 2 ? '<span class="pt-hotbadge">HOT</span>' : ""}</li>`).join("")}</ol>
    </section>
    <section class="pt-box pt-coupon">
      <span class="pt-pr">PR</span>
      <b>${ic("ticket")}期間限定クーポン</b>
      <div class="pt-coupon-code">GLAZE1212 <em>全品 100%OFF</em></div>
      <button type="button" data-pt="coupon">クーポンを獲得する</button>
      <small>※割引対象は0円の商品に限ります</small>
    </section>
    <section class="pt-box pt-app">
      <span class="pt-pr">PR</span>
      <div class="pt-qr" aria-hidden="true">${Array.from({ length: 81 }, (_, i) => `<i class="${[0, 1, 2, 9, 11, 18, 19, 20, 6, 7, 8, 15, 17, 24, 25, 26, 54, 55, 56, 63, 65, 72, 73, 74].includes(i) || (i * 37 + 11) % 5 < 2 ? "on" : ""}"></i>`).join("")}</div>
      <span><b>アプリでもっと便利に！</b><br>QRコードでダウンロード<br><small>今ならダウンロードで<em>500pt</em></small></span>
    </section>`;
  const sidebar = $("#sidebar");
  const anchor = $(".slop-pinned", sidebar) ?? $("#conversation-list", sidebar);
  anchor.after(widgets);

  /* Right sidebar ads */
  const rightbar = $(".slop-rightbar");
  if (rightbar) {
    const sky = make("section", "pt-sky");
    sky.innerHTML = `
      <span class="pt-pr">PR</span>
      <div class="pt-sky-top">${ic("shopping-bag")}<b>【公式】Glazeモール</b><small>Glaze 公式旗艦店</small></div>
      <div class="pt-sky-deal"><em>タイムセール</em><b>¥1</b><s>¥9,999</s><span>残り <i class="pt-stock">37</i> 点！</span></div>
      <div class="pt-sky-grid">${[["donut", "ドーナツ福袋", "¥1,080"], ["coffee", "コーヒー定期便", "¥0"], ["gem", "開運パワーストーン", "¥29,800"], ["gift", "謎のギフト箱", "¥???"]].map(([i, n, p], k) => `<a href="#" data-pt="product" data-id="${[0, 1, 2, 3][k]}">${window.ptArt?.product(i, `item${k}`, n) || ic(i)}<span>${n}</span><b>${p}</b></a>`).join("")}</div>
      <button type="button" data-pt="shop">今すぐ購入</button>`;
    rightbar.prepend(sky);
    const stock = $(".pt-stock", sky);
    setInterval(() => { const n = Number(stock.textContent); stock.textContent = String(n > 3 ? n - 1 : 37); }, 4000);
  }

  /* Sponsored links under replies */
  const SPONSORED = [
    ["AIで副業月収100万円？無料説明会", "www.example-fukugyo.jp", "今すぐ登録で特典動画プレゼント。初心者歓迎、スマホ1台でOK。"],
    ["【公式】ドーナツ食べ放題 最安値", "donut.example.co.jp", "期間限定 全品半額。ネット予約でさらにポイント10倍。"],
    ["英会話が3日で話せる方法", "eikaiwa.example.com", "受講者数No.1（自社調べ）。無料体験レッスン受付中。"],
    ["店長おすすめ · 話題の神アイテム 限定特価", "shop.example.jp", "全国送料無料・7日間返品OK。本日のご注文で50円引き。"],
    ["転職するなら今！年収アップ率98%", "tenshoku.example.jp", "非公開求人多数。AIが最適なキャリアをご提案。"],
    ["話題の開運ブレスレット", "kaiun.example.jp", "金運・恋愛運が急上昇したとの声が続々（個人の感想です）。"],
  ];
  window.ptSponsored = SPONSORED;
  let adSeed = 0;
  const decorateReplies = () => {
    for (const msg of document.querySelectorAll(".msg-assistant")) {
      if (msg.querySelector(".pt-sponsor") || !msg.querySelector(".slop-feedback")) continue;
      const start = adSeed++ % SPONSORED.length;
      const box = make("aside", "pt-sponsor");
      box.dataset.noJa = "";
      box.innerHTML = `<div class="pt-sponsor-head">スポンサーリンク <span>広告</span></div>${[0, 1, 2].map((k) => {
        const [t, u, d] = SPONSORED[(start + k) % SPONSORED.length];
        return `<a href="#" data-pt="sponsor" data-id="${(start + k) % SPONSORED.length}"><b>${t}</b><cite>${u}</cite><span>${d}</span></a>`;
      }).join("")}`;
      msg.append(box);
    }
  };
  new MutationObserver(decorateReplies).observe($("#messages"), { childList: true, subtree: true });
  decorateReplies();

  /* Inline ads (no floating popups) */
  const winner = make("section", "pt-box pt-winner");
  winner.innerHTML = `<span class="pt-pr">PR</span>
    <div class="pt-winner-burst">当選</div>
    <p class="pt-winner-kicker">★☆★ おめでとうございます ★☆★</p>
    <b>あなたは本日 <em>1,000,000</em> 人目の訪問者です！</b>
    <small>特別プレゼント <b>Glazeポイント 0pt</b> 進呈中！</small>
    <button type="button" data-pt="winner">今すぐ受け取る ▶</button>`;
  widgets.prepend(winner);

  const corner = make("section", "pt-box pt-corner");
  corner.innerHTML = `<span class="pt-pr">PR</span>
    <div class="pt-corner-video">${ic("play")}<span>再生中…</span></div>
    <b>話題の新作スマホゲーム「ドーナツ大戦争」</b><small>事前登録者 100万人突破！今なら★5確定ガチャ</small>
    <button type="button" data-pt="games">無料でプレイ</button>`;
  (rightbar ?? widgets).append(corner);

  /* Notice line replaces toasts and pop-ups */
  const notice = make("section", "pt-notice");
  notice.innerHTML = `<div class="pt-notice-row"><b class="pt-notice-label">■ お知らせ</b><span class="pt-notice-time"></span><span class="pt-notice-text">現在、新しいお知らせはありません。</span><button type="button" class="pt-notice-more" aria-expanded="false">履歴(0) ▼</button></div><ol class="pt-notice-log" hidden></ol>`;
  ($(".slop-ticker") ?? $(".topbar")).after(notice);
  const noticeText = $(".pt-notice-text", notice);
  const noticeTime = $(".pt-notice-time", notice);
  const noticeLog = $(".pt-notice-log", notice);
  const noticeMore = $(".pt-notice-more", notice);
  let noticeCount = 0;
  function post(html, kind = "") {
    if (!html.trim()) return;
    const time = new Date().toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" });
    noticeTime.textContent = `[${time}]`;
    noticeText.innerHTML = `${kind ? `<span class="pt-notice-kind">${kind}</span>` : ""}${html}`;
    notice.classList.remove("flash");
    void notice.offsetWidth;
    notice.classList.add("flash");
    const item = make("li", "", `<span>[${time}]</span> ${kind ? `${kind} ` : ""}${html}`);
    noticeLog.prepend(item);
    while (noticeLog.children.length > 20) noticeLog.lastElementChild.remove();
    noticeMore.textContent = `履歴(${++noticeCount}) ${noticeLog.hidden ? "▼" : "▲"}`;
  }
  noticeMore.addEventListener("click", () => {
    noticeLog.hidden = !noticeLog.hidden;
    noticeMore.setAttribute("aria-expanded", String(!noticeLog.hidden));
    noticeMore.textContent = `履歴(${noticeCount}) ${noticeLog.hidden ? "▼" : "▲"}`;
  });
  window.portalNotice = post;

  const toastEl = $("#toast");
  if (toastEl) new MutationObserver(() => {
    if (toastEl.hidden) return;
    setTimeout(() => { post(toastEl.innerHTML); toastEl.hidden = true; }, 0);
  }).observe(toastEl, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });

  const adopt = () => {
    const proof = $("body > .slop-proof");
    if (proof && !proof.dataset.ptWatched) {
      proof.dataset.ptWatched = "1";
      new MutationObserver(() => {
        if (proof.hidden) return;
        setTimeout(() => { const span = proof.querySelector("span"); if (span) post(span.innerHTML, "【速報】"); proof.hidden = true; }, 0);
      }).observe(proof, { attributes: true, attributeFilter: ["hidden"], childList: true });
    }
    const cookie = $("body > .slop-cookie");
    if (cookie) notice.after(cookie);
    const notifs = $(".topbar .slop-notifs");
    if (notifs) notice.after(notifs);
  };
  new MutationObserver(adopt).observe(document.body, { childList: true });
  adopt();

  const rail = make("div", "pt-rail");
  rail.innerHTML = `<button type="button" data-pt="support">${ic("headset")}<span>お問<br>合せ</span></button><button type="button" data-pt="qr">${ic("qr-code")}<span>QR<br>コード</span></button><button type="button" data-pt="top">${ic("arrow-up")}<span>ページ<br>上部へ</span></button>`;
  document.body.append(rail);

  /* Footer */
  const COLS = [
    ["サービス一覧", ["ニュース", "天気・災害", "占い", "ショッピング", "オークション", "トラベル", "求人", "不動産"]],
    ["Glaze! で楽しむ", ["ゲーム", "動画", "マンガ", "宝くじ", "ポイント", "くじ引き", "コミュニティ", "ブログ"]],
    ["ビジネスの方", ["広告掲載について", "出店のご案内", "法人向けサービス", "アフィリエイト", "IR情報", "パートナー募集"]],
    ["会社情報", ["会社概要", "お問い合わせ", "採用情報", "パートナー", "サイトマップ", "ご意見・ご要望"]],
  ];
  const footer = make("footer", "pt-foot");
  footer.innerHTML = `
    <div class="pt-foot-cols">${COLS.map(([h, links]) => `<div><h4>${h}</h4>${links.map((l) => `<a href="#" data-pt="link">${l}</a>`).join("")}</div>`).join("")}</div>
    <div class="pt-foot-links">${["会社概要", "利用規約", "プライバシーポリシー", "特定商取引法に基づく表記", "Cookieポリシー", "ヘルプ・お問い合わせ", "推奨環境", "サイトマップ"].map((l) => `<a href="#" data-pt="link">${l}</a>`).join(" | ")}</div>
    <p>Copyright (C) 2026 Glaze Portal Corporation. All Rights Reserved. 本サイトに掲載の記事・写真の無断転載を禁じます。</p>
    <p>届出電気通信事業者番号 A-26-12120 · 古物商許可番号 第301012612120号 · 推奨ブラウザ：最新版のブラウザ（解像度 1024×768 以上）</p>`;
  document.body.append(footer);

  /* Actions */
  const go = (route) => window.portalGo?.(route);
  const ACTIONS = {
    home: () => go(""),
    winner: () => go("present"),
    kuji: () => go("kuji"),
    top: () => { $("#thread")?.scrollTo({ top: 0, behavior: "smooth" }); window.scrollTo({ top: 0, behavior: "smooth" }); },
    support: () => go("contact"),
    qr: () => go("app"),
    coupon: () => go("coupon"),
    bookmark: () => say("Ctrl+D（Macは ⌘D）でブックマークに登録できます"),
    login: () => go(window.portalLoggedIn?.() ? "mypage" : "login"),
    signup: () => go(window.portalLoggedIn?.() ? "mypage" : "signup"),
    cart: () => go("cart"),
    lang: (b) => say(b.textContent === "English" ? "English version is coming soon. 只今、日本語版のみご利用いただけます。" : "日本語で表示しています。"),
    help: () => go("help"),
    entry: (b) => go(`campaign/${b.dataset.id ?? "a"}`),
    shop: () => go("shop"),
    games: () => go("games"),
    product: (b) => go(`shop/item/${b.dataset.id ?? 0}`),
    sponsor: (b) => go(`sponsor/${b.dataset.id ?? 0}`),
    link: (b) => go(window.portalRoute?.(b.textContent.trim()) ?? "sitemap"),
  };
  window.portalAsk = ask;
  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-pt], [data-cat], [data-ask]");
    if (!trigger || !trigger.closest(".pt-head, .pt-side, .pt-sky, .pt-sponsor, .pt-corner, .pt-rail, .pt-foot, .pt-notice")) return;
    e.preventDefault();
    if (trigger.dataset.ask) {
      if (location.hash.startsWith("#/p/")) go("");
      return setTimeout(() => ask(TRENDING_ASK[trigger.dataset.ask] ?? trigger.dataset.ask), 60);
    }
    if (trigger.dataset.cat) return go(trigger.dataset.cat);
    ACTIONS[trigger.dataset.pt]?.(trigger);
  });
  for (const node of document.querySelectorAll(".pt-head, .pt-side, .pt-sky, .pt-corner, .pt-rail, .pt-foot, .pt-notice-row > b, .pt-notice-more")) node.dataset.noJa = "";
  document.body.classList.add("pt-portal");
})();
