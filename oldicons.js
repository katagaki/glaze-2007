import fs from "node:fs/promises";
import path from "node:path";

const PAL = {
  gold: ["#fff7c4", "#ffcd2e", "#ee9600", "#8f5400"],
  red: ["#ffc0c0", "#f23c46", "#b8101e", "#76000e"],
  pink: ["#ffe2ef", "#ff86b8", "#dc3f7c", "#93174b"],
  blue: ["#d4e9ff", "#4f9bf0", "#1c5cc4", "#103a7c"],
  sky: ["#ffffff", "#e2f0ff", "#a8c8ee", "#46689a"],
  green: ["#dbffcc", "#5ccb4b", "#1e962a", "#0c5814"],
  orange: ["#ffe6b0", "#ffa42e", "#dc6600", "#853a00"],
  grey: ["#ffffff", "#d6d9e1", "#9599a8", "#474b58"],
  brown: ["#f7d8ae", "#c98a4c", "#8b5021", "#52300c"],
  paper: ["#ffffff", "#f7f8fb", "#d2d7e2", "#59617a"],
  purple: ["#ecdfff", "#a476ec", "#6834c2", "#3d1880"],
  cyan: ["#ddfcff", "#4fd3e4", "#0e98b6", "#085c72"],
  skin: ["#fff3e3", "#ffd3a2", "#e59d5c", "#8a5126"],
};
const RULES = {
  gold: "star sparkle sparkles crown trophy lightbulb zap folder folder-open coins bell bell-ring bell-off key key-round badge-dollar-sign lock lock-keyhole lock-open wand-sparkles concierge-bell ribbon dollar-sign bitcoin calculator medal award",
  red: "heart heart-crack heart-handshake calendar-heart flame gift flag bomb cherry party-popper megaphone circle-alert x circle-x volume-x message-square-heart trash trash-2 delete hand-heart swords drama shopping-bag",
  orange: "sun citrus cat dog squirrel rabbit triangle-alert egg-fried cake-slice rocket ticket tag paw-print footprints tornado pen-line pencil pencil-line pen-tool square-pen edit notebook-pen",
  brown: "briefcase briefcase-business coffee cookie wallet sofa package truck gavel scroll scroll-text library-big hand-platter utensils road store house home building-2 park shell turtle",
  green: "leaf tree-deciduous tree-palm tree-pine trees sprout trending-up chart-line chart-bar chart-column chart-candlestick chart-no-axes-combined activity banknote check circle-check square-check badge-check shield-check refresh-cw repeat rotate-ccw arrow-up upload download arrow-down gauge credit-card qr-code binary plus worm",
  pink: "donut ice-cream-cone smile smile-plus laugh flower-2 flower spray-can cup-soda",
  paper: "file file-text receipt newspaper copy clipboard clipboard-list calendar calendar-days form table rows-3 list-tree layout-grid signature text type section menu panda ghost save skull book-open",
  sky: "cloud cloud-rain cloud-snow cloud-lightning cloud-sun droplets mountain-snow plane rainbow",
  purple: "brain brain-circuit music radio headphones headset mic disc-3 dices gamepad-2 palette paintbrush paintbrush-vertical hash command option",
  cyan: "gem globe map map-pin target compass languages satellite-dish life-buoy",
  grey: "settings settings-2 cpu hard-drive keyboard camera paperclip ellipsis monitor tv smartphone phone mouse-pointer-2 plug scale hard-hat video volume-1 volume-2 code code-xml git-branch link search clock clock-3 timer alarm-clock thermometer pin chevron-down chevron-right chevron-left chevron-up arrow-left arrow-right panel-left sidebar-open square accessibility person-standing shirt umbrella log-in log-out",
  skin: "hand hand-fist hand-metal thumbs-up thumbs-down handshake biceps-flexed user user-plus user-round users contact",
};
const COLOR = new Map();
for (const [color, names] of Object.entries(RULES)) for (const n of names.split(" ")) if (!COLOR.has(n)) COLOR.set(n, color);
const colorFor = (n) => COLOR.get(n) ?? (/pen|pencil/.test(n) ? "orange" : "blue");

const SHADOW = `<filter id="sh" x="-15%" y="-15%" width="140%" height="140%"><feDropShadow dx=".5" dy=".8" stdDeviation=".55" flood-color="#000" flood-opacity=".32"/></filter>`;
const wrap = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24"><defs>${SHADOW}</defs><g filter="url(#sh)" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`;
const lg = (id, x1, y1, x2, y2, stops) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join("")}</linearGradient>`;
const hg = (id, stops) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient>`;
const rg = (id, cx, cy, r, stops) => `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("")}</radialGradient>`;

const person = (x, y, s, shirt, dark) => `
  <path d="M${x - 8.5 * s} ${y + 14 * s}v${-1.8 * s}c0-${3.6 * s} ${3.4 * s}-${6.2 * s} ${8.5 * s}-${6.2 * s}s${8.5 * s} ${2.6 * s} ${8.5 * s} ${6.2 * s}v${1.8 * s}Z" fill="url(#${shirt})" stroke="${dark}" stroke-width="1.2"/>
  <circle cx="${x}" cy="${y}" r="${4.6 * s}" fill="url(#skin)" stroke="#9a5a26" stroke-width="1.1"/>
  <path d="M${x - 4.4 * s} ${y - 1 * s}c${0.6 * s}-${2.4 * s} ${2.4 * s}-${3.6 * s} ${4.4 * s}-${3.6 * s} ${2.2 * s} 0 ${3.9 * s} ${1.3 * s} ${4.4 * s} ${3.5 * s}-${1.6 * s}-${0.9 * s}-${3.2 * s}-${1.2 * s}-${4.6 * s}-${1.2 * s}-${1.6 * s} 0-${3 * s} ${0.4 * s}-${4.2 * s} ${1.3 * s}Z" fill="#5a3412"/>`;
