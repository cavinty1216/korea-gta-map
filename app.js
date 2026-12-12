/* ============================================================================
   KOREA GTA MAP — app
   MapLibre GL JS · OpenFreeMap vector tiles · GTA 6 / GTA 5 HUD themes
   ========================================================================== */
(() => {
'use strict';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

const STYLE_URL = 'https://tiles.openfreemap.org/styles/liberty';
const NOMINATIM = 'https://nominatim.openstreetmap.org/search';
const LS = { theme: 'kgm.theme', sound: 'kgm.sound', favs: 'kgm.favs', view: 'kgm.view', layers: 'kgm.layers' };
const SAT_TILES = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
const B3D_ZOOM = 14.8;
const B3D_PITCH = 60;
const B3D_OPACITY = 0.92;
const B3D_SAT_OPACITY = 0.62;
const B3D_HEIGHT = ['max', 3.5, ['*', ['coalesce', ['get', 'render_height'], 9], 1.45]];
const B3D_BASE = ['coalesce', ['get', 'render_min_height'], 0];
const KOREA_BOUNDS = [[124.3, 32.5], [132.2, 39.0]];

function mapPadding() {
  if (innerWidth <= 640) return { top: 120, bottom: 200, left: 60, right: 30 };
  if (innerWidth <= 900) return { top: 130, bottom: 190, left: 100, right: 60 };
  return { top: 150, bottom: 170, left: 220, right: 380 };
}

/* ---------------------------------------------------------------- cities */
const CITIES = {
  SEOUL:      { label: '서울',   center: [126.990, 37.552], zoom: 14.0, pitch: 52, bearing: -14 },
  SUWON:      { label: '수원',   center: [127.024, 37.283], zoom: 14.2, pitch: 54, bearing: -18 },
  BUSAN:      { label: '부산',   center: [129.075, 35.150], zoom: 14.0, pitch: 52, bearing: -12 },
  INCHEON:    { label: '인천',   center: [126.610, 37.450], zoom: 14.0, pitch: 52, bearing: -16 },
  JEJU:       { label: '제주',   center: [126.520, 33.380], zoom: 11.4, pitch: 50, bearing: -10 },
  GYEONGJU:   { label: '경주',   center: [129.230, 35.825], zoom: 14.0, pitch: 52, bearing: -20 },
  GANGNEUNG:  { label: '강릉',   center: [128.900, 37.790], zoom: 14.0, pitch: 52, bearing: -14 },
  DAEJEON:    { label: '대전',   center: [127.400, 36.350], zoom: 14.0, pitch: 52, bearing: -16 },
  JEONJU:     { label: '전주',   center: [127.150, 35.817], zoom: 14.2, pitch: 53, bearing: -14 },
  DAEGU:      { label: '대구',   center: [128.590, 35.870], zoom: 14.0, pitch: 52, bearing: -12 },
  GWANGJU:    { label: '광주',   center: [126.920, 35.150], zoom: 14.0, pitch: 52, bearing: -14 },
  CHUNCHEON:  { label: '춘천',   center: [127.760, 37.880], zoom: 13.8, pitch: 52, bearing: -14 },
};
const CITY_ORDER = ['SEOUL', 'SUWON', 'BUSAN', 'INCHEON', 'JEJU', 'GYEONGJU', 'GANGNEUNG', 'DAEJEON', 'JEONJU', 'DAEGU', 'GWANGJU', 'CHUNCHEON'];

const HOME_BOUNDS = [[125.9, 33.25], [129.7, 38.4]];

function homePadding() {
  if (innerWidth <= 640) return { top: 122, bottom: 96, left: 40, right: 40 };
  if (innerWidth <= 900) return { top: 118, bottom: 90, left: 56, right: 48 };
  return { top: 64, bottom: 64, left: 64, right: 64 };
}

function homeView() {
  return { center: [127.78, 35.95], zoom: innerWidth < 700 ? 5.9 : 6.8 };
}

const CITY_REP = {
  SEOUL: 'gyeongbokgung', SUWON: 'hwaseong-haenggung', BUSAN: 'haeundae', INCHEON: 'songdo',
  JEJU: 'seongsan', GYEONGJU: 'bulguksa', GANGNEUNG: 'gyeongpo', DAEJEON: 'sungsimdang',
  JEONJU: 'jeonju-hanok', DAEGU: 'seomun', GWANGJU: 'mudeungsan', CHUNCHEON: 'namiseom',
};

const CATS = {
  landmark: { label: 'LANDMARK', icon: '🏛', glyph: 'L', color: '#ffd166' },
  food:     { label: 'FOOD',     icon: '🍜', glyph: 'F', color: '#ff6b6b' },
  play:     { label: 'PLAY',     icon: '🎡', glyph: 'P', color: '#b06bff' },
  nature:   { label: 'NATURE',   icon: '🌲', glyph: 'N', color: '#46d98f' },
  shop:     { label: 'SHOP',     icon: '🛍', glyph: 'S', color: '#46b9f0' },
  transit:  { label: 'TRANSIT',  icon: '🚉', glyph: 'T', color: '#ff8fc7' },
};

const GUIDES = [
  { id: 'seoul', title: '서울 핫플', en: 'SEOUL HOTSPOTS', sub: '법궁에서 야경·힙스터 거리까지 하루 코스',
    stops: ['gyeongbokgung', 'bukchon', 'nseoultower', 'hongdae', 'gangnam', 'seongsu'] },
  { id: 'suwon', title: '수원 당일치기', en: 'SUWON DAY TRIP', sub: '수원역 → 성곽 → 통닭 → 호수공원, 반나절 코스',
    stops: ['suwonstation', 'hwaseong-haenggung', 'suwon-hwaseong', 'suwon-chicken', 'starfield-suwon', 'gwanggyo-lake'] },
  { id: 'busan', title: '부산 바다코스', en: 'BUSAN OCEAN RUN', sub: '해운대에서 영도 흰여울까지 바다 따라',
    stops: ['haeundae', 'gwangalli', 'jagalchi', 'gamcheon', 'huinnyeoul'] },
  { id: 'jeju', title: '제주 드라이브', en: 'JEJU DRIVE', sub: '공항 → 애월 → 협재 → 중문 → 성산',
    stops: ['jejuairport', 'aewol', 'hyeopjae', 'jungmun', 'seongsan'] },
];

/* ---------------------------------------------------------------- theme palettes */
const THEMES = {
  gta6: {
    bg: '#f1e7d6', water: '#83d7ea', waterway: '#6fcede',
    park: '#b7e6c2', parkLine: '#5fc684', wood: '#a2dcae', grass: '#c4e9b4',
    ice: '#e9f6fb', wetland: '#a2dac5', sand: '#f5e4ba',
    residential: '#e8dcc7', institution: '#e4e2d0', pitch: '#d3eacb',
    aero: '#e8ddcb', aeroLine: '#d6c6ae',
    roadCasing: '#efe3d0', motorCasing: '#ffb184', trunkCasing: '#efdcae', secondCasing: '#f4e8d3',
    motorway: '#ff8a30', trunk: '#ffe6a0', secondary: '#fffaf0', minor: '#ffffff', path: '#dcbe98',
    motorwayFar: '#ffc9a4', trunkFar: '#fff2d6', secondaryFar: '#fffaf0',
    rail: '#c4b0d6', building: '#f0e4d0', building3d: '#f8efe0', buildingLine: '#d7c4a8',
    boundary: '#b6a8bd', label: '#3a2f43', halo: '#fdf8ef',
    accent: '#ff2e93', accent2: '#6ce8d8',
    light: { anchor: 'viewport', color: '#ffffff', intensity: 0.8, position: [1.15, 215, 34] },
    b3dColor: ['interpolate', ['linear'], ['coalesce', ['get', 'render_height'], 10],
      0, '#ffffff', 12, '#f7fbff', 30, '#e9f2ff', 80, '#d8e7ff', 150, '#c6dcff'],
    b3dGlass: ['interpolate', ['linear'], ['coalesce', ['get', 'render_height'], 10],
      0, '#a9cbef', 14, '#9dbfe8', 40, '#86aeda', 100, '#6b93c6'],
  },
  gta5: {
    bg: '#1e2124', water: '#0e2433', waterway: '#15384c',
    park: '#2f4a33', parkLine: '#456a4b', wood: '#26382a', grass: '#33492f',
    ice: '#43545e', wetland: '#2b4438', sand: '#6b5a3f',
    residential: '#282c31', institution: '#30353a', pitch: '#2b3a2c',
    aero: '#2a2e33', aeroLine: '#3d434a',
    roadCasing: '#101214', motorCasing: '#0a0b0c', trunkCasing: '#15181b', secondCasing: '#1b1f22',
    motorway: '#facc15', trunk: '#f3f4f6', secondary: '#d5dade', minor: '#8f969c', path: '#5c5245',
    motorwayFar: '#8a7a35', trunkFar: '#c9d0d6', secondaryFar: '#8e969d',
    rail: '#5c626a', building: '#3a3f45', building3d: '#4a5057', buildingLine: '#1b1e21',
    boundary: '#6d757d', label: '#eef2f6', halo: '#0b0d10',
    accent: '#a855f7', accent2: '#facc15',
    light: { anchor: 'viewport', color: '#ffe6a6', intensity: 0.9, position: [1.3, 200, 42] },
    b3dColor: ['interpolate', ['linear'], ['coalesce', ['get', 'render_height'], 10],
      0, '#2b3138', 10, '#39424b', 30, '#4d5660', 70, '#6a6f76', 140, '#a8a05f'],
    b3dGlass: ['interpolate', ['linear'], ['coalesce', ['get', 'render_height'], 10],
      0, '#c4ccd4', 14, '#b3bcc5', 40, '#9aa5b1', 100, '#7b8794'],
  },
};

/* ---------------------------------------------------------------- layers */
const LAYER_DEFAULTS = { buildings: true, satellite: false, roads: true, labels: true, markers: true };

function loadLayers() {
  const out = { ...LAYER_DEFAULTS };
  try {
    const saved = JSON.parse(localStorage.getItem(LS.layers) || '{}');
    for (const k of Object.keys(out)) if (typeof saved[k] === 'boolean') out[k] = saved[k];
  } catch (e) { /* ignore */ }
  return out;
}

function persistLayers() {
  try { localStorage.setItem(LS.layers, JSON.stringify(state.layers)); } catch (e) { /* ignore */ }
}

/* ---------------------------------------------------------------- state */
const state = {
  layers: loadLayers(),
  theme: localStorage.getItem(LS.theme) === 'gta5' ? 'gta5' : 'gta6',
  sound: localStorage.getItem(LS.sound) !== 'off',
  favs: new Set(),
  cat: 'all',
  waypointMode: false,
  is3d: localStorage.getItem(LS.view) === '3d',
  selected: null,
  suppressClickUntil: 0,
  waypoint: null,
  origin: null,
  course: null,
  tempMarker: null,
  searchAbort: null,
  searchTimer: null,
};
try { JSON.parse(localStorage.getItem(LS.favs) || '[]').forEach(id => state.favs.add(id)); } catch (e) { /* ignore */ }

let map = null, minimap = null, styleTemplate = null;
const markers = new Map();

const KGM_ERRORS = (window.__kgmErrors = window.__kgmErrors || []);

/* ---------------------------------------------------------------- misc helpers */
function toast(msg, ms = 2200) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove('show'), ms);
}

