(() => {
  const D = window.ptData;
  if (!D || !document.body.classList.contains("pt-portal")) return;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const ic = (name) => `<span class="slop-ic" style="--ic:url('/icons/${name}.svg')" aria-hidden="true"></span>`;
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const num = (n, d = 0) => n.toLocaleString("ja-JP", { maximumFractionDigits: d, minimumFractionDigits: d });
  const make = (tag, cls, html) => { const n = document.createElement(tag); n.className = cls; n.dataset.noJa = ""; if (html) n.innerHTML = html; return n; };
  const r = D.rng(`extras${D.dayKey}`);
  const now = new Date();

  /* Ad inventory */
  const BANNERS = [
    { c: "b1", t: "冬のボーナスで<em>資産運用</em>デビュー", s: "Glaze証券 · 口座開設で最大 <em>5,000pt</em>", b: "無料で口座開設", go: "finance" },
    { c: "b2", t: "年末年始は<em>温泉</em>でととのう", s: "湯けむり観光 · 早割で <em>最大40%OFF</em>", b: "宿を探す", go: "travel" },
    { c: "b3", t: "その保険、<em>払いすぎ</em>かも？", s: "Glaze保険 · 30秒診断で月々 <em>¥3,000</em> 節約の例も", b: "無料診断", go: "sponsor/3" },
    { c: "b4", t: "ふるさと納税 <em>締切間近</em>！", s: "12月31日まで · 返礼品 <em>ドーナツ1年分</em>", b: "返礼品を見る", go: "shop" },
    { c: "b5", t: "<em>年収アップ</em>の転職なら", s: "Glaze転職 · 非公開求人 <em>10万件</em>", b: "無料登録", go: "jobs" },
    { c: "b6", t: "理想の<em>マイホーム</em>、見つかる", s: "グレーズ不動産 · 新着物件 <em>毎日更新</em>", b: "物件を探す", go: "estate" },
    { c: "b7", t: "<em>Glaze!ツールバー</em> 無料配布中", s: "どのページからでもワンクリック検索 · <em>IE6/7対応</em>", b: "今すぐダウンロード", go: "toolbar" },
  ];
  const TEXT_ADS = [
    ["【PR】話題のドーナツ福袋 残りわずか", "shop/item/0"], ["【PR】Glazeカードで10,000pt", "campaign/c"], ["【PR】温泉宿 早割40%OFF", "travel"],
    ["【PR】30秒で保険診断", "sponsor/3"], ["【PR】年末ジャンボ 販売中", "lottery"], ["【PR】婚活するなら今", "love"],
    ["【PR】無料マンガ 毎日更新", "manga"], ["【PR】英会話3日でペラペラ", "sponsor/2"], ["【PR】副業で月収100万円？", "sponsor/0"], ["【PR】Glaze!ツールバー 無料ダウンロード", "toolbar"],
  ];
  const PRODUCTS = [["donut", "ドーナツ福袋", "¥1,080", 0], ["coffee", "コーヒー定期便", "¥0", 1], ["gem", "開運ブレスレット", "¥29,800", 2], ["gift", "謎のギフト箱", "¥???", 3], ["smartphone", "スマホケース", "¥1,980", 4], ["headphones", "ワイヤレスイヤホン", "¥2,980", 5]];
  const banner = (i, cls = "") => {
    const b = BANNERS[i % BANNERS.length];
    return `<a href="#" class="px-banner ${b.c} ${cls}" data-xr="${b.go}"><span class="pt-pr">PR</span><b>${b.t}</b><span>${b.s}</span><i>${b.b} ▶</i></a>`;
  };
  const textAds = (n, start = 0) => `<div class="px-textads"><span class="px-tag">PR</span>${Array.from({ length: n }, (_, k) => { const [t, go] = TEXT_ADS[(start + k) % TEXT_ADS.length]; return `<a href="#" data-xr="${go}">${t}</a>`; }).join("")}</div>`;
  const sponsorBox = (start = 0, n = 4) => {
    const list = window.ptSponsored ?? [];
    return `<div class="px-sponsor"><div class="px-sponsor-head">スポンサーリンク <span>広告</span></div>${Array.from({ length: n }, (_, k) => { const i = (start + k) % list.length; const [t, u, d] = list[i]; return `<a href="#" data-xr="sponsor/${i}"><b>${esc(t)}</b><cite>${esc(u)}</cite><span>${esc(d)}</span></a>`; }).join("")}</div>`;
  };

  /* Market */
  const fin = D.market();
  const spark = (hist, w = 80, h = 22) => {
    const min = Math.min(...hist), max = Math.max(...hist), span = max - min || 1;
    const pts = hist.map((v, i) => `${((i / (hist.length - 1)) * w).toFixed(1)},${(h - 2 - ((v - min) / span) * (h - 4)).toFixed(1)}`).join(" ");
    return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>`;
  };
  const dec = (m) => (m.v < 1000 ? 2 : 0);
  const chg = (m) => { const d = m.v - m.open; const p = m.open ? (d / m.open) * 100 : 0; return { d, p, cls: d > 0 ? "up" : d < 0 ? "down" : "" }; };
  const signed = (x, d = 2) => `${x > 0 ? "+" : ""}${num(x, d)}`;
  const COINS = [["GlazeCoin", 9_812_000], ["ドーナツコイン", 1_212], ["ノリトークン", 42.5], ["金（1g）", 12_450], ["原油（ドーナツ油）", 78.3]].map(([n, v]) => ({ n, v, open: v }));

  /* Data */
  const LINES = [["JR", "山手線", 0], ["JR", "中央線快速", 1], ["私鉄", "ドーナツ線", 2], ["地下鉄", "シナジー線", 0], ["私鉄", "グレーズ電鉄", 0], ["JR", "京浜東北線", 0], ["地下鉄", "ポイント線", 3], ["私鉄", "if文本線", 0]];
  const LINE_STATUS = [["平常運転", "ok", "現在、遅れはありません。"], ["遅延", "warn", "車内でドーナツが転がった影響で、5〜10分の遅れ。"], ["運転見合わせ", "stop", "線路内に「ノリ」が立ち入った影響。"], ["ダイヤ乱れ", "warn", "ポイント付与システム点検の影響。"]];
  const WORDS = ["年末ジャンボ", "ドーナツ 福袋", "今何時", "大掃除 コツ", "ふるさと納税 締切", "箱根駅伝", "紅白 出場者", "おせち 予約", "初詣 混雑", "Glaze 使い方", "雪 予報", "ボーナス 平均"];
  const words = WORDS.map((w, i) => ({ w, n: Math.floor(5000 + r() * 90000), mv: ["up", "down", "new", "same"][Math.floor(r() * 4)] })).sort((a, b) => b.n - a.n);
  const ON_THIS_DAY = [["1212", "漢字の日"], ["1213", "ビタミンの日・正月事始め"], ["1214", "南極の日・忠臣蔵の日"], ["1215", "年賀はがき受付開始"], ["1216", "電話創業の日"], ["1217", "飛行機の日"], ["1218", "東京駅完成記念日"]];
  const md = `${now.getMonth() + 1}${String(now.getDate()).padStart(2, "0")}`;
  const today = ON_THIS_DAY.find(([k]) => k === md)?.[1] ?? "ドーナツの穴を見つめる日";
  const STATS = [["質問の総数", 1_234_567, "件"], ["if文の数", 10_234, "行"], ["発行ポイント", 0, "pt"], ["今日のアクセス", 1_000_000, "人"], ["ドーナツ消費量", 4_821, "個"], ["平均回答時間", 0.42, "秒"]];
  const FX = [["米ドル", "USD", 151.2], ["ユーロ", "EUR", 163.8], ["英ポンド", "GBP", 191.4], ["人民元", "CNY", 20.9], ["韓国ウォン(100)", "KRW", 10.8], ["ドーナツ島ドル", "DNT", 1.21]].map(([n, c, v]) => ({ n, c, v, open: v }));

  /* Home dashboard */
  const main = $(".main");
  const dash = make("section", "px-dash");
  let topicCat = "主要";
  const topics = () => {
    const list = topicCat === "主要" ? [...D.NEWS].sort((a, b) => a.mins - b.mins) : D.NEWS.filter((n) => n.cat === topicCat);
    return list.slice(0, 9).map((n, i) => `<li><a href="#" data-xr="news/a/${n.id}">${esc(n.title)}</a>${n.mins < 40 ? '<span class="pt-new">NEW</span>' : ""}${i % 3 === 0 ? `<span class="px-photo" title="写真">${ic("camera")}</span>` : ""}<small>${ic("message-circle")}${num(n.comments)}</small></li>`).join("");
  };
  const wxRows = () => D.CITIES.map(([k, name, hi, lo]) => { const w = D.cityWx(k); return `<tr><td><a href="#" data-xr="weather/${k}">${name}</a></td><td>${ic(w.slot.w[0])}${w.slot.w[1]}</td><td class="up">${hi}℃</td><td class="down">${lo}℃</td><td>${w.slot.rain}%</td></tr>`; }).join("");
  const lineRows = () => LINES.map(([kind, name, st]) => { const [label, cls, why] = LINE_STATUS[st]; return `<li class="${cls}"><small>${kind}</small><b>${name}</b><span class="px-st">${label}</span>${st ? `<em>${why}</em>` : ""}</li>`; }).join("");
  dash.innerHTML = `
    <div class="px-row px-top">
      <section class="pt-box px-topics"><h3>${ic("newspaper")}トピックス <small>${now.getHours()}時${String(now.getMinutes()).padStart(2, "0")}分更新</small></h3>
        <nav class="px-tabs">${D.NEWS_CATS.map((c) => `<button type="button" data-cat="${c}" class="${c === topicCat ? "on" : ""}">${c}</button>`).join("")}</nav>
        <ul class="px-news" data-topics>${topics()}</ul>
        <a href="#" class="px-more" data-xr="news">ニュース一覧へ ▸</a></section>
      <div class="px-rect">${banner(0, "rect")}${banner(1, "rect")}</div>
    </div>
    <section class="pt-box px-market"><h3>${ic("chart-line")}マーケット <small>リアルタイム風 · すべて架空</small></h3><div class="px-mk" data-mk></div></section>
    ${textAds(5, 0)}
    <div class="px-row px-three">
      <section class="pt-box"><h3>${ic("cloud-sun")}全国の天気 <small>${now.getMonth() + 1}/${now.getDate()} ${String(Math.floor(now.getHours() / 3) * 3).padStart(2, "0")}時</small></h3><table class="px-table"><tr><th>地域</th><th>天気</th><th>最高</th><th>最低</th><th>降水</th></tr>${wxRows()}</table><a href="#" class="px-more" data-xr="weather">週間天気 ▸</a></section>
      <section class="pt-box"><h3>${ic("train-front")}運行情報 <small>首都圏</small></h3><ul class="px-lines">${lineRows()}</ul></section>
      <section class="pt-box"><h3>${ic("trending-up")}急上昇ワード <small>1時間ごと</small></h3><ol class="px-words">${words.slice(0, 10).map((x, i) => `<li><span class="pt-num n${Math.min(i, 3)}">${i + 1}</span><a href="#" data-xa="${esc(x.w)}">${esc(x.w)}</a><span class="px-mv ${x.mv}">${{ up: "↑", down: "↓", new: "NEW", same: "→" }[x.mv]}</span><small>${num(x.n)}件</small></li>`).join("")}</ol></section>
    </div>
    ${banner(2, "wide")}
    <div class="px-row px-three">
      <section class="pt-box"><h3>${ic("banknote")}為替レート <small>対円</small></h3><table class="px-table" data-fx></table></section>
      <section class="pt-box"><h3>${ic("bitcoin")}暗号資産・商品 <small>24時間</small></h3><table class="px-table" data-coin></table></section>
      <section class="pt-box"><h3>${ic("chart-bar")}数字で見るGlaze <small>本日</small></h3><div class="px-stats" data-stats>${STATS.map(([l, , u], i) => `<div><small>${l}</small><b data-stat="${i}">0</b><i>${u}</i></div>`).join("")}</div></section>
    </div>
    <div class="px-row px-two">
      <section class="pt-box"><h3>${ic("calendar")}今日は何の日？ <small>${now.getMonth() + 1}月${now.getDate()}日</small></h3><p class="px-day"><b>${today}</b><br>${now.getFullYear()}年もあと <em>${Math.ceil((new Date(now.getFullYear() + 1, 0, 1) - now) / 86400000)}</em> 日。年末ジャンボの販売は <a href="#" data-xr="lottery">こちら</a>。</p></section>
      ${sponsorBox(0, 3)}
    </div>
    <section class="pt-box px-recos"><h3>${ic("shopping-bag")}あなたへのおすすめ <small>PR · 閲覧履歴に基づく（ような気がする）</small></h3><div class="px-prod">${PRODUCTS.map(([i, n, p, id]) => `<a href="#" data-xr="shop/item/${id}">${window.ptArt?.product(i, `item${id}`, n) || ic(i)}<span>${n}</span><b>${p}</b><em>送料無料</em></a>`).join("")}</div></section>
    ${textAds(4, 5)}`;
  ($(".composer-wrap", main) ?? main.lastElementChild).after(dash);

  $(".px-tabs", dash).addEventListener("click", (e) => {
    const b = e.target.closest("[data-cat]");
    if (!b) return;
    topicCat = b.dataset.cat;
    for (const t of $$(".px-tabs button", dash)) t.classList.toggle("on", t === b);
    $("[data-topics]", dash).innerHTML = topics();
  });

  const drawMarket = () => {
    $("[data-mk]", dash).innerHTML = fin.mk.map((m, i) => { const c = chg(m); return `<a href="#" class="${c.cls}" data-xr="finance" data-mi="${i}"><small>${m.n}</small><b>${num(m.v, dec(m))}</b><span>${signed(c.d, dec(m))} (${signed(c.p)}%)</span>${spark(m.hist.slice(-30))}</a>`; }).join("");
    $("[data-fx]", dash).innerHTML = `<tr><th>通貨</th><th>レート</th><th>前日比</th></tr>${FX.map((f) => { const c = chg(f); return `<tr><td>${f.n}<small> ${f.c}</small></td><td>${num(f.v, 2)}</td><td class="${c.cls}">${signed(c.d, 2)}</td></tr>`; }).join("")}`;
    $("[data-coin]", dash).innerHTML = `<tr><th>銘柄</th><th>価格(円)</th><th>24h</th></tr>${COINS.map((f) => { const c = chg(f); return `<tr><td>${f.n}</td><td>${num(f.v, f.v < 100 ? 1 : 0)}</td><td class="${c.cls}">${signed(c.p)}%</td></tr>`; }).join("")}`;
  };
  const stats = STATS.map(([, v]) => v);
  const drawStats = (k = 1) => { for (const [i, v] of stats.entries()) { const el = $(`[data-stat="${i}"]`, dash); if (el) el.textContent = num(v * k, v % 1 ? 2 : 0); } };
  drawMarket();
  let t = 0;
  const intro = setInterval(() => { t += 0.1; drawStats(Math.min(1, t)); if (t >= 1) clearInterval(intro); }, 60);
  setInterval(() => {
    if (!dash.offsetParent && !$(".px-mini [data-mk]")?.offsetParent) return;
    window.ptData.tickMarket();
    for (const f of [...FX, ...COINS]) f.v *= 1 + (Math.random() - 0.5) * (f.n.includes("Coin") || f.n.includes("コイン") || f.n.includes("トークン") ? 0.01 : 0.002);
    stats[0] += Math.floor(Math.random() * 4); stats[3] += Math.floor(Math.random() * 3); stats[4] += Math.random() < 0.3 ? 1 : 0;
    drawMarket(); drawStats(); drawMini();
  }, 2000);

  /* Left sidebar: market mini, breaking news, more PR */
  const side = $(".pt-side");
  const mini = make("section", "pt-box px-mini", `<h3>${ic("chart-line")}マーケット <small>架空</small></h3><div data-mk></div>`);
  const drawMini = () => { $("[data-mk]", mini).innerHTML = fin.mk.slice(0, 5).map((m) => { const c = chg(m); return `<a href="#" data-xr="finance" class="${c.cls}"><span>${m.n}</span><b>${num(m.v, dec(m))}</b><i>${signed(c.p)}%</i></a>`; }).join(""); };
  drawMini();
  const breaking = make("section", "pt-box px-breaking", `<h3>${ic("zap")}ニュース速報 <small>${now.getHours()}:${String(now.getMinutes()).padStart(2, "0")}</small></h3><ul>${[...D.NEWS].sort((a, b) => a.mins - b.mins).slice(0, 6).map((n) => `<li><a href="#" data-xr="news/a/${n.id}">${esc(n.title)}</a><small>${D.agoText(n.mins)}</small></li>`).join("")}</ul>`);
  const sidePR = (i) => make("section", "pt-box px-sidepr", banner(i, "side"));
  if (side) {
    const winner = $(".pt-winner", side);
    (winner ?? side.firstElementChild)?.after(breaking, mini, sidePR(3));
    side.append(sidePR(4), sidePR(5), make("section", "pt-box px-sidetext", `<h3>${ic("megaphone")}PR</h3>${textAds(4, 2)}`));
  }

  /* Right sidebar: more PR */
  const rightbar = $(".slop-rightbar");
  if (rightbar) {
    const sky = $(".pt-sky", rightbar);
    (sky ?? rightbar.firstElementChild)?.after(make("section", "pt-box px-sidepr", banner(1, "side")));
    rightbar.append(make("section", "pt-box px-sidepr", banner(2, "side")), make("section", "px-sky2", sponsorBox(3, 3)));
  }

  /* Header text-ad strip */
  const mega = $(".pt-mega");
  if (mega) mega.after(make("div", "px-headads", textAds(6, 0)));

  /* Composer PR line */
  const cline = make("div", "px-cline");
  $(".composer-wrap")?.append(cline);
  let ci = 0;
  const rotateCline = () => { const [tx, go] = TEXT_ADS[ci++ % TEXT_ADS.length]; cline.innerHTML = `<span class="px-tag">PR</span><a href="#" data-xr="${go}">${tx}</a>`; };
  rotateCline();
  setInterval(rotateCline, 6000);

  /* Conversation list in-feed ads */
  const listEl = $("#conversation-list");
  const feedAd = (i) => { const [tx, go] = TEXT_ADS[i % TEXT_ADS.length]; return make("a", "px-feed", `<span class="px-tag">PR</span>${esc(tx.replace("【PR】", ""))}`); };
  const fillFeed = () => {
    if (!listEl || listEl.querySelector(".px-feed")) return;
    $$(".conv-item", listEl).forEach((item, i) => {
      if ((i + 1) % 4) return;
      const k = (i + 1) / 4 - 1;
      const ad = feedAd(k);
      ad.href = "#";
      ad.dataset.xr = TEXT_ADS[k % TEXT_ADS.length][1];
      item.after(ad);
    });
  };
  if (listEl) { new MutationObserver(fillFeed).observe(listEl, { childList: true }); fillFeed(); }

  /* In-read banners in the thread */
  let inread = 0;
  const decorate = () => {
    $$(".msg-assistant").forEach((msg, i) => {
      if (i % 2 === 0 || msg.querySelector(".px-inread") || !msg.querySelector(".slop-feedback")) return;
      const ad = make("div", "px-inread", `<small>スポンサー</small>${banner(inread++ + 3, "wide")}`);
      const sp = msg.querySelector(".pt-sponsor");
      sp ? sp.before(ad) : msg.append(ad);
    });
  };
  const msgs = $("#messages");
  if (msgs) { new MutationObserver(decorate).observe(msgs, { childList: true, subtree: true }); decorate(); }

  /* Portal pages */
  const page = $(".pp-page");
  let pageAd = 0;
  const decoratePage = () => {
    const pm = page && $(".pp-main", page);
    if (!pm || pm.querySelector(".px-pagead")) return;
    pm.prepend(make("div", "px-pagead", banner(pageAd++, "wide")));
    pm.append(make("div", "px-pagead", textAds(5, pageAd * 2) + sponsorBox(pageAd, 3)));
    const right = $(".pp-right", page);
    if (right) right.append(make("section", "pp-box px-sidepr", banner(pageAd + 2, "side")), make("section", "pp-box px-sidepr", banner(pageAd + 4, "side")));
  };
  if (page) new MutationObserver(decoratePage).observe(page, { childList: true });

  /* Inline page-style dialogs */
  new MutationObserver((records) => {
    for (const rec of records) for (const n of rec.addedNodes) {
      if (n.nodeType !== 1 || !n.matches("dialog.slop-modal") || n.querySelector(".px-dlgad")) continue;
      $(".slop-modal-head", n)?.after(make("div", "px-dlgad", textAds(4, Math.floor(Math.random() * 9))));
      n.append(make("div", "px-dlgad", banner(Math.floor(Math.random() * 6), "wide")));
    }
  }).observe(document.body, { childList: true });

  /* Pre-footer band */
  const foot = $(".pt-foot");
  if (foot) foot.before(make("section", "px-prefoot", `<div class="px-prefoot-in"><h4>このページを見た人はこんなページも見ています <small>PR</small></h4><div class="px-prod">${PRODUCTS.map(([i, n, p, id]) => `<a href="#" data-xr="shop/item/${id}">${window.ptArt?.product(i, `item${id}`, n) || ic(i)}<span>${n}</span><b>${p}</b></a>`).join("")}</div>${textAds(6, 3)}</div>`));

  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-xr], [data-xa]");
    if (!a || !a.closest(".px-dash, .px-mini, .px-breaking, .px-sidepr, .px-sidetext, .px-sky2, .px-headads, .px-cline, .px-feed, .px-inread, .px-pagead, .px-dlgad, .px-prefoot")) return;
    e.preventDefault();
    e.stopPropagation();
    $("dialog.pt-inline[open]")?.close();
    if (a.dataset.xa) { if (location.hash.startsWith("#/p/")) window.portalGo(""); return setTimeout(() => window.portalAsk?.(a.dataset.xa), 60); }
    window.portalGo(a.dataset.xr);
  }, true);
})();
