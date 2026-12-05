// Textures, materials and free Poly Haven (CC0) assets with procedural fallbacks.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

let renderer = null;
export const setRenderer = r => { renderer = r; };
const aniso = () => Math.min(8, renderer?.capabilities.getMaxAnisotropy() || 4);

// ---------------------------------------------------------------- asset loading counter
let pending = 0; const listeners = new Set();
export const onPending = fn => listeners.add(fn);
const track = async p => { pending++; listeners.forEach(f => f(pending)); try { return await p; } finally { pending--; listeners.forEach(f => f(pending)); } };

// ---------------------------------------------------------------- seeded random + canvas textures
let seed = 7;
export const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const hexVar = (base, l = 0.08, s = 0.05) => '#' + new THREE.Color(base).offsetHSL((rnd() - 0.5) * 0.015, (rnd() - 0.5) * s, (rnd() - 0.5) * l).getHexString();
export const shade = (c, f) => '#' + new THREE.Color(c).multiplyScalar(f).getHexString();

function makeTex(size, draw) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'); draw(g, size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso();
  return t;
}
function grain(g, s, amt) {
  const id = g.getImageData(0, 0, s, s), d = id.data;
  for (let i = 0; i < d.length; i += 4) { const n = (rnd() - 0.5) * amt; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  g.putImageData(id, 0, 0);
}
function woodFloorTex(base) {
  return makeTex(1024, (g, s) => {
    const rows = 8, ph = s / rows;
    for (let r = 0; r < rows; r++) {
      let x = -rnd() * s * 0.6;
      while (x < s) {
        const len = s * (0.3 + rnd() * 0.45);
        g.fillStyle = hexVar(base, 0.12); g.fillRect(x, r * ph, len, ph);
        for (let k = 0; k < 18; k++) {
          const y0 = r * ph + rnd() * ph, amp = rnd() * 3, f = 0.01 + rnd() * 0.02;
          g.strokeStyle = `rgba(50,25,8,${0.05 + rnd() * 0.14})`; g.lineWidth = 0.6 + rnd() * 1.4;
          g.beginPath(); for (let xx = x; xx <= x + len; xx += 6) { const yy = y0 + Math.sin(xx * f + k) * amp; xx === x ? g.moveTo(xx, yy) : g.lineTo(xx, yy); } g.stroke();
        }
        g.fillStyle = 'rgba(20,10,0,0.45)'; g.fillRect(x, r * ph, 2, ph); x += len;
      }
      g.fillStyle = 'rgba(20,10,0,0.4)'; g.fillRect(0, r * ph, s, 2);
    }
    grain(g, s, 14);
  });
}
function tileTex(base, grout, n = 4) {
  return makeTex(1024, (g, s) => {
    g.fillStyle = grout; g.fillRect(0, 0, s, s); const ts = s / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = hexVar(base, 0.04, 0.02); g.fillRect(i * ts + 3, j * ts + 3, ts - 6, ts - 6); }
    grain(g, s, 10);
  });
}
function marbleTex() {
  return makeTex(1024, (g, s) => {
    g.fillStyle = '#efeeea'; g.fillRect(0, 0, s, s);
    for (let v = 0; v < 26; v++) {
      g.strokeStyle = `rgba(${110 + rnd() * 40},${110 + rnd() * 40},${120 + rnd() * 40},${0.08 + rnd() * 0.25})`;
      g.lineWidth = 0.5 + rnd() * 2.5; g.shadowBlur = 6; g.shadowColor = 'rgba(120,120,130,0.4)';
      let x = rnd() * s, y = rnd() * s, a = rnd() * Math.PI * 2; g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 120; k++) { a += (rnd() - 0.5) * 0.5; x += Math.cos(a) * 8; y += Math.sin(a) * 8; g.lineTo(x, y); }
      g.stroke();
    }
    g.shadowBlur = 0; grain(g, s, 6);
  });
}
function noiseTex(base, amt, size = 512, blotch = 0) {
  return makeTex(size, (g, s) => {
    g.fillStyle = base; g.fillRect(0, 0, s, s);
    for (let i = 0; i < blotch; i++) { g.fillStyle = `rgba(${rnd() < .5 ? '0,0,0' : '255,255,255'},${rnd() * 0.05})`; g.beginPath(); g.arc(rnd() * s, rnd() * s, 10 + rnd() * 60, 0, 7); g.fill(); }
    grain(g, s, amt);
  });
}
function brickTex(base, mortar) {
  return makeTex(1024, (g, s) => {
    g.fillStyle = mortar; g.fillRect(0, 0, s, s); const rows = 16, bh = s / rows, bw = s / 4;
    for (let r = 0; r < rows; r++) for (let i = -1; i < 5; i++) { g.fillStyle = hexVar(base, 0.14, 0.1); g.fillRect(i * bw + (r % 2) * bw / 2 + 4, r * bh + 4, bw - 8, bh - 8); }
    grain(g, s, 22);
  });
}
function roofTex(base) {
  return makeTex(512, (g, s) => {
    g.fillStyle = shade(base, 0.6); g.fillRect(0, 0, s, s); const rows = 8, h = s / rows, w = s / 6;
    for (let r = 0; r < rows; r++) for (let i = -1; i < 7; i++) {
      const x = i * w + (r % 2) * w / 2; const grd = g.createLinearGradient(0, r * h, 0, r * h + h);
      grd.addColorStop(0, hexVar(base, 0.1)); grd.addColorStop(1, shade(base, 0.7)); g.fillStyle = grd; g.fillRect(x + 2, r * h, w - 4, h - 3);
    }
    grain(g, s, 18);
  });
}
function planksTex(base) {
  return makeTex(512, (g, s) => {
    const n = 6, w = s / n;
    for (let i = 0; i < n; i++) { g.fillStyle = hexVar(base, 0.1); g.fillRect(i * w, 0, w, s); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(i * w, 0, 3, s); }
    grain(g, s, 18);
  });
}
function halfTimberTex() {
  return makeTex(1024, (g, s) => {
    g.fillStyle = '#efe9dc'; g.fillRect(0, 0, s, s); grain(g, s, 14);
    g.fillStyle = '#3b2a1e'; const b = 34;
    for (const x of [0, s / 2]) g.fillRect(x, 0, b, s);
    g.fillRect(0, 0, s, b); g.fillRect(0, s / 2 - b / 2, s, b);
    g.lineWidth = b; g.strokeStyle = '#3b2a1e';
    g.beginPath(); g.moveTo(b, s / 2); g.lineTo(s / 2, b); g.moveTo(s / 2 + b, s / 2); g.lineTo(s, s); g.stroke();
    grain(g, s, 10);
  });
}
function bambooTex(base) {
  return makeTex(512, (g, s) => {
    const n = 10, w = s / n;
    for (let i = 0; i < n; i++) {
      const grd = g.createLinearGradient(i * w, 0, i * w + w, 0); grd.addColorStop(0, shade(base, 0.7)); grd.addColorStop(0.45, hexVar(base, 0.08)); grd.addColorStop(1, shade(base, 0.6));
      g.fillStyle = grd; g.fillRect(i * w, 0, w, s);
      for (let k = 0; k < 3; k++) { const y = (rnd() + k) * s / 3; g.fillStyle = 'rgba(60,40,10,.45)'; g.fillRect(i * w, y, w, 5); }
    }
    grain(g, s, 16);
  });
}
function thatchTex(base) {
  return makeTex(512, (g, s) => {
    g.fillStyle = shade(base, 0.6); g.fillRect(0, 0, s, s);
    for (let i = 0; i < 2600; i++) { const x = rnd() * s, y = rnd() * s; g.strokeStyle = hexVar(base, 0.15, 0.15); g.lineWidth = 1 + rnd() * 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - .5) * 6, y + 18 + rnd() * 24); g.stroke(); }
  });
}
function corrugatedTex(base) {
  return makeTex(512, (g, s) => {
    for (let x = 0; x < s; x += 2) { const v = 0.75 + 0.25 * Math.sin(x / s * Math.PI * 2 * 16); g.fillStyle = shade(base, v); g.fillRect(x, 0, 2, s); }
    grain(g, s, 8);
  });
}
export const woodGrainTex = makeTex(512, (g, s) => {
  g.fillStyle = '#fff'; g.fillRect(0, 0, s, s);
  for (let k = 0; k < 90; k++) {
    const y0 = rnd() * s, amp = 2 + rnd() * 6, f = 0.005 + rnd() * 0.01;
    g.strokeStyle = `rgba(70,40,15,${0.04 + rnd() * 0.12})`; g.lineWidth = 0.5 + rnd() * 2;
    g.beginPath(); for (let x = 0; x <= s; x += 8) { const y = y0 + Math.sin(x * f + k) * amp; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  }
  grain(g, s, 10);
});
export const fabricTex = makeTex(256, (g, s) => {
  g.fillStyle = '#f2f2f2'; g.fillRect(0, 0, s, s);
  for (let i = 0; i < s; i += 2) { g.fillStyle = 'rgba(0,0,0,0.05)'; g.fillRect(i, 0, 1, s); g.fillRect(0, i, s, 1); }
  grain(g, s, 30);
});
fabricTex.repeat.set(3, 3);
const leafTex = makeTex(256, (g, s) => { g.fillStyle = '#fff'; g.fillRect(0, 0, s, s); grain(g, s, 60); });

// ---------------------------------------------------------------- surface library (world-space UVs, meters per tile = scale)
// ph = Poly Haven texture id (loaded when "realistic textures" is on)
export const FLOORS = {
  oak:        { en: 'Oak wood',        fil: 'Kahoy — Oak',      ph: 'laminate_floor_02',   proc: () => woodFloorTex('#b98552'), scale: 2.5, rough: 0.45, clear: 0.25 },
  walnut:     { en: 'Dark wood',       fil: 'Kahoy — Madilim',  ph: 'wood_floor',          proc: () => woodFloorTex('#6b4429'), scale: 2.5, rough: 0.4, clear: 0.3 },
  herringbone:{ en: 'Herringbone',     fil: 'Herringbone',      ph: 'herringbone_parquet', proc: () => woodFloorTex('#a8774a'), scale: 1.6, rough: 0.4, clear: 0.3 },
  tile:       { en: 'Large tiles',     fil: 'Malalaking tiles', ph: 'large_floor_tiles_02', proc: () => tileTex('#e6dfd2', '#b5ad9f'), scale: 2.4, rough: 0.25, clear: 0.6 },
  slate:      { en: 'Slate tiles',     fil: 'Slate tiles',      ph: 'slate_floor',         proc: () => tileTex('#5c5f63', '#3a3c3f', 3), scale: 2.4, rough: 0.5, clear: 0.2 },
  marble:     { en: 'Marble',          fil: 'Marmol',           ph: 'marble_01',           proc: marbleTex, scale: 2.2, rough: 0.12, clear: 1 },
  concrete:   { en: 'Polished concrete', fil: 'Concrete',       ph: 'concrete_floor_02',   proc: () => noiseTex('#9d9b97', 26, 512, 140), scale: 3, rough: 0.35, clear: 0.4 },
  terrazzo:   { en: 'Terrazzo',        fil: 'Terrazzo',         ph: 'terrazzo_tiles',      proc: () => noiseTex('#d9d4cc', 60, 512, 40), scale: 2, rough: 0.2, clear: 0.7 },
  whiteoak:   { en: 'Light oak (Nordic)', fil: 'Mapusyaw na oak', ph: 'white_oak_veneer', proc: () => woodFloorTex('#d8c3a0'), scale: 2, rough: 0.45, clear: 0.2 },
  bamboo:     { en: 'Bamboo slats',    fil: 'Kawayan (sahig)',  ph: 'bamboo_veneer',       proc: () => bambooTex('#c9a865'), scale: 1.5, rough: 0.5, clear: 0.2 },
  cobble:     { en: 'Old stone (bato)', fil: 'Lumang bato',     ph: 'cobblestone_floor_08', proc: () => tileTex('#8f877b', '#5d564c', 8), scale: 2.5, rough: 0.8, clear: 0 },
  carpet:     { en: 'Carpet',          fil: 'Carpet',           ph: null,                  proc: () => noiseTex('#8d8f96', 55, 256), scale: 1.5, rough: 1, clear: 0 },
};
export const WALL_FINISHES = {
  paint:    { en: 'Paint',          fil: 'Pintura',         ph: null,                 proc: () => noiseTex('#f4f4f4', 10, 512, 60), scale: 3, tint: true, rough: 0.92 },
  plaster:  { en: 'Plaster',        fil: 'Plaster',         ph: 'painted_plaster_wall', proc: () => noiseTex('#eeeeee', 20, 512, 120), scale: 3, tint: true, rough: 0.9 },
  brick:    { en: 'Red brick',      fil: 'Pulang brick',    ph: 'red_brick_03',       proc: () => brickTex('#9a4a33', '#cfc6b8'), scale: 2, rough: 0.9 },
  whitebrick:{ en: 'White brick',   fil: 'Puting brick',    ph: 'whitewashed_brick',  proc: () => brickTex('#e8e4dc', '#bdb7ad'), scale: 2, rough: 0.9 },
  stone:    { en: 'Stone',          fil: 'Bato',            ph: 'plaster_stone_wall_01', proc: () => noiseTex('#a39a8c', 50, 512, 200), scale: 2.5, rough: 0.95 },
  wood:     { en: 'Wood panels',    fil: 'Kahoy na panel',  ph: 'wooden_panels',      proc: () => planksTex('#8a5f3c'), scale: 2, rough: 0.6 },
  tiles:    { en: 'Bathroom tiles', fil: 'Tiles (banyo)',   ph: 'long_white_tiles',   proc: () => tileTex('#f1f1ef', '#c9c9c4', 6), scale: 1.5, rough: 0.2 },
  concrete: { en: 'Concrete',       fil: 'Concrete',        ph: 'concrete_wall_008',  proc: () => noiseTex('#a8a7a3', 30, 512, 160), scale: 3, rough: 0.85 },
  stucco:   { en: 'Stucco',         fil: 'Stucco',          ph: 'white_stucco',       proc: () => noiseTex('#f1f1ee', 30, 512, 160), scale: 2.5, tint: true, rough: 0.9 },
  siding:   { en: 'Wood siding',    fil: 'Wood siding',     ph: 'white_planks_clean', proc: () => planksTex('#efefec'), scale: 2.5, tint: true, rough: 0.7 },
  bamboo:   { en: 'Bamboo (sawali)', fil: 'Kawayan / sawali', ph: 'bamboo_wall',      proc: () => bambooTex('#c9a865'), scale: 2, rough: 0.7 },
  log:      { en: 'Log / timber',   fil: 'Troso',           ph: 'weathered_brown_planks', proc: () => planksTex('#6e4a2e'), scale: 2.5, rough: 0.8 },
  halftimber:{ en: 'Half-timber (Tudor)', fil: 'Half-timber (Tudor)', ph: null,       proc: halfTimberTex, scale: 2.7, rough: 0.85 },
  metal:    { en: 'Corrugated metal', fil: 'Yero / container', ph: 'corrugated_iron_02', proc: () => corrugatedTex('#d0d0d0'), scale: 2, tint: true, rough: 0.5 },
  sandstone:{ en: 'Sandstone blocks', fil: 'Adobe / sandstone', ph: 'white_sandstone_bricks', proc: () => brickTex('#d9c9a8', '#bfb091'), scale: 2.5, rough: 0.9 },
  fieldstone:{ en: 'Stacked stone', fil: 'Batong patong',   ph: 'stacked_stone_wall', proc: () => noiseTex('#8d867b', 60, 512, 260), scale: 2, rough: 0.95 },
};
export const ROOFS = {
  grey:  { en: 'Grey tiles',  fil: 'Abong tiles',  ph: 'grey_roof_tiles',     proc: () => roofTex('#55585c'), scale: 2.5 },
  clay:  { en: 'Clay tiles',  fil: 'Clay tiles',   ph: 'clay_roof_tiles_02',  proc: () => roofTex('#a2513a'), scale: 2.5 },
  slate: { en: 'Slate',       fil: 'Slate',        ph: 'roof_slates_02',      proc: () => roofTex('#3d4148'), scale: 2.5 },
  spanish:{ en: 'Spanish terracotta', fil: 'Terracotta (Espanyol)', ph: 'clay_roof_tiles', proc: () => roofTex('#b4583a'), scale: 2.5 },
  redslate:{ en: 'Red slate', fil: 'Pulang slate',   ph: 'red_slate_roof_tiles_01', proc: () => roofTex('#7a3b31'), scale: 2.5 },
  metal: { en: 'Metal (yero)', fil: 'Yero',          ph: 'corrugated_iron',     proc: () => corrugatedTex('#7d8288'), scale: 2.5 },
  thatch:{ en: 'Nipa / thatch', fil: 'Nipa / pawid', ph: 'thatch_roof_angled',  proc: () => thatchTex('#b08a52'), scale: 3 },
  wood:  { en: 'Wood shingles', fil: 'Kahoy na bubong', ph: 'roof_planks',      proc: () => planksTex('#6b4a32'), scale: 2.5 },
  flat:  { en: 'Concrete deck', fil: 'Concrete deck', ph: 'concrete_floor_02',  proc: () => noiseTex('#9d9b97', 26, 512, 140), scale: 3 },
};
export const OUTDOOR = {
  grass:  { ph: 'leafy_grass',      proc: () => noiseTex('#cfe0b8', 40, 512), scale: 4, tint: true, rough: 1 },
  paving: { ph: 'patterned_paving', proc: () => tileTex('#a59d92', '#7d766d', 6), scale: 2 },
  deck:   { ph: 'wood_floor_deck',  proc: () => planksTex('#9b7350'), scale: 2.5 },
};

// ---------------------------------------------------------------- Poly Haven textures
const PH = 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k';
const pbrCache = new Map();
const texLoader = new THREE.TextureLoader();
export function loadPBR(id) {
  if (!pbrCache.has(id)) {
    const url = s => `${PH}/${id}/${id}_${s}_1k.jpg`;
    const load = (s, srgb) => texLoader.loadAsync(url(s)).then(tx => { tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.anisotropy = aniso(); if (srgb) tx.colorSpace = THREE.SRGBColorSpace; return tx; });
    pbrCache.set(id, track(Promise.all([load('diff', true), load('nor_gl'), load('arm').catch(() => load('rough'))])
      .then(([map, normalMap, arm]) => ({ map, normalMap, arm }))
      .catch(e => { console.warn('texture failed', id, e); return null; })));
  }
  return pbrCache.get(id);
}

// A surface material: starts procedural, upgrades to Poly Haven PBR when loaded.
const surfCache = new Map();
export function surfaceMaterial(def, key, { color = '#ffffff', pbr = true, extra = {} } = {}) {
  const k = key + color + pbr;
  if (surfCache.has(k)) return surfCache.get(k);
  def._proc ||= def.proc();
  const tex = def._proc.clone(); tex.needsUpdate = true; tex.repeat.set(1 / def.scale, 1 / def.scale);
  const m = new THREE.MeshPhysicalMaterial({ color: def.tint ? color : '#ffffff', map: tex, roughness: def.rough ?? 0.8, clearcoat: def.clear || 0, clearcoatRoughness: 0.15, ...extra });
  surfCache.set(k, m);
  if (pbr && def.ph) loadPBR(def.ph).then(set => {
    if (!set) return;
    const rep = t => { const c = t.clone(); c.needsUpdate = true; c.repeat.set(1 / def.scale, 1 / def.scale); return c; };
    m.map = rep(set.map); m.normalMap = rep(set.normalMap); m.roughnessMap = rep(set.arm); m.aoMap = m.roughnessMap;
    m.roughness = 1; m.normalScale.set(1, 1); m.needsUpdate = true;
  });
  return m;
}

// ---------------------------------------------------------------- basic materials
const MC = {};
export const mat = (k, make) => MC[k] || (MC[k] = make());
export const matWood = (c = '#8b5a2b') => mat('wood' + c, () => new THREE.MeshPhysicalMaterial({ color: c, map: woodGrainTex, roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.4 }));
export const matFabric = c => mat('fab' + c, () => new THREE.MeshStandardMaterial({ color: c, map: fabricTex, roughness: 0.95 }));
export const matMetal = (c = '#c0c0c0', r = 0.3) => mat('met' + c + r, () => new THREE.MeshStandardMaterial({ color: c, metalness: 1, roughness: r }));
export const matPlain = (c, r = 0.5) => mat('pl' + c + r, () => new THREE.MeshStandardMaterial({ color: c, roughness: r }));
export const matLeaf = c => mat('leaf' + c, () => new THREE.MeshStandardMaterial({ color: c, map: leafTex, roughness: 0.7 }));
export const matCeramic = c => mat('cer' + c, () => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05 }));
export const matGlass = () => mat('glass', () => new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 1, roughness: 0.02, thickness: 0.01, ior: 1.5, metalness: 0 }));
export const matWater = () => mat('water', () => new THREE.MeshPhysicalMaterial({ color: '#7fc4d6', roughness: 0.03, transmission: 0.6, ior: 1.33, thickness: 0.5, clearcoat: 1 }));
export const emissiveMats = new Set();

// ---------------------------------------------------------------- Poly Haven 3D models (glTF, 1k)
const modelCache = new Map();
export function loadModel(id) {
  if (!modelCache.has(id)) modelCache.set(id, track((async () => {
    const files = await fetch(`https://api.polyhaven.com/files/${id}`).then(r => r.json());
    const g = files.gltf['1k'].gltf, base = g.url.slice(0, g.url.lastIndexOf('/') + 1);
    const mgr = new THREE.LoadingManager();
    mgr.setURLModifier(u => { if (u.startsWith(base)) { const inc = g.include[decodeURI(u.slice(base.length))]; if (inc) return inc.url; } return u; });
    const gltf = await new GLTFLoader(mgr).loadAsync(g.url);
    const root = gltf.scene;
    root.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; if (o.material.map) o.material.map.anisotropy = aniso(); } });
    root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(root), c = box.getCenter(new THREE.Vector3());
    root.position.set(-c.x, -box.min.y, -c.z);
    const wrap = new THREE.Group(); wrap.add(root);
    return wrap;
  })().catch(e => { console.warn('model failed', id, e); return null; })));
  return modelCache.get(id);
}
