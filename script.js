/* =========================================================================
   DIGITAL GARDEN — vanilla JS port of CozyGarden.jsx
   Same design, animations, routing logic, functions, and theme.
   ========================================================================= */

(function () {
"use strict";

/* ----------------------------- constants ----------------------------- */

const STORAGE_KEY = "cozy-garden-v2";
const OLD_STORAGE_KEY = "digital-garden-user-v1";

const ACTIONS = [
  { id: "recycling", label: "Recycling", unit: "items", icon: "recycle", co2: 0.45,
    desc: "Every sorted item is one less thing rotting in a landfill.", grows: "flowers", color: "#FF8964" },
  { id: "cycling", label: "Cycling", unit: "km", icon: "bike", co2: 0.21,
    desc: "Pedal power instead of a tailpipe — butterflies love it.", grows: "butterflies", color: "#C9B6F0" },
  { id: "energy", label: "Energy Saving", unit: "kWh", icon: "zap", co2: 0.42,
    desc: "Every kWh you don't draw is carbon left in the ground.", grows: "tree height", color: "#FFD24C" },
  { id: "water", label: "Water Conservation", unit: "liters", icon: "droplet", co2: 0.03,
    desc: "Shorter showers and fixed leaks keep the pond full.", grows: "the pond", color: "#5FC7E0" },
  { id: "trees", label: "Tree Planting", unit: "trees", icon: "tree-pine", co2: 21,
    desc: "Nature's original carbon capture technology.", grows: "new trees", color: "#5FC79E" },
];

const LEVELS = [
  { name: "Seedling", min: 0, emoji: "🌱" },
  { name: "Sprout", min: 20, emoji: "🌿" },
  { name: "Sapling", min: 60, emoji: "🌳" },
  { name: "Young Forest", min: 150, emoji: "🌲" },
  { name: "Forest Guardian", min: 300, emoji: "🌍" },
];

const BADGES = [
  { id: "seed", name: "First Seed", emoji: "🌱", desc: "Log your very first eco action.",
    test: (s) => Object.values(s.actions).some((v) => v > 0) },
  { id: "warrior", name: "Eco Warrior", emoji: "🌳", desc: "Save 50 kg of CO₂.",
    test: (s) => s.carbonSaved >= 50 },
  { id: "guardian", name: "Nature Guardian", emoji: "🦋", desc: "Log activity in 3 different categories.",
    test: (s) => Object.values(s.actions).filter((v) => v > 0).length >= 3 },
  { id: "champion", name: "Climate Champion", emoji: "🌎", desc: "Save 200 kg of CO₂.",
    test: (s) => s.carbonSaved >= 200 },
  { id: "builder", name: "Forest Builder", emoji: "🌲", desc: "Plant 5 trees.",
    test: (s) => s.actions.trees >= 5 },
  { id: "streak7", name: "Week Streak", emoji: "🔥", desc: "Log something 7 days in a row.",
    test: (s) => s.streak >= 7 },
];

const SHOP_ITEMS = [
  { id: "mushroom", name: "Mushroom Patch", cost: 8, emoji: "🍄", x: 120, y: 330, desc: "A cluster of cheerful toadstools." },
  { id: "gnome", name: "Garden Gnome", cost: 15, emoji: "🧙", x: 520, y: 326, desc: "Keeps a friendly watch over things." },
  { id: "lantern", name: "Hanging Lantern", cost: 18, emoji: "🏮", x: 612, y: 250, desc: "Glows warmly come dusk." },
  { id: "bench", name: "Cozy Bench", cost: 22, emoji: "🪑", x: 420, y: 332, desc: "A spot to sit and admire it all." },
  { id: "fountain", name: "Stone Fountain", cost: 35, emoji: "⛲", x: 300, y: 322, desc: "The gentle trickle of water." },
  { id: "fairylights", name: "Fairy Lights", cost: 28, emoji: "🎐", x: 560, y: 195, desc: "Twinkling lights overhead." },
];

const DEMO_LOGS = Array.from({ length: 18 }).map((_, i) => {
  const a = ACTIONS[i % 5];
  const amount = [4, 8, 1, 12, 2][i % 5];
  const daysAgo = Math.floor(i * 1.4);
  return { id: `demo-${i}`, actionId: a.id, amount, ts: Date.now() - daysAgo * 86400000 };
});

const COMMUNITY_STATS = [
  { label: "Carbon Saved", value: 1284560, unit: "kg", icon: "leaf" },
  { label: "Trees Planted", value: 48210, unit: "", icon: "tree-pine" },
  { label: "Water Conserved", value: 3204800, unit: "L", icon: "droplet" },
  { label: "Energy Saved", value: 980400, unit: "kWh", icon: "zap" },
  { label: "Active Members", value: 215300, unit: "", icon: "users" },
];

const LEADERBOARD = [
  { name: "Yuki M.", kg: 412 }, { name: "Carlos D.", kg: 366 }, { name: "Priya S.", kg: 298 },
  { name: "Tom B.", kg: 251 }, { name: "Anya K.", kg: 190 }, { name: "Leo F.", kg: 144 },
];

const TIPS = [
  { icon: "zap", text: "Unplug chargers and appliances on standby — phantom load adds up fast." },
  { icon: "bike", text: "Swap one car trip a week for a bike ride or a walk." },
  { icon: "droplet", text: "Carry a reusable bottle; bottled water has a surprisingly large footprint." },
  { icon: "recycle", text: "Plan meals ahead — food waste is one of the biggest hidden emitters." },
  { icon: "sun", text: "Switch remaining bulbs to LED; they use roughly 75% less energy." },
];

const CRITTERS = ["🦔", "🐿️", "🐝", "🐌", "🐞"];

const NAV = [
  { id: "home", label: "Home", icon: "home" },
  { id: "dashboard", label: "Dashboard", icon: "layout-dashboard" },
  { id: "garden", label: "Garden", icon: "sprout" },
  { id: "actions", label: "Actions", icon: "recycle" },
  { id: "journal", label: "Journal", icon: "book-open" },
  { id: "community", label: "Community", icon: "users" },
  { id: "achievements", label: "Achievements", icon: "award" },
];

const AVATARS = ["🌿", "🌳", "🌸", "🦋", "🌍", "🐦"];

const SEASONS = {
  spring: { sky: ["#FFE3C7", "#FFD3E0"], leaf: "#7FD8A0", blossom: "#FFB1D2", ground: "#BFE6C9" },
  summer: { sky: ["#FFD9A8", "#FFC6B0"], leaf: "#3F8F5F", blossom: null, ground: "#9CDFB0" },
  autumn: { sky: ["#FFCB9C", "#F2A6C9"], leaf: "#E07A3F", blossom: "#E2622C", ground: "#E6C68F" },
  winter: { sky: ["#D9E6F2", "#E3D6FB"], leaf: "#CFE3DA", blossom: "#FFFFFF", ground: "#EFF3F0" },
};

/* ------------------------------ helpers ------------------------------ */

const rid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);
const fmt = (n) => Math.round(n * 10) / 10;
const fmtBig = (n) => Math.round(n).toLocaleString("en-US");
const dateKey = (ts) => new Date(ts).toISOString().slice(0, 10);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function disp(kgVal, units) {
  const v = units === "lb" ? kgVal * 2.20462 : kgVal;
  return `${fmt(v)} ${units === "lb" ? "lb" : "kg"}`;
}
function timeAgo(ts) {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}
function aggFromLogs(logs) {
  const agg = { recycling: 0, cycling: 0, energy: 0, water: 0, trees: 0 };
  logs.forEach((l) => { agg[l.actionId] = (agg[l.actionId] || 0) + l.amount; });
  return agg;
}
function computeCarbon(agg) {
  return ACTIONS.reduce((sum, a) => sum + (agg[a.id] || 0) * a.co2, 0);
}
function computeScore(carbonSaved, streak) {
  return Math.max(6, Math.min(100, Math.round(carbonSaved * 0.35 + streak * 1.1 + 6)));
}
function computeLevel(carbonSaved) {
  let lvl = LEVELS[0];
  for (const l of LEVELS) if (carbonSaved >= l.min) lvl = l;
  const idx = LEVELS.indexOf(lvl);
  return { ...lvl, idx, next: LEVELS[idx + 1] };
}
function computeStreak(logs) {
  const days = new Set(logs.map((l) => dateKey(l.ts)));
  let cursor = new Date();
  if (!days.has(dateKey(cursor.getTime()))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (days.has(dateKey(cursor.getTime()))) { streak++; cursor.setDate(cursor.getDate() - 1); }
  return streak;
}
function monthlyCarbon(logs) {
  const now = new Date();
  return logs.filter((l) => {
    const d = new Date(l.ts);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).reduce((sum, l) => {
    const a = ACTIONS.find((x) => x.id === l.actionId);
    return sum + (a ? l.amount * a.co2 : 0);
  }, 0);
}

/* ------------------------------ storage (window.storage-like, via localStorage) ------------------------------ */

const storage = {
  async get(key) {
    try {
      const v = localStorage.getItem(key);
      if (v === null) return null;
      return { key, value: v };
    } catch (e) { return null; }
  },
  async set(key, value) {
    try { localStorage.setItem(key, value); return { key, value }; }
    catch (e) { return null; }
  },
  async delete(key) {
    try { localStorage.removeItem(key); return { key, deleted: true }; }
    catch (e) { return null; }
  },
};

/* ------------------------------ icon library (lucide-equivalent inline SVG) ------------------------------ */

const ICONS = {
  leaf: '<path d="M11 20A7 7 0 0 1 4 13c0-3.5 2-6 5-7 1.5-.5 3-1 5-3 0 4 2 6 4 8 1.5 1.5 2 4 2 6 0 1.5-.5 3-2 3"/><path d="M11 20a7 7 0 0 1-7-7c0-1.5 1-3 2-4"/>',
  recycle: '<path d="M7 19H4.815a1.83 1.83 0 0 1-1.57-.881 1.785 1.785 0 0 1-.004-1.784L7.196 9.5"/><path d="M11 19h8.203a1.83 1.83 0 0 0 1.556-.89 1.784 1.784 0 0 0 0-1.775l-1.226-2.12"/><path d="m14 16-3 3 3 3"/><path d="M8.293 13.596 4.5 9.96l3.78-3.61"/><path d="m9 6.196 5.207-1.39a1.83 1.83 0 0 1 1.842.667l2.118 3.26"/><path d="m13.5 8.5 3.61-3.78"/>',
  bike: '<circle cx="18.5" cy="17.5" r="3.5"/><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="15" cy="5" r="1"/><path d="M12 17.5V14l-3-3 4-3 2 3h2"/>',
  zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
  droplet: '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>',
  "tree-pine": '<path d="m17 14 3 3.3a1 1 0 0 1-.7 1.7H4.7a1 1 0 0 1-.7-1.7L7 14h-.3a1 1 0 0 1-.7-1.7L9 9h-.2A1 1 0 0 1 8 7.3L12 3l4 4.3a1 1 0 0 1-.8 1.7H15l3 3.3a1 1 0 0 1-.7 1.7H17Z"/><path d="M12 22v-3"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  menu: '<line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/>',
  x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
  award: '<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>',
  "trending-up": '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  sparkles: '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.287 1.288L3 12l5.8 1.9a2 2 0 0 1 1.288 1.287L12 21l1.9-5.8a2 2 0 0 1 1.287-1.288L21 12l-5.8-1.9a2 2 0 0 1-1.288-1.287Z"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  check: '<polyline points="20 6 9 17 4 12"/>',
  plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
  home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
  "layout-dashboard": '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
  sprout: '<path d="M7 20h10"/><path d="M10 20c0-4.4-3-5-3-9V7a4 4 0 0 1 4-4 4 4 0 0 1 4 4v4c0 4-3 4.6-3 9"/><path d="M7 9a3 3 0 0 1-3-3V5a4 4 0 0 1 4 4Z"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
  settings: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  "arrow-right": '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>',
  minus: '<line x1="5" y1="12" x2="19" y2="12"/>',
  "book-open": '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
  store: '<path d="M2 7h20"/><path d="M6.6 4h10.8a2 2 0 0 1 1.9 1.4l1.4 4.5a1 1 0 0 1-1 1.1H4.3a1 1 0 0 1-1-1.1l1.4-4.5A2 2 0 0 1 6.6 4Z"/><path d="M5 11v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8"/><path d="M9 21v-5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v5"/>',
  "sliders-horizontal": '<line x1="21" y1="4" x2="14" y2="4"/><line x1="10" y1="4" x2="3" y2="4"/><line x1="21" y1="12" x2="12" y2="12"/><line x1="8" y1="12" x2="3" y2="12"/><line x1="21" y1="20" x2="16" y2="20"/><line x1="12" y1="20" x2="3" y2="20"/><line x1="14" y1="2" x2="14" y2="6"/><line x1="8" y1="10" x2="8" y2="14"/><line x1="16" y1="18" x2="16" y2="22"/>',
  "trash-2": '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
};

function icon(name, size, color, extraAttrs) {
  const body = ICONS[name] || "";
  const extra = extraAttrs || "";
  return `<svg width="${size || 18}" height="${size || 18}" viewBox="0 0 24 24" fill="none" stroke="${color || 'currentColor'}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${extra}>${body}</svg>`;
}

/* ------------------------------- small UI bits ------------------------------- */

function cardOpen(extraClass, style, hover) {
  const hov = hover === false ? "" : " cg-card-hover";
  return `<div class="cg-card${hov} ${extraClass || ""}" style="${style || ""}">`;
}
function cardClose() { return `</div>`; }

function progressBar(value, max) {
  const pct = Math.max(2, Math.min(100, (value / max) * 100));
  return `<div class="cg-progress-track"><div class="cg-progress-fill" style="width:${pct}%"></div></div>`;
}

function sectionTitle(eyebrow, title, sub, center) {
  return `
  <div class="cg-section-title${center ? " center" : ""}">
    ${eyebrow ? `<div class="cg-eyebrow">${esc(eyebrow)}</div>` : ""}
    <h2 class="cg-h">${esc(title)}</h2>
    ${sub ? `<p>${esc(sub)}</p>` : ""}
  </div>`;
}

function goalRing(value, target, units, size) {
  size = size || 130;
  const pct = Math.max(0, Math.min(1, target > 0 ? value / target : 0));
  const r = size / 2 - 11, c = 2 * Math.PI * r;
  return `
  <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="rgba(var(--shadow-rgb),0.12)" stroke-width="13"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--coral)" stroke-width="13" stroke-linecap="round"
      stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - pct)}" transform="rotate(-90 ${size / 2} ${size / 2})"
      style="transition: stroke-dashoffset 1s cubic-bezier(.34,1.2,.64,1)"/>
    <text x="50%" y="46%" text-anchor="middle" font-size="21" font-weight="800" fill="var(--ink)" font-family="Baloo 2">${Math.round(pct * 100)}%</text>
    <text x="50%" y="63%" text-anchor="middle" font-size="10.5" fill="var(--ink-soft)">of monthly goal</text>
  </svg>`;
}

function heatmap(logs) {
  const map = {};
  logs.forEach((l) => { const k = dateKey(l.ts); map[k] = (map[k] || 0) + l.amount; });
  const today = new Date();
  const cells = [];
  for (let i = 83; i >= 0; i--) {
    const d = new Date(today); d.setDate(d.getDate() - i);
    const k = dateKey(d.getTime());
    cells.push({ k, count: map[k] || 0 });
  }
  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  const max = Math.max(1, ...weeks.flat().map((d) => d.count));

  let html = `<div style="display:flex; gap:4px; overflow-x:auto; padding:4px 2px;" class="cg-scrollbar">`;
  weeks.forEach((w) => {
    html += `<div style="display:flex; flex-direction:column; gap:4px;">`;
    w.forEach((d) => {
      const t = d.count / max;
      const bg = d.count === 0 ? "rgba(95,199,158,0.14)" : `rgba(47,125,84,${0.3 + t * 0.6})`;
      html += `<div title="${d.k}: ${fmt(d.count)} units logged" class="cg-heat-cell" style="width:12px;height:12px;border-radius:4px;background:${bg};border:1.5px solid rgba(var(--shadow-rgb),0.12);"></div>`;
    });
    html += `</div>`;
  });
  html += `</div>`;
  return html;
}

/* -------------------------------- garden scene (SVG) -------------------------------- */

function svgTree(x, y, h, leafColor, blossomColor, delay, idx) {
  const trunkH = h * 0.42;
  let blossoms = "";
  if (blossomColor) {
    blossoms = `
      <circle cx="${-h * 0.1}" cy="${-trunkH - h * 0.36}" r="3.5" fill="${blossomColor}"/>
      <circle cx="${h * 0.14}" cy="${-trunkH - h * 0.28}" r="3" fill="${blossomColor}"/>
      <circle cx="0" cy="${-trunkH - h * 0.46}" r="3" fill="${blossomColor}"/>`;
  }
  return `
  <g class="cg-tree-${idx} cg-wiggle" style="animation-delay:${delay}s; cursor:pointer;" transform="translate(${x},${y})" data-spawn-x="${x}" data-spawn-y="${y - h * 0.75}">
    <rect x="-5" y="${-trunkH}" width="10" height="${trunkH}" rx="4" fill="#8A6643" stroke="var(--outline)" stroke-width="1.5"/>
    <ellipse cx="0" cy="${-trunkH - h * 0.32}" rx="${h * 0.36}" ry="${h * 0.3}" fill="${leafColor}" stroke="var(--outline)" stroke-width="2"/>
    <ellipse cx="${-h * 0.22}" cy="${-trunkH - h * 0.18}" rx="${h * 0.24}" ry="${h * 0.2}" fill="${leafColor}" stroke="var(--outline)" stroke-width="1.6" opacity="0.95"/>
    <ellipse cx="${h * 0.22}" cy="${-trunkH - h * 0.18}" rx="${h * 0.24}" ry="${h * 0.2}" fill="${leafColor}" stroke="var(--outline)" stroke-width="1.6" opacity="0.95"/>
    ${blossoms}
  </g>`;
}
function svgFlower(x, y, color, delay, idx) {
  let petals = "";
  [0, 72, 144, 216, 288].forEach((a) => {
    petals += `<ellipse cx="0" cy="-19" rx="4.4" ry="2.8" fill="${color}" stroke="var(--outline)" stroke-width="1" transform="rotate(${a} 0 -19) translate(0 -3)"/>`;
  });
  return `
  <g class="cg-flower-${idx} cg-float" style="animation-delay:${delay}s; cursor:pointer;" transform="translate(${x},${y})" data-spawn-x="${x}" data-spawn-y="290">
    <rect x="-1.4" y="-14" width="2.8" height="14" fill="#3F8F4F"/>
    ${petals}
    <circle cx="0" cy="-19" r="2.6" fill="var(--butter)" stroke="var(--outline)" stroke-width="1"/>
  </g>`;
}
function svgButterfly(x, y, color, delay) {
  return `
  <g transform="translate(${x},${y})" style="animation:cgFloat 3.4s ease-in-out infinite; animation-delay:${delay}s;">
    <ellipse cx="-3.5" cy="0" rx="4" ry="6" fill="${color}" stroke="var(--outline)" stroke-width="1" opacity="0.95"/>
    <ellipse cx="3.5" cy="0" rx="4" ry="6" fill="${color}" stroke="var(--outline)" stroke-width="1" opacity="0.95"/>
    <rect x="-0.6" y="-5" width="1.2" height="10" fill="#3F3F3F"/>
  </g>`;
}
function svgBird(x, y, delay) {
  return `
  <g transform="translate(${x},${y})" style="animation:cgBounce 2.6s ease-in-out infinite; animation-delay:${delay}s;">
    <path d="M0,0 Q6,-7 12,0 Q6,-3 0,0 Z" fill="var(--moss)" stroke="var(--outline)" stroke-width="1"/>
    <path d="M12,0 Q18,-7 24,0 Q18,-3 12,0 Z" fill="var(--moss)" stroke="var(--outline)" stroke-width="1"/>
  </g>`;
}

function buildGardenScene(opts) {
  const { level, actions, season, decorations = [], interactive = true, critter, svgId } = opts;
  const sObj = SEASONS[season];
  const gradId = "cgSky" + (svgId || rid());
  const pondGradId = "cgPond" + (svgId || rid());

  const treeCount = Math.min(7, 2 + level.idx + Math.min(3, Math.floor((actions.trees || 0) / 3)));
  const flowerCount = Math.min(10, Math.floor((actions.recycling || 0) / 4));
  const butterflyCount = Math.min(6, Math.floor((actions.cycling || 0) / 12));
  const pondR = Math.min(46, 14 + Math.floor((actions.water || 0) / 30));
  const showBirds = level.idx >= 2;
  const treeBaseH = 70 + level.idx * 9 + Math.min(20, (actions.energy || 0) / 12);

  const trees = Array.from({ length: treeCount }).map((_, i) => ({
    x: 60 + i * (620 / Math.max(1, treeCount - 1 || 1)) + (i % 2 === 0 ? -10 : 10),
    h: treeBaseH + (i % 3) * 8, delay: i * 0.3,
  }));
  const flowers = Array.from({ length: flowerCount }).map((_, i) => ({
    x: 30 + ((i * 67) % 700), delay: (i * 0.4) % 3,
    color: ["#FF8FB1", "#FFD95C", "#FF7A6B", "#C792EA"][i % 4],
  }));
  const butterflies = Array.from({ length: butterflyCount }).map((_, i) => ({
    x: 80 + ((i * 113) % 620), y: 60 + ((i * 47) % 100), delay: i * 0.5,
    color: ["#FF8FB1", "#FFD95C", "#7AC6FF"][i % 3],
  }));

  let svg = `<svg id="${svgId || ''}" viewBox="0 0 760 380" width="100%" style="display:block;border-radius:18px;overflow:hidden;">`;
  svg += `<defs>
    <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${sObj.sky[0]}"/><stop offset="100%" stop-color="${sObj.sky[1]}"/>
    </linearGradient>
    <linearGradient id="${pondGradId}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#BFE8FF"/><stop offset="100%" stop-color="#7FCBEF"/>
    </linearGradient>
  </defs>`;
  svg += `<rect width="760" height="380" fill="url(#${gradId})"/>`;
  svg += `<circle cx="660" cy="60" r="34" fill="var(--butter)" stroke="var(--outline)" stroke-width="2" opacity="0.95"/>`;
  if (showBirds) {
    svg += svgBird(150, 50, 0) + svgBird(300, 80, 1) + svgBird(500, 45, 0.6);
  }
  svg += `<rect y="300" width="760" height="80" fill="${sObj.ground}"/>`;
  svg += `<ellipse cx="150" cy="320" rx="${pondR + 20}" ry="${pondR * 0.45}" fill="url(#${pondGradId})" stroke="var(--outline)" stroke-width="2" opacity="0.95"/>`;
  trees.forEach((t, i) => { svg += svgTree(t.x, 310, t.h, sObj.leaf, sObj.blossom, t.delay, i); });
  flowers.forEach((f, i) => { svg += svgFlower(f.x, 310, f.color, f.delay, i); });
  butterflies.forEach((b) => { svg += svgButterfly(b.x, b.y, b.color, b.delay); });
  decorations.forEach((id) => {
    const item = SHOP_ITEMS.find((s) => s.id === id);
    if (!item) return;
    svg += `
    <g transform="translate(${item.x},${item.y})" class="cg-bounce" style="animation-delay:${item.x % 3}s;">
      <ellipse cx="0" cy="14" rx="16" ry="4" fill="rgba(46,38,64,0.18)"/>
      <text x="0" y="0" font-size="28" text-anchor="middle">${item.emoji}</text>
    </g>`;
  });
  if (critter) {
    svg += `
    <g class="cg-critter" transform="translate(680,330)" style="cursor:pointer;">
      <ellipse cx="0" cy="12" rx="14" ry="3.5" fill="rgba(46,38,64,0.18)"/>
      <text font-size="26" text-anchor="middle">${critter}</text>
    </g>`;
  }
  for (let i = 0; i < 5; i++) {
    svg += `<text x="${40 + i * 160}" y="-30" font-size="15" class="cg-petal" style="animation-duration:${8 + i}s; animation-delay:${i * 1.5}s;">🌸</text>`;
  }
  svg += `<g class="cg-sparkle-layer"></g>`;
  svg += `</svg>`;
  return svg;
}

function wireGardenSceneInteractivity(container, onCritterClick) {
  if (!container) return;
  const svg = container.querySelector("svg");
  if (!svg) return;
  const sparkleLayer = svg.querySelector(".cg-sparkle-layer");
  const spawn = (x, y) => {
    if (!sparkleLayer) return;
    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.setAttribute("transform", `translate(${x},${y})`);
    for (let i = 0; i < 4; i++) {
      const t = document.createElementNS("http://www.w3.org/2000/svg", "text");
      t.setAttribute("x", (i - 1.5) * 11);
      t.setAttribute("y", -(i % 2) * 9);
      t.setAttribute("font-size", "13");
      t.setAttribute("class", "cg-sparkle");
      t.style.animationDelay = `${i * 0.05}s`;
      t.textContent = "✨";
      g.appendChild(t);
    }
    sparkleLayer.appendChild(g);
    setTimeout(() => g.remove(), 850);
  };
  svg.querySelectorAll("[data-spawn-x]").forEach((el) => {
    el.addEventListener("click", () => {
      spawn(parseFloat(el.getAttribute("data-spawn-x")), parseFloat(el.getAttribute("data-spawn-y")));
    });
  });
  const critter = svg.querySelector(".cg-critter");
  if (critter && onCritterClick) {
    critter.style.cursor = "pointer";
    critter.classList.add("cg-bounce");
    critter.addEventListener("click", onCritterClick);
  }
}

/* -------------------------------- charts (vanilla SVG, recharts-equivalent) -------------------------------- */

function buildPieChart(data, colors, width, height) {
  width = width || 300; height = height || 200;
  const cx = width / 2, cy = height / 2;
  const outerR = Math.min(width, height) / 2 - 10;
  const innerR = outerR * 0.6;
  const total = data.reduce((s, d) => s + d.value, 0);
  if (total <= 0) return "";
  let angle = -90;
  let svg = `<svg width="100%" height="${height}" viewBox="0 0 ${width} ${height}">`;
  data.forEach((d, i) => {
    const slice = (d.value / total) * 360;
    const gapDeg = 4;
    const a0 = (angle + gapDeg / 2) * Math.PI / 180;
    const a1 = (angle + slice - gapDeg / 2) * Math.PI / 180;
    const large = (slice - gapDeg) > 180 ? 1 : 0;
    const x0o = cx + outerR * Math.cos(a0), y0o = cy + outerR * Math.sin(a0);
    const x1o = cx + outerR * Math.cos(a1), y1o = cy + outerR * Math.sin(a1);
    const x0i = cx + innerR * Math.cos(a1), y0i = cy + innerR * Math.sin(a1);
    const x1i = cx + innerR * Math.cos(a0), y1i = cy + innerR * Math.sin(a0);
    const path = `M${x0o},${y0o} A${outerR},${outerR} 0 ${large} 1 ${x1o},${y1o} L${x0i},${y0i} A${innerR},${innerR} 0 ${large} 0 ${x1i},${y1i} Z`;
    svg += `<path d="${path}" fill="${colors[i % colors.length]}" stroke="var(--outline)" stroke-width="2" class="cg-pie-slice"><title>${esc(d.name)}: ${d.value} kg</title></path>`;
    angle += slice;
  });
  svg += `</svg>`;
  return svg;
}

function buildBarChart(data, width, height) {
  width = width || 300; height = height || 200;
  const padL = 30, padB = 24, padT = 10, padR = 10;
  const innerW = width - padL - padR, innerH = height - padT - padB;
  const max = Math.max(1, ...data.map((d) => d.value));
  const barW = innerW / data.length * 0.55;
  const gap = innerW / data.length;

  let svg = `<svg width="100%" height="${height}" viewBox="0 0 ${width} ${height}">`;
  // gridlines
  for (let i = 0; i <= 3; i++) {
    const gy = padT + innerH - (innerH * i / 3);
    svg += `<line x1="${padL}" y1="${gy}" x2="${width - padR}" y2="${gy}" stroke="rgba(var(--shadow-rgb),0.1)" stroke-dasharray="3 3"/>`;
  }
  data.forEach((d, i) => {
    const h = max > 0 ? (d.value / max) * innerH : 0;
    const x = padL + gap * i + (gap - barW) / 2;
    const y = padT + innerH - h;
    svg += `<rect class="cg-bar-rect" x="${x}" y="${y}" width="${barW}" height="${h}" rx="6" fill="var(--coral)"><title>${esc(d.name)}: ${d.value}</title></rect>`;
    svg += `<text x="${x + barW / 2}" y="${height - 6}" text-anchor="middle" font-size="11" fill="var(--ink-soft)">${esc(d.name)}</text>`;
  });
  svg += `</svg>`;
  return svg;
}

function buildAreaChart(data, width, height) {
  width = width || 300; height = height || 200;
  const padL = 30, padB = 24, padT = 10, padR = 10;
  const innerW = width - padL - padR, innerH = height - padT - padB;
  const max = Math.max(1, ...data.map((d) => d.cumulative));
  const stepX = data.length > 1 ? innerW / (data.length - 1) : innerW;

  const pts = data.map((d, i) => {
    const x = padL + stepX * i;
    const y = padT + innerH - (d.cumulative / max) * innerH;
    return [x, y];
  });

  let linePath = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) linePath += ` L${pts[i][0]},${pts[i][1]}`;
  let areaPath = linePath + ` L${pts[pts.length - 1][0]},${padT + innerH} L${pts[0][0]},${padT + innerH} Z`;

  const gradId = "cgArea" + rid();
  let svg = `<svg width="100%" height="${height}" viewBox="0 0 ${width} ${height}">`;
  svg += `<defs><linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#2F7D54" stop-opacity="0.5"/><stop offset="100%" stop-color="#2F7D54" stop-opacity="0"/>
  </linearGradient></defs>`;
  for (let i = 0; i <= 3; i++) {
    const gy = padT + innerH - (innerH * i / 3);
    svg += `<line x1="${padL}" y1="${gy}" x2="${width - padR}" y2="${gy}" stroke="rgba(var(--shadow-rgb),0.1)" stroke-dasharray="3 3"/>`;
  }
  svg += `<path d="${areaPath}" fill="url(#${gradId})"/>`;
  svg += `<path d="${linePath}" fill="none" stroke="#2F7D54" stroke-width="2.5"/>`;
  data.forEach((d, i) => {
    svg += `<text x="${pts[i][0]}" y="${height - 6}" text-anchor="middle" font-size="11" fill="var(--ink-soft)">${esc(d.day)}</text>`;
  });
  svg += `</svg>`;
  return svg;
}

/* -------------------------------- count-up animation -------------------------------- */

function countUp(el, target, duration) {
  duration = duration || 1100;
  const start = performance.now();
  function tick(now) {
    const p = Math.min(1, (now - start) / duration);
    const val = target * (1 - Math.pow(1 - p, 3));
    el.textContent = fmtBig(val);
    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

/* ========================================================================
   APP STATE
   ======================================================================== */

const DEFAULT_BASE = {
  avatar: "🌱", notif: true, units: "kg", monthlyGoal: 120, seeds: 5,
  purchased: [], placed: [], notifications: [], logs: [],
};

const App = {
  page: "home",
  dark: false,
  mobileOpen: false,
  demoMode: false,
  toasts: [],
  loaded: false,
  base: JSON.parse(JSON.stringify(DEFAULT_BASE)),
  critterForGardenPage: null, // chosen once per garden page visit

  async init() {
    await this.loadState();
    this.render();
    window.addEventListener("hashchange", () => {
      const p = location.hash.replace("#", "") || "home";
      this.page = p;
      this.mobileOpen = false;
      this.render();
    });
    const initialHash = location.hash.replace("#", "");
    if (initialHash) this.page = initialHash;
  },

  async loadState() {
    try {
      const res = await storage.get(STORAGE_KEY);
      if (res && res.value) {
        this.base = { ...this.base, ...JSON.parse(res.value) };
        this.loaded = true;
        return;
      }
    } catch (e) { /* none yet */ }
    try {
      const old = await storage.get(OLD_STORAGE_KEY);
      if (old && old.value) {
        const parsed = JSON.parse(old.value);
        const logs = Object.entries(parsed.actions || {}).filter(([, v]) => v > 0)
          .map(([k, v]) => ({ id: rid(), actionId: k, amount: v, ts: Date.now() - 86400000 }));
        this.base = { ...this.base, avatar: parsed.avatar || this.base.avatar, logs };
      }
    } catch (e) { /* none yet */ }
    this.loaded = true;
  },

  async persist() {
    if (!this.loaded) return;
    try { await storage.set(STORAGE_KEY, JSON.stringify(this.base)); } catch (e) {}
  },

  setBase(updater) {
    this.base = typeof updater === "function" ? updater(this.base) : updater;
    this.persist();
  },

  setPage(p) {
    this.page = p;
    this.mobileOpen = false;
    location.hash = p === "home" ? "" : p;
    this.render();
    window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
  },

  addToast(msg) {
    const id = rid();
    this.toasts.push({ id, msg });
    this.renderToasts();
    setTimeout(() => {
      this.toasts = this.toasts.filter((t) => t.id !== id);
      this.renderToasts();
    }, 3600);
  },

  getFullState() {
    const realAgg = aggFromLogs(this.base.logs);
    const realCarbon = computeCarbon(realAgg);
    const realStreak = computeStreak(this.base.logs);

    if (this.demoMode) {
      const agg = aggFromLogs(DEMO_LOGS);
      const carbon = computeCarbon(agg);
      const streak = computeStreak(DEMO_LOGS);
      return {
        ...this.base, logs: DEMO_LOGS, actions: agg, carbonSaved: carbon, streak,
        ecoScore: computeScore(carbon, streak), seeds: 42, purchased: ["mushroom", "lantern"], placed: ["mushroom", "lantern"],
      };
    }
    return { ...this.base, actions: realAgg, carbonSaved: realCarbon, streak: realStreak, ecoScore: computeScore(realCarbon, realStreak) };
  },

  handleAdd(id, amount) {
    const actionDef = ACTIONS.find((a) => a.id === id);
    const b = this.base;
    const newLog = { id: rid(), actionId: id, amount, ts: Date.now() };
    const logs = [...b.logs, newLog];
    const aggOld = aggFromLogs(b.logs), aggNew = aggFromLogs(logs);
    const carbonOld = computeCarbon(aggOld), carbonNew = computeCarbon(aggNew);
    const streakNew = computeStreak(logs);
    const oldBadges = BADGES.filter((bd) => bd.test({ actions: aggOld, carbonSaved: carbonOld, streak: computeStreak(b.logs) })).map((bd) => bd.id);
    const newBadges = BADGES.filter((bd) => bd.test({ actions: aggNew, carbonSaved: carbonNew, streak: streakNew })).map((bd) => bd.id);
    const unlocked = newBadges.filter((x) => !oldBadges.includes(x));
    const seedsGain = 2 + unlocked.length * 10;
    const newNotifs = [{ id: rid(), msg: `Logged ${amount} ${actionDef.unit} · ${actionDef.label}`, ts: Date.now(), emoji: "🌿" }];
    unlocked.forEach((bid) => { const badge = BADGES.find((bd) => bd.id === bid); newNotifs.unshift({ id: rid(), msg: `Badge unlocked: ${badge.name}`, ts: Date.now(), emoji: badge.emoji }); });

    this.setBase({ ...b, logs, seeds: b.seeds + seedsGain, notifications: [...newNotifs, ...b.notifications].slice(0, 25) });

    this.addToast(`🌿 +${fmt(carbonNew - carbonOld)} kg CO₂ saved`);
    unlocked.forEach((bid) => {
      const badge = BADGES.find((bd) => bd.id === bid);
      setTimeout(() => this.addToast(`🏆 Badge unlocked: ${badge.emoji} ${badge.name}`), 500);
    });

    if (this.demoMode) this.demoMode = false;
    if (this.page === "home") { this.setPage("actions"); return; }
    this.render();
  },

  handleDeleteLog(logId) {
    this.setBase((b) => ({ ...b, logs: b.logs.filter((l) => l.id !== logId) }));
    this.render();
  },

  handlePurchase(itemId) {
    const b = this.base;
    const item = SHOP_ITEMS.find((i) => i.id === itemId);
    if (!item || b.purchased.includes(itemId) || b.seeds < item.cost) {
      this.addToast("Not enough seeds yet 🌰");
      return;
    }
    this.addToast(`${item.emoji} ${item.name} added to your garden!`);
    this.setBase({ ...b, seeds: b.seeds - item.cost, purchased: [...b.purchased, itemId], placed: [...b.placed, itemId] });
    this.render();
  },

  handleTogglePlaced(itemId) {
    this.setBase((b) => ({ ...b, placed: b.placed.includes(itemId) ? b.placed.filter((x) => x !== itemId) : [...b.placed, itemId] }));
    this.render();
  },

  handleCritterClick() {
    this.setBase((b) => ({ ...b, seeds: b.seeds + 5 }));
    this.addToast("A friendly visitor left 5 seeds! 🌰");
    this.render();
  },

  setGoal(val) {
    this.setBase((b) => ({ ...b, monthlyGoal: val }));
    this.addToast("🎯 Monthly goal updated");
  },

  startGrowing() { this.demoMode = false; this.setPage("actions"); },
  exploreDemo() { this.demoMode = true; this.setPage("dashboard"); },

  toggleDark() {
    this.dark = !this.dark;
    document.getElementById("cg-root").classList.toggle("dark", this.dark);
    this.renderNavbar();
  },
};

window.__cgApp = App;

/* ========================================================================
   NAVBAR / FOOTER / TOASTS RENDERING
   ======================================================================== */

Object.assign(App, {
  renderNavbar() {
    const fullState = this.getFullState();
    const navLinks = document.getElementById("cg-nav-links");
    navLinks.innerHTML = NAV.map((n) =>
      `<button class="cg-navlink ${this.page === n.id ? "active" : ""}" data-page="${n.id}">${n.label}</button>`
    ).join("");
    navLinks.querySelectorAll("[data-page]").forEach((btn) => {
      btn.addEventListener("click", () => this.setPage(btn.dataset.page));
    });

    document.getElementById("cg-seeds-pill").textContent = `🌰 ${fullState.seeds}`;
    document.getElementById("cg-seeds-pill").onclick = () => this.setPage("garden");

    document.getElementById("cg-dark-btn").innerHTML = this.dark ? icon("sun", 17) : icon("moon", 17);
    document.getElementById("cg-dark-btn").onclick = () => this.toggleDark();

    document.getElementById("cg-profile-btn").onclick = () => this.setPage("profile");
    document.getElementById("cg-logo-btn").onclick = () => this.setPage("home");

    const mobileToggle = document.getElementById("cg-mobile-toggle");
    mobileToggle.innerHTML = this.mobileOpen ? icon("x", 17) : icon("menu", 17);
    mobileToggle.onclick = () => { this.mobileOpen = !this.mobileOpen; this.renderNavbar(); };

    const mobileMenu = document.getElementById("cg-mobile-menu");
    if (this.mobileOpen) {
      mobileMenu.style.display = "flex";
      mobileMenu.innerHTML = NAV.map((n) =>
        `<button class="cg-navlink ${this.page === n.id ? "active" : ""}" data-page="${n.id}">${n.label}</button>`
      ).join("");
      mobileMenu.querySelectorAll("[data-page]").forEach((btn) => {
        btn.addEventListener("click", () => this.setPage(btn.dataset.page));
      });
    } else {
      mobileMenu.style.display = "none";
      mobileMenu.innerHTML = "";
    }

    this.renderNotifBell();

    document.getElementById("cg-demo-banner").style.display = this.demoMode ? "block" : "none";
    document.getElementById("cg-exit-demo").onclick = () => { this.demoMode = false; this.render(); };
  },

  renderNotifBell() {
    const notifications = this.base.notifications;
    const badge = document.getElementById("cg-notif-badge");
    if (notifications.length > 0) {
      badge.style.display = "inline-block";
      badge.textContent = notifications.length > 9 ? "9+" : String(notifications.length);
    } else {
      badge.style.display = "none";
    }
    const notifBtn = document.getElementById("cg-notif-btn");
    notifBtn.querySelector("svg") || (notifBtn.innerHTML = icon("bell", 17) + `<span id="cg-notif-badge" class="cg-notif-badge" style="display:none;"></span>`);

    notifBtn.onclick = (e) => {
      e.stopPropagation();
      const panel = document.getElementById("cg-notif-panel");
      const isOpen = panel.style.display !== "none";
      panel.style.display = isOpen ? "none" : "block";
      if (!isOpen) this.renderNotifPanel();
    };

    document.addEventListener("click", (e) => {
      const wrap = document.getElementById("cg-notif-wrap");
      if (wrap && !wrap.contains(e.target)) {
        document.getElementById("cg-notif-panel").style.display = "none";
      }
    }, { once: true });
  },

  renderNotifPanel() {
    const notifications = this.base.notifications;
    const panel = document.getElementById("cg-notif-panel");
    let html = `<div class="cg-notif-title cg-h">Notifications</div>`;
    if (notifications.length === 0) {
      html += `<div class="cg-notif-empty">Nothing yet — log an action to get started.</div>`;
    } else {
      notifications.forEach((n) => {
        html += `<div class="cg-notif-item"><span>${n.emoji}</span><div><div>${esc(n.msg)}</div><div class="msg-time">${timeAgo(n.ts)}</div></div></div>`;
      });
    }
    panel.innerHTML = html;
  },

  renderFooter() {
    const links = document.getElementById("cg-footer-links");
    links.innerHTML = ["dashboard", "garden", "journal", "achievements"].map((p) =>
      `<div class="cg-footer-link-row"><button class="cg-footer-link-btn" data-page="${p}">${p}</button></div>`
    ).join("");
    links.querySelectorAll("[data-page]").forEach((btn) => {
      btn.addEventListener("click", () => this.setPage(btn.dataset.page));
    });
  },

  renderToasts() {
    const wrap = document.getElementById("cg-toasts");
    wrap.innerHTML = this.toasts.map((t) =>
      `<div class="cg-card cg-toast cg-toast-item">${esc(t.msg)}</div>`
    ).join("");
  },
});

/* ========================================================================
   MAIN RENDER / ROUTER
   ======================================================================== */

Object.assign(App, {
  render() {
    document.getElementById("cg-root").classList.toggle("dark", this.dark);
    this.renderNavbar();
    this.renderFooter();
    this.renderToasts();

    const pageEl = document.getElementById("cg-page");
    const fullState = this.getFullState();

    switch (this.page) {
      case "home": pageEl.innerHTML = renderHomePage(); break;
      case "dashboard": pageEl.innerHTML = renderDashboardPage(fullState); break;
      case "garden": pageEl.innerHTML = renderGardenPage(fullState); break;
      case "actions": pageEl.innerHTML = renderActionsPage(fullState); break;
      case "journal": pageEl.innerHTML = renderJournalPage(fullState); break;
      case "achievements": pageEl.innerHTML = renderAchievementsPage(fullState); break;
      case "community": pageEl.innerHTML = renderCommunityPage(fullState); break;
      case "profile": pageEl.innerHTML = renderProfilePage(fullState); break;
      default: pageEl.innerHTML = renderHomePage();
    }

    wirePageInteractivity(this.page, fullState);
  },
});

/* ========================================================================
   HOME / HERO PAGE
   ======================================================================== */

function renderHomePage() {
  let petals = "";
  for (let i = 0; i < 6; i++) {
    petals += `<span class="cg-petal" style="left:${8 + i * 16}%; font-size:${16 + (i % 3) * 6}px; animation-duration:${9 + i}s; animation-delay:${i * 1.6}s;">🌸</span>`;
  }

  const heroLevel = computeLevel(96);
  const heroActions = { recycling: 28, cycling: 30, water: 220, trees: 4, energy: 60 };
  const heroScene = buildGardenScene({ level: heroLevel, actions: heroActions, season: "spring", interactive: false, svgId: "cg-hero-svg" });

  let html = `
  <div class="cg-hero">
    ${petals}
    <div class="cg-hero-inner cg-grid-2">
      <div class="cg-fade-up">
        <div class="cg-hero-badge">${icon("sparkles", 14)} No sign-up needed — just start</div>
        <h1 class="cg-h">Grow a Greener Future,<br/> One Action at a Time.</h1>
        <p class="cg-hero-sub">Track your carbon footprint, build sustainable habits, and watch your cozy digital garden flourish with every eco-friendly action.</p>
        <div class="cg-hero-ctas">
          <button class="cg-btn cg-btn-primary cg-shine-wrap" style="padding:14px 26px;" id="cg-start-growing">Start Growing ${icon("arrow-right", 16)}</button>
          <button class="cg-btn" style="padding:14px 26px;" id="cg-explore-demo">Explore Demo</button>
        </div>
        <div class="cg-hero-stats">
          <div><div class="cg-h cg-hero-stat-num">1.28M kg</div><div class="cg-hero-stat-label">CO₂ saved together</div></div>
          <div><div class="cg-h cg-hero-stat-num">215K+</div><div class="cg-hero-stat-label">growing gardens</div></div>
          <div><div class="cg-h cg-hero-stat-num">48K+</div><div class="cg-hero-stat-label">trees planted</div></div>
        </div>
      </div>
      <div class="cg-hero-visual cg-fade-up">
        <div class="cg-card cg-float cg-hero-float-card" style="top:0; right:10px; width:88%; padding:12px;">
          ${heroScene}
        </div>
        <div class="cg-card cg-float cg-hero-float-card" style="bottom:-6px; left:-6px; width:190px; padding:16px; animation-delay:1s;">
          <div style="font-size:12px; color:var(--ink-soft); font-weight:700;">Eco Score</div>
          <div class="cg-h" style="font-size:30px; font-weight:800; color:var(--moss);">82<span style="font-size:14px; color:var(--ink-soft);">/100</span></div>
          <div style="display:flex; align-items:center; gap:4px; font-size:12px; color:var(--moss); margin-top:4px; font-weight:700;">${icon("trending-up", 13)} +6 this week</div>
        </div>
        <div class="cg-card cg-float cg-hero-float-card" style="top:30px; left:-16px; width:150px; padding:14px; animation-delay:2s;">
          <div style="font-size:11.5px; color:var(--ink-soft); font-weight:700;">Carbon Saved</div>
          <div class="cg-h" style="font-size:22px; font-weight:800;">184.5 <span style="font-size:12px;">kg</span></div>
        </div>
      </div>
    </div>
  </div>
  <div class="cg-wrap-1200" style="padding-top:10px;">
    ${sectionTitle("How it works", "Five habits, one living garden", "Each category of action grows a different part of your ecosystem.", true)}
    <div class="cg-grid cg-grid-5cols cg-grid-5">
      ${ACTIONS.map((a) => `
        <div class="cg-card cg-card-hover" style="padding:18px; text-align:center;">
          ${icon(a.icon, 20, "var(--moss)", 'class="cg-icon-hover"')}
          <div style="font-weight:800; font-size:13.5px; margin-top:10px;">${a.label}</div>
          <div style="font-size:11.5px; color:var(--ink-soft); margin-top:6px;">grows ${a.grows}</div>
        </div>`).join("")}
    </div>
  </div>`;
  return html;
}

/* ========================================================================
   DASHBOARD PAGE
   ======================================================================== */

function renderDashboardPage(state) {
  const breakdown = ACTIONS.map((a) => ({ name: a.label, value: fmt((state.actions[a.id] || 0) * a.co2) })).filter((d) => d.value > 0);
  const pieColors = ACTIONS.map((a) => a.color);
  const catTotals = ACTIONS.map((a) => ({ name: a.label.split(" ")[0], value: state.actions[a.id] || 0 }));

  let cum = 0;
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const weekData = days.map((d, i) => {
    const v = fmt((state.carbonSaved / 9) * (0.6 + ((i * 37) % 50) / 100));
    cum += v;
    return { day: d, cumulative: fmt(cum) };
  });

  return `
  <div class="cg-wrap-1200">
    ${sectionTitle("Your Impact", "Carbon Footprint Dashboard", "Live numbers pulled straight from the actions you log.")}
    <div class="cg-grid cg-grid-4cols cg-grid-4" style="margin-bottom:18px;">
      ${metricCard("Eco Score", `${Math.round(state.ecoScore)}/100`, "trending up", "sparkles", "var(--lav)")}
      ${metricCard("Carbon Saved", disp(state.carbonSaved, state.units), "all time", "leaf", "var(--mint)")}
      ${metricCard("Streak", `${state.streak} days`, state.streak > 0 ? "keep it going!" : "log today to start", "flame", "var(--peach)")}
      ${metricCard("Seeds", `${state.seeds} 🌰`, "spend in the shop", "store", "var(--butter)")}
    </div>

    <div class="cg-grid cg-grid-2" style="grid-template-columns:0.9fr 1.4fr; gap:18px; margin-bottom:18px;">
      <div class="cg-card cg-card-hover" style="padding:22px; text-align:center;">
        <div style="font-weight:800; margin-bottom:10px; font-family:'Baloo 2';">Monthly Goal</div>
        <div id="cg-goal-ring">${goalRing(monthlyCarbon(state.logs), state.monthlyGoal, state.units)}</div>
        <div style="display:flex; gap:6px; margin-top:14px; align-items:center; justify-content:center;">
          <input class="cg-input" type="number" id="cg-goal-input" value="${state.monthlyGoal}" style="width:80px; text-align:center;"/>
          <button class="cg-btn cg-btn-sm cg-btn-mint" id="cg-goal-set-btn">Set</button>
        </div>
      </div>
      <div class="cg-card cg-card-hover" style="padding:22px;">
        <div style="font-weight:800; margin-bottom:4px; font-family:'Baloo 2';">Last 12 weeks</div>
        <div style="font-size:12.5px; color:var(--ink-soft); margin-bottom:8px;">Each square is a day you logged something</div>
        ${heatmap(state.logs)}
      </div>
    </div>

    <div class="cg-grid cg-grid-3cols cg-grid-3">
      <div class="cg-card cg-card-hover">
        <div style="font-weight:800; margin-bottom:6px; font-family:'Baloo 2';">Where it comes from</div>
        ${breakdown.length === 0 ? `<div class="cg-empty-chart">Log an action to see your breakdown.</div>` : buildPieChart(breakdown, pieColors)}
      </div>
      <div class="cg-card cg-card-hover">
        <div style="font-weight:800; margin-bottom:6px; font-family:'Baloo 2';">Activity by category</div>
        ${buildBarChart(catTotals)}
      </div>
      <div class="cg-card cg-card-hover">
        <div style="font-weight:800; margin-bottom:6px; font-family:'Baloo 2';">Weekly trend</div>
        ${buildAreaChart(weekData)}
      </div>
    </div>
  </div>`;
}

function metricCard(label, value, sub, iconName, color) {
  return `
  <div class="cg-card cg-card-hover cg-metric-card">
    <div class="cg-metric-top">
      <div>
        <div class="cg-metric-label">${esc(label)}</div>
        <div class="cg-h cg-metric-value">${esc(value)}</div>
        ${sub ? `<div class="cg-metric-sub">${esc(sub)}</div>` : ""}
      </div>
      <div class="cg-icon-hover cg-metric-icon" style="background:${color};">
        ${icon(iconName, 18, "#2E2640")}
      </div>
    </div>
  </div>`;
}

/* ========================================================================
   GARDEN PAGE (scene + shop + simulator)
   ======================================================================== */

App.gardenTab = "scene";
App.gardenSeason = "spring";
App.gardenSliders = { recycling: 0, cycling: 0, energy: 0, water: 0, trees: 0 };
App.gardenCritter = undefined; // computed once per state.streak context

function getGardenCritter(state) {
  if (App.gardenCritter === undefined) {
    App.gardenCritter = (state.streak >= 3 && Math.random() < 0.65) ? CRITTERS[Math.floor(Math.random() * CRITTERS.length)] : null;
  }
  return App.gardenCritter;
}

function renderGardenPage(state) {
  const level = computeLevel(state.carbonSaved);
  const critter = getGardenCritter(state);
  const tab = App.gardenTab;

  let html = `
  <div class="cg-wrap-1200">
    ${sectionTitle("Living Ecosystem", "Your Digital Garden", "A living scene that grows, blooms and fills with life as your real-world habits add up. Click trees and flowers for a surprise.")}
    <div class="cg-tab-row">
      <button class="cg-btn cg-tab ${tab === "scene" ? "cg-btn-mint" : ""}" data-tab="scene">${icon("sprout", 15)} Garden</button>
      <button class="cg-btn cg-tab ${tab === "shop" ? "cg-btn-mint" : ""}" data-tab="shop">${icon("store", 15)} Shop</button>
      <button class="cg-btn cg-tab ${tab === "sim" ? "cg-btn-mint" : ""}" data-tab="sim">${icon("sliders-horizontal", 15)} What-if Simulator</button>
    </div>`;

  if (tab === "scene") {
    html += `
    <div class="cg-card" style="padding:16px;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:12px; padding:0 6px;">
        <div style="display:flex; align-items:center; gap:10px;">
          <span class="cg-bounce" style="font-size:26px;">${level.emoji}</span>
          <div>
            <div style="font-weight:800; font-family:'Baloo 2';">${level.name}</div>
            <div style="font-size:12px; color:var(--ink-soft);">${disp(state.carbonSaved, state.units)} saved${level.next ? ` · ${disp(level.next.min - state.carbonSaved, state.units)} to ${level.next.name}` : " · max level"}</div>
          </div>
        </div>
        <div style="display:flex; gap:6px;">
          ${Object.keys(SEASONS).map((s) => `<button class="cg-btn cg-btn-sm ${App.gardenSeason === s ? "cg-btn-primary" : ""}" data-season="${s}" style="text-transform:capitalize;">${s}</button>`).join("")}
        </div>
      </div>
      <div id="cg-main-garden-wrap">
        ${buildGardenScene({ level, actions: state.actions, season: App.gardenSeason, decorations: state.placed, critter, svgId: "cg-main-garden-svg" })}
      </div>
    </div>

    <div class="cg-grid cg-grid-5cols cg-grid-5" style="margin-top:22px;">
      ${ACTIONS.map((a) => `
        <div class="cg-card cg-card-hover" style="padding:16px; text-align:center;">
          ${icon(a.icon, 20, "var(--moss)", 'class="cg-icon-hover"')}
          <div style="font-weight:800; font-size:13px; margin-top:8px;">${a.label}</div>
          <div style="font-size:11.5px; color:var(--ink-soft); margin-top:4px;">grows ${a.grows}</div>
          <div class="cg-h" style="font-weight:800; margin-top:8px;">${state.actions[a.id] || 0}</div>
          <div style="font-size:10.5px; color:var(--ink-soft);">${a.unit} logged</div>
        </div>`).join("")}
    </div>`;
  } else if (tab === "shop") {
    html += `
    <div>
      <div class="cg-card" style="padding:16px; margin-bottom:18px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
        <div style="font-size:14px; color:var(--ink-soft);">Earn seeds 🌰 by logging actions and unlocking badges, then spend them here.</div>
        <div class="cg-pill" style="cursor:default;">🌰 ${state.seeds} seeds</div>
      </div>
      <div class="cg-grid cg-grid-3cols cg-grid-3">
        ${SHOP_ITEMS.map((item) => {
          const owned = state.purchased.includes(item.id);
          const placed = state.placed.includes(item.id);
          const afford = state.seeds >= item.cost;
          return `
          <div class="cg-card cg-card-hover cg-shop-card">
            <div class="cg-bounce cg-shop-emoji">${item.emoji}</div>
            <div style="font-weight:800; margin-top:10px; font-family:'Baloo 2';">${item.name}</div>
            <div style="font-size:12px; color:var(--ink-soft); margin-top:4px; min-height:32px;">${item.desc}</div>
            ${!owned
              ? `<button class="cg-btn cg-btn-primary" style="width:100%; justify-content:center; margin-top:10px;" data-buy="${item.id}" ${!afford ? "disabled" : ""}>
                  ${afford ? `Unlock — 🌰 ${item.cost}` : `${icon("lock", 13)} Need ${item.cost - state.seeds} more`}
                </button>`
              : `<button class="cg-btn ${placed ? "cg-btn-mint" : ""}" style="width:100%; justify-content:center; margin-top:10px;" data-toggle-placed="${item.id}">${placed ? "Showing in garden ✓" : "Add to garden"}</button>`
            }
          </div>`;
        }).join("")}
      </div>
    </div>`;
  } else if (tab === "sim") {
    const sliders = App.gardenSliders;
    const previewActions = { ...state.actions };
    ACTIONS.forEach((a) => { previewActions[a.id] = (previewActions[a.id] || 0) + (sliders[a.id] || 0); });
    const previewLevel = computeLevel(computeCarbon(previewActions));
    const deltaCarbon = ACTIONS.reduce((s, a) => s + (sliders[a.id] || 0) * a.co2, 0);

    html += `
    <div class="cg-grid cg-grid-2" style="grid-template-columns:1fr 1fr; gap:20px;">
      <div class="cg-card cg-card-hover" style="padding:22px;">
        <div style="font-weight:800; margin-bottom:4px; font-family:'Baloo 2';">What if I did a bit more?</div>
        <div style="font-size:12.5px; color:var(--ink-soft); margin-bottom:16px;">Drag the sliders to preview growth — nothing is saved until you apply it.</div>
        ${ACTIONS.map((a) => `
          <div style="margin-bottom:16px;">
            <div style="display:flex; justify-content:space-between; font-size:13px; font-weight:700; margin-bottom:6px;">
              <span style="display:flex; align-items:center; gap:6px;">${icon(a.icon, 14)} ${a.label}</span>
              <span>+${sliders[a.id]} ${a.unit}</span>
            </div>
            <input class="cg-slider" type="range" min="0" max="${a.id === "trees" ? 6 : 30}" value="${sliders[a.id]}" data-sim-slider="${a.id}"/>
          </div>`).join("")}
        <button class="cg-btn cg-btn-mint" style="width:100%; justify-content:center;" id="cg-sim-apply" ${deltaCarbon === 0 ? "disabled" : ""}>Log this for real 🌱</button>
      </div>
      <div>
        <div class="cg-card" style="padding:14px; margin-bottom:14px;">
          ${buildGardenScene({ level: previewLevel, actions: previewActions, season: App.gardenSeason, interactive: false, decorations: state.placed, svgId: "cg-sim-garden-svg" })}
        </div>
        <div class="cg-card cg-card-hover" style="padding:18px; display:flex; justify-content:space-around; text-align:center;">
          <div><div class="cg-h" style="font-weight:800; font-size:20px; color:var(--moss);">+${disp(deltaCarbon, state.units)}</div><div style="font-size:11.5px; color:var(--ink-soft);">projected CO₂</div></div>
          <div><div class="cg-h" style="font-weight:800; font-size:20px;">${previewLevel.emoji} ${previewLevel.name}</div><div style="font-size:11.5px; color:var(--ink-soft);">projected level</div></div>
        </div>
      </div>
    </div>`;
  }

  html += `</div>`;
  return html;
}

/* ========================================================================
   ACTIONS PAGE
   ======================================================================== */

App.actionCardOpen = {}; // actionId -> bool (input row open)
App.actionCardAmount = {}; // actionId -> number

function renderActionsPage(state) {
  return `
  <div class="cg-wrap-1200">
    ${sectionTitle("Eco Actions", "Log a habit, watch it grow", "Every entry updates your dashboard, journal, and garden instantly — and earns you seeds.")}
    <div class="cg-grid cg-grid-3cols cg-grid-3">
      ${ACTIONS.map((a) => renderActionCard(a, state.actions[a.id] || 0)).join("")}
    </div>
    <div style="margin-top:50px;">
      ${sectionTitle("Stay Sharp", "AI Sustainability Tips", "A fresh idea worth trying this week.")}
      <div class="cg-grid cg-grid-2" style="grid-template-columns:1.2fr 1fr; gap:18px;">
        <div class="cg-card cg-card-hover" style="padding:24px; background:linear-gradient(135deg, rgba(95,199,158,0.18), rgba(201,182,240,0.18));">
          <div style="font-size:12px; font-weight:800; color:var(--moss); margin-bottom:8px;">WEEKLY CHALLENGE</div>
          <div class="cg-h" style="font-weight:700; font-size:19px; margin-bottom:8px;">Go car-free for 3 days this week</div>
          <p style="font-size:13.5px; color:var(--ink-soft); line-height:1.6;">Walk, cycle, or take transit instead. Log it under Cycling to track your progress.</p>
        </div>
        <div class="cg-card cg-card-hover" style="padding:24px;">
          <div style="font-size:12px; font-weight:800; color:var(--moss); margin-bottom:8px;">TIP OF THE DAY</div>
          <div style="display:flex; gap:10px; align-items:flex-start;">
            ${icon("droplet", 18, "var(--moss)")}
            <p style="font-size:14px; line-height:1.6; margin:0;">A 2-minute shorter shower saves roughly 20 liters of water — log it under Water Conservation.</p>
          </div>
        </div>
      </div>
      <div class="cg-grid cg-grid-5cols cg-grid-5" style="margin-top:16px;">
        ${TIPS.map((t) => `
          <div class="cg-card cg-card-hover" style="padding:16px; text-align:center;">
            ${icon(t.icon, 18, "var(--moss)", 'class="cg-icon-hover"')}
            <p style="font-size:12px; margin-top:10px; line-height:1.5; color:var(--ink-soft);">${esc(t.text)}</p>
          </div>`).join("")}
      </div>
    </div>
  </div>`;
}

function renderActionCard(action, value) {
  const open = !!App.actionCardOpen[action.id];
  const amount = App.actionCardAmount[action.id] !== undefined ? App.actionCardAmount[action.id] : (action.id === "trees" ? 1 : 5);
  const target = action.id === "trees" ? 20 : action.id === "cycling" ? 100 : action.id === "water" ? 1500 : 80;
  const pct = Math.min(100, Math.round((value / target) * 100));

  return `
  <div class="cg-card cg-card-hover" style="padding:22px;" data-action-card="${action.id}">
    <div style="display:flex; justify-content:space-between; align-items:flex-start;">
      <div class="cg-icon-hover cg-action-icon" style="background:${action.color};">${icon(action.icon, 20, "#2E2640")}</div>
      <div class="cg-h cg-action-value-wrap">
        <div class="cg-action-value">${value}</div>
        <div class="cg-action-unit">${action.unit}</div>
      </div>
    </div>
    <div class="cg-action-label">${action.label}</div>
    <p class="cg-action-desc">${action.desc}</p>
    <div style="margin:10px 0 4px;">${progressBar(value, target)}</div>
    <div class="cg-action-pct">${pct}% toward next milestone</div>
    ${!open
      ? `<button class="cg-btn cg-btn-mint cg-shine-wrap" style="width:100%; justify-content:center;" data-open-log="${action.id}">${icon("plus", 15)} Log Activity</button>`
      : `<div class="cg-action-amount-row">
          <button class="cg-btn cg-btn-sm" style="padding:8px;" data-amount-minus="${action.id}">${icon("minus", 14)}</button>
          <input class="cg-input" type="number" min="1" value="${amount}" data-amount-input="${action.id}" style="text-align:center;"/>
          <button class="cg-btn cg-btn-sm" style="padding:8px;" data-amount-plus="${action.id}">${icon("plus", 14)}</button>
          <button class="cg-btn cg-btn-primary cg-btn-sm" data-amount-add="${action.id}">Add</button>
        </div>`
    }
  </div>`;
}

/* ========================================================================
   JOURNAL PAGE
   ======================================================================== */

App.journalFilter = "all";

function renderJournalPage(state) {
  const sorted = [...state.logs].sort((a, b) => b.ts - a.ts);
  const filtered = App.journalFilter === "all" ? sorted : sorted.filter((l) => l.actionId === App.journalFilter);

  return `
  <div class="cg-wrap-900">
    ${sectionTitle("Your History", "Activity Journal", "Every logged habit, in order — undo a mistake any time.")}
    <div class="cg-card cg-card-hover" style="padding:20px; margin-bottom:18px;">
      <div style="font-weight:800; margin-bottom:8px; font-family:'Baloo 2';">Consistency</div>
      ${heatmap(state.logs)}
    </div>
    <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:16px;">
      <button class="cg-btn cg-btn-sm ${App.journalFilter === "all" ? "cg-btn-mint" : ""}" data-filter="all">All</button>
      ${ACTIONS.map((a) => `<button class="cg-btn cg-btn-sm ${App.journalFilter === a.id ? "cg-btn-mint" : ""}" data-filter="${a.id}">${a.label}</button>`).join("")}
    </div>
    <div class="cg-card" style="padding:0; overflow:hidden;">
      ${filtered.length === 0
        ? `<div class="cg-journal-empty">No entries yet — head to Actions and log your first habit.</div>`
        : filtered.map((l) => {
            const a = ACTIONS.find((x) => x.id === l.actionId);
            return `
            <div class="cg-journal-row">
              <div class="cg-icon-hover cg-journal-icon" style="background:${a.color};">${icon(a.icon, 16, "#2E2640")}</div>
              <div style="flex:1;">
                <div style="font-weight:700; font-size:14px;">${a.label} <span style="color:var(--ink-soft); font-weight:600;">· +${l.amount} ${a.unit}</span></div>
                <div class="cg-journal-meta">${new Date(l.ts).toLocaleDateString()} · ${timeAgo(l.ts)} · +${fmt(l.amount * a.co2)} kg CO₂</div>
              </div>
              <button class="cg-btn cg-btn-sm cg-icon-hover" style="padding:8px; color:#B23B3B;" data-delete-log="${l.id}">${icon("trash-2", 14)}</button>
            </div>`;
          }).join("")
      }
    </div>
  </div>`;
}

/* ========================================================================
   ACHIEVEMENTS PAGE
   ======================================================================== */

function renderAchievementsPage(state) {
  const unlockedCount = BADGES.filter((b) => b.test(state)).length;
  return `
  <div class="cg-wrap-1200">
    ${sectionTitle("Milestones", "Achievements", "Badges unlock automatically — and each one pays out bonus seeds.")}
    <div class="cg-grid cg-grid-3cols cg-grid-3">
      ${BADGES.map((b) => {
        const unlocked = b.test(state);
        return `
        <div class="cg-card cg-card-hover cg-badge-card cg-badge-shine ${unlocked ? "" : "cg-badge-lock"}">
          <div class="cg-bounce cg-badge-emoji">${b.emoji}</div>
          <div class="cg-badge-name">${b.name}</div>
          <div class="cg-badge-desc">${b.desc}</div>
          ${unlocked ? `<div class="cg-badge-unlocked">${icon("check", 12)} Unlocked</div>` : ""}
        </div>`;
      }).join("")}
    </div>
    <div style="margin-top:24px;">
      <div class="cg-card cg-card-hover" style="padding:24px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
          <div style="font-weight:800; font-family:'Baloo 2';">Overall progress</div>
          <div style="font-size:13px; color:var(--ink-soft);">${unlockedCount}/${BADGES.length} badges</div>
        </div>
        ${progressBar(unlockedCount, BADGES.length)}
      </div>
    </div>
  </div>`;
}

/* ========================================================================
   COMMUNITY PAGE
   ======================================================================== */

const REGIONS = [
  { name: "Americas", co2: 412300, angle: -90 }, { name: "Europe", co2: 358900, angle: -18 },
  { name: "Africa", co2: 156200, angle: 54 }, { name: "Asia", co2: 289400, angle: 126 }, { name: "Oceania", co2: 67760, angle: 198 },
];
const LIVE_FEED = [
  { who: "Maya R.", did: "planted 3 trees", t: "2m ago" }, { who: "Kenji T.", did: "biked 12 km", t: "6m ago" },
  { who: "Amara O.", did: "recycled 18 items", t: "11m ago" }, { who: "Liam F.", did: "saved 4 kWh", t: "14m ago" },
  { who: "Sara K.", did: "cut water use", t: "19m ago" }, { who: "Noor H.", did: "unlocked Eco Warrior", t: "27m ago" },
];

function buildRegionPulse() {
  const cx = 150, cy = 150, r = 100;
  let svg = `<svg viewBox="0 0 300 300" width="270" height="270" id="cg-region-pulse-svg">`;
  svg += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="rgba(var(--shadow-rgb),0.16)" stroke-width="1.5"/>`;
  svg += `<circle cx="${cx}" cy="${cy}" r="${r * 0.62}" fill="none" stroke="rgba(var(--shadow-rgb),0.12)" stroke-width="1.5"/>`;
  svg += `<circle cx="${cx}" cy="${cy}" r="6" fill="var(--coral)" stroke="var(--outline)" stroke-width="1.5"/>`;
  REGIONS.forEach((reg) => {
    const rad = (reg.angle * Math.PI) / 180, rr = r * 0.85;
    const x = cx + rr * Math.cos(rad), y = cy + rr * Math.sin(rad), size = 8 + (reg.co2 / 420000) * 14;
    svg += `
    <g transform="translate(${x},${y})" style="cursor:pointer;" data-region="${reg.name}" data-co2="${reg.co2}">
      <circle r="${size}" fill="var(--mint)" opacity="0.5" style="animation:cgPulse 2s ease-in-out infinite;"/>
      <circle r="${size * 0.55}" fill="var(--moss)" stroke="var(--outline)" stroke-width="1.4"/>
    </g>`;
  });
  svg += `</svg>`;
  return svg;
}

function renderCommunityPage(state) {
  const board = [...LEADERBOARD, { name: "You", kg: state.carbonSaved, me: true }].sort((a, b) => b.kg - a.kg);

  return `
  <div class="cg-wrap-1200">
    ${sectionTitle("Together", "Community Impact", "Every garden in the world, growing at once.", true)}
    <div class="cg-grid cg-grid-5cols cg-grid-5" style="margin-bottom:24px;">
      ${COMMUNITY_STATS.map((s) => `
        <div class="cg-card cg-card-hover" style="padding:18px; text-align:center;">
          ${icon(s.icon, 18, "var(--moss)", 'class="cg-icon-hover"')}
          <div class="cg-h" style="font-weight:800; font-size:20px; margin-top:8px;" data-count-target="${s.value}">0${s.unit}</div>
          <div style="font-size:11.5px; color:var(--ink-soft); margin-top:4px;">${s.label}</div>
        </div>`).join("")}
    </div>
    <div class="cg-grid cg-grid-3cols cg-grid-3">
      <div class="cg-card cg-card-hover" style="padding:24px;">
        <div style="font-weight:800; margin-bottom:4px; font-family:'Baloo 2';">Global Impact Pulse</div>
        <div style="font-size:12.5px; color:var(--ink-soft); margin-bottom:6px;">Carbon saved by region</div>
        <div style="position:relative; width:100%; display:flex; justify-content:center; flex-direction:column; align-items:center;">
          ${buildRegionPulse()}
          <div class="cg-region-tooltip" id="cg-region-tooltip">Hover a region to see its impact</div>
        </div>
      </div>
      <div class="cg-card cg-card-hover" style="padding:24px;">
        <div style="font-weight:800; margin-bottom:14px; font-family:'Baloo 2';">Leaderboard</div>
        <div style="display:flex; flex-direction:column; gap:8px;">
          ${board.map((u, i) => `
            <div class="cg-leaderboard-row ${u.me ? "me" : ""}">
              <div class="cg-h cg-leaderboard-rank">#${i + 1}</div>
              <div class="cg-leaderboard-name ${u.me ? "me" : ""}">${esc(u.name)}</div>
              <div class="cg-leaderboard-kg">${fmt(u.kg)} kg</div>
            </div>`).join("")}
        </div>
      </div>
      <div class="cg-card cg-card-hover" style="padding:24px;">
        <div style="display:flex; align-items:center; gap:8px; margin-bottom:14px;">
          <span class="cg-live-dot"></span>
          <div style="font-weight:800; font-family:'Baloo 2';">Live activity</div>
        </div>
        <div class="cg-scrollbar" style="max-height:240px; overflow-y:auto; display:flex; flex-direction:column; gap:12px;">
          ${LIVE_FEED.map((a) => `
            <div class="cg-live-feed-item">
              <div class="cg-live-feed-avatar">${a.who[0]}</div>
              <div><span style="font-weight:700;">${a.who}</span> ${a.did}<div class="cg-live-feed-time">${a.t}</div></div>
            </div>`).join("")}
        </div>
      </div>
    </div>
  </div>`;
}

/* ========================================================================
   PROFILE PAGE
   ======================================================================== */

App.confirmingReset = false;

function renderProfilePage(state) {
  const level = computeLevel(state.carbonSaved);
  return `
  <div class="cg-wrap-980">
    ${sectionTitle("You", "Profile & Settings")}
    <div class="cg-grid cg-grid-2" style="grid-template-columns:1fr 1.3fr; gap:20px;">
      <div class="cg-card cg-card-hover" style="padding:24px; text-align:center;">
        <div class="cg-bounce" style="font-size:50px;">${state.avatar}</div>
        <div style="display:flex; justify-content:center; gap:6px; margin-top:12px; flex-wrap:wrap;">
          ${AVATARS.map((av) => `<button class="cg-btn cg-btn-sm ${state.avatar === av ? "cg-btn-mint" : ""}" data-avatar="${av}" style="padding:8px;">${av}</button>`).join("")}
        </div>
        <div class="cg-h" style="font-weight:700; font-size:18px; margin-top:16px;">${level.emoji} ${level.name}</div>
        <div style="margin-top:14px;">${progressBar(Math.round(state.ecoScore), 100)}</div>
        <div style="font-size:11.5px; color:var(--ink-soft); margin-top:6px;">Eco Score ${Math.round(state.ecoScore)}/100</div>
        <button class="cg-btn cg-btn-mint" style="width:100%; justify-content:center; margin-top:18px;" id="cg-export-report">${icon("download", 15)} Export Report</button>
        <button class="cg-btn" style="width:100%; justify-content:center; margin-top:10px;" id="cg-download-garden-image">Download Garden Image</button>
      </div>
      <div style="display:flex; flex-direction:column; gap:18px;">
        <div class="cg-card cg-card-hover" style="padding:24px;">
          <div style="font-weight:800; margin-bottom:14px; display:flex; align-items:center; gap:8px; font-family:'Baloo 2';">${icon("settings", 16)} Settings</div>
          ${settingRow("Dark mode", "Switch to a low-light palette", App.dark, "dark")}
          ${settingRow("Notifications", "Badge unlocks, streaks, weekly challenges", state.notif, "notif")}
          <div class="cg-setting-row">
            <div><div class="cg-setting-label">Units</div><div class="cg-setting-sub">How weights are displayed</div></div>
            <div style="display:flex; gap:6px;">
              <button class="cg-btn cg-btn-sm ${state.units === "kg" ? "cg-btn-mint" : ""}" data-units="kg">kg</button>
              <button class="cg-btn cg-btn-sm ${state.units === "lb" ? "cg-btn-mint" : ""}" data-units="lb">lb</button>
            </div>
          </div>
          <div style="margin-top:16px; padding-top:16px; border-top:2px dashed rgba(var(--shadow-rgb),0.15);">
            <button class="cg-btn" style="width:100%; justify-content:center; color:#B23B3B;" id="cg-reset-garden">
              ${App.confirmingReset ? "Click again to confirm reset" : "Reset garden progress"}
            </button>
          </div>
        </div>
        <div class="cg-card cg-card-hover" style="padding:24px;">
          <div style="font-weight:800; margin-bottom:10px; font-family:'Baloo 2';">Your collection</div>
          <div style="font-size:12.5px; color:var(--ink-soft); margin-bottom:10px;">${state.purchased.length}/${SHOP_ITEMS.length} shop items unlocked</div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            ${SHOP_ITEMS.map((it) => `<div title="${esc(it.name)}" style="font-size:22px; opacity:${state.purchased.includes(it.id) ? 1 : 0.25}; filter:${state.purchased.includes(it.id) ? "none" : "grayscale(1)"};">${it.emoji}</div>`).join("")}
          </div>
        </div>
      </div>
    </div>
  </div>`;
}

function settingRow(label, sub, checked, key) {
  return `
  <div class="cg-setting-row">
    <div><div class="cg-setting-label">${label}</div><div class="cg-setting-sub">${sub}</div></div>
    <button class="cg-toggle ${checked ? "checked" : ""}" data-toggle="${key}"><span class="cg-toggle-thumb"></span></button>
  </div>`;
}

/* ========================================================================
   PAGE INTERACTIVITY WIRING (event delegation per render)
   ======================================================================== */

function wirePageInteractivity(page, state) {
  const pageEl = document.getElementById("cg-page");

  if (page === "home") {
    wireGardenSceneInteractivity(pageEl.querySelector("#cg-hero-svg")?.closest("div"));
    const startBtn = document.getElementById("cg-start-growing");
    const demoBtn = document.getElementById("cg-explore-demo");
    if (startBtn) startBtn.onclick = () => App.startGrowing();
    if (demoBtn) demoBtn.onclick = () => App.exploreDemo();
  }

  if (page === "dashboard") {
    const goalInput = document.getElementById("cg-goal-input");
    const goalSetBtn = document.getElementById("cg-goal-set-btn");
    if (goalSetBtn) {
      goalSetBtn.onclick = () => {
        const val = Number(goalInput.value) || 0;
        App.setGoal(val);
        App.render();
      };
    }
  }

  if (page === "garden") {
    pageEl.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.addEventListener("click", () => { App.gardenTab = btn.dataset.tab; App.render(); });
    });
    pageEl.querySelectorAll("[data-season]").forEach((btn) => {
      btn.addEventListener("click", () => { App.gardenSeason = btn.dataset.season; App.render(); });
    });

    const mainGardenWrap = document.getElementById("cg-main-garden-wrap");
    if (mainGardenWrap) wireGardenSceneInteractivity(mainGardenWrap, () => App.handleCritterClick());

    const simGardenSvg = document.getElementById("cg-sim-garden-svg");
    if (simGardenSvg) wireGardenSceneInteractivity(simGardenSvg.closest("div"));

    pageEl.querySelectorAll("[data-buy]").forEach((btn) => {
      btn.addEventListener("click", () => App.handlePurchase(btn.dataset.buy));
    });
    pageEl.querySelectorAll("[data-toggle-placed]").forEach((btn) => {
      btn.addEventListener("click", () => App.handleTogglePlaced(btn.dataset.togglePlaced));
    });
    pageEl.querySelectorAll("[data-sim-slider]").forEach((input) => {
      input.addEventListener("input", () => {
        App.gardenSliders[input.dataset.simSlider] = Number(input.value);
        App.render();
      });
    });
    const simApply = document.getElementById("cg-sim-apply");
    if (simApply) {
      simApply.onclick = () => {
        ACTIONS.forEach((a) => { if (App.gardenSliders[a.id] > 0) App.handleAdd(a.id, App.gardenSliders[a.id]); });
        App.gardenSliders = { recycling: 0, cycling: 0, energy: 0, water: 0, trees: 0 };
        App.render();
      };
    }
  }

  if (page === "actions") {
    pageEl.querySelectorAll("[data-open-log]").forEach((btn) => {
      btn.addEventListener("click", () => { App.actionCardOpen[btn.dataset.openLog] = true; App.render(); });
    });
    pageEl.querySelectorAll("[data-amount-minus]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.amountMinus;
        const step = id === "trees" ? 1 : 5;
        const cur = App.actionCardAmount[id] !== undefined ? App.actionCardAmount[id] : (id === "trees" ? 1 : 5);
        App.actionCardAmount[id] = Math.max(1, cur - step);
        App.render();
      });
    });
    pageEl.querySelectorAll("[data-amount-plus]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.amountPlus;
        const step = id === "trees" ? 1 : 5;
        const cur = App.actionCardAmount[id] !== undefined ? App.actionCardAmount[id] : (id === "trees" ? 1 : 5);
        App.actionCardAmount[id] = cur + step;
        App.render();
      });
    });
    pageEl.querySelectorAll("[data-amount-input]").forEach((input) => {
      input.addEventListener("change", () => {
        const id = input.dataset.amountInput;
        App.actionCardAmount[id] = Math.max(1, Number(input.value) || 1);
      });
    });
    pageEl.querySelectorAll("[data-amount-add]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.amountAdd;
        const amount = App.actionCardAmount[id] !== undefined ? App.actionCardAmount[id] : (id === "trees" ? 1 : 5);
        App.actionCardOpen[id] = false;
        App.handleAdd(id, amount);
      });
    });
  }

  if (page === "journal") {
    pageEl.querySelectorAll("[data-filter]").forEach((btn) => {
      btn.addEventListener("click", () => { App.journalFilter = btn.dataset.filter; App.render(); });
    });
    pageEl.querySelectorAll("[data-delete-log]").forEach((btn) => {
      btn.addEventListener("click", () => App.handleDeleteLog(btn.dataset.deleteLog));
    });
  }

  if (page === "community") {
    pageEl.querySelectorAll("[data-count-target]").forEach((el) => {
      countUp(el, Number(el.dataset.countTarget));
    });
    const tooltip = document.getElementById("cg-region-tooltip");
    pageEl.querySelectorAll("[data-region]").forEach((g) => {
      g.addEventListener("mouseenter", () => {
        if (tooltip) tooltip.textContent = `${g.dataset.region}: ${fmtBig(Number(g.dataset.co2))} kg CO₂ saved`;
      });
      g.addEventListener("mouseleave", () => {
        if (tooltip) tooltip.textContent = "Hover a region to see its impact";
      });
    });
    // fix unit suffix rendering for count-up targets that have a unit string
    COMMUNITY_STATS.forEach((s) => {
      const el = pageEl.querySelector(`[data-count-target="${s.value}"]`);
      if (el && s.unit) {
        const origCountUp = () => {
          const start = performance.now();
          const duration = 1100;
          function tick(now) {
            const p = Math.min(1, (now - start) / duration);
            const val = s.value * (1 - Math.pow(1 - p, 3));
            el.textContent = fmtBig(val) + s.unit;
            if (p < 1) requestAnimationFrame(tick);
          }
          requestAnimationFrame(tick);
        };
        origCountUp();
      }
    });
  }

  if (page === "profile") {
    pageEl.querySelectorAll("[data-avatar]").forEach((btn) => {
      btn.addEventListener("click", () => {
        App.setBase((b) => ({ ...b, avatar: btn.dataset.avatar }));
        App.render();
      });
    });
    pageEl.querySelectorAll("[data-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.toggle;
        if (key === "dark") {
          App.toggleDark();
          App.render();
        } else if (key === "notif") {
          App.setBase((b) => ({ ...b, notif: !b.notif }));
          App.render();
        }
      });
    });
    pageEl.querySelectorAll("[data-units]").forEach((btn) => {
      btn.addEventListener("click", () => {
        App.setBase((b) => ({ ...b, units: btn.dataset.units }));
        App.render();
      });
    });
    const exportBtn = document.getElementById("cg-export-report");
    if (exportBtn) exportBtn.onclick = () => exportReport(state);
    const downloadImgBtn = document.getElementById("cg-download-garden-image");
    if (downloadImgBtn) downloadImgBtn.onclick = () => downloadGardenImage();
    const resetBtn = document.getElementById("cg-reset-garden");
    if (resetBtn) {
      resetBtn.onclick = () => {
        if (!App.confirmingReset) {
          App.confirmingReset = true;
          App.render();
          setTimeout(() => { App.confirmingReset = false; if (App.page === "profile") App.render(); }, 4000);
          return;
        }
        storage.delete(STORAGE_KEY).catch(() => {});
        window.location.reload();
      };
    }
  }
}

/* ========================================================================
   PROFILE PAGE ACTIONS: export report / download garden image
   ======================================================================== */

function exportReport(state) {
  const level = computeLevel(state.carbonSaved);
  const lines = [
    `Digital Garden — Impact Report`, `Level: ${level.name}`, `Eco Score: ${Math.round(state.ecoScore)}/100`,
    `Carbon Saved: ${disp(state.carbonSaved, state.units)}`, `Streak: ${state.streak} days`, `Seeds: ${state.seeds}`, ``,
    `Logged activity:`, ...ACTIONS.map((a) => `  - ${a.label}: ${state.actions[a.id] || 0} ${a.unit}`), ``,
    `Badges unlocked: ${BADGES.filter((b) => b.test(state)).map((b) => b.name).join(", ") || "None yet"}`,
  ];
  const blob = new Blob([lines.join("\n")], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = "digital-garden-report.txt"; a.click(); URL.revokeObjectURL(url);
  App.addToast("📄 Report downloaded");
}

function downloadGardenImage() {
  const svg = document.getElementById("cg-main-garden-svg");
  if (!svg) { App.addToast("Open the Garden page first 🌱"); return; }
  const clone = svg.cloneNode(true);
  const xml = new XMLSerializer().serializeToString(clone);
  const blob = new Blob([xml], { type: "image/svg+xml" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = "my-garden.svg"; a.click(); URL.revokeObjectURL(url);
  App.addToast("🖼️ Garden image downloaded");
}

/* ========================================================================
   BOOTSTRAP
   ======================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  App.init();
});

})();
