(() => {
  const GROUPS = {
    "paintbrush-vertical": "💅",
    donut: "🍩",
    sparkles: "✨ 🌟 💫 🎇 🎆",
    sparkle: "❇ ✳ ✴ 🆒",
    brain: "🧠",
    paperclip: "📎 🖇 🧷",
    globe: "🌐",
    earth: "🌍 🌎 🌏",
    bell: "🔔",
    "bell-off": "🔕",
    "concierge-bell": "🛎",
    "thumbs-up": "👍",
    "thumbs-down": "👎",
    lightbulb: "💡",
    settings: "⚙",
    rocket: "🚀",
    star: "⭐ 🌠",
    mic: "🎙 🎤",
    trophy: "🏆 ⚽ 🏀 🏈 ⚾ 🎾",
    medal: "🥇 🥈 🥉 🏅 🎖",
    lock: "🔒 🔐 🤐",
    "lock-open": "🔓",
    flame: "🔥 😈 👿",
    "message-circle": "💬 💭 🗨",
    "message-square": "🗯",
    heart: "❤ 🧡 💛 💚 💙 💜 🖤 🤍 🤎 💖 💗 💓 💞 💕 💘 ❣ 😍 🥰 😘 😻",
    "heart-crack": "💔",
    "heart-handshake": "💝 🤗",
    "circle-check": "✅ 🆗 👌",
    check: "✔",
    "square-check": "☑",
    hand: "👋 🖐 ✋ 🤚 🙋 🫡 👏",
    "hand-metal": "🤘 🙌",
    "hand-heart": "🙏 🫶",
    "hand-fist": "👊 ✊ 🤛 🤜",
    handshake: "🤝",
    pointer: "👆 ☝ 👉 👈 👇",
    "biceps-flexed": "💪",
    zap: "⚡ 💥",
    crown: "👑",
    "pen-line": "✍ 🖊",
    pencil: "✏",
    "pen-tool": "✒ 🖋",
    image: "🖼 🏞",
    sunrise: "🌄 🌅",
    "notebook-pen": "📝",
    notebook: "🗒 📓 📔 📒",
    download: "⬇ 📥",
    upload: "⬆ 📤",
    "trash-2": "🗑 💩",
    "scroll-text": "📜",
    "wand-sparkles": "🦄 🪄",
    eraser: "🧽",
    skull: "🏴‍☠ 💀 ☠",
    bot: "🤖",
    "party-popper": "🎉 🎊 🥳 🎈",
    radio: "🔴 📻",
    package: "📦",
    "volume-2": "🔊",
    "volume-1": "🔉",
    volume: "🔈",
    "volume-x": "🔇 🤫",
    cookie: "🍪",
    link: "🔗",
    sprout: "🌱 🌿",
    shell: "🐙 🐚",
    squirrel: "🦊 🐿",
    turtle: "🐸 🐢",
    panda: "🐼",
    worm: "🐍",
    "flask-conical": "🧪 ⚗",
    rainbow: "🌈",
    "badge-check": "💯",
    "chart-column": "📊",
    "trending-up": "📈 🔝",
    "trending-down": "📉",
    "hand-platter": "🎩",
    utensils: "🍽 🍴",
    "circle-dot": "🟢 🔵 🟣 🟡 🟠 🟤 ⚪ ⚫ 🔘 ⏺",
    "folder-open": "🗂 📂",
    folder: "📁",
    "alarm-clock": "⏰",
    "clipboard-list": "📋",
    "badge-plus": "🆕",
    newspaper: "📰 🗞",
    target: "🎯",
    accessibility: "♿",
    calculator: "🧮",
    repeat: "🔁 🔂",
    pin: "📌",
    "map-pin": "📍",
    coffee: "☕ 🍵 🫖",
    "cloud-sun": "🌤 ⛅ 🌥",
    sun: "☀ 🌞",
    "disc-3": "🪩 💿 📀",
    dices: "🎰 🎲",
    frown: "🥺 😢 😭 😞 😔 😟 😕 🙁 ☹ 😣 😖 😫 😩 😥 😓 😱 😨 😰 🤦",
    drama: "🎭 🤡",
    "user-round": "👤 🧑 👨 👩 🧒 👦 👧 👴 👵 🧓",
    users: "👥 👪",
    palette: "🎨",
    plus: "➕",
    minus: "➖",
    "credit-card": "💳",
    coins: "💰 🪙",
    receipt: "🧾",
    "circle-help": "🤔 ❓ ❔ 🤷",
    search: "🔍 🔎 🧐",
    "triangle-alert": "⚠ 🚧",
    "circle-alert": "❗ ❕ ‼ ⁉",
    "satellite-dish": "📡",
    "briefcase-business": "💼",
    "library-big": "📚",
    shield: "🛡 👮",
    flag: "🇪🇺 🏁 🚩 🏳 🏴 🎌",
    laptop: "🧑‍💻 👨‍💻 👩‍💻 💻",
    laugh: "😂 🤣 😆 😅 😁 😄 😜 😝 😛 😋 🤪 😹",
    smile: "😀 😃 😊 🙂 ☺ 😇 😉 😌 🙃 😏 🤭 😺 😸",
    "clock-3": "🕒",
    clock: "🕐 🕑 🕓 🕔 🕕 🕖 🕗 🕘 🕙 🕚 🕛",
    bird: "🦅 🦜 🐦 🕊 🐧 🦉",
    "book-open": "📖 📗 📘 📙 📕",
    bookmark: "🔖",
    orbit: "🔮 🪐",
    "smile-plus": "🤩",
    tornado: "🌪",
    bomb: "🤯 💣",
    eye: "👀 👁",
    compass: "🧭",
    plug: "🔌",
    ticket: "🎟 🎫",
    ghost: "👾 👻 👽",
    cherry: "🍓 🍒",
    banknote: "💸 💵 💴 💶 💷",
    gift: "🆓 🎁",
    paintbrush: "🖌",
    keyboard: "⌨",
    "refresh-cw": "🔄 🔃",
    hourglass: "⏳ ⌛",
    info: "ℹ 💁",
    map: "🗺",
    mail: "✉ 📧 📨 📩 💌",
    square: "⬛ ⬜ ⏹ 🟥 🟦 🟩 🟨 🟧 🟪 🟫",
    "person-standing": "🧍 🧘",
    moon: "🌙 🌚 🌛 🌜 💤 😴 😪 🥱",
    "key-round": "🔑 🗝",
    puzzle: "🧩",
    anchor: "⚓",
    calendar: "📅 📆",
    "calendar-days": "🗓",
    feather: "🪶",
    rose: "🌹",
    flower: "🌷 🌸 🌺 💐 🌼 🦋",
    "flower-2": "🌻",
    "paw-print": "🐻 🐾 🦁 🐯 🐮 🐷 🐨 🐵 🐒",
    cat: "🐱 🐈 😼 😽 🙀 😿 😾",
    dog: "🐶 🐕 🐩",
    rabbit: "🐰 🐇",
    fish: "🐟 🐠 🐡 🐳 🐋 🐬 🦈",
    bug: "🐛 🐞 🐜 🐝 🦗 🕷",
    snail: "🐌",
    rat: "🐭 🐀 🐁",
    leaf: "🍃 🍂 🍁",
    clover: "🍀 ☘",
    "tree-pine": "🌲 🎄",
    "tree-palm": "🌴",
    "tree-deciduous": "🌳",
    waves: "🌊",
    mountain: "⛰ 🌋",
    "mountain-snow": "🏔",
    house: "🏠 🏡",
    "building-2": "🏢 🏬 🏙",
    car: "🚗 🚙 🚕",
    bus: "🚌",
    bike: "🚲",
    plane: "✈ 🛫 🛬",
    ship: "🚢 ⛴",
    sailboat: "⛵",
    "train-front": "🚂 🚆 🚄",
    smartphone: "📱 📲",
    monitor: "🖥",
    watch: "⌚",
    camera: "📷 📸",
    video: "🎥 📹",
    tv: "📺",
    music: "🎵 🎶 💃 🕺",
    headphones: "🎧",
    "gamepad-2": "🎮 🕹",
    gem: "💎",
    droplets: "💦",
    droplet: "💧",
    cloud: "☁",
    "cloud-rain": "🌧",
    "cloud-lightning": "🌩 ⛈",
    snowflake: "❄ ⛄ ☃",
    umbrella: "☂ ☔",
    wrench: "🔧 🛠",
    hammer: "🔨 ⚒",
    "file-text": "📄 📃 📑",
    phone: "📞 ☎",
    megaphone: "📢 📣",
    x: "❌ ✖ ❎",
    ban: "🚫 ⛔",
    siren: "🚨",
    recycle: "♻",
    "dollar-sign": "💲",
    hash: "🔢 #⃣",
    "arrow-right": "➡ 🔜",
    "arrow-left": "⬅ 🔙",
    play: "▶",
    pause: "⏸",
    timer: "⏱ ⏲",
    ruler: "📏 📐",
    scissors: "✂",
    microscope: "🔬",
    telescope: "🔭",
    pill: "💊",
    syringe: "💉",
    dna: "🧬",
    magnet: "🧲",
    tag: "🏷",
    "shopping-cart": "🛒",
    "shopping-bag": "🛍",
    cake: "🎂",
    "cake-slice": "🍰 🧁",
    candy: "🍬 🍫",
    lollipop: "🍭",
    popcorn: "🍿",
    wine: "🍷 🥂",
    beer: "🍺 🍻",
    martini: "🍸 🍹",
    "cup-soda": "🥤",
    apple: "🍎 🍏",
    banana: "🍌",
    grape: "🍇",
    citrus: "🍊 🍋",
    carrot: "🥕",
    "egg-fried": "🍳",
    egg: "🥚",
    drumstick: "🍗",
    beef: "🥩",
    sandwich: "🥪 🍔 🌭",
    salad: "🥗",
    soup: "🍜 🍲",
    pizza: "🍕",
    croissant: "🥐",
    "ice-cream-cone": "🍦 🍨",
    thermometer: "🤒 🤕 🤢 🤮 🤧 😷 🌡",
    angry: "😤 😡 😠 🤬",
    meh: "😐 😑 😶 🙄 😬 😮 😯 😲 😳 🫠",
    glasses: "😎 🤓 👓 🕶",
    baby: "👶",
    "hard-hat": "👷",
    footprints: "🏃 🚶 👣",
    "badge-dollar-sign": "🤑",
    "graduation-cap": "🎓",
    school: "🏫",
    hospital: "🏥",
    landmark: "🏛 🗽",
    tent: "⛺",
    swords: "⚔ 🗡",
    shirt: "👕 👔",
  };

  const TEXT_STYLE = "❤☺✔✖⬇⬆⬅➡▶◀⏱⏲⏹⏸⏺☀☁☂☃☎✉✏✂✈❄";
  const PATTERN = String.raw`\p{RI}\p{RI}|(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}️|[${TEXT_STYLE}])(?:️|[\u{1F3FB}-\u{1F3FF}])*(?:‍\p{Extended_Pictographic}️?[\u{1F3FB}-\u{1F3FF}]?)*|[0-9#*]️?⃣`;
  const EMOJI = new RegExp(PATTERN, "gu");
  const HAS_EMOJI = new RegExp(PATTERN, "u");
  const keyOf = (emoji) => emoji.replace(/[️\u{1F3FB}-\u{1F3FF}]/gu, "");

  const MAP = new Map();
  for (const [icon, list] of Object.entries(GROUPS)) for (const emoji of list.split(" ")) MAP.set(keyOf(emoji), icon);

  const inRange = (cp, ...ranges) => ranges.some(([a, b]) => cp >= a && cp <= b);
  function fallback(cp) {
    if (inRange(cp, [0x1f1e6, 0x1f1ff])) return "flag";
    if (inRange(cp, [0x1f600, 0x1f64f], [0x1f910, 0x1f92f], [0x1f970, 0x1f97f], [0x1fae0, 0x1faef])) return "smile";
    if (inRange(cp, [0x1f400, 0x1f43f], [0x1f980, 0x1f9af])) return "paw-print";
    if (inRange(cp, [0x1f32d, 0x1f37f], [0x1f950, 0x1f96f], [0x1fad0, 0x1fadf])) return "utensils";
    if (inRange(cp, [0x1f330, 0x1f344])) return "leaf";
    if (inRange(cp, [0x1f680, 0x1f6ff])) return "car";
    if (inRange(cp, [0x1f466, 0x1f487], [0x1f9d1, 0x1f9df])) return "user-round";
    if (inRange(cp, [0x1f446, 0x1f450], [0x1f90c, 0x1f91f], [0x1faf0, 0x1faff])) return "hand";
    if (inRange(cp, [0x1f550, 0x1f567])) return "clock";
    return "sparkle";
  }
  function iconFor(emoji) {
    const key = keyOf(emoji);
    if (key.includes("⃣")) return "hash";
    return MAP.get(key) ?? MAP.get(String.fromCodePoint(key.codePointAt(0))) ?? fallback(key.codePointAt(0));
  }
  const hasEmoji = (text) => HAS_EMOJI.test(text);
  const stripEmoji = (text) => text.replace(EMOJI, "").replace(/[ \t]{2,}/g, " ").trim();

  function iconNode(emoji) {
    const span = document.createElement("span");
    span.className = "slop-ic slop-emo";
    span.style.setProperty("--ic", `url("/icons/${iconFor(emoji)}.svg")`);
    const label = document.createElement("span");
    label.className = "slop-emo-t";
    label.textContent = emoji;
    span.append(label);
    return span;
  }

  const SKIP = "script, style, textarea, noscript, svg, .slop-emo";
  const PLAIN = "option, optgroup, select, title";
  const ATTRS = ["placeholder", "title", "aria-label", "alt"];
  const ATTR_SELECTOR = ATTRS.map((a) => `[${a}]`).join(",");

  function convertText(node) {
    const parent = node.parentElement;
    if (!parent || !node.isConnected || !hasEmoji(node.data) || parent.closest(SKIP)) return;
    if (parent.closest(PLAIN)) {
      node.data = stripEmoji(node.data);
      return;
    }
    const text = node.data;
    const fragment = document.createDocumentFragment();
    let last = 0;
    for (const match of text.matchAll(EMOJI)) {
      if (match.index > last) fragment.append(text.slice(last, match.index));
      fragment.append(iconNode(match[0]));
      last = match.index + match[0].length;
    }
    if (last < text.length) fragment.append(text.slice(last));
    node.replaceWith(fragment);
  }
  function fixAttribute(el, name) {
    const value = el.getAttribute(name);
    if (value && hasEmoji(value)) el.setAttribute(name, stripEmoji(value));
  }
  function scan(root) {
    if (root.nodeType === Node.TEXT_NODE) return convertText(root);
    if (root.nodeType !== Node.ELEMENT_NODE || root.closest(".slop-emo, svg")) return;
    for (const name of ATTRS) fixAttribute(root, name);
    for (const el of root.querySelectorAll(ATTR_SELECTOR)) for (const name of ATTRS) fixAttribute(el, name);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const found = [];
    for (let node = walker.nextNode(); node; node = walker.nextNode()) if (hasEmoji(node.data)) found.push(node);
    found.forEach(convertText);
  }

  new MutationObserver((records) => {
    for (const record of records) {
      if (record.type === "characterData") convertText(record.target);
      else if (record.type === "attributes") fixAttribute(record.target, record.attributeName);
      else for (const node of record.addedNodes) if (node.isConnected) scan(node);
    }
  }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  scan(document.body);

  const title = document.querySelector("title") ?? document.head.appendChild(document.createElement("title"));
  const fixTitle = () => { if (hasEmoji(document.title)) document.title = stripEmoji(document.title); };
  new MutationObserver(fixTitle).observe(title, { subtree: true, childList: true, characterData: true });
  fixTitle();

  for (const name of ["alert", "confirm", "prompt"]) {
    const native = window[name].bind(window);
    window[name] = (message, ...rest) => native(typeof message === "string" ? stripEmoji(message) : message, ...rest);
  }

  Object.assign(window, { emojiIcon: iconFor, stripEmoji, hasEmoji });
})();