const SKIN = rg("skin", 10.5, 5.5, 7, [[0, "#fff1e0"], [0.6, "#ffcf9a"], [1, "#e09a5a"]]);

const HAND = {
  newspaper: `<defs>${lg("a", 0, 4, 0, 22, [[0, "#fff"], [1, "#d3d9e4"]])}${lg("b", 0, 6.5, 0, 9.5, [[0, "#7cb9ff"], [1, "#1c5cc4"]])}</defs>
    <path d="M6.5 2.5h15v17h-15z" fill="#e3e7ee" stroke="#6b738a" stroke-width="1.2"/>
    <path d="M2.5 4.5h16v17h-16z" fill="url(#a)" stroke="#4b5368" stroke-width="1.3"/>
    <path d="M4.6 6.6h11.8v2.9H4.6z" fill="url(#b)"/>
    <path d="M4.6 11.2h4.8v4.6H4.6z" fill="#aab6cc" stroke="#7d889e" stroke-width=".6"/>
    <path d="M11.2 11.6h5.2M11.2 13.5h5.2M11.2 15.4h5.2M4.6 17.8h11.8M4.6 19.6h7.4" fill="none" stroke="#8d95a8" stroke-width=".95"/>`,
  "cloud-sun": `<defs>${rg("s", 6.8, 6.6, 5.6, [[0, "#fffbd2"], [0.55, "#ffd12c"], [1, "#f29000"]])}${lg("c", 0, 8.4, 0, 20.4, [[0, "#fff"], [1, "#b2cbea"]])}</defs>
    <path d="M8 .9v2.2M.9 8h2.2M3 3l1.5 1.5M13 3l-1.5 1.5M3 13l1.5-1.5" fill="none" stroke="#f39a00" stroke-width="1.5"/>
    <circle cx="8" cy="8" r="4.3" fill="url(#s)" stroke="#cf6f00" stroke-width="1.2"/>
    <g fill="none" stroke="#55779f" stroke-width="2.6"><circle cx="9" cy="16.6" r="3.6"/><circle cx="14.2" cy="13.4" r="5"/><circle cx="19" cy="16.8" r="3.4"/><path d="M9 15.6h10v4.6H9z"/></g>
    <g fill="url(#c)"><circle cx="9" cy="16.6" r="3.6"/><circle cx="14.2" cy="13.4" r="5"/><circle cx="19" cy="16.8" r="3.4"/><path d="M9 15.6h10v4.6H9z"/></g>
    <path d="M10.6 11.4a3.6 3.6 0 0 1 2.4-2" fill="none" stroke="#fff" stroke-width="1"/>`,
  sparkles: `<defs>${rg("a", 9, 10, 9, [[0, "#fffbe2"], [0.5, "#ffd23c"], [1, "#ef9200"]])}</defs>
    <path d="M9.5 2.8Q10.3 10.7 17.6 11.5Q10.3 12.3 9.5 20.2Q8.7 12.3 1.4 11.5Q8.7 10.7 9.5 2.8Z" fill="url(#a)" stroke="#a35f00" stroke-width="1.1"/>
    <path d="M18.2 1.6Q18.6 5 21.8 5.4Q18.6 5.8 18.2 9.2Q17.8 5.8 14.6 5.4Q17.8 5 18.2 1.6Z" fill="url(#a)" stroke="#a35f00" stroke-width=".9"/>
    <path d="M18.6 14.6Q18.9 17 21.2 17.3Q18.9 17.6 18.6 20Q18.3 17.6 16 17.3Q18.3 17 18.6 14.6Z" fill="#ffe680" stroke="#a35f00" stroke-width=".8"/>`,
  "shopping-cart": `<defs>${lg("a", 0, 6, 0, 14.5, [[0, "#c4e2ff"], [1, "#3a80d6"]])}</defs>
    <path d="M1.6 3.6h2.9l2.7 12.2h12.1" fill="none" stroke="#2f3644" stroke-width="1.9"/>
    <path d="M5.3 6.1h16.2l-2 8.2H7.1z" fill="url(#a)" stroke="#1c4c8c" stroke-width="1.2"/>
    <path d="M9.2 6.6l.8 7.2M13.2 6.6v7.2M17.2 6.6l-.8 7.2M6.2 10.2h14.4" fill="none" stroke="#eaf5ff" stroke-width=".8"/>
    <circle cx="9" cy="19.6" r="1.9" fill="#444" stroke="#111" stroke-width=".8"/><circle cx="17.6" cy="19.6" r="1.9" fill="#444" stroke="#111" stroke-width=".8"/>
    <circle cx="8.5" cy="19.1" r=".55" fill="#bbb"/><circle cx="17.1" cy="19.1" r=".55" fill="#bbb"/>`,
  gavel: `<defs>${lg("h", 16.6, 5.4, 12.4, 9.6, [[0, "#f6cf98"], [0.45, "#c67c36"], [1, "#743c12"]])}${lg("k", 9.5, 11, 11, 12.5, [[0, "#eab676"], [1, "#8a4f1c"]])}${lg("b", 0, 16.6, 0, 22, [[0, "#c7884a"], [1, "#5c300c"]])}</defs>
    <path d="M11 18.3v2.2c0 .9 2.5 1.7 5.5 1.7s5.5-.8 5.5-1.7v-2.2" fill="url(#b)" stroke="#4a2408" stroke-width="1"/>
    <ellipse cx="16.5" cy="18.3" rx="5.5" ry="1.6" fill="#dba264" stroke="#4a2408" stroke-width="1"/>
    <path d="M13.72 6.72 15.28 8.28 6.78 16.78 5.22 15.22Z" fill="url(#k)" stroke="#4a2408" stroke-width="1"/>
    <path d="M12.38 1.14 20.86 9.62 16.62 13.86 8.14 5.38Z" fill="url(#h)" stroke="#4a2408" stroke-width="1.2"/>
    <path d="M13.79 2.55 9.55 6.79M19.45 8.21 15.21 12.45" fill="none" stroke="#5a2e0c" stroke-width="1"/>`,
  plane: `<defs>${lg("a", 10, 0, 14, 0, [[0, "#fff"], [0.6, "#dfe8f4"], [1, "#9fb3cc"]])}${lg("w", 0, 9, 0, 16, [[0, "#fff"], [1, "#b8c8de"]])}</defs>
    <g transform="rotate(45 12 12)">
    <path d="M10.4 9.2 1.5 14v1.6l8.9-2.4ZM13.6 9.2l8.9 4.8v1.6l-8.9-2.4Z" fill="url(#w)" stroke="#36527a" stroke-width="1.1"/>
    <path d="M10.4 18.2 7.2 20.2v1.3l4.2-.9ZM13.6 18.2l3.2 2v1.3l-4.2-.9Z" fill="#ec3a44" stroke="#8a0a10" stroke-width="1"/>
    <path d="M12 1.5c1.2 0 1.6 1.5 1.6 3v16c0 .6-.7 1-1.6 1s-1.6-.4-1.6-1v-16c0-1.5.4-3 1.6-3Z" fill="url(#a)" stroke="#36527a" stroke-width="1.1"/>
    <path d="M11.2 4.6c0-.9.3-1.6.8-1.6s.8.7.8 1.6Z" fill="#3a8ee8"/></g>`,
  briefcase: `<defs>${lg("a", 0, 7, 0, 21, [[0, "#d79a5c"], [0.5, "#a8642a"], [1, "#6e3a12"]])}${lg("g", 0, 11, 0, 14.5, [[0, "#fff2a0"], [1, "#d79a00"]])}</defs>
    <path d="M8.5 7V4.8c0-.9.6-1.5 1.5-1.5h4c.9 0 1.5.6 1.5 1.5V7" fill="none" stroke="#4a2408" stroke-width="1.8"/>
    <rect x="2" y="6.5" width="20" height="14.5" rx="1.6" fill="url(#a)" stroke="#4a2408" stroke-width="1.3"/>
    <path d="M2.6 12.6h18.8" fill="none" stroke="#5a2e0c" stroke-width="1"/>
    <path d="M3.6 8.1h16.8" fill="none" stroke="#f0c48e" stroke-width=".8"/>
    <rect x="10" y="11" width="4" height="3.4" rx=".6" fill="url(#g)" stroke="#7a4a00" stroke-width=".9"/>`,
  house: `<defs>${lg("r", 0, 2, 0, 12, [[0, "#ff7a6a"], [1, "#c8141e"]])}${lg("w", 0, 10, 0, 21, [[0, "#fffaf0"], [1, "#e6d2a8"]])}${lg("d", 0, 13, 0, 21, [[0, "#c0803e"], [1, "#7a4316"]])}${lg("g", 0, 13, 0, 17, [[0, "#d8efff"], [1, "#3a86e0"]])}</defs>
    <rect x="16.3" y="3.6" width="2.6" height="5" fill="#9a4a2a" stroke="#5a1a08" stroke-width="1"/>
    <path d="M4.5 10.8V21h15V10.8Z" fill="url(#w)" stroke="#6a4a2a" stroke-width="1.3"/>
    <path d="M12 2 1.5 11.3h21Z" fill="url(#r)" stroke="#7a0a10" stroke-width="1.3"/>
    <rect x="6.3" y="13.2" width="4.2" height="3.8" fill="url(#g)" stroke="#2a4a7a" stroke-width=".9"/>
    <path d="M8.4 13.2v3.8M6.3 15.1h4.2" fill="none" stroke="#fff" stroke-width=".7"/>
    <rect x="12.8" y="13.4" width="4.6" height="7.6" fill="url(#d)" stroke="#4a2408" stroke-width=".9"/>
    <circle cx="16.3" cy="17.4" r=".55" fill="#ffd24a"/>`,
  "gamepad-2": `<defs>${lg("a", 0, 6, 0, 20, [[0, "#f4f5f8"], [0.55, "#c3c7d1"], [1, "#8d929f"]])}</defs>
    <path d="M6.5 6.5h11c2.8 0 4.4 2 4.9 5.4l.6 4.4c.3 2.2-1.1 3.6-2.8 3.6-1.3 0-2.1-.7-2.9-1.9L16.2 16H7.8l-1.1 2c-.8 1.2-1.6 1.9-2.9 1.9-1.7 0-3.1-1.4-2.8-3.6l.6-4.4C2.1 8.5 3.7 6.5 6.5 6.5Z" fill="url(#a)" stroke="#4a4f5c" stroke-width="1.3"/>
    <path d="M6.6 7.7h10.8" fill="none" stroke="#fff" stroke-width=".8"/>
    <path d="M7 9.4v4.2M4.9 11.5h4.2" fill="none" stroke="#3a3e48" stroke-width="1.8" stroke-linecap="square"/>
    <circle cx="17.2" cy="9.4" r="1.05" fill="#2e8ef0" stroke="#0a3a8a" stroke-width=".5"/><circle cx="15.6" cy="11" r="1.05" fill="#ffd21a" stroke="#8a6a00" stroke-width=".5"/>
    <circle cx="18.8" cy="11" r="1.05" fill="#e8343a" stroke="#8a0a10" stroke-width=".5"/><circle cx="17.2" cy="12.6" r="1.05" fill="#3cc04a" stroke="#0a5a1a" stroke-width=".5"/>`,
  tv: `<defs>${lg("c", 0, 6, 0, 20, [[0, "#d8a06a"], [1, "#7a4416"]])}${lg("s", 0, 8, 0, 18, [[0, "#9fd4ff"], [1, "#1a4fa8"]])}</defs>
    <path d="M8 1.8 12 6l4-4.2" fill="none" stroke="#333" stroke-width="1.2"/>
    <path d="M5 20v1.6M19 20v1.6" fill="none" stroke="#4a2408" stroke-width="1.6"/>
    <rect x="1.5" y="6" width="21" height="14" rx="1.8" fill="url(#c)" stroke="#4a2408" stroke-width="1.3"/>
    <rect x="3.5" y="8" width="13" height="10" rx="1.6" fill="url(#s)" stroke="#1a2a4a" stroke-width="1"/>
    <path d="M4.3 8.8h11.4v3.4C11 11.3 7.5 12.5 4.3 13.9Z" fill="#fff" opacity=".35"/>
    <circle cx="19.5" cy="10" r="1.1" fill="#3a2a1a"/><circle cx="19.5" cy="13.4" r="1.1" fill="#3a2a1a"/>
    <path d="M18.3 16h2.4M18.3 17.4h2.4" fill="none" stroke="#3a2010" stroke-width=".7"/>`,
  ticket: `<defs>${lg("a", 0, 6, 0, 18, [[0, "#fff3a8"], [0.5, "#ffc93a"], [1, "#f08c00"]])}</defs>
    <path d="M2 6.5h20v3.2a2.3 2.3 0 0 0 0 4.6v3.2H2v-3.2a2.3 2.3 0 0 0 0-4.6Z" fill="url(#a)" stroke="#9a5a00" stroke-width="1.3"/>
    <path d="M15.5 7.6v8.8" fill="none" stroke="#b86e00" stroke-width="1" stroke-dasharray="1.2 1.1" stroke-linecap="butt"/>
    <path d="M4.8 10h8M4.8 12h6.2M4.8 14h7.4" fill="none" stroke="#d2421c" stroke-width="1.1"/>
    <circle cx="18.6" cy="12" r="1.6" fill="#e8343a" stroke="#8a0a10" stroke-width=".7"/>`,
  "chart-candlestick": `<defs>${hg("g1", [[0, "#c8f7b4"], [1, "#249a2a"]])}${hg("g2", [[0, "#c4e2ff"], [1, "#1c5cc4"]])}${hg("g3", [[0, "#ffc4bc"], [1, "#c8141e"]])}</defs>
    <path d="M2.6 2.6v18.6h18.8" fill="none" stroke="#4a5060" stroke-width="1.4"/>
    <path d="M5 13.2h3.4v7.2H5z" fill="url(#g1)" stroke="#1d5c1a" stroke-width=".8"/>
    <path d="M10 9.6h3.4v10.8H10z" fill="url(#g2)" stroke="#173f80" stroke-width=".8"/>
    <path d="M15 6h3.4v14.4H15z" fill="url(#g3)" stroke="#8a0a10" stroke-width=".8"/>
    <path d="M4.4 11.4 9.6 6.6l3 2.4 7-6.6M16.4 2.3h3.3v3.3" fill="none" stroke="#7a4800" stroke-width="2.8"/>
    <path d="M4.4 11.4 9.6 6.6l3 2.4 7-6.6M16.4 2.3h3.3v3.3" fill="none" stroke="#ffd23a" stroke-width="1.4"/>`,
  utensils: `<defs>${hg("m", [[0, "#fff"], [0.55, "#cdd2db"], [1, "#7e8596"]])}${hg("w", [[0, "#c88a52"], [1, "#6a3610"]])}</defs>
    <path d="M3 2.5H4V7.4H5.2V2.5H6.2V7.4H7.4V2.5H8.4V8.4C8.4 9.9 7.6 10.8 6.6 11.1V21C6.6 21.6 6.2 22 5.7 22S4.8 21.6 4.8 21V11.1C3.8 10.8 3 9.9 3 8.4Z" fill="none" stroke="#4d5363" stroke-width="1.3"/>
    <path d="M3 2.5H4V7.4H5.2V2.5H6.2V7.4H7.4V2.5H8.4V8.4C8.4 9.9 7.6 10.8 6.6 11.1V21C6.6 21.6 6.2 22 5.7 22S4.8 21.6 4.8 21V11.1C3.8 10.8 3 9.9 3 8.4Z" fill="url(#m)"/>
    <path d="M14.4 2.2C16.8 3 18.2 5.8 18.2 9.6 18.2 11.4 17.6 12.4 16.8 12.8H14.4Z" fill="url(#m)" stroke="#4d5363" stroke-width="1.1"/>
    <rect x="14.2" y="12.4" width="2.8" height="9.6" rx="1.3" fill="url(#w)" stroke="#3a1a04" stroke-width="1"/>`,
  heart: `<defs>${rg("a", 8, 7, 14, [[0, "#ff9a9a"], [0.45, "#f22a3a"], [1, "#a00018"]])}${lg("g", 0, 5, 0, 10.5, [[0, "#fff", 0.9], [1, "#fff", 0]])}</defs>
    <path d="M12 21.2 3.6 13.1C1.3 10.9 1 7.3 3.1 5.1c2.1-2.2 5.6-2.1 7.6.2L12 6.8l1.3-1.5c2-2.3 5.5-2.4 7.6-.2 2.1 2.2 1.8 5.8-.5 8Z" fill="url(#a)" stroke="#7a0010" stroke-width="1.3"/>
    <path d="M4.4 6.2c1.4-1.5 3.8-1.4 5.1.2l.7.8c-1.6.5-3.9 1.4-6.4 3.1-.6-1.4-.4-3 .6-4.1Z" fill="url(#g)"/>`,
  "message-circle": `<defs>${lg("a", 0, 3, 0, 20, [[0, "#fff"], [0.55, "#cfe6ff"], [1, "#8dbbea"]])}</defs>
    <path d="M12 3c5.5 0 9.5 3.4 9.5 7.6S17.5 18.2 12 18.2c-1 0-2-.1-2.9-.3L4 21l1.3-4.4C3.6 15.2 2.5 13 2.5 10.6 2.5 6.4 6.5 3 12 3Z" fill="url(#a)" stroke="#2f5f9e" stroke-width="1.3"/>
    <path d="M5.2 8.4c1-2.4 3.7-3.9 6.8-3.9" fill="none" stroke="#fff" stroke-width="1.2"/>`,
  search: `<defs>${rg("a", 8.4, 7.6, 8.2, [[0, "#fff"], [0.55, "#d4ecff"], [1, "#84b8e6"]])}</defs>
    <path d="M15.4 15.4 21 21" fill="none" stroke="#222" stroke-width="4.4"/>
    <path d="M15.4 15.4 21 21" fill="none" stroke="#707684" stroke-width="2.3"/>
    <circle cx="10" cy="10" r="6.9" fill="url(#a)" stroke="#3e4a5c" stroke-width="2.2"/>
    <circle cx="10" cy="10" r="6.9" fill="none" stroke="#c9d1dc" stroke-width=".7"/>
    <path d="M6.4 8.7a4 4 0 0 1 3.2-3" fill="none" stroke="#fff" stroke-width="1.3"/>`,
  user: `<defs>${SKIN}${lg("b", 0, 13, 0, 22, [[0, "#8cc4ff"], [0.5, "#3a86e0"], [1, "#1a4fa0"]])}</defs>${person(12, 7.6, 1, "b", "#173f80")}`,
  users: `<defs>${SKIN}${lg("b", 0, 13, 0, 22, [[0, "#8cc4ff"], [0.5, "#3a86e0"], [1, "#1a4fa0"]])}${lg("g", 0, 12, 0, 20, [[0, "#b8f0a8"], [0.5, "#4cb848"], [1, "#1e7a22"]])}</defs>${person(16.6, 6.8, 0.78, "g", "#145a18")}${person(9, 8.4, 0.86, "b", "#173f80")}`,
  star: `<defs>${rg("a", 10, 8, 12, [[0, "#fffbe0"], [0.45, "#ffd02e"], [1, "#ee8a00"]])}</defs>
    <path d="M12 1.8l3.1 6.4 7 1-5.1 4.9 1.2 7L12 17.8l-6.2 3.3 1.2-7L1.9 9.2l7-1Z" fill="url(#a)" stroke="#a25e00" stroke-width="1.3"/>
    <path d="M10.6 5.6 9.5 7.9" fill="none" stroke="#fff" stroke-width="1"/>`,
  mail: `<defs>${lg("a", 0, 5, 0, 20, [[0, "#fff"], [1, "#d8dde8"]])}</defs>
    <rect x="2" y="5" width="20" height="14.5" rx="1" fill="url(#a)" stroke="#4d5a73" stroke-width="1.3"/>
    <path d="M2.8 18.7 9.6 11.6M21.2 18.7 14.4 11.6" fill="none" stroke="#9aa4b8" stroke-width=".9"/>
    <path d="M2.6 5.8 12 13.2l9.4-7.4" fill="#eef1f7" stroke="#4d5a73" stroke-width="1.2"/>
    <rect x="16.6" y="6.6" width="3.4" height="2.6" fill="#e8343a" opacity=".85"/>`,
  gift: `<defs>${lg("r", 0, 8, 0, 22, [[0, "#ff6a6a"], [1, "#b80c1e"]])}${hg("y", [[0, "#fff2a0"], [1, "#e3a000"]])}</defs>
    <rect x="3.5" y="11" width="17" height="10.5" fill="url(#r)" stroke="#7a0010" stroke-width="1.2"/>
    <rect x="2.2" y="7.5" width="19.6" height="4" fill="url(#r)" stroke="#7a0010" stroke-width="1.2"/>
    <rect x="10.6" y="7.5" width="2.8" height="14" fill="url(#y)" stroke="#9a6400" stroke-width=".8"/>
    <path d="M12 7.3C10.6 4 7 2.8 6 4.6c-.9 1.7 1.9 3 6 2.7Zm0 0c1.4-3.3 5-4.5 6-2.7.9 1.7-1.9 3-6 2.7Z" fill="#ffd23a" stroke="#9a6400" stroke-width="1"/>`,
  "folder-open": `<defs>${lg("b", 0, 4, 0, 20, [[0, "#ffe27a"], [1, "#e0a000"]])}${lg("f", 0, 9, 0, 20, [[0, "#fff3b0"], [0.5, "#ffd24a"], [1, "#e89c00"]])}</defs>
    <path d="M2 5.5c0-.6.4-1 1-1h5.2l2 2H19c.6 0 1 .4 1 1V19H2Z" fill="url(#b)" stroke="#94600a" stroke-width="1.2"/>
    <rect x="5" y="8" width="13" height="9" fill="#fff" stroke="#9aa3b5" stroke-width=".8"/>
    <path d="M7 10.6h8M7 12.4h6" fill="none" stroke="#b8c0ce" stroke-width=".8"/>
    <path d="M2 19 5 10.6c.2-.5.6-.8 1.1-.8H22c.7 0 1.2.7.9 1.3L20 19Z" fill="url(#f)" stroke="#94600a" stroke-width="1.2"/>`,
  donut: `<defs>${rg("d", 12, 12, 10, [[0.3, "#ecb578"], [1, "#a8642a"]])}${rg("i", 9.5, 8.5, 11, [[0, "#ffe0ee"], [0.55, "#ff8ac0"], [1, "#e0508c"]])}</defs>
    <path d="M12 2.4a9.6 9.6 0 1 0 0 19.2a9.6 9.6 0 1 0 0-19.2ZM12 8.6a3.4 3.4 0 1 1 0 6.8a3.4 3.4 0 1 1 0-6.8Z" fill="url(#d)" fill-rule="evenodd" stroke="#7a4012" stroke-width="1.1"/>
    <path d="M12 3.8a8.2 8.2 0 1 0 0 16.4a8.2 8.2 0 1 0 0-16.4ZM12 7.8a4.2 4.2 0 1 1 0 8.4a4.2 4.2 0 1 1 0-8.4Z" fill="url(#i)" fill-rule="evenodd" stroke="#c23a72" stroke-width=".7"/>
    <path d="M8 6.6l1.2.6M15.6 17.2l.8.9" fill="none" stroke="#ffe14a" stroke-width="1.1"/><path d="M15.6 6l-.9 1M6.3 12.6l.9.8" fill="none" stroke="#5ab0ff" stroke-width="1.1"/>
    <path d="M17.6 10.4l.4 1.2M9.6 17.4l1.2-.3" fill="none" stroke="#fff" stroke-width="1.1"/><path d="M12.6 5.2h1.2M5.8 9.2l.5-1" fill="none" stroke="#5ad05a" stroke-width="1.1"/>`,
  bell: `<defs>${lg("a", 5, 0, 19, 0, [[0, "#ffe680"], [0.45, "#ffc21a"], [1, "#c47a00"]])}</defs>
    <circle cx="12" cy="2.4" r="1.1" fill="#ffd24a" stroke="#8a5200" stroke-width=".8"/>
    <circle cx="12" cy="19.6" r="2.1" fill="#ffd24a" stroke="#8a5200" stroke-width="1"/>
    <path d="M12 3.2c-3.6 0-6.2 2.6-6.2 6.2v3.9l-2.2 3.9h16.8l-2.2-3.9V9.4c0-3.6-2.6-6.2-6.2-6.2Z" fill="url(#a)" stroke="#8a5200" stroke-width="1.3"/>
    <path d="M8.4 7.2c.6-1.3 1.6-2 2.9-2.2" fill="none" stroke="#fff" stroke-width="1.1"/>`,
  coins: `<defs>${hg("a", [[0, "#fff0a0"], [0.5, "#ffc91c"], [1, "#c47e00"]])}${rg("t", 14, 6.5, 7.5, [[0, "#fffbe0"], [0.6, "#ffd23a"], [1, "#e49400"]])}</defs>
    <path d="M2 17v2.4c0 1.4 2.9 2.6 6.5 2.6s6.5-1.2 6.5-2.6V17" fill="url(#a)" stroke="#8a5200" stroke-width="1"/>
    <ellipse cx="8.5" cy="17" rx="6.5" ry="2.6" fill="url(#a)" stroke="#8a5200" stroke-width="1"/>
    <path d="M2 13v2.4c0 1.4 2.9 2.6 6.5 2.6s6.5-1.2 6.5-2.6V13" fill="url(#a)" stroke="#8a5200" stroke-width="1"/>
    <ellipse cx="8.5" cy="13" rx="6.5" ry="2.6" fill="url(#a)" stroke="#8a5200" stroke-width="1"/>
    <circle cx="15.5" cy="9" r="6.5" fill="url(#t)" stroke="#8a5200" stroke-width="1.2"/>
    <circle cx="15.5" cy="9" r="4.4" fill="none" stroke="#c98a00" stroke-width=".9"/>
    <path d="M13.6 6.8 15.5 9l1.9-2.2M15.5 9v3.2M13.9 9.9h3.2M13.9 11.2h3.2" fill="none" stroke="#a86800" stroke-width=".9"/>`,
};
HAND.glaze = `<defs>${rg("d", 11.5, 13, 9.8, [[0.35, "#ffe2a8"], [0.75, "#eaa24a"], [1, "#a8561a"]])}${rg("g", 8.5, 8.5, 12, [[0, "#ffb0a8"], [0.45, "#f5242e"], [1, "#a0000e"]])}${rg("s", 19.6, 4.6, 3.6, [[0, "#fffbe0"], [0.55, "#ffe600"], [1, "#ff9000"]])}</defs>
    <path d="M11.5 3.2a9.8 9.8 0 1 0 0 19.6a9.8 9.8 0 1 0 0-19.6ZM11.5 10.1a2.9 2.9 0 1 1 0 5.8a2.9 2.9 0 1 1 0-5.8Z" fill="url(#d)" fill-rule="evenodd" stroke="#7a3a0c" stroke-width="1.1"/>
    <path d="M19.75 13.00 19.64 13.86 19.36 14.67 18.98 15.43 18.61 16.16 18.27 16.91 17.94 17.68 17.57 18.47 17.10 19.22 16.51 19.90 15.80 20.44 15.00 20.85 14.15 21.15 13.28 21.36 12.39 21.49 11.50 21.54 10.61 21.47 9.74 21.28 8.92 20.95 8.15 20.51 7.45 20.02 6.77 19.51 6.10 19.00 5.44 18.46 4.82 17.86 4.29 17.16 3.92 16.37 3.74 15.52 3.70 14.66 3.73 13.82 3.75 13.00 3.73 12.18 3.70 11.34 3.75 10.48 3.97 9.65 4.38 8.89 4.97 8.25 5.63 7.71 6.30 7.22 6.94 6.72 7.56 6.18 8.22 5.64 8.97 5.20 9.79 4.93 10.65 4.88 11.50 5.00 12.32 5.21 13.11 5.42 13.91 5.58 14.73 5.74 15.56 5.96 16.34 6.34 17.01 6.89 17.52 7.58 17.91 8.34 18.24 9.11 18.58 9.85 18.97 10.57 19.35 11.33 19.64 12.14ZM11.5 9.4a3.6 3.6 0 1 1 0 7.2a3.6 3.6 0 1 1 0-7.2Z" fill="url(#g)" fill-rule="evenodd" stroke="#7a0010" stroke-width=".9"/>
    <path d="M5.4 10.6c.9-2.6 3.2-4.3 6-4.4" fill="none" stroke="#fff" stroke-width="1.4" opacity=".9"/>
    <path d="M9.2 11.4c.5-.9 1.3-1.3 2.3-1.3" fill="none" stroke="#fff" stroke-width=".7" opacity=".6"/>
    <path d="M14.6 8.2l1.2.5M16.6 15.6l.6 1.1M7.2 16.2l1.2-.4M12.6 19l1.2.2" fill="none" stroke="#ffe14a" stroke-width="1"/>
    <path d="M15.8 11l.9.8M9.4 18.4l.3-1.2M6.2 13.4l.2 1.1" fill="none" stroke="#fff" stroke-width="1"/>
    <path d="M13.4 6.6l1.1-.3M17.4 12.6l.2 1.2" fill="none" stroke="#4aa8ff" stroke-width="1"/>
    <path d="M19.6 .9Q20 4.2 23.1 4.6Q20 5 19.6 8.3Q19.2 5 16.1 4.6Q19.2 4.2 19.6 .9Z" fill="url(#s)" stroke="#c2410c" stroke-width=".8"/>`;
