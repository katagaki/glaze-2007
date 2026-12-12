"use strict";

(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const app = $("#app");
  const input = $("#input");
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const motionOff = () => prefersReduced || settings.reduceMotion === true;

  const el = (tag, className, html) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (html !== undefined) node.innerHTML = html;
    return node;
  };
  const h = (tag, props = {}, ...children) => {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(props)) {
      if (value === undefined || value === null || value === false) continue;
      if (key === "class") node.className = value;
      else if (key === "text") node.textContent = value;
      else if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
      else if (key in node && typeof value !== "string") node[key] = value;
      else node.setAttribute(key, value === true ? "" : value);
    }
    node.append(...children.flat(Infinity).filter((c) => c !== null && c !== undefined && c !== false));
    return node;
  };
  const store = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch { /* storage unavailable */ } },
    remove(key) { try { localStorage.removeItem(key); } catch { /* storage unavailable */ } },
    json(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } },
  };
  const ic = (name, extra = "") => `<span class="slop-ic ${extra}" style="--ic:url('/icons/${name}.svg')" aria-hidden="true"></span>`;
  const tile = (name, extra = "") => `<span class="slop-tile ${extra}" aria-hidden="true">${ic(name)}</span>`;
  const tileEl = (name, extra) => el("span", "", tile(name, extra)).firstElementChild;
  const eyebrow = (text, extra = "") => h("div", { class: `slop-eyebrow ${extra}`.trim(), text });
  const say = (message) => window.toast(message);

  /* Settings */
  const STYLES = {
    slop: { icon: "brain-circuit", label: "🍩 Double Glazed", short: "Double Glazed", about: "Every answer dipped twice in maximum enthusiasm." },
    classic: { icon: "bot", label: "🤖 Original Glazed", short: "Original Glazed", about: "Just the answer. A light, honest coat." },
    slay: { icon: "gem", label: "💅 Sprinkles", short: "Sprinkles", about: "Answers, but make it fashion." },
  };
  const REASONING = {
    off: { label: "Raw", icon: "zap", about: "Answer instantly. No thinking, just vibes." },
    low: { label: "Light coat", icon: "lightbulb", about: "A quick think, a second or two." },
    medium: { label: "Glazed", icon: "brain", about: "Balanced thinking for everyday glazing." },
    high: { label: "Thick", icon: "brain-circuit", about: "Deep thinking. Several seconds of pondering." },
    max: { label: "Triple-dipped", icon: "sparkles", about: "Maximum reasoning. Thinks very hard about nothing." },
  };
  const DEFAULTS = {
    name: "", avatar: "", workspace: "", language: "en-slop", style: "slop", webSearch: false, desktopNotifs: false, reasoning: "medium",
    persona: "", emoji: 2, askBack: false, signoff: "", instructions: "", about: "", memory: true,
    accent: "ultraviolet", textSize: "m", density: "comfy", reduceMotion: false, highContrast: false,
    sound: false, notifyCats: { replies: true, achievements: true, system: true },
    labs: { trail: true, ticker: true, floaters: true, popups: true, heroWords: true, partyOnLoad: false },
    improveModel: true, taxId: "", spendingLimit: 250, credits: 0,
  };
  const saved = store.json("slopSettings", {});
  const settings = { ...DEFAULTS, ...saved, notifyCats: { ...DEFAULTS.notifyCats, ...saved.notifyCats }, labs: { ...DEFAULTS.labs, ...saved.labs } };
  if (!REASONING[settings.reasoning]) settings.reasoning = "medium";
  if (!STYLES[settings.style]) settings.style = "slop";
  const saveSettingsHooks = [];
  const saveSettings = () => { store.set("slopSettings", JSON.stringify(settings)); syncChrome(); for (const fn of saveSettingsHooks) fn(); };
  const isPro = () => store.get("slopPro") === "yes";

  /* Announcement banner */
  function showBanner() {
    if (store.get("slopBanner") === "closed" || isPro() || $(".slop-banner")) return;
    $(".main").prepend(el("div", "slop-banner", `
      <span class="slop-pill">NEW</span>
      <span class="slop-banner-text">🎉 Glaze 4.0 is here. Search with ⌘K, attach files, talk with 🎙️ voice and look things up on 🌐 Wikipedia. Now with 100% more 💅</span>
      <button type="button" class="slop-link" data-slop="learn">Learn more →</button>
      <button type="button" class="slop-banner-close" data-slop="close-banner" aria-label="Dismiss announcement">×</button>`));
  }
  showBanner();

  /* Top bar */
  const title = $("#topbar-title");
  const titleWrap = el("div", "slop-title-wrap");
  title.replaceWith(titleWrap);
  const modelBtn = h("button", { type: "button", class: "slop-model", "data-slop": "model", "aria-haspopup": "menu" });
  const proPill = h("span", { class: "slop-pill slop-pill-pro", text: "PRO" });
  titleWrap.append(
    eyebrow("✦ WORKSPACE · CONVERSATION · 💅", "slop-eyebrow-tight"),
    h("div", { class: "slop-title-row" }, title, h("span", { class: "slop-pill slop-pill-beta", text: "BETA" }), proPill, modelBtn),
  );
  const modelMenu = h("div", { class: "slop-menu", role: "menu", hidden: true },
    eyebrow("🧠 CHOOSE YOUR VIBE · ALL MODELS RUN LOCALLY"),
    Object.entries(STYLES).map(([key, s]) => h("button", { type: "button", role: "menuitemradio", class: "slop-menu-item", "data-slop": "pick-style", "data-style": key },
      tileEl(s.icon, "small"), h("strong", { text: s.label }), h("small", { text: s.about }))),
  );
  titleWrap.append(modelMenu);

  const tools = el("div", "slop-topbar-tools", `
    <button type="button" class="slop-kbd slop-hide-mobile" data-slop="palette" title="Search chats and commands">${ic("command")}K</button>
    <button type="button" class="slop-ghost slop-hide-mobile" data-slop="share">${ic("share-2")}Share ✨</button>
    <div class="slop-bell-wrap">
      <button type="button" class="slop-bell" data-slop="bell" aria-label="Notifications">🔔<span class="slop-badge" hidden></span></button>
      <div class="slop-notifs" hidden>
        <div class="slop-eyebrow">🔔 NOTIFICATIONS · INBOX ZERO IS A MINDSET</div>
        <ul></ul>
        <div class="slop-notifs-actions">
          <button type="button" class="slop-link" data-slop="read-all">Mark all as read 💅</button>
          <button type="button" class="slop-link" data-slop="clear-notifs">Clear</button>
        </div>
      </div>
    </div>
    <button type="button" class="slop-avatar" data-slop="settings" aria-label="Settings">💅</button>`);
  $(".topbar").insertBefore(tools, $("#new-chat-top"));

  /* Notifications */
  const notifList = $(".slop-notifs ul", tools);
  const notifPanel = $(".slop-notifs", tools);
  const badge = $(".slop-badge", tools);
  const bell = $(".slop-bell", tools);
  let notifications = store.json("slopNotifs", []);

  function relativeTime(iso) {
    const s = Math.round((Date.now() - new Date(iso)) / 1000);
    if (s < 45) return "just now";
    if (s < 3600) return `${Math.round(s / 60)} min ago`;
    if (s < 86400) return `${Math.round(s / 3600)} h ago`;
    return new Date(iso).toLocaleDateString();
  }
  function renderNotifications() {
    notifList.replaceChildren(...notifications.map((n) => h("li", { class: n.read ? "" : "unread", "data-id": n.id, role: n.convId ? "button" : null, tabindex: n.convId ? "0" : null },
      h("span", { text: n.text }), h("small", { text: `${relativeTime(n.time)}${n.convId ? " · open chat →" : ""}` }))));
    if (!notifications.length) notifList.append(h("li", { class: "slop-notifs-empty" }, h("span", { text: "Nothing yet. Notifications show up here when replies finish in the background, the server goes up or down, or you unlock an achievement. 💅" })));
    const unread = notifications.filter((n) => !n.read).length;
    badge.textContent = unread > 9 ? "9+" : String(unread);
    badge.hidden = unread === 0;
  }
  function notify(text, { convId = null, desktop = false, category = null } = {}) {
    if (category && settings.notifyCats[category] === false) return;
    notifications.unshift({ id: crypto.randomUUID(), text, time: new Date().toISOString(), convId, read: false });
    notifications = notifications.slice(0, 20);
    store.set("slopNotifs", JSON.stringify(notifications));
    renderNotifications();
    if (!motionOff()) {
      bell.classList.remove("ringing");
      void bell.offsetWidth;
      bell.classList.add("ringing");
    }
    if (desktop && settings.desktopNotifs && document.hidden && "Notification" in window && Notification.permission === "granted") {
      const n = new Notification("Glaze", { body: window.stripEmoji?.(text) ?? text, tag: convId ?? undefined });
      n.onclick = () => { window.focus(); if (convId) navigate(convId); n.close(); };
    }
  }
  const saveNotifications = () => { store.set("slopNotifs", JSON.stringify(notifications)); renderNotifications(); };
  notifList.addEventListener("click", (e) => openNotification(e.target.closest("li[data-id]")));
  notifList.addEventListener("keydown", (e) => { if (e.key === "Enter") openNotification(e.target.closest("li[data-id]")); });
  function openNotification(li) {
    if (!li) return;
    const n = notifications.find((x) => x.id === li.dataset.id);
    if (!n) return;
    n.read = true;
    saveNotifications();
    if (n.convId) { notifPanel.hidden = true; navigate(n.convId); }
  }
  if (!store.get("slopWelcomed")) {
    store.set("slopWelcomed", "yes");
    notify("👋 Welcome to Glaze! Press ⌘K to search your chats, or tap 💬 for help.");
  }
  renderNotifications();
  setInterval(() => { if (!notifPanel.hidden) renderNotifications(); }, 30000);

  const ACHIEVEMENTS = { 1: "🏆 Achievement unlocked: First reply!", 5: "🏆 5 replies. You're on a roll!", 10: "🏆 10 replies. Certified prompt engineer 💅", 25: "🏆 25 replies. Power user energy ⚡", 50: "🏆 50 replies. Legendary glaze connoisseur 👑", 100: "🏆 100 replies. You are the algorithm now 🤖" };
  document.addEventListener("chat:reply", (e) => {
    const { convId, title } = e.detail;
    if (convId !== state.current?.id || document.hidden) {
      notify(`💬 Reply ready in “${title}”`, { convId, desktop: true, category: "replies" });
    }
    const count = Number(store.get("slopReplyCount") || 0) + 1;
    store.set("slopReplyCount", String(count));
    if (ACHIEVEMENTS[count]) notify(ACHIEVEMENTS[count], { category: "achievements" });
    if (settings.sound) playSound();
    refreshStats();
  });
  document.addEventListener("chat:error", (e) => {
    if (e.detail.convId !== state.current?.id) notify(`⚠️ A reply failed: ${e.detail.message}`, { convId: e.detail.convId, category: "replies" });
  });

  /* Server health */
  const footer = $(".sidebar-footer");
  let online = true;
  async function checkHealth() {
    let ok = false;
    let data = null;
    try {
      const res = await fetch("/api/health", { cache: "no-store" });
      data = await res.json();
      ok = res.ok && data.ok;
    } catch { ok = false; }
    footer.textContent = ok ? "All systems operational" : "Server unreachable";
    footer.classList.toggle("down", !ok);
    if (ok !== online) notify(ok ? "🟢 The chat server is back online." : "🔴 Can't reach the chat server. Is npm start still running?", { desktop: true, category: "system" });
    online = ok;
    return ok ? data : null;
  }
  checkHealth();
  setInterval(checkHealth, 30000);
  window.addEventListener("online", checkHealth);

  /* Hero */
  const empty = $("#empty");
  empty.querySelector(".hero-badge").textContent = "✨ Powered by 100% organic if-statements · 🔔 Now with notifications · 💅";
  empty.querySelector("h1").innerHTML = 'どうやって<span class="slop-mono-word">今日</span>の<em>お役に</em>立てますか？';
  empty.querySelector("h1").before(eyebrow("INTRODUCING GLAZE 4.0 ✦ THE FUTURE OF CONVERSATION ✦ REIMAGINED"));
  empty.querySelector(".hero-subtitle").textContent =
    "Unlock the power of conversational intelligence — seamlessly elevate your workflow, supercharge your productivity, and unleash your full potential in seconds. Built for creators, dreamers, doers, and everyone in between. 💅";

  const stats = el("div", "slop-stats", `
    <div>${tile("messages-square")}<strong data-stat="conversations">–</strong><span>chats</span></div>
    <div>${tile("message-square")}<strong data-stat="messages">–</strong><span>messages</span></div>
    <div>${tile("timer")}<strong data-stat="avg">–</strong><span>avg. reply time*</span></div>
    <div>${tile("thumbs-up")}<strong data-stat="up">–</strong><span>👍 ratings</span></div>`);
  async function refreshStats() {
    try {
      const data = await (await fetch("/api/stats", { cache: "no-store" })).json();
      $('[data-stat="conversations"]', stats).textContent = data.conversations;
      $('[data-stat="messages"]', stats).textContent = data.messages;
      $('[data-stat="avg"]', stats).textContent = data.avgReplyMs === null ? "–" : `${(data.avgReplyMs / 1000).toFixed(1)}s`;
      $('[data-stat="up"]', stats).textContent = data.thumbsUp;
      return data;
    } catch {
      return null;
    }
  }
  refreshStats();
  new MutationObserver(() => { if (!app.classList.contains("has-messages")) refreshStats(); }).observe(app, { attributes: true, attributeFilter: ["class"] });

  empty.append(
    stats,
    eyebrow("TRUSTED BY INDUSTRY-LEADING TEAMS WORLDWIDE", "slop-eyebrow-center"),
    el("div", "slop-logos", "<span>◆ Acme</span><span>▲ Globex</span><span>● Initech</span><span>■ Umbrella</span><span>✦ Hooli</span><span>💅 NailCorp</span>"),
    eyebrow("WHY GLAZE? ✦ FEATURES THAT SPARK JOY", "slop-eyebrow-center"),
    el("div", "slop-features", `
      <div class="slop-card">${tile("zap", "big")}<div class="slop-eyebrow">⚡ SPEED</div><strong>Lightning-fast responses</strong><p>Answers so fast, you'll wonder if you even asked. Powered by cutting-edge if-statements.</p></div>
      <div class="slop-card">${tile("shield-check", "big")}<div class="slop-eyebrow">🔒 SECURITY</div><strong>Enterprise-grade security</strong><p>Your chats live in a folder on this computer. Only 🌐 web search, when you turn it on, talks to Wikipedia.</p></div>
      <div class="slop-card">${tile("palette", "big")}<div class="slop-eyebrow">💅 VIBES</div><strong>Immaculate aesthetics</strong><p>Gradients, glow and glassmorphism, carefully curated to maximise your sense of innovation.</p></div>`),
    el("figure", "slop-testimonial", `
      <div class="slop-eyebrow">⭐⭐⭐⭐⭐ CUSTOMER LOVE</div>
      <blockquote>“Glaze completely transformed the way I transform things. I can't imagine my workflow without it. Truly a game-changer.”</blockquote>
      <figcaption>— Alex J., Chief Vibes Officer at NailCorp 💅</figcaption>`),
    el("p", "slop-fineprint", "*Stats are real: measured from the chats on this computer. Testimonials and logos are not. Results may vary. Not financial advice. 💅"),
  );

  const SUGGESTION_ICONS = ["brain-circuit", "code-xml", "map", "mail"];
  document.querySelectorAll("#suggestions .suggestion").forEach((chip, i) => chip.prepend(tileEl(SUGGESTION_ICONS[i] ?? "sparkles", "small")));
  const floaters = el("div", "slop-floaters", ["sparkles", "star", "zap", "rocket", "gem", "sparkle", "wand-sparkles", "flame"].map((n, i) => `<span class="slop-floater f${i}">${ic(n)}</span>`).join(""));
  empty.prepend(floaters);
  /* Composer */
  $("#suggestions").before(eyebrow("💡 CURATED PROMPTS · HAND-PICKED BY AI · JUST FOR YOU", "slop-eyebrow-center slop-suggestions-eyebrow"));
  $("#composer").before(eyebrow("✍️ YOUR PROMPT · BE SPECIFIC FOR BEST RESULTS · PRO TIP: SAY PLEASE 💅", "slop-composer-eyebrow"));
  const attachmentsEl = h("div", { class: "slop-attachments", hidden: true });
  const fileInput = h("input", { type: "file", multiple: true, hidden: true, accept: ".txt,.md,.markdown,.csv,.tsv,.json,.js,.mjs,.ts,.tsx,.jsx,.py,.swift,.kt,.java,.c,.h,.cpp,.rs,.go,.rb,.php,.html,.css,.xml,.yml,.yaml,.toml,.ini,.log,.sh,.sql,text/*" });
  const toolbar = el("div", "slop-toolbar", `
    <button type="button" class="slop-chip slop-chip-hot" data-slop="enhance">${ic("wand-sparkles")}✨ Enhance prompt</button>
    <button type="button" class="slop-chip" data-slop="attach">${ic("paperclip")}📎 Attach</button>
    <button type="button" class="slop-chip" data-slop="voice">${ic("mic")}🎙️ Voice <span class="slop-pill">BETA</span></button>
    <button type="button" class="slop-chip" data-slop="web" aria-pressed="false">${ic("globe")}🌐 Web search</button>
    <button type="button" class="slop-chip" data-slop="slay" aria-pressed="false">${ic("gem")}💅 Sprinkles mode</button>
    <span class="slop-counter"></span>`);
  $("#composer").before(attachmentsEl);
  $("#composer").after(toolbar);
  toolbar.append(fileInput);
  const counter = $(".slop-counter", toolbar);
  const updateCounter = () => {
    const chars = input.value.trim().length + pending.reduce((n, f) => n + f.text.length, 0);
    counter.textContent = `~${Math.ceil(chars / 4)} tokens · ↵ to send · ⇧↵ new line`;
  };
  input.addEventListener("input", updateCounter);
  $(".disclaimer").textContent =
    "✨ Glaze is a rule-based bot and can make mistakes, but it makes them confidently. Chats are saved on this computer. 💅";

  /* Attachments */
  const MAX_FILES = 5;
  const MAX_TEXT_BYTES = 60 * 1024;
  const MAX_IMAGE_BYTES = 15 * 1024 * 1024;
  const TEXT_EXT = /\.(txt|md|markdown|csv|tsv|json|jsonl|js|mjs|cjs|ts|tsx|jsx|py|swift|kt|java|c|h|cc|cpp|hpp|rs|go|rb|php|html|htm|css|scss|xml|svg|yml|yaml|toml|ini|cfg|conf|log|sh|zsh|bash|sql|r|lua|pl|env|gitignore)$/i;
  let pending = [];
  const formatSize = (bytes) => bytes < 1024 ? `${bytes} B` : bytes < 1048576 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / 1048576).toFixed(1)} MB`;
  const cleanName = (name) => name.replace(/[*\r\n`~]/g, "").slice(0, 80) || "file";
  const hex = (r, g, b) => `#${[r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;

  async function describeImage(file) {
    const bitmap = await createImageBitmap(file);
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 96 / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext("2d");
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let r = 0, g = 0, b = 0, n = 0;
    const buckets = new Map();
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 128) continue;
      r += data[i]; g += data[i + 1]; b += data[i + 2]; n++;
      const key = ((data[i] >> 5) << 6) | ((data[i + 1] >> 5) << 3) | (data[i + 2] >> 5);
      const bucket = buckets.get(key) ?? { r: 0, g: 0, b: 0, n: 0 };
      bucket.r += data[i]; bucket.g += data[i + 1]; bucket.b += data[i + 2]; bucket.n++;
      buckets.set(key, bucket);
    }
    const avg = n ? hex(r / n, g / n, b / n) : "#000000";
    const palette = [...buckets.values()].sort((a, z) => z.n - a.n).slice(0, 5).map((c) => hex(c.r / c.n, c.g / c.n, c.b / c.n));
    const thumbCanvas = document.createElement("canvas");
    const t = Math.min(1, 64 / Math.max(bitmap.width, bitmap.height));
    thumbCanvas.width = Math.max(1, Math.round(bitmap.width * t));
    thumbCanvas.height = Math.max(1, Math.round(bitmap.height * t));
    thumbCanvas.getContext("2d").drawImage(bitmap, 0, 0, thumbCanvas.width, thumbCanvas.height);
    const thumb = thumbCanvas.toDataURL("image/jpeg", 0.7);
    const line = `[image] ${bitmap.width}x${bitmap.height} · ${formatSize(file.size)} · avg ${avg} · palette ${palette.join(", ")} · thumb ${thumb}`;
    bitmap.close?.();
    return { line, thumb };
  }

  function renderAttachments() {
    attachmentsEl.replaceChildren(...pending.map((f, i) => h("span", { class: `file-chip file-${f.kind}` },
      f.thumb ? h("img", { src: f.thumb, alt: "" }) : null,
      h("span", { text: `${f.kind === "image" ? "🖼️" : f.kind === "file" ? "📦" : "📎"} ${f.name}` }), h("small", { text: formatSize(f.size) }),
      h("button", { type: "button", "aria-label": `Remove ${f.name}`, text: "×", onclick: () => { pending.splice(i, 1); renderAttachments(); } }))));
    attachmentsEl.hidden = pending.length === 0;
    updateCounter();
    updateSendButton();
    document.dispatchEvent(new CustomEvent("slop:attachments"));
  }
  async function addFiles(files) {
    for (const file of files) {
      if (pending.length >= MAX_FILES) { say(`📎 Up to ${MAX_FILES} files per message.`); break; }
      const name = cleanName(file.name || "pasted-image.png");
      try {
        if (file.type.startsWith("image/") && file.type !== "image/svg+xml") {
          if (file.size > MAX_IMAGE_BYTES) { say(`🖼️ ${name} is over 15 MB.`); continue; }
          const { line, thumb } = await describeImage(file);
          pending.push({ name, size: file.size, kind: "image", text: line, thumb });
        } else if (file.type.startsWith("text/") || TEXT_EXT.test(name) || file.type === "application/json") {
          if (file.size > MAX_TEXT_BYTES) { say(`📎 ${name} is over 60 KB. Try a smaller text file.`); continue; }
          const text = await file.text();
          if (text.includes("\u0000")) { pending.push({ name, size: file.size, kind: "file", text: `[file] ${file.type || "binary"} · ${formatSize(file.size)}` }); continue; }
          pending.push({ name, size: file.size, kind: "text", text });
        } else {
          pending.push({ name, size: file.size, kind: "file", text: `[file] ${(file.type || "unknown type").replace(/[·\n]/g, "")} · ${formatSize(file.size)}` });
        }
      } catch {
        say(`📎 Couldn't read ${name}.`);
      }
    }
    while (pending.reduce((n, f) => n + f.text.length, 0) > 180000) {
      const dropped = pending.pop();
      say(`📎 ${dropped.name} would make the message too big, so I left it out.`);
    }
    renderAttachments();
    input.focus();
  }
  fileInput.removeAttribute("accept");
  fileInput.addEventListener("change", () => { addFiles([...fileInput.files]); fileInput.value = ""; });
  $("#composer").addEventListener("dragover", (e) => { if (e.dataTransfer?.types.includes("Files")) { e.preventDefault(); $("#composer").classList.add("dropping"); } });
  $("#composer").addEventListener("dragleave", () => $("#composer").classList.remove("dropping"));
  $("#composer").addEventListener("drop", (e) => {
    $("#composer").classList.remove("dropping");
    if (!e.dataTransfer?.files.length) return;
    e.preventDefault();
    addFiles([...e.dataTransfer.files]);
  });
  input.addEventListener("paste", (e) => {
    const files = [...(e.clipboardData?.files ?? [])];
    if (!files.length) return;
    e.preventDefault();
    addFiles(files);
  });
  const clip = el("button", "slop-clip", ic("paperclip"));
  clip.type = "button";
  clip.dataset.slop = "attach";
  clip.title = "Attach files (or paste / drop them)";
  clip.setAttribute("aria-label", "Attach files");
  $("#composer").prepend(clip);

  Object.assign(window.chatHooks, {
    extras: () => ({
      style: settings.style, webSearch: settings.webSearch, userName: settings.name, reasoning: settings.reasoning,
      persona: settings.persona || undefined, emoji: settings.emoji, askBack: settings.askBack, signoff: settings.signoff,
      instructions: settings.instructions, about: settings.about, memory: settings.memory,
    }),
    hasPending: () => pending.length > 0,
    transform(text) {
      if (!pending.length) return text;
      const blocks = pending.map((f) => `📎 **${f.name}**\n~~~~\n${f.text.replace(/\r\n?/g, "\n").replace(/^~{4,}/gm, "~~~ ~").replace(/\n+$/, "")}\n~~~~`);
      pending = [];
      renderAttachments();
      return [text, ...blocks].filter(Boolean).join("\n\n");
    },
  });

  /* Voice input */
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recognition = null;
  function toggleVoice(button) {
    if (!Recognition) return say("🎙️ This browser doesn't support speech recognition. Try Chrome, Edge or Safari.");
    if (recognition) { recognition.stop(); return; }
    recognition = new Recognition();
    recognition.lang = navigator.language || "en-US";
    recognition.interimResults = true;
    recognition.continuous = true;
    const base = input.value.trim();
    recognition.onresult = (e) => {
      const said = [...e.results].map((r) => r[0].transcript).join("");
      input.value = [base, said.trim()].filter(Boolean).join(" ");
      input.dispatchEvent(new Event("input"));
    };
    recognition.onerror = (e) => say(e.error === "not-allowed" ? "🎙️ Microphone access was blocked. Allow it in your browser's site settings." : `🎙️ Voice input stopped (${e.error}).`);
    recognition.onend = () => { recognition = null; button.classList.remove("on"); button.setAttribute("aria-pressed", "false"); };
    try {
      recognition.start();
      button.classList.add("on");
      button.setAttribute("aria-pressed", "true");
      say("🎙️ Listening… tap Voice again to stop.");
    } catch (err) {
      recognition = null;
      say(`🎙️ ${err.message}`);
    }
  }

  /* Read aloud */
  function plainText(markdown) {
    return markdown
      .replace(/```[\s\S]*?```|~~~~[\s\S]*?~~~~/g, " (code) ")
      .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/^\s*\|?[-:| ]+\|?\s*$/gm, "")
      .replace(/[#*_`>|~]/g, " ")
      .replace(/^-{3,}$/gm, "")
      .replace(/\s+/g, " ")
      .trim();
  }
  let speakingButton = null;
  function readAloud(button, message) {
    if (!("speechSynthesis" in window)) return say("🔊 This browser can't read text aloud.");
    const wasThis = speakingButton === button;
    speechSynthesis.cancel();
    speakingButton?.classList.remove("on");
    speakingButton = null;
    if (wasThis) return;
    const utterance = new SpeechSynthesisUtterance(plainText(textOf(message)));
    utterance.onend = utterance.onerror = () => { button.classList.remove("on"); if (speakingButton === button) speakingButton = null; };
    speakingButton = button;
    button.classList.add("on");
    speechSynthesis.speak(utterance);
  }

  /* Sidebar */
  const nav = $("#conversation-list");
  const workspace = el("button", "slop-workspace", `
    <div class="slop-workspace-icon">💅</div>
    <div><div class="slop-eyebrow">WORKSPACE</div><strong class="slop-workspace-name"></strong><small class="slop-workspace-plan"></small></div>
    <span class="slop-caret">⚙️</span>`);
  workspace.type = "button";
  workspace.dataset.slop = "settings";
  nav.before(workspace, eyebrow("🗂️ YOUR CONVERSATIONS · RECENT VIBES", "slop-side-eyebrow"));
  const upgrade = $(".upgrade-card");
  upgrade.prepend(tileEl("crown", "big"), eyebrow("🔥 LIMITED TIME OFFER · 100% OFF"));
  const countdown = el("div", "slop-countdown", "");
  $("#upgrade").before(countdown);
  $("#upgrade").dataset.slop = "pro";
  const tick = () => {
    const now = new Date();
    const end = new Date(now);
    end.setHours(24, 0, 0, 0);
    const s = Math.max(0, Math.floor((end - now) / 1000));
    const pad = (n) => String(n).padStart(2, "0");
    countdown.textContent = `⏰ Offer ends in ${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)} (then it restarts)`;
  };
  tick();
  setInterval(tick, 1000);
  const PAGES = ["privacy", "terms", "cookies", "status", "changelog", "careers", "press"];
  footer.after(h("div", { class: "slop-footer-links" },
    PAGES.map((p, i) => [i ? " · " : "", h("button", { type: "button", class: "slop-footer-link", "data-slop": "page", "data-page": p, text: p[0].toUpperCase() + p.slice(1) })]), " · 💅"));

  function avatarIcon() {
    const a = settings.avatar;
    if (!a) return "";
    return /^[a-z0-9-]+$/.test(a) ? a : window.emojiIcon?.(a) ?? "";
  }
  function syncChrome() {
    modelBtn.replaceChildren(STYLES[settings.style].label + " ", h("span", { text: "▾" }));
    for (const item of modelMenu.querySelectorAll("[data-style]")) item.setAttribute("aria-checked", String(item.dataset.style === settings.style));
    const web = $('[data-slop="web"]', toolbar);
    web.classList.toggle("on", settings.webSearch);
    web.setAttribute("aria-pressed", String(settings.webSearch));
    const slay = $('[data-slop="slay"]', toolbar);
    slay.classList.toggle("on", settings.style === "slay");
    slay.setAttribute("aria-pressed", String(settings.style === "slay"));
    $(".slop-workspace-name", workspace).textContent = settings.workspace || (settings.name ? `${settings.name}'s Vibes` : "Personal Vibes");
    const avatar = avatarIcon();
    $(".slop-workspace-icon", workspace).innerHTML = ic(avatar || "donut");
    $(".slop-workspace-plan", workspace).textContent = `${isPro() ? "Pro plan ✨" : "Free plan"} · 1 member`;
    app.classList.toggle("slop-pro", isPro());
    proPill.hidden = !isPro();
    const avatarBtn = $(".slop-avatar", tools);
    if (avatar || !settings.name) avatarBtn.innerHTML = ic(avatar || "donut");
    else avatarBtn.textContent = settings.name[0].toUpperCase();
    if (isPro()) $(".slop-banner")?.remove();
  }

  /* Cookie card and help bubble */
  if (store.get("slopCookies") !== "yes") {
    document.body.append(el("div", "slop-cookie", `
      <div class="slop-eyebrow">🍪 COOKIE PREFERENCES · YOUR PRIVACY MATTERS TO US</div>
      <p>Good news: this app uses no cookies at all. Your settings live in this browser's local storage, and your chats in a folder on this computer. 💅</p>
      <div class="slop-cookie-buttons">
        <button type="button" class="slop-chip slop-chip-hot" data-slop="cookies">Got it 🍪</button>
        <button type="button" class="slop-chip" data-slop="page" data-page="privacy">Read the privacy page</button>
      </div>`));
  }
  document.body.append(el("button", "slop-help", `💬<span class="slop-help-tip">Need help? Tap for tips and shortcuts 💅</span>`));
  $(".slop-help").type = "button";
  $(".slop-help").dataset.slop = "help";
  $(".slop-help").setAttribute("aria-label", "Help");

  /* Feedback rows under replies */
  const messageFor = (node) => {
    const index = Number(node.closest(".msg")?.dataset.index);
    return Number.isInteger(index) ? state.current?.messages[index] : null;
  };
  const decorate = () => {
    for (const actions of document.querySelectorAll(".msg-assistant .msg-actions")) {
      if (actions.nextElementSibling?.classList.contains("slop-feedback")) continue;
      const message = messageFor(actions);
      if (!message) continue;
      const meta = [
        Number.isFinite(message.elapsedMs) ? `⏱ ${(message.elapsedMs / 1000).toFixed(1)}s` : null,
        message.style ? STYLES[message.style]?.short : null,
        message.reasoning && message.reasoning !== "off" ? `🧠 ${REASONING[message.reasoning]?.label ?? message.reasoning}` : null,
        message.stopReason === "stopped" ? "⏹ stopped" : "✨ rule-generated",
      ].filter(Boolean).join(" · ");
      actions.after(h("div", { class: "slop-feedback" },
        h("span", { text: "Was this response helpful?" }),
        h("button", { type: "button", "data-slop": "rate", "data-rating": "up", "aria-label": "Helpful", "aria-pressed": String(message.rating === "up"), class: message.rating === "up" ? "on" : null, text: "👍" }),
        h("button", { type: "button", "data-slop": "rate", "data-rating": "down", "aria-label": "Not helpful", "aria-pressed": String(message.rating === "down"), class: message.rating === "down" ? "on" : null, text: "👎" }),
        h("button", { type: "button", "data-slop": "speak", "aria-label": "Read aloud", title: "Read aloud", text: "🔊" }),
        h("button", { type: "button", "data-slop": "reslay", "aria-label": "Regenerate in Sprinkles mode", title: "Regenerate in Sprinkles mode", text: "💅" }),
        h("span", { class: "slop-meta", text: meta })));
    }
  };
  new MutationObserver(() => { decorate(); updateCounter(); }).observe($("#messages"), { childList: true, subtree: true });
  decorate();

  async function rate(button) {
    const message = messageFor(button);
    if (!message || !state.current) return;
    const rating = message.rating === button.dataset.rating ? null : button.dataset.rating;
    try {
      const res = await api(`/api/conversations/${state.current.id}/messages/${message.id}`, { method: "PATCH", body: { rating } });
      if (res.rating) message.rating = res.rating;
      else delete message.rating;
      const row = button.closest(".slop-feedback");
      for (const b of row.querySelectorAll('[data-slop="rate"]')) {
        b.classList.toggle("on", b.dataset.rating === res.rating);
        b.setAttribute("aria-pressed", String(b.dataset.rating === res.rating));
      }
      if (res.rating === "up") {
        confetti(button);
        if (!store.get("slopFirstUp")) { store.set("slopFirstUp", "yes"); notify("🏆 Achievement unlocked: First 👍. You have great taste.", { category: "achievements" }); }
        say("🙏 Thanks! Saved your 👍.");
      } else if (res.rating === "down") {
        say("📝 Noted. Saved your 👎. Try 💅 to regenerate it in Sprinkles mode.");
      }
    } catch (err) {
      say(err.message);
    }
  }

  /* Confetti */
  const BURST = ["sparkles", "paintbrush-vertical", "rocket", "party-popper", "bell", "heart", "star"];
  function confetti(from) {
    if (motionOff() || !from) return;
    const rect = from.getBoundingClientRect();
    for (let i = 0; i < 22; i++) {
      const bit = el("span", "slop-confetti", ic(BURST[i % BURST.length]));
      bit.style.left = `${rect.left + rect.width / 2}px`;
      bit.style.top = `${rect.top + rect.height / 2}px`;
      document.body.append(bit);
      const angle = Math.random() * Math.PI * 2;
      const distance = 80 + Math.random() * 160;
      bit.animate([
        { transform: "translate(-50%, -50%) scale(0.4) rotate(0deg)", opacity: 1 },
        { transform: `translate(calc(-50% + ${Math.cos(angle) * distance}px), calc(-50% + ${Math.sin(angle) * distance - 60}px)) scale(1.2) rotate(${Math.random() * 540 - 270}deg)`, opacity: 0 },
      ], { duration: 900 + Math.random() * 500, easing: "cubic-bezier(.2,.7,.3,1)" }).onfinish = () => bit.remove();
    }
  }
  const readyToSend = () => !app.classList.contains("busy") && (input.value.trim() || pending.length);
  document.addEventListener("submit", (e) => { if (e.target.id === "composer" && readyToSend()) confetti($("#send")); }, true);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing && e.keyCode !== 229 && readyToSend()) confetti($("#send"));
  }, true);
  $("#suggestions").addEventListener("click", (e) => { if (e.target.closest(".suggestion")) confetti(e.target.closest(".suggestion")); }, true);

  /* Modals */
  let modal = null;
  function openModal({ kicker, heading, body, wide = false, onClose, icon = "sparkles" }) {
    modal?.close();
    const dialog = h("dialog", { class: `slop-modal${wide ? " wide" : ""}` },
      h("div", { class: "slop-modal-head" },
        h("div", { class: "slop-modal-title" }, tileEl(icon, "big"), h("div", {}, eyebrow(kicker), h("h2", { text: heading }))),
        h("button", { type: "button", class: "slop-modal-close", "aria-label": "Close", text: "×", onclick: () => dialog.close() })),
      h("div", { class: "slop-modal-body" }, body));
    dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener("close", () => { dialog.remove(); if (modal === dialog) modal = null; onClose?.(); });
    document.body.append(dialog);
    modal = dialog;
    dialog.showModal();
    return dialog;
  }
  const button = (text, onclick, cls = "slop-chip") => h("button", { type: "button", class: cls, text, onclick });
  const list = (items) => h("ul", { class: "slop-list" }, items.map((t) => h("li", {}, typeof t === "string" ? h("span", { text: t }) : t)));
  const para = (text) => h("p", { text });

  function download(name, type, content) {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const a = h("a", { href: url, download: name });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const fileSafe = (s) => s.replace(/[^\p{L}\p{N} _-]+/gu, "").trim().replace(/\s+/g, "-").slice(0, 60) || "chat";

  function conversationMarkdown(conv) {
    const parts = [`# ${conv.title}`, `_Exported from Glaze on ${new Date().toLocaleString()}_`];
    for (const m of conv.messages) parts.push(`**${m.role === "user" ? (settings.name || "You") : "Glaze"}:**\n\n${textOf(m)}`);
    return parts.join("\n\n");
  }

  function openShare() {
    const conv = state.current;
    if (!conv?.messages.length) return say("✍️ Start a chat first, then share it.");
    const md = conversationMarkdown(conv);
    openModal({
      icon: "share-2", kicker: "🔗 SHARE · SPREAD THE GLAZE",
      heading: conv.title,
      body: [
        para(`${conv.messages.length} messages. Everything stays on this computer until you copy or download it.`),
        h("pre", { class: "slop-preview", text: md.length > 1200 ? `${md.slice(0, 1200)}…` : md }),
        h("div", { class: "slop-modal-actions" },
          button("📋 Copy as Markdown", async (e) => { await copyText(md); e.target.textContent = "✅ Copied"; }, "slop-chip slop-chip-hot"),
          button("⬇️ Download .md", () => download(`${fileSafe(conv.title)}.md`, "text/markdown", md)),
          button("⬇️ Download .json", () => download(`${fileSafe(conv.title)}.json`, "application/json", JSON.stringify(conv, null, 2)))),
      ],
    });
  }

  async function exportAll() {
    try {
      const summaries = await api("/api/conversations");
      const all = [];
      for (const s of summaries) all.push(await api(`/api/conversations/${s.id}`));
      download(`glaze-export-${new Date().toISOString().slice(0, 10)}.json`, "application/json", JSON.stringify(all, null, 2));
      say(`⬇️ Exported ${all.length} chat${all.length === 1 ? "" : "s"}.`);
    } catch (err) {
      say(err.message);
    }
  }

  async function deleteAll() {
    if (!state.conversations.length) return say("🗑️ There are no chats to delete.");
    if (!confirm(`Delete all ${state.conversations.length} chats? This can't be undone.`)) return;
    try {
      const res = await api("/api/conversations", { method: "DELETE" });
      state.conversations = [];
      modal?.close();
      newChat();
      refreshStats();
      say(`🗑️ Deleted ${res.deleted} chat${res.deleted === 1 ? "" : "s"}.`);
    } catch (err) {
      say(err.message);
    }
  }

  function setPro(on, from) {
    if (on) store.set("slopPro", "yes");
    else store.remove("slopPro");
    syncChrome();
    if (on) {
      confetti(from);
      notify("👑 Welcome to Glaze Pro! Enjoy the same features with a shinier badge.");
    } else {
      showBanner();
    }
  }

  function openPro() {
    const plan = (name, price, perks, current) => h("div", { class: `slop-card slop-plan${current ? " current" : ""}` },
      eyebrow(current ? "✅ YOUR PLAN" : name === "Pro" ? "🔥 MOST POPULAR" : "STARTER"),
      h("strong", { text: name }), h("div", { class: "slop-price", text: price }), list(perks));
    const pro = isPro();
    openModal({
      icon: "crown", kicker: "🚀 UPGRADE · UNLOCK YOUR FULL POTENTIAL",
      heading: pro ? "You're on Pro ✨" : "Go Pro, for free",
      wide: true,
      body: [
        h("div", { class: "slop-plans" },
          plan("Free", "$0 / month", ["Every feature", "Rule-based replies", "Local storage"], !pro),
          plan("Pro", "$0 / month (100% off)", ["Every feature, again", "A PRO badge", "No upgrade nagging", "Limitless 💅"], pro)),
        h("div", { class: "slop-modal-actions" },
          pro
            ? button("Downgrade to Free", () => { setPro(false); modal?.close(); say("👋 Back on Free. The banner missed you."); })
            : button("Activate Pro ✨", (e) => { setPro(true, e.target); modal?.close(); say("👑 You're Pro now!"); }, "slop-chip slop-chip-hot")),
      ],
    });
  }

  function openSettings(tab) { openSettingsPanel(typeof tab === "string" ? tab : undefined); }

  function openHelp() {
    openModal({
      icon: "life-buoy", kicker: "💬 HELP CENTER · WE'RE HERE FOR YOU",
      heading: "How to use Glaze",
      body: [
        h("h3", { text: "The bot understands" }),
        list([
          "Greetings, and your name (“My name is Kei”, then “What's my name?”)",
          "Arithmetic (“What is (12 + 3) * 4?”)",
          "The date and time, jokes, sample code, “reverse …”",
          "Attached text files: line, word and character counts plus top words",
          "“Search …” or “Who is …?” with 🌐 Web search on (Wikipedia)",
          "The four suggestion prompts on the home screen",
        ]),
        h("h3", { text: "Shortcuts" }),
        list(["⌘K / Ctrl+K: search chats and commands", "⌘⇧O / Ctrl+Shift+O: new chat", "Enter: send · Shift+Enter: new line", "Esc: close menus and dialogs"]),
        h("div", { class: "slop-modal-actions" },
          button("Ask the bot for help", () => { modal?.close(); newChat(); sendMessage("help"); }, "slop-chip slop-chip-hot"),
          button("⚙️ Settings", openSettings)),
      ],
    });
  }

  const CHANGELOG = [
    ["4.0", "⌘K search, file attachments, voice input, read aloud, Wikipedia web search, saved 👍/👎 ratings, real notifications, export and Pro mode."],
    ["3.0", "More slop: bells, eyebrows, fingernails 💅."],
    ["2.0", "AI slop colors and glassmorphism."],
    ["1.0", "A ChatGPT-style chat with a rule-based bot."],
  ];

  async function openPage(page) {
    const pages = {
      privacy: () => ({ icon: "lock-keyhole", kicker: "🔒 PRIVACY · YOUR DATA, YOUR RULES", heading: "Privacy", body: [
        list([
          "Chats are saved as JSON files in the data folder next to server.js, on this computer.",
          "Settings, notifications and Pro status live in this browser's local storage.",
          "No analytics, tracking or cookies.",
          "With 🌐 Web search on, the words you search for are sent to Wikipedia (en.wikipedia.org). Nothing else leaves this computer.",
          "Voice input uses your browser's speech recognition, which may send audio to your browser vendor.",
        ]),
        h("div", { class: "slop-modal-actions" }, button("⚙️ Manage data", () => openSettings("data"))),
      ] }),
      terms: () => ({ icon: "scroll-text", kicker: "📜 TERMS · THE FINE PRINT", heading: "Terms", body: [
        list(["Use Glaze for fun, at your own risk.", "Replies come from simple rules and can be wrong. Don't use them for medical, legal or financial decisions.", "Wikipedia summaries are CC BY-SA, by Wikipedia's contributors.", "Be nice to the bot. It's trying its best. 💅"]),
      ] }),
      cookies: () => ({ icon: "cookie", kicker: "🍪 COOKIES · ZERO CALORIES", heading: "Cookies", body: [
        para("This app sets no cookies. It uses local storage for:"),
        list(["slopSettings: name, reply style, web search, desktop notifications", "slopNotifs: your notification inbox", "slopPro, slopBanner, slopCookies, slopWelcomed: dismissed cards and plan", "slopReplyCount, slopFirstUp: achievements"]),
        h("div", { class: "slop-modal-actions" }, button("↺ Show the cookie card again", () => { store.remove("slopCookies"); location.reload(); })),
      ] }),
      status: async () => {
        const [health, data] = await Promise.all([checkHealth(), refreshStats()]);
        const uptime = health ? `${Math.floor(health.uptimeSeconds / 3600)}h ${Math.floor((health.uptimeSeconds % 3600) / 60)}m ${health.uptimeSeconds % 60}s` : "–";
        return { icon: "activity", kicker: "📡 STATUS · LIVE FROM THIS COMPUTER", heading: health ? "🟢 All systems operational" : "🔴 Server unreachable", body: [
          list([
            `Uptime: ${uptime}`,
            `Replies in progress: ${health?.generating ?? "–"}`,
            `Chats: ${data?.conversations ?? "–"} · Messages: ${data?.messages ?? "–"}`,
            `Average reply time: ${data?.avgReplyMs == null ? "–" : `${(data.avgReplyMs / 1000).toFixed(2)}s`}`,
            `Ratings: ${data?.thumbsUp ?? "–"} 👍 · ${data?.thumbsDown ?? "–"} 👎`,
            `Bot rules loaded: ${data?.rules ?? "–"}`,
            `Web search: ${settings.webSearch ? "on (Wikipedia)" : "off"}`,
          ]),
          h("div", { class: "slop-modal-actions" }, button("↻ Refresh", () => openPage("status"))),
        ] };
      },
      changelog: () => ({ icon: "rocket", kicker: "🆕 CHANGELOG · SHIPPING VIBES DAILY", heading: "What's new", body: list(CHANGELOG.map(([v, t]) => h("span", {}, h("strong", { text: `v${v} ` }), t))) }),
      careers: () => ({ icon: "briefcase-business", kicker: "💼 CAREERS · JOIN THE MISSION", heading: "We're hiring (rules)", body: [
        para("Glaze is staffed entirely by regular expressions. The fastest way to join the team is to teach the bot something new: add a { test, reply } rule to bot.js."),
      ] }),
      press: () => ({ icon: "newspaper", kicker: "📰 PRESS · AS SEEN NOWHERE", heading: "Press kit", body: [
        para("Glaze is a ChatGPT-style chat app with an offline rule-based bot and an unreasonable number of sparkles."),
        h("div", { class: "slop-modal-actions" }, button("📋 Copy boilerplate", async (e) => { await copyText("Glaze is a ChatGPT-style chat app with an offline rule-based bot and an unreasonable number of sparkles. 💅"); e.target.textContent = "✅ Copied"; })),
      ] }),
    };
    const make = pages[page];
    if (make) openModal(await make());
  }

  function openLearn() {
    openModal({
      icon: "graduation-cap", kicker: "📚 LEARN MORE · WHAT'S IN 4.0",
      heading: "Glaze 4.0",
      body: [
        list([
          "⌘K: search every chat and run commands",
          "📎 Attach up to 3 text files, or drop them on the message box",
          "🎙️ Dictate with Voice, 🔊 hear replies read aloud",
          "🌐 Web search looks things up on Wikipedia",
          "👍 / 👎 ratings are saved with each reply",
          "🔔 Notifications for background replies, achievements and server status",
          "🔗 Share or export chats as Markdown or JSON",
          "🍩 Pick a reply style: Double Glazed, Original Glazed or Sprinkles",
        ]),
        h("div", { class: "slop-modal-actions" }, button("Open changelog", () => openPage("changelog"))),
      ],
    });
  }

  /* Command palette */
  function openPalette() {
    const field = h("input", { type: "search", class: "slop-palette-input", placeholder: "Search chats or type a command…", "aria-label": "Search chats and commands", autocomplete: "off" });
    const results = h("div", { class: "slop-palette-results", role: "listbox" });
    const commands = [
      ["square-pen", "New chat", () => newChat()],
      ["settings-2", "Settings", openSettings],
      ["share-2", "Share this chat", openShare],
      ["download", "Export all chats", exportAll],
      ["globe", () => `Turn web search ${settings.webSearch ? "off" : "on"}`, () => { settings.webSearch = !settings.webSearch; saveSettings(); say(`🌐 Web search ${settings.webSearch ? "on" : "off"}.`); }],
      ...Object.entries(STYLES).map(([k, s]) => [s.icon, `Reply style: ${s.short}`, () => { settings.style = k; saveSettings(); say(`${s.label} selected.`); }]),
      ...Object.entries(REASONING).map(([k, r]) => [r.icon, `Reasoning: ${r.label}`, () => { settings.reasoning = k; saveSettings(); say(`🧠 Reasoning set to ${r.label}.`); }]),
      ["bell-ring", "Notifications", () => { notifPanel.hidden = false; }],
      ["life-buoy", "Help and shortcuts", openHelp],
      ["activity", "Status", () => openPage("status")],
      ["crown", "Pro plan", openPro],
    ];
    let items = [];
    let active = 0;
    let token = 0;
    const draw = () => {
      results.replaceChildren(...items.map((item, i) => item.header
        ? h("div", { class: "slop-palette-header", text: item.header })
        : h("button", { type: "button", role: "option", class: `slop-palette-item${i === active ? " active" : ""}`, "aria-selected": String(i === active), onclick: () => choose(i), onmousemove: () => { if (active !== i) { active = i; draw(); } } },
          tileEl(item.icon, "small"),
          h("span", { class: "slop-palette-text" }, h("strong", { text: item.label }), item.snippet ? h("small", { text: item.snippet }) : null))));
      if (!items.some((i) => !i.header)) results.append(h("div", { class: "slop-palette-empty", text: "No matches. Press Enter to ask the bot instead." }));
      results.querySelector(".active")?.scrollIntoView({ block: "nearest" });
    };
    const choose = (i) => {
      const item = items[i];
      if (!item || item.header) return;
      palette.close();
      item.run();
    };
    const step = (dir) => {
      const selectable = items.map((it, i) => (it.header ? -1 : i)).filter((i) => i >= 0);
      if (!selectable.length) return;
      const pos = selectable.indexOf(active);
      active = selectable[(pos + dir + selectable.length) % selectable.length];
      draw();
    };
    async function update() {
      const q = field.value.trim();
      const mine = ++token;
      const cmd = commands
        .map(([icon, label, run]) => ({ icon, label: typeof label === "function" ? label() : label, run }))
        .filter((c) => !q || c.label.toLowerCase().includes(q.toLowerCase()));
      let chats = [];
      try {
        chats = q
          ? await api(`/api/search?q=${encodeURIComponent(q)}`)
          : state.conversations.slice(0, 6).map((c) => ({ ...c, snippet: null }));
      } catch { chats = []; }
      if (mine !== token) return;
      items = [];
      if (chats.length) items.push({ header: q ? "CHATS MATCHING YOUR SEARCH" : "RECENT CHATS" }, ...chats.map((c) => ({ icon: "message-circle", label: c.title, snippet: c.snippet, run: () => navigate(c.id) })));
      if (cmd.length) items.push({ header: "COMMANDS" }, ...cmd);
      active = items.findIndex((i) => !i.header);
      draw();
    }
    let timer;
    field.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(update, 120); });
    field.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") { e.preventDefault(); step(1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); step(-1); }
      else if (e.key === "Enter" && !e.isComposing) {
        e.preventDefault();
        if (active >= 0 && items[active] && !items[active].header) choose(active);
        else if (field.value.trim()) { const q = field.value.trim(); palette.close(); newChat(); sendMessage(q); }
      }
    });
    const palette = openModal({ icon: "search", kicker: "⌘K · SEARCH EVERYTHING · INSTANTLY ✨", heading: "Search", body: [field, results], onClose: () => clearTimeout(timer) });
    palette.classList.add("slop-palette");
    field.focus();
    update();
  }

  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (modal?.classList.contains("slop-palette")) modal.close();
      else openPalette();
    }
    if (e.key === "Escape") { modelMenu.hidden = true; notifPanel.hidden = true; }
  });

  /* Actions */
  const ACTIONS = {
    learn: openLearn,
    "close-banner": () => { $(".slop-banner")?.remove(); store.set("slopBanner", "closed"); },
    model: () => { modelMenu.hidden = !modelMenu.hidden; notifPanel.hidden = true; },
    "pick-style": (b) => { settings.style = b.dataset.style; saveSettings(); modelMenu.hidden = true; say(`${STYLES[settings.style].label} selected. ${STYLES[settings.style].about}`); },
    palette: openPalette,
    share: openShare,
    settings: openSettings,
    pro: (b) => openPro(b),
    bell: () => { notifPanel.hidden = !notifPanel.hidden; modelMenu.hidden = true; if (!notifPanel.hidden) renderNotifications(); },
    "read-all": () => { for (const n of notifications) n.read = true; saveNotifications(); },
    "clear-notifs": () => { notifications = []; saveNotifications(); },
    enhance: (b) => {
      if (!input.value.trim()) return say("✍️ Type something first so our AI can enhance it 💅");
      if (input.value.includes("industry best practices")) return say("✨ Already maximally enhanced 💅");
      input.value = `${input.value.trim().replace(/[.!?]*$/, ".")} Please be comprehensive, actionable, and leverage industry best practices.`;
      input.dispatchEvent(new Event("input"));
      input.focus();
      confetti(b);
    },
    attach: () => fileInput.click(),
    voice: toggleVoice,
    web: () => { settings.webSearch = !settings.webSearch; saveSettings(); say(settings.webSearch ? "🌐 Web search on. Ask “Search …” or “Who is …?” to look things up on Wikipedia." : "🌐 Web search off. Nothing leaves this computer."); },
    slay: (b) => { settings.style = settings.style === "slay" ? "slop" : "slay"; saveSettings(); if (settings.style === "slay") { confetti(b); say("💅 Sprinkles mode on. Replies will be served."); } else say("Sprinkles mode off. Back to Double Glazed."); },
    rate,
    speak: (b) => { const m = messageFor(b); if (m) readAloud(b, m); },
    reslay: (b) => {
      const regen = b.closest(".msg")?.querySelector('[data-action="regenerate"]');
      if (!regen) return;
      settings.style = "slay";
      saveSettings();
      confetti(b);
      regen.click();
    },
    cookies: () => { $(".slop-cookie")?.remove(); store.set("slopCookies", "yes"); },
    help: openHelp,
    page: (b) => { if (b.closest(".slop-cookie")) ACTIONS.cookies(); openPage(b.dataset.page); },
  };
  document.addEventListener("click", (e) => {
    const target = e.target.closest("[data-slop]");
    if (target) {
      ACTIONS[target.dataset.slop]?.(target);
      return;
    }
    if (!e.target.closest(".slop-bell-wrap")) notifPanel.hidden = true;
    if (!e.target.closest(".slop-menu")) modelMenu.hidden = true;
  });

  /* ===== Even more slop ===== */
  const HEADLINES = [
    "🚀 Glaze now 0% faster than yesterday",
    "🍩 Extra Glaze 2.0 rolling out to all regions",
    "📈 Synergy index up 420% this quarter",
    "🧠 Our if-statements just passed the bar exam (allegedly)",
    "🔔 Notifications now 30% more notifying",
    "✨ Sparkle density at an all-time high",
    "🌱 Every reply is carbon-neutral, because it's a regex",
    "🏆 Voted #1 chat app by people who voted",
    "🤝 Trusted by teams, individuals and at least one cat",
    "⚡ Latency so low it's practically a vibe",
  ];
  const ticker = el("div", "slop-ticker", `<div class="slop-ticker-label">🔴 LIVE</div><div class="slop-ticker-track"><div class="slop-ticker-run">${[...HEADLINES, ...HEADLINES].map((t) => `<span>${t}</span>`).join("")}</div></div>`);
  $(".topbar").after(ticker);

  const progress = el("div", "slop-progress");
  document.body.prepend(progress);
  const thread = $("#thread");
  const updateProgress = () => {
    const scroller = app.classList.contains("has-messages") ? thread : empty;
    const max = scroller.scrollHeight - scroller.clientHeight;
    progress.style.transform = `scaleX(${max > 0 ? scroller.scrollTop / max : 0})`;
  };
  thread.addEventListener("scroll", updateProgress, { passive: true });
  empty.addEventListener("scroll", updateProgress, { passive: true });

  const streakDays = (() => {
    const today = new Date().toDateString();
    const data = store.json("slopStreak", { last: null, days: 0 });
    if (data.last !== today) {
      const yesterday = new Date(Date.now() - 86400000).toDateString();
      data.days = data.last === yesterday ? data.days + 1 : 1;
      data.last = today;
      store.set("slopStreak", JSON.stringify(data));
    }
    return data.days;
  })();
  tools.prepend(
    el("span", "slop-pill slop-pill-ghost slop-hide-mobile", `🔥 ${streakDays}-day streak`),
    el("span", "slop-pill slop-pill-ghost slop-hide-mobile slop-uptime", `${ic("activity")} 99.99%* uptime`),
  );
  const whatsNew = el("button", "slop-ghost slop-hide-mobile slop-whatsnew", `${ic("gift")}What's new<span class="slop-ping"></span>`);
  whatsNew.type = "button";
  whatsNew.addEventListener("click", () => { whatsNew.querySelector(".slop-ping")?.remove(); openPage("changelog"); });
  tools.insertBefore(whatsNew, $('[data-slop="share"]', tools));

  const testimonial = $(".slop-testimonial", empty);
  testimonial.before(
    eyebrow("⚙️ HOW IT WORKS · THREE SIMPLE STEPS TO TOTAL TRANSFORMATION", "slop-eyebrow-center"),
    el("div", "slop-steps", `
      <div class="slop-step"><span class="slop-step-n">01</span>${tile("pencil-line", "big")}<strong>Type a prompt</strong><p>Pour your hopes, dreams and arithmetic into the box below.</p></div>
      <div class="slop-step-arrow" aria-hidden="true">→</div>
      <div class="slop-step"><span class="slop-step-n">02</span>${tile("cpu", "big")}<strong>We match a rule</strong><p>Nineteen hand-crafted regular expressions spring into action.</p></div>
      <div class="slop-step-arrow" aria-hidden="true">→</div>
      <div class="slop-step"><span class="slop-step-n">03</span>${tile("party-popper", "big")}<strong>Be transformed</strong><p>Receive an answer, wrapped in enthusiasm, with a closing summary of the answer.</p></div>`),
  );
  testimonial.after(
    el("div", "slop-social", `
      <div class="slop-avatars">${["🦄", "🐙", "🦊", "🐸", "🐼", "🦋"].map((a) => `<span>${a}</span>`).join("")}</div>
      <p><strong>Join 10,000+ creators, dreamers and doers</strong> who have opened this app at least once in their imagination. ⭐ 4.9/5 from people we asked nicely.</p>`),
    eyebrow("📰 AS FEATURED IN · (NOT REALLY) · BUT IMAGINE", "slop-eyebrow-center"),
    el("div", "slop-logos slop-press", "<span>𝕿𝖍𝖊 𝕯𝖆𝖎𝖑𝖞 𝕾𝖑𝖔𝖕</span><span>VIBES WEEKLY</span><span>Prompt&nbsp;Monthly</span><span>TechSparkle</span><span>The Gradient Times</span>"),
    eyebrow("❓ FREQUENTLY ASKED QUESTIONS · ANSWERED BY HUMANS (ME)", "slop-eyebrow-center"),
    el("div", "slop-faq", [
      ["Is Glaze really AI?", "It's a rule-based bot: a list of patterns and prepared answers. No AI model is involved, which is why it never hallucinates anything it wasn't told to."],
      ["Where are my chats stored?", "In the data folder next to server.js, as JSON files. Nothing is uploaded anywhere, except what you search for when 🌐 Web search is on."],
      ["How much does Pro cost?", "$0 a month, after a 100% discount that never expires. The countdown restarts every midnight because urgency is a feature."],
      ["Why are there so many sparkles?", "Research* shows sparkles increase perceived innovation by up to 1000%. *No research was conducted."],
      ["Can I turn off the glaze?", "Pick 🤖 Original Glazed in the model menu for plain answers. The rest of the glaze is load-bearing."],
    ].map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")),
    el("div", "slop-cta", `
      <div class="slop-eyebrow">🎯 READY TO 10× YOUR WORKFLOW?</div>
      <strong>Start your journey today. It's free, forever, and already open.</strong>
      <div class="slop-modal-actions">
        <button type="button" class="slop-chip slop-chip-hot" data-slop="start">Start chatting free →</button>
        <button type="button" class="slop-chip" data-slop="learn">▶ Watch the demo (it's a list)</button>
      </div>
      <small>No credit card required. No account required. No reason required. 💅</small>`),
    el("div", "slop-badges", ["🛡️ SOC 2 Type 💅", "🇪🇺 GDPR-ish", "📜 ISO 9001-vibes", "♿ WCAG-curious", "🌱 Carbon-aware", "🔒 Locally sourced bytes"].map((b) => `<span>${b}</span>`).join("")),
  );

  const TIPS = [
    "💡 プロのコツ：「お願いします」と言うと結果が0%良くなります。",
    "💡 ⌘K でこれまでのすべてのチャットを検索できます。",
    "💡 テキストファイルをメッセージ欄にドロップすると分析できます。",
    "💡 「2^10 は？」が使えます。「反転 こんにちは」も使えます。",
    "💡 🌐 Web検索をオンにして「エイダ・ラブレスとは？」と聞いてみよう。",
    "💡 回答の下の 💅 を押すとスプリンクルモードで再生成できます。",
    "💡 回答を 👍 で評価すると実績が解除されます。",
  ];
  const PLACEHOLDERS = ["何でも聞いてください…", "「ジョークを言って」と入力してみて", "(12 + 3) * 4 は？", "京都を検索（先にWeb検索をON）", "私の名前は…", "反転 なにか", "Swiftのコードを見せて"];
  let tipIndex = 0;
  setInterval(() => {
    tipIndex++;
    if (document.activeElement !== input || !input.value) input.placeholder = PLACEHOLDERS[tipIndex % PLACEHOLDERS.length];
    tipText.textContent = TIPS[tipIndex % TIPS.length];
  }, 6000);

  const PINNED = [["😂", "ジョークを言って"], ["🧮", "2^10 は？"], ["🕒", "今何時？"], ["🦅", "Swiftのコードを見せて"], ["🔁", "反転 スロップは愛"]];
  const tipCard = el("div", "slop-tipcard", `<div class="slop-eyebrow">🧠 DID YOU KNOW? · DAILY WISDOM</div><p></p>`);
  const tipText = $("p", tipCard);
  tipText.textContent = TIPS[0];
  nav.after(
    el("div", "slop-pinned", `<div class="slop-eyebrow">📌 PINNED PROMPTS · ONE-CLICK GREATNESS</div>${PINNED.map(([e, t]) => `<button type="button" class="slop-pinned-item" data-slop="pin" data-text="${t}">${e} ${t}</button>`).join("")}`),
    tipCard,
    el("div", "slop-invite", `<div class="slop-eyebrow">👥 INVITE YOUR TEAM · 0 SEATS LEFT · ∞ SEATS AVAILABLE</div><button type="button" class="slop-chip" data-slop="invite">${ic("user-plus")}Copy invite link</button>`),
  );

  const quality = el("span", "slop-quality", "");
  counter.before(quality);
  const updateQuality = () => {
    const n = input.value.trim().length;
    const stars = n === 0 ? 0 : n < 12 ? 1 : n < 30 ? 2 : n < 60 ? 3 : n < 120 ? 4 : 5;
    const words = ["", "needs more vibes", "getting there", "solid", "chef's kiss", "transcendent"];
    quality.textContent = stars ? `Prompt quality: ${"★".repeat(stars)}${"☆".repeat(5 - stars)} · ${words[stars]}` : "Prompt quality: awaiting genius";
  };
  input.addEventListener("input", updateQuality);
  updateQuality();

  const disclaimer = $(".disclaimer");
  disclaimer.after(el("p", "slop-madewith", "Made with 💜 by humans, for humans, about AI · Crafted in a browser tab near you · v4.0.0-ultra-turbo-max+build.💅"));

  const FOLLOWUPS = ["もう一つジョークを言って", "7 * 6 は？", "今何時？", "JavaScriptのコードを見せて", "何ができるの？", "元気？", "反転 これでいいのだ", "量子コンピュータをやさしく説明して", "京都3日間の旅行プランを立てて"];
  const SOURCES = ["Vibes et al. (2025)", "Trust Me Bro Journal, vol. 💅", "A Regex I Know", "The Algorithm (personal correspondence)", "Common Sense, 3rd ed.", "Gut Feeling Institute"];
  const seeded = (str, n) => { let h2 = 0; for (const c of str) h2 = (h2 * 31 + c.charCodeAt(0)) >>> 0; return h2 % n; };
  const decorateMore = () => {
    for (const row of document.querySelectorAll(".slop-feedback")) {
      if (row.nextElementSibling?.classList.contains("slop-extras")) continue;
      const message = messageFor(row);
      if (!message) continue;
      const text = textOf(message);
      const words = text.trim().split(/\s+/).length;
      const start = seeded(message.id, FOLLOWUPS.length);
      const picks = [0, 3, 5].map((k) => FOLLOWUPS[(start + k) % FOLLOWUPS.length]);
      const src = [0, 2].map((k) => SOURCES[(seeded(message.id, SOURCES.length) + k) % SOURCES.length]);
      const extras = h("div", { class: "slop-extras" },
        h("div", { class: "slop-extras-meta", text: `📖 ${Math.max(1, Math.round(words / 200))} min read · 📝 ${words} words · 🔖 Sources: ${src.join("; ")} · 🧪 Confidence: ${90 + seeded(message.id + "c", 10)}.${seeded(message.id + "d", 10)}%` }),
        h("div", { class: "slop-related" }, eyebrow("🔮 RELATED QUESTIONS · CURATED BY ALGORITHM"),
          picks.map((q) => h("button", { type: "button", class: "slop-related-item", "data-slop": "followup", "data-text": q }, h("span", { text: q }), h("span", { text: "↗" })))));
      row.after(extras);
    }
    for (const actions of document.querySelectorAll(".msg-user .msg-actions")) {
      if (actions.querySelector(".slop-delivered")) continue;
      actions.prepend(h("span", { class: "slop-delivered", text: "✓✓ Delivered · 🔒 End-to-end vibes" }));
    }
  };
  new MutationObserver(decorateMore).observe($("#messages"), { childList: true, subtree: true });
  decorateMore();

  if (window.matchMedia("(pointer: fine)").matches) {
    let last = 0;
    document.addEventListener("pointermove", (e) => {
      if (motionOff() || !settings.labs.trail) return;
      const now = performance.now();
      if (now - last < 60) return;
      last = now;
      const bit = el("span", "slop-trail", ic(BURST[Math.floor(Math.random() * BURST.length)]));
      bit.style.left = `${e.clientX}px`;
      bit.style.top = `${e.clientY}px`;
      document.body.append(bit);
      bit.animate([{ opacity: 0.9, transform: "translate(-50%, -50%) scale(0.8)" }, { opacity: 0, transform: "translate(-50%, 10px) scale(0.3)" }], { duration: 700, easing: "ease-out" }).onfinish = () => bit.remove();
    }, { passive: true });
  }

  Object.assign(ACTIONS, {
    start: () => { input.focus(); confetti($("#send")); say("✍️ Your journey begins now. Type something brilliant 💅"); },
    pin: (b) => { input.value = b.dataset.text; input.dispatchEvent(new Event("input")); input.focus(); closeMobileSidebar(); },
    followup: (b) => { if (app.classList.contains("busy")) return say("Wait for the current reply to finish."); sendMessage(b.dataset.text); },
    invite: async (b) => { await copyText(location.origin); b.innerHTML = `${ic("check")}Copied!`; say("🔗 Invite link copied. It only works on this computer, which keeps the team small and focused 💅"); },
  });

  /* ===== MORE MORE MORE ===== */
  const heroWord = $(".slop-mono-word", empty);
  const HERO_WORDS = ["今日", "創造", "ノリ", "優勝", "発想", "10倍", "破壊的革新", "シナジー"];
  let heroIndex = 0;
  setInterval(() => {
    if (!settings.labs.heroWords || motionOff()) return;
    heroIndex = (heroIndex + 1) % HERO_WORDS.length;
    heroWord.classList.add("swap");
    setTimeout(() => { heroWord.textContent = HERO_WORDS[heroIndex]; heroWord.classList.remove("swap"); }, 250);
  }, 2200);

  for (const [i, card] of [...empty.querySelectorAll(".slop-features .slop-card")].entries()) {
    card.classList.add("slop-holo");
    card.append(el("span", "slop-sticker", ["NEW!", "HOT 🔥", "100% 💅"][i]));
  }

  const replyCount = () => Number(store.get("slopReplyCount") || 0);
  const LEVELS = ["Prompt Padawan", "Vibe Apprentice", "Sparkle Specialist", "Prompt Wizard", "Synergy Sage", "Glaze Overlord"];
  const xpEl = el("div", "slop-xp", "");
  workspace.after(xpEl);
  const updateXp = () => {
    const xp = replyCount() * 40 + (store.get("slopFirstUp") ? 100 : 0) + streakDays * 25;
    const level = Math.min(LEVELS.length - 1, Math.floor(xp / 200));
    const into = level === LEVELS.length - 1 ? 200 : xp % 200;
    xpEl.innerHTML = `<div class="slop-xp-row"><span>⭐ Lv.${level + 1} · ${LEVELS[level]}</span><span>${xp} XP</span></div><div class="slop-xp-bar"><span style="width:${(into / 200) * 100}%"></span></div>`;
  };
  updateXp();
  document.addEventListener("chat:reply", () => setTimeout(updateXp, 0));

  const live = el("div", "slop-live", "");
  xpEl.after(live);
  let liveCount = 4200 + Math.floor(Math.random() * 400);
  const MOODS = ["ecstatic 🤩", "thriving 🌱", "caffeinated ☕", "manifesting ✨", "in its era 💅", "locked in 🔒"];
  const updateLive = () => {
    liveCount = Math.max(3000, liveCount + Math.floor(Math.random() * 61) - 30);
    live.innerHTML = `<span class="slop-live-dot"></span><span><strong>${liveCount.toLocaleString()}</strong> people vibing right now*</span><small>Bot mood: ${pick(MOODS)} · *simulated</small>`;
  };
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  updateLive();
  setInterval(updateLive, 3000);

  const forecast = el("div", "slop-forecast", `
    <div class="slop-eyebrow">🌤️ VIBE FORECAST · NEXT 24 HOURS</div>
    <div class="slop-forecast-row"><span>☀️<b>100%</b><small>sparkles</small></span><span>🌈<b>87%</b><small>synergy</small></span><span>💅<b>∞</b><small>slay</small></span><span>🌪️<b>0%</b><small>bugs*</small></span></div>`);
  tipCard.after(forecast);

  const partyBtn = el("button", "slop-ghost slop-hide-mobile slop-party-btn", "🪩 Party");
  partyBtn.type = "button";
  partyBtn.setAttribute("aria-pressed", "false");
  partyBtn.addEventListener("click", () => {
    const on = !document.body.classList.contains("slop-party");
    document.body.classList.toggle("slop-party", on);
    partyBtn.setAttribute("aria-pressed", String(on));
    if (on) { confetti(partyBtn); say("🪩 Party mode on. Everything is now a rave."); }
  });
  tools.insertBefore(partyBtn, whatsNew);

  const lucky = el("button", "slop-chip", `${ic("dices")}🎰 Feeling lucky`);
  lucky.type = "button";
  lucky.addEventListener("click", () => {
    if (app.classList.contains("busy")) return say("Wait for the current reply to finish.");
    const prompt = pick([...PINNED.map((p) => p[1]), ...FOLLOWUPS, "Hello!", "What can you do?"]);
    confetti(lucky);
    say(`🎰 The wheel has spoken: “${prompt}”`);
    sendMessage(prompt);
  });
  $('[data-slop="slay"]', toolbar).after(lucky);

  const REACTIONS = ["🔥", "😍", "🤯", "💯", "🚀", "💅"];
  const reactions = store.json("slopReactions", {});
  const decorateReactions = () => {
    for (const extras of document.querySelectorAll(".slop-extras")) {
      if (extras.querySelector(".slop-reactions")) continue;
      const message = messageFor(extras);
      if (!message) continue;
      const mine = reactions[message.id] ?? [];
      extras.prepend(h("div", { class: "slop-reactions" }, REACTIONS.map((r) => {
        const base = 1 + seeded(message.id + r, 40);
        const on = mine.includes(r);
        return h("button", { type: "button", class: on ? "on" : null, "aria-pressed": String(on), "data-slop": "react", "data-reaction": r, "data-base": String(base) }, `${r} `, h("span", { text: String(base + (on ? 1 : 0)) }));
      })));
    }
  };
  new MutationObserver(decorateReactions).observe($("#messages"), { childList: true, subtree: true });
  decorateReactions();

  const PROOF = [
    "🦄 Someone in Tokyo just asked about quantum computing",
    "🐙 A prompt engineer in Berlin just hit a 3-day streak",
    "🦊 Somebody in São Paulo just enabled Sprinkles mode",
    "🐼 A creator in Lagos just got 👍 on a reply",
    "🐸 Someone in Toronto just upgraded to Pro ($0)",
    "🦋 A dreamer in Sydney just asked “what is 2^10?”",
  ];
  const proof = el("div", "slop-proof", "");
  proof.hidden = true;
  document.body.append(proof);
  let proofTimer;
  const showProof = () => {
    if (document.hidden || modal || !settings.labs.popups) return;
    proof.replaceChildren(h("span", { text: pick(PROOF) }), h("small", { text: "just now · simulated social proof ✨" }), h("button", { type: "button", "aria-label": "Dismiss", text: "×", onclick: () => { proof.hidden = true; } }));
    proof.hidden = false;
    clearTimeout(proofTimer);
    proofTimer = setTimeout(() => { proof.hidden = true; }, 6000);
  };
  setTimeout(showProof, 8000);
  setInterval(showProof, 25000);

  let idleTimer;
  const resetIdle = () => {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => { if (!document.hidden && !modal && settings.labs.popups) say(pick(["👀 Still there? Your AI misses you 💅", "🥺 It's been 90 seconds. Did we do something wrong?", "💡 Idle hands make great prompts. Type something!"])); }, 90000);
  };
  for (const ev of ["pointerdown", "keydown"]) document.addEventListener(ev, resetIdle, { passive: true });
  resetIdle();

  let nagTimer;
  document.addEventListener("visibilitychange", () => {
    clearInterval(nagTimer);
    if (document.hidden) {
      const titles = ["Come back!", "Your AI is waiting", "(1) new vibe", "Miss you already"];
      let i = 0;
      nagTimer = setInterval(() => { document.title = titles[i++ % titles.length]; }, 1500);
    } else {
      updateTitle();
    }
  });

  Object.assign(ACTIONS, {
    react: (b) => {
      const message = messageFor(b);
      if (!message) return;
      const list = new Set(reactions[message.id] ?? []);
      const r = b.dataset.reaction;
      const on = !list.has(r);
      if (on) list.add(r); else list.delete(r);
      reactions[message.id] = [...list];
      store.set("slopReactions", JSON.stringify(reactions));
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", String(on));
      b.lastChild.textContent = String(Number(b.dataset.base) + (on ? 1 : 0));
      if (on && !motionOff()) b.animate([{ transform: "scale(1)" }, { transform: "scale(1.4) rotate(-10deg)" }, { transform: "scale(1)" }], { duration: 300 });
    },
  });

  /* ===== Reasoning levels ===== */
  const reasoningChip = el("button", "slop-chip slop-reasoning-chip", "");
  reasoningChip.type = "button";
  reasoningChip.dataset.slop = "reasoning-menu";
  reasoningChip.setAttribute("aria-haspopup", "menu");
  const reasoningMenu = h("div", { class: "slop-menu slop-reasoning-menu", role: "menu", hidden: true },
    eyebrow("🧠 REASONING LEVEL · HOW HARD SHOULD I THINK?"),
    Object.entries(REASONING).map(([k, r]) => h("button", { type: "button", role: "menuitemradio", class: "slop-menu-item", "data-slop": "pick-reasoning", "data-level": k },
      tileEl(r.icon, "small"), h("strong", { text: r.label }), h("small", { text: r.about }))));
  const reasoningWrap = h("span", { class: "slop-reasoning-wrap" }, reasoningChip, reasoningMenu);
  $('[data-slop="enhance"]', toolbar).after(reasoningWrap);

  /* ===== Right sidebar ===== */
  const rightbar = h("aside", { class: "slop-rightbar", "aria-label": "Chat details" });
  app.append(rightbar);
  app.classList.add("rb-open");

  const section = (kicker, icon, ...children) => h("section", { class: "slop-rb-section" },
    h("div", { class: "slop-rb-head" }, tileEl(icon, "small"), eyebrow(kicker)), ...children);

  const reasoningSeg = h("div", { class: "slop-seg", role: "radiogroup", "aria-label": "Reasoning level" },
    Object.entries(REASONING).map(([k, r]) => h("button", { type: "button", role: "radio", "data-slop": "pick-reasoning", "data-level": k, title: r.about, text: r.label.replace(" 💅", "") })));
  const reasoningAbout = h("p", { class: "slop-rb-note" });
  const insights = h("div", { class: "slop-rb-grid" });
  const vibeBar = h("div", { class: "slop-vibe" });
  const filesList = h("div", { class: "slop-rb-list" });
  const outline = h("div", { class: "slop-rb-list" });
  const plugins = h("div", { class: "slop-rb-list" });
  const PLUGINS = [
    ["globe", "Wikipedia", "Real web lookups", () => settings.webSearch, () => { settings.webSearch = !settings.webSearch; saveSettings(); }],
    ["brain-circuit", "Reasoning", "Shows its thinking", () => settings.reasoning !== "off", () => { settings.reasoning = settings.reasoning === "off" ? "medium" : "off"; saveSettings(); }],
    ["gem", "Sprinkles mode", "Fashionable replies", () => settings.style === "slay", () => { settings.style = settings.style === "slay" ? "slop" : "slay"; saveSettings(); }],
    ["bell-ring", "Desktop alerts", "When replies finish", () => settings.desktopNotifs, () => openSettings("notifications")],
  ];

  rightbar.append(
    h("div", { class: "slop-rb-top" },
      h("div", {}, eyebrow("✦ CONTEXT PANEL · POWERED BY AI* · *IF-STATEMENTS"), h("strong", { class: "slop-rb-title", text: "Chat details" }))),
    section("🧠 REASONING LEVEL · THINK HARDER, NOT SMARTER", "brain", reasoningSeg, reasoningAbout),
    section("📊 CHAT INSIGHTS · REAL NUMBERS, FAKE GRAVITAS", "chart-no-axes-combined", insights, vibeBar),
    section("📎 ATTACHMENTS · EVERY FILE IN THIS CHAT", "paperclip", filesList,
      h("button", { type: "button", class: "slop-dropzone", "data-slop": "attach" }, h("span", { html: "" }), "Drop, paste or click to attach", h("small", { text: "Text, code, images and anything else · up to 5 per message" }))),
    section("🧭 OUTLINE · JUMP TO ANY PROMPT", "list-tree", outline),
    section("🔌 PLUGINS · ALL LOCALLY GROWN", "plug", plugins),
    h("div", { class: "slop-rb-ad" },
      eyebrow("🎟️ SPONSORED · BY US · FOR US"),
      h("strong", { text: "GlazeCon 2027 💅" }),
      h("p", { text: "Three days of keynotes about keynotes. Early-bird tickets: $0. Late-bird tickets: also $0. Venue: this browser tab." }),
      h("button", { type: "button", class: "slop-chip slop-chip-hot", "data-slop": "pro", text: "Reserve my seat ✨" })),
  );
  const dz = $(".slop-dropzone", rightbar);
  dz.firstChild.innerHTML = tile("upload", "big");
  dz.addEventListener("dragover", (e) => { if (e.dataTransfer?.types.includes("Files")) { e.preventDefault(); dz.classList.add("dropping"); } });
  dz.addEventListener("dragleave", () => dz.classList.remove("dropping"));
  dz.addEventListener("drop", (e) => { dz.classList.remove("dropping"); if (e.dataTransfer?.files.length) { e.preventDefault(); addFiles([...e.dataTransfer.files]); } });

  const scrollToMessage = (index) => {
    const target = document.querySelector(`#messages .msg[data-index="${index}"]`);
    if (!target) return;
    target.scrollIntoView({ behavior: motionOff() ? "auto" : "smooth", block: "start" });
    target.classList.remove("slop-flash");
    void target.offsetWidth;
    target.classList.add("slop-flash");
  };

  function renderRightbar() {
    const level = REASONING[settings.reasoning];
    reasoningChip.innerHTML = `${ic(level.icon)}🧠 Reasoning: ${level.label} <span class="slop-caret-sm">▾</span>`;
    for (const b of reasoningSeg.children) {
      b.setAttribute("aria-checked", String(b.dataset.level === settings.reasoning));
      b.classList.toggle("on", b.dataset.level === settings.reasoning);
    }
    for (const item of reasoningMenu.querySelectorAll("[data-level]")) item.setAttribute("aria-checked", String(item.dataset.level === settings.reasoning));
    reasoningAbout.textContent = `${level.about} Thinking appears above each answer — tap it to expand.`;

    const conv = state.current;
    const msgs = conv?.messages ?? [];
    const users = msgs.filter((m) => m.role === "user");
    const bots = msgs.filter((m) => m.role === "assistant");
    const countWords = (list) => list.reduce((n, m) => n + (splitAttachments(textOf(m)).text.match(/\S+/g)?.length ?? 0), 0);
    const timed = bots.filter((m) => Number.isFinite(m.elapsedMs));
    const thinkMs = bots.reduce((n, m) => n + (m.thinkingMs || 0), 0);
    const ups = bots.filter((m) => m.rating === "up").length;
    const stat = (value, label) => h("div", {}, h("strong", { text: String(value) }), h("small", { text: label }));
    insights.replaceChildren(
      stat(msgs.length, "messages"),
      stat(countWords(users), "your words"),
      stat(countWords(bots), "bot words"),
      stat(timed.length ? `${(timed.reduce((n, m) => n + m.elapsedMs, 0) / timed.length / 1000).toFixed(1)}s` : "–", "avg reply"),
      stat(thinkMs ? `${(thinkMs / 1000).toFixed(1)}s` : "0s", "spent thinking"),
      stat(ups, "👍 given"),
    );
    const vibe = conv ? 60 + seeded(conv.id, 40) : 0;
    vibeBar.replaceChildren(
      h("div", { class: "slop-xp-row" }, h("span", { text: "✨ Vibe score" }), h("span", { text: conv ? `${vibe}/100 · ${vibe > 90 ? "immaculate" : vibe > 75 ? "elite" : "promising"}` : "start a chat" })),
      h("div", { class: "slop-xp-bar" }, h("span", { style: `width:${vibe}%` })),
      h("small", { text: conv ? `Sentiment: ${pick(["overwhelmingly positive", "radiantly optimistic", "cautiously thrilled", "unhinged (affectionate)"])} · Topic: ${conv.title}` : "Insights appear once you start chatting." }),
    );

    const files = [];
    msgs.forEach((m, i) => { if (m.role === "user") for (const f of splitAttachments(m.content).files) files.push({ ...f, index: i }); });
    const pendingFiles = pending.map((f) => ({ ...f, index: null }));
    const allFiles = [...pendingFiles, ...files];
    filesList.replaceChildren(...(allFiles.length ? allFiles.map((f) => h("button", { type: "button", class: "slop-rb-item", onclick: () => (f.index === null ? input.focus() : scrollToMessage(f.index)) },
      f.thumb ? h("img", { src: f.thumb, alt: "", class: "slop-rb-thumb" }) : tileEl(f.kind === "image" ? "image" : f.kind === "file" ? "package" : "file-text", "small"),
      h("span", {}, h("strong", { text: f.name }), h("small", { text: f.index === null ? "ready to send" : `${f.kind} · message ${f.index + 1}` })))) : [h("p", { class: "slop-rb-note", text: "No attachments yet. Files you send show up here." })]));

    outline.replaceChildren(...(users.length ? msgs.map((m, i) => m.role !== "user" ? null : h("button", { type: "button", class: "slop-rb-item slop-rb-outline", onclick: () => scrollToMessage(i) },
      h("span", { class: "slop-rb-num", text: String(users.indexOf(m) + 1).padStart(2, "0") }),
      h("span", {}, h("strong", { text: splitAttachments(m.content).text.slice(0, 60) || `📎 ${splitAttachments(m.content).names.join(", ")}` })))).filter(Boolean) : [h("p", { class: "slop-rb-note", text: "Your prompts will appear here as a table of contents. Very enterprise." })]));

    plugins.replaceChildren(...PLUGINS.map(([icon, name, about, isOn, toggle]) => h("button", { type: "button", class: "slop-rb-item slop-plugin", role: "switch", "aria-checked": String(isOn()), onclick: () => { toggle(); renderRightbar(); } },
      tileEl(icon, "small"), h("span", {}, h("strong", { text: name }), h("small", { text: about })), h("span", { class: `slop-switch${isOn() ? " on" : ""}` }))));
  }

  let rbQueued = false;
  const queueRightbar = () => { if (rbQueued) return; rbQueued = true; requestAnimationFrame(() => { rbQueued = false; renderRightbar(); }); };
  new MutationObserver(queueRightbar).observe($("#messages"), { childList: true });
  for (const ev of ["chat:reply", "chat:title", "slop:attachments", "chat:sent"]) document.addEventListener(ev, queueRightbar);
  saveSettingsHooks.push(queueRightbar);
  renderRightbar();

  Object.assign(ACTIONS, {
    "reasoning-menu": () => { reasoningMenu.hidden = !reasoningMenu.hidden; },
    "pick-reasoning": (b) => {
      settings.reasoning = b.dataset.level;
      saveSettings();
      reasoningMenu.hidden = true;
      say(`🧠 Reasoning: ${REASONING[settings.reasoning].label}. ${REASONING[settings.reasoning].about}`);
    },
  });
  document.addEventListener("click", (e) => { if (!e.target.closest(".slop-reasoning-wrap")) reasoningMenu.hidden = true; });

  /* ===== Appearance engine ===== */
  const ACCENTS = {
    ultraviolet: { label: "Ultraviolet", colors: null, swatch: "linear-gradient(135deg,#6366f1,#8b5cf6,#d946ef,#f472b6)" },
    sunset: { label: "Sunset", colors: ["#f97316", "#ec4899", "#f43f5e", "#facc15"], swatch: "linear-gradient(135deg,#f97316,#ec4899,#f43f5e,#facc15)" },
    ocean: { label: "Ocean", colors: ["#0ea5e9", "#6366f1", "#06b6d4", "#22d3ee"], swatch: "linear-gradient(135deg,#0ea5e9,#6366f1,#06b6d4,#22d3ee)" },
    matcha: { label: "Matcha", colors: ["#22c55e", "#14b8a6", "#84cc16", "#a3e635"], swatch: "linear-gradient(135deg,#22c55e,#14b8a6,#84cc16,#a3e635)" },
    bubblegum: { label: "Bubblegum", colors: ["#f472b6", "#c084fc", "#fb7185", "#f9a8d4"], swatch: "linear-gradient(135deg,#f472b6,#c084fc,#fb7185,#f9a8d4)" },
    mono: { label: "Monochrome glaze", colors: ["#a1a1aa", "#71717a", "#d4d4d8", "#e4e4e7"], swatch: "linear-gradient(135deg,#52525b,#a1a1aa,#e4e4e7)" },
  };
  function applyAppearance() {
    const root = document.documentElement.style;
    const accent = ACCENTS[settings.accent]?.colors;
    if (accent) {
      const [a, b, c, d] = accent;
      root.setProperty("--violet", a);
      root.setProperty("--indigo", b);
      root.setProperty("--fuchsia", c);
      root.setProperty("--cyan", d);
      root.setProperty("--slop-gradient", `linear-gradient(135deg, ${b} 0%, ${a} 40%, ${c} 75%, ${d} 100%)`);
      root.setProperty("--slop-gradient-text", `linear-gradient(90deg, ${a} 0%, ${c} 45%, ${d} 100%)`);
      root.setProperty("--glow", `0 0 24px ${a}73, 0 0 60px ${c}2e`);
    } else {
      for (const prop of ["--violet", "--indigo", "--fuchsia", "--cyan", "--slop-gradient", "--slop-gradient-text", "--glow"]) root.removeProperty(prop);
    }
    const body = document.body.classList;
    body.toggle("slop-text-s", settings.textSize === "s");
    body.toggle("slop-text-l", settings.textSize === "l");
    body.toggle("slop-text-xl", settings.textSize === "xl");
    body.toggle("slop-compact", settings.density === "compact");
    body.toggle("slop-reduce-motion", settings.reduceMotion);
    body.toggle("slop-contrast", settings.highContrast);
    body.toggle("slop-no-ticker", !settings.labs.ticker);
    body.toggle("slop-no-floaters", !settings.labs.floaters);
    if (!settings.labs.popups) proof.hidden = true;
  }
  saveSettingsHooks.push(applyAppearance);
  applyAppearance();
  if (settings.labs.partyOnLoad) partyBtn.click();

  let audio;
  function playSound() {
    try {
      audio ??= new (window.AudioContext || window.webkitAudioContext)();
      const now = audio.currentTime;
      [880, 1320, 1760].forEach((freq, i) => {
        const osc = audio.createOscillator();
        const gain = audio.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.0001, now + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.12, now + i * 0.08 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + 0.25);
        osc.connect(gain).connect(audio.destination);
        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 0.3);
      });
    } catch { /* audio unavailable */ }
  }

  document.addEventListener("chat:memory", (e) => {
    const r = e.detail.result ?? {};
    if (r.added) say(`🧠 Memory updated: ${r.added}`);
    else if (r.forgot?.length) say(`🧽 Forgot ${r.forgot.length} memor${r.forgot.length === 1 ? "y" : "ies"}.`);
    if (modal?.classList.contains("slop-settings-modal") && settingsTab === "memory") renderSettingsTab();
  });

  /* ===== Settings control centre ===== */
  const PERSONA_OPTIONS = {
    "": ["✨", "Default", "The classic Glaze experience"],
    pirate: ["🏴‍☠️", "Pirate", "Arr, ye'll get answers on the high seas"],
    corporate: ["📊", "Corporate", "Let's circle back and leverage synergies"],
    shakespeare: ["🎭", "Shakespeare", "Thou shalt receive answers most poetic"],
    genz: ["💅", "Gen Z", "no cap, answers that slay fr"],
    butler: ["🎩", "Butler", "Impeccably polite, at your service"],
  };
  const EMOJI_LEVELS = ["None", "Some", "Lots", "Unhinged"];
  const AVATARS = [["donut", "Donut"], ["paintbrush-vertical", "Paintbrush"], ["sparkles", "Sparkles"], ["rocket", "Rocket"], ["cat", "Cat"], ["dog", "Dog"], ["rabbit", "Rabbit"], ["squirrel", "Squirrel"], ["panda", "Panda"], ["bird", "Bird"], ["ghost", "Ghost"], ["bot", "Bot"], ["gem", "Gem"], ["crown", "Crown"], ["flame", "Flame"]];
  const SETTINGS_TABS = [
    ["account", "user-round", "Account"],
    ["personalization", "palette", "Personalization"],
    ["memory", "brain", "Memory"],
    ["billing", "credit-card", "Billing"],
    ["appearance", "paintbrush", "Appearance"],
    ["notifications", "bell-ring", "Notifications"],
    ["accessibility", "accessibility", "Accessibility"],
    ["labs", "flask-conical", "Labs"],
    ["data", "shield-check", "Data & privacy"],
    ["shortcuts", "keyboard", "Shortcuts"],
    ["about", "info", "About"],
  ];
  let settingsTab = store.get("slopSettingsTab") || "account";
  let settingsBody = null;

  const set = (key, value, message) => { settings[key] = value; saveSettings(); if (message) say(message); };
  const field = (icon, label, hint, ...controls) => h("div", { class: "slop-field" }, tileEl(icon), h("span", {}, h("strong", { text: label }), hint ? h("small", { text: hint }) : null), ...controls);
  const toggleCtl = (checked, onChange, label) => {
    const b = h("button", { type: "button", role: "switch", class: "slop-toggle", "aria-checked": String(checked), "aria-label": label }, h("span", { class: `slop-switch${checked ? " on" : ""}` }));
    b.addEventListener("click", () => {
      const next = b.getAttribute("aria-checked") !== "true";
      b.setAttribute("aria-checked", String(next));
      b.firstChild.classList.toggle("on", next);
      onChange(next, b);
    });
    return b;
  };
  const segCtl = (options, value, onChange) => h("div", { class: "slop-seg slop-seg-inline" }, options.map(([v, label]) => h("button", { type: "button", class: v === value ? "on" : null, text: label, onclick: (e) => {
    for (const b of e.currentTarget.parentElement.children) b.classList.remove("on");
    e.currentTarget.classList.add("on");
    onChange(v);
  } })));
  const textCtl = (value, onChange, attrs = {}) => {
    const input = h("input", { type: "text", value, ...attrs });
    input.addEventListener("change", () => onChange(input.value.trim()));
    return input;
  };
  const areaCtl = (value, max, placeholder, onChange) => {
    const area = h("textarea", { maxlength: String(max), placeholder, rows: "4" });
    area.value = value;
    const count = h("small", { class: "slop-count", text: `${value.length}/${max}` });
    area.addEventListener("input", () => { count.textContent = `${area.value.length}/${max}`; });
    area.addEventListener("change", () => onChange(area.value.trim()));
    return h("div", { class: "slop-area" }, area, count);
  };
  const heading = (kicker, title, blurb) => h("div", { class: "slop-tab-head" }, eyebrow(kicker), h("h3", { text: title }), blurb ? h("p", { text: blurb }) : null);
  const formatBytes = (n) => (n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1048576).toFixed(2)} MB`);
  const localBytes = () => { let n = 0; try { for (const k of Object.keys(localStorage)) if (k.startsWith("slop")) n += (localStorage.getItem(k) || "").length + k.length; } catch { /* storage unavailable */ } return n; };

  function invoices() {
    let list = store.json("slopInvoices", null);
    if (!list) {
      const now = new Date();
      list = [0, 1, 2].map((i) => {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        return { id: `INV-${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}-0001`, date: d.toISOString(), item: "Glaze Free plan", amount: 0 };
      });
      store.set("slopInvoices", JSON.stringify(list));
    }
    return list;
  }
  function addInvoice(item) {
    const list = invoices();
    const d = new Date();
    list.unshift({ id: `INV-${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}-${String(list.length + 1).padStart(4, "0")}`, date: d.toISOString(), item, amount: 0 });
    store.set("slopInvoices", JSON.stringify(list.slice(0, 24)));
  }
  function receipt(inv) {
    const lines = [
      "GLAZE, INC. (NOT INCORPORATED) · RECEIPT",
      "=".repeat(44),
      `Invoice:      ${inv.id}`,
      `Date:         ${new Date(inv.date).toLocaleDateString()}`,
      `Billed to:    ${settings.name || "A valued creator"}`,
      settings.taxId ? `Tax ID:       ${settings.taxId}` : null,
      "-".repeat(44),
      `${inv.item.padEnd(32)}$0.00`,
      `${"Sparkles (unlimited)".padEnd(32)}$0.00`,
      `${"Vibes surcharge".padEnd(32)}$0.00`,
      `${"Discount (100%)".padEnd(31)}-$0.00`,
      "-".repeat(44),
      `${"TOTAL".padEnd(32)}$0.00`,
      "",
      "Paid with: VibeCard •••• 0000",
      "Thank you for your business. There was no business.",
    ].filter((l) => l !== null);
    download(`${inv.id}.txt`, "text/plain", lines.join("\n"));
  }

  const TAB_RENDERERS = {
    account() {
      const first = [...state.conversations].sort((a, b) => a.createdAt.localeCompare(b.createdAt))[0];
      return [
        heading("👤 ACCOUNT · THIS IS YOU, BUT DIGITAL", "Account", "Your profile lives in this browser. No sign-up, no password, no problem."),
        h("div", { class: "slop-avatar-picker" }, AVATARS.map(([icon, label]) => {
          const b = h("button", { type: "button", class: (avatarIcon() || "donut") === icon ? "on" : null, "aria-label": `${label} avatar`, title: label, onclick: (e) => {
            for (const other of e.currentTarget.parentElement.children) other.classList.remove("on");
            e.currentTarget.classList.add("on");
            set("avatar", icon);
          } });
          b.innerHTML = ic(icon);
          return b;
        })),
        field("user-round", "Display name", "Used in greetings, exports and receipts", textCtl(settings.name, (v) => set("name", v.slice(0, 40), v ? `👋 Hi, ${v}!` : "Name cleared."), { maxlength: "40", placeholder: "So the bot can greet you" })),
        field("building-2", "Workspace name", "Shown in the sidebar card", textCtl(settings.workspace, (v) => set("workspace", v.slice(0, 40)), { maxlength: "40", placeholder: "Personal Vibes" })),
        field("languages", "Language", "More languages coming soon™", h("select", { onchange: (e) => set("language", e.target.value, "🌍 Language updated. Everything is still in English.") },
          [["en-slop", "English (Glazed) 🍩"], ["en-us", "English (US)"], ["en-gb", "English (UK, slightly posher)"], ["en-corp", "English (Corporate)"], ["en-pirate", "English (Pirate) 🏴‍☠️"]].map(([v, t]) => h("option", { value: v, text: t, selected: v === settings.language })))),
        field("calendar-heart", "Member since", first ? `Your first chat: “${first.title}”` : "Start a chat to make it official", h("strong", { class: "slop-value", text: first ? new Date(first.createdAt).toLocaleDateString() : "Today ✨" })),
        field("crown", "Plan", isPro() ? "Pro ✨ · thank you for your $0" : "Free · upgrade for a shinier badge", button(isPro() ? "Manage plan" : "Get Pro ✨", openPro)),
      ];
    },
    personalization() {
      return [
        heading("🎨 PERSONALIZATION · MAKE IT YOURS", "Personalization", "Shape how Glaze talks to you. Changes apply to your next message."),
        h("div", { class: "slop-persona-grid" }, Object.entries(PERSONA_OPTIONS).map(([k, [emoji, label, about]]) => h("button", { type: "button", class: `slop-persona${settings.persona === k ? " on" : ""}`, onclick: (e) => {
          for (const b of e.currentTarget.parentElement.children) b.classList.remove("on");
          e.currentTarget.classList.add("on");
          set("persona", k, `${emoji} Persona: ${label}`);
        } }, h("span", { class: "slop-persona-emoji", text: emoji }), h("strong", { text: label }), h("small", { text: about })))),
        field("message-square-quote", "Reply style", "Used when the Default persona is on", h("select", { onchange: (e) => set("style", e.target.value) }, Object.entries(STYLES).map(([k, st]) => h("option", { value: k, text: `${st.label} – ${st.about}`, selected: k === settings.style })))),
        field("brain-circuit", "Reasoning level", "How long the bot thinks before answering", h("select", { onchange: (e) => set("reasoning", e.target.value) }, Object.entries(REASONING).map(([k, r]) => h("option", { value: k, text: `${r.label} – ${r.about}`, selected: k === settings.reasoning })))),
        field("smile-plus", "Icon density", "From monk mode to maximum sparkle", segCtl(EMOJI_LEVELS.map((l, i) => [i, l]), settings.emoji, (v) => set("emoji", v))),
        field("message-circle-question", "Always ask a follow-up", "Ends every reply with a question, for engagement™", toggleCtl(settings.askBack, (v) => set("askBack", v), "Always ask a follow-up")),
        field("signature", "Sign-off", "Added to the end of every reply", textCtl(settings.signoff, (v) => set("signoff", v.slice(0, 60)), { maxlength: "60", placeholder: "e.g. Your pal, Glaze 💅" })),
        h("div", { class: "slop-field slop-field-stack" }, tileEl("notebook-pen"), h("span", {}, h("strong", { text: "Custom instructions: about you" }), h("small", { text: "What should Glaze know about you? It considers this while reasoning." })),
          areaCtl(settings.about, 500, "I'm a designer in Tokyo who loves cats and gradients…", (v) => set("about", v, "📝 Saved."))),
        h("div", { class: "slop-field slop-field-stack" }, tileEl("wand-sparkles"), h("span", {}, h("strong", { text: "Custom instructions: how to respond" }), h("small", { text: "Tip: say “be concise” to skip the takeaways and tips." })),
          areaCtl(settings.instructions, 500, "Be concise. Use bullet points. Never stop slaying.", (v) => set("instructions", v, "📝 Saved."))),
      ];
    },
    memory() {
      const list = h("div", { class: "slop-memory-list" }, h("p", { class: "slop-rb-note", text: "Loading memories…" }));
      const addInput = h("input", { type: "text", maxlength: "300", placeholder: "e.g. I prefer metric units" });
      const load = async () => {
        try {
          const items = await api("/api/memory");
          list.replaceChildren(...(items.length ? items.map((m) => h("div", { class: "slop-memory" },
            h("span", { class: "slop-memory-dot" }),
            h("span", {}, h("strong", { text: m.text }), h("small", { text: `${m.source === "settings" ? "Added in Settings" : "Learned in chat"} · ${relativeTime(m.createdAt)}` })),
            h("button", { type: "button", class: "slop-memory-del", "aria-label": `Forget ${m.text}`, text: "×", onclick: async () => { await api(`/api/memory/${m.id}`, { method: "DELETE" }); say("🧽 Forgotten."); load(); } }))) : [h("p", { class: "slop-rb-note", text: "Nothing yet. Say “Remember that …” in any chat, or add something below." })]));
        } catch (err) { list.replaceChildren(h("p", { class: "slop-rb-note", text: err.message })); }
      };
      load();
      const add = async () => {
        const text = addInput.value.trim();
        if (!text) return;
        await api("/api/memory", { method: "POST", body: { text } });
        addInput.value = "";
        say("🧠 Memory added.");
        load();
      };
      addInput.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); add(); } });
      return [
        heading("🧠 MEMORY · I NEVER FORGET (UNLESS YOU ASK)", "Memory", "Glaze remembers things across all your chats. Memories are stored on this computer in data/memory.json."),
        field("brain", "Use memory", "Remember things you tell me, and use them in every chat", toggleCtl(settings.memory, (v) => set("memory", v, v ? "🧠 Memory on." : "🧠 Memory off. I won't learn or recall anything."), "Use memory")),
        h("div", { class: "slop-tip-box" }, h("strong", { text: "💡 How it works" }), list_(["Say “Remember that I love cats” to add a memory", "Say “My name is …” or “I like …” and I'll quietly note it", "Ask “What do you remember about me?” to see them", "Say “Forget cats” to remove matching memories"])),
        h("div", { class: "slop-memory-add" }, addInput, button("➕ Add memory", add, "slop-chip slop-chip-hot")),
        list,
        h("div", { class: "slop-modal-actions" }, button("🗑️ Clear all memories", async () => {
          if (!confirm("Forget everything Glaze remembers about you?")) return;
          await api("/api/memory", { method: "DELETE" });
          say("🧽 All memories cleared. Who are you again?");
          load();
        }, "slop-chip slop-danger")),
      ];
    },
    billing() {
      const usage = h("div", { class: "slop-usage" }, h("p", { class: "slop-rb-note", text: "Calculating usage…" }));
      refreshStats().then((data) => {
        if (!data) return;
        const meter = (label, value, cap, note) => h("div", { class: "slop-meter" },
          h("div", { class: "slop-xp-row" }, h("span", { text: label }), h("span", { text: `${value.toLocaleString()} / ${cap}` })),
          h("div", { class: "slop-xp-bar" }, h("span", { style: `width:${Math.min(100, 4 + value / 10)}%` })),
          h("small", { text: note }));
        usage.replaceChildren(
          meter("💬 Messages", data.messages, "∞", "Unlimited. We checked."),
          meter("🧠 Reasoning seconds", Math.round((data.avgReplyMs ?? 0) / 1000 * data.replies), "∞", "Thinking is free. Overthinking is also free."),
          meter("🗂️ Storage", Math.round(data.storageBytes / 1024), "∞ KB", `${formatBytes(data.storageBytes)} of chats and memories on this computer.`),
        );
      });
      const credits = h("strong", { class: "slop-value", text: `${(settings.credits || 0).toLocaleString()} ✨` });
      const limitLabel = h("strong", { class: "slop-value", text: `$${settings.spendingLimit}` });
      const limit = h("input", { type: "range", min: "0", max: "1000", step: "50", value: String(settings.spendingLimit) });
      limit.addEventListener("input", () => { limitLabel.textContent = `$${limit.value}`; });
      limit.addEventListener("change", () => set("spendingLimit", Number(limit.value), `💸 Monthly limit set to $${limit.value}. You'll spend $0.`));
      const rows = invoices().map((inv) => h("tr", {},
        h("td", { text: new Date(inv.date).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }) }),
        h("td", { text: inv.item }), h("td", { text: "$0.00" }), h("td", {}, h("span", { class: "slop-paid", text: "PAID" })),
        h("td", {}, h("button", { type: "button", class: "slop-link", text: "Receipt ⬇", onclick: () => receipt(inv) }))));
      return [
        heading("💳 BILLING · TRANSPARENT PRICING ($0)", "Billing", "Every plan costs nothing. We still made a billing page, because that's what serious apps do."),
        h("div", { class: "slop-billing-plan" },
          h("div", {}, eyebrow(isPro() ? "👑 CURRENT PLAN" : "🆓 CURRENT PLAN"), h("strong", { text: isPro() ? "Glaze Pro" : "Glaze Free" }), h("small", { text: `$0.00 / month · renews ${new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1).toLocaleDateString()} · forever` })),
          button(isPro() ? "Manage plan" : "Upgrade to Pro ✨", openPro, "slop-chip slop-chip-hot")),
        usage,
        field("coins", "Glaze credits", "Spend them on nothing. They never expire.", credits, button("➕ Buy 1,000 ($0)", (e) => {
          set("credits", (settings.credits || 0) + 1000);
          credits.textContent = `${settings.credits.toLocaleString()} ✨`;
          addInvoice("1,000 Glaze credits");
          confetti(e.currentTarget);
          say("💰 1,000 credits added. Your card was charged $0.00.");
        })),
        field("credit-card", "Payment method", "💅 VibeCard •••• 0000 · expires 12/99", button("Update", () => say("💳 Your VibeCard is already perfect. No changes needed."))),
        field("gauge", "Monthly spending limit", "Get alerted before you overspend $0", limit, limitLabel),
        field("receipt", "Tax ID", "Printed on your receipts", textCtl(settings.taxId, (v) => set("taxId", v.slice(0, 30), "🧾 Tax ID saved."), { maxlength: "30", placeholder: "Optional" })),
        h("div", { class: "slop-tab-sub" }, eyebrow("🧾 INVOICES · ALL PAID · ALL $0.00")),
        h("table", { class: "slop-invoices" }, h("thead", {}, h("tr", {}, ["Date", "Item", "Amount", "Status", ""].map((t) => h("th", { text: t })))), h("tbody", {}, rows)),
      ];
    },
    appearance() {
      return [
        heading("🖌️ APPEARANCE · CHOOSE YOUR AESTHETIC", "Appearance", "Repaint the entire app. Gradients included at no extra cost."),
        h("div", { class: "slop-accent-grid" }, Object.entries(ACCENTS).map(([k, a]) => h("button", { type: "button", class: `slop-accent${settings.accent === k ? " on" : ""}`, onclick: (e) => {
          for (const b of e.currentTarget.parentElement.children) b.classList.remove("on");
          e.currentTarget.classList.add("on");
          set("accent", k, `🎨 ${a.label} applied.`);
        } }, h("span", { class: "slop-accent-swatch", style: `background:${a.swatch}` }), h("strong", { text: a.label })))),
        field("type", "Text size", "Applies to messages", segCtl([["s", "S"], ["m", "M"], ["l", "L"], ["xl", "XL"]], settings.textSize, (v) => set("textSize", v))),
        field("rows-3", "Density", "How much breathing room everything gets", segCtl([["comfy", "Comfy"], ["compact", "Compact"]], settings.density, (v) => set("density", v))),
        field("contrast", "High contrast", "Solid surfaces instead of glass", toggleCtl(settings.highContrast, (v) => set("highContrast", v), "High contrast")),
        field("party-popper", "Party mode", "Right now, for this session", toggleCtl(document.body.classList.contains("slop-party"), () => partyBtn.click(), "Party mode")),
      ];
    },
    notifications() {
      const desk = toggleCtl(settings.desktopNotifs && "Notification" in window && Notification.permission === "granted", async (v, b) => {
        if (!v) return set("desktopNotifs", false);
        if (!("Notification" in window)) { b.click(); return say("🔔 This browser doesn't support desktop notifications."); }
        const permission = await Notification.requestPermission();
        if (permission !== "granted") { b.setAttribute("aria-checked", "false"); b.firstChild.classList.remove("on"); say("🔔 Notifications are blocked for this site in your browser settings."); return set("desktopNotifs", false); }
        set("desktopNotifs", true, "🔔 Desktop notifications on.");
      }, "Desktop notifications");
      const cat = (key, label, hint, icon) => field(icon, label, hint, toggleCtl(settings.notifyCats[key] !== false, (v) => { settings.notifyCats[key] = v; saveSettings(); }, label));
      return [
        heading("🔔 NOTIFICATIONS · STAY IN THE LOOP", "Notifications", "Choose what rings the bell. The bell itself cannot be removed. It has tenure."),
        field("monitor", "Desktop notifications", "When a reply finishes while this tab is hidden", desk),
        field("volume-2", "Sound", "A little chime when a reply arrives", toggleCtl(settings.sound, (v) => { set("sound", v); if (v) playSound(); }, "Sound"), button("▶ Test", playSound)),
        cat("replies", "Replies", "Background replies and failures", "message-circle"),
        cat("achievements", "Achievements", "Milestones and first 👍", "trophy"),
        cat("system", "Server status", "When the server goes down or comes back", "activity"),
        h("div", { class: "slop-modal-actions" }, button("🔔 Send a test notification", () => { notify("🧪 This is a test notification. It worked! 💅"); say("🔔 Check the bell."); })),
      ];
    },
    accessibility() {
      return [
        heading("♿ ACCESSIBILITY · GLAZE FOR EVERYONE", "Accessibility", "Turn down the chaos without losing the vibe."),
        field("pause", "Reduce motion", prefersReduced ? "Your system already asks for reduced motion" : "Stops confetti, wiggles, shimmer and the ticker scroll", toggleCtl(settings.reduceMotion, (v) => set("reduceMotion", v), "Reduce motion")),
        field("contrast", "High contrast", "Solid surfaces, stronger borders", toggleCtl(settings.highContrast, (v) => set("highContrast", v), "High contrast")),
        field("type", "Larger text", "Bumps message text to L", toggleCtl(settings.textSize === "l" || settings.textSize === "xl", (v) => set("textSize", v ? "l" : "m"), "Larger text")),
        field("message-square-off", "Fewer interruptions", "No simulated pop-ups or idle nudges", toggleCtl(!settings.labs.popups, (v) => { settings.labs.popups = !v; saveSettings(); }, "Fewer interruptions")),
        field("mouse-pointer-2", "Cursor sparkles", "The sparkle trail that follows your pointer", toggleCtl(settings.labs.trail, (v) => { settings.labs.trail = v; saveSettings(); }, "Cursor sparkles")),
      ];
    },
    labs() {
      const lab = (key, icon, label, hint) => field(icon, label, hint, toggleCtl(settings.labs[key], (v) => { settings.labs[key] = v; saveSettings(); }, label));
      return [
        heading("🧪 LABS · EXPERIMENTAL GLAZE · MAY CONTAIN NUTS", "Labs", "Early access to features that are definitely ready."),
        lab("trail", "mouse-pointer-2", "Cursor sparkle trail", "Sparkly icons follow your pointer around"),
        lab("ticker", "radio", "Live news ticker", "Breaking glaze, scrolling under the top bar"),
        lab("floaters", "sparkles", "Floating hero icons", "Drifting sparkles on the home screen"),
        lab("heroWords", "repeat", "Rotating hero word", "“How can I help you today / create / vibe…”"),
        lab("popups", "megaphone", "Simulated social proof", "“Someone in Tokyo just…” pop-ups and idle nudges"),
        lab("partyOnLoad", "party-popper", "Party mode on launch", "Start every session at maximum hue-rotation"),
        field("globe", "Web search", "Look things up on Wikipedia", toggleCtl(settings.webSearch, (v) => set("webSearch", v), "Web search")),
      ];
    },
    data() {
      const usage = h("strong", { class: "slop-value", text: "…" });
      refreshStats().then((d) => { if (d) usage.textContent = `${formatBytes(d.storageBytes)} + ${formatBytes(localBytes())} in browser`; });
      return [
        heading("🔒 DATA & PRIVACY · YOUR DATA, YOUR RULES", "Data & privacy", "Everything stays on this computer, apart from Wikipedia lookups when web search is on."),
        field("hard-drive", "Storage used", "Chats and memories on disk, settings in the browser", usage),
        field("heart-handshake", "Improve the model for everyone", "There is no model. This switch is purely emotional.", toggleCtl(settings.improveModel, (v) => set("improveModel", v, v ? "💜 Thank you for your emotional support." : "😢 The model understands. (There is no model.)"), "Improve the model")),
        field("brain", "Memory", `${settings.memory ? "On" : "Off"} · manage what Glaze remembers`, button("Open Memory", () => switchTab("memory"))),
        field("download", "Export everything", "All chats as one JSON file", button("⬇️ Export all", exportAll)),
        field("trash-2", "Delete all chats", "Permanently removes every conversation", button("🗑️ Delete all", deleteAll, "slop-chip slop-danger")),
        field("rotate-ccw", "Reset tips & cards", "Bring back the banner, cookie card and welcome notifications", button("↺ Reset", () => { for (const k of ["slopBanner", "slopCookies", "slopNotifs", "slopWelcomed", "slopReplyCount", "slopFirstUp"]) store.remove(k); location.reload(); })),
        field("bomb", "Reset all settings", "Back to factory glaze. Chats and memories are kept.", button("Reset settings", () => { if (!confirm("Reset every setting to its default?")) return; store.remove("slopSettings"); store.remove("slopSettingsTab"); location.reload(); }, "slop-chip slop-danger")),
      ];
    },
    shortcuts() {
      const keys = [["⌘ K", "Search chats and commands"], ["⌘ ⇧ O", "New chat"], ["↵", "Send message"], ["⇧ ↵", "New line"], ["Esc", "Close menus and dialogs"], ["⌘ V", "Paste files to attach them"], ["↑ ↓", "Move through search results"]];
      return [
        heading("⌨️ SHORTCUTS · FOR POWER USERS (YOU)", "Keyboard shortcuts", "On Windows and Linux, use Ctrl instead of ⌘."),
        h("div", { class: "slop-keys" }, keys.map(([k, d]) => h("div", { class: "slop-key-row" }, h("span", {}, k.split(" ").map((x) => h("kbd", { text: x }))), h("span", { text: d })))),
      ];
    },
    about() {
      const check = button("🔄 Check for updates", async (e) => {
        const b = e.currentTarget;
        b.disabled = true;
        b.textContent = "⏳ Checking with the cloud…";
        await new Promise((r) => setTimeout(r, 1400));
        b.textContent = "✅ You're on the latest glaze";
        confetti(b);
      });
      const credits = [["marked", "MIT", "Markdown rendering"], ["DOMPurify", "Apache-2.0 / MPL-2.0", "Keeps HTML safe"], ["highlight.js", "BSD-3-Clause", "Code highlighting"], ["Lucide", "ISC", "Icons"], ["Inter, Space Grotesk, Plus Jakarta Sans, JetBrains Mono, Instrument Serif", "OFL-1.1", "Fonts"], ["Wikipedia", "CC BY-SA 4.0", "Web search summaries"]];
      return [
        heading("ℹ️ ABOUT · THE STORY SO FAR", "About Glaze", "A ChatGPT-style chat app with an offline rule-based bot and an unreasonable number of sparkles."),
        h("div", { class: "slop-about-grid" }, [["Version", "4.0.0-ultra-turbo-max"], ["Build", "💅 slop-" + new Date().toISOString().slice(0, 10)], ["Engine", `${RULE_COUNT_LABEL} regular expressions`], ["Made with", "💜 and if-statements"]].map(([k, v]) => h("div", {}, h("small", { text: k }), h("strong", { text: v })))),
        h("div", { class: "slop-modal-actions" }, check, button("🆕 Changelog", () => openPage("changelog")), button("📜 Terms", () => openPage("terms")), button("🔒 Privacy", () => openPage("privacy"))),
        h("div", { class: "slop-tab-sub" }, eyebrow("💝 OPEN-SOURCE CREDITS · STANDING ON THE SHOULDERS OF GIANTS")),
        h("div", { class: "slop-credits" }, credits.map(([n, l, d]) => h("div", {}, h("strong", { text: n }), h("small", { text: `${d} · ${l}` })))),
      ];
    },
  };
  let RULE_COUNT_LABEL = "19";
  refreshStats().then((d) => { if (d?.rules) RULE_COUNT_LABEL = String(d.rules); });
  const list_ = (items) => h("ul", { class: "slop-list" }, items.map((t) => h("li", { text: t })));

  function renderSettingsTab() {
    if (!settingsBody) return;
    settingsBody.replaceChildren(...TAB_RENDERERS[settingsTab]());
    settingsBody.scrollTop = 0;
  }
  function switchTab(tab) {
    settingsTab = tab;
    store.set("slopSettingsTab", tab);
    for (const b of modal?.querySelectorAll(".slop-settings-tab") ?? []) {
      b.classList.toggle("on", b.dataset.tab === tab);
      b.setAttribute("aria-selected", String(b.dataset.tab === tab));
    }
    renderSettingsTab();
  }
  function openSettingsPanel(tab) {
    if (tab && TAB_RENDERERS[tab]) settingsTab = tab;
    if (!TAB_RENDERERS[settingsTab]) settingsTab = "account";
    settingsBody = h("div", { class: "slop-settings-body", role: "tabpanel" });
    const nav = h("nav", { class: "slop-settings-nav", role: "tablist", "aria-label": "Settings sections" },
      SETTINGS_TABS.map(([key, icon, label]) => h("button", { type: "button", role: "tab", class: `slop-settings-tab${key === settingsTab ? " on" : ""}`, "data-tab": key, "aria-selected": String(key === settingsTab), onclick: () => switchTab(key) },
        tileEl(icon, "small"), h("span", { text: label }), key === "memory" ? h("span", { class: "slop-pill", text: "NEW" }) : key === "labs" ? h("span", { class: "slop-pill slop-pill-beta", text: "BETA" }) : null)));
    const dialog = openModal({ icon: "settings-2", kicker: "⚙️ SETTINGS · CONTROL CENTRE · 11 SECTIONS OF PURE CONFIGURABILITY", heading: "Settings", wide: true, body: h("div", { class: "slop-settings" }, nav, settingsBody), onClose: () => { settingsBody = null; } });
    dialog.classList.add("slop-settings-modal");
    renderSettingsTab();
  }

  syncChrome();
  updateCounter();
})();
