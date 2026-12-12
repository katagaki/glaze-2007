(() => {
  if (!document.body.classList.contains("pt-portal")) return;
  const oldUrl = (name) => `url("/oldicons/${name}.svg")`;
  const iconName = (el) => (el.getAttribute("style") || "").match(/--ic:\s*url\(\s*["']?\/icons\/([\w-]+)\.svg/)?.[1];
  function convertIcon(el) {
    const name = iconName(el);
    if (!name || el.dataset.rtName === name) return;
    el.dataset.rtName = name;
    el.classList.add("rt-old");
    el.style.setProperty("--rt-img", oldUrl(name));
  }
  function oldImg(name) {
    const s = document.createElement("span");
    s.className = "rt-old rt-btnimg";
    s.setAttribute("aria-hidden", "true");
    s.style.setProperty("--rt-img", oldUrl(name));
    return s;
  }

  const SVG_TEXT = { "open-sidebar": "≡", "close-sidebar": "×", "scroll-down": "▼", "new-chat": "＋", "new-chat-top": "＋" };
  function convertSvgButton(btn) {
    if (btn.dataset.rtText || btn.closest(".glaze-brand, .pt-logo")) return;
    const label = btn.matches("#send") ? null
      : SVG_TEXT[btn.id] ?? (btn.matches(".conv-menu, .thinking-toggle") ? "▼" : (btn.getAttribute("aria-label") || btn.title || "").trim());
    if (label === null) { btn.dataset.rtText = "send"; btn.classList.add("rt-send"); return; }
    if (!label || btn.textContent.trim()) return;
    btn.dataset.rtText = label;
    btn.classList.add("rt-textbtn");
    const icon = SVG_ICON[btn.id] ?? (btn.matches(".conv-menu") ? "chevron-down" : btn.matches(".thinking-toggle") ? "chevron-right" : SVG_ICON[label]);
    if (icon) {
      btn.classList.add("rt-imgbtn");
      if (!btn.title) btn.title = label;
      btn.append(oldImg(icon));
      if (!ICON_ONLY.has(icon)) {
        const span = document.createElement("span");
        span.className = "rt-btxt";
        span.textContent = label;
        btn.append(span);
      }
      return;
    }
    const span = document.createElement("span");
    span.className = "rt-btxt";
    span.textContent = label;
    btn.append(span);
  }
  const SVG_ICON = { "open-sidebar": "panel-left", "close-sidebar": "panel-left", "new-chat": "square-pen", "new-chat-top": "square-pen", "scroll-down": "arrow-down", "コピー": "copy", "Copy": "copy", "メッセージを編集": "pencil-line", "Edit message": "pencil-line", "再生成": "refresh-cw", "Regenerate": "refresh-cw" };
  const ICON_ONLY = new Set(["panel-left", "chevron-down", "chevron-right", "arrow-down", "square-pen"]);

  const RANGE_DONE = new WeakSet();
  function convertRange(input) {
    if (RANGE_DONE.has(input)) return;
    RANGE_DONE.add(input);
    const min = Number(input.min || 0), max = Number(input.max || 100), step = Number(input.step || 1);
    const count = Math.floor((max - min) / step) + 1;
    const stride = count > 40 ? Math.ceil(count / 40) * step : step;
    const select = document.createElement("select");
    select.className = "rt-range";
    for (let v = min; v <= max; v += stride) select.append(new Option(String(v), String(v)));
    const sync = () => {
      if (![...select.options].some((o) => o.value === input.value)) select.append(new Option(input.value, input.value));
      select.value = input.value;
    };
    sync();
    select.addEventListener("change", () => {
      input.value = select.value;
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
    });
    input.addEventListener("input", sync);
    input.classList.add("rt-hidden");
    input.after(select);
  }

  function convertTicker(track) {
    if (track.dataset.rt) return;
    track.dataset.rt = "1";
    const spans = [...track.querySelectorAll(".slop-ticker-run > span")];
    const items = spans.slice(0, Math.ceil(spans.length / 2)).map((s) => s.innerHTML);
    const marquee = document.createElement("marquee");
    marquee.setAttribute("scrollamount", "3");
    marquee.className = "rt-marquee";
    marquee.innerHTML = items.join("　◆　");
    track.replaceChildren(marquee);
  }

  function scan(root) {
    if (root.nodeType !== 1) return;
    const pick = (sel) => [...(root.matches(sel) ? [root] : []), ...root.querySelectorAll(sel)];
    for (const el of pick('[style*="--ic"]')) if (el.classList.contains("slop-ic") || el.classList.contains("slop-emo")) convertIcon(el);
    for (const btn of pick("button")) if (btn.querySelector(":scope > svg")) convertSvgButton(btn);
    for (const input of pick('input[type="range"]')) convertRange(input);
    for (const track of pick(".slop-ticker-track")) convertTicker(track);
  }

  function oldifyStylesheets() {
    const out = [];
    const walk = (rules) => {
      for (const r of rules) {
        if (r.cssRules) walk(r.cssRules);
        if (!r.style || !r.selectorText) continue;
        const m = (r.style.getPropertyValue("-webkit-mask-image") || r.style.getPropertyValue("mask-image") || r.style.getPropertyValue("-webkit-mask") || r.style.getPropertyValue("mask") || "").match(/\/icons\/([\w-]+)\.svg/);
        if (m) out.push(`${r.selectorText} { -webkit-mask: none !important; mask: none !important; background: ${oldUrl(m[1])} center / contain no-repeat !important; }`);
      }
    };
    for (const sheet of document.styleSheets) { try { walk(sheet.cssRules); } catch {} }
    const style = document.createElement("style");
    style.id = "rt-old-masks";
    style.textContent = out.join("\n");
    document.head.append(style);
  }
  oldifyStylesheets();

  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".pp-player [data-play]");
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    const frame = document.createElement("iframe");
    frame.className = "rt-yt";
    frame.src = "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1&rel=0";
    frame.title = "Never Gonna Give You Up";
    frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    frame.allowFullscreen = true;
    btn.closest(".pp-player").replaceChildren(frame);
  }, true);

  let queue = new Set();
  let scheduled = false;
  const flush = () => { scheduled = false; const nodes = queue; queue = new Set(); for (const n of nodes) if (n.isConnected) scan(n); };
  new MutationObserver((records) => {
    for (const r of records) {
      if (r.type === "attributes") { if (r.target.nodeType === 1 && r.target.matches(".slop-ic, .slop-emo")) queue.add(r.target); continue; }
      for (const n of r.addedNodes) if (n.nodeType === 1) queue.add(n);
    }
    if (!scheduled && queue.size) { scheduled = true; requestAnimationFrame(flush); }
  }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["style"] });
  scan(document.body);

  const smooth = Element.prototype.scrollTo;
  const fix = (args) => (args[0] && typeof args[0] === "object" ? [{ ...args[0], behavior: "auto" }] : args);
  Element.prototype.scrollTo = function (...a) { return smooth.apply(this, fix(a)); };
  const wsmooth = window.scrollTo.bind(window);
  window.scrollTo = (...a) => wsmooth(...fix(a));
  const siv = Element.prototype.scrollIntoView;
  Element.prototype.scrollIntoView = function (o) { return siv.call(this, o && typeof o === "object" ? { ...o, behavior: "auto" } : o); };
})();
