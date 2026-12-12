(() => {
  if (!document.body.classList.contains("pt-portal")) return;
  const T = "︎";
  const GROUPS = {
    "★": "star sparkle sparkles wand-sparkles crown trophy ribbon party-popper rocket gem badge-plus flame zap",
    "☆": "smile smile-plus laugh drama ghost skull bomb",
    "♪": "music disc-3 radio headphones mic volume-2",
    "☎": "phone headset smartphone",
    "✉": "mail message-circle message-circle-question message-square message-square-off message-square-quote message-square-text messages-square",
    "☀": "sun",
    "☁": "cloud cloud-sun rainbow tornado",
    "☂": "umbrella cloud-rain droplets",
    "♥": "heart heart-handshake calendar-heart hand handshake hand-platter",
    "✓": "check badge-check shield-check",
    "▲": "arrow-up trending-up chart-line chart-bar chart-column chart-candlestick chart-no-axes-combined activity gauge",
    "＋": "plus user-plus",
    "¥": "banknote coins wallet credit-card bitcoin receipt ticket",
    "■": "file-text folder-open book book-image book-open notebook-pen scroll scroll-text newspaper save list-tree rows-3 layout-grid type signature",
    "◎": "target circle compass globe map map-pin languages",
    "▼": "download",
    "△": "upload triangle-alert",
    "●": "pin bookmark flag record",
    "◇": "settings settings-2 command keyboard mouse-pointer-2 plug cpu hard-drive monitor code-xml git-branch flask-conical brain brain-circuit bot calculator",
    "♂": "user user-round users",
    "□": "house building-2 sofa shopping-bag shopping-cart gift truck",
    "◆": "",
  };
  const KANJI = { search: "検", clock: "時", "clock-3": "時", timer: "時", "alarm-clock": "時", calendar: "暦", lock: "鍵", "log-in": "入", "share-2": "共", "trash-2": "削", "refresh-cw": "更", repeat: "再", "rotate-ccw": "戻", pause: "停", play: "▶", info: "ｉ", "circle-help": "？", bell: "知", "bell-ring": "知", megaphone: "告", "qr-code": "QR", train: "電", "train-front": "電", plane: "空", camera: "写", tv: "映", "gamepad-2": "遊", dices: "遊", swords: "戦", gavel: "競", briefcase: "職", utensils: "食", coffee: "茶", donut: "◎", citrus: "果", shirt: "服", thermometer: "温", paperclip: "添", "pen-line": "書", "pencil-line": "書", "pen-tool": "書", paintbrush: "彩", "paintbrush-vertical": "彩", palette: "彩", "spray-can": "彩", contrast: "◐", accessibility: "♿", "thumbs-up": "良", "thumbs-down": "悪", "volume-2": "♪", shield: "守", eye: "見", hash: "＃", lightbulb: "☆", sprout: "芽", flower: "花", bird: "鳥", cat: "猫", dog: "犬", rabbit: "兎", panda: "熊", turtle: "亀", squirrel: "栗", worm: "虫", shell: "貝", footprints: "足", compass: "◎" };
  const SYM = {};
  for (const [sym, names] of Object.entries(GROUPS)) for (const n of names.split(" ").filter(Boolean)) SYM[n] = sym;
  Object.assign(SYM, KANJI);
  const symFor = (name) => SYM[name] ?? "◆";
  const symText = (s) => (s.length === 1 && s.charCodeAt(0) > 0x2000 && s.charCodeAt(0) < 0x2800 ? s + T : s);

  const iconName = (el) => (el.getAttribute("style") || "").match(/icons\/([\w-]+)\.svg/)?.[1];
  function convertIcon(el) {
    const name = iconName(el);
    if (!name) return;
    if (el.dataset.rtName === name) return;
    el.classList.remove("rt-sym");
    const cs = getComputedStyle(el);
    const color = cs.backgroundColor;
    const h = parseFloat(cs.height) || 14;
    el.dataset.rtName = name;
    el.dataset.sym = symText(symFor(name));
    el.classList.add("rt-sym");
    if (color && color !== "rgba(0, 0, 0, 0)") el.style.setProperty("--rt-color", color);
    if (h > 20) el.style.setProperty("--rt-size", `${Math.round(h * 0.8)}px`);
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
    const span = document.createElement("span");
    span.className = "rt-btxt";
    span.textContent = label;
    btn.append(span);
  }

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