const ALIAS = { home: "house", "user-round": "user", "circle-user": "user" };

const ELEMENT = /<(path|circle|rect|ellipse|line|polyline|polygon)\b([^>]*?)\s*\/?>/g;
const attr = (attrs, name) => attrs.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`))?.[1];
const n = (v) => Number(v ?? 0);
const ARGS = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7 };

function analyzePath(d) {
  const t = d.match(/[a-zA-Z]|-?(?:\d*\.\d+|\d+\.?)(?:e[-+]?\d+)?/g) || [];
  const pts = [];
  let i = 0, cmd = "M", x = 0, y = 0, sx = 0, sy = 0, closed = false;
  while (i < t.length) {
    if (/[a-zA-Z]/.test(t[i])) {
      cmd = t[i++];
      if (cmd === "z" || cmd === "Z") { x = sx; y = sy; closed = true; continue; }
    }
    const C = cmd.toUpperCase(), rel = cmd !== C, count = ARGS[C];
    if (!count) break;
    const a = t.slice(i, i + count).map(Number);
    i += count;
    if (a.length < count || a.some(Number.isNaN)) break;
    const ox = rel ? x : 0, oy = rel ? y : 0;
    if (C === "M") { x = ox + a[0]; y = oy + a[1]; sx = x; sy = y; cmd = rel ? "l" : "L"; closed = false; }
    else if (C === "L" || C === "T") { x = ox + a[0]; y = oy + a[1]; }
    else if (C === "H") x = ox + a[0];
    else if (C === "V") y = oy + a[0];
    else if (C === "C") { pts.push([ox + a[0], oy + a[1]], [ox + a[2], oy + a[3]]); x = ox + a[4]; y = oy + a[5]; }
    else if (C === "S" || C === "Q") { pts.push([ox + a[0], oy + a[1]]); x = ox + a[2]; y = oy + a[3]; }
    else if (C === "A") {
      const nx = ox + a[5], ny = oy + a[6], dx = nx - x, dy = ny - y, c = Math.hypot(dx, dy) || 1e-6;
      const r = Math.max(a[0], a[1], c / 2), h = Math.sqrt(Math.max(0, r * r - (c / 2) ** 2));
      const s = a[3] ? r + h : r - h, dir = a[4] ? 1 : -1, ux = (dy / c) * dir, uy = (-dx / c) * dir;
      const mx = (x + nx) / 2, my = (y + ny) / 2;
      pts.push([mx + ux * s, my + uy * s]);
      if (a[3]) { const cx = mx + ux * (s - r), cy = my + uy * (s - r); pts.push([cx - r, cy], [cx + r, cy], [cx, cy - r], [cx, cy + r]); }
      x = nx; y = ny;
    }
    pts.push([x, y]);
  }
  const first = pts[0];
  return { pts, closed: closed || (first && Math.hypot(first[0] - x, first[1] - y) < 0.05 && pts.length > 2) };
}

function describe(tag, attrs) {
  let pts = [], closed = false;
  if (tag === "circle") { const cx = n(attr(attrs, "cx")), cy = n(attr(attrs, "cy")), r = n(attr(attrs, "r")); pts = [[cx - r, cy - r], [cx + r, cy + r]]; closed = true; }
  else if (tag === "ellipse") { const cx = n(attr(attrs, "cx")), cy = n(attr(attrs, "cy")), rx = n(attr(attrs, "rx")), ry = n(attr(attrs, "ry")); pts = [[cx - rx, cy - ry], [cx + rx, cy + ry]]; closed = true; }
  else if (tag === "rect") { const x = n(attr(attrs, "x")), y = n(attr(attrs, "y")); pts = [[x, y], [x + n(attr(attrs, "width")), y + n(attr(attrs, "height"))]]; closed = true; }
  else if (tag === "line") pts = [[n(attr(attrs, "x1")), n(attr(attrs, "y1"))], [n(attr(attrs, "x2")), n(attr(attrs, "y2"))]];
  else if (tag === "polyline" || tag === "polygon") { const v = (attr(attrs, "points") || "").trim().split(/[\s,]+/).map(Number); for (let k = 0; k + 1 < v.length; k += 2) pts.push([v[k], v[k + 1]]); closed = tag === "polygon"; }
  else if (tag === "path") ({ pts, closed } = analyzePath(attr(attrs, "d") || ""));
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const box = pts.length ? [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] : [0, 0, 0, 0];
  return { tag, attrs, closed, box, w: box[2] - box[0], h: box[3] - box[1] };
}
const inside = (a, b, pad = 0.6) => a.box[0] >= b[0] - pad && a.box[1] >= b[1] - pad && a.box[2] <= b[2] + pad && a.box[3] <= b[3] + pad;
const markup = (list, extra = "") => list.map((e) => `<${e.tag}${e.attrs}${extra}/>`).join("");
const mix = (a, b, t) => "#" + [1, 3, 5].map((k) => Math.round(parseInt(a.slice(k, k + 2), 16) * (1 - t) + parseInt(b.slice(k, k + 2), 16) * t).toString(16).padStart(2, "0")).join("");

function convert(name, svg) {
  const els = [...svg.matchAll(ELEMENT)].map((m) => describe(m[1], " " + m[2].replace(/\s(?:fill|stroke|stroke-width|class)="[^"]*"/g, "").trim()));
  const [light, fill, deep, dark] = PAL[colorFor(name)];
  const big = els.filter((e) => e.closed && e.w > 3 && e.h > 3);
  const dots = els.filter((e) => e.closed && !big.includes(e));
  const open = els.filter((e) => !e.closed);
  const defs = lg("f", 0, 2, 0, 22, [[0, light], [0.5, fill], [1, deep]]) + lg("f2", 0, 2, 0, 22, [[0, "#ffffff"], [1, mix(light, fill, 0.35)]]);
  if (!big.length) {
    const all = [...open, ...dots];
    return wrap(`<defs>${defs}</defs><g fill="none" stroke="${dark}" stroke-width="3.5">${markup(all)}</g><g fill="none" stroke="url(#f)" stroke-width="1.9">${markup(all)}</g><g fill="none" stroke="#fff" stroke-opacity=".55" stroke-width=".55" transform="translate(-.3 -.45)">${markup(all)}</g>`);
  }
  const union = [Math.min(...big.map((e) => e.box[0])), Math.min(...big.map((e) => e.box[1])), Math.max(...big.map((e) => e.box[2])), Math.max(...big.map((e) => e.box[3]))];
  const depth = (e) => big.filter((o) => o !== e && o.w * o.h > e.w * e.h && inside(e, o.box, 0.1)).length;
  const detail = open.filter((e) => inside(e, union));
  const tube = open.filter((e) => !detail.includes(e));
  const fills = big.map((e) => `<${e.tag}${e.attrs} fill="url(#${depth(e) % 2 ? "f2" : "f"})"/>`).join("");
  const gloss = lg("g", 0, 1, 0, 12.5, [[0, "#ffffff", 0.75], [1, "#ffffff", 0]]);
  return wrap(`<defs>${defs}${gloss}<clipPath id="c">${markup(big)}</clipPath></defs>
    <g stroke="none">${fills}</g><ellipse cx="9" cy="2" rx="16" ry="10.5" fill="url(#g)" clip-path="url(#c)"/>
    <g fill="none" stroke="${dark}" stroke-width="3.1">${markup(tube)}</g><g fill="none" stroke="url(#f)" stroke-width="1.6">${markup(tube)}</g>
    <g fill="none" stroke="${dark}" stroke-width="1.35">${markup(detail)}${markup(big)}</g><g fill="${dark}" stroke="none">${markup(dots)}</g>`);
}

const cache = new Map();
export async function oldIcon(name, root) {
  if (cache.has(name)) return cache.get(name);
  const hand = HAND[name] ?? HAND[ALIAS[name]];
  let svg = null;
  if (hand) svg = wrap(hand);
  else {
    try { svg = convert(name, await fs.readFile(path.join(root, "node_modules/lucide-static/icons", `${name}.svg`), "utf8")); } catch { svg = null; }
  }
  if (svg) cache.set(name, svg);
  return svg;
}
