(() => {
  if (!document.body.classList.contains("pt-portal")) return;
  const ic = (name) => `<span class="slop-ic" style="--ic:url('/icons/${name}.svg')" aria-hidden="true"></span>`;
  const KEY = "ptToolbar";
  const installed = () => localStorage.getItem(KEY) === "1";
  const go = (route) => window.portalGo?.(route);

  const preview = `<div class="tb-preview"><div class="tb-win"><i></i><i></i><i></i><span>Glaze! - Microsoft Internet Explorer</span></div><div class="tb-menu">ファイル(F)　編集(E)　表示(V)　お気に入り(A)　ツール(T)　ヘルプ(H)</div>${bar(true)}<div class="tb-page"></div></div>`;
  function bar(demo) {
    return `<div class="tb-bar${demo ? " demo" : ""}"><b class="tb-logo"><img src="/oldicons/glaze.svg" alt="">Glaze!</b><form class="tb-search"><input name="q" placeholder="Glaze! 検索" ${demo ? "tabindex='-1'" : ""}><button>${ic("search")}検索</button></form><a href="#" data-tb-go="news">${ic("newspaper")}ニュース</a><a href="#" data-tb-go="weather">${ic("cloud-sun")}天気</a><a href="#" data-tb-go="points">${ic("coins")}0pt</a><a href="#" data-tb-go="kuji">${ic("gift")}くじ</a><a href="#" data-tb-go="mypage">${ic("mail")}メール(99+)</a>${demo ? "" : `<button type="button" class="tb-x" data-tb="remove" title="ツールバーを閉じる">×</button>`}</div>`;
  }

  function mountBar() {
    document.querySelector(".tb-dock")?.remove();
    if (!installed()) return;
    const head = document.querySelector(".pt-head");
    head?.insertAdjacentHTML("afterbegin", `<div class="tb-dock">${bar(false)}</div>`);
  }

  let overlay = null;
  function showAd() {
    if (overlay || installed() || matchMedia("(max-width: 640px)").matches) return;
    overlay = document.createElement("div");
    overlay.className = "tb-overlay";
    overlay.innerHTML = `<div class="tb-dialog" role="dialog" aria-modal="true" aria-label="Glaze!ツールバー">
      <div class="tb-title"><span><img src="/oldicons/glaze.svg" alt="">Glaze!ツールバー セットアップ</span><i class="tb-tbtn" aria-hidden="true">?</i><button type="button" class="tb-close" data-tb="close" disabled aria-label="閉じる">×</button></div>
      <div class="tb-wiz">
        <div class="tb-side"><img src="/oldicons/glaze.svg" alt=""><b>Glaze!</b><small>Toolbar 6.0</small></div>
        <div class="tb-body">
          <p class="tb-pr">PR · 広告</p>
          <h2>Glaze!ツールバー セットアップ ウィザードへようこそ</h2>
          <p class="tb-lead">もう<em>検索</em>で迷わない！<span class="tb-brand">Glaze!ツールバー</span>無料配布中！！</p>
          ${preview}
          <ul class="tb-feats"><li>${ic("search")}どのページからでもワンクリック検索</li><li>${ic("coins")}検索するだけで <em>1pt</em> たまる（年に1回）</li><li>${ic("shield")}ポップアップブロッカー搭載（この広告は除く）</li><li>${ic("cloud-sun")}天気・ニュース・メールを常時表示</li></ul>
          <fieldset class="tb-opts"><legend>追加オプション</legend><label><input type="checkbox" checked>ホームページを Glaze! に設定する</label><label><input type="checkbox" checked>既定の検索エンジンを Glaze! にする</label><label><input type="checkbox" checked>デスクトップに「Glaze!ニュース」を追加する</label><label><input type="checkbox" checked>ドーナツ壁紙（256色）をインストールする</label></fieldset>
          <div class="tb-progress" hidden><span>ダウンロード中… 0%</span><div><i></i></div></div>
          <p class="tb-fine">対応環境：Windows 98SE / Me / 2000 / XP / Vista、Internet Explorer 6.0 以上。インストールすると使用許諾契約（全48ページ）に同意したものとみなされます。※ 実際には何もインストールされません。</p>
        </div>
      </div>
      <div class="tb-actions"><button type="button" class="tb-back" disabled>&lt; 戻る(<u>B</u>)</button><button type="button" class="tb-install" data-tb="install">インストール(<u>I</u>) &gt;</button><button type="button" class="tb-later" data-tb="close" disabled>キャンセル（<b>5</b>）</button></div>
      </div>`;
    document.body.append(overlay);
    let left = 5;
    const skip = overlay.querySelector(".tb-later");
    const t = setInterval(() => {
      left--;
      if (left > 0) { skip.querySelector("b").textContent = left; return; }
      clearInterval(t);
      skip.textContent = "いいえ、便利にならなくて結構です";
      for (const b of overlay.querySelectorAll("[data-tb='close']")) b.disabled = false;
    }, 1000);
    overlay.tbTimer = t;
  }
  function closeAd() {
    if (!overlay) return;
    clearInterval(overlay.tbTimer);
    overlay.remove();
    overlay = null;
  }
  function install(scope) {
    const box = scope.querySelector(".tb-progress");
    const btn = scope.querySelector(".tb-install");
    if (!box || btn.disabled) return;
    btn.disabled = true;
    box.hidden = false;
    const fill = box.querySelector("i"), label = box.querySelector("span");
    let p = 0;
    const t = setInterval(() => {
      p = Math.min(99, p + (p < 60 ? 7 : p < 90 ? 3 : 1));
      fill.style.width = `${p}%`;
      label.textContent = p < 99 ? `ダウンロード中… ${p}%` : "残り時間：約 2 分（ずっと）…";
      if (p === 99) {
        clearInterval(t);
        setTimeout(() => {
          fill.style.width = "100%";
          label.textContent = "インストールが完了しました！ページ上部をご覧ください。";
          localStorage.setItem(KEY, "1");
          mountBar();
          setTimeout(() => { closeAd(); btn.disabled = false; }, 1400);
        }, 2200);
      }
    }, 120);
  }

  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-tb], [data-tb-go]");
    if (!t) return;
    e.preventDefault();
    if (t.dataset.tbGo) { closeAd(); return go(t.dataset.tbGo); }
    const a = t.dataset.tb;
    if (a === "close" && !t.disabled) closeAd();
    else if (a === "install") install(t.closest(".tb-dialog, .pp-main") ?? document);
    else if (a === "page") go("toolbar");
    else if (a === "ad") showAd();
    else if (a === "remove") { localStorage.removeItem(KEY); mountBar(); }
  });
  document.addEventListener("submit", (e) => {
    const f = e.target.closest(".tb-search");
    if (!f) return;
    e.preventDefault();
    const q = f.q.value.trim();
    if (q) go(`search/web/${encodeURIComponent(q)}`);
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && overlay) e.stopPropagation(); }, true);

  if (window.ptRoutes) {
    window.ptRoutes.toolbar = () => ({
      title: "Glaze!ツールバー", icon: "wrench", sub: "検索がもっと便利に · 完全無料",
      main: `<section class="pp-box tb-page-box"><h2 class="tb-h">ブラウザに <span class="tb-brand">Glaze!</span> を。</h2>${preview}
        <ul class="tb-feats">
          <li>${ic("search")}<b>ワンクリック検索</b> どのページからでも Glaze! 検索</li>
          <li>${ic("coins")}<b>ポイントがたまる</b> 検索1回につき 0.001pt</li>
          <li>${ic("mail")}<b>新着メール通知</b> 未読 99+ 件を常に表示</li>
          <li>${ic("shield")}<b>ポップアップブロック</b> Glaze! 以外のポップアップをブロック</li>
          <li>${ic("cloud-sun")}<b>天気・ニュース</b> ツールバーからすぐ確認</li>
        </ul>
        <div class="tb-progress" hidden><div><i></i></div><span></span></div>
        <div class="tb-actions"><button type="button" class="tb-install" data-tb="install">${installed() ? "再インストール（無料）" : "無料ダウンロード"}</button><a href="#" data-tb="remove" class="tb-uninstall">アンインストール方法</a></div>
        <table class="tb-spec"><tr><th>バージョン</th><td>6.0.2007.1212 (ベータ)</td></tr><tr><th>ファイルサイズ</th><td>48.6MB（ダイヤルアップで約2時間）</td></tr><tr><th>対応OS</th><td>Windows 98SE / Me / 2000 / XP / Vista</td></tr><tr><th>対応ブラウザ</th><td>Internet Explorer 6.0 / 7.0（Firefox 対応予定）</td></tr><tr><th>料金</th><td>無料（ポイント 0pt 進呈）</td></tr></table>
        <p class="tb-fine">※ インストールすると、ホームページ・既定の検索エンジン・お気に入り・壁紙が Glaze! 推奨設定に変更される場合があります。※ 実際には何もインストールされません。</p></section>`,
    });
  }

  if (location.hash === "#/p/toolbar") window.dispatchEvent(new PopStateEvent("popstate"));
  mountBar();
  setTimeout(() => { if (Math.random() < 0.35) showAd(); }, 4000);
  let lastHash = location.hash;
  setInterval(() => {
    if (location.hash === lastHash) return;
    lastHash = location.hash;
    if (Math.random() < 0.15) setTimeout(showAd, 1200);
  }, 500);
  window.ptToolbarAd = showAd;
})();
