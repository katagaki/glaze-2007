(() => {
  const D = window.ptData;
  if (!D) return;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const mq = matchMedia("(max-width: 640px)");
  const make = (tag, cls, html) => { const n = document.createElement(tag); n.className = cls; n.dataset.noJa = ""; if (html) n.innerHTML = html; return n; };

  const MENU = [["news", "ﾆｭｰｽ"], ["weather", "天気"], ["fortune", "占い"], ["shop", "ｼｮｯﾋﾟﾝｸﾞ"], ["games", "ｹﾞｰﾑ"], ["lottery", "宝くじ"], ["finance", "ﾌｧｲﾅﾝｽ"], ["food", "ｸﾞﾙﾒ"], ["kuji", "毎日くじ"]];
  const PR = [["ﾄﾞｰﾅﾂ福袋 残りわずか!!", "shop/item/0"], ["Glazeｶｰﾄﾞで10,000pt", "campaign/c"], ["温泉宿 早割40%OFF", "travel"], ["年末ｼﾞｬﾝﾎﾞ 販売中", "lottery"], ["無料ﾏﾝｶﾞ 毎日更新", "manga"], ["婚活するなら今!", "love"]];
  const key = (k) => `<span class="wap-key">${k}</span>`;
  const pr = (i) => { const [t, go] = PR[i % PR.length]; return `<p class="wap-pr">[PR]<a href="#" data-wgo="${go}">${t}</a></p>`; };
  const now = () => new Date().toLocaleString("ja-JP", { month: "numeric", day: "numeric", weekday: "short", hour: "2-digit", minute: "2-digit" });

  const head = make("header", "wap wap-head", `
    <div class="wap-bar"><span data-wclock>${now()}</span><a href="#" data-wgo="login" accesskey="#">ﾛｸﾞｲﾝ</a></div>
    <h1 class="wap-logo"><a href="#" data-whome>Glaze!</a><small>総合ﾎﾟｰﾀﾙ</small></h1>
    <marquee class="wap-marquee" scrollamount="4">${[...D.NEWS].sort((a, b) => a.mins - b.mins).slice(0, 5).map((n) => `★${esc(n.title)}`).join("　")}</marquee>
    <form class="wap-search" data-wsearch><input name="q" placeholder="ｷｰﾜｰﾄﾞ" aria-label="検索"><button>検索</button></form>`);
  document.body.prepend(head);

  const chat = make("main", "wap wap-chat");
  const foot = make("footer", "wap wap-foot", `
    <hr><p>${key(0)}<a href="#" data-whome accesskey="0">ﾄｯﾌﾟへ</a>　${key("*")}<a href="#" data-wgo="more" accesskey="*">ｻｰﾋﾞｽ一覧</a></p>
    <p><a href="#" data-wgo="help">ﾍﾙﾌﾟ</a>|<a href="#" data-wgo="info/terms">利用規約</a>|<a href="#" data-wgo="info/privacy">ﾌﾟﾗｲﾊﾞｼｰ</a>|<a href="#" data-wgo="contact">問合せ</a></p>
    <p class="wap-copy">(C)2026 Glaze Portal Corp.<br>※ﾊﾟｹｯﾄ通信料は別途かかります</p>`);
  ($(".pp-page") ?? $(".pt-foot")).before(chat);
  document.body.append(foot);

  const busy = () => $(".app")?.classList.contains("busy");
  const convs = () => $$("#conversation-list .conv-item").map((c) => ({ id: c.dataset.id, title: c.title || c.textContent.trim(), active: c.classList.contains("active") }));
  let showAll = false;

  function home() {
    const news = [...D.NEWS].sort((a, b) => a.mins - b.mins).slice(0, 6);
    const tokyo = D.cityWx("tokyo");
    const mk = D.market().mk;
    const list = convs();
    return `${pr(0)}
      <p class="wap-h">■ﾒﾆｭｰ</p>
      <ul class="wap-menu">${MENU.map(([go, label], i) => `<li>${key(i + 1)}<a href="#" data-wgo="${go}" accesskey="${i + 1}">${label}</a>${i === 2 || i === 4 ? '<span class="wap-new">NEW</span>' : ""}</li>`).join("")}</ul>
      <p class="wap-h">■ﾄﾋﾟｯｸｽ</p>
      <ul class="wap-list">${news.map((n) => `<li>・<a href="#" data-wgo="news/a/${n.id}">${esc(n.title)}</a><small>(${D.agoText(n.mins)})</small></li>`).join("")}</ul>
      <p class="wap-more"><a href="#" data-wgo="news">→ﾆｭｰｽ一覧</a></p>
      ${pr(1)}
      <p class="wap-h">■天気</p>
      <p>東京 ${esc(tokyo.slot.w[1])} 降水${tokyo.slot.rain}%<br><a href="#" data-wgo="weather">→全国の天気</a></p>
      <p class="wap-h">■ﾏｰｹｯﾄ</p>
      <p data-wmk>${mkLine(mk)}</p>
      <p class="wap-h">■会話履歴(${list.length}件)</p>
      <ul class="wap-list">${(showAll ? list : list.slice(0, 5)).map((c) => `<li>・<a href="#/c/${c.id}">${esc(c.title)}</a></li>`).join("") || "<li>まだありません</li>"}</ul>
      ${list.length > 5 ? `<p class="wap-more"><a href="#" data-wall>${showAll ? "▲閉じる" : `▼もっと見る(${list.length - 5}件)`}</a></p>` : ""}
      ${pr(2)}`;
  }
  const mkLine = (mk) => mk.slice(0, 3).concat(mk[4]).map((m) => { const p = m.open ? ((m.v - m.open) / m.open) * 100 : 0; return `${esc(m.n)} ${m.v.toLocaleString("ja-JP", { maximumFractionDigits: m.v < 1000 ? 2 : 0 })} <span class="${p >= 0 ? "wap-up" : "wap-down"}">${p >= 0 ? "▲" : "▼"}${Math.abs(p).toFixed(2)}%</span>`; }).join("<br>");

  function thread() {
    const current = convs().find((c) => c.active);
    const msgs = $$("#messages .msg").map((m) => {
      const user = m.classList.contains("msg-user");
      const body = user ? esc($(".bubble", m)?.innerText ?? "").replace(/\n/g, "<br>") : ($(".md", m)?.innerHTML ?? esc(m.innerText));
      return `<div class="wap-msg ${user ? "me" : "bot"}"><p class="wap-who">${user ? "■あなた" : "■Glaze"}</p><div class="wap-body">${body || "<p>…</p>"}</div></div>`;
    }).join("<hr class='wap-dash'>");
    return `<p class="wap-title">${esc(current?.title ?? "新しい会話")}</p>
      ${msgs}
      ${busy() ? '<p class="wap-wait">受信中…しばらくお待ちください</p>' : ""}
      ${pr(3)}`;
  }
  const threadLinks = `<p>${key(8)}<a href="#" data-wnew accesskey="8">新しい会話</a><br>${key(0)}<a href="#" data-whome>ﾄｯﾌﾟへ戻る</a></p>`;

  const top = make("div", "wap-top");
  const ask = make("form", "wap-form", `<p class="wap-h" data-wlabel>▼AIに質問する</p><textarea name="q" rows="3" placeholder="なんでも聞いてね♪" aria-label="メッセージ"></textarea><button>送信</button>`);
  ask.dataset.wask = "";
  const bottom = make("div", "wap-bottom");
  chat.append(top, ask, bottom);
  ask.q.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); ask.requestSubmit(); } });

  let pending = false;
  let lastMode = "";
  let lastList = "";
  function render() {
    if (!mq.matches) return;
    const inChat = !!$("#messages .msg");
    const listKey = JSON.stringify(convs()) + showAll;
    $("[data-wlabel]", ask).textContent = inChat ? "▼返信する" : "▼AIに質問する";
    const btn = $("button", ask);
    btn.disabled = busy();
    btn.textContent = busy() ? "受信中…" : "送信";
    if (inChat) {
      top.innerHTML = thread();
      if (lastMode !== "chat") bottom.innerHTML = threadLinks;
    } else if (lastMode !== "home" || listKey !== lastList) {
      top.innerHTML = "";
      bottom.innerHTML = home();
    }
    lastMode = inChat ? "chat" : "home";
    lastList = listKey;
  }
  const schedule = () => { if (pending) return; pending = true; requestAnimationFrame(() => { pending = false; render(); }); };
  new MutationObserver(schedule).observe($("#messages"), { childList: true, subtree: true, characterData: true });
  new MutationObserver(schedule).observe($("#conversation-list"), { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
  new MutationObserver(schedule).observe($(".app"), { attributes: true, attributeFilter: ["class"] });
  mq.addEventListener("change", schedule);
  setInterval(() => {
    $("[data-wclock]", head).textContent = now();
    const mkEl = $("[data-wmk]", chat);
    if (mkEl && mq.matches) mkEl.innerHTML = mkLine(D.market().mk);
  }, 5000);
  render();

  const go = (route) => { $("dialog.pt-inline[open]")?.close(); window.portalGo(route); window.scrollTo(0, 0); };
  const home0 = () => { $("dialog.pt-inline[open]")?.close(); if (location.hash) { history.pushState(null, "", location.pathname); window.dispatchEvent(new PopStateEvent("popstate")); } window.scrollTo(0, 0); };
  const send = (text) => {
    if (!text.trim() || busy()) return;
    ask.q.value = "";
    if (location.hash.startsWith("#/p/")) go("");
    setTimeout(() => window.portalAsk(text.trim()), 60);
  };

  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-wgo], [data-whome], [data-wall], [data-wnew]");
    if (!a || !a.closest(".wap")) return;
    e.preventDefault();
    if (a.dataset.wgo) return go(a.dataset.wgo);
    if (a.hasAttribute("data-wall")) { showAll = !showAll; lastMode = ""; return render(); }
    home0();
    if (a.hasAttribute("data-wnew")) requestAnimationFrame(() => ask.q.focus());
  });
  document.addEventListener("submit", (e) => {
    if (e.target.matches("[data-wask]")) { e.preventDefault(); send(e.target.q.value); }
    if (e.target.matches("[data-wsearch]")) { e.preventDefault(); const q = e.target.q.value; e.target.q.value = ""; send(q); }
  });
  document.addEventListener("keydown", (e) => {
    if (!mq.matches || e.metaKey || e.ctrlKey || e.altKey || e.target.closest?.("input, textarea, select, [contenteditable]")) return;
    const target = $(`.wap [accesskey="${CSS.escape(e.key)}"]`);
    if (target) { e.preventDefault(); target.click(); }
  });
  $(".wap-search", head).addEventListener("keydown", (e) => e.stopPropagation());
})();