function blip(freq = 660, dur = 0.06, type = 'sine', gain = 0.035) {
  if (!state.sound) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    blip.ctx = blip.ctx || new AC();
    const ctx = blip.ctx;
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur + 0.01);
  } catch (e) { /* audio unavailable */ }
}

function haversine(a, b) {
  const R = 6371.0088, rad = Math.PI / 180;
  const dLat = (b[1] - a[1]) * rad, dLon = (b[0] - a[0]) * rad;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

function fmtKm(km) {
  return km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(km < 10 ? 1 : 0)} km`;
}

function etaText(km) {
  const roadKm = km * (km < 2 ? 1.15 : km < 15 ? 1.3 : 1.35);
  const speed = km < 3 ? 30 : km < 40 ? 52 : 82;
  let min = (roadKm / speed) * 60;
  if (km > 60) min += 8;
  min = Math.max(2, Math.round(min));
  const h = Math.floor(min / 60), m = min % 60;
  const drive = h ? `${h}시간 ${m}분` : `${m}분`;
  if (km < 2.5) {
    const walk = Math.max(2, Math.round((km * 1.3) / 4.4 * 60));
    return `자동차 약 ${drive} · 도보 약 ${walk}분`;
  }
  return `자동차 약 ${drive}`;
}

function inKorea(lonLat) {
  return !!lonLat && lonLat[0] > KOREA_BOUNDS[0][0] && lonLat[0] < KOREA_BOUNDS[1][0]
    && lonLat[1] > KOREA_BOUNDS[0][1] && lonLat[1] < KOREA_BOUNDS[1][1];
}

function nearestCity(lonLat) {
  let best = null, bestD = Infinity;
  for (const key of CITY_ORDER) {
    const c = CITIES[key];
    const d = haversine(lonLat, c.center);
    if (d < bestD) { bestD = d; best = { key, ...c, dist: d }; }
  }
  return best;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/* ---------------------------------------------------------------- clock */
function pruneMobileChrome() {
  const at = $('#attrib');
  if (!at) return;
  if (innerWidth < 900) at.remove();
}

function syncChromeVars() {
  const bar = $('#topbar');
  if (bar) document.documentElement.style.setProperty('--topbar-h', `${Math.round(bar.offsetHeight)}px`);
}

function clockTick() {
  const now = new Date();
  const timeFmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
  });
  $('#clock').textContent = timeFmt.format(now);
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Seoul', weekday: 'short', month: '2-digit', day: '2-digit',
  }).formatToParts(now).reduce((acc, p) => (acc[p.type] = p.value, acc), {});
  $('#clockDate').textContent = `${(parts.weekday || '').toUpperCase()} ${parts.month}.${parts.day}`;
}

/* ---------------------------------------------------------------- style building */
function cloneStyle(s) {
  return JSON.parse(JSON.stringify(s));
}

function zoomTint(far, near) {
  if (!far || far === near) return near;
  return ['interpolate', ['linear'], ['zoom'], 5, far, 10, near];
}


function mercY(lat) { return Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)); }

function zoomForBounds(bounds, pad) {
  const [[w, s], [e, n]] = bounds;
  const availW = Math.max(140, innerWidth - pad.left - pad.right);
  const availH = Math.max(140, innerHeight - pad.top - pad.bottom);
  const spanLng = Math.max(e - w, 0.02);
  const spanY = Math.max(mercY(n) - mercY(s), 0.0005) * 180 / Math.PI;
  const zx = Math.log2((360 * availW) / (spanLng * 512));
  const zy = Math.log2((360 * availH) / (spanY * 512));
  return Math.min(zx, zy);
}

function flyToPoints(points, opts = {}) {
  if (!map || !points.length) return;
  const lngs = points.map(p => p[0]), lats = points.map(p => p[1]);
  const bounds = [[Math.min(...lngs), Math.min(...lats)], [Math.max(...lngs), Math.max(...lats)]];
  const pad = opts.padding || mapPadding();
  const zoom = clamp(zoomForBounds(bounds, pad), 4.8, opts.maxZoom || 13.6);
  const center = [(bounds[0][0] + bounds[1][0]) / 2, (bounds[0][1] + bounds[1][1]) / 2];
  map.flyTo({
    center, zoom, pitch: 0, bearing: 0,
    duration: reduceMotion ? 0 : (opts.duration || 1200), essential: true,
  });
}

/* 3D buildings melt into the satellite photo as a translucent glass volume */
function syncB3dTone(m, theme) {
  if (!m || !m.getLayer || !m.getLayer('building-3d')) return;
  const t = THEMES[theme || state.theme] || THEMES.gta6;
  const glass = !!state.layers.satellite;
  try {
    m.setPaintProperty('building-3d', 'fill-extrusion-color', glass ? t.b3dGlass : t.b3dColor);
    m.setPaintProperty('building-3d', 'fill-extrusion-opacity', glass ? B3D_SAT_OPACITY : B3D_OPACITY);
  } catch (e) { /* ignore */ }
}

function paintForLayer(id, type, t) {
  if (id === 'background') return { 'background-color': t.bg };
  if (type === 'symbol') {
    if (id.startsWith('poi')) return null;
    if (id === 'road_one_way_arrow' || id === 'road_one_way_arrow_opposite') return null;
    return { 'text-color': t.label, 'text-halo-color': t.halo, 'text-halo-width': 1.15 };
  }
  if (type !== 'fill' && type !== 'line' && type !== 'fill-extrusion') return null;
  if (id === 'park') return { 'fill-color': t.park, 'fill-outline-color': t.parkLine };
  if (id === 'park_outline') return { 'line-color': t.parkLine };
  if (id === 'landuse_residential') return { 'fill-color': t.residential };
  if (id === 'landuse_hospital' || id === 'landuse_school') return { 'fill-color': t.institution };
  if (id === 'landuse_cemetery') return { 'fill-color': t.wood };
  if (id === 'landuse_pitch' || id === 'landuse_track') return { 'fill-color': t.pitch };
  if (id === 'landcover_wood') return { 'fill-color': t.wood };
  if (id === 'landcover_grass') return { 'fill-color': t.grass };
  if (id === 'landcover_ice') return { 'fill-color': t.ice };
  if (id === 'landcover_wetland') return { 'fill-color': t.wetland };
  if (id === 'landcover_sand') return { 'fill-color': t.sand };
  if (id.startsWith('waterway_')) return { 'line-color': t.waterway };
  if (id === 'water') return { 'fill-color': t.water };
  if (id === 'aeroway_fill') return { 'fill-color': t.aero };
  if (id.startsWith('aeroway_')) return { 'line-color': t.aeroLine };
  if (id === 'building-3d') {
    return {
      'fill-extrusion-color': state.layers.satellite ? t.b3dGlass : t.b3dColor,
      'fill-extrusion-height': B3D_HEIGHT,
      'fill-extrusion-base': B3D_BASE,
      'fill-extrusion-opacity': state.layers.satellite ? B3D_SAT_OPACITY : B3D_OPACITY,
      'fill-extrusion-vertical-gradient': true,
    };
  }
  if (id === 'building') {
    return { 'fill-color': t.building, 'fill-outline-color': t.buildingLine };
  }
  if (id.startsWith('boundary_')) return { 'line-color': t.boundary, 'line-opacity': 0.55 };
  if (id === 'road_area_pattern') return null;

  if (id.includes('casing')) {
    if (id.includes('motorway')) return { 'line-color': t.motorCasing };
    if (id.includes('trunk_primary')) return { 'line-color': t.trunkCasing };
    if (id.includes('secondary_tertiary')) return { 'line-color': t.secondCasing };
    return { 'line-color': t.roadCasing };
  }
  if (id.includes('motorway')) return { 'line-color': zoomTint(t.motorwayFar, t.motorway) };
  if (id.includes('trunk_primary')) return { 'line-color': zoomTint(t.trunkFar, t.trunk) };
  if (id.includes('secondary_tertiary')) return { 'line-color': zoomTint(t.secondaryFar, t.secondary) };
  if (id.includes('rail')) return { 'line-color': t.rail };
  if (id.includes('path_pedestrian')) return { 'line-color': t.path, 'line-opacity': 0.7 };
  if (id.includes('minor') || id.includes('service_track')) return { 'line-color': t.minor, 'line-opacity': 0.92 };

  return null;
}

function buildStyle(theme) {
  const t = THEMES[theme];
  const s = cloneStyle(styleTemplate);
  s.light = { ...t.light };
  s.layers = s.layers.filter(l => l.id !== 'natural_earth').map(l => {
    if (l.id.startsWith('poi') || l.id === 'label_other') {
      l.layout = { ...(l.layout || {}), visibility: 'none' };
      return l;
    }
    const p = paintForLayer(l.id, l.type, t);
    if (p) l.paint = { ...(l.paint || {}), ...p };
    return l;
  });
  return s;
}

function buildMiniStyle(theme) {
  const s = buildStyle(theme);
  s.layers = s.layers.map(l => {
    if (l.type === 'symbol') {
      l.layout = { ...(l.layout || {}), visibility: 'none' };
    }
    return l;
  });
  return s;
}

function applyThemeToMap(m, theme) {
  if (!m || !m.getStyle || !m.getStyle()) return;
  const t = THEMES[theme];
  try { if (m.setLight) m.setLight({ ...t.light }); } catch (e) { /* ignore */ }
  for (const l of m.getStyle().layers || []) {
    if (l.id.startsWith('route-') || l.id.startsWith('course-') || l.id === 'sel-ring' || l.id.startsWith('vb-')) continue;
    const props = paintForLayer(l.id, l.type, t);
    if (!props) continue;
    for (const [k, v] of Object.entries(props)) {
      try { m.setPaintProperty(l.id, k, v); } catch (e) { /* layer may not support it */ }
    }
  }
  // overlay colors
  const overlays = [
    ['route-glow', 'line-color', t.accent], ['route-line', 'line-color', t.accent],
    ['route-dash', 'line-color', theme === 'gta5' ? '#ffffff' : '#ffffff'],
    ['course-line', 'line-color', t.accent2], ['course-glow', 'line-color', t.accent2],
    ['sel-ring', 'circle-color', t.accent],
  ];
  for (const [id, prop, val] of overlays) {
    if (m.getLayer && m.getLayer(id)) {
      try { m.setPaintProperty(id, prop, val); } catch (e) { /* ignore */ }
    }
  }
  syncB3dTone(m, theme);
}

/* ---------------------------------------------------------------- overlay layers */
const EMPTY_FC = { type: 'FeatureCollection', features: [] };

function addOverlayLayers() {
  const t = THEMES[state.theme];
  if (!map.getSource('route')) {
    map.addSource('route', { type: 'geojson', data: EMPTY_FC });
    map.addLayer({
      id: 'route-glow', type: 'line', source: 'route',
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': t.accent, 'line-width': 16, 'line-blur': 12, 'line-opacity': 0.45 },
    });
    map.addLayer({
      id: 'route-line', type: 'line', source: 'route',
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': t.accent, 'line-width': 4.5, 'line-opacity': 0.95 },
    });
    map.addLayer({
      id: 'route-dash', type: 'line', source: 'route',
      layout: { 'line-cap': 'butt', 'line-join': 'round' },
      paint: { 'line-color': '#ffffff', 'line-width': 1.8, 'line-dasharray': [1.4, 2.4], 'line-opacity': 0.9 },
    });
  }
  if (!map.getSource('course')) {
    map.addSource('course', { type: 'geojson', data: EMPTY_FC });
    map.addLayer({
      id: 'course-glow', type: 'line', source: 'course',
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': t.accent2, 'line-width': 10, 'line-blur': 10, 'line-opacity': 0.3 },
    });
    map.addLayer({
      id: 'course-line', type: 'line', source: 'course',
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': t.accent2, 'line-width': 2.6, 'line-dasharray': [2.2, 1.6], 'line-opacity': 0.9 },
    });
  }
  if (!map.getSource('sel')) {
    map.addSource('sel', { type: 'geojson', data: EMPTY_FC });
    map.addLayer({
      id: 'sel-ring', type: 'circle', source: 'sel',
      paint: {
        'circle-radius': 22, 'circle-color': t.accent, 'circle-opacity': 0.16,
        'circle-stroke-color': t.accent, 'circle-stroke-width': 2, 'circle-stroke-opacity': 0.9,
      },
    });
  }
}

/* ---------------------------------------------------------------- layers (satellite · roads · labels · 3D) */
const SAT_FADE = [
  'park', 'landuse_residential', 'landuse_hospital', 'landuse_school', 'landuse_cemetery',
  'landuse_pitch', 'landuse_track', 'landcover_wood', 'landcover_grass', 'landcover_ice',
  'landcover_wetland', 'landcover_sand', 'aeroway_fill', 'water',
];
const satOrigOpacity = new Map();
const SAT_PAINT_DEFAULTS = { 'fill-opacity': 1, 'line-opacity': 1 };

function satRememberPaint(id, prop) {
  const key = `${id}|${prop}`;
  if (satOrigOpacity.has(key)) return;
  let prev;
  try { prev = map.getPaintProperty(id, prop); } catch (e) { prev = undefined; }
  satOrigOpacity.set(key, prev === undefined ? null : prev);
}

function setVis(id, on) {
  try { map.setLayoutProperty(id, 'visibility', on ? 'visible' : 'none'); } catch (e) { /* ignore */ }
}

/* satellite sits directly on the background: roads, buildings and labels stay on top of it */
function ensureSatelliteLayer() {
  if (!map || map.getSource('esri-sat')) return;
  const layers = (map.getStyle() && map.getStyle().layers) || [];
  const firstAbove = layers.find(l => l.id !== 'background');
  map.addSource('esri-sat', {
    type: 'raster',
    tiles: [SAT_TILES],
    tileSize: 256,
    minzoom: 0,
    maxzoom: 19,
    attribution: 'Esri · Maxar · Earthstar Geographics',
  });
  map.addLayer({
    id: 'esri-sat', type: 'raster', source: 'esri-sat',
    layout: { visibility: state.layers.satellite ? 'visible' : 'none' },
    paint: { 'raster-opacity': 1, 'raster-fade-duration': 260, 'raster-contrast': 0.04, 'raster-saturation': 0.06 },
  }, firstAbove ? firstAbove.id : undefined);
  satOrigOpacity.clear();
}

function applySatelliteBlend(on) {
  if (!on) {
    for (const [key, prev] of satOrigOpacity) {
      const cut = key.lastIndexOf('|');
      const id = key.slice(0, cut), prop = key.slice(cut + 1);
      try { map.setPaintProperty(id, prop, prev === null ? SAT_PAINT_DEFAULTS[prop] : prev); } catch (e) { /* ignore */ }
    }
    satOrigOpacity.clear();
    return;
  }
  // flat landuse/landcover fills would hide the photo it is drawn over
  for (const id of SAT_FADE) {
    if (!map.getLayer(id)) continue;
    satRememberPaint(id, 'fill-opacity');
    try { map.setPaintProperty(id, 'fill-opacity', 0); } catch (e) { /* ignore */ }
  }
  // keep the roads readable but let the image show through instead of neon ribbons
  const layers = (map.getStyle() && map.getStyle().layers) || [];
  for (const l of layers) {
    if (l.type !== 'line') continue;
    const id = l.id;
    if (!(id === 'road_area_pattern' || /^(road|tunnel|bridge)_/.test(id))) continue;
    satRememberPaint(id, 'line-opacity');
    try { map.setPaintProperty(id, 'line-opacity', 0.42); } catch (e) { /* ignore */ }
  }
}

const LAYER_DEFS = [
  { key: 'buildings', icon: '🏢', ko: '3D 건물', en: '3D BUILDINGS' },
  { key: 'satellite', icon: '🛰️', ko: '위성 사진', en: 'SATELLITE' },
  { key: 'roads',     icon: '🛣️', ko: '도로망',   en: 'ROADS' },
  { key: 'labels',    icon: '🏷️', ko: '지명·라벨', en: 'LABELS' },
  { key: 'markers',   icon: '📍', ko: '스팟 핀',  en: 'MARKERS' },
];

function applyLayerState() {
  if (!map || !map.getStyle) return;
  const L = state.layers;
  document.body.dataset.satellite = L.satellite ? 'on' : 'off';
  const credit = $('#satCredit');
  if (credit) credit.classList.toggle('hidden', !L.satellite);
  try { ensureSatelliteLayer(); } catch (e) { /* ignore */ }
  if (map.getLayer('esri-sat')) setVis('esri-sat', L.satellite);
  applySatelliteBlend(!!L.satellite);

  const layers = (map.getStyle() && map.getStyle().layers) || [];
  for (const l of layers) {
    const id = l.id;
    if (id === 'esri-sat' || id === 'building' || id === 'building-3d') continue;
    const isRoad = id === 'road_area_pattern' || /^(road|tunnel|bridge)_/.test(id);
    if (isRoad) { setVis(id, L.roads); continue; }
    if (l.type === 'symbol') {
      // POI and 'label_other' stay hidden by design; the rest follows the labels toggle
      if (/^poi/.test(id) || id === 'label_other') setVis(id, false);
      else setVis(id, L.labels);
    }
  }

  // buildings: 3D extrusions from the lowest zoom the tiles carry, flat footprints when 3D is off
  if (map.getLayer('building-3d')) {
    try { map.setLayerZoomRange('building-3d', 12, 24); } catch (e) { /* ignore */ }
    setVis('building-3d', L.buildings);
  }
  if (map.getLayer('building')) {
    try { map.setLayerZoomRange('building', 12, 24); } catch (e) { /* ignore */ }
    setVis('building', !L.buildings);
  }
  syncB3dTone(map, state.theme);
  filterMarkers();
}

function setLayer(key, on) {
  if (!(key in state.layers)) return;
  state.layers[key] = !!on;
  persistLayers();
  reflectLayerPanel();
  applyLayerState();
  const d = LAYER_DEFS.find(x => x.key === key) || { icon: '', ko: key };
  toast(`${d.icon} ${d.ko} ${on ? 'ON' : 'OFF'}`.trim());
  blip(on ? 780 : 420, 0.05, on ? 'triangle' : 'sine');
}

function buildLayerPanel() {
  const box = $('#layerList');
  if (!box) return;
  box.innerHTML = LAYER_DEFS.map(d => `
    <button class="layer-row" data-layer="${d.key}" role="switch" aria-checked="${state.layers[d.key]}">
      <span class="lr-ico">${d.icon}</span>
      <span class="lr-txt"><b>${d.ko}</b><small>${d.en}</small></span>
      <span class="lr-sw" aria-hidden="true"><i></i></span>
    </button>`).join('');
  $$('.layer-row', box).forEach(btn => btn.addEventListener('click', () => {
    const key = btn.dataset.layer;
    setLayer(key, !state.layers[key]);
  }));
  reflectLayerPanel();
}

function reflectLayerPanel() {
  $$('.layer-row').forEach(btn => {
    const on = !!state.layers[btn.dataset.layer];
    btn.setAttribute('aria-checked', String(on));
    btn.classList.toggle('is-on', on);
  });
  const th = $('#lpTheme');
  if (th) th.textContent = state.theme === 'gta5' ? 'GTA 5' : 'GTA 6';
  const btn = $('#btnLayers');
  if (btn) btn.classList.toggle('is-on', state.layers.satellite);
}

function toggleLayersPanel(force) {
  const panel = $('#layerPanel');
  if (!panel) return;
  const willOpen = typeof force === 'boolean' ? force : panel.classList.contains('hidden');
  panel.classList.toggle('hidden', !willOpen);
  $('#btnLayers').setAttribute('aria-expanded', String(willOpen));
  if (willOpen) reflectLayerPanel();
  blip(willOpen ? 700 : 480, 0.04);
}

/* one tap: satellite imagery + translucent 3D buildings, right in front of you */
function sat3dPreset() {
  state.layers.satellite = true;
  state.layers.buildings = true;
  persistLayers();
  reflectLayerPanel();
  applyLayerState();
  toggleLayersPanel(false);
  toggle3d(true, { silent: true });
  toast('🛰️ 위성 + 🏢 3D 건물 뷰');
  blip(880, 0.08, 'triangle', 0.05);
}

/* ---------------------------------------------------------------- map init */
async function boot() {
  pruneMobileChrome();
  clockTick();
  setInterval(clockTick, 1000);
  syncChromeVars();
  addEventListener('resize', syncChromeVars);
  setTimeout(syncChromeVars, 400);
  buildCitySelect();
  buildGuideCards();
  buildLayerPanel();
  bindUi();
  setTheme(state.theme, { silent: true, persist: false });
  setProgress(12, 'FETCHING VECTOR STYLE…');

  try {
    const res = await fetch(STYLE_URL, { mode: 'cors' });
    if (!res.ok) throw new Error(`style ${res.status}`);
    styleTemplate = await res.json();
  } catch (e) {
    fail('지도 스타일을 불러오지 못했어. 네트워크 확인 후 다시 시도해줘.');
    return;
  }
  setProgress(35, 'BOOTING MAPLIBRE GL…');

  try {
    map = new maplibregl.Map({
      container: 'map',
      style: buildStyle(state.theme),
      bounds: HOME_BOUNDS,
      fitBoundsOptions: { padding: homePadding() },
      pitch: 0,
      bearing: 0,
      maxPitch: 72,
      minZoom: 4.6,
      maxZoom: 18,
      attributionControl: false,
      antialias: true,
      fadeDuration: 200,
    });
  } catch (e) {
    fail('이 브라우저에서 WebGL 지도를 시작할 수 없어.');
    return;
  }

  map.on('load', () => {
    setProgress(92, 'PLACING 66 SPOTS…');
    addOverlayLayers();
    buildMarkers();
    initMinimap();
    applyThemeToMap(map, state.theme);
    applyLayerState();
    map.setPitch(state.is3d ? 48 : 0);
    $('#viewIco').textContent = state.is3d ? '3D' : '2D';
    $('#btnView').classList.toggle('is-on', state.is3d);
    syncSector();
    onZoomForLabels();
    setTimeout(() => { syncSector(); onZoomForLabels(); syncMinimap(true); }, 600);
    setTimeout(() => {
      setProgress(100, 'READY');
      $('#loader').classList.add('is-done');
      toast('KOREA 로드 완료 — GTA 6 모드', 1800);
    }, 380);
  });

  map.on('style.load', () => {
    // re-apply palette and layer choices whenever style is swapped/refreshed
    applyThemeToMap(map, state.theme);
    applyLayerState();
  });

  map.on('move', onMapMove);
  map.on('zoom', onZoomForLabels);
  map.on('rotate', syncCompassHint);
  map.on('click', onMapClick);

  map.on('error', ev => {
    const msg = ev && ev.error ? (ev.error.message || String(ev.error)) : 'map error';
    if (!/cancel|abort|AbortError/i.test(msg)) {
      const entry = `map: ${msg}`;
      if (!KGM_ERRORS.includes(entry) && KGM_ERRORS.length < 40) KGM_ERRORS.push(entry);
    }
  });

  onZoomForLabels();
  window.addEventListener('resize', () => { try { map && map.resize(); minimap && minimap.resize(); } catch (e) {} syncChromeVars(); });
}

function setProgress(pct, text) {
  const bar = $('#ldBar'), st = $('#ldStatus');
  if (bar) bar.style.width = `${pct}%`;
  if (st && text) st.textContent = text;
}

function fail(msg) {
  setProgress(100, 'ERROR');
  $('#ldStatus').textContent = msg;
  $('#ldRetry').classList.remove('hidden');
  $('#ldRetry').onclick = () => location.reload();
}

function onMapMove() {
  syncMinimap();
  syncSector();
}

function syncSector() {
  if (!map) return;
  const c = map.getCenter();
  const nc = nearestCity([c.lng, c.lat]);
  const name = map.getZoom() < 8.8 ? 'KOREA' : (nc && nc.dist < 60 ? nc.key : 'KOREA');
  $('#sectorName').textContent = name;
  $('#sectorZoom').textContent = `z${map.getZoom().toFixed(1)}`;
}

let lastZoomBand = null;
function onZoomForLabels() {
  if (!map) return;
  const z = map.getZoom();
  const band = z < 8.6 ? 'far' : z >= 13.6 ? 'near' : 'mid';
  if (band === lastZoomBand) return;
  lastZoomBand = band;
  document.body.dataset.zoomBand = band;
  filterMarkers();
}

function syncCompassHint() { /* reserved */ }

/* ---------------------------------------------------------------- markers */
function buildMarkers() {
  for (const spot of window.SPOTS) {
    if (markers.has(spot.id)) continue;
    const cat = CATS[spot.cat] || CATS.landmark;
    const el = document.createElement('button');
    el.type = 'button';
    el.className = `pin cat-${spot.cat}`;
    el.dataset.id = spot.id;
    el.style.setProperty('--pin-c', cat.color);
    el.setAttribute('aria-label', `${spot.ko} — ${spot.en}`);
    el.innerHTML = `<span class="pin-dot">${cat.glyph}</span><span class="pin-label">${escapeHtml(spot.ko)}</span>`;
    // MapLibre captures the pointer on mousedown, so the click's mouseup can land on the
    // canvas and the button never gets a click event. Select on pointerdown instead.
    el.addEventListener('pointerdown', ev => {
      if (ev.button !== undefined && ev.button !== 0) return;
      ev.stopPropagation();
      selectSpot(spot);
    }, { passive: true });
    el.addEventListener('mousedown', ev => ev.stopPropagation());
    el.addEventListener('touchstart', ev => ev.stopPropagation(), { passive: true });
    el.addEventListener('click', ev => {
      ev.stopPropagation();
      if (!state.selected || state.selected.id !== spot.id) selectSpot(spot);
    });
    const mk = new maplibregl.Marker({ element: el, anchor: 'center', offset: [0, 0] })
      .setLngLat([spot.lon, spot.lat])
      .addTo(map);
    markers.set(spot.id, { marker: mk, el, spot });
    if (state.favs.has(spot.id)) el.classList.add('is-fav');
  }
  filterMarkers();
}

function filterMarkers() {
  const on = state.layers.markers !== false;
  for (const [id, { el, spot }] of markers) {
    let show = true;
    if (state.cat === 'fav') show = state.favs.has(id);
    else if (state.cat !== 'all') show = spot.cat === state.cat;
    if (show && lastZoomBand === 'far' && !state.favs.has(id)) show = CITY_REP[spot.city] === id;
    el.style.display = (show && on) ? '' : 'none';
  }
  if (state.tempMarker && state.tempMarker.getElement) {
    const t = state.tempMarker.getElement();
    if (t) t.style.display = on ? '' : 'none';
  }
}

function setActivePin(id) {
  for (const [key, { el }] of markers) el.classList.toggle('is-active', key === id);
}

/* ---------------------------------------------------------------- info card */
function spotById(id) { return window.SPOTS.find(s => s.id === id); }

function selectSpot(spot, opts = {}) {
  if (!spot) return;
  state.suppressClickUntil = Date.now() + 600;
  blip(700 + Math.random() * 80, 0.05, 'triangle');
  // remember where we were before flying, as a route origin
  if (map) {
    const c = map.getCenter();
    const distToSpot = haversine([c.lng, c.lat], [spot.lon, spot.lat]);
    if (distToSpot > 3 && inKorea([c.lng, c.lat])) {
      const nc = nearestCity([c.lng, c.lat]);
      state.origin = {
        lngLat: [c.lng, c.lat],
        name: nc && nc.dist < 40 ? `${nc.key} CENTER` : 'MAP CENTER',
      };
    }
  }
  state.selected = spot;
  setActivePin(spot.id);

  const cat = CATS[spot.cat] || CATS.landmark;
  $('#infoCat').textContent = cat.label;
  $('#infoCity').textContent = spot.city;
  $('#infoTitle').textContent = spot.ko;
  $('#infoEn').textContent = spot.en;
  $('#infoDesc').textContent = spot.desc;
  $('#infoCoords').textContent = `${spot.lat.toFixed(4)}°N  ${spot.lon.toFixed(4)}°E  ·  ${cat.label} · ${spot.city}`;
  $('#btnWaypoint').textContent = 'SET WAYPOINT';
  reflectFavButton(spot);
  $('#infocard').classList.remove('hidden');

  map.flyTo({
    center: [spot.lon, spot.lat],
    zoom: opts.zoom || Math.max(map.getZoom(), 14.2),
    pitch: state.is3d ? 54 : 0,
    bearing: map.getBearing(),
    duration: reduceMotion ? 0 : 1300,
    essential: true,
  });
  setSelRing([spot.lon, spot.lat]);
}

function reflectFavButton(spot) {
  const fav = state.favs.has(spot.id);
  const btn = $('#btnFav');
  btn.textContent = fav ? '★ 즐겨찾기 해제' : '★ 즐겨찾기';
  btn.classList.toggle('is-fav', fav);
}

function closeCard() {
  $('#infocard').classList.add('hidden');
  state.selected = null;
  setActivePin(null);
  setSelRing(null);
}

function toggleFav(spot) {
  if (!spot) return;
  if (state.favs.has(spot.id)) {
    state.favs.delete(spot.id);
    toast(`즐겨찾기 해제 — ${spot.ko}`);
    blip(420, 0.06, 'sine');
  } else {
    state.favs.add(spot.id);
    toast(`즐겨찾기 추가 — ${spot.ko}`);
    blip(880, 0.07, 'sine');
  }
  localStorage.setItem(LS.favs, JSON.stringify([...state.favs]));
  const entry = markers.get(spot.id);
  if (entry) entry.el.classList.toggle('is-fav', state.favs.has(spot.id));
  reflectFavButton(spot);
  filterMarkers();
}

function setSelRing(lonLat) {
  if (!map || !map.getSource('sel')) return;
  map.getSource('sel').setData(lonLat ? {
    type: 'FeatureCollection',
    features: [{ type: 'Feature', geometry: { type: 'Point', coordinates: lonLat }, properties: {} }],
  } : EMPTY_FC);
}

/* ---------------------------------------------------------------- waypoint & route */
function resolveOrigin(dest) {
  const cand = state.origin;
  if (cand && cand.lngLat && inKorea(cand.lngLat)) {
    const d = haversine(cand.lngLat, dest.lngLat);
    const nc = nearestCity(cand.lngLat);
    if (d > 0.8 && d < 400 && nc && nc.dist < 22) {
      return { lngLat: cand.lngLat, name: `${nc.key} CENTER` };
    }
  }
  const nc = nearestCity(dest.lngLat);
  if (nc) return { lngLat: nc.center.slice(), name: `${nc.key} CENTER` };
  return { lngLat: dest.lngLat, name: 'MAP CENTER' };
}

function setWaypoint(dest) {
  if (!map) return;
  const from = resolveOrigin(dest);
  state.waypoint = { lngLat: dest.lngLat, name: dest.name, spotId: dest.spotId || null };

  const km = haversine(from.lngLat, dest.lngLat);
  const feature = {
    type: 'FeatureCollection',
    features: [{
      type: 'Feature',
      geometry: { type: 'LineString', coordinates: [from.lngLat, dest.lngLat] },
      properties: {},
    }],
  };
  map.getSource('route').setData(feature);

  $('#rcFrom').textContent = from.name;
  $('#rcTo').textContent = dest.name;
  $('#rcDist').textContent = `직선 ${fmtKm(km)}`;
  $('#rcEta').textContent = etaText(km);
  $('#rcNote').textContent = '직선 거리 기준 · 실제 도로와 다를 수 있음';
  $('#routecard').classList.remove('hidden');
  state.routeFrom = from;

  flyToPoints([from.lngLat, dest.lngLat], { maxZoom: 13.6, duration: 1200 });
  blip(560, 0.09, 'square', 0.03);
  toast(`${from.name} → ${dest.name} · ${fmtKm(km)}`);
}

function clearWaypoint() {
  state.waypoint = null;
  if (map && map.getSource('route')) map.getSource('route').setData(EMPTY_FC);
  $('#routecard').classList.add('hidden');
  toast('웨이포인트 해제');
  blip(380, 0.07, 'sawtooth');
}

function onMapClick(ev) {
  if (Date.now() < state.suppressClickUntil) return;
  if (state.waypointMode) {
    const name = `CUSTOM ${ev.lngLat.lat.toFixed(2)}, ${ev.lngLat.lng.toFixed(2)}`;
    dropCustomPin([ev.lngLat.lng, ev.lngLat.lat]);
    setWaypoint({ lngLat: [ev.lngLat.lng, ev.lngLat.lat], name: 'CUSTOM PIN' });
    return;
  }
  closeCard();
}

function dropCustomPin(lonLat) {
  if (state.tempMarker) { state.tempMarker.remove(); state.tempMarker = null; }
  const el = document.createElement('div');
  el.className = 'pin-temp';
  state.tempMarker = new maplibregl.Marker({ element: el, anchor: 'center' }).setLngLat(lonLat).addTo(map);
}

/* ---------------------------------------------------------------- course / guide */
function setCourse(guide) {
  if (state.course === guide.id) { clearCourse(); return; }
  state.course = guide.id;
  const pts = guide.stops.map(spotById).filter(Boolean);
  if (!pts.length) return;

  map.getSource('course').setData({
    type: 'FeatureCollection',
    features: [{
      type: 'Feature',
      geometry: { type: 'LineString', coordinates: pts.map(p => [p.lon, p.lat]) },
      properties: {},
    }],
  });

  for (const [id, { el }] of markers) {
    const idx = guide.stops.indexOf(id);
    el.classList.toggle('in-course', idx >= 0);
    el.style.zIndex = idx >= 0 ? 4 : '';
  }

  flyToPoints(pts.map(p => [p.lon, p.lat]), { maxZoom: 14.2, duration: 1400 });

  $$('.guide-card').forEach(c => c.classList.toggle('is-active', c.dataset.guide === guide.id));
  // give the course the whole stage: drop any old route and fold the panel away
  state.waypoint = null;
  if (map.getSource('route')) map.getSource('route').setData(EMPTY_FC);
  $('#routecard').classList.add('hidden');
  closePanel();
  toast(`코스 로드 — ${guide.title} (${pts.length} 스팟)`);
  blip(520, 0.1, 'triangle', 0.04);
  closeCard();
}

function clearCourse() {
  state.course = null;
  if (map && map.getSource('course')) map.getSource('course').setData(EMPTY_FC);
  $$('.guide-card').forEach(c => c.classList.remove('is-active'));
  for (const [, { el }] of markers) { el.classList.remove('in-course'); el.style.zIndex = ''; }
  toast('코스 해제');
}

/* ---------------------------------------------------------------- minimap */
function initMinimap() {
  try {
    minimap = new maplibregl.Map({
      container: 'minimap',
      style: buildMiniStyle(state.theme),
      center: map.getCenter(),
      zoom: clamp(map.getZoom() - 1.6, 3.6, 12),
      interactive: false,
      attributionControl: false,
      dragRotate: false,
      pitchWithRotate: false,
    });
    minimap.on('load', () => {
      minimap.addSource('view-bounds', { type: 'geojson', data: EMPTY_FC });
      minimap.addLayer({
        id: 'vb-fill', type: 'fill', source: 'view-bounds',
        paint: { 'fill-color': THEMES[state.theme].accent, 'fill-opacity': 0.16 },
      });
      minimap.addLayer({
        id: 'vb-line', type: 'line', source: 'view-bounds',
        paint: { 'line-color': THEMES[state.theme].accent, 'line-width': 1.6 },
      });
      syncMinimap(true);
    });
    minimap.on('error', () => {});
  } catch (e) {
    $('#miniWrap').classList.add('hidden');
    return;
  }

  $('#miniWrap').addEventListener('click', ev => {
    if (!minimap) return;
    const rect = $('#minimap').getBoundingClientRect();
    const x = ev.clientX - rect.left, y = ev.clientY - rect.top;
    const ll = minimap.unproject([x, y]);
    map.flyTo({ center: ll, zoom: Math.max(map.getZoom(), 8), duration: reduceMotion ? 0 : 1000, essential: true });
    blip(640, 0.05);
  });
}

let miniRaf = null;
function syncMinimap(force) {
  if (!minimap || !map) return;
  if (miniRaf && !force) return;
  miniRaf = requestAnimationFrame(() => {
    miniRaf = null;
    try {
      if (!minimap.isStyleLoaded()) return;
      minimap.jumpTo({
        center: map.getCenter(),
        zoom: clamp(map.getZoom() - 1.6, 3.6, 12),
      });
      const b = map.getBounds();
      const poly = [[
        [b.getWest(), b.getSouth()], [b.getEast(), b.getSouth()],
        [b.getEast(), b.getNorth()], [b.getWest(), b.getNorth()],
        [b.getWest(), b.getSouth()],
      ]];
      const src = minimap.getSource('view-bounds');
      if (src) src.setData({ type: 'FeatureCollection', features: [{ type: 'Feature', geometry: { type: 'Polygon', coordinates: poly }, properties: {} }] });
    } catch (e) { /* ignore */ }
  });
}

/* ---------------------------------------------------------------- search */
function openPanel(tab) {
  $('#panel').classList.remove('hidden');
  $('#searchPanel').classList.toggle('hidden', tab !== 'search');
  $('#guidePanel').classList.toggle('hidden', tab !== 'guide');
  $$('.tab').forEach(t => t.classList.toggle('is-active', t.dataset.tab === tab));
  if (tab === 'search') setTimeout(() => $('#searchInput').focus(), 60);
  if (tab === 'guide') renderGuideState();
}

function closePanel() {
  $('#panel').classList.add('hidden');
  $$('.tab').forEach(t => t.classList.toggle('is-active', t.dataset.tab === 'map'));
}

function renderLocalResults(q) {
  const box = $('#localResults');
  const query = q.trim().toLowerCase();
  let list;
  if (!query) {
    list = window.SPOTS.slice(0, 6);
  } else {
    list = window.SPOTS.filter(s =>
      s.ko.toLowerCase().includes(query) || s.en.toLowerCase().includes(query) ||
      s.city.toLowerCase().includes(query) || s.desc.toLowerCase().includes(query)
    ).slice(0, 8);
  }
  if (!list.length) {
    box.innerHTML = '<div class="res-empty">내장 스팟에 없음 — 아래 전국 검색 결과를 확인해줘.</div>';
    return;
  }
  box.innerHTML = list.map(s => {
    const cat = CATS[s.cat] || CATS.landmark;
    return `<button class="res-item" data-spot="${s.id}">
      <span class="res-ico">${cat.icon}</span>
      <span class="res-txt"><b>${escapeHtml(s.ko)}</b><small>${escapeHtml(s.en)} · ${s.city}</small></span>
      <span class="res-go">이동</span>
    </button>`;
  }).join('');
  $$('.res-item[data-spot]', box).forEach(btn => btn.addEventListener('click', () => {
    const spot = spotById(btn.dataset.spot);
    if (spot) { selectSpot(spot); if (innerWidth < 900) closePanel(); }
  }));
}

function onSearchInput() {
  const q = $('#searchInput').value;
  renderLocalResults(q);
  clearTimeout(state.searchTimer);
  if (state.searchAbort) { state.searchAbort.abort(); state.searchAbort = null; }
  const netBox = $('#netResults');
  if (q.trim().length < 2) {
    $('#netSep').classList.add('hidden');
    netBox.innerHTML = '';
    return;
  }
  $('#netSep').classList.remove('hidden');
  netBox.innerHTML = '<div class="res-loading">전국 검색 중…</div>';
  state.searchTimer = setTimeout(() => runNetSearch(q.trim()), 450);
}

async function runNetSearch(q) {
  const ctrl = new AbortController();
  state.searchAbort = ctrl;
  const netBox = $('#netResults');
  try {
    const url = `${NOMINATIM}?format=jsonv2&countrycodes=kr&accept-language=ko&limit=6&q=${encodeURIComponent(q)}`;
    const res = await fetch(url, { signal: ctrl.signal, headers: { 'Accept': 'application/json' } });
    if (!res.ok) throw new Error(`nominatim ${res.status}`);
    const data = await res.json();
    if (ctrl.signal.aborted) return;
    if (!data.length) {
      netBox.innerHTML = '<div class="res-empty">전국 검색 결과가 없어. 다른 키워드로 시도해봐.</div>';
      return;
    }
    netBox.innerHTML = data.map((d, i) => {
      const name = (d.name || d.display_name.split(',')[0] || '').trim();
      const rest = d.display_name.replace(name, '').replace(/^,\s*/, '');
      return `<button class="res-item" data-net="${i}">
        <span class="res-ico">📍</span>
        <span class="res-txt"><b>${escapeHtml(name)}</b><small>${escapeHtml(rest.slice(0, 62))}</small></span>
        <span class="res-go">GO</span>
      </button>`;
    }).join('');
    $$('.res-item[data-net]', netBox).forEach(btn => btn.addEventListener('click', () => {
      const d = data[Number(btn.dataset.net)];
      if (!d) return;
      const lon = parseFloat(d.lon), lat = parseFloat(d.lat);
      dropCustomPin([lon, lat]);
      map.flyTo({ center: [lon, lat], zoom: 15, pitch: state.is3d ? 55 : 0, duration: reduceMotion ? 0 : 1400, essential: true });
      const nm = (d.name || d.display_name.split(',')[0] || '검색 지점').trim();
      $('#infoCat').textContent = 'SEARCH';
      $('#infoCity').textContent = 'KOREA';
      $('#infoTitle').textContent = nm;
      $('#infoEn').textContent = d.type ? String(d.type).toUpperCase() : 'RESULT';
      $('#infoDesc').textContent = d.display_name;
      $('#infoCoords').textContent = `${lat.toFixed(4)}°N  ${lon.toFixed(4)}°E`;
      $('#btnWaypoint').textContent = 'SET WAYPOINT';
      state.selected = null;
      $('#infocard').classList.remove('hidden');
      setSelRing(null);
      if (innerWidth < 900) closePanel();
      blip(760, 0.06);
    }));
  } catch (e) {
    if (e.name === 'AbortError') return;
    netBox.innerHTML = '<div class="res-empty">전국 검색 서버 응답이 없어. 잠시 후 다시 시도해줘.</div>';
  }
}

/* ---------------------------------------------------------------- guide cards */
function buildGuideCards() {
  const box = $('#guideCards');
  box.innerHTML = GUIDES.map(g => {
    const stops = g.stops.map(id => spotById(id)).filter(Boolean);
    return `<button class="guide-card" data-guide="${g.id}">
      <span class="guide-head"><b>${g.title}</b><span>${g.en}</span></span>
      <span class="guide-sub">${g.sub}</span>
      <span class="guide-stops">${stops.map((s, i) => `<em>${i + 1}. ${escapeHtml(s.ko)}</em>`).join('')}</span>
    </button>`;
  }).join('');
  $$('.guide-card', box).forEach(card => card.addEventListener('click', () => {
    const g = GUIDES.find(x => x.id === card.dataset.guide);
    if (g) setCourse(g);
  }));
}

function renderGuideState() {
  $$('.guide-card').forEach(c => c.classList.toggle('is-active', c.dataset.guide === state.course));
}

/* ---------------------------------------------------------------- city select */
function buildCitySelect() {
  const sel = $('#citySelect');
  sel.innerHTML = CITY_ORDER.map(k => `<option value="${k}">${k}</option>`).join('');
  sel.value = 'SEOUL';
  sel.addEventListener('change', () => {
    jumpCity(sel.value);
    sel.blur();
  });
}

function jumpCity(key) {
  const c = CITIES[key];
  if (!c || !map) return;
  state.origin = { lngLat: c.center.slice(), name: `${key} CENTER` };
  map.flyTo({
    center: c.center, zoom: c.zoom, pitch: state.is3d ? c.pitch : 0,
    bearing: state.is3d ? c.bearing : 0, duration: reduceMotion ? 0 : 1600, essential: true,
  });
  clearCourse();
  closeCard();
  toast(`${key} — ${c.label}`);
  blip(700, 0.07, 'sine');
}

/* ---------------------------------------------------------------- theme switching */
function setTheme(theme, opts = {}) {
  const t = THEMES[theme] ? theme : 'gta6';
  state.theme = t;
  document.documentElement.dataset.theme = t;
  document.body.dataset.theme = t;
  const meta = $('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', t === 'gta5' ? '#08080a' : '#0b1324');

  $$('.mode').forEach(b => b.classList.toggle('is-active', b.dataset.mode === t));
  if (opts.persist !== false) localStorage.setItem(LS.theme, t);

  if (map) applyThemeToMap(map, t);
  if (minimap) applyThemeToMap(minimap, t);

  if (!opts.silent) {
    toast(t === 'gta5' ? 'GTA 5 MODE — LOS SANTOS CLASSIC' : 'GTA 6 MODE — VICE PASTEL');
    blip(t === 'gta5' ? 300 : 820, 0.12, 'sawtooth', 0.04);
  }
  reflectLayerPanel();
}

/* ---------------------------------------------------------------- 2D / 3D & view buttons */
function toggle3d(force, opts = {}) {
  if (!map) return;
  const next = typeof force === 'boolean' ? force : !state.is3d;
  state.is3d = next;
  try { localStorage.setItem(LS.view, next ? '3d' : '2d'); } catch (e) { /* ignore */ }
  $('#viewIco').textContent = next ? '3D' : '2D';
  $('#btnView').classList.toggle('is-on', next);

  if (!next) {
    map.easeTo({ pitch: 0, duration: reduceMotion ? 0 : 700, essential: true });
    if (!opts.silent) { toast('2D VIEW'); blip(520, 0.06); }
    return;
  }

  // 3D is about the buildings: make sure that layer is on stage
  if (!state.layers.buildings) {
    state.layers.buildings = true;
    persistLayers();
    reflectLayerPanel();
    applyLayerState();
  }

  const z = map.getZoom();
  const c = map.getCenter();
  if (z < 12) {
    // national overview: land in the nearest city, where the buildings actually are
    const nc = nearestCity([c.lng, c.lat]);
    const dest = nc && inKorea(nc.center) ? nc.center.slice() : [c.lng, c.lat];
    map.flyTo({ center: dest, zoom: B3D_ZOOM, pitch: B3D_PITCH, duration: reduceMotion ? 0 : 1900, essential: true });
    if (!opts.silent) toast(`3D VIEW — ${nc ? nc.key : 'KOREA'} 건물 줌인`);
  } else {
    map.easeTo({ pitch: B3D_PITCH, zoom: Math.max(z, B3D_ZOOM), duration: reduceMotion ? 0 : 1300, essential: true });
    if (!opts.silent) toast(z < B3D_ZOOM - 0.05 ? '3D VIEW — 건물 줌인' : '3D VIEW');
  }
  if (!opts.silent) blip(620, 0.06);
}

function rotateView() {
  if (!map) return;
  if (map.getPitch() < 5) map.easeTo({ pitch: state.is3d ? B3D_PITCH : 45, duration: 300 });
  map.easeTo({ bearing: map.getBearing() + 45, duration: reduceMotion ? 0 : 700 });
  blip(540, 0.06);
}

function faceNorth() {
  if (!map) return;
  map.easeTo({ bearing: 0, duration: reduceMotion ? 0 : 800 });
  toast('FACE NORTH');
  blip(480, 0.06);
}

function recenter() {
  if (!map) return;
  map.flyTo({
    center: [127.78, 35.95],
    zoom: Math.min(zoomForBounds(HOME_BOUNDS, homePadding()), 8.4),
    pitch: 0, bearing: 0,
    duration: reduceMotion ? 0 : 1400, essential: true,
  });
  closeCard();
  clearCourse();
  toast('KOREA 전체 보기');
  blip(600, 0.07);
}

/* ---------------------------------------------------------------- UI binding */
function bindUi() {
  // tabs
  $$('.tab').forEach(tab => tab.addEventListener('click', () => {
    const t = tab.dataset.tab;
    if (t === 'map') closePanel();
    else openPanel(t);
    blip(600, 0.04);
  }));
  $('#panelClose').addEventListener('click', closePanel);

  // search
  const input = $('#searchInput');
  input.addEventListener('input', onSearchInput);
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') { clearTimeout(state.searchTimer); runNetSearch(input.value.trim() || '서울'); }
  });
  $('#searchReset').addEventListener('click', () => {
    input.value = '';
    onSearchInput();
    input.focus();
  });

  // categories
  $$('#toolbar .tool[data-cat]').forEach(btn => btn.addEventListener('click', () => {
    state.cat = btn.dataset.cat;
    $$('#toolbar .tool[data-cat]').forEach(b => b.classList.toggle('is-active', b === btn));
    filterMarkers();
    const label = state.cat === 'all' ? '전체' : state.cat === 'fav' ? '즐겨찾기' : (CATS[state.cat] || {}).label || state.cat;
    toast(`필터 — ${label}`);
    blip(640, 0.04);
  }));

  // waypoint mode
  $('#btnWayMode').addEventListener('click', () => {
    state.waypointMode = !state.waypointMode;
    $('#btnWayMode').classList.toggle('is-active', state.waypointMode);
    toast(state.waypointMode ? '웨이포인트 모드 — 지도를 클릭해 찍어' : '웨이포인트 모드 OFF');
    blip(700, 0.05);
  });

  $('#btnZoomIn').addEventListener('click', () => { map && map.zoomIn({ duration: 400 }); blip(760, 0.03); });
  $('#btnZoomOut').addEventListener('click', () => { map && map.zoomOut({ duration: 400 }); blip(420, 0.03); });

  // theme switch
  $$('.mode').forEach(btn => btn.addEventListener('click', () => setTheme(btn.dataset.mode)));

  // layers panel
  $('#btnLayers').addEventListener('click', () => toggleLayersPanel());
  $('#layerClose').addEventListener('click', () => toggleLayersPanel(false));
  const satBtn = $('#btnSat3d');
  if (satBtn) satBtn.addEventListener('click', sat3dPreset);
  document.addEventListener('pointerdown', ev => {
    const panel = $('#layerPanel');
    if (!panel || panel.classList.contains('hidden')) return;
    const t = ev.target;
    if (panel.contains(t)) return;
    if (t && t.closest && t.closest('#btnLayers')) return;
    toggleLayersPanel(false);
  }, true);

  // right icons
  $('#btnView').addEventListener('click', toggle3d);
  $('#btnNorth').addEventListener('click', faceNorth);
  $('#btnSound').addEventListener('click', () => {
    state.sound = !state.sound;
    localStorage.setItem(LS.sound, state.sound ? 'on' : 'off');
    $('#soundIco').textContent = state.sound ? '♪' : '✕';
    $('#btnSound').classList.toggle('is-on', state.sound);
    toast(state.sound ? '효과음 ON' : '효과음 OFF');
    if (state.sound) blip(720, 0.08);
  });

  // key hud
  $('#btnRecenter').addEventListener('click', recenter);
  $('#btn3dKey').addEventListener('click', toggle3d);
  $('#btnRotate').addEventListener('click', rotateView);
  $('#btnFaceNorth').addEventListener('click', faceNorth);
  $('#btnClearWp').addEventListener('click', () => { clearWaypoint(); if (state.tempMarker) { state.tempMarker.remove(); state.tempMarker = null; } });
  $('#btnGuideKey').addEventListener('click', () => openPanel('guide'));
  $('#rcClear').addEventListener('click', clearWaypoint);

  // info card
  $('#infoClose').addEventListener('click', closeCard);
  $('#btnFav').addEventListener('click', () => {
    if (state.selected) toggleFav(state.selected);
    else toast('먼저 스팟을 선택해줘');
  });
  $('#btnWaypoint').addEventListener('click', () => {
    if (state.selected) {
      setWaypoint({ lngLat: [state.selected.lon, state.selected.lat], name: state.selected.ko, spotId: state.selected.id });
    } else if (state.tempMarker) {
      const ll = state.tempMarker.getLngLat();
      setWaypoint({ lngLat: [ll.lng, ll.lat], name: 'SEARCH RESULT' });
    } else {
      toast('먼저 스팟을 선택해줘');
    }
  });
  $('#btnKakao').addEventListener('click', () => {
    if (!state.selected) return;
    const s = state.selected;
    const url = `https://map.kakao.com/link/map/${encodeURIComponent(s.ko)},${s.lat},${s.lon}`;
    window.open(url, '_blank', 'noopener');
    blip(660, 0.05);
  });

  // keyboard
  window.addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = (document.activeElement && document.activeElement.tagName) || '';
    const typing = tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA';
    if (typing && e.key !== 'Escape') return;
    const k = e.key.toLowerCase();
    if (k === 'escape') {
      if (!$('#layerPanel').classList.contains('hidden')) toggleLayersPanel(false);
      else if (!$('#panel').classList.contains('hidden')) closePanel();
      else closeCard();
      return;
    }
    if (k === 'l') toggleLayersPanel();
    if (k === 'r') recenter();
    else if (k === 't') toggle3d();
    else if (k === 'q') rotateView();
    else if (k === 'n') faceNorth();
    else if (k === 'x') clearWaypoint();
    else if (k === 'g') openPanel('guide');
    else if (k === 's') { openPanel('search'); e.preventDefault(); }
    else if (k === 'm') $('#btnSound').click();
    else if (k === '6') setTheme('gta6');
    else if (k === '5') setTheme('gta5');
  });

  // sound icon initial
  $('#soundIco').textContent = state.sound ? '♪' : '✕';
  $('#btnSound').classList.toggle('is-on', state.sound);
  $('#viewIco').textContent = state.is3d ? '3D' : '2D';
  $('#btnView').classList.toggle('is-on', state.is3d);

  // unlock audio on first gesture
  const unlock = () => { blip(600, 0.001, 'sine', 0.0001); window.removeEventListener('pointerdown', unlock); };
  window.addEventListener('pointerdown', unlock);
}

/* ---------------------------------------------------------------- start */
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();

// expose small diagnostics for verification
window.KGM = {
  get state() { return state; },
  get map() { return map; },
  get layers() { return state.layers; },
  errors: KGM_ERRORS,
  theme: () => state.theme,
};
})();
