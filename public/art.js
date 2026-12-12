(() => {
  const hash = (s) => { let h = 2166136261; for (const ch of String(s)) h = Math.imul(h ^ ch.codePointAt(0), 16777619); return h >>> 0; };
  const rng = (seed) => {
    let a = hash(seed);
    return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const FONT = `font-family="'MS PGothic','Hiragino Kaku Gothic ProN','Meiryo',sans-serif"`;

  function ctx() {
    const defs = [];
    let n = 0;
    const stops = (s) => s.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a == null ? "" : ` stop-opacity="${a}"`}/>`).join("");
    return {
      defs,
      lg(s, x1 = 0, y1 = 0, x2 = 0, y2 = 1) { const id = `g${n++}`; defs.push(`<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops(s)}</linearGradient>`); return `url(#${id})`; },
      rg(s, cx = 0.5, cy = 0.5, r = 0.5, fx = cx, fy = cy) { const id = `g${n++}`; defs.push(`<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}" fx="${fx}" fy="${fy}">${stops(s)}</radialGradient>`); return `url(#${id})`; },
      blur(sd) { const id = `f${n++}`; defs.push(`<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${sd}"/></filter>`); return `url(#${id})`; },
    };
  }
  const svgDoc = (w, h, c, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>${c.defs.join("")}</defs>${body}</svg>`;
  const uri = (svg) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  const gloss = (c, x, y, w, h, o = 0.55) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c.lg([[0, "#fff", o], [1, "#fff", 0]])}"/>`;
  const shade = (hex, f) => { const n = parseInt(hex.slice(1), 16); const ch = (v) => Math.max(0, Math.min(255, Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f))); return `#${[n >> 16, (n >> 8) & 255, n & 255].map((v) => ch(v).toString(16).padStart(2, "0")).join("")}`; };
  const text = (x, y, s, size, fill, extra = "") => `<text x="${x}" y="${y}" ${FONT} font-size="${size}" font-weight="bold" fill="${fill}" text-anchor="middle" ${extra}>${esc(s)}</text>`;
  const outlined = (x, y, s, size, fill, stroke = "#000", sw = 3) => `<text x="${x}" y="${y}" ${FONT} font-size="${size}" font-weight="900" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" paint-order="stroke" text-anchor="middle">${esc(s)}</text>`;

  function donut(c, x, y, r, glaze, sprinkles = true, seed = "") {
    const R = rng(`d${seed}${x}${y}`);
    const sp = sprinkles ? Array.from({ length: 9 }, () => {
      const a = R() * Math.PI * 2, d = r * (0.45 + R() * 0.35);
      return `<rect x="${(x + Math.cos(a) * d).toFixed(1)}" y="${(y - 2 + Math.sin(a) * d * 0.55).toFixed(1)}" width="${(r * 0.18).toFixed(1)}" height="${(r * 0.06).toFixed(1)}" rx="1" fill="${["#fff", "#ffe14d", "#4cc3ff", "#7be36b", "#ff5c8a"][Math.floor(R() * 5)]}" transform="rotate(${Math.floor(R() * 180)} ${x} ${y})"/>`;
    }).join("") : "";
    return `<ellipse cx="${x}" cy="${y + r * 0.12}" rx="${r}" ry="${r * 0.6}" fill="${c.lg([[0, "#f3b968"], [1, "#a8601f"]])}"/>
      <ellipse cx="${x}" cy="${y - r * 0.04}" rx="${r * 0.93}" ry="${r * 0.5}" fill="${c.lg([[0, shade(glaze, 0.35)], [0.6, glaze], [1, shade(glaze, -0.25)]])}"/>
      ${sp}
      <ellipse cx="${x}" cy="${y}" rx="${r * 0.3}" ry="${r * 0.15}" fill="${c.lg([[0, "#6b3a12"], [1, "#c98a4a"]])}"/>
      ${gloss(c, x - r * 0.35, y - r * 0.28, r * 0.32, r * 0.1, 0.8)}`;
  }

  const P = {
    donut(c, s) { return donut(c, 40, 74, 24, "#ff8fb8", true, s) + donut(c, 80, 74, 24, "#6b3a1a", true, s) + donut(c, 60, 52, 26, "#fff4dc", true, s); },
    coffee(c) {
      return `<ellipse cx="60" cy="92" rx="40" ry="9" fill="${c.lg([[0, "#fff"], [1, "#cfd6e0"]])}" stroke="#b8c0cc"/>
        <path d="M30 46 h60 l-6 40 q-24 10 -48 0z" fill="${c.lg([[0, "#ffffff"], [0.5, "#f2f4f8"], [1, "#c9d0da"]], 0, 0, 1, 0)}" stroke="#aab3bf"/>
        <path d="M88 54 q18 2 12 18 q-4 9 -16 8" fill="none" stroke="#c9d0da" stroke-width="6"/>
        <ellipse cx="60" cy="46" rx="30" ry="6" fill="${c.lg([[0, "#8a4b1d"], [1, "#3b1a06"]])}" stroke="#aab3bf"/>
        <path d="M48 36 q-6 -8 0 -14 q6 -6 0 -14 M60 34 q-6 -8 0 -14 q6 -6 0 -14 M72 36 q-6 -8 0 -14 q6 -6 0 -14" fill="none" stroke="#c9d0da" stroke-width="2.5" opacity=".8"/>
        ${gloss(c, 42, 62, 6, 14, 0.7)}`;
    },
    gem(c) {
      const cols = ["#b06cf0", "#ff7ab8", "#7ad3ff", "#ffd34d", "#8ef08a"];
      return Array.from({ length: 14 }, (_, i) => {
        const a = (i / 14) * Math.PI * 2, x = 60 + Math.cos(a) * 34, y = 62 + Math.sin(a) * 22, col = cols[i % cols.length], r = i % 7 === 3 ? 11 : 8;
        return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${c.rg([[0, "#fff"], [0.35, shade(col, 0.3)], [1, shade(col, -0.45)]], 0.35, 0.3, 0.75)}"/>`;
      }).join("") + `<circle cx="60" cy="40" r="3" fill="#fff" opacity=".9"/><path d="M57 40 h6 M60 37 v6" stroke="#fff"/>`;
    },
    gift(c, s) {
      const col = ["#e8282b", "#2d8ae6", "#2fbf5a", "#9a4be8"][hash(s) % 4];
      return `<rect x="24" y="48" width="72" height="48" fill="${c.lg([[0, shade(col, 0.2)], [1, shade(col, -0.35)]])}"/>
        <rect x="20" y="38" width="80" height="14" fill="${c.lg([[0, shade(col, 0.35)], [1, shade(col, -0.15)]])}"/>
        <rect x="54" y="38" width="12" height="58" fill="${c.lg([[0, "#fff6b0"], [1, "#e0a800"]], 0, 0, 1, 0)}"/>
        <path d="M60 38 q-26 -22 -24 -4 q2 8 24 4 q22 4 24 -4 q2 -18 -24 4z" fill="${c.lg([[0, "#fff6b0"], [1, "#d89a00"]])}" stroke="#b07a00"/>
        ${text(60, 80, "?", 22, "#fff", 'opacity=".85"')}${gloss(c, 40, 44, 16, 3, 0.8)}`;
    },
    smartphone(c) {
      return `<g transform="rotate(-12 60 60)"><rect x="38" y="18" width="44" height="82" rx="8" fill="${c.lg([[0, "#ffb0d0"], [0.5, "#ff5c9a"], [1, "#c2186a"]], 0, 0, 1, 1)}"/>
        <rect x="42" y="24" width="36" height="62" rx="2" fill="${c.lg([[0, "#2a3346"], [1, "#05070c"]])}"/>
        <path d="M42 24 h36 v22 q-18 6 -36 20z" fill="#fff" opacity=".18"/>
        <circle cx="60" cy="93" r="3.5" fill="#fff" opacity=".7"/>${gloss(c, 50, 30, 6, 12, 0.5)}</g>`;
    },
    headphones(c) {
      return `<path d="M64 58 q10 20 -8 30 q-20 10 -20 26" fill="none" stroke="#e6e9ee" stroke-width="3"/>
        <path d="M64 58 q10 20 -8 30 q-20 10 -20 26" fill="none" stroke="#9aa3ae" stroke-width="1" opacity=".6"/>
        <ellipse cx="60" cy="46" rx="20" ry="18" fill="${c.rg([[0, "#ffffff"], [0.7, "#e7ebf0"], [1, "#a9b2bd"]], 0.4, 0.35, 0.7)}"/>
        <ellipse cx="64" cy="48" rx="9" ry="8" fill="${c.rg([[0, "#556"], [1, "#111"]])}"/>
        ${gloss(c, 52, 38, 8, 4, 0.9)}${text(60, 104, "※片耳のみ", 9, "#c00")}`;
    },
    shirt(c) {
      return `<path d="M30 30 l18 -8 q12 8 24 0 l18 8 l12 30 l-14 6 l-6 -14 v48 h-44 v-48 l-6 14 l-14 -6z" fill="${c.lg([[0, "#ffd9a8"], [1, "#e0a060"]])}" stroke="#b87a3a"/>
        ${[[46, 44], [72, 46], [58, 64], [44, 82], [74, 84]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#ff8fb8" stroke="#c9507e"/><circle cx="${x}" cy="${y}" r="2" fill="#e0a060"/>`).join("")}
        ${gloss(c, 50, 34, 10, 4, 0.6)}`;
    },
    footprints(c) {
      return [["#e84a4a", 26, -8], ["#3c7de6", 48, 0], ["#3cbf5c", 70, 8]].map(([col, x, rot]) => `<g transform="rotate(${rot} ${x + 12} 60)"><path d="M${x} 24 h22 v46 q0 6 6 8 q14 4 12 14 q-2 8 -14 8 h-14 q-12 0 -12 -12z" fill="${c.lg([[0, shade(col, 0.25)], [1, shade(col, -0.25)]], 0, 0, 1, 0)}"/>
        <rect x="${x}" y="24" width="22" height="8" fill="#fff" opacity=".85"/><rect x="${x}" y="40" width="22" height="4" fill="#fff" opacity=".6"/><rect x="${x}" y="52" width="22" height="4" fill="#fff" opacity=".6"/></g>`).join("");
    },
    circle(c) {
      return `<path d="M30 30 l4 -6 l4 6 l4 -6 l4 6 l4 -6 l4 6 l4 -6 l4 6 l4 -6 l4 6 l4 -6 l4 6 l4 -6 l4 6 v66 h-60z" fill="${c.lg([[0, "#f4f6f9"], [0.5, "#c4ccd6"], [1, "#eef1f5"]], 0, 0, 1, 0)}" stroke="#9aa4b0"/>
        <rect x="38" y="46" width="44" height="36" fill="#fff" stroke="#c00" stroke-width="2"/>
        ${text(60, 64, "真空", 11, "#c00")}${text(60, 77, "ドーナツの穴", 7, "#333")}
        <ellipse cx="60" cy="90" rx="10" ry="3" fill="none" stroke="#888" stroke-dasharray="2 2"/>`;
    },
    droplets(c) {
      return `<path d="M40 30 q-6 -14 6 -16 q4 -10 14 -6 q10 -8 16 2 q12 0 8 12" fill="#fff" opacity=".9"/>
        <path d="M44 24 q4 -8 10 -4 M62 20 q6 -6 10 2" stroke="#cde" fill="none"/>
        <rect x="36" y="36" width="48" height="62" rx="12" fill="${c.lg([[0, "#ffffff"], [0.55, "#eef3f8"], [1, "#b6c3d1"]], 0, 0, 1, 0)}" stroke="#a7b4c2"/>
        <rect x="44" y="58" width="32" height="26" rx="4" fill="${c.lg([[0, "#bfe8ff"], [1, "#3aa0e8"]])}" opacity=".85"/>
        <circle cx="60" cy="46" r="4" fill="#3c9cf0"/><circle cx="60" cy="46" r="1.6" fill="#fff"/>${gloss(c, 46, 50, 4, 18, 0.7)}`;
    },
    book(c, s, name) {
      const col = ["#c8102e", "#1d5fbf", "#0f8a4a"][hash(s) % 3];
      const words = String(name || "BOOK").replace(/（.*?）/g, "").split(/\s+/);
      return `<path d="M36 18 h50 v84 h-50z" fill="${c.lg([[0, shade(col, 0.2)], [1, shade(col, -0.3)]], 0, 0, 1, 0)}"/>
        <rect x="86" y="20" width="6" height="80" fill="${c.lg([[0, "#fff"], [1, "#cfcfcf"]], 0, 0, 1, 0)}"/>
        <rect x="36" y="18" width="5" height="84" fill="#000" opacity=".25"/>
        <rect x="44" y="30" width="38" height="2" fill="#ffd700"/><rect x="44" y="84" width="38" height="2" fill="#ffd700"/>
        ${words.slice(0, 3).map((w, i) => text(63, 48 + i * 13, w.length > 6 ? w.slice(0, 6) : w, w.length > 4 ? 8 : 10, "#fff")).join("")}
        ${text(63, 96, "Glaze出版", 6, "#ffd700")}${gloss(c, 52, 26, 10, 4, 0.6)}`;
    },
    cat(c) {
      const gold = (x) => c.lg([[0, "#fff6b8"], [0.45, "#f2c200"], [1, "#a87400"]], 0, 0, x, 1);
      return `<ellipse cx="60" cy="80" rx="30" ry="22" fill="${gold(1)}"/>
        <circle cx="60" cy="46" r="24" fill="${gold(1)}"/>
        <path d="M40 30 l2 -18 l14 10z M80 30 l-2 -18 l-14 10z" fill="${gold(0)}"/>
        <path d="M43 28 l1 -10 l8 6z M77 28 l-1 -10 l-8 6z" fill="#ff9ab8"/>
        <ellipse cx="84" cy="30" rx="8" ry="11" fill="${gold(1)}"/><path d="M80 36 v12" stroke="#a87400"/>
        <path d="M48 46 q4 -4 8 0 M64 46 q4 -4 8 0" stroke="#3a2400" stroke-width="2" fill="none"/>
        <path d="M56 54 q4 4 8 0" stroke="#3a2400" stroke-width="1.5" fill="none"/>
        <path d="M38 64 q22 10 44 0" stroke="#e01828" stroke-width="5" fill="none"/><circle cx="60" cy="70" r="5" fill="${gold(1)}" stroke="#a87400"/>
        <ellipse cx="60" cy="88" rx="13" ry="9" fill="${c.lg([[0, "#fff6b8"], [1, "#d9a400"]])}" stroke="#a87400"/>${text(60, 92, "千万両", 6, "#7a4a00")}
        ${gloss(c, 50, 32, 10, 5, 0.9)}`;
    },
    scroll(c) {
      const rolls = [];
      for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) rolls.push(`<circle cx="${30 + k * 20}" cy="${40 + r * 20}" r="9.5" fill="${c.rg([[0, "#ffffff"], [0.8, "#f1f1f1"], [1, "#cfd3d8"]])}"/><circle cx="${30 + k * 20}" cy="${40 + r * 20}" r="3" fill="#b88a58"/>`);
      return `<rect x="18" y="28" width="84" height="64" rx="4" fill="#e6f2ff" stroke="#9cc4ec"/>${rolls.join("")}
        <rect x="34" y="88" width="52" height="12" fill="#1d6fd6"/>${text(60, 97, "48ロール", 8, "#fff")}${gloss(c, 40, 34, 18, 3, 0.9)}`;
    },
    "spray-can"(c) {
      return `<rect x="66" y="62" width="34" height="18" rx="4" fill="${c.lg([[0, "#ffe46b"], [1, "#e8a800"]])}"/><rect x="66" y="78" width="34" height="8" rx="2" fill="#2fa44a"/>
        <path d="M30 46 h28 l4 54 h-36z" fill="${c.lg([[0, "#7fd0ff"], [1, "#1f7fd0"]], 0, 0, 1, 0)}"/>
        <path d="M34 46 v-12 h18 v12z" fill="#fff"/><path d="M34 34 h26 l6 6 h-10 l-2 -2 h-20z" fill="#f04050"/>
        <rect x="34" y="62" width="22" height="20" fill="#fff" opacity=".85"/>${text(45, 76, "洗", 11, "#1f7fd0")}
        <circle cx="72" cy="38" r="2" fill="#bfe8ff"/><circle cx="78" cy="32" r="1.5" fill="#bfe8ff"/><circle cx="76" cy="42" r="1.5" fill="#bfe8ff"/>${gloss(c, 36, 54, 3, 10, 0.7)}`;
    },
    sofa(c) {
      return `<rect x="22" y="44" width="76" height="8" fill="${c.lg([[0, "#d9a066"], [1, "#9a5f2a"]])}"/>
        <path d="M18 52 h84 l6 40 h-96z" fill="${c.lg([[0, "#d8433c"], [1, "#8f1f1a"]])}"/>
        ${[24, 40, 56, 72, 88].map((x) => `<path d="M${x} 58 l4 6 l-4 6 l-4 -6z" fill="#ffd34d" opacity=".9"/><path d="M${x + 8} 72 l4 6 l-4 6 l-4 -6z" fill="#fff" opacity=".6"/>`).join("")}
        <ellipse cx="60" cy="40" rx="18" ry="5" fill="#8a5a2a"/>${[[52, 34], [62, 32], [70, 36], [58, 38]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.5" fill="${c.rg([[0, "#ffd27a"], [1, "#f07800"]], 0.35, 0.35)}"/>`).join("")}
        ${gloss(c, 50, 46, 20, 2, 0.6)}`;
    },
    "shopping-bag"(c) {
      return `<path d="M44 40 q0 -22 16 -22 q16 0 16 22" fill="none" stroke="#d4a017" stroke-width="4"/>
        <path d="M28 38 h64 l6 62 h-76z" fill="${c.lg([[0, "#ff4a4a"], [1, "#b0001a"]])}"/>
        <circle cx="60" cy="70" r="18" fill="#fff"/>${text(60, 79, "福", 24, "#d0001a")}
        <path d="M28 38 h64 l1 8 h-66z" fill="#fff" opacity=".25"/>${gloss(c, 42, 52, 6, 14, 0.4)}`;
    },
    citrus(c) {
      const fruit = [[40, 46], [60, 42], [80, 46], [50, 34], [70, 34]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11" fill="${c.rg([[0, "#ffd27a"], [0.6, "#ff8a00"], [1, "#d05a00"]], 0.35, 0.35)}"/><path d="M${x} ${y - 11} l3 -3" stroke="#2f8a2f" stroke-width="2"/>`).join("");
      return `${fruit}<path d="M20 50 h80 l-4 50 h-72z" fill="${c.lg([[0, "#d8a868"], [1, "#a8743a"]])}" stroke="#8a5a26"/>
        <rect x="36" y="62" width="48" height="24" fill="#fff" stroke="#e05a00" stroke-width="2"/>${text(60, 74, "みかん", 10, "#e05a00")}${text(60, 83, "10kg 産地直送", 6, "#333")}`;
    },
    ribbon(c) {
      const plaid = c.lg([[0, "#b31b1b"], [0.2, "#b31b1b"], [0.2, "#1b3d7a"], [0.3, "#1b3d7a"], [0.3, "#b31b1b"], [0.55, "#b31b1b"], [0.55, "#e8c84a"], [0.6, "#e8c84a"], [0.6, "#b31b1b"], [1, "#b31b1b"]], 0, 0, 1, 0);
      return `<path d="M24 40 q36 -18 72 0 v16 q-36 -18 -72 0z" fill="${plaid}"/>
        <path d="M64 52 l12 0 l6 46 h-14z" fill="${plaid}"/><path d="M46 52 l12 0 l-4 40 h-14z" fill="${plaid}"/>
        ${Array.from({ length: 6 }, (_, i) => `<path d="M${42 + i * 2.4} 92 v8 M${68 + i * 2.4} 98 v8" stroke="#b31b1b"/>`).join("")}${gloss(c, 50, 40, 20, 3, 0.4)}`;
    },
    wallet(c) {
      return `<rect x="20" y="40" width="80" height="50" rx="6" fill="${c.lg([[0, "#fff3a0"], [0.45, "#f0c000"], [1, "#9a6c00"]], 0, 0, 1, 1)}"/>
        <path d="M20 52 h80" stroke="#9a6c00"/><rect x="82" y="56" width="18" height="16" rx="4" fill="#b88a00"/><circle cx="90" cy="64" r="3" fill="#fff6b8"/>
        ${text(52, 76, "金運", 14, "#8a5a00", 'opacity=".55"')}
        <path d="M30 28 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2 l6 -2z M92 22 l1.5 4 l4 1.5 l-4 1.5 l-1.5 4 l-1.5 -4 l-4 -1.5 l4 -1.5z" fill="#ffe14d"/>${gloss(c, 44, 46, 20, 4, 0.8)}`;
    },
    "gamepad-2"(c) {
      return `<rect x="24" y="24" width="72" height="40" rx="3" fill="${c.lg([[0, "#ececec"], [1, "#a9a9a9"]])}" stroke="#777"/>
        <rect x="36" y="28" width="48" height="10" fill="#333"/><rect x="30" y="48" width="12" height="6" fill="#c00"/><rect x="46" y="48" width="12" height="6" fill="#555"/>
        <rect x="30" y="72" width="60" height="26" rx="4" fill="${c.lg([[0, "#d9d9d9"], [1, "#8f8f8f"]])}" stroke="#666"/>
        <path d="M40 80 h6 v-4 h4 v4 h6 v4 h-6 v4 h-4 v-4 h-6z" fill="#222"/><circle cx="76" cy="86" r="4" fill="#c4122a"/><circle cx="84" cy="80" r="4" fill="#c4122a"/>
        <path d="M60 64 q-4 4 0 8" stroke="#555" fill="none" stroke-width="2"/>${gloss(c, 50, 28, 20, 3, 0.8)}`;
    },
    phone(c) {
      return `<path d="M26 60 q0 -10 10 -10 h48 q10 0 10 10 l6 36 h-80z" fill="${c.lg([[0, "#4a4a4a"], [1, "#080808"]])}"/>
        <circle cx="60" cy="76" r="15" fill="#fff"/>${Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * 0.6; return `<circle cx="${(60 + Math.cos(a) * 10).toFixed(1)}" cy="${(76 + Math.sin(a) * 10).toFixed(1)}" r="2.6" fill="#222"/>`; }).join("")}
        <path d="M24 42 q-4 -18 12 -16 h48 q16 -2 12 16 l-10 4 l-4 -8 h-44 l-4 8z" fill="${c.lg([[0, "#4a4a4a"], [1, "#080808"]])}"/>${gloss(c, 50, 30, 22, 3, 0.5)}`;
    },
    "pen-tool"(c) {
      return `<rect x="26" y="18" width="68" height="84" fill="#fffdf4" stroke="#d4a017" stroke-width="3"/>
        <path d="M38 50 q8 -20 14 0 t14 -4 q6 -10 10 4 q4 10 10 -6 M42 68 q16 -8 34 2" fill="none" stroke="#111" stroke-width="3" stroke-linecap="round"/>
        ${text(80, 92, "2026", 7, "#444")}<circle cx="44" cy="88" r="5" fill="#d0001a" opacity=".8"/>`;
    },
    smartphone2(c) {
      return `<rect x="40" y="14" width="40" height="46" rx="6" fill="${c.lg([[0, "#9fd0ff"], [1, "#2a64b8"]], 0, 0, 1, 1)}"/>
        <rect x="45" y="19" width="30" height="34" fill="${c.lg([[0, "#d9f2ff"], [1, "#6fb4ef"]])}"/>${text(60, 38, "12:00", 8, "#1a3a7a")}
        <rect x="40" y="58" width="40" height="48" rx="6" fill="${c.lg([[0, "#7fb6f0"], [1, "#1f4f9c"]], 0, 0, 1, 1)}"/>
        ${Array.from({ length: 12 }, (_, i) => `<rect x="${46 + (i % 3) * 10}" y="${68 + Math.floor(i / 3) * 9}" width="8" height="6" rx="2" fill="#e8f2ff"/>`).join("")}
        <rect x="56" y="10" width="2" height="8" fill="#555"/>${gloss(c, 52, 22, 6, 4, 0.8)}`;
    },
    "train-front"(c) {
      return `<rect x="10" y="88" width="100" height="4" fill="#777"/>${Array.from({ length: 12 }, (_, i) => `<rect x="${12 + i * 8}" y="92" width="4" height="4" fill="#8a5a2a"/>`).join("")}
        <path d="M14 52 h80 q12 0 14 14 v18 h-94z" fill="${c.lg([[0, "#ffffff"], [0.5, "#eef2f6"], [1, "#b7c2cd"]])}" stroke="#8a96a3"/>
        <rect x="14" y="64" width="94" height="6" fill="#2e7de0"/><rect x="14" y="70" width="94" height="3" fill="#f0c000"/>
        ${[20, 38, 56, 74].map((x) => `<rect x="${x}" y="56" width="12" height="7" fill="#24324a"/>`).join("")}<path d="M94 56 h8 q4 2 4 8 h-12z" fill="#24324a"/>
        <circle cx="30" cy="86" r="4" fill="#333"/><circle cx="90" cy="86" r="4" fill="#333"/>`;
    },
    camera(c) {
      return `<rect x="22" y="40" width="76" height="48" rx="4" fill="${c.lg([[0, "#3a3a3a"], [1, "#0c0c0c"]])}"/>
        <rect x="22" y="40" width="76" height="12" fill="${c.lg([[0, "#f0f0f0"], [1, "#a8a8a8"]])}"/><rect x="40" y="32" width="22" height="10" fill="#b0b0b0"/>
        <circle cx="60" cy="68" r="17" fill="${c.lg([[0, "#d8d8d8"], [1, "#6c6c6c"]])}"/><circle cx="60" cy="68" r="12" fill="${c.rg([[0, "#4a6a9a"], [0.6, "#0c1424"], [1, "#000"]], 0.4, 0.4)}"/>
        <circle cx="56" cy="64" r="3" fill="#fff" opacity=".7"/><rect x="82" y="44" width="10" height="5" fill="#333"/>`;
    },
    mug(c) {
      return `<path d="M34 34 h48 v56 q-24 8 -48 0z" fill="${c.lg([[0, "#ffffff"], [0.6, "#f2f4f8"], [1, "#c9d0da"]], 0, 0, 1, 0)}" stroke="#aab3bf"/>
        <path d="M82 46 q18 0 16 16 q-2 14 -16 14" fill="none" stroke="#c9d0da" stroke-width="6"/>
        ${text(58, 66, "Glaze!", 12, "#e00", 'font-style="italic"')}${gloss(c, 42, 56, 4, 16, 0.7)}`;
    },
    clock(c) {
      return `<rect x="38" y="14" width="44" height="92" rx="6" fill="${c.lg([[0, "#a8693a"], [1, "#5a3010"]], 0, 0, 1, 0)}"/>
        <circle cx="60" cy="40" r="17" fill="#fffbe8" stroke="#d4a017" stroke-width="3"/>
        ${Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return `<circle cx="${(60 + Math.cos(a) * 13).toFixed(1)}" cy="${(40 + Math.sin(a) * 13).toFixed(1)}" r="1" fill="#333"/>`; }).join("")}
        <path d="M60 40 v-10 M60 40 l7 4" stroke="#111" stroke-width="2"/>
        <rect x="46" y="62" width="28" height="38" fill="#2a1a08"/><path d="M60 64 v24" stroke="#d4a017"/><circle cx="60" cy="90" r="5" fill="${c.rg([[0, "#fff6b8"], [1, "#b88a00"]])}"/>`;
    },
    save(c) {
      return [["#1d5fbf", 34, 30, -8], ["#d81b2a", 44, 38, 4], ["#222", 30, 46, -2]].map(([col, x, y, r]) => `<g transform="rotate(${r} ${x + 28} ${y + 28})"><rect x="${x}" y="${y}" width="56" height="56" rx="2" fill="${c.lg([[0, shade(col, 0.2)], [1, shade(col, -0.3)]], 0, 0, 1, 1)}"/>
        <rect x="${x + 12}" y="${y}" width="30" height="18" fill="${c.lg([[0, "#f0f0f0"], [1, "#a0a0a0"]])}"/><rect x="${x + 32}" y="${y + 3}" width="6" height="12" fill="${col}"/>
        <rect x="${x + 8}" y="${y + 30}" width="40" height="24" fill="#fff"/><path d="M${x + 12} ${y + 38} h32 M${x + 12} ${y + 44} h24" stroke="#888"/></g>`).join("");
    },
    map(c) {
      return `<path d="M18 24 l28 -6 l28 6 l28 -6 v78 l-28 6 l-28 -6 l-28 6z" fill="${c.lg([[0, "#f6e6bc"], [1, "#d8b678"]])}" stroke="#a07a3a"/>
        <path d="M46 18 v78 M74 24 v78" stroke="#a07a3a" opacity=".5"/>
        <path d="M24 70 q20 -30 44 -10 t30 -20" fill="none" stroke="#3a78c8" stroke-width="3" opacity=".7"/>
        <path d="M30 40 h8 v8 h-8z M80 70 h10 v6 h-10z M56 80 h6 v6 h-6z" fill="#8a3a1a" opacity=".7"/>
        <circle cx="64" cy="48" r="4" fill="#d00"/>${text(84, 38, "江戸", 10, "#5a3a10")}`;
    },
    cushion(c) { return donut(c, 60, 62, 42, "#ff8fb8", true, "cushion") + text(60, 110, "特大 60cm", 9, "#c03070"); },
  };
  const LOT_ART = { "gamepad-2": "gamepad-2", donut: "cushion", phone: "phone", "pen-tool": "pen-tool", smartphone: "smartphone2", "train-front": "train-front", camera: "camera", coffee: "mug", clock: "clock", save: "save", cat: "cat", map: "map" };
  const ITEM_ART = { "book-open": "book" };

  const BADGES = [["送料無料", "#e00"], ["NEW", "#f60"], ["SALE", "#c00"], ["限定", "#7a2ae0"], ["ポイント10倍", "#e00"], ["", ""], ["", ""], ["", ""]];
  function productSvg(name, seed, label) {
    const c = ctx();
    const draw = P[name];
    if (!draw) return null;
    const [badge, col] = BADGES[hash(seed) % BADGES.length];
    const body = `<rect width="120" height="120" fill="${c.lg([[0, "#ffffff"], [0.7, "#ffffff"], [1, "#e9edf2"]])}"/>
      <ellipse cx="60" cy="104" rx="42" ry="6" fill="#000" opacity=".16" filter="${c.blur(2.5)}"/>
      ${draw(c, seed, label)}
      ${badge ? `<rect x="2" y="16" width="${badge.length * 8 + 10}" height="14" fill="${col}"/>${text(badge.length * 4 + 7, 27, badge, 9, "#fff")}` : ""}`;
    return svgDoc(120, 120, c, body);
  }

  function videoSvg(v) {
    const c = ctx();
    const t = v.title;
    let scene;
    const wall = (a, b) => `<rect width="160" height="90" fill="${c.lg([[0, a], [1, b]])}"/>`;
    const floor = (a, b, y = 62) => `<rect y="${y}" width="160" height="${90 - y}" fill="${c.lg([[0, a], [1, b]])}"/>`;
    if (/if文/.test(t)) scene = `${wall("#1a4fb8", "#071a4a")}<path d="M0 90 L80 20 L160 90z" fill="#fff" opacity=".06"/>
      <rect x="92" y="38" width="56" height="34" rx="2" fill="#cfd6e0"/><rect x="96" y="42" width="48" height="26" fill="#0a1020"/>
      ${["if (q) {", "  ans();", "} else {", "  ??? }"].map((l, i) => `<text x="99" y="${50 + i * 5.5}" font-family="monospace" font-size="5" fill="#7cfc7c">${esc(l)}</text>`).join("")}
      <path d="M86 74 h68 l4 6 h-76z" fill="#9aa3ae"/>${outlined(48, 40, "検証", 30, "#ffeb3b", "#000", 5)}${outlined(48, 64, "AIは作れる？", 12, "#fff", "#c00", 4)}`;
    else if (/猫/.test(t)) scene = `${wall("#f6e7c8", "#e8cfa0")}${floor("#c08a50", "#8a5a2a")}<rect x="100" y="52" width="50" height="6" fill="#7a4a1e"/>${donut(c, 124, 46, 12, "#ff8fb8", true, "vcat")}
      <ellipse cx="54" cy="66" rx="24" ry="20" fill="${c.lg([[0, "#ffb260"], [1, "#d07020"]])}"/><circle cx="56" cy="40" r="16" fill="${c.lg([[0, "#ffb260"], [1, "#d07020"]])}"/>
      <path d="M44 30 l-2 -14 l12 8z M68 30 l2 -14 l-12 8z" fill="#ffb260"/><path d="M48 60 q6 -6 12 0 M50 74 q6 -6 12 0" stroke="#b05a10" stroke-width="3" fill="none"/>
      <path d="M30 80 q-16 0 -12 -16" stroke="#d07020" stroke-width="6" fill="none"/>${outlined(80, 16, "10時間", 11, "#fff", "#000", 3)}`;
    else if (/作り方/.test(t)) scene = `${wall("#e8f4ff", "#c8e0f4")}<rect y="56" width="160" height="34" fill="${c.lg([[0, "#f4f4f4"], [1, "#c8c8c8"]])}"/>
      <ellipse cx="80" cy="66" rx="60" ry="14" fill="#fff" stroke="#ccc"/>${donut(c, 52, 62, 14, "#ff8fb8", true, "v1")}${donut(c, 80, 66, 14, "#6b3a1a", true, "v2")}${donut(c, 108, 62, 14, "#fff4dc", true, "v3")}
      ${outlined(80, 24, "ふわふわ♪", 18, "#ff5c8a", "#fff", 4)}`;
    else if (/ガチャ/.test(t)) scene = `<rect width="160" height="90" fill="${c.rg([[0, "#fff8b0"], [0.4, "#ffb000"], [1, "#6a00a8"]])}"/>
      ${Array.from({ length: 16 }, (_, i) => `<path d="M80 45 L${(80 + Math.cos(i / 16 * Math.PI * 2) * 120).toFixed(0)} ${(45 + Math.sin(i / 16 * Math.PI * 2) * 120).toFixed(0)} L${(80 + Math.cos((i + 0.5) / 16 * Math.PI * 2) * 120).toFixed(0)} ${(45 + Math.sin((i + 0.5) / 16 * Math.PI * 2) * 120).toFixed(0)}z" fill="#fff" opacity=".18"/>`).join("")}
      ${[30, 55, 80, 105, 130].map((x) => `<path d="M${x} 20 l3 7 l8 1 l-6 5 l2 8 l-7 -4 l-7 4 l2 -8 l-6 -5 l8 -1z" fill="#ffe14d" stroke="#b07a00"/>`).join("")}
      ${outlined(80, 66, "★5確定", 26, "#ff2a2a", "#fff", 5)}${outlined(80, 84, "100連", 12, "#fff", "#000", 3)}`;
    else if (/生中継/.test(t)) scene = `${wall("#2a0a0a", "#000")}<rect x="10" y="14" width="140" height="22" fill="#e00"/>${text(80, 30, "年末大感謝祭", 14, "#ffeb3b")}
      <rect x="20" y="62" width="120" height="28" fill="${c.lg([[0, "#4a2a10"], [1, "#1a0a00"]])}"/>
      ${[50, 80, 110].map((x) => `<circle cx="${x}" cy="48" r="7" fill="#222"/><path d="M${x - 10} 70 q10 -20 20 0z" fill="#222"/>`).join("")}
      <rect x="4" y="4" width="28" height="10" fill="#e00"/>${text(18, 12, "LIVE", 8, "#fff")}`;
    else if (/MV/.test(t)) scene = `${wall("#1a0640", "#000")}${[[30, "#ff3cac"], [80, "#3cf0ff"], [130, "#ffe14d"]].map(([x, col]) => `<path d="M${x} 0 L${x - 26} 90 h52z" fill="${c.lg([[0, col, 0.8], [1, col, 0]])}"/>`).join("")}
      ${[56, 80, 104].map((x) => `<circle cx="${x}" cy="54" r="6" fill="#000"/><path d="M${x - 9} 90 v-20 q9 -10 18 0 v20z" fill="#000"/>`).join("")}${outlined(80, 22, "お願いします", 14, "#fff", "#ff3cac", 3)}`;
    else if (/柴犬/.test(t)) scene = `${wall("#fbeedd", "#efd6b4")}<rect x="20" y="40" width="120" height="6" fill="#9a5f2a"/><path d="M14 46 h132 l6 44 h-144z" fill="${c.lg([[0, "#d8433c"], [1, "#8f1f1a"]])}"/>
      <ellipse cx="80" cy="58" rx="20" ry="16" fill="${c.lg([[0, "#f0a860"], [1, "#c87830"]])}"/><ellipse cx="80" cy="64" rx="11" ry="8" fill="#fff4e0"/>
      <path d="M64 48 l-2 -14 l12 8z M96 48 l2 -14 l-12 8z" fill="#e09850"/><circle cx="73" cy="56" r="2" fill="#222"/><circle cx="87" cy="56" r="2" fill="#222"/><ellipse cx="80" cy="62" rx="3" ry="2" fill="#222"/>
      ${outlined(80, 22, "出てこない…", 13, "#fff", "#555", 3)}`;
    else if (/ニュース/.test(t)) scene = `${wall("#0a3a8a", "#04163a")}<rect x="96" y="10" width="54" height="34" fill="#1a5fd0" stroke="#fff"/><path d="M104 36 l10 -14 l10 8 l10 -12 l8 18z" fill="#fff" opacity=".7"/>
      <circle cx="58" cy="36" r="11" fill="#ffd8b0"/><path d="M46 32 q12 -16 24 0" fill="#2a1a0a"/><path d="M40 70 q18 -26 36 0z" fill="#1a1a2a"/><path d="M56 48 l2 10 l2 -10z" fill="#e00"/>
      <rect y="62" width="160" height="16" fill="${c.lg([[0, "#cfd6e0"], [1, "#8a96a3"]])}"/><rect y="78" width="160" height="12" fill="#e00"/>${text(80, 87, "1分でわかる 今日のニュース", 8, "#fff")}`;
    else if (/ASMR/.test(t)) scene = `${wall("#2a1a10", "#0a0502")}<path d="M60 20 h40 l-12 22 h-16z" fill="#f4f4f4" opacity=".9"/><path d="M78 42 v12" stroke="#5a2a0a" stroke-width="2"/>
      <path d="M56 54 h48 l-4 28 h-40z" fill="${c.lg([[0, "#ffffff"], [1, "#b8b8b8"]], 0, 0, 1, 0)}"/><ellipse cx="80" cy="56" rx="22" ry="4" fill="#3b1a06"/>
      <path d="M40 30 q-8 10 0 20 M30 26 q-12 14 0 28 M120 30 q8 10 0 20 M130 26 q12 14 0 28" stroke="#fff" fill="none" opacity=".5"/>${outlined(80, 14, "ASMR", 10, "#fff", "#000", 2)}`;
    else if (/みかん/.test(t)) scene = `${wall("#fff8e8", "#f0e2c0")}${floor("#c08a50", "#8a5a2a", 58)}
      <path d="M40 70 q-10 -20 10 -24 q20 -2 24 10 q10 -12 24 -4 q14 10 2 22 q-10 10 -30 6 q-20 4 -30 -10z" fill="${c.lg([[0, "#ffb040"], [1, "#e06a00"]])}"/>
      <circle cx="116" cy="54" r="14" fill="#fff6dc"/><path d="M116 40 v28 M102 54 h28 M106 44 l20 20 M126 44 l-20 20" stroke="#f0d8a0"/>${outlined(80, 22, "一筆書き！", 16, "#ff7a00", "#fff", 4)}`;
    else if (/解説/.test(t)) scene = `${wall("#fffbe6", "#ffe9a8")}<path d="M10 80 L50 60 L80 66 L120 30 L150 20" fill="none" stroke="#e00" stroke-width="4"/><path d="M150 20 l-10 0 l6 8z" fill="#e00"/>
      ${[[30, 78], [46, 74], [62, 70]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="3" fill="#ffd34d" stroke="#b07a00"/>`).join("")}
      ${outlined(44, 36, "闇", 36, "#000", "#fff", 5)}${outlined(110, 70, "ポイント経済圏", 11, "#fff", "#000", 3)}`;
    else if (/レトロゲーム/.test(t)) scene = `${wall("#4a5a6a", "#1a2430")}${floor("#9a6a3a", "#5a3a1a", 50)}
      <rect x="30" y="44" width="70" height="30" fill="#d9d9d9" stroke="#777"/><rect x="36" y="48" width="58" height="10" fill="#333"/>
      ${Array.from({ length: 6 }, (_, i) => `<rect x="${40 + i * 8}" y="62" width="5" height="8" fill="#2a8a3a"/>`).join("")}
      <path d="M110 80 l30 -30" stroke="#e00" stroke-width="5" stroke-linecap="round"/><path d="M140 50 l8 -8" stroke="#aaa" stroke-width="3"/>${outlined(80, 22, "修理してみた", 14, "#fff", "#000", 3)}`;
    else scene = `${wall("#3a6ad0", "#0a2050")}${outlined(80, 52, t.slice(0, 8), 14, "#fff", "#000", 3)}`;
    const body = `${scene}<circle cx="80" cy="45" r="13" fill="#000" opacity=".45"/><path d="M75 37 l12 8 l-12 8z" fill="#fff" opacity=".9"/>`;
    return svgDoc(160, 90, c, body);
  }

  const SCENES = ["mountain", "beach", "sunset", "night", "flowers", "donut", "stars", "forest", "snow", "field", "shrine", "heart"];
  function photoSvg(seed, kind) {
    const c = ctx();
    const R = rng(seed);
    const hue = Math.floor(R() * 40) - 20;
    const s = kind || SCENES[Math.floor(R() * SCENES.length)];
    const sky = (a, b) => `<rect width="160" height="120" fill="${c.lg([[0, a], [1, b]])}"/>`;
    let body;
    if (s === "mountain") body = `${sky("#5aa8f0", "#d8ecff")}<path d="M0 90 L50 30 L70 50 L100 20 L160 86 V120 H0z" fill="${c.lg([[0, "#6a7a8a"], [1, "#2a3a4a"]])}"/><path d="M90 31 L100 20 L112 34 L104 32 L98 38z M44 37 L50 30 L58 40z" fill="#fff"/><rect y="94" width="160" height="26" fill="${c.lg([[0, "#4a9a3a"], [1, "#1a5a1a"]])}"/><ellipse cx="40" cy="22" rx="18" ry="5" fill="#fff" opacity=".8"/>`;
    else if (s === "beach") body = `${sky("#3aa0f0", "#bfe8ff")}<rect y="60" width="160" height="30" fill="${c.lg([[0, "#1a7ad0"], [1, "#40c0e0"]])}"/><path d="M0 84 q40 -8 80 0 t80 0 V120 H0z" fill="${c.lg([[0, "#ffe9b0"], [1, "#e8c478"]])}"/><path d="M0 84 q40 -8 80 0 t80 0" stroke="#fff" stroke-width="3" fill="none" opacity=".8"/><circle cx="130" cy="22" r="10" fill="#fff8c0"/><path d="M30 84 q4 -30 -2 -44" stroke="#7a4a1a" stroke-width="3" fill="none"/><path d="M28 40 q-16 0 -22 10 M28 40 q14 -6 22 4 M28 40 q-6 -12 -18 -14 M28 40 q10 -14 22 -10" stroke="#2a8a2a" stroke-width="4" fill="none"/>`;
    else if (s === "sunset") body = `${sky("#2a1a6a", "#ff8a3a")}<circle cx="80" cy="74" r="20" fill="${c.rg([[0, "#fff6b0"], [1, "#ff7a00"]])}"/><rect y="78" width="160" height="42" fill="${c.lg([[0, "#ff7a3a"], [1, "#2a0a3a"]])}"/>${Array.from({ length: 5 }, (_, i) => `<rect x="${60 + i * 2}" y="${82 + i * 7}" width="${40 - i * 4}" height="2" fill="#fff6b0" opacity=".6"/>`).join("")}<path d="M0 78 h20 v-20 h12 v20 h8 v-34 h14 v34 h6 v-14 h10 v14z M110 78 h10 v-26 h10 v26 h6 v-16 h12 v16 h12z" fill="#1a0a2a"/>`;
    else if (s === "night") body = `${sky("#050a24", "#1a2a5a")}${Array.from({ length: 14 }, (_, i) => { const w = 8 + Math.floor(R() * 10), h = 30 + Math.floor(R() * 60), x = i * 12; return `<rect x="${x}" y="${120 - h}" width="${w}" height="${h}" fill="#0a1030"/>${Array.from({ length: Math.floor(h / 8) }, (_, k) => R() > 0.5 ? `<rect x="${x + 2}" y="${124 - h + k * 8}" width="2" height="3" fill="#ffe680"/>` : "").join("")}`; }).join("")}<circle cx="130" cy="20" r="8" fill="#fffbe0"/>`;
    else if (s === "flowers") body = `${sky("#9ad0ff", "#e8f6ff")}<rect y="70" width="160" height="50" fill="${c.lg([[0, "#5ac04a"], [1, "#2a7a2a"]])}"/>${Array.from({ length: 22 }, () => { const x = R() * 160, y = 70 + R() * 50, r = 3 + R() * 4, col = ["#ff5c8a", "#ffe14d", "#fff", "#ff8a3a", "#c87af0"][Math.floor(R() * 5)]; return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="${col}"/><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(r / 3).toFixed(1)}" fill="#ffd000"/>`; }).join("")}`;
    else if (s === "donut") body = `<rect width="160" height="120" fill="${c.lg([[0, "#fff0f6"], [1, "#ffd0e4"]])}"/>${donut(c, 80, 66, 40, ["#ff8fb8", "#6b3a1a", "#fff4dc"][Math.floor(R() * 3)], true, seed)}`;
    else if (s === "stars") body = `${sky("#02041a", "#1a1050")}${Array.from({ length: 50 }, () => `<circle cx="${(R() * 160).toFixed(0)}" cy="${(R() * 120).toFixed(0)}" r="${(R() * 1.3 + 0.3).toFixed(1)}" fill="#fff" opacity="${(R() * 0.7 + 0.3).toFixed(2)}"/>`).join("")}<path d="M0 100 q80 -50 160 -70" stroke="#fff" stroke-width="18" opacity=".08" fill="none"/><path d="M0 112 q40 -10 80 -4 t80 -2 V120 H0z" fill="#000"/>`;
    else if (s === "forest") body = `${sky("#bfe0c8", "#e8f4e8")}${Array.from({ length: 9 }, (_, i) => { const x = i * 20 - 4 + R() * 6, h = 50 + R() * 40; return `<path d="M${x} 120 L${x + 12} ${120 - h} L${x + 24} 120z" fill="${["#1a5a2a", "#2a7a3a", "#0f4a20"][i % 3]}"/>`; }).join("")}<rect y="112" width="160" height="8" fill="#3a2a10"/>`;
    else if (s === "snow") body = `${sky("#a8c8e8", "#eef6ff")}<path d="M0 80 q40 -16 80 -4 t80 -6 V120 H0z" fill="#fff"/>${[30, 120].map((x) => `<path d="M${x} 84 L${x + 12} 48 L${x + 24} 84z" fill="#2a6a4a"/><path d="M${x + 6} 66 L${x + 12} 48 L${x + 18} 66z" fill="#fff"/>`).join("")}${Array.from({ length: 30 }, () => `<circle cx="${(R() * 160).toFixed(0)}" cy="${(R() * 120).toFixed(0)}" r="1.4" fill="#fff"/>`).join("")}`;
    else if (s === "field") body = `${sky("#4aa0f0", "#cfe8ff")}<circle cx="34" cy="28" r="14" fill="${c.rg([[0, "#fffbe0"], [1, "#ffd000"]])}"/><path d="M0 80 q60 -24 160 -6 V120 H0z" fill="${c.lg([[0, "#f0d040"], [1, "#c09010"]])}"/>${Array.from({ length: 20 }, (_, i) => `<path d="M${i * 8} 120 q2 -30 6 -36" stroke="#a07808" fill="none"/>`).join("")}`;
    else if (s === "shrine") body = `${sky("#ff9a6a", "#ffe2b8")}<rect y="96" width="160" height="24" fill="#8a7a6a"/><path d="M36 34 h88 q4 0 6 -6 l-4 10 h-92 l-4 -10 q2 6 6 6z" fill="#d42a1a"/><rect x="40" y="44" width="80" height="6" fill="#d42a1a"/><rect x="50" y="38" width="8" height="60" fill="#d42a1a"/><rect x="102" y="38" width="8" height="60" fill="#d42a1a"/><rect x="74" y="44" width="12" height="6" fill="#222"/>`;
    else body = `<rect width="160" height="120" fill="${c.lg([[0, "#ffe0ec"], [1, "#ff9ac0"]])}"/>${Array.from({ length: 14 }, () => `<circle cx="${(R() * 160).toFixed(0)}" cy="${(R() * 120).toFixed(0)}" r="${(4 + R() * 12).toFixed(0)}" fill="#fff" opacity="${(R() * 0.35 + 0.1).toFixed(2)}"/>`).join("")}<path d="M80 98 C30 66 40 28 66 36 Q78 40 80 50 Q82 40 94 36 C120 28 130 66 80 98z" fill="${c.lg([[0, "#ff5c7a"], [1, "#c0102a"]])}"/>${gloss(c, 64, 48, 10, 5, 0.8)}`;
    return svgDoc(160, 120, c, `<g style="filter:hue-rotate(${hue}deg)">${body}</g>`);
  }

  const MONO = { fill: "#fff", tone: "#d4d4d4", ink: "#111" };
  function face(x, y, s, mood, k) {
    const e = 8 * s, ey = y - 2 * s;
    if (mood === 1) return `<path d="M${x - e - 4 * s} ${ey + 1 * s} q${4 * s} ${-6 * s} ${8 * s} 0 M${x + e - 4 * s} ${ey + 1 * s} q${4 * s} ${-6 * s} ${8 * s} 0" stroke="${k}" stroke-width="${2.2 * s}" fill="none" stroke-linecap="round"/><path d="M${x - 7 * s} ${y + 5 * s} q${7 * s} ${10 * s} ${14 * s} 0z" fill="${k}"/><path d="M${x - 3 * s} ${y + 9 * s} q${3 * s} ${2.5 * s} ${6 * s} 0" fill="#ff8a9a"/>`;
    if (mood === 2) return `<circle cx="${x - e}" cy="${ey}" r="${4.2 * s}" fill="#fff" stroke="${k}" stroke-width="${1.6 * s}"/><circle cx="${x + e}" cy="${ey}" r="${4.2 * s}" fill="#fff" stroke="${k}" stroke-width="${1.6 * s}"/><circle cx="${x - e}" cy="${ey}" r="${1 * s}" fill="${k}"/><circle cx="${x + e}" cy="${ey}" r="${1 * s}" fill="${k}"/><path d="M${x - 7 * s} ${y + 9 * s} q${2.3 * s} ${-3 * s} ${4.6 * s} 0 t${4.6 * s} 0 t${4.6 * s} 0" stroke="${k}" stroke-width="${1.8 * s}" fill="none"/>`;
    if (mood === 3) return `<path d="M${x - e - 4 * s} ${ey} h${8 * s} M${x + e - 4 * s} ${ey} h${8 * s}" stroke="${k}" stroke-width="${2.2 * s}" stroke-linecap="round"/><path d="M${x - 4 * s} ${y + 8 * s} h${8 * s}" stroke="${k}" stroke-width="${1.8 * s}" stroke-linecap="round"/>`;
    return `<ellipse cx="${x - e}" cy="${ey}" rx="${2.6 * s}" ry="${3.6 * s}" fill="${k}"/><ellipse cx="${x + e}" cy="${ey}" rx="${2.6 * s}" ry="${3.6 * s}" fill="${k}"/><circle cx="${x - e + 0.9 * s}" cy="${ey - 1.3 * s}" r="${0.9 * s}" fill="#fff"/><circle cx="${x + e + 0.9 * s}" cy="${ey - 1.3 * s}" r="${0.9 * s}" fill="#fff"/><path d="M${x - 5 * s} ${y + 6 * s} q${5 * s} ${5 * s} ${10 * s} 0" stroke="${k}" stroke-width="${1.8 * s}" fill="none" stroke-linecap="round"/>`;
  }
  function chara(kind, x, y, s, mood, p) {
    const { fill: f, tone: t, ink: k } = p;
    const st = `stroke="${k}" stroke-width="${2.4 * s}" stroke-linejoin="round" stroke-linecap="round"`;
    const legs = (dy, gap = 9) => `<path d="M${x - gap * s} ${y + dy * s} v${12 * s} h${-5 * s} M${x + gap * s} ${y + dy * s} v${12 * s} h${5 * s}" fill="none" ${st}/>`;
    const arms = (w, ay, up) => `<path d="M${x - w * s} ${y + ay * s} l${-12 * s} ${(up ? -14 : 8) * s} M${x + w * s} ${y + ay * s} l${12 * s} ${(up ? -14 : 8) * s}" fill="none" ${st}/>`;
    const up = mood === 1 || mood === 2;
    if (kind === "if") return `${legs(28)}${arms(28, 2, up)}<path d="M${x} ${y - 34 * s} L${x + 34 * s} ${y} L${x} ${y + 34 * s} L${x - 34 * s} ${y}z" fill="${f}" ${st}/><path d="M${x - 22 * s} ${y + 12 * s} L${x} ${y + 34 * s} L${x + 22 * s} ${y + 12 * s}" fill="${t}" stroke="none"/><text x="${x}" y="${y - 13 * s}" font-family="monospace" font-weight="bold" font-size="${11 * s}" text-anchor="middle" fill="${k}">if</text>${face(x, y + 6 * s, s * 0.8, mood, k)}`;
    if (kind === "donut") return `${legs(20, 14)}${arms(34, 4, up)}<ellipse cx="${x}" cy="${y}" rx="${36 * s}" ry="${27 * s}" fill="${f}" ${st}/><path d="M${x - 30 * s} ${y - 4 * s} q${6 * s} ${-20 * s} ${30 * s} ${-20 * s} t${30 * s} ${20 * s} q${-6 * s} ${6 * s} ${-10 * s} 0 q${-6 * s} ${8 * s} ${-12 * s} 0 q${-6 * s} ${8 * s} ${-14 * s} 0 q${-8 * s} ${6 * s} ${-12 * s} 0z" fill="${t}"/><ellipse cx="${x}" cy="${y - 12 * s}" rx="${9 * s}" ry="${5 * s}" fill="#fff" ${st}/>${[-20, -12, 14, 22].map((dx, i) => `<path d="M${x + dx * s} ${y - (8 + (i % 2) * 6) * s} l${3 * s} ${-2 * s}" ${st}/>`).join("")}${face(x, y + 8 * s, s * 0.85, mood, k)}`;
    if (kind === "warrior") return `${legs(22)}<path d="M${x - 20 * s} ${y + 6 * s} h${40 * s} l${4 * s} ${18 * s} h${-48 * s}z" fill="${t}" ${st}/><path d="M${x + 26 * s} ${y + 10 * s} l${18 * s} ${(up ? -40 : -20) * s}" ${st}/><path d="M${x + 40 * s} ${y + (up ? -26 : -6) * s} l${8 * s} ${4 * s}" ${st}/><circle cx="${x - 30 * s}" cy="${y + 14 * s}" r="${12 * s}" fill="${f}" ${st}/><text x="${x - 30 * s}" y="${y + 18 * s}" font-family="sans-serif" font-weight="bold" font-size="${10 * s}" text-anchor="middle" fill="${k}">pt</text><path d="M${x - 22 * s} ${y - 22 * s} l${4 * s} ${-14 * s} l${6 * s} ${8 * s} l${6 * s} ${-12 * s} l${6 * s} ${12 * s} l${6 * s} ${-10 * s} l${4 * s} ${16 * s}" fill="${k}" ${st}/><circle cx="${x}" cy="${y - 10 * s}" r="${22 * s}" fill="${f}" ${st}/><path d="M${x - 22 * s} ${y - 20 * s} h${44 * s} v${7 * s} h${-44 * s}z" fill="${t}" ${st}/><text x="${x}" y="${y - 14.5 * s}" font-family="sans-serif" font-weight="bold" font-size="${6 * s}" text-anchor="middle" fill="#fff">×50</text>${face(x, y - 2 * s, s * 0.8, mood, k)}`;
    if (kind === "cat") return `<path d="M${x - 18 * s} ${y + 14 * s} h${36 * s} l${4 * s} ${22 * s} h${-44 * s}z" fill="${f}" ${st}/><path d="M${x} ${y + 15 * s} l${-4 * s} ${6 * s} l${4 * s} ${14 * s} l${4 * s} ${-14 * s}z" fill="${t}" ${st}/><path d="M${x - 26 * s} ${y - 14 * s} l${2 * s} ${-22 * s} l${14 * s} ${10 * s}z M${x + 26 * s} ${y - 14 * s} l${-2 * s} ${-22 * s} l${-14 * s} ${10 * s}z" fill="${f}" ${st}/><ellipse cx="${x}" cy="${y - 4 * s}" rx="${30 * s}" ry="${24 * s}" fill="${f}" ${st}/><path d="M${x - 14 * s} ${y - 26 * s} q${4 * s} ${6 * s} 0 ${10 * s} M${x} ${y - 28 * s} v${9 * s} M${x + 14 * s} ${y - 26 * s} q${-4 * s} ${6 * s} 0 ${10 * s}" stroke="${t}" stroke-width="${3 * s}" fill="none"/><path d="M${x - 34 * s} ${y} l${12 * s} ${2 * s} M${x - 34 * s} ${y + 6 * s} l${12 * s} ${-1 * s} M${x + 34 * s} ${y} l${-12 * s} ${2 * s} M${x + 34 * s} ${y + 6 * s} l${-12 * s} ${-1 * s}" stroke="${k}" stroke-width="${1.2 * s}"/>${mood === 0 ? `<ellipse cx="${x - 9 * s}" cy="${y - 6 * s}" rx="${2.6 * s}" ry="${3.6 * s}" fill="${k}"/><ellipse cx="${x + 9 * s}" cy="${y - 6 * s}" rx="${2.6 * s}" ry="${3.6 * s}" fill="${k}"/><path d="M${x - 6 * s} ${y + 4 * s} q${3 * s} ${4 * s} ${6 * s} 0 q${3 * s} ${4 * s} ${6 * s} 0" stroke="${k}" stroke-width="${1.6 * s}" fill="none"/>` : face(x, y - 4 * s, s * 0.85, mood, k)}`;
    if (kind === "robot") return `${legs(30, 8)}${arms(18, 14, up)}<rect x="${x - 18 * s}" y="${y + 8 * s}" width="${36 * s}" height="${24 * s}" fill="${t}" ${st}/><path d="M${x} ${y - 26 * s} v${-10 * s}" ${st}/><circle cx="${x}" cy="${y - 38 * s}" r="${4 * s}" fill="${t}" ${st}/><rect x="${x - 28 * s}" y="${y - 26 * s}" width="${56 * s}" height="${36 * s}" rx="${8 * s}" fill="${f}" ${st}/><rect x="${x - 21 * s}" y="${y - 20 * s}" width="${42 * s}" height="${24 * s}" rx="${4 * s}" fill="#fff" stroke="${k}" stroke-width="${1.4 * s}"/>${face(x, y - 8 * s, s * 0.75, mood, k)}<circle cx="${x - 30 * s}" cy="${y - 8 * s}" r="${4 * s}" fill="${t}" ${st}/><circle cx="${x + 30 * s}" cy="${y - 8 * s}" r="${4 * s}" fill="${t}" ${st}/>`;
    if (kind === "clock") return `${legs(28, 12)}${arms(30, 4, up)}<circle cx="${x - 20 * s}" cy="${y - 28 * s}" r="${9 * s}" fill="${t}" ${st}/><circle cx="${x + 20 * s}" cy="${y - 28 * s}" r="${9 * s}" fill="${t}" ${st}/><path d="M${x} ${y - 32 * s} v${-6 * s} M${x - 6 * s} ${y - 40 * s} h${12 * s}" ${st}/><circle cx="${x}" cy="${y}" r="${31 * s}" fill="${t}" ${st}/><circle cx="${x}" cy="${y}" r="${25 * s}" fill="${f}" ${st}/>${Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return `<path d="M${(x + Math.cos(a) * 21 * s).toFixed(1)} ${(y + Math.sin(a) * 21 * s).toFixed(1)} L${(x + Math.cos(a) * 24 * s).toFixed(1)} ${(y + Math.sin(a) * 24 * s).toFixed(1)}" stroke="${k}" stroke-width="${1.4 * s}"/>`; }).join("")}${face(x, y + 2 * s, s * 0.8, mood, k)}`;
    return "";
  }
  function effects(mood, x, y, s, R) {
    if (mood === 1) return Array.from({ length: 4 }, (_, i) => { const px = x + (i % 2 ? 46 : -50) * s + R() * 8, py = y - 30 * s + i * 16 * s; return `<path d="M${px} ${py - 7} L${px + 2} ${py - 2} L${px + 7} ${py} L${px + 2} ${py + 2} L${px} ${py + 7} L${px - 2} ${py + 2} L${px - 7} ${py} L${px - 2} ${py - 2}z" fill="#fff" stroke="#111" stroke-width="1.2"/>`; }).join("");
    if (mood === 2) return `<path d="M${x + 34 * s} ${y - 36 * s} q${6 * s} ${8 * s} 0 ${12 * s} q${-6 * s} ${-4 * s} 0 ${-12 * s}z" fill="#fff" stroke="#111" stroke-width="1.4"/>${Array.from({ length: 5 }, (_, i) => `<path d="M${x - 16 * s + i * 8 * s} ${y - 52 * s} v${14 * s}" stroke="#111" stroke-width="1.2"/>`).join("")}<text x="${x - 58 * s}" y="${y - 24 * s}" font-family="sans-serif" font-weight="900" font-size="${22 * s}" fill="#111" transform="rotate(-12 ${x - 58 * s} ${y - 24 * s})">!!</text>`;
    if (mood === 3) return `<text x="${x + 38 * s}" y="${y - 30 * s}" font-family="sans-serif" font-weight="bold" font-size="${14 * s}" fill="#111">Z</text><text x="${x + 50 * s}" y="${y - 44 * s}" font-family="sans-serif" font-weight="bold" font-size="${10 * s}" fill="#111">z</text><text x="${x + 58 * s}" y="${y - 54 * s}" font-family="sans-serif" font-weight="bold" font-size="${7 * s}" fill="#111">z</text>`;
    return "";
  }
  function komaSvg(kind, mood, seed) {
    const c = ctx();
    const R = rng(`k${seed}`);
    const W = 360, H = 200, x = 104, y = 112, s = 1.25;
    c.defs.push(`<pattern id="tone" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r="1" fill="#9a9a9a"/></pattern>`);
    let bg = `<rect width="${W}" height="${H}" fill="#fff"/>`;
    if (mood === 0) bg += `<rect y="${H - 34}" width="${W}" height="34" fill="url(#tone)"/><path d="M0 ${H - 34} H${W}" stroke="#111" stroke-width="1.5"/>${R() > 0.5 ? `<rect x="196" y="22" width="56" height="44" fill="#fff" stroke="#111" stroke-width="1.5"/><path d="M224 22 v44 M196 44 h56" stroke="#111" stroke-width="1.2"/>` : `<circle cx="226" cy="40" r="16" fill="#fff" stroke="#111" stroke-width="1.5"/><path d="M226 30 v10 l7 4" stroke="#111" stroke-width="1.5" fill="none"/>`}`;
    else if (mood === 1) bg += Array.from({ length: 36 }, (_, i) => { const a = (i / 36) * Math.PI * 2; return `<path d="M${x + Math.cos(a) * 64} ${y + Math.sin(a) * 64} L${x + Math.cos(a) * 400} ${y + Math.sin(a) * 400}" stroke="#bbb" stroke-width="${0.6 + R()}"/>`; }).join("");
    else if (mood === 2) bg += `<rect width="${W}" height="${H}" fill="#fff"/>${Array.from({ length: 70 }, (_, i) => { const a = (i / 70) * Math.PI * 2 + R() * 0.04, r0 = 70 + R() * 40, w = 0.012 + R() * 0.02; return `<path d="M${x + Math.cos(a - w) * 420} ${y + Math.sin(a - w) * 420} L${x + Math.cos(a) * r0} ${y + Math.sin(a) * r0} L${x + Math.cos(a + w) * 420} ${y + Math.sin(a + w) * 420}z" fill="#111"/>`; }).join("")}`;
    else bg += `<rect width="${W}" height="${H}" fill="url(#tone)"/>${Array.from({ length: 14 }, () => { const yy = R() * H; return `<path d="M${R() * W} ${yy} h${30 + R() * 90}" stroke="#fff" stroke-width="${1 + R() * 2}"/>`; }).join("")}`;
    return svgDoc(W, H, c, `${bg}${chara(kind, x, y, s, mood, MONO)}${effects(mood, x, y, s, R)}`);
  }
  const COVER = { if: ["#bfe0ff", "#5a9ef0", "#1c5cc4"], donut: ["#f3c27a", "#ff8fb8", "#d0507c"], warrior: ["#ffe0b8", "#e60012", "#7a0010"], cat: ["#ffd08a", "#3a5fcd", "#c06a10"], robot: ["#e8eef6", "#4fd3e4", "#0e7f9a"], clock: ["#ffd23a", "#e8343a", "#c27a00"] };
  function coverSvg(m) {
    const c = ctx();
    const [f, t, dark] = COVER[m.char] ?? COVER.if;
    const W = 120, H = 160;
    const title = m.title.length > 6 ? 15 : 20;
    return svgDoc(W, H, c, `<rect width="${W}" height="${H}" fill="${c.lg([[0, "#fff"], [1, shade(t, 0.55)]])}"/>
      ${Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2; return `<path d="M60 96 L${60 + Math.cos(a) * 160} ${96 + Math.sin(a) * 160}" stroke="${shade(t, 0.7)}" stroke-width="5"/>`; }).join("")}
      ${chara(m.char, 60, 100, 0.95, 1, { fill: f, tone: t, ink: "#222" })}
      <rect y="0" width="${W}" height="38" fill="${c.lg([[0, shade(dark, 0.2)], [1, dark]])}"/>
      ${outlined(60, 27, m.title, title, "#fff", "#000", 3)}
      <rect x="4" y="42" width="34" height="13" fill="#ffeb3b" stroke="#c00" stroke-width="1"/>${text(21, 52, m.genre, 8, "#c00")}
      <rect y="${H - 18}" width="${W}" height="18" fill="#fff" opacity=".85"/>${text(60, H - 5, m.author, 9, "#333")}`);
  }

  const img = (svg, alt, cls = "") => svg ? `<img class="pp-art ${cls}" src="${uri(svg)}" alt="${esc(alt || "")}" draggable="false">` : "";
  window.ptArt = {
    has: (icon) => !!P[ITEM_ART[icon] || icon],
    product: (icon, seed, name = "", lot = false) => img(productSvg((lot ? LOT_ART[icon] : ITEM_ART[icon]) || icon, seed, name), name),
    video: (v) => img(videoSvg(v), v.title),
    photo: (seed, alt, kind) => img(photoSvg(seed, kind), alt),
    koma: (kind, mood, seed) => img(komaSvg(kind, mood, seed), ""),
    cover: (m) => img(coverSvg(m), m.title),
  };
})();
